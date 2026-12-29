import { Suspense, lazy, useEffect, useState } from "react";
import { PAGE_THEMES } from "@/lib/platforms";
import type { PageThemeKey } from "@/lib/types";

const FairytaleCanvas3D = lazy(() => import("./FairytaleCanvas3D"));

interface MagicalBackdropProps {
  isDark: boolean;
  activeTheme: PageThemeKey;
}

const THEME_WASH: Record<PageThemeKey, string> = {
  lavender: "from-[#DCCBFF]/45 via-[#FFE5F0]/30 to-[#D8EDFF]/40",
  creator: "from-[#FDBA74]/35 via-[#F5BFD4]/35 to-[#C084FC]/35",
  anime: "from-[#FBCFE8]/45 via-[#E9D5FF]/35 to-[#A5B4FC]/35",
  gta6: "from-pink-500/28 via-purple-600/22 to-cyan-400/28",
  doom: "from-rose-500/25 via-amber-500/20 to-purple-900/25",
  blush: "from-[#FECDD3]/45 via-[#FFE5F0]/35 to-[#FDE68A]/30",
  sky: "from-[#BAE6FD]/45 via-[#D8EDFF]/35 to-[#A7F3D0]/30",
  matcha: "from-[#BBF7D0]/45 via-[#D6F3E5]/35 to-[#FDE68A]/25",
  cyberpunk: "from-lime-400/22 via-violet-500/25 to-fuchsia-500/22",
  midnight: "from-indigo-500/30 via-purple-600/26 to-pink-500/22",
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
        className={`absolute inset-0 transition-colors duration-700 ${
          isDark ? "bg-[#111025]" : "bg-[#FFFDFB]"
        }`}
      />

      {/* Vivid Flowing Illustrated Theme Backdrop (synced 1:1 with live preview) */}
      {themeKeys.map((key) => {
        const t = PAGE_THEMES[key];
        const active = key === activeTheme;
        return (
          <div
            key={key}
            style={{ backgroundImage: `url(${t.bgImage})` }}
            className={`absolute -inset-4 bg-cover bg-center blur-[2px] transition-all duration-700 ease-in-out ${
              active
                ? isDark
                  ? "opacity-65 scale-[1.03]"
                  : "opacity-58 scale-[1.03]"
                : "opacity-0 scale-100"
            }`}
          />
        );
      })}

      {/* Balanced Soft Veil for Clean Typography Readability */}
      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          isDark
            ? "bg-gradient-to-b from-[#111025]/48 via-[#1c1638]/34 to-[#272044]/52"
            : "bg-gradient-to-b from-[#FFFDFB]/52 via-[#FFFDFB]/32 to-[#FFFDFB]/48"
        }`}
      />

      {/* Theme Dual-Shade Color Wash */}
      <div
        className={`absolute inset-0 bg-gradient-to-br transition-all duration-700 ${
          THEME_WASH[activeTheme] || THEME_WASH.lavender
        }`}
      />

      {/* Lazy-loaded 3D Soft Stardust & Fireflies */}
      {enable3D && (
        <Suspense fallback={null}>
          <FairytaleCanvas3D isDark={isDark} activeTheme={activeTheme} />
        </Suspense>
      )}
    </div>
  );
}
