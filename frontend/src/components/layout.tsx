import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { LayoutDashboard, Eye, Settings, LogOut, ExternalLink, Activity, FolderLock } from "lucide-react";
import { Logo } from "@/components/logo";

export function AppLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, logout, username } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  if (!isAuthenticated) return null;

  const navItems = [
    { href: "/dashboard", label: "Links & Profile", icon: LayoutDashboard },
    { href: "/vault", label: "Personal Vault", icon: FolderLock },
    { href: "/analytics", label: "Live Growth", icon: Activity },
    { href: "/preview", label: "Live Preview", icon: Eye },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r bg-card/70 backdrop-blur-md flex flex-col md:min-h-screen">
        <div className="p-5 md:p-6 border-b flex md:flex-col items-center md:items-stretch justify-between gap-4">
          <Link href="/" className="inline-block">
            <Logo height={38} />
          </Link>

          <div className="hidden md:block rounded-2xl bg-gradient-to-br from-violet-500/10 via-purple-500/10 to-pink-500/10 border border-purple-200/60 dark:border-purple-800/40 px-4 py-3 space-y-0.5">
            <p className="text-lg font-black leading-none tracking-tight text-foreground">
              Hey there! 👋
            </p>
            <p className="text-base font-black leading-tight bg-gradient-to-r from-violet-600 to-pink-500 bg-clip-text text-transparent truncate">
              @{username}
            </p>
            <p className="text-xs text-muted-foreground font-semibold pt-0.5">
              Your Linktree studio ✨
            </p>
          </div>
        </div>

        <nav className="p-3 md:p-4 flex md:flex-col gap-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow-md shadow-purple-500/20"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}

          <Link
            href={`/p/${username}`}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold text-primary hover:bg-primary/10 transition-all whitespace-nowrap md:mt-2"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            Public Page
          </Link>
        </nav>

        <div className="hidden md:block p-4 border-t mt-auto">
          <div className="px-3 py-2 mb-2 text-xs font-semibold text-muted-foreground truncate">
            Signed in as <strong className="text-foreground">@{username}</strong>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
