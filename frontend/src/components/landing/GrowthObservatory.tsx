import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Activity, ArrowRight, Eye, MousePointerClick, Copy, Radio, Sparkles, TrendingUp } from "lucide-react";
import { PlatformIcon } from "@/components/platform-icon";

interface GrowthObservatoryProps {
  isAuthenticated: boolean;
}

const SAMPLE_POINTS = [
  { x: 30, y: 120 },
  { x: 110, y: 98 },
  { x: 195, y: 105 },
  { x: 280, y: 74 },
  { x: 370, y: 58 },
  { x: 460, y: 34 },
  { x: 545, y: 20 },
];

export function GrowthObservatory({ isAuthenticated }: GrowthObservatoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [viewsCount, setViewsCount] = useState(0);
  const [clicksCount, setClicksCount] = useState(0);
  const [copiesCount, setCopiesCount] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setViewsCount(1420);
      setClicksCount(685);
      setCopiesCount(412);
      return;
    }

    let step = 0;
    const totalSteps = 22;
    const timer = setInterval(() => {
      step += 1;
      const p = Math.min(1, step / totalSteps);
      const eased = 1 - Math.pow(1 - p, 3);
      setViewsCount(Math.round(1420 * eased));
      setClicksCount(Math.round(685 * eased));
      setCopiesCount(Math.round(412 * eased));
      if (step >= totalSteps) clearInterval(timer);
    }, 28);

    return () => clearInterval(timer);
  }, [inView]);

  const pathD = SAMPLE_POINTS.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x},${pt.y}`).join(" ");
  const areaD = `${pathD} L545,145 L30,145 Z`;

  return (
    <section
      ref={sectionRef}
      id="growth-observatory"
      className="pt-20 pb-8 relative scroll-mt-20"
      aria-label="Celestial Live Growth Booth"
    >
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/80 dark:bg-[#272044]/85 backdrop-blur-xl border border-[#BBA8FF]/45 text-[#65508D] dark:text-[#A9D8F5] text-xs font-extrabold shadow-xs">
          <Activity className="h-3.5 w-3.5 text-[#E9C77B]" />
          <span>Celestial Observatory · Live Growth Booth</span>
        </span>
        <h2 className="text-3xl sm:text-4xl font-black tracking-tight font-editorial italic text-[#231942] dark:text-[#F6F0FF]">
          Watch Your{" "}
          <span className="font-script not-italic text-4xl sm:text-5xl text-[#65508D] dark:text-[#E9C77B]">
            Little Universe
          </span>{" "}
          Grow
        </h2>
        <p className="font-cute text-sm sm:text-base text-muted-foreground font-semibold">
          Your digital growth, beautifully brought together—sync YouTube, GitHub, Reddit &amp; Instagram followers alongside live views, clicks &amp; copies.
        </p>
      </div>

      <div className="rounded-[2.4rem] border border-white/85 dark:border-[#BBA8FF]/30 bg-gradient-to-br from-[#FFFDFB]/85 via-[#DCCBFF]/45 to-[#D8EDFF]/55 dark:from-[#111025]/90 dark:via-[#272044]/85 dark:to-[#39315F]/80 backdrop-blur-xl p-6 sm:p-9 shadow-[0_24px_65px_rgba(101,80,141,0.2)] space-y-7">
        {/* Top Row: Connected Star-Orbs + Sample Notice */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {[
              { key: "youtube" as const, label: "YouTube", sub: "Data API v3", stat: "48.2K Subs" },
              { key: "github" as const, label: "GitHub", sub: "Public API", stat: "26.2K" },
              { key: "reddit" as const, label: "Reddit", sub: "Live Karma", stat: "12.4K" },
              { key: "instagram" as const, label: "Instagram", sub: "Token / Manual", stat: "24.5K" },
            ].map((orb, idx) => (
              <div
                key={orb.key}
                style={{ animationDelay: `${idx * 0.25}s` }}
                className="animate-fairy-bob inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/85 dark:bg-[#111025]/70 border border-white/80 dark:border-[#E9C77B]/25 shadow-sm"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#65508D] to-[#BBA8FF] flex items-center justify-center shadow-xs">
                  <PlatformIcon platform={orb.key} className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-[#231942] dark:text-[#F6F0FF]">{orb.label}</span>
                    <span className="text-[10px] font-black text-[#65508D] dark:text-[#E9C77B]">{orb.stat}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                    <Radio className="h-2.5 w-2.5 animate-pulse" />
                    {orb.sub}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-white/10 border border-[#E9C77B]/40 text-[11px] font-extrabold text-muted-foreground self-start md:self-auto">
            <Sparkles className="h-3 w-3 text-[#E9C77B]" />
            Sample Creator Demo Data
          </span>
        </div>

        {/* Chart + Counters */}
        <div className="grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 rounded-3xl border border-white/80 dark:border-white/15 bg-white/80 dark:bg-[#111025]/75 p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-extrabold mb-2">
              <span className="inline-flex items-center gap-1.5 text-[#65508D] dark:text-[#E9C77B]">
                <TrendingUp className="h-4 w-4" />
                Constellation Growth Trajectory (Sample)
              </span>
              <span className="text-muted-foreground">30s auto-refresh in /analytics</span>
            </div>

            <svg viewBox="0 0 575 155" className="w-full h-40 overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="constellationArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#BBA8FF" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#E9C77B" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="constellationStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#65508D" />
                  <stop offset="55%" stopColor="#BBA8FF" />
                  <stop offset="100%" stopColor="#E9C77B" />
                </linearGradient>
              </defs>

              <path d={areaD} fill="url(#constellationArea)" />
              <path
                d={pathD}
                fill="none"
                stroke="url(#constellationStroke)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  strokeDasharray: 720,
                  strokeDashoffset: inView ? 0 : 720,
                  transition: "stroke-dashoffset 1.3s ease-out",
                }}
              />
              {SAMPLE_POINTS.map((pt, i) => (
                <g key={i}>
                  <circle cx={pt.x} cy={pt.y} r="7" fill="#E9C77B" fillOpacity="0.28" />
                  <circle cx={pt.x} cy={pt.y} r="3.8" fill="#E9C77B" stroke="#FFFDFB" strokeWidth="1.5" />
                </g>
              ))}
            </svg>
          </div>

          <div className="lg:col-span-4 space-y-3">
            {[
              { label: "Sample Profile Views", value: viewsCount.toLocaleString(), icon: Eye, color: "text-[#65508D] dark:text-[#BBA8FF]" },
              { label: "Sample Link Clicks", value: clicksCount.toLocaleString(), icon: MousePointerClick, color: "text-pink-500" },
              { label: "Sample Copy Events", value: copiesCount.toLocaleString(), icon: Copy, color: "text-[#E9C77B]" },
            ].map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-white/80 dark:border-white/15 bg-white/85 dark:bg-[#111025]/70 px-4 py-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${metric.color}`} />
                    <span className="text-xs font-extrabold text-muted-foreground">{metric.label}</span>
                  </div>
                  <span className="text-lg font-black font-cyber text-[#231942] dark:text-[#F6F0FF]">
                    {metric.value}
                  </span>
                </div>
              );
            })}

            <Link
              href={isAuthenticated ? "/analytics" : "/register"}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#65508D] via-[#BBA8FF] to-[#E9C77B] text-white text-xs font-black shadow-md hover:scale-[1.02] transition"
            >
              <span>{isAuthenticated ? "Open My Live Growth Booth" : "Start Tracking Free"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
