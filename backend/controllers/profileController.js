const crypto = require("crypto");
const db = require("../config/database");
const { syncConnectedStats, extractHandle } = require("../services/socialSync");

const PLATFORM_DEFAULTS = {
  website1: { title: "Personal Website", platform: "website" },
  website2: { title: "Portfolio / Work", platform: "portfolio" },
  instagram: { title: "Instagram", platform: "instagram" },
  linkedin: { title: "LinkedIn", platform: "linkedin" },
  github: { title: "GitHub", platform: "github" },
  youtube: { title: "YouTube", platform: "youtube" },
  reddit: { title: "Reddit", platform: "reddit" },
};

function normalizeLinkUrl(platform, raw) {
  let val = (raw || "").trim();
  if (!val) return "";

  val = val.replace(
    /^https?:\/\/(?:www\.)?linkedin\.com\/in\/((?:https?:\/\/)?(?:www\.)?linkedin\.com\/.*)$/i,
    "$1"
  );
  val = val.replace(
    /^https?:\/\/(?:www\.)?instagram\.com\/((?:https?:\/\/)?(?:www\.)?instagram\.com\/.*)$/i,
    "$1"
  );

  if (/^https?:\/\//i.test(val) || /^mailto:/i.test(val)) return val;

  if (
    /^(www\.)?(instagram\.com|linkedin\.com|github\.com|youtube\.com|youtu\.be|reddit\.com|x\.com|twitter\.com)\//i.test(
      val
    ) ||
    val.includes(".")
  ) {
    if (platform === "email" && val.includes("@") && !val.includes("/")) {
      return `mailto:${val}`;
    }
    return `https://${val.replace(/^\/+/, "")}`;
  }

  switch (platform) {
    case "instagram":
      return `https://instagram.com/${val.replace(/^@/, "")}`;
    case "linkedin":
      return val.startsWith("in/")
        ? `https://linkedin.com/${val}`
        : `https://linkedin.com/in/${val.replace(/^@/, "")}`;
    case "github":
      return `https://github.com/${val.replace(/^@/, "")}`;
    case "youtube":
      return val.startsWith("@")
        ? `https://youtube.com/${val}`
        : `https://youtube.com/@${val}`;
    case "reddit":
      return val.startsWith("u/")
        ? `https://reddit.com/${val}`
        : `https://reddit.com/user/${val.replace(/^u\//, "")}`;
    case "twitter":
      return `https://x.com/${val.replace(/^@/, "")}`;
    case "email":
      return `mailto:${val}`;
    default:
      return `https://${val}`;
  }
}

function getDefaultFavicon(urlStr, platform) {
  if (!urlStr || !/^https?:\/\//i.test(urlStr)) return "";
  if (platform !== "custom" && platform !== "website" && platform !== "portfolio") return "";
  try {
    const u = new URL(urlStr);
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(u.hostname)}&sz=64`;
  } catch {
    return "";
  }
}

function isLinkActiveNow(item) {
  if (!item.enabled) return false;
  const now = Date.now();
  if (item.startsAt) {
    const s = Date.parse(item.startsAt);
    if (Number.isFinite(s) && now < s) return false;
  }
  if (item.expiresAt) {
    const e = Date.parse(item.expiresAt);
    if (Number.isFinite(e) && now > e) return false;
  }
  return true;
}

function safeParseJson(raw, fallback = {}) {
  if (!raw) return fallback;
  if (typeof raw === "object") return raw;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function parseCompactNumber(val) {
  const s = String(val || "").trim().toUpperCase().replace(/,/g, "");
  if (!s) return null;
  const m = s.match(/^([\d.]+)\s*([KM])?/);
  if (!m) return null;
  const num = parseFloat(m[1]);
  if (!Number.isFinite(num)) return null;
  if (m[2] === "M") return Math.round(num * 1_000_000);
  if (m[2] === "K") return Math.round(num * 1_000);
  return Math.round(num);
}

function buildLegacyItems(row) {
  if (!row) return [];
  const order = ["website1", "website2", "instagram", "linkedin", "github", "youtube", "reddit"];
  const items = [];
  for (const key of order) {
    const raw = (row[key] || "").trim();
    if (!raw) continue;
    const meta = PLATFORM_DEFAULTS[key];
    const url = normalizeLinkUrl(meta.platform, raw);
    items.push({
      id: `legacy-${key}`,
      title: meta.title,
      url,
      platform: meta.platform,
      badgeText: "",
      linkGroup: key.startsWith("website") || key === "linkedin" || key === "github" ? "work" : "social",
      faviconUrl: getDefaultFavicon(url, meta.platform),
      startsAt: "",
      expiresAt: "",
      clicks: 0,
      copies: 0,
      enabled: true,
      position: items.length,
    });
  }
  return items;
}

function deriveConnectedApps(existingApps, items) {
  const next = { ...(existingApps || {}) };
  for (const item of items || []) {
    if (!item.url) continue;
    if (item.platform === "github" && !next.githubHandle) {
      next.githubHandle = extractHandle("github", item.url);
    }
    if (item.platform === "youtube" && !next.youtubeHandle) {
      next.youtubeHandle = extractHandle("youtube", item.url);
    }
    if (item.platform === "instagram" && !next.instagramHandle) {
      next.instagramHandle = extractHandle("instagram", item.url);
    }
    if (item.platform === "reddit" && !next.redditHandle) {
      next.redditHandle = extractHandle("reddit", item.url);
    }
  }
  return next;
}

async function recordStatsSnapshot(userId) {
  if (!userId) return;
  try {
    const row = await db.queryOne(
      `SELECT u.profileViews, u.socialStats,
        COALESCE((SELECT SUM(clicks) FROM profile_items WHERE userId = u.id), 0) AS totalClicks,
        COALESCE((SELECT SUM(copies) FROM profile_items WHERE userId = u.id), 0) AS totalCopies
       FROM users u WHERE u.id = ?`,
      [userId]
    );
    if (!row) return;
    const stats = safeParseJson(row.socialStats, {});
    const profileViews = Number(row.profileViews || 0);
    const totalClicks = Number(row.totalClicks || 0);
    const totalCopies = Number(row.totalCopies || 0);
    const gh = String(stats.githubFollowers || "");
    const yt = String(stats.youtubeSubscribers || "");
    const ig = String(stats.instagramFollowers || "");
    const web = String(stats.websiteVisitors || "");

    const last = await db.queryOne(
      `SELECT * FROM stats_history WHERE userId = ? ORDER BY id DESC LIMIT 1`,
      [userId]
    );
    if (
      last &&
      Number(last.profileViews) === profileViews &&
      Number(last.totalClicks) === totalClicks &&
      Number(last.totalCopies || 0) === totalCopies &&
      String(last.githubFollowers || "") === gh &&
      String(last.youtubeSubscribers || "") === yt &&
      String(last.instagramFollowers || "") === ig &&
      String(last.websiteVisitors || "") === web
    ) {
      return;
    }

    await db.execute(
      `INSERT INTO stats_history (userId, profileViews, totalClicks, totalCopies, githubFollowers, youtubeSubscribers, instagramFollowers, websiteVisitors)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, profileViews, totalClicks, totalCopies, gh, yt, ig, web]
    );
  } catch {
    // Non-critical telemetry
  }
}

// ==========================
// SAVE PROFILE
// ==========================
const saveProfile = async (req, res) => {
  try {
    const {
      username,
      name = "",
      bio = "",
      tagline = "",
      pageTheme = "lavender",
      isPrivate = false,
      showInDiscover = false,
      allowedViewers = "",
      shareKeyExpiresAt = undefined,
      showFollowersPublic = true,
      socialStats = {},
      connectedApps = {},
      vaultSnippets = undefined,
      instagram = "",
      linkedin = "",
      github = "",
      youtube = "",
      reddit = "",
      website1 = "",
      website2 = "",
    } = req.body;

    if (!username) {
      return res.status(400).json({ success: false, message: "Username is required" });
    }
    if (req.user?.username !== username) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    let incomingProfileImage = req.body.profileImage;
    if (req.file) {
      incomingProfileImage = "/uploads/" + req.file.filename;
    }

    let parsedItems = null;
    if (Array.isArray(req.body.items)) {
      parsedItems = req.body.items;
    } else if (typeof req.body.items === "string" && req.body.items.trim()) {
      try {
        const candidate = JSON.parse(req.body.items);
        if (Array.isArray(candidate)) parsedItems = candidate;
      } catch {
        parsedItems = null;
      }
    }

    const user = await db.queryOne("SELECT * FROM users WHERE username = ?", [username]);
    if (!user) {
      return res.status(404).json({ success: false, message: "User Not Found" });
    }

    const finalProfileImage =
      incomingProfileImage !== undefined ? incomingProfileImage : user.profileImage || "";
    const finalTheme = pageTheme || user.pageTheme || "lavender";
    const privateVal = isPrivate === true || isPrivate === 1 || isPrivate === "1" ? 1 : 0;
    const discoverVal =
      !privateVal && (showInDiscover === true || showInDiscover === 1 || showInDiscover === "1")
        ? 1
        : 0;
    const showFollowersVal =
      showFollowersPublic === false || showFollowersPublic === 0 || showFollowersPublic === "0"
        ? 0
        : 1;
    const shareKey = user.shareKey || crypto.randomBytes(10).toString("hex");
    const finalShareExpiry =
      shareKeyExpiresAt !== undefined
        ? String(shareKeyExpiresAt || "")
        : String(user.shareKeyExpiresAt || "");
    const cleanAllowed = String(allowedViewers || "")
      .split(",")
      .map((s) => s.trim().replace(/^@/, "").toLowerCase())
      .filter(Boolean)
      .join(", ");

    const sanitizedItems = (parsedItems ??
      buildLegacyItems({
        website1,
        website2,
        instagram,
        linkedin,
        github,
        youtube,
        reddit,
      }))
      .filter((item) => item && typeof item.url === "string" && item.url.trim().length > 0)
      .map((item, idx) => {
        const platform = String(item.platform || "custom").toLowerCase();
        const cleanUrl = normalizeLinkUrl(platform, item.url);
        const title = (item.title || "").trim() || "My Link";
        const badgeText =
          typeof item.badgeText === "string" ? item.badgeText.trim().slice(0, 40) : "";
        const linkGroup = String(item.linkGroup || "all")
          .trim()
          .toLowerCase()
          .slice(0, 24) || "all";
        const faviconUrl =
          typeof item.faviconUrl === "string" && item.faviconUrl.trim()
            ? item.faviconUrl.trim()
            : getDefaultFavicon(cleanUrl, platform);
        const startsAt = typeof item.startsAt === "string" ? item.startsAt.trim() : "";
        const expiresAt = typeof item.expiresAt === "string" ? item.expiresAt.trim() : "";
        const clicks = Number.isFinite(Number(item.clicks))
          ? Math.max(0, Number(item.clicks))
          : 0;
        const copies = Number.isFinite(Number(item.copies))
          ? Math.max(0, Number(item.copies))
          : 0;
        return {
          title,
          url: cleanUrl,
          platform,
          badgeText,
          linkGroup,
          faviconUrl,
          startsAt,
          expiresAt,
          clicks,
          copies,
          enabled: item.enabled === false || item.enabled === 0 ? 0 : 1,
          position: idx,
        };
      });

    const mergedApps = deriveConnectedApps(safeParseJson(connectedApps, {}), sanitizedItems);
    const statsJson = JSON.stringify(safeParseJson(socialStats, {}));
    const appsJson = JSON.stringify(mergedApps);

    await db.execute(
      `UPDATE users SET name=?, bio=?, tagline=?, profileImage=?, pageTheme=?, isPrivate=?, showInDiscover=?, shareKey=?, shareKeyExpiresAt=?, allowedViewers=?, socialStats=?, connectedApps=?, showFollowersPublic=? WHERE id=?`,
      [
        name,
        bio,
        tagline,
        finalProfileImage,
        finalTheme,
        privateVal,
        discoverVal,
        shareKey,
        finalShareExpiry,
        cleanAllowed,
        statsJson,
        appsJson,
        showFollowersVal,
        user.id,
      ]
    );

    await db.execute("DELETE FROM profile_items WHERE userId=?", [user.id]);
    for (const item of sanitizedItems) {
      await db.execute(
        `INSERT INTO profile_items (userId, title, url, platform, badgeText, linkGroup, faviconUrl, startsAt, expiresAt, clicks, copies, enabled, position)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [
          user.id,
          item.title,
          item.url,
          item.platform,
          item.badgeText,
          item.linkGroup,
          item.faviconUrl,
          item.startsAt,
          item.expiresAt,
          item.clicks,
          item.copies,
          item.enabled,
          item.position,
        ]
      );
    }

    if (Array.isArray(vaultSnippets)) {
      await db.execute("DELETE FROM vault_snippets WHERE userId=?", [user.id]);
      const cleanSnippets = vaultSnippets
        .filter((s) => s && typeof s.content === "string" && s.content.trim().length > 0)
        .map((s, idx) => ({
          label: String(s.label || "Quick Note").trim().slice(0, 60) || "Quick Note",
          content: String(s.content).trim().slice(0, 1000),
          category: String(s.category || "note").trim().toLowerCase().slice(0, 24),
          shareWithFriends: s.shareWithFriends ? 1 : 0,
          position: idx,
        }));

      for (const snip of cleanSnippets) {
        await db.execute(
          `INSERT INTO vault_snippets (userId, label, content, category, shareWithFriends, position) VALUES (?,?,?,?,?,?)`,
          [user.id, snip.label, snip.content, snip.category, snip.shareWithFriends, snip.position]
        );
      }
    }

    const findFirstUrl = (plat) =>
      sanitizedItems.find((i) => i.platform === plat && i.enabled)?.url || "";

    const legacyData = {
      instagram: findFirstUrl("instagram") || instagram,
      linkedin: findFirstUrl("linkedin") || linkedin,
      github: findFirstUrl("github") || github,
      youtube: findFirstUrl("youtube") || youtube,
      reddit: findFirstUrl("reddit") || reddit,
      website1: findFirstUrl("website") || website1,
      website2: findFirstUrl("portfolio") || website2,
    };

    const existingLinks = await db.queryOne("SELECT id FROM links WHERE userId=?", [user.id]);
    if (existingLinks) {
      await db.execute(
        `UPDATE links SET instagram=?, linkedin=?, github=?, youtube=?, reddit=?, website1=?, website2=? WHERE userId=?`,
        [
          legacyData.instagram,
          legacyData.linkedin,
          legacyData.github,
          legacyData.youtube,
          legacyData.reddit,
          legacyData.website1,
          legacyData.website2,
          user.id,
        ]
      );
    } else {
      await db.execute(
        `INSERT INTO links (userId, instagram, linkedin, github, youtube, reddit, website1, website2) VALUES (?,?,?,?,?,?,?,?)`,
        [
          user.id,
          legacyData.instagram,
          legacyData.linkedin,
          legacyData.github,
          legacyData.youtube,
          legacyData.reddit,
          legacyData.website1,
          legacyData.website2,
        ]
      );
    }

    await recordStatsSnapshot(user.id);
    return res.json({
      success: true,
      shareKey,
      shareKeyExpiresAt: finalShareExpiry,
      message: "Profile saved successfully!",
    });
  } catch (err) {
    console.error("saveProfile error:", err);
    return res.status(500).json({ success: false, message: "Database Error" });
  }
};

// ==========================
// GET PROFILE
// ==========================
const getProfile = async (req, res) => {
  try {
    const username = req.params.username;
    const friendKey = String(req.query.key || "").trim();

    const row = await db.queryOne(
      `SELECT
        users.id,
        users.username,
        users.name,
        users.bio,
        users.tagline,
        users.profileImage,
        users.pageTheme,
        users.profileViews,
        users.isPrivate,
        users.showInDiscover,
        users.shareKey,
        users.shareKeyExpiresAt,
        users.allowedViewers,
        users.socialStats,
        users.connectedApps,
        users.showFollowersPublic,
        links.instagram,
        links.linkedin,
        links.github,
        links.youtube,
        links.reddit,
        links.website1,
        links.website2
      FROM users
      LEFT JOIN links ON users.id = links.userId
      WHERE users.username = ?`,
      [username]
    );

    if (!row) {
      return res.status(404).json({ success: false, message: "Profile Not Found", profile: null });
    }

    const isPrivate = Boolean(row.isPrivate);
    const isOwner = Boolean(req.user && req.user.username === row.username);

    let friendLinkExpired = false;
    let hasFriendKey = false;
    if (friendKey && row.shareKey && friendKey === row.shareKey) {
      if (row.shareKeyExpiresAt) {
        const expMs = Date.parse(row.shareKeyExpiresAt);
        if (Number.isFinite(expMs) && Date.now() > expMs) {
          friendLinkExpired = true;
        } else {
          hasFriendKey = true;
        }
      } else {
        hasFriendKey = true;
      }
    }

    const allowedList = String(row.allowedViewers || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const isApprovedFriend = Boolean(
      req.user && allowedList.includes(String(req.user.username || "").toLowerCase())
    );

    if (isPrivate && !isOwner && !hasFriendKey && !isApprovedFriend) {
      return res.json({
        success: true,
        isPrivate: true,
        isOwner: false,
        hasFriendAccess: false,
        friendLinkExpired,
        profile: null,
      });
    }

    const itemRows = await db.queryAll(
      `SELECT id, title, url, platform, badgeText, linkGroup, faviconUrl, startsAt, expiresAt, clicks, copies, enabled, position
       FROM profile_items
       WHERE userId = ?
       ORDER BY position ASC, id ASC`,
      [row.id]
    );

    const snippetRows = await db.queryAll(
      `SELECT id, label, content, category, shareWithFriends, position
       FROM vault_snippets
       WHERE userId = ?
       ORDER BY position ASC, id ASC`,
      [row.id]
    );

    let socialStats = safeParseJson(row.socialStats, {});
    const connectedApps = safeParseJson(row.connectedApps, {});
    const showFollowersPublic = row.showFollowersPublic !== 0;

    const lastSyncedMs = connectedApps.lastSyncedAt ? Date.parse(connectedApps.lastSyncedAt) : 0;
    const stale = !lastSyncedMs || Date.now() - lastSyncedMs > 5 * 60 * 1000;
    const hasAnyConnected = Boolean(
      connectedApps.githubHandle ||
        connectedApps.redditHandle ||
        connectedApps.youtubeHandle ||
        connectedApps.instagramAccessToken
    );

    if (connectedApps.autoSyncFollowers && hasAnyConnected && stale) {
      try {
        const synced = await syncConnectedStats({ connectedApps, socialStats });
        socialStats = synced.socialStats;
        connectedApps.lastSyncedAt = synced.syncedAt;
        await db.execute("UPDATE users SET socialStats=?, connectedApps=? WHERE id=?", [
          JSON.stringify(socialStats),
          JSON.stringify(connectedApps),
          row.id,
        ]);
        await recordStatsSnapshot(row.id);
      } catch {
        // Ignore transient sync error
      }
    }

    let items =
      itemRows && itemRows.length > 0
        ? itemRows.map((item) => {
            const url = normalizeLinkUrl(item.platform || "custom", item.url);
            return {
              id: String(item.id),
              title: item.title,
              url,
              platform: item.platform || "custom",
              badgeText: item.badgeText || "",
              linkGroup: item.linkGroup || "all",
              faviconUrl: item.faviconUrl || getDefaultFavicon(url, item.platform || "custom"),
              startsAt: item.startsAt || "",
              expiresAt: item.expiresAt || "",
              clicks: Number(item.clicks || 0),
              copies: Number(item.copies || 0),
              enabled: Boolean(item.enabled),
              position: item.position,
            };
          })
        : buildLegacyItems(row);

    // Filter out inactive/expired scheduled links for non-owner visitors
    if (!isOwner) {
      items = items.filter(isLinkActiveNow);
    }

    const vaultSnippets = (snippetRows || [])
      .filter((s) => isOwner || ((hasFriendKey || isApprovedFriend) && Boolean(s.shareWithFriends)))
      .map((s) => ({
        id: String(s.id),
        label: s.label,
        content: s.content,
        category: s.category || "note",
        shareWithFriends: Boolean(s.shareWithFriends),
        position: s.position,
      }));

    const safeConnectedApps = isOwner
      ? connectedApps
      : {
          autoSyncFollowers: Boolean(connectedApps.autoSyncFollowers),
          lastSyncedAt: connectedApps.lastSyncedAt || "",
          githubHandle: connectedApps.githubHandle || "",
          youtubeHandle: connectedApps.youtubeHandle || "",
          instagramHandle: connectedApps.instagramHandle || "",
        };

    return res.json({
      success: true,
      isPrivate,
      isOwner,
      hasFriendAccess: hasFriendKey || isApprovedFriend,
      friendLinkExpired: false,
      profile: {
        username: row.username,
        name: row.name || "",
        bio: row.bio || "",
        tagline: row.tagline || "",
        profileImage: row.profileImage || "",
        pageTheme: row.pageTheme || "lavender",
        profileViews: Number(row.profileViews || 0),
        isPrivate,
        showInDiscover: Boolean(row.showInDiscover),
        showFollowersPublic,
        shareKey: isOwner ? row.shareKey || "" : "",
        shareKeyExpiresAt: isOwner ? row.shareKeyExpiresAt || "" : "",
        allowedViewers: isOwner ? row.allowedViewers || "" : "",
        socialStats: isOwner || showFollowersPublic ? socialStats : {},
        connectedApps: safeConnectedApps,
        vaultSnippets,
        instagram: row.instagram || "",
        linkedin: row.linkedin || "",
        github: row.github || "",
        youtube: row.youtube || "",
        reddit: row.reddit || "",
        website1: row.website1 || "",
        website2: row.website2 || "",
        items,
      },
    });
  } catch (err) {
    console.error("getProfile error:", err);
    return res.status(500).json({ success: false, message: "Database Error" });
  }
};

// ==========================
// SYNC CONNECTED APPS LIVE
// ==========================
const syncStats = async (req, res) => {
  try {
    const username = req.user?.username;
    if (!username) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const user = await db.queryOne("SELECT * FROM users WHERE username = ?", [username]);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const currentStats = safeParseJson(user.socialStats, {});
    const incomingApps = req.body?.connectedApps
      ? safeParseJson(req.body.connectedApps, {})
      : safeParseJson(user.connectedApps, {});

    const result = await syncConnectedStats({
      connectedApps: incomingApps,
      socialStats: currentStats,
    });

    const updatedApps = { ...incomingApps, lastSyncedAt: result.syncedAt };
    await db.execute("UPDATE users SET socialStats=?, connectedApps=? WHERE id=?", [
      JSON.stringify(result.socialStats),
      JSON.stringify(updatedApps),
      user.id,
    ]);
    await recordStatsSnapshot(user.id);

    return res.json({
      success: true,
      socialStats: result.socialStats,
      connectedApps: updatedApps,
      report: result.report,
    });
  } catch {
    return res.status(500).json({ success: false, message: "Could not save synced stats" });
  }
};

// ==========================
// REGENERATE SECRET FRIEND SHARE KEY (with optional expiry)
// ==========================
const regenerateShareKey = async (req, res) => {
  try {
    const username = req.user?.username;
    if (!username) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const newKey = crypto.randomBytes(10).toString("hex");
    const hours = Number(req.body?.expiresInHours || 0);
    const shareKeyExpiresAt =
      Number.isFinite(hours) && hours > 0
        ? new Date(Date.now() + hours * 3600 * 1000).toISOString()
        : "";

    await db.execute("UPDATE users SET shareKey=?, shareKeyExpiresAt=? WHERE username=?", [
      newKey,
      shareKeyExpiresAt,
      username,
    ]);
    return res.json({ success: true, shareKey: newKey, shareKeyExpiresAt });
  } catch {
    return res.status(500).json({ success: false, message: "Could not regenerate link" });
  }
};

// ==========================
// AUTO-FETCH FAVICONS & LINK HEALTH CHECK
// ==========================
const checkLinksHealth = async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  if (items.length === 0) {
    return res.json({ success: true, results: {} });
  }

  const results = {};
  await Promise.all(
    items.slice(0, 20).map(async (item) => {
      const url = normalizeLinkUrl(item.platform || "custom", item.url);
      if (!url || !/^https?:\/\//i.test(url)) {
        results[item.id] = {
          ok: Boolean(url && url.startsWith("mailto:")),
          status: url?.startsWith("mailto:") ? 200 : 0,
          faviconUrl: "",
          message: url?.startsWith("mailto:") ? "Valid email" : "Invalid URL",
        };
        return;
      }

      const faviconUrl = getDefaultFavicon(url, item.platform || "custom");
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      try {
        let resp = await fetch(url, {
          method: "HEAD",
          redirect: "follow",
          signal: controller.signal,
          headers: { "User-Agent": "Profilio-LinkCheck/2.0" },
        });
        if (resp.status === 405 || resp.status === 403) {
          resp = await fetch(url, {
            method: "GET",
            redirect: "follow",
            signal: controller.signal,
            headers: { "User-Agent": "Profilio-LinkCheck/2.0" },
          });
        }
        results[item.id] = {
          ok: resp.status >= 200 && resp.status < 400,
          status: resp.status,
          faviconUrl,
          message: resp.status < 400 ? `Healthy (${resp.status})` : `Status ${resp.status}`,
        };
      } catch (e) {
        results[item.id] = {
          ok: false,
          status: 0,
          faviconUrl,
          message: e?.name === "AbortError" ? "Timed out" : "Unreachable",
        };
      } finally {
        clearTimeout(timer);
      }
    })
  );

  return res.json({ success: true, results });
};

// ==========================
// PERSONAL LIVE GROWTH & ANALYTICS
// ==========================
const getMyAnalytics = async (req, res) => {
  try {
    const username = req.user?.username;
    if (!username) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const shouldSync = req.query.sync === "1";
    const user = await db.queryOne("SELECT * FROM users WHERE username = ?", [username]);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    let socialStats = safeParseJson(user.socialStats, {});
    let connectedApps = safeParseJson(user.connectedApps, {});
    let syncReport = null;

    if (shouldSync) {
      try {
        const synced = await syncConnectedStats({ connectedApps, socialStats });
        socialStats = synced.socialStats;
        connectedApps = { ...connectedApps, lastSyncedAt: synced.syncedAt };
        syncReport = synced.report;
        await db.execute("UPDATE users SET socialStats=?, connectedApps=? WHERE id=?", [
          JSON.stringify(socialStats),
          JSON.stringify(connectedApps),
          user.id,
        ]);
      } catch {
        // Keep current values
      }
    }

    const itemRows = await db.queryAll(
      `SELECT id, title, url, platform, badgeText, linkGroup, clicks, copies, enabled, position
       FROM profile_items WHERE userId = ? ORDER BY (clicks + copies) DESC, position ASC`,
      [user.id]
    );

    const links = (itemRows || []).map((r) => ({
      id: String(r.id),
      title: r.title,
      url: normalizeLinkUrl(r.platform || "custom", r.url),
      platform: r.platform || "custom",
      badgeText: r.badgeText || "",
      linkGroup: r.linkGroup || "all",
      clicks: Number(r.clicks || 0),
      copies: Number(r.copies || 0),
      enabled: Boolean(r.enabled),
    }));

    const totalClicks = links.reduce((sum, l) => sum + l.clicks, 0);
    const totalCopies = links.reduce((sum, l) => sum + l.copies, 0);
    const profileViews = Number(user.profileViews || 0);

    await recordStatsSnapshot(user.id);

    const histRows = await db.queryAll(
      `SELECT id, profileViews, totalClicks, totalCopies, githubFollowers, youtubeSubscribers, instagramFollowers, websiteVisitors, recordedAt
       FROM stats_history WHERE userId = ? ORDER BY id DESC LIMIT 30`,
      [user.id]
    );

    const history = [...(histRows || [])].reverse().map((h) => ({
      ...h,
      profileViews: Number(h.profileViews || 0),
      totalClicks: Number(h.totalClicks || 0),
      totalCopies: Number(h.totalCopies || 0),
    }));
    const first = history[0];
    const calcNumDelta = (curStr, oldStr) => {
      const c = parseCompactNumber(curStr);
      const o = parseCompactNumber(oldStr);
      if (c === null || o === null) return 0;
      return c - o;
    };

    const deltas = {
      views: first ? profileViews - Number(first.profileViews || 0) : 0,
      clicks: first ? totalClicks - Number(first.totalClicks || 0) : 0,
      copies: first ? totalCopies - Number(first.totalCopies || 0) : 0,
      github: first ? calcNumDelta(socialStats.githubFollowers, first.githubFollowers) : 0,
      youtube: first ? calcNumDelta(socialStats.youtubeSubscribers, first.youtubeSubscribers) : 0,
      instagram: first ? calcNumDelta(socialStats.instagramFollowers, first.instagramFollowers) : 0,
    };

    const safeApps = {
      githubHandle: connectedApps.githubHandle || "",
      youtubeHandle: connectedApps.youtubeHandle || "",
      instagramHandle: connectedApps.instagramHandle || "",
      redditHandle: connectedApps.redditHandle || "",
      hasInstagramToken: Boolean(connectedApps.instagramAccessToken),
      hasYoutubeKey: Boolean(process.env.YOUTUBE_API_KEY),
      autoSyncFollowers: Boolean(connectedApps.autoSyncFollowers),
      lastSyncedAt: connectedApps.lastSyncedAt || "",
    };

    return res.json({
      success: true,
      summary: {
        username: user.username,
        name: user.name || user.username,
        profileViews,
        totalClicks,
        totalCopies,
        activeLinksCount: links.filter((l) => l.enabled).length,
        isPrivate: Boolean(user.isPrivate),
        shareKey: user.shareKey || "",
        topLink: links[0] || null,
      },
      socialStats,
      connectedApps: safeApps,
      syncReport,
      links,
      history,
      deltas,
    });
  } catch (err) {
    console.error("getMyAnalytics error:", err);
    return res.status(500).json({ success: false, message: "Database Error" });
  }
};

// ==========================
// SEE OTHER PEOPLE (opt-in public creators only)
// ==========================
const getDiscover = async (_req, res) => {
  try {
    const rows = await db.queryAll(
      `SELECT
        users.id,
        users.username,
        users.name,
        users.bio,
        users.tagline,
        users.profileImage,
        users.pageTheme,
        users.profileViews,
        users.socialStats,
        (SELECT COUNT(*) FROM profile_items WHERE profile_items.userId = users.id AND profile_items.enabled = 1) AS itemCount,
        links.instagram,
        links.linkedin,
        links.github,
        links.youtube,
        links.reddit,
        links.website1,
        links.website2
      FROM users
      LEFT JOIN links ON users.id = links.userId
      WHERE COALESCE(users.isPrivate, 0) = 0 AND COALESCE(users.showInDiscover, 0) = 1
      ORDER BY COALESCE(users.profileViews, 0) DESC, users.id DESC
      LIMIT 12`
    );

    const creators = (rows || []).map((r) => {
      const legacyCount = buildLegacyItems(r).length;
      return {
        username: r.username,
        name: r.name || r.username,
        bio: r.bio || "",
        tagline: r.tagline || "",
        profileImage: r.profileImage || "",
        pageTheme: r.pageTheme || "lavender",
        profileViews: Number(r.profileViews || 0),
        linkCount: Number(r.itemCount || 0) || legacyCount,
        socialStats: safeParseJson(r.socialStats, {}),
      };
    });
    return res.json({ success: true, creators });
  } catch {
    return res.status(500).json({ success: false, message: "Database Error" });
  }
};

// ==========================
// ANALYTICS: VIEW, CLICK & COPY
// ==========================
const recordProfileView = async (req, res) => {
  try {
    const { username } = req.params;
    const u = await db.queryOne("SELECT id FROM users WHERE username = ?", [username]);
    if (!u) return res.json({ success: true });
    await db.execute(
      `UPDATE users SET profileViews = COALESCE(profileViews, 0) + 1 WHERE id = ?`,
      [u.id]
    );
    await recordStatsSnapshot(u.id);
    return res.json({ success: true });
  } catch {
    return res.json({ success: true });
  }
};

const recordLinkClick = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.json({ success: true });
    const item = await db.queryOne("SELECT userId FROM profile_items WHERE id = ?", [id]);
    if (!item) return res.json({ success: true });
    await db.execute(`UPDATE profile_items SET clicks = COALESCE(clicks, 0) + 1 WHERE id = ?`, [id]);
    await recordStatsSnapshot(item.userId);
    return res.json({ success: true });
  } catch {
    return res.json({ success: true });
  }
};

const recordLinkCopy = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.json({ success: true });
    const item = await db.queryOne("SELECT userId FROM profile_items WHERE id = ?", [id]);
    if (!item) return res.json({ success: true });
    await db.execute(`UPDATE profile_items SET copies = COALESCE(copies, 0) + 1 WHERE id = ?`, [id]);
    await recordStatsSnapshot(item.userId);
    return res.json({ success: true });
  } catch {
    return res.json({ success: true });
  }
};

// ==========================
// EXPORT OWN DATA (GDPR / Public Launch Readiness)
// ==========================
const exportMyData = async (req, res) => {
  try {
    const username = req.user?.username;
    if (!username) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const user = await db.queryOne("SELECT * FROM users WHERE username = ?", [username]);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const items = await db.queryAll(
      "SELECT title, url, platform, badgeText, linkGroup, startsAt, expiresAt, clicks, copies, enabled, position FROM profile_items WHERE userId = ? ORDER BY position ASC",
      [user.id]
    );
    const vaultSnippets = await db.queryAll(
      "SELECT label, content, category, shareWithFriends, position FROM vault_snippets WHERE userId = ? ORDER BY position ASC",
      [user.id]
    );
    const vaultFiles = await db.queryAll(
      "SELECT label, category, fileName, mimeType, sizeBytes, notes, createdAt FROM vault_files WHERE userId = ? ORDER BY id DESC",
      [user.id]
    );
    const history = await db.queryAll(
      "SELECT profileViews, totalClicks, totalCopies, githubFollowers, youtubeSubscribers, instagramFollowers, websiteVisitors, recordedAt FROM stats_history WHERE userId = ? ORDER BY id DESC LIMIT 100",
      [user.id]
    );

    const apps = safeParseJson(user.connectedApps, {});
    delete apps.instagramAccessToken;

    return res.json({
      success: true,
      export: {
        exportedAt: new Date().toISOString(),
        account: {
          username: user.username,
          email: user.email || "",
          name: user.name || "",
          bio: user.bio || "",
          tagline: user.tagline || "",
          pageTheme: user.pageTheme || "lavender",
          isPrivate: Boolean(user.isPrivate),
          profileViews: Number(user.profileViews || 0),
          socialStats: safeParseJson(user.socialStats, {}),
          connectedApps: apps,
        },
        links: items,
        vaultSnippets,
        vaultFiles,
        analyticsHistory: history,
      },
    });
  } catch {
    return res.status(500).json({ success: false, message: "Export failed" });
  }
};

// ==========================
// INSTANT ACCOUNT PRIVACY UPDATE (Public <-> Private)
// ==========================
const updatePrivacy = async (req, res) => {
  try {
    const username = req.user?.username;
    if (!username) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const user = await db.queryOne("SELECT * FROM users WHERE username = ?", [username]);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const privateVal =
      req.body.isPrivate !== undefined
        ? req.body.isPrivate === true || req.body.isPrivate === 1 || req.body.isPrivate === "1"
          ? 1
          : 0
        : user.isPrivate
        ? 1
        : 0;

    const rawDiscover =
      req.body.showInDiscover !== undefined
        ? req.body.showInDiscover === true ||
          req.body.showInDiscover === 1 ||
          req.body.showInDiscover === "1"
        : Boolean(user.showInDiscover);
    const discoverVal = !privateVal && rawDiscover ? 1 : 0;

    const cleanAllowed =
      req.body.allowedViewers !== undefined
        ? String(req.body.allowedViewers || "")
            .split(",")
            .map((s) => s.trim().replace(/^@/, "").toLowerCase())
            .filter(Boolean)
            .join(", ")
        : String(user.allowedViewers || "");

    const shareKey = user.shareKey || crypto.randomBytes(10).toString("hex");

    await db.execute(
      `UPDATE users SET isPrivate = ?, showInDiscover = ?, allowedViewers = ?, shareKey = ? WHERE id = ?`,
      [privateVal, discoverVal, cleanAllowed, shareKey, user.id]
    );

    return res.json({
      success: true,
      privacy: {
        isPrivate: Boolean(privateVal),
        showInDiscover: Boolean(discoverVal),
        allowedViewers: cleanAllowed,
        shareKey,
        shareKeyExpiresAt: user.shareKeyExpiresAt || "",
      },
    });
  } catch (err) {
    console.error("updatePrivacy error:", err);
    return res.status(500).json({ success: false, message: "Could not update privacy setting" });
  }
};

module.exports = {
  saveProfile,
  getProfile,
  getDiscover,
  syncStats,
  regenerateShareKey,
  checkLinksHealth,
  getMyAnalytics,
  exportMyData,
  updatePrivacy,
  recordProfileView,
  recordLinkClick,
  recordLinkCopy,
};
