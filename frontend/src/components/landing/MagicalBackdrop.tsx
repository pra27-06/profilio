import { Suspense, lazy, useEffect, useState } from "react";
import { PAGE_THEMES } from "@/lib/platforms";
import type { PageThemeKey } from "@/lib/types";

const FairytaleCanvas3D = lazy(() => import("./FairytaleCanvas3D"));

interface MagicalBackdropProps {
  isDark: boolean;
  activeTheme: PageThemeKey;
}

const THEME_WASH: Record<PageThemeKey, string> = {
  lavender: "from-[#DCCBFF]/55 via-[#FFE5F0]/45 to-[#D8EDFF]/50",
  creator: "from-[#FDBA74]/40 via-[#F5BFD4]/45 to-[#C084FC]/45",
  anime: "from-[#FBCFE8]/55 via-[#E9D5FF]/45 to-[#A5B4FC]/45",
  gta6: "from-pink-500/35 via-purple-600/30 to-cyan-400/35",
  doom: "from-rose-500/32 via-amber-500/25 to-purple-900/35",
  blush: "from-[#FECDD3]/55 via-[#FFE5F0]/45 to-[#FDE68A]/40",
  sky: "from-[#BAE6FD]/55 via-[#D8EDFF]/45 to-[#A7F3D0]/40",
  matcha: "from-[#BBF7D0]/55 via-[#D6F3E5]/45 to-[#FDE68A]/35",
  cyberpunk: "from-lime-400/28 via-violet-500/32 to-fuchsia-500/30",
  midnight: "from-indigo-500/38 via-purple-600/34 to-pink-500/30",
};

export function MagicalBackdrop({ isDark, activeTheme }: MagicalBackdropProps) {
  const [enable3D, setEnable3D] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktopLike = window.innerWidth >= 768;
    if (!reduced && isDesktopLike) {
      setEnable3D(true);
    }
  }, []);

  const themeKeys = Object.keys(PAGE_THEMES) as PageThemeKey[];

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Base Daylight / Twilight Canvas */}
      <div
        className={`absolute inset-0 transition-colors duration-1000 ${
          isDark ? "bg-[#111025]" : "bg-[#FFFDFB]"
        }`}
      />

      {/* Smooth Crossfading Illustrated Theme Layers Flowing Behind the Entire Page */}
      {themeKeys.map((key) => {
        const t = PAGE_THEMES[key];
        const active = key === activeTheme;
        return (
          <div
            key={key}
            style={{ backgroundImage: `url(${t.bgImage})` }}
            className={`absolute -inset-8 bg-cover bg-center blur-md transition-all duration-[1400ms] ease-in-out ${
              active
                ? isDark
                  ? "opacity-45 scale-105"
                  : "opacity-38 scale-105"
                : "opacity-0 scale-100"
            }`}
          />
        );
      })}

      {/* Readability Veil Keeping Foreground Copy Razor-Sharp */}
      <div
        className={`absolute inset-0 transition-colors duration-1000 ${
          isDark
            ? "bg-gradient-to-b from-[#111025]/70 via-[#1c1638]/64 to-[#272044]/76"
            : "bg-gradient-to-b from-[#FFFDFB]/72 via-[#FFFDFB]/58 to-[#FFFDFB]/72"
        }`}
      />

      {/* Flowing Theme Color Wash */}
      <div
        className={`absolute inset-0 bg-gradient-to-br transition-all duration-[1200ms] ${
          THEME_WASH[activeTheme] || THEME_WASH.lavender
        }`}
      />

      {/* Soft Ambient Flowing Aurora Orbs */}
      <div
        className={`absolute -top-32 -left-24 w-[32rem] h-[32rem] rounded-full blur-3xl animate-aurora transition-colors duration-1000 ${
          isDark ? "bg-[#39315F]/45" : "bg-[#DCCBFF]/45"
        }`}
      />
      <div
        className={`absolute top-1/3 -right-28 w-[28rem] h-[28rem] rounded-full blur-3xl animate-aurora transition-colors duration-1000 ${
          isDark ? "bg-[#DBA7D5]/18" : "bg-[#F5BFD4]/40"
        }`}
        style={{ animationDelay: "3.5s" }}
      />
      <div
        className={`absolute -bottom-32 left-1/3 w-[30rem] h-[26rem] rounded-full blur-3xl animate-aurora transition-colors duration-1000 ${
          isDark ? "bg-[#A9D8F5]/14" : "bg-[#D8EDFF]/45"
        }`}
        style={{ animationDelay: "6.8s" }}
      />

      {/* Lazy-loaded 3D Stardust Shifting With the Active Theme */}
      {enable3D && (
        <Suspense fallback={null}>
          <FairytaleCanvas3D isDark={isDark} activeTheme={activeTheme} />
        </Suspense>
      )}
    </div>
  );
}
