import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, Globe, Loader2, Lock, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { GoogleAuthButton } from "@/components/google-auth-button";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/toast";

export default function Register() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const { toast } = useToast();

  const initialUsername = new URLSearchParams(searchString).get("username") || "";
  const [username, setUsername] = useState(initialUsername);
  const [password, setPassword] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = username.trim();

    if (cleaned.length < 3 || !/^[a-zA-Z0-9_.-]+$/.test(cleaned)) {
      toast({
        title: "Invalid username",
        description: "Use 3-30 characters (letters, numbers, _, ., -).",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Password too short",
        description: "Please use at least 6 characters.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: cleaned, password, isPrivate }),
      });
      const data = await res.json();

      if (data.success) {
        if (data.token && data.username) {
          login(data.token, data.username);
          toast({
            title: "Your Profilio is ready! 🎉",
            description: isPrivate
              ? "Private Vault mode enabled—only you can view your links."
              : "Public Linktree mode enabled—ready to share!",
          });
          setLocation("/dashboard");
        } else {
          toast({
            title: "Account created!",
            description: "You can now log in.",
          });
          setLocation("/login");
        }
      } else {
        toast({
          title: "Could not register",
          description: data.message || "Try another username.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Connection error",
        description: "Could not reach the server. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-5 bg-[radial-gradient(circle_at_15%_15%,#f3e8ff_0%,transparent_45%),radial-gradient(circle_at_85%_25%,#fce7f3_0%,transparent_45%)] bg-[#fcfaff] dark:bg-[#0e0a1a]">
      <Link href="/" className="mb-7 hover:opacity-90 transition-opacity">
        <Logo height={40} />
      </Link>

      <div className="w-full max-w-md rounded-[2rem] bg-white/90 dark:bg-[#1a132c]/90 backdrop-blur-xl border border-purple-200/80 dark:border-purple-800/50 p-7 sm:p-9 shadow-xl shadow-purple-500/10">
        <div className="text-center mb-6 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-100/80 dark:bg-pink-900/40 text-pink-700 dark:text-pink-200 text-xs font-extrabold mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Public or Private
          </div>
          <h1 className="text-3xl font-black tracking-tight">Create your page</h1>
          <p className="text-sm text-muted-foreground font-medium">
            Choose to share publicly or keep it private just for yourself 🌸
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="username" className="block text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="yourname"
              className="w-full h-11 px-4 rounded-xl border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <p className="text-xs text-muted-foreground font-medium">
              Your link URL:{" "}
              <span className="font-extrabold text-primary">
                /p/{username.trim() || "yourname"}
              </span>
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full h-11 px-4 rounded-xl border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          {/* Privacy Option right at creation */}
          <div className="space-y-1.5">
            <span className="block text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
              Page Privacy
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIsPrivate(false)}
                className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                  !isPrivate
                    ? "border-primary bg-primary/5 shadow-xs"
                    : "border-border bg-background/60 hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-black">
                  <Globe className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Public</span>
                </div>
                <p className="text-[11px] text-muted-foreground font-medium mt-0.5 leading-snug">
                  Anyone with your URL can view &amp; copy (can switch anytime)
                </p>
              </button>

              <button
                type="button"
                onClick={() => setIsPrivate(true)}
                className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                  isPrivate
                    ? "border-amber-500 bg-amber-500/10 shadow-xs"
                    : "border-border bg-background/60 hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-black">
                  <Lock className="h-3.5 w-3.5 text-amber-500" />
                  <span>Private</span>
                </div>
                <p className="text-[11px] text-muted-foreground font-medium mt-0.5 leading-snug">
                  Hidden from public — only you &amp; invited friends can view
                </p>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-1 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-extrabold text-sm shadow-md shadow-purple-500/20 hover:shadow-lg hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>Create My Profilio</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-extrabold text-muted-foreground">OR</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <GoogleAuthButton label="Sign up with Google" isPrivate={isPrivate} />

        <p className="mt-6 text-center text-sm text-muted-foreground font-medium">
          Already have an account?{" "}
          <Link href="/login" className="text-primary font-extrabold hover:underline">
            Sign in
          </Link>
        </p>

        <p className="mt-4 text-center text-[11px] text-muted-foreground">
          By signing up you agree to keep links family-safe (no 18+ content).{" "}
          <Link href="/privacy" className="underline hover:text-foreground">Privacy</Link> ·{" "}
          <Link href="/terms" className="underline hover:text-foreground">Terms</Link> ·{" "}
          <Link href="/cookies" className="underline hover:text-foreground">Cookies</Link>
        </p>
      </div>
    </div>
  );
}
