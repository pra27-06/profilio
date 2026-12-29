import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Camera,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  GripVertical,
  Link2,
  Loader2,
  Lock,
  MousePointerClick,
  Plus,
  QrCode,
  Radio,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { AppLayout } from "@/components/layout";
import { PlatformIcon } from "@/components/platform-icon";
import { ProfileView } from "@/components/profile-view";
import { QrModal } from "@/components/qr-modal";
import { useToast } from "@/components/toast";
import { useAuth } from "@/lib/auth";
import { PAGE_THEMES, PLATFORMS, formatOpenUrl } from "@/lib/platforms";
import type {
  ConnectedApps,
  PageThemeKey,
  PlatformKey,
  ProfileLinkItem,
  SocialStats,
  UserProfile,
} from "@/lib/types";

const QUICK_ADD_PLATFORMS: PlatformKey[] = [
  "instagram",
  "linkedin",
  "github",
  "youtube",
  "reddit",
  "twitter",
  "website",
  "portfolio",
  "email",
  "custom",
];

export default function Dashboard() {
  const { username, token } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<UserProfile>({
    username: username || "",
    name: "",
    bio: "",
    tagline: "",
    profileImage: "",
    pageTheme: "lavender",
    profileViews: 0,
    isPrivate: false,
    showInDiscover: false,
    showFollowersPublic: true,
    shareKey: "",
    allowedViewers: "",
    socialStats: {},
    connectedApps: { autoSyncFollowers: true },
    items: [],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMessages, setSyncMessages] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [copiedFriend, setCopiedFriend] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    fetch(`/api/profile/${encodeURIComponent(username)}`, { headers })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.profile) {
          setProfile({
            username: data.profile.username,
            name: data.profile.name || "",
            bio: data.profile.bio || "",
            tagline: data.profile.tagline || "",
            profileImage: data.profile.profileImage || "",
            pageTheme: data.profile.pageTheme || "lavender",
            profileViews: Number(data.profile.profileViews || 0),
            isPrivate: Boolean(data.profile.isPrivate),
            showInDiscover: Boolean(data.profile.showInDiscover),
            showFollowersPublic: data.profile.showFollowersPublic !== false,
            shareKey: data.profile.shareKey || "",
            allowedViewers: data.profile.allowedViewers || "",
            socialStats: data.profile.socialStats || {},
            connectedApps: data.profile.connectedApps || { autoSyncFollowers: true },
            items: Array.isArray(data.profile.items) ? data.profile.items : [],
          });
        }
      })
      .catch(() => {
        toast({
          title: "Could not load profile",
          description: "Please refresh and try again.",
          variant: "destructive",
        });
      })
      .finally(() => setLoading(false));
  }, [username, token, toast]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "Image too large",
        description: "Please choose an image under 2MB.",
        variant: "destructive",
      });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfile((prev) => ({ ...prev, profileImage: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const updateStats = (patch: Partial<SocialStats>) => {
    setProfile((prev) => ({
      ...prev,
      socialStats: { ...(prev.socialStats || {}), ...patch },
    }));
  };

  const updateApps = (patch: Partial<ConnectedApps>) => {
    setProfile((prev) => ({
      ...prev,
      connectedApps: { ...(prev.connectedApps || {}), ...patch },
    }));
  };

  const addLinkItem = (platform: PlatformKey) => {
    const meta = PLATFORMS[platform];
    const newItem: ProfileLinkItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: meta.label,
      url: "",
      platform,
      badgeText: "",
      clicks: 0,
      enabled: true,
      position: profile.items.length,
    };
    setProfile((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
  };

  const updateItem = (id: string, patch: Partial<ProfileLinkItem>) => {
    setProfile((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const removeItem = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      items: prev.items
        .filter((item) => item.id !== id)
        .map((item, idx) => ({ ...item, position: idx })),
    }));
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= profile.items.length) return;
    setProfile((prev) => {
      const next = [...prev.items];
      [next[index], next[target]] = [next[target], next[index]];
      return {
        ...prev,
        items: next.map((item, idx) => ({ ...item, position: idx })),
      };
    });
  };

  const handleDrop = (dropIndex: number) => {
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null);
      return;
    }
    setProfile((prev) => {
      const next = [...prev.items];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(dropIndex, 0, moved);
      return {
        ...prev,
        items: next.map((item, idx) => ({ ...item, position: idx })),
      };
    });
    setDragIndex(null);
  };

  const copyItemUrl = async (item: ProfileLinkItem) => {
    if (!item.url.trim()) return;
    const fullUrl = formatOpenUrl(item.platform, item.url);
    await navigator.clipboard.writeText(fullUrl);
    setCopiedId(item.id);
    toast({
      title: `${item.title} copied!`,
      description: fullUrl,
    });
    setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1600);
  };

  const shareUrl = profile.isPrivate && profile.shareKey
    ? `${window.location.origin}/p/${username}?key=${encodeURIComponent(profile.shareKey)}`
    : `${window.location.origin}/p/${username}`;

  const copyPublicUrl = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopiedShare(true);
    toast({
      title: profile.isPrivate ? "Private Friend Link copied!" : "Linktree URL copied!",
      description: shareUrl,
    });
    setTimeout(() => setCopiedShare(false), 1800);
  };

  const copyFriendUrl = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopiedFriend(true);
    toast({
      title: "Secret Friend Link copied! 🔒",
      description: "Only friends you share this link with can open your private profile.",
    });
    setTimeout(() => setCopiedFriend(false), 1800);
  };

  const handleRegenerateShareKey = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/profile/regenerate-share-key", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && data.shareKey) {
        setProfile((prev) => ({ ...prev, shareKey: data.shareKey }));
        toast({
          title: "New friend link generated!",
          description: "Old shared friend links no longer work.",
        });
      }
    } catch {
      toast({
        title: "Could not regenerate link",
        variant: "destructive",
      });
    }
  };

  const handleSyncNow = async () => {
    if (!token) return;
    setSyncing(true);
    try {
      const res = await fetch("/api/profile/sync-stats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ connectedApps: profile.connectedApps || {} }),
      });
      const data = await res.json();
      if (data.success) {
        setProfile((prev) => ({
          ...prev,
          socialStats: data.socialStats || prev.socialStats,
          connectedApps: data.connectedApps || prev.connectedApps,
        }));
        const nextMsgs: Record<string, { ok: boolean; msg: string }> = {};
        for (const [k, v] of Object.entries(data.report || {})) {
          const r = v as { ok: boolean; formatted?: string; reason?: string };
          nextMsgs[k] = {
            ok: r.ok,
            msg: r.ok ? `Synced live: ${r.formatted}` : r.reason || "Could not sync",
          };
        }
        setSyncMessages(nextMsgs);
        toast({
          title: "Live sync completed! 📡",
          description: "Connected app follower counts updated.",
        });
      }
    } catch {
      toast({
        title: "Sync failed",
        description: "Check your handles and try again.",
        variant: "destructive",
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleSave = async () => {
    if (!username || !token) return;
    setSaving(true);
    try {
      const res = await fetch("/api/profile/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          username,
          name: profile.name,
          bio: profile.bio,
          tagline: profile.tagline || "",
          profileImage: profile.profileImage,
          pageTheme: profile.pageTheme,
          isPrivate: Boolean(profile.isPrivate),
          showInDiscover: !profile.isPrivate && Boolean(profile.showInDiscover),
          showFollowersPublic: profile.showFollowersPublic !== false,
          allowedViewers: profile.allowedViewers || "",
          socialStats: profile.socialStats || {},
          connectedApps: profile.connectedApps || {},
          items: profile.items.map((item, idx) => ({
            ...item,
            position: idx,
          })),
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.shareKey) {
          setProfile((prev) => ({ ...prev, shareKey: data.shareKey }));
        }
        toast({
          title: "Saved & published! ✨",
          description: profile.isPrivate
            ? "Private profile updated—share with friends using your secret link."
            : "Your public Linktree page is updated.",
        });
      } else {
        throw new Error(data.message || "Failed to save");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not save changes";
      toast({
        title: "Save failed",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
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

  const totalClicks = profile.items.reduce((sum, item) => sum + (item.clicks || 0), 0);

  return (
    <AppLayout>
      <div className="p-5 md:p-8 max-w-7xl mx-auto space-y-6">
        {/* Top Header + Analytics + Share Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-card border rounded-3xl p-5 shadow-xs">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
                <span>Profilio Studio</span>
                <Sparkles className="h-5 w-5 text-pink-500" />
              </h1>
              <Link
                href="/analytics"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-100/80 dark:bg-purple-950/60 text-purple-700 dark:text-purple-200 text-xs font-extrabold hover:scale-105 transition-transform"
                title="Open Personal Live Growth Page"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                {profile.profileViews || 0} views
              </Link>
              <Link
                href="/analytics"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-100/80 dark:bg-pink-950/60 text-pink-700 dark:text-pink-200 text-xs font-extrabold hover:scale-105 transition-transform"
                title="Open Personal Live Growth Page"
              >
                <MousePointerClick className="h-3.5 w-3.5" />
                {totalClicks} clicks · Live Growth →
              </Link>
            </div>
            <p className="text-sm text-muted-foreground font-medium mt-1">
              Customize illustrated themes, private friend sharing, connected apps &amp; moving links.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-secondary/80 border text-xs font-bold">
              <span className="truncate max-w-[160px] sm:max-w-[220px] text-foreground">
                {shareUrl}
              </span>
              <button
                type="button"
                onClick={copyPublicUrl}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-white/15 text-primary font-extrabold shadow-2xs hover:scale-105 transition-transform cursor-pointer"
              >
                {copiedShare ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copiedShare ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border bg-card hover:bg-secondary text-xs font-extrabold transition-colors cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>QR Code</span>
            </button>

            <Link
              href={profile.isPrivate && profile.shareKey ? `/p/${username}?key=${profile.shareKey}` : `/p/${username}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border bg-card hover:bg-secondary text-xs font-extrabold transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open Live</span>
            </Link>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-purple-500/20 hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all cursor-pointer disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
          {/* Left Column */}
          <div className="xl:col-span-7 space-y-6">
            {/* 1. Profile Identity & Friend-Only Privacy */}
            <section className="bg-card border rounded-3xl p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-white text-xs font-black flex items-center justify-center">
                    1
                  </span>
                  <h2 className="text-lg font-black">Profile Details &amp; Privacy</h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setProfile((prev) => ({
                        ...prev,
                        isPrivate: !prev.isPrivate,
                        showInDiscover: !prev.isPrivate ? false : prev.showInDiscover,
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                      profile.isPrivate
                        ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                    }`}
                  >
                    {profile.isPrivate ? (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        <span>Private (Friends Only)</span>
                      </>
                    ) : (
                      <>
                        <Globe className="h-3.5 w-3.5" />
                        <span>Public Linktree</span>
                      </>
                    )}
                  </button>

                  {!profile.isPrivate && (
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border bg-background text-xs font-bold cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={Boolean(profile.showInDiscover)}
                        onChange={(e) =>
                          setProfile((prev) => ({ ...prev, showInDiscover: e.target.checked }))
                        }
                        className="rounded accent-violet-600 w-3.5 h-3.5"
                      />
                      <span>List in See Other People</span>
                    </label>
                  )}
                </div>
              </div>

              {/* Secret Friend Share Box when Private is ON */}
              {profile.isPrivate && (
                <div className="rounded-2xl border border-amber-300/80 dark:border-amber-700/50 bg-amber-50/80 dark:bg-amber-950/30 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-black text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" />
                        <span>Share Private Profile Only With Friends</span>
                      </p>
                      <p className="text-[11px] text-amber-800/80 dark:text-amber-200/75 font-medium mt-0.5">
                        Anyone without this secret link (or not on your approved list) sees a locked private page.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRegenerateShareKey}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-700 bg-white/80 dark:bg-black/30 text-[11px] font-extrabold hover:bg-white cursor-pointer shrink-0"
                      title="Revoke old friend link and create a new one"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>New Link</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={shareUrl}
                      className="flex-1 h-9 px-3 rounded-xl border bg-white/90 dark:bg-black/40 text-xs font-mono truncate"
                    />
                    <button
                      type="button"
                      onClick={copyFriendUrl}
                      className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-amber-600 text-white text-xs font-extrabold cursor-pointer shrink-0"
                    >
                      {copiedFriend ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedFriend ? "Copied!" : "Copy Friend Link"}</span>
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-extrabold text-amber-900 dark:text-amber-200">
                      Or allow specific Profilio friend usernames (comma-separated):
                    </label>
                    <input
                      type="text"
                      value={profile.allowedViewers || ""}
                      onChange={(e) =>
                        setProfile((prev) => ({ ...prev, allowedViewers: e.target.value }))
                      }
                      placeholder="e.g. alice, john_vice, maya"
                      className="w-full h-9 px-3 rounded-xl border bg-white/90 dark:bg-black/40 text-xs font-semibold"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="relative w-28 h-28 rounded-full bg-muted border-2 border-dashed border-purple-300 dark:border-purple-700 flex items-center justify-center overflow-hidden group hover:border-primary transition-colors cursor-pointer"
                  >
                    {profile.profileImage ? (
                      <>
                        <img
                          src={profile.profileImage}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                          <Camera className="h-6 w-6" />
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center text-muted-foreground">
                        <Camera className="h-6 w-6 mb-1 opacity-60" />
                        <span className="text-[11px] font-bold">Add Photo</span>
                      </div>
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  {profile.profileImage && (
                    <button
                      type="button"
                      onClick={() => setProfile((prev) => ({ ...prev, profileImage: "" }))}
                      className="text-xs font-bold text-destructive hover:underline cursor-pointer"
                    >
                      Remove photo
                    </button>
                  )}
                </div>

                <div className="flex-1 w-full space-y-3.5">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label htmlFor="displayName" className="block text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
                        Display Name
                      </label>
                      <input
                        id="displayName"
                        type="text"
                        value={profile.name}
                        onChange={(e) => setProfile((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="Your display name"
                        className="w-full h-11 px-4 rounded-xl border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="tagline" className="block text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
                        Status / Mood Pill
                      </label>
                      <input
                        id="tagline"
                        type="text"
                        value={profile.tagline || ""}
                        onChange={(e) => setProfile((prev) => ({ ...prev, tagline: e.target.value }))}
                        placeholder="✨ Open to collabs"
                        className="w-full h-11 px-4 rounded-xl border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="bio" className="block text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
                      Short Bio
                    </label>
                    <textarea
                      id="bio"
                      rows={3}
                      maxLength={220}
                      value={profile.bio}
                      onChange={(e) => setProfile((prev) => ({ ...prev, bio: e.target.value }))}
                      placeholder="Tell visitors what you create or love ✨"
                      className="w-full p-3.5 rounded-xl border bg-background text-sm font-medium resize-none focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Connected Apps & Live Follower Sync */}
            <section className="bg-card border rounded-3xl p-6 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-white text-xs font-black flex items-center justify-center">
                    2
                  </span>
                  <div>
                    <h2 className="text-lg font-black flex items-center gap-2">
                      <span>Connected Apps &amp; Live Followers</span>
                      <Radio className="h-4 w-4 text-emerald-500 animate-pulse" />
                    </h2>
                    <p className="text-xs text-muted-foreground font-medium">
                      Connect your apps to auto-update live followers/subscribers when they grow!
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSyncNow}
                  disabled={syncing}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-secondary hover:bg-secondary/80 text-xs font-extrabold transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                >
                  {syncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                  <span>{syncing ? "Syncing..." : "Sync Live Now"}</span>
                </button>
              </div>

              {/* Toggles for live auto-sync & visibility to visitors */}
              <div className="flex flex-wrap gap-3">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl border bg-background text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(profile.connectedApps?.autoSyncFollowers)}
                    onChange={(e) => updateApps({ autoSyncFollowers: e.target.checked })}
                    className="rounded accent-violet-600 w-4 h-4"
                  />
                  <span>Auto-update followers live when page opens</span>
                </label>

                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl border bg-background text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.showFollowersPublic !== false}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, showFollowersPublic: e.target.checked }))
                    }
                    className="rounded accent-violet-600 w-4 h-4"
                  />
                  <span>Show follower &amp; subscriber badges to visitors</span>
                </label>
              </div>

              {/* Connected Handles */}
              <div className="grid sm:grid-cols-2 gap-3.5 p-4 rounded-2xl bg-secondary/35 border">
                <div className="space-y-1">
                  <label className="text-xs font-extrabold flex items-center gap-1.5">
                    <Link2 className="h-3.5 w-3.5 text-slate-700 dark:text-slate-200" />
                    GitHub Connect (Live API)
                  </label>
                  <input
                    type="text"
                    value={profile.connectedApps?.githubHandle || ""}
                    onChange={(e) => updateApps({ githubHandle: e.target.value })}
                    placeholder="GitHub username (e.g. octocat)"
                    className="w-full h-10 px-3.5 rounded-xl border bg-background text-sm font-semibold"
                  />
                  {syncMessages.github && (
                    <p className={`text-[11px] font-bold ${syncMessages.github.ok ? "text-emerald-600" : "text-amber-600"}`}>
                      {syncMessages.github.msg}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold flex items-center gap-1.5">
                    <Link2 className="h-3.5 w-3.5 text-red-500" />
                    YouTube Channel Handle
                  </label>
                  <input
                    type="text"
                    value={profile.connectedApps?.youtubeHandle || ""}
                    onChange={(e) => updateApps({ youtubeHandle: e.target.value })}
                    placeholder="e.g. @yourchannel"
                    className="w-full h-10 px-3.5 rounded-xl border bg-background text-sm font-semibold"
                  />
                  {syncMessages.youtube && (
                    <p className={`text-[11px] font-bold ${syncMessages.youtube.ok ? "text-emerald-600" : "text-amber-600"}`}>
                      {syncMessages.youtube.msg}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold flex items-center gap-1.5">
                    <Link2 className="h-3.5 w-3.5 text-pink-500" />
                    Instagram Handle
                  </label>
                  <input
                    type="text"
                    value={profile.connectedApps?.instagramHandle || ""}
                    onChange={(e) => updateApps({ instagramHandle: e.target.value })}
                    placeholder="e.g. @yourhandle"
                    className="w-full h-10 px-3.5 rounded-xl border bg-background text-sm font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold flex items-center gap-1.5">
                    <Link2 className="h-3.5 w-3.5 text-pink-500" />
                    Instagram Graph Token (Optional for Live Auto-Sync)
                  </label>
                  <input
                    type="password"
                    value={profile.connectedApps?.instagramAccessToken || ""}
                    onChange={(e) => updateApps({ instagramAccessToken: e.target.value })}
                    placeholder="Paste Meta Business/Creator token"
                    className="w-full h-10 px-3.5 rounded-xl border bg-background text-sm font-semibold"
                  />
                  {syncMessages.instagram && (
                    <p className={`text-[11px] font-bold ${syncMessages.instagram.ok ? "text-emerald-600" : "text-amber-600"}`}>
                      {syncMessages.instagram.msg}
                    </p>
                  )}
                </div>
              </div>

              {/* Manual / Synced Display Values */}
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-muted-foreground">
                    📺 YouTube Subscribers
                  </label>
                  <input
                    type="text"
                    value={profile.socialStats?.youtubeSubscribers || ""}
                    onChange={(e) => updateStats({ youtubeSubscribers: e.target.value })}
                    placeholder="e.g. 24.5K"
                    className="w-full h-10 px-3.5 rounded-xl border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-muted-foreground">
                    🌐 Website Monthly Visitors
                  </label>
                  <input
                    type="text"
                    value={profile.socialStats?.websiteVisitors || ""}
                    onChange={(e) => updateStats({ websiteVisitors: e.target.value })}
                    placeholder="e.g. 15K/mo"
                    className="w-full h-10 px-3.5 rounded-xl border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-muted-foreground">
                    📸 Instagram Followers
                  </label>
                  <input
                    type="text"
                    value={profile.socialStats?.instagramFollowers || ""}
                    onChange={(e) => updateStats({ instagramFollowers: e.target.value })}
                    placeholder="e.g. 12.8K"
                    className="w-full h-10 px-3.5 rounded-xl border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-muted-foreground">
                    💻 GitHub Followers
                  </label>
                  <input
                    type="text"
                    value={profile.socialStats?.githubFollowers || ""}
                    onChange={(e) => updateStats({ githubFollowers: e.target.value })}
                    placeholder="Auto-filled on Sync Live!"
                    className="w-full h-10 px-3.5 rounded-xl border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>
            </section>

            {/* 3. Illustrated Dual-Shade Theme Picker */}
            <section className="bg-card border rounded-3xl p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-white text-xs font-black flex items-center justify-center">
                  3
                </span>
                <div>
                  <h2 className="text-lg font-black">Illustrated Artwork Themes</h2>
                  <p className="text-xs text-muted-foreground font-medium">
                    Full drawn backgrounds for GTA 6 Vice, Doom Slayer, Anime Sakura, Creator Vibe &amp; more!
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {(Object.keys(PAGE_THEMES) as PageThemeKey[]).map((key) => {
                  const t = PAGE_THEMES[key];
                  const selected = profile.pageTheme === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setProfile((prev) => ({ ...prev, pageTheme: key }))}
                      className={`flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border-2 transition-all cursor-pointer ${
                        selected
                          ? "border-primary bg-primary/5 shadow-sm scale-[1.03]"
                          : "border-transparent bg-muted/50 hover:bg-muted"
                      }`}
                    >
                      <div
                        className="w-full h-14 rounded-xl bg-cover bg-center flex items-center justify-center text-lg shadow-sm border border-white/60"
                        style={{ backgroundImage: `url(${t.bgImage})` }}
                      >
                        <span className="w-7 h-7 rounded-full bg-black/35 backdrop-blur-xs flex items-center justify-center text-sm">
                          {t.emoji}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-center leading-tight">
                        {t.label}
                      </span>
                      <span className="text-[10px] font-semibold text-muted-foreground leading-none">
                        {t.vibe}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. Moving Links Builder */}
            <section className="bg-card border rounded-3xl p-6 shadow-xs space-y-5">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-white text-xs font-black flex items-center justify-center">
                  4
                </span>
                <div>
                  <h2 className="text-lg font-black">Your Moving Links</h2>
                  <p className="text-xs text-muted-foreground font-medium">
                    Drag cards or tap ↑ ↓ to move links. Add optional follower/subscriber badges on each link!
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {QUICK_ADD_PLATFORMS.map((plat) => {
                  const meta = PLATFORMS[plat];
                  return (
                    <button
                      key={plat}
                      type="button"
                      onClick={() => addLinkItem(plat)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border bg-background hover:bg-secondary text-xs font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Plus className="h-3 w-3 text-primary" />
                      <span className={`w-4 h-4 rounded-full ${meta.badgeBg} flex items-center justify-center`}>
                        <PlatformIcon platform={plat} className="h-2.5 w-2.5 text-white" />
                      </span>
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                {profile.items.length === 0 ? (
                  <div className="text-center py-10 px-4 rounded-2xl border border-dashed bg-muted/30">
                    <p className="font-extrabold text-sm mb-1">No links yet 🌱</p>
                    <p className="text-xs text-muted-foreground">
                      Tap any platform button above to add your first link!
                    </p>
                  </div>
                ) : (
                  profile.items.map((item, idx) => {
                    const meta = PLATFORMS[item.platform] || PLATFORMS.custom;
                    const isCopied = copiedId === item.id;

                    return (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={() => setDragIndex(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDrop(idx)}
                        onDragEnd={() => setDragIndex(null)}
                        className={`rounded-2xl border p-4 bg-background/80 transition-all space-y-3 ${
                          dragIndex === idx ? "opacity-50 scale-[0.99] ring-2 ring-primary" : ""
                        } ${!item.enabled ? "opacity-60" : ""}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              title="Drag to move"
                              className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-1"
                            >
                              <GripVertical className="h-4 w-4" />
                            </span>
                            <div
                              className={`w-8 h-8 rounded-xl ${meta.badgeBg} flex items-center justify-center shrink-0 shadow-xs`}
                            >
                              <PlatformIcon platform={item.platform} className="h-4 w-4 text-white" />
                            </div>
                            <select
                              value={item.platform}
                              onChange={(e) =>
                                updateItem(item.id, { platform: e.target.value as PlatformKey })
                              }
                              aria-label="Link platform"
                              className="text-xs font-extrabold bg-secondary rounded-lg px-2.5 py-1.5 border focus:outline-none cursor-pointer"
                            >
                              {QUICK_ADD_PLATFORMS.map((p) => (
                                <option key={p} value={p}>
                                  {PLATFORMS[p].label}
                                </option>
                              ))}
                            </select>
                            {(item.clicks ?? 0) > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-purple-100/80 dark:bg-purple-900/40 text-purple-700 dark:text-purple-200 text-[10px] font-extrabold">
                                {item.clicks} clicks
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveItem(idx, -1)}
                              disabled={idx === 0}
                              title="Move link up"
                              className="p-1.5 rounded-lg border bg-card hover:bg-secondary disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveItem(idx, 1)}
                              disabled={idx === profile.items.length - 1}
                              title="Move link down"
                              className="p-1.5 rounded-lg border bg-card hover:bg-secondary disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => copyItemUrl(item)}
                              disabled={!item.url.trim()}
                              title="Copy this link"
                              className="p-1.5 rounded-lg border bg-card hover:bg-secondary disabled:opacity-30 transition-colors cursor-pointer"
                            >
                              {isCopied ? (
                                <Check className="h-3.5 w-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => updateItem(item.id, { enabled: !item.enabled })}
                              title={item.enabled ? "Hide link" : "Show link"}
                              className="p-1.5 rounded-lg border bg-card hover:bg-secondary transition-colors cursor-pointer"
                            >
                              {item.enabled ? (
                                <Eye className="h-3.5 w-3.5 text-primary" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              title="Delete link"
                              className="p-1.5 rounded-lg border bg-card hover:bg-destructive/10 text-destructive transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => updateItem(item.id, { title: e.target.value })}
                            placeholder="Label (e.g. YouTube)"
                            className="h-10 px-3.5 rounded-xl border bg-card text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/40"
                          />
                          <input
                            type="text"
                            value={item.url}
                            onChange={(e) => updateItem(item.id, { url: e.target.value })}
                            placeholder={meta.placeholder}
                            className="h-10 px-3.5 rounded-xl border bg-card text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
                          />
                          <input
                            type="text"
                            value={item.badgeText || ""}
                            onChange={(e) => updateItem(item.id, { badgeText: e.target.value })}
                            placeholder="Badge (e.g. 24K Subs)"
                            className="h-10 px-3.5 rounded-xl border bg-card text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/40"
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Live Mobile Linktree Preview */}
          <div className="xl:col-span-5 xl:sticky xl:top-6">
            <div className="rounded-[2.2rem] border bg-card p-3 shadow-lg">
              <div className="flex items-center justify-between px-3 pb-2.5">
                <span className="text-xs font-extrabold text-muted-foreground flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Illustrated Preview
                </span>
                <Link
                  href="/preview"
                  className="text-xs font-extrabold text-primary hover:underline"
                >
                  Full screen →
                </Link>
              </div>
              <div className="rounded-[1.75rem] overflow-hidden border max-h-[680px] overflow-y-auto">
                <ProfileView profile={profile} isOwnerPreview compact />
              </div>
            </div>
          </div>
        </div>
      </div>

      <QrModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        url={shareUrl}
        username={profile.username}
        displayName={profile.name}
      />
    </AppLayout>
  );
}
