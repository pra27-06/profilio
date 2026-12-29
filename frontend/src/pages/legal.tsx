import { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowLeft, Cookie, FileText, HeartHandshake, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";

interface LegalShellProps {
  title: string;
  subtitle: string;
  badge: string;
  active: "privacy" | "terms" | "cookies";
  icon: ReactNode;
  children: ReactNode;
}

function LegalShell({ title, subtitle, badge, active, icon, children }: LegalShellProps) {
  const navItems: { key: "privacy" | "terms" | "cookies"; href: string; label: string }[] = [
    { key: "privacy", href: "/privacy", label: "Privacy Policy" },
    { key: "terms", href: "/terms", label: "Terms of Service" },
    { key: "cookies", href: "/cookies", label: "Cookie Notice" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/70 via-background to-pink-50/60 dark:from-slate-950 dark:via-background dark:to-purple-950/30">
      <header className="border-b border-purple-200/50 dark:border-purple-800/30 bg-background/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition">
            <Logo height={30} />
          </Link>
          <div className="flex items-center gap-2 flex-wrap">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  active === item.key
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/70"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold hover:bg-secondary/60 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-10">
        <div className="rounded-3xl border border-purple-200/60 dark:border-purple-800/40 bg-card/90 backdrop-blur-sm shadow-xl p-6 sm:p-10 space-y-8">
          <div className="space-y-3 border-b border-border pb-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-xs font-bold">
                {icon}
                {badge}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/35 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                <HeartHandshake className="w-3.5 h-3.5" />
                All Ages · Family-Safe (No 18+ Content)
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>

          <div className="space-y-6 text-sm leading-relaxed text-foreground/90">{children}</div>

          <div className="pt-6 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>Effective for all public &amp; private Profilio pages · Last updated 2026</span>
            <div className="flex items-center gap-4 font-semibold">
              <Link href="/settings" className="hover:text-purple-600 dark:hover:text-purple-300 underline underline-offset-2">
                Manage My Data in Settings
              </Link>
              <Link href="/dashboard" className="hover:text-purple-600 dark:hover:text-purple-300 underline underline-offset-2">
                Open Dashboard
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalShell
      title="Privacy Policy"
      subtitle="How Profilio collects, protects, and puts you in full control of your profile and social stats."
      badge="Privacy & Data Protection"
      active="privacy"
      icon={<ShieldCheck className="w-3.5 h-3.5" />}
    >
      <section className="space-y-2">
        <h2 className="text-lg font-bold">1. What We Store</h2>
        <p>
          When you create a Profilio account (via username/password or Google Sign-In), we store only what is needed to power your hub: your chosen username, display name, tagline, bio, profile links, Context Groups, Personal Copy Vault snippets, selected theme, and optional social handles (GitHub, YouTube, Reddit, Instagram).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">2. Public vs. Private Friend-Only Mode</h2>
        <p>
          Your Personal Copy Vault is always private to you in your Dashboard. If you enable <strong>Private Mode</strong>, your profile page is hidden from public visitors and Search/Discover—only people with your secret invite link (<code className="px-1.5 py-0.5 rounded bg-secondary text-xs">?key=...</code>) can open it, and you can rotate or expire that key at any time.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">3. Connected Apps &amp; Social Stats</h2>
        <p>
          When you sync your accounts, Profilio fetches public follower/subscriber counts for GitHub, Reddit, and YouTube (using the server&apos;s YouTube Data API integration). For Instagram Business/Creator sync, Profilio uses only the Graph API token you personally enter in your Dashboard; that token is never exported in your JSON backup and never shared on public pages.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">4. Zero Ad Tracking &amp; Family-Safe Standard</h2>
        <p>
          Profilio does not sell your personal information, serve third-party behavioral ads, or allow adult / 18+ material. View, click, and copy counters only record aggregate numeric counts—not visitor names or advertising profiles.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">5. Export &amp; Delete Anytime</h2>
        <p>
          You can download a complete JSON copy of your profile, links, vault snippets, and growth history—or permanently delete your entire account—from your <Link href="/settings" className="text-purple-600 dark:text-purple-300 font-semibold underline">Settings</Link> page.
        </p>
      </section>
    </LegalShell>
  );
}

export function TermsOfService() {
  return (
    <LegalShell
      title="Terms of Service"
      subtitle="Clear rules so Profilio stays welcoming, reliable, and safe for everyone."
      badge="Terms & Community Rules"
      active="terms"
      icon={<FileText className="w-3.5 h-3.5" />}
    >
      <section className="space-y-2">
        <h2 className="text-lg font-bold">1. All Ages &amp; Family-Safe Platform</h2>
        <p>
          Profilio is a clean, all-ages creator &amp; personal link hub. Profiles and links must remain suitable for general audiences: <strong>18+ adult material, sexually explicit links, harassment, malware, phishing, or illegal content are strictly prohibited</strong>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">2. Your Content &amp; Links</h2>
        <p>
          You retain full ownership of your bio, custom uploads, copy snippets, and outbound links. You are responsible for ensuring the destinations you link to are safe and accurate.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">3. Connected Third-Party Platforms</h2>
        <p>
          Live follower widgets connect to YouTube, GitHub, Reddit, and Instagram subject to each platform&apos;s public limits and policies. Please only connect accounts you own or manage.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">4. Account &amp; Data Control</h2>
        <p>
          You may update your visibility (Public or Private), expire friend links, export your data, or permanently delete your account whenever you wish.
        </p>
      </section>
    </LegalShell>
  );
}

export function CookieNotice() {
  return (
    <LegalShell
      title="Cookie & Local Storage Notice"
      subtitle="We keep browser storage strictly essential—no ad cookies, no cross-site trackers."
      badge="Cookies & Storage"
      active="cookies"
      icon={<Cookie className="w-3.5 h-3.5" />}
    >
      <section className="space-y-2">
        <h2 className="text-lg font-bold">1. Essential Browser Storage Only</h2>
        <p>
          Instead of advertising cookies, Profilio uses strictly necessary browser <code className="px-1.5 py-0.5 rounded bg-secondary text-xs">localStorage</code> entries so the app remembers who you are signed in as and how you like the interface styled:
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
          <li><code className="text-foreground font-semibold">profilio_token</code> &amp; <code className="text-foreground font-semibold">profilio_username</code> — keeps your authenticated session active.</li>
          <li><code className="text-foreground font-semibold">profilio_theme</code> — remembers Light, Dark, or System appearance mode.</li>
          <li><code className="text-foreground font-semibold">profilio_cookie_consent</code> — records that you dismissed this notice.</li>
          <li><code className="text-foreground font-semibold">profilio_sync_prompt_dismissed_*</code> — prevents repeating the Connect &amp; Sync Accounts prompt after you handle or dismiss it.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">2. Managing or Clearing Storage</h2>
        <p>
          You can clear these entries anytime from your browser settings or by signing out in <Link href="/settings" className="text-purple-600 dark:text-purple-300 font-semibold underline">Settings</Link>.
        </p>
      </section>
    </LegalShell>
  );
}
