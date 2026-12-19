function formatCompactCount(num) {
  const n = Number(num);
  if (!Number.isFinite(n)) return "";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n % 1_000 === 0 ? 0 : 1)}K`;
  return String(n);
}

function extractHandle(platform, raw) {
  const val = String(raw || "").trim();
  if (!val) return "";
  try {
    const withProto = /^https?:\/\//i.test(val) ? val : `https://${val}`;
    if (val.includes("/") || val.includes(".")) {
      const u = new URL(withProto);
      const parts = u.pathname.split("/").filter(Boolean);
      if (platform === "youtube") {
        const atPart = parts.find((p) => p.startsWith("@"));
        return atPart ? atPart.slice(1) : parts[parts.length - 1] || "";
      }
      if (platform === "reddit") {
        const idx = parts.findIndex((p) => p === "user" || p === "u");
        return idx >= 0 && parts[idx + 1] ? parts[idx + 1] : parts[0] || "";
      }
      return (parts[0] || "").replace(/^@/, "");
    }
  } catch {
    // Fall back to string strip
  }
  return val.replace(/^@/, "").replace(/^u\//, "");
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function syncGithub(handle) {
  const clean = extractHandle("github", handle);
  if (!clean) return { ok: false, reason: "No GitHub username" };
  try {
    const res = await fetchWithTimeout(`https://api.github.com/users/${encodeURIComponent(clean)}`, {
      headers: { "User-Agent": "Profilio-App", Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return { ok: false, reason: `GitHub returned ${res.status}` };
    const data = await res.json();
    return {
      ok: true,
      followers: Number(data.followers || 0),
      formatted: formatCompactCount(data.followers || 0),
      handle: data.login || clean,
    };
  } catch (err) {
    return { ok: false, reason: err.message || "GitHub sync failed" };
  }
}

async function syncReddit(handle) {
  const clean = extractHandle("reddit", handle);
  if (!clean) return { ok: false, reason: "No Reddit username" };
  try {
    const res = await fetchWithTimeout(
      `https://www.reddit.com/user/${encodeURIComponent(clean)}/about.json`,
      { headers: { "User-Agent": "Profilio/2.0" } }
    );
    if (!res.ok) return { ok: false, reason: `Reddit returned ${res.status}` };
    const json = await res.json();
    const karma = json?.data?.total_karma;
    if (karma === undefined) return { ok: false, reason: "Karma not found" };
    return {
      ok: true,
      karma: Number(karma),
      formatted: `${formatCompactCount(karma)} karma`,
      handle: clean,
    };
  } catch (err) {
    return { ok: false, reason: err.message || "Reddit sync failed" };
  }
}

async function syncYoutube(handle) {
  const clean = extractHandle("youtube", handle);
  if (!clean) return { ok: false, reason: "No YouTube handle" };

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (apiKey) {
    try {
      const apiRes = await fetchWithTimeout(
        `https://www.googleapis.com/youtube/v3/channels?part=statistics&forHandle=${encodeURIComponent(
          clean
        )}&key=${encodeURIComponent(apiKey)}`
      );
      const data = await apiRes.json();
      const subs = data?.items?.[0]?.statistics?.subscriberCount;
      if (subs !== undefined) {
        return {
          ok: true,
          subscribers: Number(subs),
          formatted: formatCompactCount(subs),
          handle: clean,
        };
      }
    } catch {
      // Fallback below
    }
  }

  // Safe public handle check (may be rate-limited or consent-gated in some regions)
  try {
    const pageRes = await fetchWithTimeout(`https://www.youtube.com/@${encodeURIComponent(clean)}`, {
      headers: { "User-Agent": "Mozilla/5.0", "Accept-Language": "en-US,en;q=0.9" },
    });
    if (pageRes.ok) {
      const html = await pageRes.text();
      const match = html.match(/"subscriberCountText":\{"simpleText":"([^"]+)"/);
      if (match && match[1]) {
        const cleaned = match[1].replace(/\s*subscribers?/i, "").trim();
        return { ok: true, formatted: cleaned, handle: clean };
      }
    }
  } catch {
    // Ignore
  }

  return {
    ok: false,
    reason: "Add YOUTUBE_API_KEY in backend/.env or enter your subscriber count manually",
  };
}

async function syncInstagram(handle, token) {
  const clean = extractHandle("instagram", handle);
  const accessToken = (token || process.env.INSTAGRAM_ACCESS_TOKEN || "").trim();
  if (!accessToken) {
    return {
      ok: false,
      reason:
        "Instagram requires an official Instagram Business/Creator Graph API Access Token for live follower sync.",
    };
  }

  try {
    const res = await fetchWithTimeout(
      `https://graph.instagram.com/me?fields=username,followers_count&access_token=${encodeURIComponent(
        accessToken
      )}`
    );
    const data = await res.json();
    if (data && data.followers_count !== undefined) {
      return {
        ok: true,
        followers: Number(data.followers_count),
        formatted: formatCompactCount(data.followers_count),
        handle: data.username || clean,
      };
    }
    return {
      ok: false,
      reason: data?.error?.message || "Could not read followers_count from Instagram Graph API",
    };
  } catch (err) {
    return { ok: false, reason: err.message || "Instagram Graph API error" };
  }
}

async function syncConnectedStats({ connectedApps = {}, socialStats = {} }) {
  const nextStats = { ...socialStats };
  const report = {};

  const tasks = [];

  if (connectedApps.githubHandle) {
    tasks.push(
      syncGithub(connectedApps.githubHandle).then((r) => {
        report.github = r;
        if (r.ok && r.formatted) nextStats.githubFollowers = r.formatted;
      })
    );
  }

  if (connectedApps.redditHandle) {
    tasks.push(
      syncReddit(connectedApps.redditHandle).then((r) => {
        report.reddit = r;
        if (r.ok && r.formatted && !nextStats.customStatValue) {
          nextStats.customStatLabel = nextStats.customStatLabel || "Reddit";
          nextStats.customStatValue = r.formatted;
        }
      })
    );
  }

  if (connectedApps.youtubeHandle) {
    tasks.push(
      syncYoutube(connectedApps.youtubeHandle).then((r) => {
        report.youtube = r;
        if (r.ok && r.formatted) nextStats.youtubeSubscribers = r.formatted;
      })
    );
  }

  if (connectedApps.instagramHandle || connectedApps.instagramAccessToken) {
    tasks.push(
      syncInstagram(connectedApps.instagramHandle, connectedApps.instagramAccessToken).then((r) => {
        report.instagram = r;
        if (r.ok && r.formatted) nextStats.instagramFollowers = r.formatted;
      })
    );
  }

  await Promise.all(tasks);
  return { socialStats: nextStats, report, syncedAt: new Date().toISOString() };
}

module.exports = {
  syncConnectedStats,
  extractHandle,
  formatCompactCount,
};
