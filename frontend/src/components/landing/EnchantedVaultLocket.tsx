import { useState } from "react";
import { Link } from "wouter";
import { QRCodeSVG } from "qrcode.react";
import {
  Award,
  Check,
  Clock,
  Copy,
  CreditCard,
  Download,
  Eye,
  FileText,
  FolderLock,
  IdCard,
  KeyRound,
  Lock,
  PenTool,
  ShieldCheck,
  Sparkles,
  Unlock,
  Users,
} from "lucide-react";

interface EnchantedVaultLocketProps {
  isAuthenticated: boolean;
  onCopySnippetDemo: (label: string, text: string) => void;
}

const VAULT_PREVIEW_CARDS = [
  { label: "Signature PNG", desc: "Copy as PNG or download", icon: PenTool, color: "from-[#65508D] to-[#BBA8FF]" },
  { label: "PAN Card", desc: "Illustrative owner slot", icon: CreditCard, color: "from-[#E9C77B] to-amber-500" },
  { label: "ID Card", desc: "Strictly owner-only", icon: IdCard, color: "from-sky-500 to-[#A9D8F5]" },
  { label: "Resume / PDF", desc: "Instant preview modal", icon: FileText, color: "from-emerald-500 to-teal-500" },
  { label: "Certificates", desc: "Organized by category", icon: Award, color: "from-[#F5BFD4] to-rose-400" },
];

const EXPIRY_OPTIONS = ["No expiry", "24 hours", "7 days", "30 days"] as const;

export function EnchantedVaultLocket({
  isAuthenticated,
  onCopySnippetDemo,
}: EnchantedVaultLocketProps) {
  const [locketOpen, setLocketOpen] = useState(true);
  const [tab, setTab] = useState<"vault" | "friendKey">("vault");
  const [selectedExpiry, setSelectedExpiry] = useState<(typeof EXPIRY_OPTIONS)[number]>("7 days");
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const samplePortalUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/sample/alice_morgan`
      : "https://profilio.app/sample/alice_morgan";

  const copyDemoSnippet = () => {
    onCopySnippetDemo(
      "Portfolio Intro Snippet (Sample)",
      "Hi! Here is my curated creative hub and portfolio — sample snippet from Profilio Vault."
    );
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 1600);
  };

  return (
    <section
      id="vault-locket"
      className="pt-20 pb-8 relative scroll-mt-20"
      aria-label="Private Vault and Expiring Friend Key"
    >
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/80 dark:bg-[#272044]/85 backdrop-blur-xl border border-[#E9C77B]/50 text-[#65508D] dark:text-[#E9C77B] text-xs font-extrabold shadow-xs">
          <Lock className="h-3.5 w-3.5 text-[#E9C77B]" />
          <span>The Enchanted Locket · Privacy &amp; Personal Vault</span>
        </span>
        <h2 className="text-3xl sm:text-4xl font-black tracking-tight font-editorial italic text-[#231942] dark:text-[#F6F0FF]">
          Your personal essentials,{" "}
          <span className="font-script not-italic text-4xl sm:text-5xl text-[#65508D] dark:text-[#E9C77B]">
            protected
          </span>{" "}
          in one private place
        </h2>
        <p className="font-cute text-sm sm:text-base text-muted-foreground font-semibold">
          Switch Public ↔ Private anytime, keep IDs and signatures strictly owner-only inside <code className="px-1.5 py-0.5 rounded bg-white/70 dark:bg-white/10 text-xs">/vault</code>, and unlock friend access with expiring golden invite keys.
        </p>
      </div>

      <div className="rounded-[2rem] sm:rounded-[2.4rem] border border-white/85 dark:border-[#E9C77B]/30 bg-white/75 dark:bg-[#272044]/70 backdrop-blur-xl shadow-[0_24px_65px_rgba(101,80,141,0.18)] p-4 sm:p-9 grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left: Enchanted Locket & Golden Key Chamber */}
        <div className="min-w-0 lg:col-span-5 flex flex-col items-center text-center space-y-4">
          <div className="relative w-52 h-52 sm:w-64 sm:h-64 rounded-full border-2 border-[#E9C77B]/55 bg-gradient-to-br from-[#FFFDFB]/85 via-[#FFE5F0]/75 to-[#DCCBFF]/70 dark:from-[#111025]/90 dark:via-[#272044]/85 dark:to-[#39315F]/85 flex items-center justify-center shadow-[0_0_50px_rgba(233,199,123,0.28)] overflow-hidden">
            {/* Ambient Chamber Aura */}
            <div
              className={`absolute inset-4 rounded-full transition-all duration-700 blur-2xl ${
                locketOpen ? "bg-[#E9C77B]/35 scale-110" : "bg-[#BBA8FF]/25 scale-95"
              }`}
            />

            {/* Orbiting Key Animation */}
            <div className="relative z-10 flex flex-col items-center gap-3">
              <div className="relative flex items-center justify-center">
                <div
                  className={`w-28 h-28 rounded-full border-4 border-[#E9C77B] bg-gradient-to-br from-[#E9C77B]/25 via-[#FFFDFB] to-[#F5BFD4]/40 dark:from-[#39315F] dark:to-[#111025] flex items-center justify-center shadow-xl transition-transform duration-700 ${
                    locketOpen ? "scale-105 rotate-3" : "scale-95"
                  }`}
                >
                  {locketOpen ? (
                    <Unlock className="h-11 w-11 text-[#65508D] dark:text-[#E9C77B]" />
                  ) : (
                    <Lock className="h-11 w-11 text-[#65508D] dark:text-[#BBA8FF]" />
                  )}
                </div>

                {/* Golden Skeleton Key */}
                <div
                  className={`absolute -right-7 -bottom-2 w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E9C77B] to-amber-500 text-[#231942] flex items-center justify-center shadow-lg border-2 border-white ${
                    locketOpen ? "animate-key-unlock" : ""
                  }`}
                >
                  <KeyRound className="h-5 w-5" />
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 dark:bg-[#111025]/80 text-[11px] font-black text-[#65508D] dark:text-[#E9C77B] border border-[#E9C77B]/40">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                {locketOpen ? "Sample Chamber Unlocked" : "Chamber Locked"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLocketOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#65508D] via-[#BBA8FF] to-[#E9C77B] text-white text-xs font-black shadow-lg hover:scale-105 active:scale-95 transition cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{locketOpen ? "Lock Chamber Preview" : "Unlock with Golden Key ✨"}</span>
          </button>

          <p className="text-[11px] text-muted-foreground font-semibold max-w-xs">
            Illustrative demonstration only — real Personal Vault files require owner authentication and are never exposed on public URLs.
          </p>
        </div>

        {/* Right: Vault & Expiring Friend Key Tabs */}
        <div className="min-w-0 lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1 rounded-2xl sm:rounded-full border p-1 bg-white/85 dark:bg-[#111025]/70 max-w-full">
              <button
                type="button"
                onClick={() => setTab("vault")}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-extrabold cursor-pointer transition ${
                  tab === "vault"
                    ? "bg-gradient-to-r from-[#65508D] to-[#BBA8FF] text-white shadow-sm"
                    : "text-[#4b3c6b] dark:text-[#DDD6FE] hover:text-foreground"
                }`}
              >
                <FolderLock className="h-3.5 w-3.5 shrink-0" />
                <span>Personal Vault</span>
              </button>
              <button
                type="button"
                onClick={() => setTab("friendKey")}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-extrabold cursor-pointer transition ${
                  tab === "friendKey"
                    ? "bg-gradient-to-r from-[#E9C77B] to-amber-500 text-[#231942] shadow-sm"
                    : "text-[#4b3c6b] dark:text-[#DDD6FE] hover:text-foreground"
                }`}
              >
                <KeyRound className="h-3.5 w-3.5 shrink-0" />
                <span>Friend Keys &amp; QR</span>
              </button>
            </div>

            <Link
              href={isAuthenticated ? "/vault" : "/register"}
              className="text-xs font-extrabold text-[#65508D] dark:text-[#E9C77B] hover:underline inline-flex items-center gap-1"
            >
              <span>{isAuthenticated ? "Open My Vault →" : "Create Vault Free →"}</span>
            </Link>
          </div>

          {!locketOpen ? (
            <div className="rounded-3xl border border-dashed border-[#BBA8FF]/60 bg-white/50 dark:bg-[#111025]/40 p-10 text-center space-y-2">
              <Lock className="h-8 w-8 text-[#65508D] dark:text-[#BBA8FF] mx-auto" />
              <p className="text-sm font-black">Click &ldquo;Unlock with Golden Key ✨&rdquo; to preview</p>
              <p className="text-xs text-muted-foreground">
                See how Signature PNGs, PAN &amp; ID cards, PDFs, and expiring Friend Keys stay organized safely.
              </p>
            </div>
          ) : tab === "vault" ? (
            <div className="space-y-4 animate-soft-pop">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {VAULT_PREVIEW_CARDS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="min-w-0 rounded-2xl border border-white/80 dark:border-white/15 bg-white/85 dark:bg-[#111025]/60 p-3 sm:p-3.5 space-y-2 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`w-8 h-8 rounded-xl bg-gradient-to-br ${item.color} text-white flex items-center justify-center shadow-xs`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
                          <Eye className="h-3 w-3" />
                          <Download className="h-3 w-3" />
                        </span>
                      </div>
                      <p className="text-xs font-black text-[#231942] dark:text-[#F6F0FF]">{item.label}</p>
                      <p className="text-[10px] font-semibold text-muted-foreground">{item.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Quick-Copy Snippet Illustrative Card */}
              <div className="rounded-2xl border border-[#E9C77B]/55 bg-gradient-to-r from-[#FFFDFB] to-[#FFE5F0]/60 dark:from-[#111025]/70 dark:to-[#39315F]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-black flex items-center gap-1.5 text-[#65508D] dark:text-[#E9C77B]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Quick-Copy Snippets (Sample Preview)</span>
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    &ldquo;Hi! Here is my curated creative hub and portfolio — sample snippet.&rdquo;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyDemoSnippet}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#65508D] to-[#BBA8FF] text-white text-xs font-extrabold shadow-sm hover:scale-105 transition cursor-pointer shrink-0"
                >
                  {copiedSnippet ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedSnippet ? "Copied ✨" : "Copy Sample Snippet"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-soft-pop">
              <div className="rounded-2xl border border-[#E9C77B]/55 bg-amber-50/75 dark:bg-[#111025]/65 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black flex items-center gap-1.5 text-amber-900 dark:text-[#E9C77B]">
                    <Clock className="h-3.5 w-3.5" />
                    Choose Friend Invite Expiry
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {EXPIRY_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedExpiry(opt)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border cursor-pointer transition ${
                          selectedExpiry === opt
                            ? "bg-[#E9C77B] text-[#231942] border-[#E9C77B]"
                            : "bg-white/80 dark:bg-white/10 text-muted-foreground border-border"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                  <div className="p-2.5 rounded-2xl bg-white shadow-sm border border-[#E9C77B]/40 shrink-0">
                    <QRCodeSVG value={samplePortalUrl} size={78} bgColor="#ffffff" fgColor="#231942" />
                  </div>
                  <div className="space-y-1.5 text-left">
                    <p className="text-xs font-black text-[#231942] dark:text-[#F6F0FF]">
                      Sample Portal Mode · Expiry: {selectedExpiry}
                    </p>
                    <p className="text-[11px] text-muted-foreground font-medium leading-relaxed">
                      Switch Public ↔ Private anytime in Settings. Share with approved friend usernames or time-limited invite portals + downloadable QR cards.
                    </p>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-white/10 text-[10px] font-extrabold text-[#65508D] dark:text-[#BBA8FF]">
                      <Users className="h-3 w-3" />
                      Approved Friends + Rotating Key Support
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
