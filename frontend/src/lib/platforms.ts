import type { PageThemeKey, PlatformKey } from "./types";

export interface PlatformMeta {
  key: PlatformKey;
  label: string;
  placeholder: string;
  badgeBg: string;
  cardClass: string;
}

export const PLATFORMS: Record<PlatformKey, PlatformMeta> = {
  instagram: {
    key: "instagram",
    label: "Instagram",
    placeholder: "https://instagram.com/username or @username",
    badgeBg: "bg-gradient-to-br from-[#f09433] via-[#e6683c] to-[#bc1888]",
    cardClass:
      "bg-gradient-to-r from-orange-50/95 via-pink-50/95 to-purple-50/95 border-pink-200/80 hover:border-pink-300 dark:from-pink-950/40 dark:via-rose-950/30 dark:to-purple-950/40 dark:border-pink-800/60",
  },
  linkedin: {
    key: "linkedin",
    label: "LinkedIn",
    placeholder: "https://linkedin.com/in/username",
    badgeBg: "bg-[#0A66C2]",
    cardClass:
      "bg-sky-50/90 border-sky-200/80 hover:border-sky-300 dark:bg-sky-950/40 dark:border-sky-800/60",
  },
  github: {
    key: "github",
    label: "GitHub",
    placeholder: "https://github.com/username",
    badgeBg: "bg-[#24292e]",
    cardClass:
      "bg-slate-50/95 border-slate-200/90 hover:border-slate-300 dark:bg-slate-900/70 dark:border-slate-700/70",
  },
  youtube: {
    key: "youtube",
    label: "YouTube",
    placeholder: "https://youtube.com/@channel",
    badgeBg: "bg-[#FF0000]",
    cardClass:
      "bg-rose-50/90 border-rose-200/80 hover:border-rose-300 dark:bg-rose-950/40 dark:border-rose-800/60",
  },
  reddit: {
    key: "reddit",
    label: "Reddit",
    placeholder: "https://reddit.com/user/username",
    badgeBg: "bg-[#FF4500]",
    cardClass:
      "bg-orange-50/90 border-orange-200/80 hover:border-orange-300 dark:bg-orange-950/40 dark:border-orange-800/60",
  },
  twitter: {
    key: "twitter",
    label: "X / Twitter",
    placeholder: "https://x.com/username",
    badgeBg: "bg-zinc-900",
    cardClass:
      "bg-zinc-50/90 border-zinc-200/90 hover:border-zinc-300 dark:bg-zinc-900/70 dark:border-zinc-700/70",
  },
  website: {
    key: "website",
    label: "Personal Website",
    placeholder: "https://yourname.com",
    badgeBg: "bg-gradient-to-br from-violet-500 to-purple-600",
    cardClass:
      "bg-violet-50/90 border-violet-200/80 hover:border-violet-300 dark:bg-violet-950/40 dark:border-violet-800/60",
  },
  portfolio: {
    key: "portfolio",
    label: "Portfolio / Work",
    placeholder: "https://dribbble.com/yourname",
    badgeBg: "bg-gradient-to-br from-fuchsia-500 to-pink-500",
    cardClass:
      "bg-fuchsia-50/90 border-fuchsia-200/80 hover:border-fuchsia-300 dark:bg-fuchsia-950/40 dark:border-fuchsia-800/60",
  },
  email: {
    key: "email",
    label: "Email",
    placeholder: "you@example.com",
    badgeBg: "bg-gradient-to-br from-emerald-500 to-teal-500",
    cardClass:
      "bg-emerald-50/90 border-emerald-200/80 hover:border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-800/60",
  },
  custom: {
    key: "custom",
    label: "Custom Link",
    placeholder: "https://anything-you-want.com",
    badgeBg: "bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500",
    cardClass:
      "bg-white/90 border-purple-200/80 hover:border-purple-300 dark:bg-purple-950/30 dark:border-purple-800/60",
  },
};

export interface PageThemeConfig {
  key: PageThemeKey;
  label: string;
  vibe: string;
  emoji: string;
  swatch: string;
  bgImage: string;
  overlayClass: string;
  pageBg: string;
  cardShell: string;
  pillBg: string;
}

export const PAGE_THEMES: Record<PageThemeKey, PageThemeConfig> = {
  lavender: {
    key: "lavender",
    label: "Lavender & Pink",
    vibe: "Lavender Meadow",
    emoji: "🪻",
    swatch: "from-violet-500 to-pink-400",
    bgImage: "/themes/lavender.jpg",
    overlayClass: "bg-gradient-to-b from-purple-950/20 via-purple-900/10 to-pink-950/30",
    pageBg:
      "bg-[radial-gradient(circle_at_15%_15%,#e9d5ff_0%,transparent_48%),radial-gradient(circle_at_85%_85%,#fbcfe8_0%,transparent_48%),linear-gradient(135deg,#faf5ff_0%,#fdf2f8_100%)] text-slate-900 dark:text-white",
    cardShell: "bg-white/84 dark:bg-[#1a132c]/82 border-white/75 dark:border-purple-400/35",
    pillBg: "bg-white/85 text-purple-900 dark:bg-purple-900/70 dark:text-purple-100",
  },
  creator: {
    key: "creator",
    label: "Creator Vibe",
    vibe: "Dreamy Sunset",
    emoji: "🎬",
    swatch: "from-orange-400 to-fuchsia-600",
    bgImage: "/themes/creator.jpg",
    overlayClass: "bg-gradient-to-b from-fuchsia-950/15 via-transparent to-orange-950/25",
    pageBg:
      "bg-[radial-gradient(circle_at_15%_15%,#fed7aa_0%,transparent_48%),radial-gradient(circle_at_85%_80%,#f5d0fe_0%,transparent_50%),linear-gradient(135deg,#fff7ed_0%,#fdf4ff_100%)] text-slate-900 dark:text-white",
    cardShell: "bg-white/86 dark:bg-[#221423]/82 border-white/80 dark:border-fuchsia-400/40",
    pillBg: "bg-white/85 text-fuchsia-900 dark:bg-fuchsia-950/75 dark:text-pink-100",
  },
  anime: {
    key: "anime",
    label: "Anime Sakura",
    vibe: "Sakura Twilight",
    emoji: "🌸",
    swatch: "from-pink-400 to-indigo-500",
    bgImage: "/themes/anime.jpg",
    overlayClass: "bg-gradient-to-b from-indigo-950/20 via-transparent to-pink-950/35",
    pageBg:
      "bg-[radial-gradient(circle_at_20%_15%,#fbcfe8_0%,transparent_48%),radial-gradient(circle_at_85%_85%,#c7d2fe_0%,transparent_50%),linear-gradient(135deg,#fff1f7_0%,#eef2ff_100%)] text-slate-900 dark:text-white",
    cardShell: "bg-white/86 dark:bg-[#191430]/84 border-pink-200/80 dark:border-indigo-400/40",
    pillBg: "bg-white/88 text-indigo-900 dark:bg-indigo-950/75 dark:text-pink-100",
  },
  gta6: {
    key: "gta6",
    label: "GTA 6 Vice",
    vibe: "Vice City Palms",
    emoji: "🌴",
    swatch: "from-pink-500 to-cyan-400",
    bgImage: "/themes/gta6.jpg",
    overlayClass: "bg-gradient-to-b from-[#1a0826]/35 via-[#130824]/25 to-[#081a2b]/55",
    pageBg:
      "bg-[radial-gradient(circle_at_15%_15%,rgba(236,72,153,0.45)_0%,transparent_48%),radial-gradient(circle_at_85%_85%,rgba(6,182,212,0.4)_0%,transparent_50%),linear-gradient(135deg,#1a0b2e_0%,#0b1e33_100%)] text-white",
    cardShell: "bg-[#140c29]/78 border-pink-400/45 text-white shadow-cyan-500/20",
    pillBg: "bg-[#1b1038]/80 text-cyan-100 border border-pink-400/40",
  },
  doom: {
    key: "doom",
    label: "Doom Slayer",
    vibe: "Hellfire Fortress",
    emoji: "🔥",
    swatch: "from-red-600 to-orange-500",
    bgImage: "/themes/doom.jpg",
    overlayClass: "bg-gradient-to-b from-black/45 via-red-950/25 to-black/65",
    pageBg:
      "bg-[radial-gradient(circle_at_20%_15%,rgba(220,38,38,0.48)_0%,transparent_48%),radial-gradient(circle_at_85%_85%,rgba(234,88,12,0.4)_0%,transparent_50%),linear-gradient(135deg,#160707_0%,#1c0d06_100%)] text-white",
    cardShell: "bg-[#180909]/82 border-red-500/45 text-white shadow-red-600/25",
    pillBg: "bg-[#260b0b]/85 text-orange-100 border border-red-500/45",
  },
  blush: {
    key: "blush",
    label: "Cotton Candy",
    vibe: "Rose Cloud Sky",
    emoji: "🍓",
    swatch: "from-rose-400 to-amber-300",
    bgImage: "/themes/blush.jpg",
    overlayClass: "bg-gradient-to-b from-rose-950/10 via-transparent to-amber-950/20",
    pageBg:
      "bg-[radial-gradient(circle_at_20%_15%,#fecdd3_0%,transparent_48%),radial-gradient(circle_at_85%_85%,#fde68a_0%,transparent_48%),linear-gradient(135deg,#fff1f2_0%,#fffbeb_100%)] text-slate-900 dark:text-white",
    cardShell: "bg-white/86 dark:bg-[#24131d]/84 border-rose-200/80 dark:border-rose-500/40",
    pillBg: "bg-white/88 text-rose-900 dark:bg-rose-950/75 dark:text-rose-100",
  },
  sky: {
    key: "sky",
    label: "Ocean Breeze",
    vibe: "Ghibli Clouds",
    emoji: "☁️",
    swatch: "from-cyan-400 to-blue-500",
    bgImage: "/themes/sky.jpg",
    overlayClass: "bg-gradient-to-b from-sky-950/10 via-transparent to-blue-950/25",
    pageBg:
      "bg-[radial-gradient(circle_at_15%_15%,#bae6fd_0%,transparent_48%),radial-gradient(circle_at_85%_85%,#bfdbfe_0%,transparent_50%),linear-gradient(135deg,#ecfeff_0%,#eff6ff_100%)] text-slate-900 dark:text-white",
    cardShell: "bg-white/86 dark:bg-[#0f1d2e]/84 border-sky-200/80 dark:border-sky-400/40",
    pillBg: "bg-white/88 text-sky-900 dark:bg-sky-950/75 dark:text-sky-100",
  },
  matcha: {
    key: "matcha",
    label: "Matcha & Honey",
    vibe: "Bamboo Garden",
    emoji: "🍵",
    swatch: "from-emerald-400 to-lime-400",
    bgImage: "/themes/matcha.jpg",
    overlayClass: "bg-gradient-to-b from-emerald-950/10 via-transparent to-lime-950/20",
    pageBg:
      "bg-[radial-gradient(circle_at_15%_15%,#bbf7d0_0%,transparent_48%),radial-gradient(circle_at_85%_85%,#ecfccb_0%,transparent_50%),linear-gradient(135deg,#f0fdf4_0%,#fefce8_100%)] text-slate-900 dark:text-white",
    cardShell: "bg-white/86 dark:bg-[#102119]/84 border-emerald-200/80 dark:border-emerald-500/40",
    pillBg: "bg-white/88 text-emerald-900 dark:bg-emerald-950/75 dark:text-emerald-100",
  },
  cyberpunk: {
    key: "cyberpunk",
    label: "Cyber Neon",
    vibe: "Lime × Violet City",
    emoji: "⚡",
    swatch: "from-lime-400 to-purple-600",
    bgImage: "/themes/cyberpunk.jpg",
    overlayClass: "bg-gradient-to-b from-black/35 via-[#130d24]/25 to-black/55",
    pageBg:
      "bg-[radial-gradient(circle_at_15%_15%,rgba(163,230,53,0.32)_0%,transparent_48%),radial-gradient(circle_at_85%_85%,rgba(147,51,234,0.42)_0%,transparent_50%),linear-gradient(135deg,#0f1708_0%,#1a0b29_100%)] text-white",
    cardShell: "bg-[#151324]/82 border-lime-400/40 text-white",
    pillBg: "bg-[#18142e]/85 text-lime-200 border border-lime-400/35",
  },
  midnight: {
    key: "midnight",
    label: "Midnight Velvet",
    vibe: "Moonlit Aurora",
    emoji: "🌙",
    swatch: "from-indigo-600 to-fuchsia-600",
    bgImage: "/themes/midnight.jpg",
    overlayClass: "bg-gradient-to-b from-[#08051a]/30 via-transparent to-[#140724]/55",
    pageBg:
      "bg-[radial-gradient(circle_at_20%_15%,rgba(99,102,241,0.4)_0%,transparent_48%),radial-gradient(circle_at_85%_85%,rgba(192,38,211,0.32)_0%,transparent_50%),linear-gradient(135deg,#0d0a24_0%,#1c0c29_100%)] text-white",
    cardShell: "bg-[#161030]/80 border-indigo-400/35 text-white",
    pillBg: "bg-[#1c1440]/85 text-purple-100 border border-purple-400/35",
  },
};

export function formatOpenUrl(platform: PlatformKey, rawUrl: string): string {
  let val = (rawUrl || "").trim();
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

  // Handle pasted URLs missing https:// (e.g. www.linkedin.com/in/..., instagram.com/...)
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

export function displayHandle(url: string): string {
  return url
    .replace(/^https?:\/\/(www\.)?/i, "")
    .replace(/^mailto:/i, "")
    .replace(/\/$/, "");
}
