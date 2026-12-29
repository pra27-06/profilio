import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Copy,
  FolderLock,
  Globe,
  Heart,
  Lock,
  Palette,
  Pause,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { PAGE_THEMES } from "@/lib/platforms";
import type { PageThemeKey } from "@/lib/types";

interface MagicDoriStoryProps {
  activeTheme: PageThemeKey;
  onSelectTheme: (theme: PageThemeKey) => void;
  isAuthenticated: boolean;
  onCopyAllDemo: () => void;
}

type ChapterKey = "links" | "themes" | "vault" | "live" | "start";

interface StoryChapter {
  key: ChapterKey;
  step: string;
  charmTitle: string;
  emoji: string;
  doriWhisper: string;
  storyTitle: string;
  storySubtitle: string;
  glowGradient: string;
  orbYPercent: number;
  offsetX: number;
}

const CHAPTERS: StoryChapter[] = [
  {
    key: "links",
    step: "Chapter I",
    charmTitle: "The Magic of Links",
    emoji: "✨",
    doriWhisper: "One tap opens or copies!",
    storyTitle: "Once upon a tap, zero app-hopping!",
    storySubtitle:
      "Gather every link in one glowing formation—open in 1 tap, Copy All, drag/reorder ↑ ↓, filter by Context Profiles, schedule Temporary Event links, auto-fetch favicons & run Health Checks.",
    glowGradient: "from-[#533c80] via-[#7a4b9e] to-[#a84276]",
    orbYPercent: 10,
    offsetX: -18,
  },
  {
    key: "themes",
    step: "Chapter II",
    charmTitle: "The Ten Kingdoms",
    emoji: "🎨",
    doriWhisper: "Cast a theme shimmer!",
    storyTitle: "Enter ten enchanted worlds that feel like you!",
    storySubtitle:
      "Click any portal below to weave its colors, illustrated artwork, and sky mood directly into Alice's live 3D phone preview and the magical world around you.",
    glowGradient: "from-[#9a4673] via-[#7c4d99] to-[#b87d14]",
    orbYPercent: 30,
    offsetX: 20,
  },
  {
    key: "vault",
    step: "Chapter III",
    charmTitle: "Enchanted Locker",
    emoji: "🔒",
    doriWhisper: "Safe & key-protected!",
    storyTitle: "Treasures protected by your golden key!",
    storySubtitle:
      "Keep Signatures, PAN cards, IDs & PDFs inside your owner-only Personal Vault (/vault), switch Public ↔ Private anytime in Settings, and share expiring ?key= friend portals.",
    glowGradient: "from-[#9c6712] to-[#9a4673]",
    orbYPercent: 50,
    offsetX: -16,
  },
  {
    key: "live",
    step: "Chapter IV",
    charmTitle: "Celestial Growth",
    emoji: "📡",
    doriWhisper: "Watch stars rise live!",
    storyTitle: "Watch your little universe sparkle!",
    storySubtitle:
      "Connect YouTube (Data API v3), GitHub, Reddit, and Instagram in your Live Growth Booth (/analytics) to watch views, clicks, copies & followers shine together.",
    glowGradient: "from-[#2d6f8e] via-[#533c80] to-[#9c6712]",
    orbYPercent: 70,
    offsetX: 18,
  },
  {
    key: "start",
    step: "Chapter V",
    charmTitle: "Begin Your Story",
    emoji: "🌸",
    doriWhisper: "Your story awaits!",
    storyTitle: "Every little thing you are, in one magical place.",
    storySubtitle:
      "Zero ad trackers, fast setup, and free to start with Google Sign-In or your custom @username.",
    glowGradient: "from-[#65508D] to-[#E9C77B]",
    orbYPercent: 90,
    offsetX: 0,
  },
];

const ALL_TEN_THEMES: PageThemeKey[] = [
  "anime",
  "creator",
  "blush",
  "matcha",
  "sky",
  "lavender",
  "gta6",
  "cyberpunk",
  "doom",
  "midnight",
];

export function MagicDoriStory({
  activeTheme,
  onSelectTheme,
  isAuthenticated,
  onCopyAllDemo,
}: MagicDoriStoryProps) {
  const [activeChapter, setActiveChapter] = useState<ChapterKey>("themes");
  const [autoPlay, setAutoPlay] = useState(true);
  const [vaultDemoLocked, setVaultDemoLocked] = useState(true);
  const [clickBurstKey, setClickBurstKey] = useState(0);

  const chapterIndex = CHAPTERS.findIndex((c) => c.key === activeChapter);
  const current = CHAPTERS[chapterIndex >= 0 ? chapterIndex : 0];
  const themeMeta = PAGE_THEMES[activeTheme] || PAGE_THEMES.lavender;

  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => {
      setActiveChapter((prev) => {
        const idx = CHAPTERS.findIndex((c) => c.key === prev);
        const next = CHAPTERS[(idx + 1) % CHAPTERS.length];
        if (next.key === "themes") {
          onSelectTheme("anime");
        }
        return next.key;
      });
      setClickBurstKey((k) => k + 1);
    }, 5000);
    return () => clearInterval(id);
  }, [autoPlay, onSelectTheme]);

  useEffect(() => {
    if (!autoPlay || activeChapter !== "themes") return;
    const t = setTimeout(() => {
      const idx = ALL_TEN_THEMES.indexOf(activeTheme);
      const nextTheme = ALL_TEN_THEMES[(idx + 1) % 4];
      onSelectTheme(nextTheme);
      setClickBurstKey((k) => k + 1);
    }, 2400);
    return () => clearTimeout(t);
  }, [autoPlay, activeChapter, activeTheme, onSelectTheme]);

  const pickChapter = (key: ChapterKey) => {
    setAutoPlay(false);
    setActiveChapter(key);
    setClickBurstKey((k) => k + 1);
  };

  const pickThemeFromStory = (key: PageThemeKey) => {
    setAutoPlay(false);
    setActiveChapter("themes");
    onSelectTheme(key);
    setClickBurstKey((k) => k + 1);
  };

  return (
    <section
      id="magic-story"
      className="pt-14 pb-6 relative scroll-mt-20"
      aria-label="Enchanted Waving Dori & Interactive Storybook"
    >
      {/* Storybook Header */}
      <div className="text-center max-w-2xl mx-auto mb-8 space-y-2.5">
        <div className="inline-flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/80 dark:bg-[#272044]/85 backdrop-blur-xl border border-[#E9C77B]/50 text-[#65508D] dark:text-[#E9C77B] text-xs font-extrabold shadow-xs">
            <Wand2 className="h-3.5 w-3.5 text-[#E9C77B] animate-sparkle" />
            <span>Enchanted Guide · The Waving Dori</span>
          </span>
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/85 dark:bg-[#272044]/85 border border-[#BBA8FF]/40 text-xs font-extrabold hover:scale-105 transition cursor-pointer shadow-xs text-[#65508D] dark:text-[#F6F0FF]"
          >
            {autoPlay ? (
              <>
                <Pause className="h-3 w-3 text-[#F5BFD4]" />
                <span>Auto-Glide On</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3 text-emerald-500" />
                <span>Play Story Glide</span>
              </>
            )}
          </button>
        </div>

        <h2 className="text-3xl sm:text-4xl font-black tracking-tight font-editorial italic text-[#231942] dark:text-[#F6F0FF]">
          Open the{" "}
          <span className="font-script not-italic text-4xl sm:text-5xl text-[#65508D] dark:text-[#E9C77B]">
            enchanted
          </span>{" "}
          storybook with Dori
        </h2>
        <p className="font-cute text-sm sm:text-base text-muted-foreground font-semibold">
          Follow the luminous golden-lavender ribbon as it turns each pearl page—or click any charm to jump straight to that chapter.
        </p>
      </div>

      {/* Mobile Horizontal Ribbon Charms */}
      <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-4 mb-3 px-1">
        {CHAPTERS.map((chap) => {
          const active = chap.key === activeChapter;
          return (
            <button
              key={chap.key}
              type="button"
              onClick={() => pickChapter(chap.key)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                active
                  ? `bg-gradient-to-r ${chap.glowGradient} text-white border-white/70 shadow-lg scale-105`
                  : "bg-white/85 dark:bg-[#272044]/85 text-[#231942] dark:text-[#F6F0FF] border-[#BBA8FF]/40"
              }`}
            >
              <span>{chap.emoji}</span>
              <span>{chap.charmTitle}</span>
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left: Enchanted Waving Dori Character & Starlight Ribbon */}
        <div className="hidden lg:flex lg:col-span-5 relative h-[480px] items-center justify-center select-none">
          <svg
            viewBox="0 0 220 560"
            className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-0"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="doriGlowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#E9C77B" />
                <stop offset="35%" stopColor="#F5BFD4" />
                <stop offset="70%" stopColor="#BBA8FF" />
                <stop offset="100%" stopColor="#A9D8F5" />
              </linearGradient>
              <filter id="doriSoftBlur" x="-30%" y="-10%" width="160%" height="120%">
                <feGaussianBlur stdDeviation="6.5" />
              </filter>
            </defs>

            <path
              d="M 110 20 C 45 95, 175 160, 110 245 C 45 330, 175 395, 110 530"
              fill="none"
              stroke="url(#doriGlowGrad)"
              strokeWidth="18"
              strokeOpacity="0.28"
              strokeLinecap="round"
              filter="url(#doriSoftBlur)"
              className="animate-dori-sway"
            />
            <path
              d="M 110 20 C 45 95, 175 160, 110 245 C 45 330, 175 395, 110 530"
              fill="none"
              stroke="url(#doriGlowGrad)"
              strokeWidth="5"
              strokeLinecap="round"
              className="animate-dori-sway"
            />
            <path
              d="M 110 20 C 45 95, 175 160, 110 245 C 45 330, 175 395, 110 530"
              fill="none"
              stroke="#FFFDFB"
              strokeWidth="2.4"
              strokeOpacity="0.9"
              strokeLinecap="round"
              className="animate-dori-flow"
            />
          </svg>

          {/* Moving Aura Ripple Behind Active Charm */}
          <div
            className="absolute left-1/2 pointer-events-none transition-all duration-700 ease-out z-10"
            style={{
              top: `${current.orbYPercent}%`,
              transform: `translate(calc(-50% + ${current.offsetX}px), -50%)`,
            }}
          >
            <div className="relative w-28 h-14 flex items-center justify-center">
              <span
                key={clickBurstKey}
                className={`absolute inset-0 rounded-full bg-gradient-to-r ${current.glowGradient} opacity-45 blur-md animate-charm-ripple`}
              />
            </div>
          </div>

          {/* 5 Interactive Dori Charm Nodes */}
          <div className="relative z-20 w-full h-full">
            {CHAPTERS.map((chap) => {
              const isActive = chap.key === activeChapter;
              return (
                <button
                  key={chap.key}
                  type="button"
                  onClick={() => pickChapter(chap.key)}
                  style={{
                    top: `${chap.orbYPercent}%`,
                    transform: `translate(calc(-50% + ${chap.offsetX}px), -50%)`,
                  }}
                  className={`absolute left-1/2 group flex items-center gap-3 px-4 py-2 rounded-full border backdrop-blur-xl transition-all duration-300 cursor-pointer ${
                    isActive
                      ? `bg-gradient-to-r ${chap.glowGradient} text-white border-[#FFFDFB]/90 shadow-[0_12px_32px_rgba(101,80,141,0.3)] scale-105 z-30`
                      : "bg-white/85 dark:bg-[#272044]/90 text-[#231942] dark:text-[#F6F0FF] border-white/85 dark:border-[#BBA8FF]/30 shadow-md hover:scale-105 hover:border-[#E9C77B]"
                  }`}
                >
                  {/* Cute Dori Avatar Face on Active Node */}
                  <span
                    className={`relative w-8 h-8 rounded-full flex items-center justify-center text-base shrink-0 ${
                      isActive
                        ? "bg-white/25 ring-2 ring-[#FFFDFB]/85"
                        : "bg-[#DCCBFF]/60 dark:bg-[#39315F]"
                    }`}
                  >
                    {chap.emoji}
                  </span>
                  <div className="text-left pr-1">
                    <p
                      className={`text-[10px] font-black uppercase tracking-wider ${
                        isActive ? "text-white/90" : "text-muted-foreground"
                      }`}
                    >
                      {chap.step}
                    </p>
                    <p className="text-xs font-black whitespace-nowrap">{chap.charmTitle}</p>
                    {isActive && (
                      <p className="text-[10px] font-script text-[#FFFDFB]/95 leading-none mt-0.5">
                        {chap.doriWhisper}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Unfolding 3D Enchanted Storybook */}
        <div className="lg:col-span-7">
          {/* Outer Engraved Golden Hardcover Frame */}
          <div className="rounded-[2.6rem] p-2 sm:p-2.5 bg-gradient-to-br from-[#E9C77B] via-[#65508D] to-[#E9C77B] shadow-[0_24px_65px_rgba(101,80,141,0.28)]">
            <div
              key={`${activeChapter}-${activeChapter === "themes" ? activeTheme : "static"}`}
              className="animate-page-turn relative rounded-[2.2rem] border border-[#E9C77B]/50 bg-[#FFFDFB]/95 dark:bg-[#191432]/95 backdrop-blur-xl p-6 sm:p-8 shadow-inner overflow-hidden"
            >
              {/* Soft Spine Fold & Rune Accents */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#E9C77B]/18 via-transparent to-transparent"
              />
              <Sparkles className="absolute top-5 right-6 h-5 w-5 text-[#E9C77B] animate-sparkle pointer-events-none" />
              <Heart className="absolute bottom-5 right-7 h-4 w-4 text-[#F5BFD4] fill-current animate-fairy-bob pointer-events-none" />

              {/* Chapter Badge & Heading */}
              <div className="space-y-2 mb-5 pr-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r ${current.glowGradient} text-white text-xs font-extrabold shadow-sm`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>
                      {current.step} · {current.charmTitle}
                    </span>
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug font-editorial italic text-[#231942] dark:text-[#F6F0FF]">
                  {current.storyTitle}
                </h3>
                <p className="text-sm text-muted-foreground font-cute font-semibold leading-relaxed">
                  {current.storySubtitle}
                </p>
              </div>

              {/* Chapter Content */}
              {activeChapter === "links" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { name: "1-Tap Open & Copy", badge: "Copy All", icon: Copy, tone: "from-[#65508D] to-[#BBA8FF]" },
                      { name: "Context Profiles", badge: "Work / Social", icon: Globe, tone: "from-[#F5BFD4] to-[#65508D]" },
                      { name: "Temp Event Links", badge: "Auto Expire", icon: Clock, tone: "from-[#E9C77B] to-amber-500" },
                      { name: "Link Health Check", badge: "Auto Favicon", icon: ShieldCheck, tone: "from-emerald-500 to-teal-500" },
                    ].map((card, i) => {
                      const Icon = card.icon;
                      return (
                        <div
                          key={card.name}
                          style={{ animationDelay: `${i * 0.14}s` }}
                          className="animate-fairy-bob rounded-2xl border border-[#DCCBFF]/70 dark:border-[#BBA8FF]/20 bg-gradient-to-br from-[#FFE5F0]/55 to-[#DCCBFF]/35 dark:from-white/5 dark:to-white/10 p-3 text-center shadow-xs"
                        >
                          <div
                            className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.tone} text-white flex items-center justify-center mx-auto mb-2 shadow-sm`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <p className="text-xs font-black text-[#231942] dark:text-white">{card.name}</p>
                          <p className="text-[10px] font-bold text-muted-foreground">{card.badge}</p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9C77B]/45 bg-[#FFE5F0]/45 dark:bg-[#272044]/65 p-4">
                    <div className="text-xs font-bold text-[#65508D] dark:text-[#F6F0FF]">
                      Test the Copy Magic spell right here on Alice&apos;s sample links:
                    </div>
                    <button
                      type="button"
                      onClick={onCopyAllDemo}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#65508D] via-[#BBA8FF] to-[#E9C77B] text-white text-xs font-extrabold shadow-md hover:scale-105 active:scale-95 transition cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy All Demo Links ✨</span>
                    </button>
                  </div>
                </div>
              )}

              {activeChapter === "themes" && (
                <div className="space-y-4">
                  {/* Active Kingdom Portal Banner */}
                  <div
                    className="relative rounded-3xl overflow-hidden border-2 border-[#E9C77B]/50 p-5 text-white bg-cover bg-center shadow-lg transition-all duration-500"
                    style={{ backgroundImage: `url(${themeMeta.bgImage})` }}
                  >
                    <div className={`absolute inset-0 ${themeMeta.overlayClass}`} />
                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-black/30 backdrop-blur-md p-4 border border-white/25">
                      <div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-extrabold mb-1">
                          <Palette className="h-3 w-3" /> Active Enchanted Kingdom
                        </span>
                        <h4 className="text-xl font-black">
                          {themeMeta.emoji} {themeMeta.label}
                        </h4>
                        <p className="text-xs text-white/85 font-semibold">{themeMeta.vibe}</p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#65508D] text-xs font-black shadow-sm shrink-0">
                        <Sparkles className="h-3.5 w-3.5 text-[#E9C77B]" />
                        Synced Live ↑
                      </span>
                    </div>
                  </div>

                  {/* All 10 Theme Portals with Full Readable Names */}
                  <div className="flex flex-wrap gap-2">
                    {ALL_TEN_THEMES.map((tKey) => {
                      const t = PAGE_THEMES[tKey];
                      const selected = activeTheme === tKey;
                      return (
                        <button
                          key={tKey}
                          type="button"
                          onClick={() => pickThemeFromStory(tKey)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-left transition-all cursor-pointer ${
                            selected
                              ? "border-[#E9C77B] bg-[#DCCBFF]/75 dark:bg-[#39315F] shadow-sm scale-105 ring-2 ring-[#E9C77B]/40"
                              : "border-[#DCCBFF]/80 dark:border-white/15 bg-white/85 dark:bg-white/5 hover:border-[#F5BFD4] hover:scale-[1.03]"
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full bg-gradient-to-br ${t.swatch} flex items-center justify-center text-[11px] shrink-0`}
                          >
                            {t.emoji}
                          </span>
                          <span className="text-[11px] font-extrabold whitespace-nowrap text-[#231942] dark:text-[#F6F0FF]">
                            {t.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeChapter === "vault" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-full border p-1 bg-secondary/60">
                      <button
                        type="button"
                        onClick={() => setVaultDemoLocked(true)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition ${
                          vaultDemoLocked ? "bg-amber-500 text-white shadow-xs" : "text-muted-foreground"
                        }`}
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Private + Vault</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setVaultDemoLocked(false)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition ${
                          !vaultDemoLocked ? "bg-emerald-500 text-white shadow-xs" : "text-muted-foreground"
                        }`}
                      >
                        <Globe className="h-3.5 w-3.5" />
                        <span>Public Mode</span>
                      </button>
                    </div>
                    <a
                      href="#vault-locket"
                      className="text-xs font-extrabold text-[#65508D] dark:text-[#E9C77B] hover:underline"
                    >
                      Open 3D Locket Below ↓
                    </a>
                  </div>

                  {vaultDemoLocked ? (
                    <div className="grid sm:grid-cols-3 gap-2.5">
                      {[
                        { title: "Signature PNG", desc: "Preview & copy as PNG anytime" },
                        { title: "PAN & ID Card", desc: "Owner-only private locker" },
                        { title: "Friend ?key= Portal", desc: "No expiry, 24h, 7d or 30d" },
                      ].map((v) => (
                        <div
                          key={v.title}
                          className="rounded-2xl border border-amber-300/70 dark:border-amber-700/50 bg-amber-50/75 dark:bg-amber-950/30 p-3.5 space-y-1"
                        >
                          <p className="text-xs font-black">{v.title}</p>
                          <p className="text-[11px] text-muted-foreground font-medium">{v.desc}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-emerald-300/70 dark:border-emerald-700/50 bg-emerald-50/70 dark:bg-emerald-950/25 p-4 flex items-center gap-3">
                      <FolderLock className="h-8 w-8 text-emerald-600 shrink-0" />
                      <div className="text-xs leading-relaxed">
                        <strong>Public Linktree active — Personal Vault stays hidden!</strong> Visitors only see your public links while your documents stay strictly owner-only.
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeChapter === "live" && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "YouTube", value: "48.2K Subs", badge: "Data API v3", tone: "border-rose-200/80 bg-rose-50/70 dark:bg-rose-950/25" },
                    { label: "GitHub", value: "26.2K", badge: "Auto Sync", tone: "border-slate-200/80 bg-slate-50/70 dark:bg-white/5" },
                    { label: "Reddit", value: "Karma Live", badge: "Zero Key", tone: "border-orange-200/80 bg-orange-50/70 dark:bg-orange-950/25" },
                    { label: "Instagram", value: "Creator Stats", badge: "Token / Manual", tone: "border-pink-200/80 bg-pink-50/70 dark:bg-pink-950/25" },
                  ].map((stat, idx) => (
                    <div
                      key={stat.label}
                      style={{ animationDelay: `${idx * 0.2}s` }}
                      className={`animate-fairy-bob rounded-2xl border p-3.5 text-center space-y-1 ${stat.tone}`}
                    >
                      <p className="text-xs font-black">{stat.label}</p>
                      <p className="text-sm font-black text-[#65508D] dark:text-[#E9C77B]">
                        {stat.value}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                        <Radio className="h-2.5 w-2.5 animate-pulse" />
                        {stat.badge}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeChapter === "start" && (
                <div className="rounded-3xl bg-gradient-to-r from-[#DCCBFF]/40 via-[#FFE5F0]/50 to-[#E9C77B]/25 dark:from-[#272044] dark:to-[#39315F] border border-[#E9C77B]/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-black">Your enchanted hub takes 10 seconds ✨</p>
                    <p className="text-xs text-muted-foreground font-medium">
                      Sign up with Google or create your custom handle—Public or Private!
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      href={isAuthenticated ? "/dashboard" : "/register"}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#65508D] to-[#BBA8FF] text-white text-xs font-extrabold shadow-md hover:scale-105 transition"
                    >
                      <span>{isAuthenticated ? "Open Studio" : "Create Your Magical Space"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/sample/alice_morgan"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border bg-card text-xs font-extrabold hover:bg-secondary transition"
                    >
                      <span>Explore Sample</span>
                    </Link>
                  </div>
                </div>
              )}

              {/* Storybook Page Dots */}
              <div className="mt-6 pt-4 border-t border-[#DCCBFF]/60 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {CHAPTERS.map((chap) => (
                    <button
                      key={chap.key}
                      type="button"
                      onClick={() => pickChapter(chap.key)}
                      aria-label={chap.charmTitle}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        chap.key === activeChapter
                          ? `w-8 bg-gradient-to-r ${chap.glowGradient}`
                          : "w-2.5 bg-[#DCCBFF] dark:bg-white/20 hover:bg-[#E9C77B]"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-bold text-muted-foreground">
                  Tap any charm on the waving dori to turn pages ✨
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
