import { Monitor, Moon, Sun, LogOut, Copy, Check } from "lucide-react";
import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/toast";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { username, logout } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const publicUrl = `${window.location.origin}/p/${username}`;

  const copyUrl = async () => {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    toast({ title: "Public Link copied!", description: publicUrl });
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <AppLayout>
      <div className="p-6 md:p-10 max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground font-medium mt-1">
            Customize your studio appearance and manage your account.
          </p>
        </div>

        <section className="bg-card border rounded-3xl p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-lg font-black">Studio Appearance</h2>
            <p className="text-xs text-muted-foreground font-medium">
              Choose Light, Dark, or match your system preference.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`flex flex-col items-center gap-2.5 p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                theme === "light"
                  ? "border-primary bg-primary/5"
                  : "border-transparent bg-muted/50 hover:bg-muted"
              }`}
            >
              <div className="p-3 rounded-full bg-amber-100 text-amber-600">
                <Sun className="h-5 w-5" />
              </div>
              <span className="text-sm font-extrabold">Light</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`flex flex-col items-center gap-2.5 p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                theme === "dark"
                  ? "border-primary bg-primary/5"
                  : "border-transparent bg-muted/50 hover:bg-muted"
              }`}
            >
              <div className="p-3 rounded-full bg-slate-800 text-slate-100">
                <Moon className="h-5 w-5" />
              </div>
              <span className="text-sm font-extrabold">Dark</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme("system")}
              className={`flex flex-col items-center gap-2.5 p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                theme === "system"
                  ? "border-primary bg-primary/5"
                  : "border-transparent bg-muted/50 hover:bg-muted"
              }`}
            >
              <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                <Monitor className="h-5 w-5" />
              </div>
              <span className="text-sm font-extrabold">System</span>
            </button>
          </div>
        </section>

        <section className="bg-card border rounded-3xl p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-black">Your Shareable Linktree URL</h2>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-secondary/60 border">
            <span className="text-sm font-bold truncate">{publicUrl}</span>
            <button
              type="button"
              onClick={copyUrl}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold cursor-pointer shrink-0"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied!" : "Copy URL"}</span>
            </button>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-destructive/10 text-destructive text-xs font-extrabold hover:bg-destructive/20 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Log out (@{username})</span>
            </button>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
