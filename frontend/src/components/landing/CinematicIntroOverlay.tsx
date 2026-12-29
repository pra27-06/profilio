import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Logo } from "@/components/logo";

const INTRO_SEEN_KEY = "profilio_intro_seen_v1";

export function CinematicIntroOverlay() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const seen = sessionStorage.getItem(INTRO_SEEN_KEY);
      if (reduced || seen) return;
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
      setVisible(true);

      const fadeTimer = setTimeout(() => setFading(true), 1350);
      const hideTimer = setTimeout(() => setVisible(false), 1850);
      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(hideTimer);
      };
    } catch {
      return;
    }
  }, []);

  const skipIntro = () => {
    setFading(true);
    setTimeout(() => setVisible(false), 220);
  };

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Welcome to Profilio"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 transition-opacity duration-500 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      } bg-[radial-gradient(circle_at_50%_40%,#FFE5F0_0%,#DCCBFF_48%,#111025_130%)] dark:bg-[radial-gradient(circle_at_50%_40%,#39315F_0%,#272044_55%,#111025_100%)]`}
    >
      <button
        type="button"
        onClick={skipIntro}
        className="absolute top-5 right-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/80 dark:bg-white/10 backdrop-blur-md border border-white/60 dark:border-white/20 text-xs font-extrabold text-[#65508D] dark:text-[#F6F0FF] shadow-md hover:scale-105 transition cursor-pointer"
      >
        <span>Skip Intro</span>
        <X className="h-3.5 w-3.5" />
      </button>

      {/* Traveling Golden Wand Ribbon */}
      <svg
        viewBox="0 0 600 120"
        className="w-72 sm:w-[28rem] h-16 mb-3 overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="introRibbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DCCBFF" stopOpacity="0" />
            <stop offset="45%" stopColor="#E9C77B" />
            <stop offset="75%" stopColor="#F5BFD4" />
            <stop offset="100%" stopColor="#FFFDFB" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M 20 80 C 140 15, 280 110, 420 40 C 490 12, 540 35, 580 55"
          fill="none"
          stroke="url(#introRibbonGrad)"
          strokeWidth="4.5"
          strokeLinecap="round"
          className="animate-dori-flow"
        />
      </svg>

      <div className="animate-story-bloom flex flex-col items-center text-center space-y-3">
        <div className="relative">
          <div className="absolute -inset-4 rounded-full bg-[#E9C77B]/35 blur-2xl animate-pulse" />
          <div className="relative px-6 py-3 rounded-3xl bg-white/70 dark:bg-[#272044]/75 backdrop-blur-xl border border-white/80 dark:border-[#E9C77B]/30 shadow-2xl">
            <Logo height={48} />
          </div>
        </div>
        <p className="font-editorial italic text-xl sm:text-2xl font-bold text-[#65508D] dark:text-[#F6F0FF] flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#E9C77B] animate-sparkle" />
          <span>Entering Your Little Magical World</span>
          <Sparkles className="h-4 w-4 text-[#E9C77B] animate-sparkle" />
        </p>
      </div>
    </div>
  );
}
