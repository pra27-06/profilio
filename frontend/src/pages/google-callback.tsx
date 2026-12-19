import { useEffect } from "react";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/toast";

export default function GoogleCallback() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    const params = new URLSearchParams(hash);
    const token = params.get("token");
    const username = params.get("username");

    if (token && username) {
      login(token, username);
      toast({
        title: `Signed in as @${username}! ✨`,
        description: "Welcome to your Profilio studio.",
      });
      setLocation("/dashboard");
    } else {
      toast({
        title: "Google Sign-In failed",
        description: "Could not complete Google authentication.",
        variant: "destructive",
      });
      setLocation("/login");
    }
  }, [login, setLocation, toast]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm font-bold text-muted-foreground">Completing Google Sign-In...</p>
    </div>
  );
}
