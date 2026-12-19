import {
  Instagram,
  Linkedin,
  Github,
  Youtube,
  MessageCircle,
  Globe,
  Briefcase,
  Mail,
  Link2,
  AtSign,
} from "lucide-react";
import type { PlatformKey } from "@/lib/types";

export function PlatformIcon({
  platform,
  className = "h-5 w-5 text-white",
}: {
  platform: PlatformKey;
  className?: string;
}) {
  switch (platform) {
    case "instagram":
      return <Instagram className={className} />;
    case "linkedin":
      return <Linkedin className={className} />;
    case "github":
      return <Github className={className} />;
    case "youtube":
      return <Youtube className={className} />;
    case "reddit":
      return <MessageCircle className={className} />;
    case "twitter":
      return <AtSign className={className} />;
    case "website":
      return <Globe className={className} />;
    case "portfolio":
      return <Briefcase className={className} />;
    case "email":
      return <Mail className={className} />;
    default:
      return <Link2 className={className} />;
  }
}
