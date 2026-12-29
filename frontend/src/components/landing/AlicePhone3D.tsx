import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Copy,
  Eye,
  GripVertical,
  Lock,
  Pause,
  Play,
  ShieldCheck,
} from "lucide-react";
import { PlatformIcon } from "@/components/platform-icon";
import { PAGE_THEMES, PLATFORMS, displayHandle } from "@/lib/platforms";
import type { LinkGroupKey, PageThemeKey, ProfileLinkItem } from "@/lib/types";

interface AlicePhone3DProps {
  demoTheme: PageThemeKey;
  onSelectTheme: (theme: PageThemeKey) => void;
  demoLinks: ProfileLinkItem[];
  onMoveLink: (index: number, direction: -1 | 1) => void;
  onDragReorder: (fromIndex: number, toIndex: number) => void;
  onCopyLink: (item: ProfileLinkItem) => void;
  onCopyAll: () => void;
  copiedDemoId: string | null;
  autoFlow?: boolean;
  onToggleAutoFlow?: () => void;
}

const CONTEXT_GROUPS: { key: LinkGroupKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "work", label: "Work" },
  { key: "social", label: "Social" },
  { key: "creator", label: "Creator" },
  { key: "shop", label: "Shop" },
];

export function AlicePhone3D({
  demoTheme,
  onSelectTheme,
  demoLinks,
  onMoveLink,
  onDragReorder,
  onCopyLink,
  onCopyAll,
  copiedDemoId,
  autoFlow = true,
  onToggleAutoFlow,
}: AlicePhone3DProps) {
  const [previewPrivate, setPreviewPrivate] = useState(false);
  const [activeGroup, setActiveGroup] = useState<LinkGroupKey>("all");
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [shimmerKey, setShimmerKey] = useState(0);

  const activeTheme = PAGE_THEMES[demoTheme] || PAGE_THEMES.lavender;
  const isDarkPhoneTheme =
    demoTheme === "gta6" || demoTheme === "doom" || demoTheme === "cyberpunk" || demoTheme === "midnight";

  const visibleLinks =
    activeGroup === "all"
      ? demoLinks
      : demoLinks.filter((l) => !l.linkGroup || l.linkGroup === "all" || l.linkGroup === activeGroup);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 8, ry: px * 10 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const pickTheme = (key: PageThemeKey) => {
    setShimmerKey((k) => k + 1);
    onSelectTheme(key);
  };

  return (
    <div className="relative flex flex-col items-center w-full min-w-0">
      {/* Theme Medallions & Public/Private Mode Toggle */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-4 w-full max-w-md z-20">
        <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/85 dark:bg-[#272044]/85 backdrop-blur-xl border border-white/80 dark:border-[#BBA8FF]/30 shadow-sm max-w-full">
          {(Object.keys(PAGE_THEMES) as PageThemeKey[]).map((key) => {
            const t = PAGE_THEMES[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => pickTheme(key)}
                title={`${t.label} (${t.vibe})`}
                className={`w-6 h-6 rounded-full bg-gradient-to-br ${t.swatch} flex items-center justify-center text-[11px] transition-all cursor-pointer border border-white/80 ${
                  demoTheme === key
                    ? "ring-2 ring-[#E9C77B] ring-offset-1 scale-115 shadow-md"
                    : "opacity-80 hover:opacity-100 hover:scale-105"
                }`}
              >
                {t.emoji}
              </button>
            );
          })}
        </div>

        {onToggleAutoFlow && (
          <button
            type="button"
            onClick={onToggleAutoFlow}
            title={autoFlow ? "Pause continuous theme flow" : "Play continuous theme flow"}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold border backdrop-blur-xl shadow-sm transition-all cursor-pointer bg-white/85 text-[#65508D] border-white/80 dark:bg-[#272044]/85 dark:text-[#E9C77B] dark:border-[#BBA8FF]/30 hover:scale-105"
          >
            {autoFlow ? (
              <>
                <Pause className="h-3 w-3" />
                <span>Flowing</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" />
                <span>Flow</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => setPreviewPrivate((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold border backdrop-blur-xl shadow-sm transition-all cursor-pointer ${
            previewPrivate
              ? "bg-amber-100/95 text-amber-800 border-amber-300 dark:bg-amber-950/75 dark:text-amber-200 dark:border-amber-700"
              : "bg-white/85 text-[#65508D] border-white/80 dark:bg-[#272044]/85 dark:text-[#F6F0FF] dark:border-[#BBA8FF]/30"
          }`}
        >
          <Lock className="h-3 w-3" />
          <span>{previewPrivate ? "Private Mode" : "Public Mode"}</span>
        </button>
      </div>

      {/* 3D Metallic/Glass Phone Frame */}
      <div className="relative w-full max-w-[420px]">

        {/* Interactive 3D Metallic/Glass Phone Frame */}
        <div
          onMouseMove={handleMouseMove}
          onMouseLeave={resetTilt}
          style={{
            transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            backgroundImage: `url(${activeTheme.bgImage})`,
          }}
          className={`w-full rounded-[2.65rem] p-3 border-2 border-[#FFFDFB]/90 dark:border-[#E9C77B]/35 shadow-[0_28px_70px_rgba(101,80,141,0.28)] ring-1 ring-[#E9C77B]/35 transition-transform duration-200 ease-out bg-cover bg-center relative overflow-hidden ${activeTheme.pageBg}`}
        >
          {/* Enchanted Theme Switch Shimmer Wave */}
          <div
            key={shimmerKey}
            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shimmer-sweep z-20"
            style={{ animationIterationCount: 1, animationDuration: "0.95s" }}
          />
          <div className={`absolute inset-0 pointer-events-none ${activeTheme.overlayClass}`} />

          <div
            className={`relative z-10 rounded-[2.1rem] border p-4 sm:p-5 backdrop-blur-xl transition-colors duration-500 ${activeTheme.cardShell}`}
          >
            {previewPrivate ? (
              <div className="py-16 px-4 text-center space-y-3 animate-soft-pop">
                <div className="w-16 h-16 rounded-3xl bg-amber-100 dark:bg-amber-900/45 text-amber-600 dark:text-amber-300 flex items-center justify-center mx-auto shadow-sm">
                  <Lock className="h-7 w-7" />
                </div>
                <h2 className="text-2xl font-black font-editorial italic">Private Vault Mode</h2>
                <p className="text-xs opacity-80 font-medium max-w-xs mx-auto leading-relaxed">
                  Hidden from public visitors. Only you and friends holding your expiring <code className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/10">?key=</code> link can unlock it.
                </p>
                <button
                  type="button"
                  onClick={() => setPreviewPrivate(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#65508D] via-[#BBA8FF] to-[#E9C77B] text-white text-xs font-extrabold cursor-pointer shadow-sm"
                >
                  Preview Public View
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold ${activeTheme.pillBg}`}
                  >
                    {activeTheme.emoji} @alice_morgan
                  </span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      title="Link Health Verified"
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        isDarkPhoneTheme
                          ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/30"
                          : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      Active
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold truncate ${
                        isDarkPhoneTheme ? "text-white/90" : "opacity-80"
                      }`}
                    >
                      <Eye className="h-3 w-3 shrink-0" />
                      <span className="truncate">{activeTheme.label}</span>
                    </span>
                  </div>
                </div>

                {/* Alice Morgan Avatar & Name */}
                <div className="flex flex-col items-center text-center mb-3.5">
                  <div className="relative mb-2">
                    <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-[#E9C77B] via-[#F5BFD4] to-[#BBA8FF] blur-[3px] opacity-85" />
                    <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#65508D] via-[#BBA8FF] to-[#F5BFD4] flex items-center justify-center text-2xl font-black text-white border-4 border-white dark:border-[#1a132c] shadow-md">
                      A
                    </div>
                  </div>
                  <h2 className="text-xl font-black font-editorial italic">Alice Morgan</h2>
                  <p className="font-script text-base opacity-90">
                    Cozy vlogs &amp; pastel presets (Sample Demo) ✨
                  </p>
                </div>

                {/* Sample Stats Strip */}
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="rounded-2xl border border-purple-200/60 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 px-2 py-1.5 text-center shadow-2xs text-slate-900 dark:text-white">
                    <p className="text-xs sm:text-sm font-black leading-tight">48.2K</p>
                    <p className="text-[10px] font-bold opacity-70 truncate">YouTube</p>
                  </div>
                  <div className="rounded-2xl border border-purple-200/60 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 px-2 py-1.5 text-center shadow-2xs text-slate-900 dark:text-white">
                    <p className="text-xs sm:text-sm font-black leading-tight">19K/mo</p>
                    <p className="text-[10px] font-bold opacity-70 truncate">Website</p>
                  </div>
                  <div className="rounded-2xl border border-purple-200/60 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 px-2 py-1.5 text-center shadow-2xs text-slate-900 dark:text-white">
                    <p className="text-xs sm:text-sm font-black leading-tight">24.5K</p>
                    <p className="text-[10px] font-bold opacity-70 truncate">Instagram</p>
                  </div>
                </div>

                {/* Context Profile Filter Pills + Copy All */}
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-3">
                  <div className="flex items-center gap-1 flex-wrap">
                    {CONTEXT_GROUPS.map((g) => (
                      <button
                        key={g.key}
                        type="button"
                        onClick={() => setActiveGroup(g.key)}
                        className={`px-2 py-1 rounded-full text-[10px] font-extrabold transition cursor-pointer shrink-0 ${
                          activeGroup === g.key
                            ? "bg-[#65508D] text-white dark:bg-[#E9C77B] dark:text-[#111025]"
                            : isDarkPhoneTheme
                            ? "bg-white/15 text-white/90 hover:bg-white/25"
                            : "bg-black/8 text-slate-800 hover:bg-black/14 dark:bg-white/15 dark:text-white/90"
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={onCopyAll}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#E9C77B] to-[#F5BFD4] text-[#231942] text-[10px] font-black shadow-xs hover:scale-105 transition cursor-pointer shrink-0"
                  >
                    <Copy className="h-2.5 w-2.5" />
                    <span>Copy All</span>
                  </button>
                </div>

                {/* Interactive Link Cards (Drag-drop, Up/Down, Temp Event, Copy) */}
                <div className="space-y-2">
                  {visibleLinks.map((item) => {
                    const realIdx = demoLinks.findIndex((d) => d.id === item.id);
                    const p = PLATFORMS[item.platform];
                    const isCopied = copiedDemoId === item.id;
                    return (
                      <div
                        key={item.id}
                        draggable={activeGroup === "all"}
                        onDragStart={() => setDragIdx(realIdx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragIdx !== null && dragIdx !== realIdx) {
                            onDragReorder(dragIdx, realIdx);
                          }
                          setDragIdx(null);
                        }}
                        className={`flex items-center gap-1 sm:gap-1.5 rounded-2xl border p-1.5 sm:p-2 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md min-w-0 ${p.cardClass}`}
                      >
                        {activeGroup === "all" && (
                          <GripVertical className="hidden sm:block h-3.5 w-3.5 text-slate-400 shrink-0 cursor-grab" />
                        )}
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-0 flex items-center gap-2 pl-0.5"
                        >
                          <div
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl ${p.badgeBg} flex items-center justify-center shrink-0 shadow-xs`}
                          >
                            <PlatformIcon platform={item.platform} className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" />
                          </div>
                          <div className="min-w-0 flex-1 text-left">
                            <div className="flex items-center gap-1 min-w-0">
                              <p className="text-[11px] sm:text-xs font-extrabold text-slate-900 dark:text-white truncate">
                                {item.title}
                              </p>
                              {item.badgeText && (
                                <span className="hidden min-[380px]:inline-block px-1.5 py-0.5 rounded-full bg-white/90 dark:bg-white/15 text-[9px] font-black text-purple-700 dark:text-purple-200 border border-purple-200/70 dark:border-white/10 shrink-0">
                                  {item.badgeText}
                                </span>
                              )}
                              {item.expiresAt && (
                                <span
                                  title="Temporary Event Link"
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-black shrink-0"
                                >
                                  <Clock className="h-2.5 w-2.5" /> Temp
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              {displayHandle(item.url)}
                            </p>
                          </div>
                        </a>

                        {activeGroup === "all" && (
                          <div className="flex items-center shrink-0">
                            <button
                              type="button"
                              onClick={() => onMoveLink(realIdx, -1)}
                              disabled={realIdx <= 0}
                              title="Move up"
                              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/80 disabled:opacity-25 cursor-pointer dark:text-slate-300 dark:hover:bg-white/10"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onMoveLink(realIdx, 1)}
                              disabled={realIdx >= demoLinks.length - 1}
                              title="Move down"
                              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/80 disabled:opacity-25 cursor-pointer dark:text-slate-300 dark:hover:bg-white/10"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => onCopyLink(item)}
                          className={`px-2 sm:px-2.5 py-1.5 rounded-xl text-[10px] sm:text-[11px] font-extrabold border transition-all cursor-pointer shrink-0 ${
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
  );
}
