// Shared domain types (mapped from SQLite rows in lib/repo/*)

export type Role = 'creator' | 'agency';
export type Locale = 'en' | 'sv';
export type ProfileStatus = 'draft' | 'published';
export type ContactMode = 'email' | 'form';
export type MediaSection = 'ugc' | 'demo' | 'testimonials' | 'app' | 'ai' | 'other';
export type MediaKind = 'video' | 'image';
export type MediaSource = 'upload' | 'url';
export type OfferingKind = 'service' | 'package';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  locale: Locale;
  agencyName: string | null;
  agencySlug: string | null;
  agencyDescription: string | null;
  agencyWebsite: string | null;
  agencyLogo: string | null;
  createdAt: string;
}

export interface SessionUser extends User {}

export interface SocialLink {
  platform: string;
  url: string;
}

export interface Profile {
  id: string;
  slug: string;
  ownerUserId: string | null;
  agencyUserId: string | null;
  displayName: string;
  headline: string;
  location: string;
  intro: string;
  bio: string;
  photo: string;
  languages: string[];
  niches: string[];
  socials: SocialLink[];
  contactEmail: string;
  contactMode: ContactMode;
  status: ProfileStatus;
  showAiSection: boolean;
  featuredOnRoster: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface MediaItem {
  id: string;
  profileId: string;
  section: MediaSection;
  kind: MediaKind;
  title: string;
  description: string;
  platform: string;
  campaignCategory: string;
  source: MediaSource;
  filePath: string | null;
  externalUrl: string | null;
  isPublic: boolean;
  position: number;
  createdAt: string;
}

export interface Offering {
  id: string;
  profileId: string;
  kind: OfferingKind;
  title: string;
  description: string;
  deliverables: string[];
  price: number | null;
  currency: string;
  highlighted: boolean;
  position: number;
}

export interface ContactMessage {
  id: string;
  profileId: string;
  senderName: string;
  senderEmail: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Payment {
  id: string;
  userId: string;
  profileId: string;
  amountCents: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed';
  provider: 'demo' | 'stripe';
  providerReference: string | null;
  createdAt: string;
}

export interface Invite {
  id: string;
  agencyUserId: string;
  email: string;
  token: string;
  profileId: string | null;
  status: 'pending' | 'accepted' | 'revoked';
  createdAt: string;
  expiresAt: string;
}

/** Full editor payload for one profile */
export interface ProfileDetail {
  profile: Profile;
  media: MediaItem[];
  offerings: Offering[];
  messages: ContactMessage[];
  hasPayment: boolean;
}

export type CompletenessCheckKey =
  | 'photo'
  | 'intro'
  | 'bio'
  | 'media'
  | 'languages'
  | 'niches'
  | 'offerings'
  | 'contact';

export interface Completeness {
  score: number; // 0..100
  checks: Record<CompletenessCheckKey, boolean>;
}

export type DisplayStatus = 'published' | 'draft' | 'incomplete';
