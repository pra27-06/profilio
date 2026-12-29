import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Copy,
  FolderLock,
  Globe,
  Heart,
  Lock,
  Palette,
  Pause,
  Play,
  Radio,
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
  storyTitle: string;
  storySubtitle: string;
  glowGradient: string;
  orbYPercent: number;
  offsetX: number;
}

const CHAPTERS: StoryChapter[] = [
  {
    key: "links",
    step: "Chapter 1",
    charmTitle: "One-Tap Link Magic",
    emoji: "✨",
    storyTitle: "Once upon a tap, zero app-hopping!",
    storySubtitle:
      "Gather your YouTube, Instagram, LinkedIn, GitHub & custom links on one dreamy ribbon—open any account or copy everything in one cute tap.",
    glowGradient: "from-violet-500 to-fuchsia-500",
    orbYPercent: 10,
    offsetX: -18,
  },
  {
    key: "themes",
    step: "Chapter 2",
    charmTitle: "Dreamy Worlds & Themes",
    emoji: "🎨",
    storyTitle: "Pick a storybook world that feels like you!",
    storySubtitle:
      "Tap any dual-shade illustrated theme below and watch both this story card and the live phone preview transform magically.",
    glowGradient: "from-pink-500 to-rose-500",
    orbYPercent: 30,
    offsetX: 20,
  },
  {
    key: "vault",
    step: "Chapter 3",
    charmTitle: "Secret Locker & Vault",
    emoji: "🔒",
    storyTitle: "Keep treasures private, share only with friends!",
    storySubtitle:
      "Switch between Public & Private anytime in Settings, share expiring ?key= friend links, and lock Signatures, PAN cards & IDs inside your Personal Vault.",
    glowGradient: "from-amber-500 to-orange-500",
    orbYPercent: 50,
    offsetX: -16,
  },
  {
    key: "live",
    step: "Chapter 4",
    charmTitle: "Live Growth Sparkles",
    emoji: "📡",
    storyTitle: "Watch your audience sparkle in real time!",
    storySubtitle:
      "Connect YouTube, GitHub, Reddit & Instagram to watch live followers, karma, clicks & copy counts bloom in your Live Growth Booth.",
    glowGradient: "from-emerald-500 to-cyan-500",
    orbYPercent: 70,
    offsetX: 18,
  },
  {
    key: "start",
    step: "Chapter 5",
    charmTitle: "Begin Your Story",
    emoji: "🌸",
    storyTitle: "Ready to weave your own pretty Profilio?",
    storySubtitle:
      "All-ages, family-safe, zero ads, and free to start with Google Sign-In or your custom @username.",
    glowGradient: "from-purple-600 to-pink-500",
    orbYPercent: 90,
    offsetX: 0,
  },
];

const FEATURED_STORY_THEMES: PageThemeKey[] = [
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

  // Gently glide down the waving dori and "click" open chapters / themes automatically until user interacts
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
    }, 4600);
    return () => clearInterval(id);
  }, [autoPlay, onSelectTheme]);

  // While watching Chapter 2 in auto-tour, cycle through two cute themes midway
  useEffect(() => {
    if (!autoPlay || activeChapter !== "themes") return;
    const t = setTimeout(() => {
      const idx = FEATURED_STORY_THEMES.indexOf(activeTheme);
      const nextTheme = FEATURED_STORY_THEMES[(idx + 1) % 4];
      onSelectTheme(nextTheme);
      setClickBurstKey((k) => k + 1);
    }, 2200);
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
      className="pt-12 pb-4 relative"
      aria-label="Interactive Profilio Story Dori"
    >
      {/* Story Header */}
      <div className="text-center max-w-2xl mx-auto mb-7 space-y-2.5">
        <div className="inline-flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-950/70 dark:to-pink-950/60 border border-purple-200/80 dark:border-purple-700/50 text-purple-700 dark:text-purple-200 text-xs font-extrabold shadow-xs">
            <Wand2 className="h-3.5 w-3.5 text-pink-500 animate-sparkle" />
            <span>The Enchanted Dori · Interactive Story</span>
          </span>
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-white/10 border border-purple-200/80 dark:border-white/15 text-xs font-extrabold hover:scale-105 transition cursor-pointer shadow-xs"
          >
            {autoPlay ? (
              <>
                <Pause className="h-3 w-3 text-pink-500" />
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

        <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
          Follow the{" "}
          <span className="font-script text-4xl sm:text-5xl text-pink-500">waving</span>{" "}
          magic ribbon{" "}
          <span className="font-editorial italic text-purple-700 dark:text-purple-300">
            down your story
          </span>
        </h2>
        <p className="font-cute text-sm sm:text-base text-muted-foreground font-semibold">
          Watch the glowing starlight glide down the <em className="not-italic text-foreground font-bold">dori</em>—or tap any floating charm to bloom open a big cute pop-up card!
        </p>
      </div>

      {/* Mobile Horizontal Waving Ribbon Pills */}
      <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-4 mb-4 px-1">
        {CHAPTERS.map((chap) => {
          const active = chap.key === activeChapter;
          return (
            <button
              key={chap.key}
              type="button"
              onClick={() => pickChapter(chap.key)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                active
                  ? `bg-gradient-to-r ${chap.glowGradient} text-white border-transparent shadow-lg scale-105`
                  : "bg-white/85 dark:bg-white/10 text-foreground border-purple-200/70 dark:border-white/10"
              }`}
            >
              <span>{chap.emoji}</span>
              <span>{chap.charmTitle}</span>
            </button>
          );
        })}
      </div>

      {/* Desktop Waving Vertical Dori + Big Story Pop-up Stage */}
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left: Waving Dori SVG Pipeline & Clickable Charms */}
        <div className="hidden lg:flex lg:col-span-5 relative h-[470px] items-center justify-center select-none">
          {/* Animated Waving SVG Ribbon / Dori */}
          <svg
            viewBox="0 0 220 560"
            className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-0"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="doriGlowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="35%" stopColor="#ec4899" />
                <stop offset="70%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
              <filter id="doriSoftBlur" x="-30%" y="-10%" width="160%" height="120%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
            </defs>

            {/* Soft outer magical aura */}
            <path
              d="M 110 20 C 45 95, 175 160, 110 245 C 45 330, 175 395, 110 530"
              fill="none"
              stroke="url(#doriGlowGrad)"
              strokeWidth="16"
              strokeOpacity="0.22"
              strokeLinecap="round"
              filter="url(#doriSoftBlur)"
              className="animate-dori-sway"
            />

            {/* Main waving dori */}
            <path
              d="M 110 20 C 45 95, 175 160, 110 245 C 45 330, 175 395, 110 530"
              fill="none"
              stroke="url(#doriGlowGrad)"
              strokeWidth="4.5"
              strokeLinecap="round"
              className="animate-dori-sway"
            />

            {/* Flowing sparkle dashes gliding down the dori */}
            <path
              d="M 110 20 C 45 95, 175 160, 110 245 C 45 330, 175 395, 110 530"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeOpacity="0.85"
              strokeLinecap="round"
              className="animate-dori-flow"
            />
          </svg>

          {/* Moving Magical Aura Ripple behind the active charm node */}
          <div
            className="absolute left-1/2 pointer-events-none transition-all duration-700 ease-out z-10"
            style={{
              top: `${current.orbYPercent}%`,
              transform: `translate(calc(-50% + ${current.offsetX}px), -50%)`,
            }}
          >
            <div className="relative w-24 h-14 flex items-center justify-center">
              <span
                key={clickBurstKey}
                className={`absolute inset-0 rounded-full bg-gradient-to-r ${current.glowGradient} opacity-45 blur-md animate-charm-ripple`}
              />
            </div>
          </div>

          {/* 5 Interactive Charm Nodes pinned cleanly above the waving ribbon */}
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
                      ? `bg-gradient-to-r ${chap.glowGradient} text-white border-white/90 shadow-xl shadow-purple-500/25 scale-105 z-30`
                      : "bg-white/95 dark:bg-[#1b142f]/95 text-foreground border-purple-200/80 dark:border-purple-700/50 shadow-md hover:scale-105 hover:border-pink-400"
                  }`}
                >
                  <span
                    className={`relative w-8 h-8 rounded-full flex items-center justify-center text-base shrink-0 ${
                      isActive
                        ? "bg-white/25 ring-2 ring-white/80"
                        : "bg-purple-100/80 dark:bg-purple-900/50"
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
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Big Cute Storybook Pop-up Stage */}
        <div className="lg:col-span-7">
          <div
            key={`${activeChapter}-${activeChapter === "themes" ? activeTheme : "static"}`}
            className="animate-story-bloom relative rounded-[2.4rem] border-2 border-white/90 dark:border-purple-700/50 bg-white/90 dark:bg-[#19122b]/95 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-purple-500/15 overflow-hidden"
          >
            {/* Floating fairy sparkles inside pop-up */}
            <Sparkles className="absolute top-5 right-6 h-5 w-5 text-pink-400/70 animate-sparkle pointer-events-none" />
            <Heart className="absolute bottom-5 right-7 h-4 w-4 text-purple-400/60 fill-current animate-fairy-bob pointer-events-none" />

            {/* Chapter Badge + Title */}
            <div className="space-y-2.5 mb-6 pr-8">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r ${current.glowGradient} text-white text-xs font-extrabold shadow-sm`}
              >
                <span>{current.emoji}</span>
                <span>
                  {current.step} · {current.charmTitle}
                </span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug font-cute">
                {current.storyTitle}
              </h3>
              <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                {current.storySubtitle}
              </p>
            </div>

            {/* Interactive Pop-up Content Per Chapter */}
            {activeChapter === "links" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { name: "YouTube", emoji: "📺", sub: "1-Tap Open", color: "from-red-500 to-rose-500" },
                    { name: "Instagram", emoji: "📸", sub: "Instant Copy", color: "from-pink-500 to-purple-500" },
                    { name: "GitHub", emoji: "💻", sub: "Moving Order", color: "from-slate-700 to-slate-900" },
                    { name: "Website", emoji: "🌐", sub: "Auto Favicon", color: "from-sky-500 to-indigo-500" },
                  ].map((card, i) => (
                    <div
                      key={card.name}
                      style={{ animationDelay: `${i * 0.15}s` }}
                      className="animate-fairy-bob rounded-2xl border border-purple-200/70 dark:border-white/10 bg-gradient-to-br from-purple-50/80 to-pink-50/80 dark:from-white/5 dark:to-white/10 p-3.5 text-center shadow-xs"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} text-white flex items-center justify-center text-lg mx-auto mb-2 shadow-sm`}
                      >
                        {card.emoji}
                      </div>
                      <p className="text-xs font-black">{card.name}</p>
                      <p className="text-[10px] font-bold text-muted-foreground">{card.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-200/80 dark:border-purple-800/50 bg-purple-50/70 dark:bg-purple-950/30 p-4">
                  <div className="text-xs font-bold">
                    <span className="text-purple-700 dark:text-purple-200">Try the magic right here:</span>{" "}
                    <span className="text-muted-foreground">Copy all demo links with one sparkle tap!</span>
                  </div>
                  <button
                    type="button"
                    onClick={onCopyAllDemo}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs font-extrabold shadow-md hover:scale-105 active:scale-95 transition cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy All Demo Links ✨</span>
                  </button>
                </div>
              </div>
            )}

            {activeChapter === "themes" && (
              <div className="space-y-4">
                {/* Active Illustrated Theme Pop-up Banner */}
                <div
                  className="relative rounded-3xl overflow-hidden border-2 border-white/90 dark:border-purple-600/40 p-5 text-white bg-cover bg-center shadow-lg transition-all duration-500"
                  style={{ backgroundImage: `url(${themeMeta.bgImage})` }}
                >
                  <div className={`absolute inset-0 ${themeMeta.overlayClass}`} />
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-black/30 backdrop-blur-md p-4 border border-white/25">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-extrabold mb-1">
                        <Palette className="h-3 w-3" /> Active Storybook World
                      </span>
                      <h4 className="text-xl font-black">
                        {themeMeta.emoji} {themeMeta.label}
                      </h4>
                      <p className="text-xs text-white/85 font-semibold">{themeMeta.vibe}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-purple-700 text-xs font-black shadow-sm shrink-0">
                      <Sparkles className="h-3.5 w-3.5" />
                      Synced with Phone ↑
                    </span>
                  </div>
                </div>

                {/* Clickable Big Theme Pop-up Chips (full readable names) */}
                <div className="flex flex-wrap gap-2">
                  {FEATURED_STORY_THEMES.map((tKey) => {
                    const t = PAGE_THEMES[tKey];
                    const selected = activeTheme === tKey;
                    return (
                      <button
                        key={tKey}
                        type="button"
                        onClick={() => pickThemeFromStory(tKey)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-left transition-all cursor-pointer ${
                          selected
                            ? "border-purple-600 bg-purple-100/95 dark:bg-purple-900/60 shadow-sm scale-105"
                            : "border-purple-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:border-pink-400 hover:scale-[1.03]"
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full bg-gradient-to-br ${t.swatch} flex items-center justify-center text-[11px] shrink-0`}
                        >
                          {t.emoji}
                        </span>
                        <span className="text-[11px] font-extrabold whitespace-nowrap">{t.label}</span>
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
                  <span className="text-[11px] font-bold text-muted-foreground">
                    Switch anytime in Settings!
                  </span>
                </div>

                {vaultDemoLocked ? (
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    {[
                      { icon: "✍️", title: "Signature PNG", desc: "Copy or download in 1 tap" },
                      { icon: "🪪", title: "PAN & ID Card", desc: "Owner-only private locker" },
                      { icon: "🔑", title: "Friend ?key= Link", desc: "Expire in 24h / 7d / 30d" },
                    ].map((v) => (
                      <div
                        key={v.title}
                        className="rounded-2xl border border-amber-300/70 dark:border-amber-700/50 bg-amber-50/75 dark:bg-amber-950/30 p-3.5 space-y-1"
                      >
                        <div className="text-xl">{v.icon}</div>
                        <p className="text-xs font-black">{v.title}</p>
                        <p className="text-[11px] text-muted-foreground font-medium">{v.desc}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-emerald-300/70 dark:border-emerald-700/50 bg-emerald-50/70 dark:bg-emerald-950/25 p-4 flex items-center gap-3">
                    <FolderLock className="h-8 w-8 text-emerald-600 shrink-0" />
                    <div className="text-xs leading-relaxed">
                      <strong>Public Linktree active — Personal Vault stays hidden!</strong> Visitors can open &amp; copy your public links, while your Signatures, PAN Card, and IDs remain strictly owner-only.
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeChapter === "live" && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { emoji: "📺", label: "YouTube", value: "48.2K Subs", badge: "+Live API", tone: "border-red-200/80 bg-red-50/70 dark:bg-red-950/25" },
                  { emoji: "💻", label: "GitHub", value: "26.2K", badge: "Auto Sync", tone: "border-slate-200/80 bg-slate-50/70 dark:bg-white/5" },
                  { emoji: "🟠", label: "Reddit", value: "Live Karma", badge: "Zero Key", tone: "border-orange-200/80 bg-orange-50/70 dark:bg-orange-950/25" },
                  { emoji: "📸", label: "Instagram", value: "Creator Stats", badge: "Token / Manual", tone: "border-pink-200/80 bg-pink-50/70 dark:bg-pink-950/25" },
                ].map((stat, idx) => (
                  <div
                    key={stat.label}
                    style={{ animationDelay: `${idx * 0.2}s` }}
                    className={`animate-fairy-bob rounded-2xl border p-3.5 text-center space-y-1 ${stat.tone}`}
                  >
                    <div className="text-2xl">{stat.emoji}</div>
                    <p className="text-xs font-black">{stat.label}</p>
                    <p className="text-sm font-black text-primary">{stat.value}</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                      <Radio className="h-2.5 w-2.5 animate-pulse" />
                      {stat.badge}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeChapter === "start" && (
              <div className="rounded-3xl bg-gradient-to-r from-violet-600/10 via-fuchsia-500/10 to-pink-500/10 border border-purple-200/80 dark:border-purple-700/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-black">Your enchanted hub takes 10 seconds to create ✨</p>
                  <p className="text-xs text-muted-foreground font-medium">
                    Choose Public or Private right at signup, or explore sample creator pages first.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={isAuthenticated ? "/dashboard" : "/register"}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs font-extrabold shadow-md hover:scale-105 transition"
                  >
                    <span>{isAuthenticated ? "Open Studio" : "Create Free"}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href="#other-people"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border bg-card text-xs font-extrabold hover:bg-secondary transition"
                  >
                    <span>See Worlds 🌸</span>
                  </a>
                </div>
              </div>
            )}

            {/* Cute Chapter Step Dots at Bottom of Pop-up */}
            <div className="mt-6 pt-4 border-t border-purple-200/60 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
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
                        : "w-2.5 bg-purple-200 dark:bg-white/20 hover:bg-pink-400"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-bold text-muted-foreground">
                Tap any charm on the waving dori to jump chapters ✨
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
