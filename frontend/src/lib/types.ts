export type PlatformKey =
  | "instagram"
  | "linkedin"
  | "github"
  | "youtube"
  | "reddit"
  | "twitter"
  | "website"
  | "portfolio"
  | "email"
  | "custom";

export type PageThemeKey =
  | "lavender"
  | "creator"
  | "anime"
  | "gta6"
  | "doom"
  | "blush"
  | "sky"
  | "matcha"
  | "cyberpunk"
  | "midnight";

export type LinkGroupKey = "all" | "work" | "social" | "creator" | "shop";

export interface SocialStats {
  youtubeSubscribers?: string;
  websiteVisitors?: string;
  instagramFollowers?: string;
  githubFollowers?: string;
  customStatLabel?: string;
  customStatValue?: string;
}

export interface ConnectedApps {
  githubHandle?: string;
  youtubeHandle?: string;
  instagramHandle?: string;
  instagramAccessToken?: string;
  redditHandle?: string;
  autoSyncFollowers?: boolean;
  lastSyncedAt?: string;
}

export interface VaultSnippet {
  id: string;
  label: string;
  content: string;
  category: string;
  shareWithFriends: boolean;
  position: number;
}

export interface ProfileLinkItem {
  id: string;
  title: string;
  url: string;
  platform: PlatformKey;
  badgeText?: string;
  linkGroup?: LinkGroupKey;
  faviconUrl?: string;
  startsAt?: string;
  expiresAt?: string;
  clicks?: number;
  copies?: number;
  enabled: boolean;
  position: number;
}

export interface UserProfile {
  username: string;
  name: string;
  bio: string;
  tagline?: string;
  profileImage: string;
  pageTheme: PageThemeKey;
  profileViews?: number;
  isPrivate?: boolean;
  showInDiscover?: boolean;
  showFollowersPublic?: boolean;
  shareKey?: string;
  shareKeyExpiresAt?: string;
  allowedViewers?: string;
  socialStats?: SocialStats;
  connectedApps?: ConnectedApps;
  vaultSnippets?: VaultSnippet[];
  items: ProfileLinkItem[];
  instagram?: string;
  linkedin?: string;
  github?: string;
  youtube?: string;
  reddit?: string;
  website1?: string;
  website2?: string;
}

export interface DiscoverCreator {
  username: string;
  name: string;
  bio: string;
  tagline?: string;
  profileImage: string;
  pageTheme: PageThemeKey;
  profileViews: number;
  linkCount: number;
  socialStats?: SocialStats;
  isSample?: boolean;
}
