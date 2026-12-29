import { Suspense, lazy, useEffect, useState } from "react";
import type { PageThemeKey } from "@/lib/types";

const FairytaleCanvas3D = lazy(() => import("./FairytaleCanvas3D"));

interface MagicalBackdropProps {
  isDark: boolean;
  activeTheme: PageThemeKey;
}

const THEME_WASH: Record<PageThemeKey, string> = {
  lavender: "from-[#DCCBFF]/30 via-[#FFE5F0]/20 to-[#D8EDFF]/25",
  creator: "from-[#F5BFD4]/30 via-[#E9C77B]/15 to-[#DCCBFF]/25",
  anime: "from-[#FFE5F0]/40 via-[#DCCBFF]/25 to-[#D8EDFF]/25",
  gta6: "from-pink-500/15 via-purple-500/12 to-cyan-400/15",
  doom: "from-rose-500/14 via-amber-500/10 to-purple-900/15",
  blush: "from-[#FFE5F0]/40 via-[#F5BFD4]/25 to-[#E9C77B]/15",
  sky: "from-[#D8EDFF]/40 via-[#D6F3E5]/20 to-[#DCCBFF]/20",
  matcha: "from-[#D6F3E5]/40 via-[#E9C77B]/15 to-[#D8EDFF]/20",
  cyberpunk: "from-lime-400/12 via-violet-500/16 to-fuchsia-500/12",
  midnight: "from-indigo-500/20 via-purple-600/16 to-pink-500/12",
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

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Clean Daylight / Twilight Sky Base */}
      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          isDark
            ? "bg-gradient-to-b from-[#111025] via-[#1c1638] to-[#272044]"
            : "bg-gradient-to-b from-[#FFFDFB] via-[#FFE5F0]/65 to-[#D8EDFF]/60"
        }`}
      />

      {/* Subtle Active Theme Wash */}
      <div
        className={`absolute inset-0 bg-gradient-to-br transition-all duration-700 ${
          THEME_WASH[activeTheme] || THEME_WASH.lavender
        }`}
      />

      {/* Soft Ambient Pastel Aurora Glow */}
      <div
        className={`absolute -top-32 -left-24 w-[32rem] h-[32rem] rounded-full blur-3xl animate-aurora ${
          isDark ? "bg-[#39315F]/40" : "bg-[#DCCBFF]/45"
        }`}
      />
      <div
        className={`absolute top-1/3 -right-28 w-[28rem] h-[28rem] rounded-full blur-3xl animate-aurora ${
          isDark ? "bg-[#DBA7D5]/12" : "bg-[#F5BFD4]/38"
        }`}
        style={{ animationDelay: "3.5s" }}
      />
      <div
        className={`absolute -bottom-32 left-1/3 w-[30rem] h-[26rem] rounded-full blur-3xl animate-aurora ${
          isDark ? "bg-[#A9D8F5]/10" : "bg-[#D8EDFF]/45"
        }`}
        style={{ animationDelay: "6.8s" }}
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
