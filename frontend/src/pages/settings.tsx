import { Monitor, Moon, Sun, LogOut, Copy, Check, Download, Trash2, ShieldCheck, Loader2, FolderLock, ArrowRight, Globe, Lock, RefreshCw, Users } from "lucide-react";
import { useEffect, useState } from "react";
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

  // Account Privacy state
  const [privacyLoading, setPrivacyLoading] = useState(true);
  const [privacySaving, setPrivacySaving] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [showInDiscover, setShowInDiscover] = useState(false);
  const [shareKey, setShareKey] = useState("");
  const [shareKeyExpiresAt, setShareKeyExpiresAt] = useState("");
  const [allowedViewers, setAllowedViewers] = useState("");
  const [expiryHours, setExpiryHours] = useState<number>(0);
  const [copiedFriend, setCopiedFriend] = useState(false);

  useEffect(() => {
    if (!username || !token) return;
    setPrivacyLoading(true);
    fetch(`/api/profile/${encodeURIComponent(username)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.profile) {
          setIsPrivate(Boolean(data.profile.isPrivate));
          setShowInDiscover(Boolean(data.profile.showInDiscover));
          setShareKey(data.profile.shareKey || "");
          setShareKeyExpiresAt(data.profile.shareKeyExpiresAt || "");
          setAllowedViewers(data.profile.allowedViewers || "");
        }
      })
      .catch(() => {
        // Non-blocking
      })
      .finally(() => setPrivacyLoading(false));
  }, [username, token]);

  const applyPrivacyUpdate = async (patch: {
    isPrivate?: boolean;
    showInDiscover?: boolean;
    allowedViewers?: string;
  }) => {
    if (!token) return;
    setPrivacySaving(true);
    try {
      const res = await fetch("/api/profile/privacy", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.privacy) {
        toast({
          title: "Could not update privacy",
          description: data.message || "Please try again.",
          variant: "destructive",
        });
        return;
      }
      setIsPrivate(Boolean(data.privacy.isPrivate));
      setShowInDiscover(Boolean(data.privacy.showInDiscover));
      setShareKey(data.privacy.shareKey || shareKey);
      setShareKeyExpiresAt(data.privacy.shareKeyExpiresAt || "");
      setAllowedViewers(data.privacy.allowedViewers || "");
      toast({
        title: data.privacy.isPrivate
          ? "Switched to Private Account 🔒"
          : "Switched to Public Account 🌍",
        description: data.privacy.isPrivate
          ? "Only you and invited friends can open your page."
          : "Anyone with your Profilio URL can view and copy your links.",
      });
    } catch {
      toast({
        title: "Privacy update error",
        description: "Could not reach the server.",
        variant: "destructive",
      });
    } finally {
      setPrivacySaving(false);
    }
  };

  const handleRotateFriendLink = async () => {
    if (!token) return;
    setPrivacySaving(true);
    try {
      const res = await fetch("/api/profile/regenerate-share-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ expiresInHours: expiryHours }),
      });
      const data = await res.json();
      if (data.success && data.shareKey) {
        setShareKey(data.shareKey);
        setShareKeyExpiresAt(data.shareKeyExpiresAt || "");
        toast({
          title: "New friend invite link ready!",
          description: data.shareKeyExpiresAt
            ? `Expires ${new Date(data.shareKeyExpiresAt).toLocaleString()}`
            : "Never expires until rotated.",
        });
      }
    } catch {
      toast({ title: "Could not rotate friend link", variant: "destructive" });
    } finally {
      setPrivacySaving(false);
    }
  };

  const publicUrl = `${window.location.origin}/p/${username}`;
  const friendShareUrl = shareKey ? `${publicUrl}?key=${encodeURIComponent(shareKey)}` : publicUrl;
  const activeShareUrl = isPrivate ? friendShareUrl : publicUrl;

  const copyUrl = async () => {
    await navigator.clipboard.writeText(activeShareUrl);
    setCopied(true);
    toast({
      title: isPrivate ? "Private Friend Link copied!" : "Public Link copied!",
      description: activeShareUrl,
    });
    setTimeout(() => setCopied(false), 1600);
  };

  const copyFriendInvite = async () => {
    await navigator.clipboard.writeText(friendShareUrl);
    setCopiedFriend(true);
    toast({ title: "Secret Friend Link copied! 🔒", description: friendShareUrl });
    setTimeout(() => setCopiedFriend(false), 1600);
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
            Control your account privacy, studio appearance, and personal data.
          </p>
        </div>

        {/* Account Privacy (Public <-> Private Conversion) */}
        <section className="bg-card border rounded-3xl p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black flex items-center gap-2">
                {isPrivate ? (
                  <Lock className="h-5 w-5 text-amber-500" />
                ) : (
                  <Globe className="h-5 w-5 text-emerald-500" />
                )}
                <span>Account Privacy</span>
              </h2>
              <p className="text-xs text-muted-foreground font-medium mt-0.5">
                Switch between Public and Private anytime—changes save immediately.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                isPrivate
                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                  : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
              }`}
            >
              {privacyLoading ? "Checking..." : isPrivate ? "Private (Friends Only)" : "Public Account"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              disabled={privacySaving || privacyLoading}
              onClick={() => applyPrivacyUpdate({ isPrivate: false })}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer disabled:opacity-60 ${
                !isPrivate
                  ? "border-emerald-500 bg-emerald-500/8 shadow-xs"
                  : "border-border bg-background hover:bg-muted/50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-black">
                  <Globe className="h-4 w-4 text-emerald-500" />
                  <span>Public Account</span>
                </div>
                {!isPrivate && (
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                    Active
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground font-medium mt-1.5 leading-relaxed">
                Anyone with your URL can open your Linktree, follow badges, and copy links.
              </p>
            </button>

            <button
              type="button"
              disabled={privacySaving || privacyLoading}
              onClick={() => applyPrivacyUpdate({ isPrivate: true, showInDiscover: false })}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer disabled:opacity-60 ${
                isPrivate
                  ? "border-amber-500 bg-amber-500/10 shadow-xs"
                  : "border-border bg-background hover:bg-muted/50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-black">
                  <Lock className="h-4 w-4 text-amber-500" />
                  <span>Private Account</span>
                </div>
                {isPrivate && (
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500 text-white">
                    Active
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground font-medium mt-1.5 leading-relaxed">
                Hidden from public visitors and Discover. Only you and invited friends can open it.
              </p>
            </button>
          </div>

          {!isPrivate ? (
            <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border bg-secondary/40 cursor-pointer">
              <div>
                <p className="text-xs font-black">List in &ldquo;See Other People&rdquo; (Discover)</p>
                <p className="text-[11px] text-muted-foreground font-medium">
                  Allow other visitors on the homepage to discover your public profile.
                </p>
              </div>
              <input
                type="checkbox"
                checked={showInDiscover}
                disabled={privacySaving}
                onChange={(e) =>
                  applyPrivacyUpdate({ isPrivate: false, showInDiscover: e.target.checked })
                }
                className="rounded accent-violet-600 w-4 h-4 shrink-0"
              />
            </label>
          ) : (
            <div className="rounded-2xl border border-amber-300/80 dark:border-amber-700/50 bg-amber-50/75 dark:bg-amber-950/25 p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-black text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" />
                    <span>Secret Friend Invite Link</span>
                  </p>
                  <p className="text-[11px] text-amber-800/80 dark:text-amber-200/75 font-medium mt-0.5">
                    {shareKeyExpiresAt
                      ? `Expires: ${new Date(shareKeyExpiresAt).toLocaleString()}`
                      : "Active until you click New Link."}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    value={expiryHours}
                    onChange={(e) => setExpiryHours(Number(e.target.value))}
                    aria-label="Friend invite link expiration"
                    className="h-8 px-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-white/90 dark:bg-black/40 text-[11px] font-bold"
                  >
                    <option value={0}>No expiry</option>
                    <option value={24}>24 hours</option>
                    <option value={168}>7 days</option>
                    <option value={720}>30 days</option>
                  </select>
                  <button
                    type="button"
                    disabled={privacySaving}
                    onClick={handleRotateFriendLink}
                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-white/85 dark:bg-black/30 text-[11px] font-extrabold hover:bg-white cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>New Link</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={friendShareUrl}
                  className="flex-1 h-9 px-3 rounded-xl border bg-white/90 dark:bg-black/40 text-xs font-mono truncate"
                />
                <button
                  type="button"
                  onClick={copyFriendInvite}
                  className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-amber-600 text-white text-xs font-extrabold cursor-pointer shrink-0"
                >
                  {copiedFriend ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedFriend ? "Copied!" : "Copy"}</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-extrabold text-amber-900 dark:text-amber-200">
                  Approved Friend Usernames (Optional, comma-separated)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={allowedViewers}
                    onChange={(e) => setAllowedViewers(e.target.value)}
                    placeholder="e.g. alice, john_doe"
                    className="flex-1 h-9 px-3 rounded-xl border bg-white/90 dark:bg-black/40 text-xs font-semibold"
                  />
                  <button
                    type="button"
                    disabled={privacySaving}
                    onClick={() => applyPrivacyUpdate({ isPrivate: true, allowedViewers })}
                    className="px-3.5 h-9 rounded-xl bg-amber-700 text-white text-xs font-extrabold cursor-pointer shrink-0"
                  >
                    Save Friends
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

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
          <h2 className="text-lg font-black">
            {isPrivate ? "Your Private Friend Invite URL" : "Your Shareable Linktree URL"}
          </h2>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-secondary/60 border">
            <span className="text-sm font-bold truncate">{activeShareUrl}</span>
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
