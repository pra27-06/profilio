import { useState } from "react";
import { Link } from "wouter";
import {
  Check,
  ClipboardList,
  Copy,
  ExternalLink,
  Eye,
  Github,
  Globe,
  Heart,
  Instagram,
  QrCode,
  Radio,
  Search,
  Share2,
  Sparkles,
  Youtube,
} from "lucide-react";
import type { ProfileLinkItem, UserProfile } from "@/lib/types";
import { PAGE_THEMES, PLATFORMS, displayHandle, formatOpenUrl } from "@/lib/platforms";
import { PlatformIcon } from "@/components/platform-icon";
import { QrModal } from "@/components/qr-modal";
import { useToast } from "@/components/toast";

interface ProfileViewProps {
  profile: UserProfile;
  isOwnerPreview?: boolean;
  compact?: boolean;
  friendKey?: string;
}

export function ProfileView({ profile, isOwnerPreview, compact, friendKey }: ProfileViewProps) {
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const theme = PAGE_THEMES[profile.pageTheme || "lavender"] || PAGE_THEMES.lavender;
  const activeItems = (profile.items || []).filter((item) => item.enabled !== false && item.url.trim());
  const filteredItems = searchQuery.trim()
    ? activeItems.filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.badgeText || "").toLowerCase().includes(searchQuery.toLowerCase())
      )
    : activeItems;

  const canShowFollowers = isOwnerPreview || profile.showFollowersPublic !== false;
  const stats = canShowFollowers ? profile.socialStats || {} : {};
  const hasLiveAutoSync = Boolean(profile.connectedApps?.autoSyncFollowers);

  const statChips = [
    stats.youtubeSubscribers
      ? { label: "YouTube Subs", value: stats.youtubeSubscribers, icon: Youtube, color: "text-red-500" }
      : null,
    stats.websiteVisitors
      ? { label: "Website Visitors", value: stats.websiteVisitors, icon: Globe, color: "text-sky-500" }
      : null,
    stats.instagramFollowers
      ? { label: "Instagram", value: stats.instagramFollowers, icon: Instagram, color: "text-pink-500" }
      : null,
    stats.githubFollowers
      ? { label: "GitHub Followers", value: stats.githubFollowers, icon: Github, color: "text-slate-700 dark:text-slate-200" }
      : null,
    stats.customStatValue
      ? {
          label: stats.customStatLabel || "Community",
          value: stats.customStatValue,
          icon: Sparkles,
          color: "text-purple-500",
        }
      : null,
  ].filter(Boolean) as {
    label: string;
    value: string;
    icon: React.ElementType;
    color: string;
  }[];

  const keyParam = profile.isPrivate && (profile.shareKey || friendKey)
    ? `?key=${encodeURIComponent(profile.shareKey || friendKey || "")}`
    : "";
  const publicUrl = `${window.location.origin}/p/${profile.username}${keyParam}`;

  const copySingleLink = async (e: React.MouseEvent, item: ProfileLinkItem) => {
    e.preventDefault();
    e.stopPropagation();
    const url = formatOpenUrl(item.platform, item.url);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      toast({
        title: `${item.title} link copied!`,
        description: displayHandle(url),
      });
      setTimeout(() => {
        setCopiedId((cur) => (cur === item.id ? null : cur));
      }, 1800);
    } catch {
      toast({
        title: "Could not copy",
        description: url,
        variant: "destructive",
      });
    }
  };

  const trackClick = (item: ProfileLinkItem) => {
    if (isOwnerPreview) return;
    if (/^\d+$/.test(String(item.id))) {
      fetch(`/api/profile/link/${item.id}/click`, { method: "POST" }).catch(() => {});
    }
  };

  const handleShareProfile = async () => {
    if (navigator.share && !isOwnerPreview) {
      try {
        await navigator.share({
          title: `${profile.name || profile.username} | Profilio`,
          text: profile.bio || `Check out @${profile.username}'s links`,
          url: publicUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(publicUrl);
    toast({
      title: profile.isPrivate ? "Private Friend Link copied!" : "Profile link copied!",
      description: profile.isPrivate
        ? "Only people you share this link with can view your page."
        : `Share ${publicUrl} anywhere`,
    });
  };

  const handleCopyAllLinks = async () => {
    if (activeItems.length === 0) return;
    const text = activeItems
      .map((item) => `${item.title}: ${formatOpenUrl(item.platform, item.url)}`)
      .join("\n");
    await navigator.clipboard.writeText(text);
    setCopiedAll(true);
    toast({
      title: "All links copied!",
      description: `${activeItems.length} account link${activeItems.length > 1 ? "s" : ""} ready to paste.`,
    });
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <div
      className={`min-h-screen w-full relative overflow-hidden flex flex-col items-center transition-colors duration-500 ${theme.pageBg} ${
        compact ? "min-h-full py-6 px-4" : "py-10 md:py-16 px-4 sm:px-6"
      }`}
    >
      {/* Full Illustrated Theme Background Artwork */}
      <div
        className={`${compact ? "absolute" : "fixed"} inset-0 bg-cover bg-center bg-no-repeat z-0 pointer-events-none transition-all duration-700`}
        style={{ backgroundImage: `url(${theme.bgImage})` }}
      />
      <div
        className={`${compact ? "absolute" : "fixed"} inset-0 z-0 pointer-events-none ${theme.overlayClass}`}
      />

      {/* Cute floating sparkles */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute top-12 left-[8%] text-white/60 animate-sparkle">
          <Sparkles className="h-6 w-6" />
        </div>
        <div
          className="absolute top-28 right-[10%] text-pink-200/70 animate-sparkle"
          style={{ animationDelay: "1.1s" }}
        >
          <Heart className="h-5 w-5 fill-current" />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-xl mx-auto flex flex-col items-center">
        {/* Top Action Pills */}
        <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-2">
            <div
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold shadow-sm backdrop-blur-md ${theme.pillBg}`}
            >
              <span>{theme.emoji}</span>
              <span>@{profile.username}</span>
            </div>
            {(profile.profileViews ?? 0) > 0 && (
              <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold bg-white/85 dark:bg-black/45 text-slate-800 dark:text-white border border-white/40 backdrop-blur-md shadow-xs">
                <Eye className="h-3 w-3 opacity-75" />
                <span>{profile.profileViews}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeItems.length > 0 && (
              <button
                type="button"
                onClick={handleCopyAllLinks}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold border border-white/50 bg-white/85 text-slate-800 dark:bg-black/50 dark:text-white backdrop-blur-md hover:scale-105 active:scale-95 transition-all shadow-sm cursor-pointer"
                title="Copy all links at once"
              >
                {copiedAll ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>All Copied</span>
                  </>
                ) : (
                  <>
                    <ClipboardList className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Copy All</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold border border-white/50 bg-white/85 text-slate-800 dark:bg-black/50 dark:text-white backdrop-blur-md hover:scale-105 active:scale-95 transition-all shadow-sm cursor-pointer"
              title="Show QR Code"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">QR</span>
            </button>
            <button
              type="button"
              onClick={handleShareProfile}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow-md shadow-purple-500/25 hover:shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>{profile.isPrivate ? "Share w/ Friends" : "Share"}</span>
            </button>
          </div>
        </div>

        {/* Main Cute Glass Card */}
        <div
          className={`w-full rounded-[2rem] border backdrop-blur-xl shadow-2xl p-6 sm:p-8 flex flex-col items-center ${theme.cardShell}`}
        >
          {/* Avatar */}
          <div className="relative mb-4 group">
            <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-cyan-400 via-violet-500 to-pink-500 opacity-80 blur-sm group-hover:opacity-100 transition-opacity" />
            {profile.profileImage ? (
              <img
                src={profile.profileImage}
                alt={profile.name || profile.username}
                className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-white dark:border-[#1a132c] shadow-lg"
              />
            ) : (
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 flex items-center justify-center border-4 border-white dark:border-[#1a132c] shadow-lg text-4xl font-black text-white">
                {(profile.name || profile.username || "P").charAt(0).toUpperCase()}
              </div>
            )}
            <span className="absolute bottom-1 right-1 w-7 h-7 rounded-full bg-white dark:bg-[#241b3d] border shadow-sm flex items-center justify-center text-sm">
              {theme.emoji}
            </span>
          </div>

          {/* Name, Tagline & Bio */}
          <div className="text-center max-w-md space-y-2 mb-5">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              {profile.name || `@${profile.username}`}
            </h1>
            {profile.tagline && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 dark:bg-white/10 border border-purple-200/60 dark:border-white/15 text-xs font-extrabold">
                <span>{profile.tagline}</span>
              </div>
            )}
            {profile.bio ? (
              <p className="text-sm sm:text-base opacity-85 leading-relaxed font-medium">
                {profile.bio}
              </p>
            ) : (
              <p className="text-xs opacity-70 font-medium">
                Click any link to open or tap Copy to grab it instantly ✨
              </p>
            )}
          </div>

          {/* Follower / Subscriber / Website Visitor Stat Cards */}
          {statChips.length > 0 && (
            <div className="w-full space-y-2 mb-5">
              {hasLiveAutoSync && (
                <div className="flex items-center justify-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider opacity-80">
                  <Radio className="h-3 w-3 text-emerald-500 animate-pulse" />
                  <span>Live Connected Stats</span>
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {statChips.map((st) => {
                  const Icon = st.icon;
                  return (
                    <div
                      key={st.label}
                      className="rounded-2xl border border-purple-200/60 dark:border-white/15 bg-white/80 dark:bg-white/10 px-3 py-2.5 text-center shadow-2xs"
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        <Icon className={`h-3.5 w-3.5 ${st.color}`} />
                        <span className="text-base font-black leading-tight">{st.value}</span>
                      </div>
                      <p className="text-[11px] font-bold opacity-75 truncate mt-0.5">{st.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Moving Link Marquee Ribbon */}
          {activeItems.length >= 2 && (
            <div className="w-full overflow-hidden rounded-full border border-purple-200/60 dark:border-white/15 bg-white/60 dark:bg-black/25 py-1.5 px-2 mb-5">
              <div className="animate-marquee flex items-center gap-2.5">
                {[...activeItems, ...activeItems].map((item, idx) => {
                  const p = PLATFORMS[item.platform] || PLATFORMS.custom;
                  return (
                    <a
                      key={`${item.id}-${idx}`}
                      href={formatOpenUrl(item.platform, item.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackClick(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 dark:bg-white/15 border border-purple-100 dark:border-white/15 text-xs font-bold shadow-2xs hover:scale-105 transition-transform shrink-0 text-slate-900 dark:text-white"
                    >
                      <span
                        className={`w-4 h-4 rounded-full ${p.badgeBg} flex items-center justify-center`}
                      >
                        <PlatformIcon platform={item.platform} className="h-2.5 w-2.5 text-white" />
                      </span>
                      <span>{item.title}</span>
                      {item.badgeText && (
                        <span className="text-[10px] font-black opacity-75">• {item.badgeText}</span>
                      )}
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search Links (appears when 4+ links) */}
          {activeItems.length >= 4 && (
            <div className="w-full relative mb-4">
              <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter links..."
                className="w-full h-10 pl-9 pr-4 rounded-full border border-purple-200/70 dark:border-white/15 bg-white/80 dark:bg-white/10 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          )}

          {/* Linktree Links List */}
          <div className="w-full space-y-3.5">
            {filteredItems.length === 0 ? (
              <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-purple-300/60 dark:border-white/25 bg-white/50 dark:bg-white/5">
                <p className="font-bold text-base mb-1">
                  {activeItems.length === 0 ? "No links added yet 🌱" : "No matching links 🔍"}
                </p>
                <p className="text-sm opacity-80">
                  {activeItems.length === 0
                    ? isOwnerPreview
                      ? "Head back to your Dashboard to add & arrange your links!"
                      : "This profile hasn't added any links yet."
                    : "Try clearing the search box."}
                </p>
              </div>
            ) : (
              filteredItems.map((item, idx) => {
                const meta = PLATFORMS[item.platform] || PLATFORMS.custom;
                const openUrl = formatOpenUrl(item.platform, item.url);
                const isCopied = copiedId === item.id;

                return (
                  <div
                    key={item.id}
                    style={{ animationDelay: `${idx * 65}ms` }}
                    className={`group animate-soft-pop flex items-center gap-2 rounded-2xl border p-2.5 sm:p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${meta.cardClass}`}
                  >
                    <a
                      href={openUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackClick(item)}
                      className="flex-1 min-w-0 flex items-center gap-3.5 px-1 py-0.5 rounded-xl focus:outline-none"
                    >
                      <div
                        className={`w-11 h-11 rounded-xl ${meta.badgeBg} flex items-center justify-center shadow-sm shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}
                      >
                        <PlatformIcon platform={item.platform} className="h-5 w-5 text-white" />
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-extrabold text-sm sm:text-base truncate text-slate-900 dark:text-white">
                            {item.title}
                          </span>
                          {item.badgeText && (
                            <span className="px-2 py-0.5 rounded-full bg-white/90 dark:bg-white/15 border border-purple-200/70 dark:border-white/15 text-[10px] font-black text-purple-700 dark:text-purple-200 shrink-0">
                              {item.badgeText}
                            </span>
                          )}
                          <ExternalLink className="h-3.5 w-3.5 opacity-0 group-hover:opacity-70 transition-opacity shrink-0 text-slate-700 dark:text-slate-200" />
                        </div>
                        <p className="text-xs truncate text-slate-500 dark:text-slate-400 font-medium">
                          {displayHandle(openUrl)}
                        </p>
                      </div>
                    </a>

                    <button
                      type="button"
                      onClick={(e) => copySingleLink(e, item)}
                      aria-label={`Copy ${item.title} link`}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all duration-200 cursor-pointer active:scale-95 ${
                        isCopied
                          ? "bg-emerald-500 text-white border-emerald-500 shadow-sm"
                          : "bg-white/90 hover:bg-white text-slate-700 border-slate-200/80 shadow-2xs dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-white/15"
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pb-4 text-center flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-white/80 dark:bg-black/45 text-slate-800 dark:text-white backdrop-blur-md border border-white/40 shadow-sm hover:scale-105 transition-transform"
          >
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-violet-500 to-pink-500" />
            Create your own Profilio ✨
          </Link>
        </div>
      </div>

      <QrModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        url={publicUrl}
        username={profile.username}
        displayName={profile.name}
      />
    </div>
  );
}
