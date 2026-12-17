import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, route, validationError } from '@/lib/api';
import {
  createProfile,
  listMedia,
  listOfferings,
  listProfilesForAgency,
} from '@/lib/repo/profiles';
import { completeness, displayStatus } from '@/lib/utils';
import { parse, agencyCreateSchema } from '@/lib/validation';
import { getDb } from '@/lib/db';

export interface CreatorRow {
  id: string;
  slug: string;
  displayName: string;
  headline: string;
  location: string;
  status: string;
  display: string;
  score: number;
  languages: string[];
  niches: string[];
  mediaCount: number;
  videoCount: number;
  imageCount: number;
  sections: string[];
  ownerEmail: string | null;
  featuredOnRoster: boolean;
  updatedAt: string;
  pendingInvite: string | null;
}

/** GET /api/agency/creators?q=&language=&niche=&location=&type= */
export const GET = route(async (req: NextRequest) => {
  const user = await requireSessionUser();
  if (user.role !== 'agency') return json({ error: 'needAgency' }, 403);

  const profiles = listProfilesForAgency(user.id);
  const url = new URL(req.url);
  const q = (url.searchParams.get('q') || '').toLowerCase().trim();
  const language = url.searchParams.get('language') || '';
  const niche = url.searchParams.get('niche') || '';
  const location = url.searchParams.get('location') || '';
  const type = url.searchParams.get('type') || '';

  const db = getDb();
  const rows: CreatorRow[] = profiles.map((profile) => {
    const media = listMedia(profile.id);
    const offerings = listOfferings(profile.id);
    const comp = completeness(profile, media, offerings);

    const ownerRow = profile.ownerUserId
      ? (db.prepare('SELECT email FROM users WHERE id = ?').get(profile.ownerUserId) as
          | { email: string }
          | undefined)
      : undefined;

    const inviteRow = !profile.ownerUserId
      ? (db
          .prepare(
            "SELECT email FROM invites WHERE profile_id = ? AND status = 'pending' ORDER BY created_at DESC LIMIT 1",
          )
          .get(profile.id) as { email: string } | undefined)
      : undefined;

    return {
      id: profile.id,
      slug: profile.slug,
      displayName: profile.displayName,
      headline: profile.headline,
      location: profile.location,
      status: profile.status,
      display: displayStatus(profile, comp),
      score: comp.score,
      languages: profile.languages,
      niches: profile.niches,
      mediaCount: media.length,
      videoCount: media.filter((m) => m.kind === 'video').length,
      imageCount: media.filter((m) => m.kind === 'image').length,
      sections: [...new Set(media.map((m) => m.section))],
      ownerEmail: ownerRow?.email ?? null,
      featuredOnRoster: profile.featuredOnRoster,
      updatedAt: profile.updatedAt,
      pendingInvite: inviteRow?.email ?? null,
    };
  });

  const filtered = rows.filter((r) => {
    if (q) {
      const hay = `${r.displayName} ${r.headline} ${r.location} ${r.ownerEmail ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (language && !r.languages.includes(language)) return false;
    if (niche && !r.niches.includes(niche)) return false;
    if (location && !r.location.toLowerCase().includes(location.toLowerCase())) return false;
    if (type === 'video' && r.videoCount === 0) return false;
    if (type === 'image' && r.imageCount === 0) return false;
    return true;
  });

  return json({ creators: filtered, total: rows.length });
});

export const POST = route(async (req: NextRequest) => {
  const user = await requireSessionUser();
  if (user.role !== 'agency') return json({ error: 'needAgency' }, 403);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }
  const result = parse(agencyCreateSchema, body);
  if (!result.ok) return validationError(result.errors);

  const profile = createProfile({
    ownerUserId: null,
    agencyUserId: user.id,
    displayName: result.data.displayName,
    location: result.data.location,
    contactEmail: user.email,
  });
  return json({ profile }, 201);
});
