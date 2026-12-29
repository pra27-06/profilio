import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Heart,
  LayoutDashboard,
  Lock,
  Palette,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
  Wand2,
  Youtube,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { MagicDoriStory } from "@/components/magic-dori-story";
import { PlatformIcon } from "@/components/platform-icon";
import { PAGE_THEMES, PLATFORMS, displayHandle } from "@/lib/platforms";
import { SAMPLE_SHOWCASE_PROFILES } from "@/lib/sample-profiles";
import type { DiscoverCreator, PageThemeKey, ProfileLinkItem } from "@/lib/types";
import { useToast } from "@/components/toast";

const ALICE_DEMO_LINKS: ProfileLinkItem[] = [
  {
    id: "alice-yt",
    title: "YouTube Channel",
    url: "https://youtube.com/@alicemorgan_demo",
    platform: "youtube",
    badgeText: "48.2K Subs",
    enabled: true,
    position: 0,
  },
  {
    id: "alice-web",
    title: "Personal Website",
    url: "https://example.com/alice-portfolio",
    platform: "website",
    badgeText: "19K Visitors",
    enabled: true,
    position: 1,
  },
  {
    id: "alice-ig",
    title: "Instagram",
    url: "https://instagram.com/alicemorgan_demo",
    platform: "instagram",
    badgeText: "24.5K",
    enabled: true,
    position: 2,
  },
  {
    id: "alice-li",
    title: "LinkedIn",
    url: "https://linkedin.com/in/alicemorgan-demo",
    platform: "linkedin",
    enabled: true,
    position: 3,
  },
];

const RIBBON_ITEMS = [
  { emoji: "⚡", text: "Advantage: Never App-Hop Just to Copy a Link Again" },
  { emoji: "📋", text: "1-Tap Open & Instant Copy" },
  { emoji: "↕️", text: "Moving Link Order" },
  { emoji: "🔒", text: "Public Share or Private Vault" },
  { emoji: "🌸", text: "Anime Sakura & Creator Vibe Themes" },
  { emoji: "🌴", text: "GTA 6 Vice & Doom Slayer Dual Shades" },
  { emoji: "📺", text: "YouTube Subscribers & Website Visitors" },
];

export default function Home() {
  const { isAuthenticated, username } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [claimName, setClaimName] = useState("");
  const [demoTheme, setDemoTheme] = useState<PageThemeKey>("lavender");
  const [demoLinks, setDemoLinks] = useState<ProfileLinkItem[]>(ALICE_DEMO_LINKS);
  const [copiedDemoId, setCopiedDemoId] = useState<string | null>(null);
  const [previewPrivate, setPreviewPrivate] = useState(false);
  const [optInCreators, setOptInCreators] = useState<DiscoverCreator[]>([]);

  const activeTheme = PAGE_THEMES[demoTheme];

  useEffect(() => {
    fetch("/api/profile/discover")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.creators)) {
          setOptInCreators(data.creators);
        }
      })
      .catch(() => {});
  }, []);

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = claimName.trim().replace(/[^a-zA-Z0-9_.-]/g, "");
    if (cleaned) {
      setLocation(`/register?username=${encodeURIComponent(cleaned)}`);
    } else {
      setLocation("/register");
    }
  };

  const moveDemoLink = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= demoLinks.length) return;
    setDemoLinks((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const copyDemoLink = async (item: ProfileLinkItem) => {
    await navigator.clipboard.writeText(item.url);
    setCopiedDemoId(item.id);
    toast({
      title: `${item.title} link copied!`,
      description: displayHandle(item.url),
    });
    setTimeout(() => setCopiedDemoId((c) => (c === item.id ? null : c)), 1600);
  };

  const copyAllDemo = async () => {
    const text = demoLinks.map((l) => `${l.title}: ${l.url}`).join("\n");
    await navigator.clipboard.writeText(text);
    toast({
      title: "All demo links copied! ✨",
      description: "4 links ready to paste anywhere.",
    });
  };

  const sampleCards: DiscoverCreator[] = SAMPLE_SHOWCASE_PROFILES.map((p) => ({
    username: p.username,
    name: p.name,
    bio: p.bio,
    tagline: p.tagline,
    profileImage: p.profileImage,
    pageTheme: p.pageTheme,
    profileViews: p.profileViews || 0,
    linkCount: p.items.length,
    socialStats: p.socialStats,
    isSample: true,
  }));

  const otherPeopleCards = [...optInCreators, ...sampleCards];

  return (
    <div className="min-h-screen relative overflow-hidden bg-[radial-gradient(circle_at_10%_10%,#f3e8ff_0%,transparent_44%),radial-gradient(circle_at_90%_15%,#fce7f3_0%,transparent_44%),radial-gradient(circle_at_50%_78%,#e0f2fe_0%,transparent_50%)] bg-[#fdfbff] dark:bg-[#0e0a1a] dark:bg-[radial-gradient(circle_at_10%_10%,rgba(139,92,246,0.24)_0%,transparent_45%),radial-gradient(circle_at_90%_15%,rgba(236,72,153,0.2)_0%,transparent_45%)]">
      {/* Animated Aurora Orbs & Floating Sparkles */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-0">
        <div className="absolute -top-28 -left-24 w-[28rem] h-[28rem] rounded-full bg-purple-300/30 dark:bg-purple-700/20 blur-3xl animate-aurora" />
        <div
          className="absolute top-1/4 -right-28 w-[26rem] h-[26rem] rounded-full bg-pink-300/30 dark:bg-pink-700/20 blur-3xl animate-aurora"
          style={{ animationDelay: "3.5s" }}
        />
        <div
          className="absolute -bottom-28 left-1/3 w-[28rem] h-[28rem] rounded-full bg-sky-200/35 dark:bg-indigo-700/20 blur-3xl animate-aurora"
          style={{ animationDelay: "7s" }}
        />

        <Sparkles className="hidden md:block absolute top-28 left-[7%] h-6 w-6 text-purple-400/60 animate-sparkle" />
        <Heart
          className="hidden md:block absolute top-44 right-[8%] h-5 w-5 text-pink-400/60 fill-current animate-sparkle"
          style={{ animationDelay: "1.2s" }}
        />
        <Sparkles
          className="hidden md:block absolute bottom-32 left-[14%] h-5 w-5 text-cyan-400/60 animate-float-slow"
          style={{ animationDelay: "0.8s" }}
        />
      </div>

      {/* Navigation Header */}
      <header className="relative z-20 max-w-6xl mx-auto px-5 sm:px-8 pt-5 pb-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
          <Logo height={38} />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <a
            href="#magic-story"
            className="hidden md:inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-sm font-bold text-pink-600 dark:text-pink-300 bg-pink-50/80 dark:bg-pink-950/40 hover:bg-pink-100/80 transition-colors"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Magic Story</span>
          </a>
          <a
            href="#how-it-works"
            className="hidden lg:inline-flex px-3.5 py-2 rounded-full text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-white/70 dark:hover:bg-white/10 transition-colors"
          >
            How it helps
          </a>
          <a
            href="#other-people"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-bold text-purple-700 dark:text-purple-200 bg-purple-100/70 dark:bg-purple-900/40 hover:bg-purple-200/70 transition-colors"
          >
            <Users className="h-3.5 w-3.5" />
            See Other People
          </a>

          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-extrabold bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 text-white shadow-md shadow-purple-500/25 hover:shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>@{username}</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-full text-sm font-bold text-foreground hover:bg-white/75 dark:hover:bg-white/10 transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-extrabold bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 text-white shadow-md shadow-purple-500/25 hover:shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                <span>Create Free</span>
                <Sparkles className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Hero Copy with Multiple Pretty Fonts */}
          <div className="lg:col-span-6 text-center lg:text-left space-y-6 animate-soft-pop">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 dark:bg-white/10 border border-purple-200/80 dark:border-purple-700/50 shadow-sm text-xs sm:text-sm font-extrabold text-purple-700 dark:text-purple-200">
              <span className="inline-flex h-2 w-2 rounded-full bg-pink-500 animate-ping" />
              <span className="font-cute">
                Save time, keep every link handy — public or private ✨
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.09] text-foreground">
              Your{" "}
              <span className="font-editorial italic font-bold text-purple-700 dark:text-purple-300">
                prettiest
              </span>{" "}
              link hub,{" "}
              <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent animate-gradient-text">
                zero app-hopping
              </span>{" "}
              <span className="font-script text-4xl sm:text-5xl xl:text-[3.4rem] font-bold text-pink-500">
                ever again.
              </span>
            </h1>

            <p className="font-cute text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto lg:mx-0 font-semibold">
              Instead of opening Instagram, LinkedIn, YouTube, or GitHub one by one just to copy a link, keep them all in one place. Tap once to{" "}
              <strong className="text-foreground">open</strong>, tap once to{" "}
              <strong className="text-foreground">copy</strong>,{" "}
              <strong className="text-foreground">move links</strong> into your order, show{" "}
              <strong className="text-foreground">subscribers &amp; website visitors</strong>, and pick{" "}
              <strong className="text-foreground">Public or Private</strong> mode when you sign up.
            </p>

            {/* Claim Your URL Input */}
            {!isAuthenticated ? (
              <form
                onSubmit={handleClaim}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-lg mx-auto lg:mx-0 bg-white/95 dark:bg-[#1a132c]/95 p-2 rounded-3xl sm:rounded-full border border-purple-200/90 dark:border-purple-800/60 shadow-xl shadow-purple-500/10"
              >
                <div className="flex items-center flex-1 pl-4 pr-2 py-1.5">
                  <span className="text-sm font-bold text-muted-foreground select-none">
                    profilio/p/
                  </span>
                  <input
                    type="text"
                    value={claimName}
                    onChange={(e) => setClaimName(e.target.value)}
                    placeholder="alice"
                    aria-label="Choose your username"
                    className="w-full bg-transparent text-sm font-extrabold text-foreground placeholder:text-muted-foreground/60 focus:outline-none ml-0.5"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 text-white text-sm font-extrabold shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all cursor-pointer shrink-0"
                >
                  <span>Create My Page</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white font-extrabold shadow-lg shadow-purple-500/25 hover:scale-105 transition-all"
                >
                  <span>Open My Studio</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/p/${username}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/90 dark:bg-white/10 border border-purple-200 dark:border-purple-700/60 font-extrabold hover:bg-white transition-all"
                >
                  <span>View My Page</span>
                </Link>
              </div>
            )}

            {/* Quick Advantage Chips */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1 text-xs font-extrabold text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/75 dark:bg-white/5 border border-purple-100 dark:border-white/10">
                ⚡ Instant Copy &amp; Open
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/75 dark:bg-white/5 border border-purple-100 dark:border-white/10">
                ↕️ Moving Link Order
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/75 dark:bg-white/5 border border-purple-100 dark:border-white/10">
                🔒 Private or Public at Signup
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/75 dark:bg-white/5 border border-purple-100 dark:border-white/10">
                🎨 10 Dual-Shade Themes
              </span>
            </div>
          </div>

          {/* Right Animated Interactive Phone Showcase (Alice Morgan fake sample) */}
          <div className="lg:col-span-6 relative flex flex-col items-center">

            {/* Dual-Shade Theme Dots + Privacy Toggle */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-3.5 max-w-md">
              <div className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 dark:bg-white/10 backdrop-blur-md border border-purple-200/70 dark:border-white/10 shadow-sm">
                {(Object.keys(PAGE_THEMES) as PageThemeKey[]).map((key) => {
                  const t = PAGE_THEMES[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDemoTheme(key)}
                      title={`${t.label} (${t.vibe})`}
                      className={`w-6 h-6 rounded-full bg-gradient-to-br ${t.swatch} flex items-center justify-center text-[11px] transition-all cursor-pointer border border-white/80 ${
                        demoTheme === key
                          ? "ring-2 ring-violet-600 ring-offset-1 scale-115 shadow-sm"
                          : "opacity-80 hover:opacity-100 hover:scale-105"
                      }`}
                    >
                      {t.emoji}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setPreviewPrivate((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold border backdrop-blur-md shadow-sm transition-all cursor-pointer ${
                  previewPrivate
                    ? "bg-amber-100/90 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700"
                    : "bg-white/85 text-purple-700 border-purple-200/70 dark:bg-white/10 dark:text-purple-200 dark:border-white/10"
                }`}
              >
                <Lock className="h-3 w-3" />
                <span>{previewPrivate ? "Private Mode" : "Public Mode"}</span>
              </button>
            </div>

            {/* Animated Interactive Phone Frame with Real Illustrated Artwork */}
            <div className="relative w-full max-w-[420px]">
              {/* Cute Floating Enchanted Charm Pills beside the Phone */}
              <button
                type="button"
                onClick={() => setDemoTheme("anime")}
                className="hidden xl:flex items-center gap-1.5 absolute -left-14 top-16 z-20 px-3.5 py-2 rounded-full bg-white/95 dark:bg-[#1b142f]/95 border border-pink-200 dark:border-pink-700/60 shadow-lg text-xs font-black animate-fairy-bob hover:scale-110 transition cursor-pointer"
              >
                <span>🌸</span>
                <span>Anime Sakura</span>
              </button>
              <button
                type="button"
                onClick={() => setDemoTheme("matcha")}
                style={{ animationDelay: "0.7s" }}
                className="hidden xl:flex items-center gap-1.5 absolute -right-12 top-36 z-20 px-3.5 py-2 rounded-full bg-white/95 dark:bg-[#1b142f]/95 border border-emerald-200 dark:border-emerald-700/60 shadow-lg text-xs font-black animate-fairy-bob hover:scale-110 transition cursor-pointer"
              >
                <span>🍵</span>
                <span>Matcha</span>
              </button>
              <button
                type="button"
                onClick={() => setDemoTheme("gta6")}
                style={{ animationDelay: "1.4s" }}
                className="hidden xl:flex items-center gap-1.5 absolute -left-10 bottom-20 z-20 px-3.5 py-2 rounded-full bg-white/95 dark:bg-[#1b142f]/95 border border-amber-200 dark:border-amber-700/60 shadow-lg text-xs font-black animate-fairy-bob hover:scale-110 transition cursor-pointer"
              >
                <span>🌴</span>
                <span>GTA 6 Vice</span>
              </button>

            <div
              className={`w-full max-w-[420px] rounded-[2.5rem] p-3 border-2 border-white/95 dark:border-purple-700/40 shadow-2xl shadow-purple-500/20 transition-all duration-500 animate-tilt-float hover:[animation-play-state:paused] bg-cover bg-center relative overflow-hidden ${activeTheme.pageBg}`}
              style={{ backgroundImage: `url(${activeTheme.bgImage})` }}
            >
              <div className={`absolute inset-0 pointer-events-none ${activeTheme.overlayClass}`} />
              <div
                className={`relative z-10 rounded-[2rem] border p-5 sm:p-6 backdrop-blur-xl transition-colors duration-500 ${activeTheme.cardShell}`}
              >
                {previewPrivate ? (
                  <div className="py-16 px-4 text-center space-y-3 animate-soft-pop">
                    <div className="w-16 h-16 rounded-3xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300 flex items-center justify-center mx-auto shadow-sm">
                      <Lock className="h-7 w-7" />
                    </div>
                    <h2 className="text-2xl font-black">Private Vault Mode</h2>
                    <p className="text-xs opacity-75 font-medium max-w-xs mx-auto leading-relaxed">
                      When Private is enabled, only you can view and copy your links when signed in—everyone else sees this lock screen.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPreviewPrivate(false)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs font-extrabold cursor-pointer shadow-sm"
                    >
                      Preview Public View
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold ${activeTheme.pillBg}`}
                      >
                        {activeTheme.emoji} @alice_morgan
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold opacity-75">
                        <Eye className="h-3 w-3" /> {activeTheme.label}
                      </span>
                    </div>

                    <div className="flex flex-col items-center text-center mb-4">
                      <div className="relative mb-2.5">
                        <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-cyan-400 via-violet-500 to-pink-500 blur-[2px] opacity-80" />
                        <div className="relative w-18 h-18 rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 flex items-center justify-center text-2xl font-black text-white border-4 border-white dark:border-[#1a132c] shadow-md">
                          A
                        </div>
                      </div>
                      <h2 className="text-xl font-black font-cute">Alice Morgan</h2>
                      <p className="font-script text-base opacity-85 mt-0.5">
                        Cozy vlogs &amp; pastel presets ✨
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <div className="rounded-2xl border border-purple-200/60 dark:border-white/15 bg-white/75 dark:bg-white/10 px-2 py-2 text-center shadow-2xs text-slate-900 dark:text-white">
                        <p className="text-sm font-black leading-tight">48.2K</p>
                        <p className="text-[10px] font-bold opacity-70 truncate">YouTube Subs</p>
                      </div>
                      <div className="rounded-2xl border border-purple-200/60 dark:border-white/15 bg-white/75 dark:bg-white/10 px-2 py-2 text-center shadow-2xs text-slate-900 dark:text-white">
                        <p className="text-sm font-black leading-tight">19K/mo</p>
                        <p className="text-[10px] font-bold opacity-70 truncate">Website</p>
                      </div>
                      <div className="rounded-2xl border border-purple-200/60 dark:border-white/15 bg-white/75 dark:bg-white/10 px-2 py-2 text-center shadow-2xs text-slate-900 dark:text-white">
                        <p className="text-sm font-black leading-tight">24.5K</p>
                        <p className="text-[10px] font-bold opacity-70 truncate">Instagram</p>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {demoLinks.map((item, idx) => {
                        const p = PLATFORMS[item.platform];
                        const isCopied = copiedDemoId === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center gap-1.5 rounded-2xl border p-2 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${p.cardClass}`}
                          >
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 min-w-0 flex items-center gap-2.5 pl-0.5"
                            >
                              <div
                                className={`w-9 h-9 rounded-xl ${p.badgeBg} flex items-center justify-center shrink-0 shadow-xs`}
                              >
                                <PlatformIcon platform={item.platform} className="h-4 w-4 text-white" />
                              </div>
                              <div className="min-w-0 text-left">
                                <div className="flex items-center gap-1.5">
                                  <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                                    {item.title}
                                  </p>
                                  {item.badgeText && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-white/90 dark:bg-white/15 text-[9px] font-black text-purple-700 dark:text-purple-200 border border-purple-200/70 dark:border-white/10 shrink-0">
                                      {item.badgeText}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                  {displayHandle(item.url)}
                                </p>
                              </div>
                            </a>

                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => moveDemoLink(idx, -1)}
                                disabled={idx === 0}
                                title="Move up"
                                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/80 disabled:opacity-25 transition-colors cursor-pointer disabled:cursor-not-allowed dark:text-slate-300 dark:hover:bg-white/10"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveDemoLink(idx, 1)}
                                disabled={idx === demoLinks.length - 1}
                                title="Move down"
                                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/80 disabled:opacity-25 transition-colors cursor-pointer disabled:cursor-not-allowed dark:text-slate-300 dark:hover:bg-white/10"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => copyDemoLink(item)}
                              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer shrink-0 ${
                                isCopied
                                  ? "bg-emerald-500 text-white border-emerald-500"
                                  : "bg-white/90 text-slate-700 border-slate-200 hover:bg-white dark:bg-white/15 dark:text-white dark:border-white/20"
                              }`}
                            >
                              {isCopied ? <Check className="h-3 w-3" /> : "Copy"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
            </div>
          </div>
        </div>

        {/* Animated Moving Advantage Ticker */}
        <section className="mt-16 overflow-hidden rounded-full border border-purple-200/70 dark:border-purple-800/50 bg-white/75 dark:bg-white/5 backdrop-blur-md py-3 shadow-xs">
          <div className="animate-marquee flex items-center gap-4 px-4">
            {[...RIBBON_ITEMS, ...RIBBON_ITEMS].map((item, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/60 dark:to-pink-950/40 border border-purple-200/60 dark:border-purple-700/40 text-xs font-extrabold text-foreground shrink-0"
              >
                <span>{item.emoji}</span>
                <span>{item.text}</span>
              </span>
            ))}
          </div>
        </section>

        {/* Enchanted Waving Dori & Interactive Storybook Pop-ups */}
        <MagicDoriStory
          activeTheme={demoTheme}
          onSelectTheme={setDemoTheme}
          isAuthenticated={isAuthenticated}
          onCopyAllDemo={copyAllDemo}
        />

        {/* How It Helps Section */}
        <section id="how-it-works" className="pt-20 pb-4">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-purple-100/80 dark:bg-purple-950/60 text-purple-700 dark:text-purple-200 text-xs font-extrabold">
              <ShieldCheck className="h-3.5 w-3.5" /> How Profilio helps every day
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Your{" "}
              <span className="font-editorial italic text-purple-700 dark:text-purple-300">
                personal
              </span>{" "}
              link organizer &amp; public Linktree
            </h2>
            <p className="font-cute text-muted-foreground font-semibold text-sm sm:text-base">
              Whether you&apos;re applying for jobs, growing on YouTube, or sharing handles with friends—never hunt for your own links again.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="rounded-3xl bg-white/80 dark:bg-white/5 border border-purple-200/60 dark:border-purple-800/40 p-6 space-y-2">
              <span className="inline-flex w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-white text-sm font-black items-center justify-center">
                1
              </span>
              <h3 className="text-lg font-black font-cute">Save your links once</h3>
              <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                Store Instagram, LinkedIn, GitHub, YouTube, website, and custom links together—no more opening five apps when someone asks for your URL.
              </p>
            </div>
            <div className="rounded-3xl bg-white/80 dark:bg-white/5 border border-purple-200/60 dark:border-purple-800/40 p-6 space-y-2">
              <span className="inline-flex w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-white text-sm font-black items-center justify-center">
                2
              </span>
              <h3 className="text-lg font-black font-cute">Open or copy in 1 tap</h3>
              <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                Click any link card to open the profile directly OR tap Copy right next to it—even copy all your links together with a single tap.
              </p>
            </div>
            <div className="rounded-3xl bg-white/80 dark:bg-white/5 border border-purple-200/60 dark:border-purple-800/40 p-6 space-y-2">
              <span className="inline-flex w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-white text-sm font-black items-center justify-center">
                3
              </span>
              <h3 className="text-lg font-black font-cute">Keep private or share</h3>
              <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                Choose Private right when you sign up to use Profilio just for yourself, or pick Public to share your dual-shade page and QR code anywhere.
              </p>
            </div>
          </div>
        </section>

        {/* See Other People Section (Fake sample pages + opt-in public users only) */}
        <section id="other-people" className="pt-16 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-pink-100/80 dark:bg-pink-950/50 text-pink-700 dark:text-pink-200 text-xs font-extrabold">
                <Users className="h-3.5 w-3.5" /> See Other People
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
                Explore{" "}
                <span className="font-script text-4xl sm:text-5xl text-pink-500">
                  themed
                </span>{" "}
                pages from other styles
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground font-medium">
                See Creator Vibe, GTA 6 Vice, Anime Sakura &amp; Doom Slayer dual-shade styles in action!
              </p>
            </div>
            <Link
              href={isAuthenticated ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/90 dark:bg-white/10 border border-purple-200 dark:border-purple-700/50 text-sm font-extrabold hover:scale-105 transition-all shrink-0 self-start sm:self-auto"
            >
              <span>Create Your Own ✨</span>
              <ArrowRight className="h-4 w-4 text-primary" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {otherPeopleCards.map((c) => {
              const t = PAGE_THEMES[c.pageTheme || "lavender"] || PAGE_THEMES.lavender;
              const href = c.isSample ? `/sample/${c.username}` : `/p/${c.username}`;

              return (
                <Link
                  key={c.username}
                  href={href}
                  className={`group relative overflow-hidden rounded-[1.85rem] border p-5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl flex flex-col justify-between gap-4 bg-cover bg-center ${t.pageBg}`}
                  style={{ backgroundImage: `url(${t.bgImage})` }}
                >
                  <div className={`absolute inset-0 ${t.overlayClass}`} />
                  <div className="relative z-10 rounded-2xl bg-black/25 backdrop-blur-md p-3.5 text-white border border-white/25 space-y-3">
                  <div className="flex items-start gap-3">
                    {c.profileImage ? (
                      <img
                        src={c.profileImage}
                        alt={c.name}
                        className="w-12 h-12 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
                      />
                    ) : (
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${t.swatch} flex items-center justify-center text-lg font-black text-white shadow-sm shrink-0 border border-white/60`}
                      >
                        {(c.name || c.username).charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className={`font-black text-base truncate ${t.key === "doom" || t.key === "gta6" ? "font-cyber" : ""}`}>
                          {c.name}
                        </h3>
                        <span className="text-sm">{t.emoji}</span>
                      </div>
                      <p className="text-xs font-bold truncate text-white/80">
                        @{c.username}
                      </p>
                      {c.tagline && (
                        <p className="text-xs text-white/90 font-medium mt-1 truncate">{c.tagline}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/20 text-[11px] font-extrabold">
                    <span className="px-2.5 py-1 rounded-full bg-white/20 text-white">
                      {t.label}
                    </span>
                    <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Open <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Features Bento Grid */}
        <section id="features" className="pt-16 pb-10">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-pink-100/80 dark:bg-pink-950/50 text-pink-700 dark:text-pink-300 text-xs font-extrabold">
              <Sparkles className="h-3.5 w-3.5" /> Thoughtful Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Everything you need, styled{" "}
              <span className="font-editorial italic text-purple-700 dark:text-purple-300">
                beautifully
              </span>
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="rounded-[1.85rem] bg-white/85 dark:bg-[#181229]/85 border border-pink-200/70 dark:border-pink-800/40 p-7 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-400 text-white flex items-center justify-center mb-5 shadow-md shadow-pink-500/20">
                <Copy className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-black mb-2">1-Tap Open &amp; Copy</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                Tap any link card to open the account, or tap Copy right beside it (or Copy All!) without hunting across apps.
              </p>
            </div>

            <div className="rounded-[1.85rem] bg-white/85 dark:bg-[#181229]/85 border border-violet-200/70 dark:border-violet-800/40 p-7 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-500 text-white flex items-center justify-center mb-5 shadow-md shadow-violet-500/20">
                <Wand2 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-black mb-2">Moving Links &amp; Custom Cards</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                Add unlimited social or custom links, drag and drop or tap ↑ ↓ to move them anytime, and toggle links on or off.
              </p>
            </div>

            <div className="rounded-[1.85rem] bg-white/85 dark:bg-[#181229]/85 border border-amber-200/80 dark:border-amber-800/40 p-7 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-400 text-white flex items-center justify-center mb-5 shadow-md shadow-amber-500/20">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-black mb-2">Public or Private Privacy</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                Pick Private when creating your page to keep it just for yourself, or Public so others can visit and copy your links.
              </p>
            </div>

            <div className="rounded-[1.85rem] bg-white/85 dark:bg-[#181229]/85 border border-red-200/70 dark:border-red-800/40 p-7 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500 to-rose-500 text-white flex items-center justify-center mb-5 shadow-md shadow-red-500/20">
                <Youtube className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-black mb-2">Followers &amp; Subscriber Badges</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                Showcase your YouTube subscribers, website monthly visitors, Instagram followers, or custom milestones right on your page.
              </p>
            </div>

            <div className="rounded-[1.85rem] bg-white/85 dark:bg-[#181229]/85 border border-emerald-200/70 dark:border-emerald-800/40 p-7 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center mb-5 shadow-md shadow-emerald-500/20">
                <BarChart3 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-black mb-2">Views, Clicks &amp; QR Card</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                Track page views and link clicks, plus generate a downloadable QR code card whenever you want to share quickly.
              </p>
            </div>

            <div className="rounded-[1.85rem] bg-white/85 dark:bg-[#181229]/85 border border-fuchsia-200/70 dark:border-fuchsia-800/40 p-7 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white flex items-center justify-center mb-5 shadow-md shadow-fuchsia-500/20">
                <Palette className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-black mb-2">10 Dual-Shade Themes</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                Creator Vibe, Anime Sakura, GTA 6 Vice, Doom Slayer, Cyber Neon, Matcha &amp; Honey, and more double-color palettes!
              </p>
            </div>
          </div>
        </section>

        {/* Bottom Cute CTA */}
        <section className="mt-10">
          <div className="rounded-[2.25rem] bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 p-8 sm:p-12 text-center text-white shadow-2xl shadow-purple-500/25 relative overflow-hidden">
            <div className="absolute top-4 left-8 opacity-30 animate-sparkle">
              <Sparkles className="h-8 w-8" />
            </div>
            <div className="absolute bottom-4 right-8 opacity-30 animate-float-slow">
              <Heart className="h-8 w-8 fill-current" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mb-3">
              Ready to make your{" "}
              <span className="font-editorial italic">prettiest</span> link hub?
            </h2>
            <p className="text-white/90 max-w-xl mx-auto mb-7 font-medium">
              Sign in with Google or create a username in seconds—keep it private for yourself or share one Linktree URL anywhere.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href={isAuthenticated ? "/dashboard" : "/register"}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-purple-700 font-black shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                <span>{isAuthenticated ? "Open My Studio" : "Get Started Free"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <QrCode className="hidden" />
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-purple-200/50 dark:border-purple-800/30 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
            <Logo height={28} />
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100/90 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold">
              Family-Safe · All Ages
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground transition">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition">
              Terms
            </Link>
            <Link href="/cookies" className="hover:text-foreground transition">
              Cookies
            </Link>
            <span>© {new Date().getFullYear()} Profilio 💜</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
