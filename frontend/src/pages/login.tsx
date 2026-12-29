import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { GoogleAuthButton } from "@/components/google-auth-button";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/toast";

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const { toast } = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    if (params.get("google_error")) {
      toast({
        title: "Google Sign-In did not complete",
        description: "Please try again or sign in with your username.",
        variant: "destructive",
      });
    }
  }, [searchString, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast({
        title: "Missing details",
        description: "Please enter both your username and password.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json();

      if (data.success && data.token && data.username) {
        login(data.token, data.username);
        toast({
          title: `Welcome back, @${data.username}! ✨`,
          description: "Your Linktree studio is ready.",
        });
        setLocation("/dashboard");
      } else {
        toast({
          title: "Login failed",
          description: data.message || "Invalid username or password.",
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
      <Link href="/" className="mb-8 hover:opacity-90 transition-opacity">
        <Logo height={40} />
      </Link>

      <div className="w-full max-w-md rounded-[2rem] bg-white/90 dark:bg-[#1a132c]/90 backdrop-blur-xl border border-purple-200/80 dark:border-purple-800/50 p-7 sm:p-9 shadow-xl shadow-purple-500/10">
        <div className="text-center mb-7 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100/80 dark:bg-purple-900/40 text-purple-700 dark:text-purple-200 text-xs font-extrabold mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Welcome back
          </div>
          <h1 className="text-3xl font-black tracking-tight">Sign in to Profilio</h1>
          <p className="text-sm text-muted-foreground font-medium">
            Manage, move, and share all your links ✨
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
              placeholder="yourusername"
              className="w-full h-11 px-4 rounded-xl border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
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
              placeholder="••••••••"
              className="w-full h-11 px-4 rounded-xl border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-extrabold text-sm shadow-md shadow-purple-500/20 hover:shadow-lg hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>Sign In</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-extrabold text-muted-foreground">OR</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <GoogleAuthButton label="Continue with Google" />

        <p className="mt-7 text-center text-sm text-muted-foreground font-medium">
          Don&apos;t have a page yet?{" "}
          <Link href="/register" className="text-primary font-extrabold hover:underline">
            Create one free
          </Link>
        </p>

        <p className="mt-4 text-center text-[11px] text-muted-foreground">
          All Ages · Family-Safe ·{" "}
          <Link href="/privacy" className="underline hover:text-foreground">Privacy</Link> ·{" "}
          <Link href="/terms" className="underline hover:text-foreground">Terms</Link> ·{" "}
          <Link href="/cookies" className="underline hover:text-foreground">Cookies</Link>
        </p>
      </div>
    </div>
  );
}
