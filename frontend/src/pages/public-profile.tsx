import { useEffect, useState } from "react";
import { Link, useParams, useSearch } from "wouter";
import { ArrowLeft, Clock, Loader2, Lock, Sparkles, UserCheck } from "lucide-react";
import type { UserProfile } from "@/lib/types";
import { ProfileView } from "@/components/profile-view";
import { useAuth } from "@/lib/auth";

export default function PublicProfile() {
  const { username } = useParams<{ username: string }>();
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const friendKey = searchParams.get("key") || "";
  const initialGroup = searchParams.get("group") || "all";
  const { token } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPrivateLocked, setIsPrivateLocked] = useState(false);
  const [friendLinkExpired, setFriendLinkExpired] = useState(false);
  const [isOwnerViewingPrivate, setIsOwnerViewingPrivate] = useState(false);
  const [hasFriendAccess, setHasFriendAccess] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    setNotFound(false);
    setIsPrivateLocked(false);
    setFriendLinkExpired(false);
    setIsOwnerViewingPrivate(false);
    setHasFriendAccess(false);

    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const qs = friendKey ? `?key=${encodeURIComponent(friendKey)}` : "";
    fetch(`/api/profile/${encodeURIComponent(username)}${qs}`, { headers })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.isPrivate && !data.profile) {
          setIsPrivateLocked(true);
          setFriendLinkExpired(Boolean(data.friendLinkExpired));
        } else if (data.success && data.profile) {
          setProfile(data.profile);
          setIsOwnerViewingPrivate(Boolean(data.isPrivate && data.isOwner));
          setHasFriendAccess(Boolean(data.isPrivate && data.hasFriendAccess && !data.isOwner));
          if (!data.isOwner) {
            fetch(`/api/profile/${encodeURIComponent(username)}/view`, { method: "POST" }).catch(
              () => {}
            );
          }
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [username, token, friendKey]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm font-bold text-muted-foreground">Loading @{username}...</p>
      </div>
    );
  }

  if (isPrivateLocked) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-[radial-gradient(circle_at_20%_20%,#f3e8ff_0%,transparent_45%),radial-gradient(circle_at_80%_20%,#fce7f3_0%,transparent_45%)] bg-[#fcfaff] dark:bg-[#0e0a1a]">
        <div className="w-full max-w-md rounded-[2rem] bg-white/90 dark:bg-[#1a132c]/90 border border-purple-200/80 dark:border-purple-800/50 p-8 shadow-xl space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300 flex items-center justify-center mx-auto">
            {friendLinkExpired ? <Clock className="h-8 w-8" /> : <Lock className="h-8 w-8" />}
          </div>
          <h1 className="text-3xl font-black">
            {friendLinkExpired ? "Friend link expired" : "This profile is private"}
          </h1>
          <p className="text-sm text-muted-foreground font-medium leading-relaxed">
            {friendLinkExpired
              ? `The private share link from @${username} has expired. Ask them for a fresh link!`
              : `@${username} has enabled Private Mode. Only the owner and friends with an active share link can view it.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs font-extrabold shadow-md"
            >
              Sign in as owner or friend
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border bg-card text-xs font-extrabold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-[radial-gradient(circle_at_20%_20%,#f3e8ff_0%,transparent_45%),radial-gradient(circle_at_80%_20%,#fce7f3_0%,transparent_45%)] bg-[#fcfaff] dark:bg-[#0e0a1a]">
        <div className="w-16 h-16 rounded-3xl bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center mb-5 text-2xl">
          🌸
        </div>
        <h1 className="text-4xl font-black mb-2">Profile not found</h1>
        <p className="text-muted-foreground max-w-md mb-7 font-medium">
          Nobody has claimed <strong>@{username}</strong> yet—want to make it yours?
        </p>
        <Link
          href={`/register?username=${encodeURIComponent(username || "")}`}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white font-extrabold shadow-lg hover:scale-105 transition-all"
        >
          <Sparkles className="h-4 w-4" />
          <span>Claim @{username}</span>
        </Link>
      </div>
    );
  }

  return (
    <>
      {isOwnerViewingPrivate && (
        <div className="relative z-20 bg-amber-100 dark:bg-amber-950/90 border-b border-amber-300/70 dark:border-amber-800 px-4 py-2 text-center text-xs font-extrabold text-amber-900 dark:text-amber-200 flex items-center justify-center gap-2">
          <Lock className="h-3.5 w-3.5" />
          <span>Private Mode active — only you and friends with your active secret link can view this page.</span>
        </div>
      )}
      {hasFriendAccess && (
        <div className="relative z-20 bg-purple-100 dark:bg-purple-950/90 border-b border-purple-300/70 dark:border-purple-800 px-4 py-2 text-center text-xs font-extrabold text-purple-900 dark:text-purple-200 flex items-center justify-center gap-2">
          <UserCheck className="h-3.5 w-3.5" />
          <span>Shared Private Page — you have friend access to @{profile.username}&apos;s links.</span>
        </div>
      )}
      <ProfileView
        profile={profile}
        isOwnerPreview={isOwnerViewingPrivate}
        friendKey={friendKey}
        initialGroup={initialGroup}
      />
    </>
  );
}
