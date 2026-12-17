import type {
  Completeness,
  DisplayStatus,
  MediaItem,
  Offering,
  Profile,
} from './types';

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function formatMoney(amount: number | null, currency = 'USD'): string {
  if (amount === null || Number.isNaN(amount)) return '';
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso.includes('T') ? iso : iso.replace(' ', 'T') + 'Z'));
  } catch {
    return iso;
  }
}

/** How complete is this portfolio? Drives the "incomplete / draft" badges. */
export function completeness(
  profile: Profile,
  media: MediaItem[],
  offerings: Offering[],
): Completeness {
  const publicMedia = media.filter((m) => m.isPublic);
  const checks = {
    photo: Boolean(profile.photo),
    intro: profile.intro.trim().length >= 40,
    bio: profile.bio.trim().length >= 120,
    media: publicMedia.length >= 3,
    languages: profile.languages.length >= 1,
    niches: profile.niches.length >= 1,
    offerings: offerings.length >= 1,
    contact: Boolean(profile.contactEmail.trim()),
  };
  const values = Object.values(checks);
  const score = Math.round((values.filter(Boolean).length / values.length) * 100);
  return { score, checks };
}

export function displayStatus(
  profile: Profile,
  comp: Completeness,
): DisplayStatus {
  if (profile.status === 'published') return 'published';
  return comp.score >= 75 ? 'draft' : 'incomplete';
}

export function statusColor(status: DisplayStatus): string {
  switch (status) {
    case 'published':
      return 'bg-brand-100 text-brand-700 border-brand-200';
    case 'draft':
      return 'bg-slate-100 text-slate-600 border-slate-200';
    default:
      return 'bg-amber-50 text-amber-700 border-amber-200';
  }
}

export const MEDIA_SECTIONS = ['ugc', 'demo', 'testimonials', 'app', 'ai', 'other'] as const;

export function sectionOrderKey(section: string): number {
  const order = ['ugc', 'demo', 'testimonials', 'app', 'ai', 'other'];
  const i = order.indexOf(section);
  return i === -1 ? order.length : i;
}

export function safeJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}
