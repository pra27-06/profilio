import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Activity,
  ArrowRight,
  Copy,
  ExternalLink,
  Heart,
  LayoutDashboard,
  Lock,
  Moon,
  Palette,
  Sparkles,
  Sun,
  Users,
  Wand2,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { Logo } from "@/components/logo";
import { MagicDoriStory } from "@/components/magic-dori-story";
import { MagicalBackdrop } from "@/components/landing/MagicalBackdrop";
import { CinematicIntroOverlay } from "@/components/landing/CinematicIntroOverlay";
import { AlicePhone3D } from "@/components/landing/AlicePhone3D";
import { EnchantedVaultLocket } from "@/components/landing/EnchantedVaultLocket";
import { GrowthObservatory } from "@/components/landing/GrowthObservatory";
import { SparkleBurst } from "@/components/landing/SparkleBurst";
import { PAGE_THEMES, displayHandle } from "@/lib/platforms";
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
    linkGroup: "creator",
    enabled: true,
    position: 0,
  },
  {
    id: "alice-web",
    title: "Preset Store & Blog",
    url: "https://example.com/alice-portfolio",
    platform: "website",
    badgeText: "19K Visitors",
    linkGroup: "work",
    enabled: true,
    position: 1,
  },
  {
    id: "alice-ig",
    title: "Instagram",
    url: "https://instagram.com/alicemorgan_demo",
    platform: "instagram",
    badgeText: "24.5K",
    linkGroup: "social",
    enabled: true,
    position: 2,
  },
  {
    id: "alice-shop",
    title: "Spring Pop-Up Drops",
    url: "https://example.com/alice-shop-drop",
    platform: "portfolio",
    badgeText: "Limited",
    linkGroup: "shop",
    expiresAt: "2027-01-05T18:00:00",
    enabled: true,
    position: 3,
  },
  {
    id: "alice-li",
    title: "LinkedIn",
    url: "https://linkedin.com/in/alicemorgan-demo",
    platform: "linkedin",
    linkGroup: "work",
    enabled: true,
    position: 4,
  },
];

const RIBBON_ITEMS = [
  "One Link. Everything.",
  "10 Illustrated Themes",
  "Private Vault",
  "Temporary Event Links",
  "Smart Link Management",
  "Live Growth Analytics",
  "Privacy First",
  "Beautiful Personalization",
];

const THEME_FLOW_ORDER = Object.keys(PAGE_THEMES) as PageThemeKey[];

export default function Home() {
  const { isAuthenticated, username } = useAuth();
  const { theme, setTheme } = useTheme();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [scrolled, setScrolled] = useState(false);
  const [claimName, setClaimName] = useState("");
  const [demoTheme, setDemoTheme] = useState<PageThemeKey>("lavender");
  const [autoFlowThemes, setAutoFlowThemes] = useState(true);
  const [demoLinks, setDemoLinks] = useState<ProfileLinkItem[]>(ALICE_DEMO_LINKS);
  const [copiedDemoId, setCopiedDemoId] = useState<string | null>(null);
  const [sparkleKey, setSparkleKey] = useState(0);
  const [sparkleLabel, setSparkleLabel] = useState("Copied ✨");
  const [optInCreators, setOptInCreators] = useState<DiscoverCreator[]>([]);

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!autoFlowThemes) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const id = setInterval(() => {
      setDemoTheme((prev) => {
        const idx = THEME_FLOW_ORDER.indexOf(prev);
        return THEME_FLOW_ORDER[(idx + 1) % THEME_FLOW_ORDER.length];
      });
    }, 1500);
    return () => clearInterval(id);
  }, [autoFlowThemes]);

  const handleManualThemeSelect = (nextTheme: PageThemeKey) => {
    setDemoTheme(nextTheme);
  };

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

  const triggerSparkle = (label = "Copied ✨") => {
    setSparkleLabel(label);
    setSparkleKey((k) => k + 1);
  };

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

  const dragReorderDemo = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    setDemoLinks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const copyDemoLink = async (item: ProfileLinkItem) => {
    await navigator.clipboard.writeText(item.url);
    setCopiedDemoId(item.id);
    triggerSparkle(`Copied ${item.title} ✨`);
    toast({
      title: `${item.title} link copied! ✨`,
      description: displayHandle(item.url),
    });
    setTimeout(() => setCopiedDemoId((c) => (c === item.id ? null : c)), 1600);
  };

  const copyAllDemo = async () => {
    const text = demoLinks.map((l) => `${l.title}: ${l.url}`).join("\n");
    await navigator.clipboard.writeText(text);
    triggerSparkle("All Links Copied ✨");
    toast({
      title: "All demo links copied with magic! ✨",
      description: `${demoLinks.length} links ready to paste anywhere.`,
    });
  };

  const copySnippetDemo = async (label: string, text: string) => {
    await navigator.clipboard.writeText(text);
    triggerSparkle("Snippet Copied ✨");
    toast({
      title: `${label} copied! ✨`,
      description: "Ready to paste wherever you need.",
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
    <div className="min-h-screen relative overflow-x-clip text-foreground">
      {/* Skippable Movie Opening Entrance (plays once per browser session) */}
      <CinematicIntroOverlay />

      {/* Deep Multi-Layer 3D Fairytale Sky, Castle Horizon & Lazy WebGL Crystals/Sakura */}
      <MagicalBackdrop isDark={isDark} activeTheme={demoTheme} />

      {/* Copy Sparkle Burst Feedback */}
      <SparkleBurst triggerKey={sparkleKey} label={sparkleLabel} />

      {/* Floating Navigation Bar */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/92 dark:bg-[#111025]/92 backdrop-blur-xl border-b border-white/80 dark:border-[#E9C77B]/20 shadow-sm"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-6xl mx-auto px-3.5 sm:px-8 py-3 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-3">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity shrink-0">
            <Logo height={30} className="sm:!h-[36px]" />
          </Link>

          <nav className="flex items-center gap-1.5 sm:gap-2.5 shrink-0" aria-label="Primary">
            <a
              href="#magic-story"
              className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold text-[#65508D] dark:text-[#E9C77B] hover:bg-white/70 dark:hover:bg-white/10 transition-colors"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>Storybook</span>
            </a>
            <a
              href="#vault-locket"
              className="hidden lg:inline-flex px-3 py-1.5 rounded-full text-xs font-bold text-[#4f3f73] dark:text-[#DDD6FE] hover:text-foreground hover:bg-white/70 dark:hover:bg-white/10 transition-colors"
            >
              Vault
            </a>
            <a
              href="#growth-observatory"
              className="hidden lg:inline-flex px-3 py-1.5 rounded-full text-xs font-bold text-[#4f3f73] dark:text-[#DDD6FE] hover:text-foreground hover:bg-white/70 dark:hover:bg-white/10 transition-colors"
            >
              Growth
            </a>
            <a
              href="#other-people"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold text-[#65508D] dark:text-[#BBA8FF] bg-white/65 dark:bg-[#272044]/70 border border-white/70 dark:border-[#BBA8FF]/25 hover:scale-105 transition"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Explore</span>
            </a>

            {/* Daylight / Twilight Atmosphere Toggle */}
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              title={isDark ? "Switch to Daylight Fairytale" : "Switch to Celestial Twilight"}
              aria-label={isDark ? "Switch to Daylight Fairytale" : "Switch to Celestial Twilight"}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/75 dark:bg-[#272044]/85 border border-white/80 dark:border-[#E9C77B]/30 text-xs font-extrabold text-[#65508D] dark:text-[#E9C77B] hover:scale-105 transition cursor-pointer"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span className="hidden xl:inline">{isDark ? "Daylight" : "Twilight"}</span>
            </button>

            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold bg-gradient-to-r from-[#65508D] via-[#BBA8FF] to-[#E9C77B] text-white shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>@{username}</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-extrabold text-[#231942] dark:text-[#F6F0FF] hover:bg-white/75 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-extrabold bg-gradient-to-r from-[#65508D] via-[#BBA8FF] to-[#E9C77B] text-white shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all whitespace-nowrap shrink-0"
                >
                  <span>Create Free</span>
                  <Sparkles className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Main Continuous Story Experience */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pt-2 sm:pt-4 pb-20">
        {/* SECTION 1: Clean Airy Hero on a Pretty Cloud + Alice 3D Interactive Smartphone */}
        <section className="relative py-1 sm:py-3">
          <div className="relative z-20 grid lg:grid-cols-12 gap-8 lg:gap-8 items-start">
            {/* Left Hero Copy + Rich 2x2 Interactive Bento Cards */}
            <div className="lg:col-span-6 min-w-0 lg:pt-5 animate-soft-pop text-center lg:text-left space-y-4 relative">
              {/* Subtle soft mist glow behind Hero typography so text stays crisp against vivid theme illustrations */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[3rem] bg-white/45 dark:bg-[#111025]/45 blur-2xl -z-10"
              />

              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 dark:bg-[#272044]/90 backdrop-blur-xl border border-[#E9C77B]/55 shadow-xs text-xs font-extrabold text-[#65508D] dark:text-[#E9C77B]">
                <Sparkles className="h-3.5 w-3.5 text-[#E9C77B]" />
                <span>Your Smart Link Hub &amp; Private Vault</span>
              </div>

              <h1 className="text-4xl sm:text-5xl xl:text-[3.4rem] font-black tracking-tight leading-[1.06] font-editorial italic text-[#231942] dark:text-[#F6F0FF] drop-shadow-[0_1px_1px_rgba(255,255,255,0.65)] dark:drop-shadow-none">
                Your Little{" "}
                <span className="font-script not-italic text-5xl sm:text-6xl bg-gradient-to-r from-[#5a3d8c] via-[#b83280] to-[#b87d14] dark:from-[#BBA8FF] dark:via-[#F5BFD4] dark:to-[#E9C77B] bg-clip-text text-transparent">
                  World.
                </span>{" "}
                <span className="block sm:inline">One Magical Link.</span>
              </h1>

              <p className="font-cute text-base sm:text-lg text-[#2e2347] dark:text-[#F0E9FF] leading-relaxed max-w-xl mx-auto lg:mx-0 font-bold">
                All your favorite links, memories, and personal essentials — beautifully organized in one enchanted place.
              </p>

              {/* Primary & Secondary CTAs + Claim Username */}
              {!isAuthenticated ? (
                <div className="space-y-2.5">
                  <form
                    onSubmit={handleClaim}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-lg mx-auto lg:mx-0 bg-white/95 dark:bg-[#272044]/90 backdrop-blur-xl p-1.5 rounded-3xl sm:rounded-full border border-white/95 dark:border-[#E9C77B]/40 shadow-lg"
                  >
                    <div className="flex items-center flex-1 min-w-0 pl-3.5 pr-1 py-1.5">
                      <span className="text-xs sm:text-sm font-bold text-muted-foreground select-none shrink-0">
                        profilio/p/
                      </span>
                      <input
                        type="text"
                        value={claimName}
                        onChange={(e) => setClaimName(e.target.value)}
                        placeholder="alice"
                        aria-label="Choose your username"
                        className="w-full min-w-[68px] bg-transparent text-xs sm:text-sm font-extrabold text-foreground placeholder:text-muted-foreground/60 focus:outline-none ml-0.5"
                      />
                    </div>
                    <button
                      type="submit"
                      className="relative overflow-hidden inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#65508D] via-[#BBA8FF] to-[#E9C77B] text-white text-xs font-extrabold shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all cursor-pointer shrink-0"
                    >
                      <span>Create My Space</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </form>

                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                    <a
                      href="#magic-story"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 dark:bg-[#272044]/85 backdrop-blur-md border border-white/90 dark:border-[#BBA8FF]/35 text-xs font-extrabold text-[#65508D] dark:text-[#F6F0FF] hover:scale-105 transition shadow-xs"
                    >
                      <Wand2 className="h-3.5 w-3.5 text-[#E9C77B]" />
                      <span>Explore the Magic</span>
                    </a>
                    <Link
                      href="/sample/alice_morgan"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 dark:bg-[#272044]/85 backdrop-blur-md border border-white/90 dark:border-[#E9C77B]/35 text-xs font-extrabold text-[#65508D] dark:text-[#E9C77B] hover:scale-105 transition shadow-xs"
                    >
                      <span>Explore Sample Profile</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#65508D] via-[#BBA8FF] to-[#E9C77B] text-white font-extrabold shadow-lg hover:scale-105 transition-all"
                  >
                    <span>Open My Studio</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#magic-story"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/85 dark:bg-[#272044]/85 border border-white/90 dark:border-[#BBA8FF]/35 font-extrabold hover:scale-105 transition-all"
                  >
                    <Wand2 className="h-4 w-4 text-[#E9C77B]" />
                    <span>Explore the Magic</span>
                  </a>
                </div>
              )}

              {/* Rich 2x2 Interactive Bento Cards Filling the Left Hero Space */}
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 pt-2 text-left">
                {/* 1. Live Flowing Theme Indicator Card */}
                <a
                  href="#magic-story"
                  className="group min-w-0 relative overflow-hidden rounded-2xl border border-white/85 dark:border-[#E9C77B]/35 bg-white/82 dark:bg-[#191432]/82 backdrop-blur-xl p-3.5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#65508D] dark:text-[#E9C77B]">
                      <Palette className="h-3 w-3" />
                      Live Theme Flow
                    </span>
                    <span
                      className={`w-5 h-5 rounded-full bg-gradient-to-br ${PAGE_THEMES[demoTheme].swatch} flex items-center justify-center text-[11px] shadow-xs`}
                    >
                      {PAGE_THEMES[demoTheme].emoji}
                    </span>
                  </div>
                  <p className="text-xs font-black text-[#231942] dark:text-[#F6F0FF] truncate">
                    {PAGE_THEMES[demoTheme].label}
                  </p>
                  <p className="text-[11px] text-muted-foreground font-semibold truncate">
                    {PAGE_THEMES[demoTheme].vibe}
                  </p>
                </a>

                {/* 2. 1-Tap Copy & Open Card */}
                <button
                  type="button"
                  onClick={copyAllDemo}
                  className="group min-w-0 text-left rounded-2xl border border-white/85 dark:border-[#BBA8FF]/30 bg-white/82 dark:bg-[#191432]/82 backdrop-blur-xl p-3.5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-pink-600 dark:text-[#F5BFD4]">
                      <Copy className="h-3 w-3" />
                      Instant Copy
                    </span>
                    <span className="px-1.5 py-0.5 rounded-full bg-pink-100 dark:bg-pink-950/60 text-[9px] font-black text-pink-700 dark:text-pink-200">
                      Try Tap
                    </span>
                  </div>
                  <p className="text-xs font-black text-[#231942] dark:text-[#F6F0FF]">
                    Zero App-Hopping
                  </p>
                  <p className="text-[11px] text-muted-foreground font-semibold truncate">
                    Open, reorder ↑↓ &amp; Copy All
                  </p>
                </button>

                {/* 3. Private Vault & Documents */}
                <a
                  href="#vault-locket"
                  className="group min-w-0 rounded-2xl border border-white/85 dark:border-[#E9C77B]/30 bg-white/82 dark:bg-[#191432]/82 backdrop-blur-xl p-3.5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-[#E9C77B]">
                      <Lock className="h-3 w-3" />
                      Personal Vault
                    </span>
                    <span className="text-[10px] font-black text-muted-foreground">Private</span>
                  </div>
                  <p className="text-xs font-black text-[#231942] dark:text-[#F6F0FF]">
                    IDs, Signature &amp; PAN
                  </p>
                  <p className="text-[11px] text-muted-foreground font-semibold truncate">
                    Owner-only + expiring ?key=
                  </p>
                </a>

                {/* 4. Live Growth Sync */}
                <a
                  href="#growth-observatory"
                  className="group min-w-0 rounded-2xl border border-white/85 dark:border-[#A9D8F5]/30 bg-white/82 dark:bg-[#191432]/82 backdrop-blur-xl p-3.5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
                      <Activity className="h-3 w-3" />
                      Live Growth
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <p className="text-xs font-black text-[#231942] dark:text-[#F6F0FF]">
                    Auto Follower Sync
                  </p>
                  <p className="text-[11px] text-muted-foreground font-semibold truncate">
                    YouTube, GitHub, Reddit &amp; IG
                  </p>
                </a>
              </div>
            </div>

            {/* Right Interactive 3D Floating Smartphone (Alice Morgan Sample Demo) */}
            <div className="lg:col-span-6 min-w-0">
              <AlicePhone3D
                demoTheme={demoTheme}
                onSelectTheme={handleManualThemeSelect}
                demoLinks={demoLinks}
                onMoveLink={moveDemoLink}
                onDragReorder={dragReorderDemo}
                onCopyLink={copyDemoLink}
                onCopyAll={copyAllDemo}
                copiedDemoId={copiedDemoId}
                autoFlow={autoFlowThemes}
                onToggleAutoFlow={() => setAutoFlowThemes((v) => !v)}
              />
            </div>
          </div>
        </section>

        {/* MOVING ENCHANTED GOLDEN ADVANTAGE RIBBON */}
        <section
          className="mt-12 overflow-hidden rounded-full border border-[#E9C77B]/55 bg-white/70 dark:bg-[#272044]/75 backdrop-blur-xl py-3 shadow-[0_8px_30px_rgba(233,199,123,0.18)]"
          aria-label="Profilio Advantages"
        >
          <div className="animate-marquee flex items-center gap-4 px-4">
            {[...RIBBON_ITEMS, ...RIBBON_ITEMS].map((text, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FFFDFB] via-[#FFE5F0]/80 to-[#DCCBFF]/70 dark:from-[#39315F]/80 dark:to-[#272044]/90 border border-[#E9C77B]/45 text-xs font-extrabold text-[#231942] dark:text-[#F6F0FF] shrink-0"
              >
                <Sparkles className="h-3 w-3 text-[#E9C77B]" />
                <span>{text}</span>
              </span>
            ))}
          </div>
        </section>

        {/* SECTION 2 & 3: Enchanted Waving Dori Character + Unfolding 3D Storybook & Ten Kingdoms */}
        <MagicDoriStory
          activeTheme={demoTheme}
          onSelectTheme={handleManualThemeSelect}
          isAuthenticated={isAuthenticated}
          onCopyAllDemo={copyAllDemo}
        />

        {/* SECTION 4: Enchanted Private Vault Locket & Expiring Friend Key */}
        <EnchantedVaultLocket
          isAuthenticated={isAuthenticated}
          onCopySnippetDemo={copySnippetDemo}
        />

        {/* SECTION 5: Celestial Live Growth Booth Observatory */}
        <GrowthObservatory isAuthenticated={isAuthenticated} />

        {/* SECTION 6: See Other People — The Enchanted Gallery */}
        <section id="other-people" className="pt-20 pb-8 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-white/80 dark:bg-[#272044]/85 border border-[#BBA8FF]/45 text-[#65508D] dark:text-[#DBA7D5] text-xs font-extrabold">
                <Users className="h-3.5 w-3.5" /> The Enchanted Gallery · See Other People
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight font-editorial italic text-[#231942] dark:text-[#F6F0FF]">
                Explore{" "}
                <span className="font-script not-italic text-4xl sm:text-5xl text-[#65508D] dark:text-[#E9C77B]">
                  crystal-framed
                </span>{" "}
                sample &amp; opt-in pages
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground font-cute font-semibold">
                Only illustrative sample profiles and public opt-in creators appear here—private accounts stay completely hidden.
              </p>
            </div>
            <Link
              href={isAuthenticated ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/85 dark:bg-[#272044]/85 border border-[#E9C77B]/45 text-sm font-extrabold hover:scale-105 transition-all shrink-0 self-start sm:self-auto"
            >
              <span>Create Your Own ✨</span>
              <ArrowRight className="h-4 w-4 text-[#65508D] dark:text-[#E9C77B]" />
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
                  className={`group relative overflow-hidden rounded-[2rem] border-2 border-white/85 dark:border-[#E9C77B]/30 p-4 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_45px_rgba(101,80,141,0.25)] flex flex-col justify-between gap-4 bg-cover bg-center ${t.pageBg}`}
                  style={{ backgroundImage: `url(${t.bgImage})` }}
                >
                  <div className={`absolute inset-0 ${t.overlayClass}`} />
                  <div className="relative z-10 rounded-2xl bg-black/30 backdrop-blur-md p-3.5 text-white border border-white/25 space-y-3">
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
                          <h3
                            className={`font-black text-base truncate ${
                              t.key === "doom" || t.key === "gta6" ? "font-cyber" : ""
                            }`}
                          >
                            {c.name}
                          </h3>
                          <span className="text-sm">{t.emoji}</span>
                        </div>
                        <p className="text-xs font-bold truncate text-white/80">@{c.username}</p>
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

        {/* SECTION 7: Final Enchanted Portal CTA */}
        <section className="mt-14">
          <div className="rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-r from-[#65508D] via-[#39315F] to-[#272044] p-6 sm:p-14 text-center text-white border-2 border-[#E9C77B]/45 shadow-[0_28px_70px_rgba(39,32,68,0.4)] relative overflow-hidden">
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[26rem] h-[26rem] rounded-full bg-[#E9C77B]/15 blur-3xl" />
            <div className="absolute top-6 left-8 opacity-60 animate-sparkle">
              <Sparkles className="h-8 w-8 text-[#E9C77B]" />
            </div>
            <div className="absolute bottom-6 right-8 opacity-60 animate-fairy-bob">
              <Heart className="h-8 w-8 text-[#F5BFD4] fill-current" />
            </div>

            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-[#E9C77B]/40 text-[#E9C77B] text-xs font-extrabold">
                <Sparkles className="h-3.5 w-3.5" /> Your Enchanted Portal Awaits
              </span>
              <h2 className="text-3xl sm:text-5xl font-black font-editorial italic leading-tight">
                Every Little Thing You Are, In One Magical Place.
              </h2>
              <p className="font-cute text-white/85 max-w-xl mx-auto text-sm sm:text-base font-semibold">
                Your links, your identity, your memories. Create a space that feels like you—public to the world or private for your inner circle.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href={isAuthenticated ? "/dashboard" : "/register"}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#E9C77B] via-[#FFE5F0] to-[#DCCBFF] text-[#231942] font-black shadow-lg hover:scale-105 active:scale-95 transition-all"
                >
                  <span>{isAuthenticated ? "Open My Studio" : "Create My Profilio"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/sample/alice_morgan"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 border border-white/30 text-white font-extrabold hover:bg-white/20 transition-all"
                >
                  <span>Explore Sample Profile</span>
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/60 dark:border-[#E9C77B]/20 bg-white/55 dark:bg-[#111025]/70 backdrop-blur-md py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo height={28} />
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
