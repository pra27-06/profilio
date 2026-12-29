import { useCallback, useEffect, useState } from "react";
import { Link } from "wouter";
import {
  Activity,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Github,
  Globe,
  Instagram,
  Loader2,
  MousePointerClick,
  Radio,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Youtube,
} from "lucide-react";
import { AppLayout } from "@/components/layout";
import { PlatformIcon } from "@/components/platform-icon";
import { useToast } from "@/components/toast";
import { useAuth } from "@/lib/auth";
import { PLATFORMS, displayHandle } from "@/lib/platforms";
import type { PlatformKey } from "@/lib/types";

interface AnalyticsLink {
  id: string;
  title: string;
  url: string;
  platform: PlatformKey;
  badgeText?: string;
  clicks: number;
  copies: number;
  enabled: boolean;
}

interface HistoryPoint {
  id: number;
  profileViews: number;
  totalClicks: number;
  totalCopies: number;
  githubFollowers: string;
  youtubeSubscribers: string;
  instagramFollowers: string;
  websiteVisitors: string;
  recordedAt: string;
}

interface AnalyticsPayload {
  summary: {
    username: string;
    name: string;
    profileViews: number;
    totalClicks: number;
    totalCopies: number;
    activeLinksCount: number;
    isPrivate: boolean;
    shareKey: string;
    topLink: AnalyticsLink | null;
  };
  socialStats: {
    youtubeSubscribers?: string;
    websiteVisitors?: string;
    instagramFollowers?: string;
    githubFollowers?: string;
    customStatLabel?: string;
    customStatValue?: string;
  };
  connectedApps: {
    githubHandle: string;
    youtubeHandle: string;
    instagramHandle: string;
    redditHandle: string;
    hasInstagramToken: boolean;
    hasYoutubeKey: boolean;
    autoSyncFollowers: boolean;
    lastSyncedAt: string;
  };
  links: AnalyticsLink[];
  history: HistoryPoint[];
  deltas: {
    views: number;
    clicks: number;
    copies: number;
    github: number;
    youtube: number;
    instagram: number;
  };
}

function DeltaPill({ value }: { value: number }) {
  if (!value) return null;
  const positive = value > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-black ${
        positive
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
          : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
      }`}
    >
      {positive ? `+${value}` : value}
    </span>
  );
}

function GrowthChart({ history }: { history: HistoryPoint[] }) {
  if (history.length === 0) {
    return (
      <div className="h-52 flex flex-col items-center justify-center text-center rounded-2xl border border-dashed bg-muted/20 p-6">
        <TrendingUp className="h-8 w-8 text-primary/60 mb-2" />
        <p className="text-sm font-extrabold">No growth snapshots yet</p>
        <p className="text-xs text-muted-foreground mt-1">
          Click Sync Now or share your page—every view, click, and follower change plots here!
        </p>
      </div>
    );
  }

  const points =
    history.length === 1
      ? [history[0], history[0]]
      : history;

  const width = 640;
  const height = 210;
  const padX = 28;
  const padY = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const maxVal = Math.max(
    5,
    ...points.map((p) => Math.max(p.profileViews, p.totalClicks))
  );

  const toXY = (idx: number, val: number) => {
    const x = padX + (idx / (points.length - 1)) * innerW;
    const y = padY + innerH - (val / maxVal) * innerH;
    return { x, y };
  };

  const viewCoords = points.map((p, i) => toXY(i, p.profileViews));
  const clickCoords = points.map((p, i) => toXY(i, p.totalClicks));

  const linePath = (coords: { x: number; y: number }[]) =>
    coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");

  const areaPath = (coords: { x: number; y: number }[]) =>
    `${linePath(coords)} L${coords[coords.length - 1].x.toFixed(1)},${(height - padY).toFixed(
      1
    )} L${coords[0].x.toFixed(1)},${(height - padY).toFixed(1)} Z`;

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-violet-600" />
            Profile Views
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-pink-500" />
            Link Clicks
          </span>
        </div>
        <span className="text-muted-foreground">
          {history.length} recorded {history.length === 1 ? "snapshot" : "snapshots"}
        </span>
      </div>

      <div className="w-full overflow-hidden rounded-2xl border bg-gradient-to-b from-purple-50/50 to-white dark:from-purple-950/20 dark:to-background p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible">
          <defs>
            <linearGradient id="viewsArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="clicksArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ec4899" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#ec4899" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75, 1].map((t) => {
            const y = padY + innerH * (1 - t);
            return (
              <g key={t}>
                <line
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.08"
                  strokeDasharray="4 4"
                />
                <text
                  x={4}
                  y={y + 4}
                  fontSize="10"
                  fill="currentColor"
                  opacity="0.45"
                  fontWeight="700"
                >
                  {Math.round(maxVal * t)}
                </text>
              </g>
            );
          })}

          <path d={areaPath(viewCoords)} fill="url(#viewsArea)" />
          <path d={areaPath(clickCoords)} fill="url(#clicksArea)" />

          <path
            d={linePath(viewCoords)}
            fill="none"
            stroke="#7c3aed"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={linePath(clickCoords)}
            fill="none"
            stroke="#ec4899"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {viewCoords.map((c, i) => (
            <circle key={`v-${i}`} cx={c.x} cy={c.y} r="4" fill="#7c3aed" stroke="#fff" strokeWidth="1.5">
              <title>Views: {points[i].profileViews}</title>
            </circle>
          ))}
          {clickCoords.map((c, i) => (
            <circle key={`c-${i}`} cx={c.x} cy={c.y} r="4" fill="#ec4899" stroke="#fff" strokeWidth="1.5">
              <title>Clicks: {points[i].totalClicks}</title>
            </circle>
          ))}
        </svg>
      </div>
    </div>
  );
}

export default function Analytics() {
  const { token, username } = useAuth();
  const { toast } = useToast();

  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadAnalytics = useCallback(
    async (withSync = false, silent = false) => {
      if (!token) return;
      if (!silent) setRefreshing(true);
      try {
        const res = await fetch(`/api/profile/analytics/me${withSync ? "?sync=1" : ""}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (json.success) {
          setData(json);
          if (withSync && !silent) {
            toast({
              title: "Live stats refreshed! 📡",
              description: "Latest views, clicks, and connected followers loaded.",
            });
          }
        }
      } catch {
        if (!silent) {
          toast({
            title: "Could not refresh analytics",
            variant: "destructive",
          });
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, toast]
  );

  useEffect(() => {
    loadAnalytics(false, true);
  }, [loadAnalytics]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      loadAnalytics(true, true);
    }, 30000);
    return () => clearInterval(id);
  }, [autoRefresh, loadAnalytics]);

  const copyLink = async (item: AnalyticsLink) => {
    await navigator.clipboard.writeText(item.url);
    setCopiedId(item.id);
    toast({ title: `${item.title} copied!`, description: displayHandle(item.url) });
    setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1500);
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex h-full min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!data) {
    return (
      <AppLayout>
        <div className="p-8 text-center text-muted-foreground font-bold">
          Could not load your live growth dashboard.
        </div>
      </AppLayout>
    );
  }

  const { summary, socialStats, connectedApps, links, history, deltas } = data;
  const maxClicks = Math.max(1, ...links.map((l) => l.clicks));
  const sharedPageHref =
    summary.isPrivate && summary.shareKey
      ? `/p/${summary.username}?key=${encodeURIComponent(summary.shareKey)}`
      : `/p/${summary.username}`;

  return (
    <AppLayout>
      <div className="p-5 md:p-8 max-w-7xl mx-auto space-y-6">
        {/* Top Personal Live Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-card border rounded-3xl p-5 shadow-xs">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
                <Activity className="h-6 w-6 text-primary" />
                <span>My Personal Live Growth</span>
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-black">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                LIVE PRIVATE VIEW
              </span>
            </div>
            <p className="text-sm text-muted-foreground font-medium mt-1">
              Just for you (@{username}) — watch your page views, link clicks, and connected followers grow in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border bg-background text-xs font-extrabold cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded accent-violet-600 w-3.5 h-3.5"
              />
              <Radio className={`h-3.5 w-3.5 ${autoRefresh ? "text-emerald-500 animate-pulse" : "text-muted-foreground"}`} />
              <span>Auto-refresh (30s)</span>
            </label>

            <button
              type="button"
              onClick={() => loadAnalytics(true, false)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs font-extrabold shadow-sm hover:scale-[1.02] transition-all cursor-pointer disabled:opacity-60"
            >
              {refreshing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              <span>Sync Live Now</span>
            </button>

            <Link
              href={sharedPageHref}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border bg-card hover:bg-secondary text-xs font-extrabold transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open Shared Page</span>
            </Link>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-3xl bg-card border p-5 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-muted-foreground uppercase">
                Total Page Views
              </span>
              <div className="w-9 h-9 rounded-2xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 flex items-center justify-center">
                <Eye className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black">{summary.profileViews}</span>
              <DeltaPill value={deltas.views} />
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              Visitors opening your shared page
            </p>
          </div>

          <div className="rounded-3xl bg-card border p-5 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-muted-foreground uppercase">
                Clicks &amp; Copies
              </span>
              <div className="w-9 h-9 rounded-2xl bg-pink-100 dark:bg-pink-950/60 text-pink-600 flex items-center justify-center">
                <MousePointerClick className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black">{summary.totalClicks}</span>
              <DeltaPill value={deltas.clicks} />
              <span className="text-sm font-black text-purple-600 dark:text-purple-300">
                / {summary.totalCopies} copies
              </span>
              <DeltaPill value={deltas.copies} />
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              Across {summary.activeLinksCount} active links
            </p>
          </div>

          <div className="rounded-3xl bg-card border p-5 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-muted-foreground uppercase">
                Top Clicked Link
              </span>
              <div className="w-9 h-9 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
            <p className="text-xl font-black truncate">
              {summary.topLink ? summary.topLink.title : "No clicks yet"}
            </p>
            <p className="text-xs text-muted-foreground font-medium">
              {summary.topLink ? `${summary.topLink.clicks} total clicks` : "Share your page to start tracking"}
            </p>
          </div>

          <div className="rounded-3xl bg-card border p-5 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-muted-foreground uppercase">
                Connected Followers
              </span>
              <div className="w-9 h-9 rounded-2xl bg-sky-100 dark:bg-sky-950/60 text-sky-600 flex items-center justify-center">
                <Sparkles className="h-4 w-4" />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {socialStats.githubFollowers && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/10 text-xs font-extrabold">
                  <Github className="h-3 w-3" /> {socialStats.githubFollowers}
                  <DeltaPill value={deltas.github} />
                </span>
              )}
              {socialStats.youtubeSubscribers && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100/80 dark:bg-red-950/50 text-red-700 dark:text-red-200 text-xs font-extrabold">
                  <Youtube className="h-3 w-3" /> {socialStats.youtubeSubscribers}
                  <DeltaPill value={deltas.youtube} />
                </span>
              )}
              {socialStats.instagramFollowers && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-100/80 dark:bg-pink-950/50 text-pink-700 dark:text-pink-200 text-xs font-extrabold">
                  <Instagram className="h-3 w-3" /> {socialStats.instagramFollowers}
                  <DeltaPill value={deltas.instagram} />
                </span>
              )}
              {!socialStats.githubFollowers &&
                !socialStats.youtubeSubscribers &&
                !socialStats.instagramFollowers && (
                  <span className="text-xs font-bold text-muted-foreground">
                    Connect apps in Studio →
                  </span>
                )}
            </div>
            <p className="text-[11px] text-muted-foreground font-medium">
              {connectedApps.lastSyncedAt
                ? `Last synced: ${new Date(connectedApps.lastSyncedAt).toLocaleTimeString()}`
                : "Ready to sync"}
            </p>
          </div>
        </div>

        {/* Main Chart + Connected Apps Health */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-8 bg-card border rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h2 className="text-lg font-black">Live Views &amp; Clicks Growth Curve</h2>
              <p className="text-xs text-muted-foreground font-medium">
                Every visit, click, and follower sync automatically appends a new point here.
              </p>
            </div>
            <GrowthChart history={history} />
          </section>

          <section className="lg:col-span-4 bg-card border rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black">App Sync Status</h2>
              <Link href="/dashboard" className="text-xs font-extrabold text-primary hover:underline">
                Edit apps →
              </Link>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-2xl border bg-background flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold">
                  <Github className="h-4 w-4" />
                  <span>GitHub ({connectedApps.githubHandle || "not set"})</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full font-extrabold ${
                  connectedApps.githubHandle
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {connectedApps.githubHandle ? "Live API" : "Optional"}
                </span>
              </div>

              <div className="p-3 rounded-2xl border bg-background flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold">
                  <Youtube className="h-4 w-4 text-red-500" />
                  <span>YouTube ({connectedApps.youtubeHandle || "not set"})</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full font-extrabold ${
                  connectedApps.hasYoutubeKey
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                }`}>
                  {connectedApps.hasYoutubeKey ? "API Live" : "Public / Key"}
                </span>
              </div>

              <div className="p-3 rounded-2xl border bg-background flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold">
                  <Instagram className="h-4 w-4 text-pink-500" />
                  <span>Instagram ({connectedApps.instagramHandle || "not set"})</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full font-extrabold ${
                  connectedApps.hasInstagramToken
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                }`}>
                  {connectedApps.hasInstagramToken ? "Graph Token" : "Manual / Token"}
                </span>
              </div>

              <div className="p-3 rounded-2xl border bg-background flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold">
                  <Globe className="h-4 w-4 text-sky-500" />
                  <span>Website Visitors</span>
                </div>
                <span className="px-2 py-0.5 rounded-full font-extrabold bg-secondary text-foreground">
                  {socialStats.websiteVisitors || "Not set"}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-muted-foreground leading-relaxed font-medium">
              GitHub &amp; Reddit auto-update live without API keys. Instagram requires a Meta Business/Creator Graph token for automated follower updates.
            </p>
          </section>
        </div>

        {/* Per-Link Performance Breakdown + Snapshot History Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-card border rounded-3xl p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-black">Link Click Breakdown</h2>
            {links.length === 0 ? (
              <p className="text-sm text-muted-foreground font-medium">
                Add links in your Studio to see individual click counts.
              </p>
            ) : (
              <div className="space-y-3">
                {links.map((item) => {
                  const meta = PLATFORMS[item.platform] || PLATFORMS.custom;
                  const pct = Math.round((item.clicks / maxClicks) * 100);
                  const isCopied = copiedId === item.id;
                  return (
                    <div key={item.id} className="rounded-2xl border p-3.5 bg-background/80 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-8 h-8 rounded-xl ${meta.badgeBg} flex items-center justify-center shrink-0`}>
                            <PlatformIcon platform={item.platform} className="h-4 w-4 text-white" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold truncate">{item.title}</p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {displayHandle(item.url)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-2.5 py-1 rounded-full bg-purple-100/80 dark:bg-purple-950/60 text-purple-700 dark:text-purple-200 text-xs font-black">
                            {item.clicks} clicks · {item.copies} copies
                          </span>
                          <button
                            type="button"
                            onClick={() => copyLink(item)}
                            className="p-2 rounded-xl border bg-card hover:bg-secondary cursor-pointer"
                            title="Copy link"
                          >
                            {isCopied ? (
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-pink-500 transition-all duration-500"
                          style={{ width: `${Math.max(item.clicks > 0 ? 6 : 0, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="lg:col-span-5 bg-card border rounded-3xl p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-black">Recent Live Snapshots</h2>
            {history.length === 0 ? (
              <p className="text-sm text-muted-foreground font-medium">
                Snapshots appear here whenever your views, clicks, or followers change.
              </p>
            ) : (
              <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                {[...history].reverse().slice(0, 12).map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between gap-2 p-3 rounded-2xl border bg-background/70 text-xs"
                  >
                    <div>
                      <p className="font-extrabold">
                        {h.profileViews} views · {h.totalClicks} clicks
                      </p>
                      <p className="text-[11px] text-muted-foreground font-medium">
                        {[
                          h.githubFollowers && `GH: ${h.githubFollowers}`,
                          h.youtubeSubscribers && `YT: ${h.youtubeSubscribers}`,
                          h.instagramFollowers && `IG: ${h.instagramFollowers}`,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Snapshot logged"}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground shrink-0">
                      {new Date(h.recordedAt.replace(" ", "T") + "Z").toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppLayout>
  );
}
