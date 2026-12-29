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

  // Auto-heal accidentally doubled domain prefixes (e.g. https://linkedin.com/in/www.linkedin.com/in/...)
  val = val.replace(
    /^https?:\/\/(?:www\.)?linkedin\.com\/in\/((?:https?:\/\/)?(?:www\.)?linkedin\.com\/.*)$/i,
    "$1"
  );
  val = val.replace(
    /^https?:\/\/(?:www\.)?instagram\.com\/((?:https?:\/\/)?(?:www\.)?instagram\.com\/.*)$/i,
    "$1"
  );

  if (/^https?:\/\//i.test(val) || /^mailto:/i.test(val)) return val;

  // If user pasted a domain without https:// (e.g. www.linkedin.com/in/... or instagram.com/...)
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

function buildLegacyItems(row) {
  if (!row) return [];
  const order = ["website1", "website2", "instagram", "linkedin", "github", "youtube", "reddit"];
  const items = [];
  for (const key of order) {
    const raw = (row[key] || "").trim();
    if (!raw) continue;
    const meta = PLATFORM_DEFAULTS[key];
    items.push({
      id: `legacy-${key}`,
      title: meta.title,
      url: normalizeLinkUrl(meta.platform, raw),
      platform: meta.platform,
      badgeText: "",
      clicks: 0,
      enabled: true,
      position: items.length,
    });
  }
  return items;
}

// Auto-derive connected handles from profile link items if user hasn't typed them separately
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

function recordStatsSnapshot(userId) {
  if (!userId) return;
  db.get(
    `SELECT u.profileViews, u.socialStats, COALESCE((SELECT SUM(clicks) FROM profile_items WHERE userId = u.id), 0) AS totalClicks
     FROM users u WHERE u.id = ?`,
    [userId],
    (err, row) => {
      if (err || !row) return;
      const stats = safeParseJson(row.socialStats, {});
      const profileViews = Number(row.profileViews || 0);
      const totalClicks = Number(row.totalClicks || 0);
      const gh = String(stats.githubFollowers || "");
      const yt = String(stats.youtubeSubscribers || "");
      const ig = String(stats.instagramFollowers || "");
      const web = String(stats.websiteVisitors || "");

      db.get(
        `SELECT * FROM stats_history WHERE userId = ? ORDER BY id DESC LIMIT 1`,
        [userId],
        (histErr, last) => {
          if (histErr) return;
          if (
            last &&
            Number(last.profileViews) === profileViews &&
            Number(last.totalClicks) === totalClicks &&
            String(last.githubFollowers || "") === gh &&
            String(last.youtubeSubscribers || "") === yt &&
            String(last.instagramFollowers || "") === ig &&
            String(last.websiteVisitors || "") === web
          ) {
            return;
          }
          db.run(
            `INSERT INTO stats_history (userId, profileViews, totalClicks, githubFollowers, youtubeSubscribers, instagramFollowers, websiteVisitors)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [userId, profileViews, totalClicks, gh, yt, ig, web]
          );
        }
      );
    }
  );
}

// ==========================
// SAVE PROFILE
// ==========================
const saveProfile = (req, res) => {
  const {
    username,
    name = "",
    bio = "",
    tagline = "",
    pageTheme = "lavender",
    isPrivate = false,
    showInDiscover = false,
    allowedViewers = "",
    showFollowersPublic = true,
    socialStats = {},
    connectedApps = {},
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

  db.get("SELECT * FROM users WHERE username=?", [username], (err, user) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Database Error" });
    }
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
        const clicks = Number.isFinite(Number(item.clicks))
          ? Math.max(0, Number(item.clicks))
          : 0;
        return {
          title,
          url: cleanUrl,
          platform,
          badgeText,
          clicks,
          enabled: item.enabled === false || item.enabled === 0 ? 0 : 1,
          position: idx,
        };
      });

    const mergedApps = deriveConnectedApps(safeParseJson(connectedApps, {}), sanitizedItems);
    const statsJson = JSON.stringify(safeParseJson(socialStats, {}));
    const appsJson = JSON.stringify(mergedApps);

    db.run(
      `UPDATE users SET name=?, bio=?, tagline=?, profileImage=?, pageTheme=?, isPrivate=?, showInDiscover=?, shareKey=?, allowedViewers=?, socialStats=?, connectedApps=?, showFollowersPublic=? WHERE id=?`,
      [
        name,
        bio,
        tagline,
        finalProfileImage,
        finalTheme,
        privateVal,
        discoverVal,
        shareKey,
        cleanAllowed,
        statsJson,
        appsJson,
        showFollowersVal,
        user.id,
      ],
      (updateErr) => {
        if (updateErr) {
          return res.status(500).json({ success: false, message: "Unable to Update" });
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

        db.serialize(() => {
          db.run("DELETE FROM profile_items WHERE userId=?", [user.id]);

          const stmt = db.prepare(
            `INSERT INTO profile_items (userId, title, url, platform, badgeText, clicks, enabled, position) VALUES (?,?,?,?,?,?,?,?)`
          );
          for (const item of sanitizedItems) {
            stmt.run([
              user.id,
              item.title,
              item.url,
              item.platform,
              item.badgeText,
              item.clicks,
              item.enabled,
              item.position,
            ]);
          }
          stmt.finalize();

          db.get("SELECT id FROM links WHERE userId=?", [user.id], (linkErr, row) => {
            if (linkErr) {
              return res.status(500).json({ success: false, message: "Unable to save links" });
            }

            const finish = () => {
              recordStatsSnapshot(user.id);
              res.json({
                success: true,
                shareKey,
                message: "Profile saved successfully!",
              });
            };

            if (row) {
              db.run(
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
                ],
                finish
              );
            } else {
              db.run(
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
                ],
                finish
              );
            }
          });
        });
      }
    );
  });
};

// ==========================
// GET PROFILE (supports Private owner, Friend shareKey, or Approved Friend username)
// ==========================
const getProfile = (req, res) => {
  const username = req.params.username;
  const friendKey = String(req.query.key || "").trim();

  db.get(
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
    [username],
    (err, row) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Database Error" });
      }
      if (!row) {
        return res.status(404).json({ success: false, message: "Profile Not Found", profile: null });
      }

      const isPrivate = Boolean(row.isPrivate);
      const isOwner = Boolean(req.user && req.user.username === row.username);
      const hasFriendKey = Boolean(friendKey && row.shareKey && friendKey === row.shareKey);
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
          profile: null,
        });
      }

      db.all(
        `SELECT id, title, url, platform, badgeText, clicks, enabled, position
         FROM profile_items
         WHERE userId = ?
         ORDER BY position ASC, id ASC`,
        [row.id],
        async (itemsErr, itemRows) => {
          if (itemsErr) {
            return res.status(500).json({ success: false, message: "Database Error" });
          }

          let socialStats = safeParseJson(row.socialStats, {});
          const connectedApps = safeParseJson(row.connectedApps, {});
          const showFollowersPublic = row.showFollowersPublic !== 0;

          // Auto-sync live followers in background/inline if enabled and stale (>5 mins)
          const lastSyncedMs = connectedApps.lastSyncedAt
            ? Date.parse(connectedApps.lastSyncedAt)
            : 0;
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
              db.run("UPDATE users SET socialStats=?, connectedApps=? WHERE id=?", [
                JSON.stringify(socialStats),
                JSON.stringify(connectedApps),
                row.id,
              ], () => recordStatsSnapshot(row.id));
            } catch {
              // Keep existing stats if sync fails
            }
          }

          const items =
            itemRows && itemRows.length > 0
              ? itemRows.map((item) => ({
                  id: String(item.id),
                  title: item.title,
                  url: normalizeLinkUrl(item.platform || "custom", item.url),
                  platform: item.platform || "custom",
                  badgeText: item.badgeText || "",
                  clicks: Number(item.clicks || 0),
                  enabled: Boolean(item.enabled),
                  position: item.position,
                }))
              : buildLegacyItems(row);

          // Redact secret tokens & private settings from non-owner visitors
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
              allowedViewers: isOwner ? row.allowedViewers || "" : "",
              socialStats: isOwner || showFollowersPublic ? socialStats : {},
              connectedApps: safeConnectedApps,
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
        }
      );
    }
  );
};

// ==========================
// SYNC CONNECTED APPS LIVE
// ==========================
const syncStats = (req, res) => {
  const username = req.user?.username;
  if (!username) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  db.get("SELECT * FROM users WHERE username = ?", [username], async (err, user) => {
    if (err || !user) {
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
    db.run(
      "UPDATE users SET socialStats=?, connectedApps=? WHERE id=?",
      [JSON.stringify(result.socialStats), JSON.stringify(updatedApps), user.id],
      (saveErr) => {
        if (saveErr) {
          return res.status(500).json({ success: false, message: "Could not save synced stats" });
        }
        recordStatsSnapshot(user.id);
        return res.json({
          success: true,
          socialStats: result.socialStats,
          connectedApps: updatedApps,
          report: result.report,
        });
      }
    );
  });
};

// ==========================
// REGENERATE SECRET FRIEND SHARE KEY
// ==========================
const regenerateShareKey = (req, res) => {
  const username = req.user?.username;
  if (!username) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
  const newKey = crypto.randomBytes(10).toString("hex");
  db.run("UPDATE users SET shareKey=? WHERE username=?", [newKey, username], (err) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Could not regenerate link" });
    }
    return res.json({ success: true, shareKey: newKey });
  });
};

// ==========================
// SEE OTHER PEOPLE (opt-in public creators only)
// ==========================
const getDiscover = (_req, res) => {
  db.all(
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
    LIMIT 12`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Database Error" });
      }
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
    }
  );
};

// ==========================
// PERSONAL LIVE GROWTH & ANALYTICS (Owner Only)
// ==========================
const getMyAnalytics = (req, res) => {
  const username = req.user?.username;
  if (!username) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const shouldSync = req.query.sync === "1";

  db.get("SELECT * FROM users WHERE username = ?", [username], async (err, user) => {
    if (err || !user) {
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
        await new Promise((resolve) => {
          db.run(
            "UPDATE users SET socialStats=?, connectedApps=? WHERE id=?",
            [JSON.stringify(socialStats), JSON.stringify(connectedApps), user.id],
            () => resolve()
          );
        });
      } catch {
        // Keep current values
      }
    }

    db.all(
      `SELECT id, title, url, platform, badgeText, clicks, enabled, position
       FROM profile_items WHERE userId = ? ORDER BY clicks DESC, position ASC`,
      [user.id],
      (itemsErr, itemRows) => {
        if (itemsErr) {
          return res.status(500).json({ success: false, message: "Database Error" });
        }

        const links = (itemRows || []).map((r) => ({
          id: String(r.id),
          title: r.title,
          url: normalizeLinkUrl(r.platform || "custom", r.url),
          platform: r.platform || "custom",
          badgeText: r.badgeText || "",
          clicks: Number(r.clicks || 0),
          enabled: Boolean(r.enabled),
        }));

        const totalClicks = links.reduce((sum, l) => sum + l.clicks, 0);
        const profileViews = Number(user.profileViews || 0);

        recordStatsSnapshot(user.id);

        db.all(
          `SELECT id, profileViews, totalClicks, githubFollowers, youtubeSubscribers, instagramFollowers, websiteVisitors, recordedAt
           FROM stats_history WHERE userId = ? ORDER BY id DESC LIMIT 30`,
          [user.id],
          (histErr, histRows) => {
            if (histErr) {
              return res.status(500).json({ success: false, message: "Database Error" });
            }

            const history = [...(histRows || [])].reverse();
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
              github: first ? calcNumDelta(socialStats.githubFollowers, first.githubFollowers) : 0,
              youtube: first
                ? calcNumDelta(socialStats.youtubeSubscribers, first.youtubeSubscribers)
                : 0,
              instagram: first
                ? calcNumDelta(socialStats.instagramFollowers, first.instagramFollowers)
                : 0,
            };

            const safeApps = {
              githubHandle: connectedApps.githubHandle || "",
              youtubeHandle: connectedApps.youtubeHandle || "",
              instagramHandle: connectedApps.instagramHandle || "",
              redditHandle: connectedApps.redditHandle || "",
              hasInstagramToken: Boolean(
                connectedApps.instagramAccessToken || process.env.INSTAGRAM_ACCESS_TOKEN
              ),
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
          }
        );
      }
    );
  });
};

// ==========================
// ANALYTICS: VIEW & CLICK
// ==========================
const recordProfileView = (req, res) => {
  const { username } = req.params;
  db.get("SELECT id FROM users WHERE username = ?", [username], (err, u) => {
    if (err || !u) return res.json({ success: true });
    db.run(
      `UPDATE users SET profileViews = COALESCE(profileViews, 0) + 1 WHERE id = ?`,
      [u.id],
      () => {
        recordStatsSnapshot(u.id);
        return res.json({ success: true });
      }
    );
  });
};

const recordLinkClick = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    return res.json({ success: true });
  }
  db.get("SELECT userId FROM profile_items WHERE id = ?", [id], (err, item) => {
    if (err || !item) return res.json({ success: true });
    db.run(`UPDATE profile_items SET clicks = COALESCE(clicks, 0) + 1 WHERE id = ?`, [id], () => {
      recordStatsSnapshot(item.userId);
      return res.json({ success: true });
    });
  });
};

module.exports = {
  saveProfile,
  getProfile,
  getDiscover,
  syncStats,
  regenerateShareKey,
  getMyAnalytics,
  recordProfileView,
  recordLinkClick,
};
