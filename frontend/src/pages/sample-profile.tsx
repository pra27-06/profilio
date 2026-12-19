import { Link, useParams } from "wouter";
import { ArrowLeft, Sparkles } from "lucide-react";
import { SAMPLE_SHOWCASE_PROFILES } from "@/lib/sample-profiles";
import { ProfileView } from "@/components/profile-view";

export default function SampleProfile() {
  const { username } = useParams<{ username: string }>();
  const sample = SAMPLE_SHOWCASE_PROFILES.find((p) => p.username === username);

  if (!sample) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-background">
        <h1 className="text-3xl font-black mb-2">Sample page not found</h1>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-xs font-extrabold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back Home
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 text-white px-4 py-2 text-center text-xs font-extrabold flex flex-wrap items-center justify-center gap-3">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          Sample Showcase Page ({sample.name})
        </span>
        <Link
          href="/"
          className="underline hover:opacity-90"
        >
          ← Back Home
        </Link>
        <Link
          href="/register"
          className="px-3 py-0.5 rounded-full bg-white text-purple-700 font-black hover:scale-105 transition-transform"
        >
          Make Yours Free
        </Link>
      </div>
      <ProfileView profile={sample} isOwnerPreview />
    </>
  );
}
