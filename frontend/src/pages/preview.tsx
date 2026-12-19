import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Edit3, ExternalLink, Loader2 } from "lucide-react";
import { AppLayout } from "@/components/layout";
import { ProfileView } from "@/components/profile-view";
import { useAuth } from "@/lib/auth";
import type { UserProfile } from "@/lib/types";

export default function Preview() {
  const { username, token } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!username) return;
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    fetch(`/api/profile/${encodeURIComponent(username)}`, { headers })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.profile) setProfile(data.profile);
      })
      .finally(() => setLoading(false));
  }, [username, token]);

  return (
    <AppLayout>
      <div className="relative min-h-screen flex flex-col">
        <div className="sticky top-4 z-40 mx-auto mt-4 flex items-center gap-2 p-2 rounded-full bg-white/90 dark:bg-[#1a132c]/90 backdrop-blur-md border shadow-lg">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold hover:bg-secondary transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </Link>
          <span className="h-4 w-px bg-border" />
          <span className="px-2 text-xs font-bold text-muted-foreground flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Preview Mode
          </span>
          <span className="h-4 w-px bg-border" />
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-secondary text-foreground hover:opacity-90"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit</span>
          </Link>
          <Link
            href={`/p/${username}`}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-extrabold bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow-xs"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Public URL</span>
          </Link>
        </div>

        <div className="flex-1 p-4 sm:p-8">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : profile ? (
            <div className="max-w-3xl mx-auto rounded-[2.25rem] overflow-hidden border shadow-2xl">
              <ProfileView profile={profile} isOwnerPreview compact />
            </div>
          ) : (
            <div className="text-center py-20 text-muted-foreground font-bold">
              Profile not found.
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
