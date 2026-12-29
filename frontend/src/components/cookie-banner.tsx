import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Cookie, ShieldCheck, X } from "lucide-react";

const STORAGE_KEY = "profilio_cookie_consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      // Storage unavailable
    }
  }, []);

  const dismiss = (choice: "essential" | "acknowledged") => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ choice, savedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore storage write errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Storage and cookie notice"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-50 rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl p-4 text-sm text-foreground animate-in fade-in slide-in-from-bottom-4 duration-200"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500/15 to-pink-500/15 flex items-center justify-center shrink-0 text-purple-600 dark:text-purple-300">
          <Cookie className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold text-xs uppercase tracking-wider text-purple-600 dark:text-purple-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Privacy-First · Family-Safe
            </p>
            <button
              type="button"
              onClick={() => dismiss("essential")}
              aria-label="Dismiss storage notice"
              className="text-muted-foreground hover:text-foreground p-0.5 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Profilio uses only essential browser storage for your sign-in session, theme preference, and sync prompt state—never ad trackers or third-party cookies. Suitable for all ages.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-3 text-[11px] font-semibold text-muted-foreground">
              <Link href="/cookies" className="hover:text-purple-600 dark:hover:text-purple-300 underline underline-offset-2">
                Cookie Notice
              </Link>
              <Link href="/privacy" className="hover:text-purple-600 dark:hover:text-purple-300 underline underline-offset-2">
                Privacy
              </Link>
            </div>
            <button
              type="button"
              onClick={() => dismiss("acknowledged")}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold shadow-sm hover:opacity-95 transition"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
