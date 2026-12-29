import { useState } from "react";
import { Loader2, X, KeyRound } from "lucide-react";

interface GoogleAuthButtonProps {
  label?: string;
  isPrivate?: boolean;
}

export function GoogleAuthButton({ label = "Continue with Google", isPrivate = false }: GoogleAuthButtonProps) {
  const [checking, setChecking] = useState(false);
  const [setupInfo, setSetupInfo] = useState<{ callbackUrl: string } | null>(null);

  const handleGoogleClick = async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/auth/google/status");
      const data = await res.json();
      if (data.configured) {
        window.location.href = `/api/auth/google?isPrivate=${isPrivate ? "1" : "0"}`;
        return;
      }
      setSetupInfo({
        callbackUrl: data.callbackUrl || `${window.location.origin}/api/auth/google/callback`,
      });
    } catch {
      setSetupInfo({
        callbackUrl: `${window.location.origin}/api/auth/google/callback`,
      });
    } finally {
      setChecking(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={checking}
        className="w-full h-12 rounded-xl border-2 border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-white/5 hover:bg-purple-50/70 dark:hover:bg-white/10 text-sm font-extrabold flex items-center justify-center gap-2.5 transition-all cursor-pointer active:scale-[0.99] disabled:opacity-60"
      >
        {checking ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        )}
        <span>{label}</span>
      </button>

      {setupInfo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-soft-pop"
          onClick={() => setSetupInfo(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-white dark:bg-[#1a132c] border border-purple-200 dark:border-purple-800/60 p-6 shadow-2xl space-y-4 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSetupInfo(null)}
              aria-label="Close"
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-900/50 text-primary flex items-center justify-center">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-black">Google OAuth Setup</h3>
                <p className="text-xs text-muted-foreground font-semibold">
                  One quick step to enable live Google Sign-In
                </p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed font-medium">
              Add your Google Cloud OAuth 2.0 Client ID and Secret to{" "}
              <code className="px-1.5 py-0.5 rounded bg-muted font-bold">backend/.env</code> and
              restart the server:
            </p>

            <pre className="p-3 rounded-xl bg-muted text-[11px] font-mono overflow-x-auto leading-relaxed">
{`GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret`}
            </pre>

            <div className="text-xs space-y-1">
              <p className="font-bold text-foreground">Authorized Redirect URI:</p>
              <code className="block p-2 rounded-lg bg-secondary text-[11px] font-mono break-all">
                {setupInfo.callbackUrl}
              </code>
            </div>

            <button
              type="button"
              onClick={() => setSetupInfo(null)}
              className="w-full h-10 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold cursor-pointer"
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </>
  );
}
