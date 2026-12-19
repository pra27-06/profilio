import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-background">
      <p className="text-5xl mb-3">🪻</p>
      <h1 className="text-4xl font-black mb-2">Page not found</h1>
      <p className="text-muted-foreground mb-6 font-medium">
        Oops! That page floated away.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold"
      >
        <ArrowLeft className="h-4 w-4" />
        Back Home
      </Link>
    </div>
  );
}
