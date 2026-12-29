import { Monitor, Moon, Sun, LogOut, Copy, Check, Download, Trash2, ShieldCheck, Loader2, FolderLock, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/toast";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { username, token, logout } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const publicUrl = `${window.location.origin}/p/${username}`;

  const copyUrl = async () => {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    toast({ title: "Public Link copied!", description: publicUrl });
    setTimeout(() => setCopied(false), 1600);
  };

  const handleExportData = async () => {
    if (!token) return;
    setExporting(true);
    try {
      const res = await fetch("/api/profile/export/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast({
          title: "Export failed",
          description: data.error || "Could not export your data.",
          variant: "destructive",
        });
        return;
      }
      const blob = new Blob([JSON.stringify(data.export, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `profilio-${username || "account"}-export.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast({
        title: "Data exported!",
        description: "Your Profilio JSON backup was downloaded.",
      });
    } catch {
      toast({
        title: "Export error",
        description: "Could not reach the server.",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!token) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/auth/account", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast({
          title: "Delete failed",
          description: data.error || "Could not delete account.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Account deleted",
        description: "All your profile data has been permanently removed.",
      });
      logout();
    } catch {
      toast({
        title: "Delete error",
        description: "Could not reach the server.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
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
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-foreground text-xs font-extrabold hover:bg-secondary/80 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Log out (@{username})</span>
            </button>
          </div>
        </section>

        <section className="bg-card border rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-black flex items-center gap-2">
              <FolderLock className="h-5 w-5 text-primary" />
              <span>Personal Document Vault</span>
            </h2>
            <p className="text-xs text-muted-foreground font-medium">
              Privately store &amp; access your Signature, PAN Card, ID Card, Resume, and personal materials anytime—never shared publicly.
            </p>
          </div>
          <Link
            href="/vault"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs font-extrabold shadow-sm hover:opacity-95 transition shrink-0"
          >
            <span>Open Personal Vault</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>

        <section className="bg-card border rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-lg font-black flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <span>Privacy, Data Export &amp; Account</span>
              </h2>
              <p className="text-xs text-muted-foreground font-medium mt-0.5">
                Download a portable copy of your profile &amp; links anytime, or permanently delete your account.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground">
              <Link href="/privacy" className="hover:text-foreground underline">Privacy</Link>
              <Link href="/terms" className="hover:text-foreground underline">Terms</Link>
              <Link href="/cookies" className="hover:text-foreground underline">Cookies</Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleExportData}
              disabled={exporting}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border bg-background hover:bg-secondary text-xs font-extrabold cursor-pointer disabled:opacity-60"
            >
              {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4 text-primary" />}
              <span>{exporting ? "Exporting..." : "Export My Data (JSON)"}</span>
            </button>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-destructive/10 text-destructive text-xs font-extrabold hover:bg-destructive/20 transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete My Account</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl border border-destructive/40 bg-destructive/5">
                <span className="text-xs font-bold text-destructive px-1">
                  Permanently delete @{username}?
                </span>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-destructive text-destructive-foreground text-xs font-extrabold cursor-pointer disabled:opacity-60"
                >
                  {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  <span>Yes, Delete Forever</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-1.5 rounded-xl border bg-background text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
