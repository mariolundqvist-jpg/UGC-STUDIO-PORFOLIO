import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, notFound, route, validationError } from '@/lib/api';
import {
  canEditProfile,
  deleteMedia,
  getMediaById,
  getProfileById,
  moveMedia,
  updateMedia,
} from '@/lib/repo/profiles';
import type { MediaItem, Profile, SessionUser } from '@/lib/types';
import { parse, mediaPatchSchema } from '@/lib/validation';

type Params = { params: Promise<{ id: string }> };

type Guard =
  | { ok: true; user: SessionUser; media: MediaItem; profile: Profile }
  | { ok: false };

async function guard(id: string): Promise<Guard> {
  const user = await requireSessionUser();
  const media = getMediaById(id);
  if (!media) return { ok: false };
  const profile = getProfileById(media.profileId);
  if (!profile || !canEditProfile(user, profile)) return { ok: false };
  return { ok: true, user, media, profile };
}

export const PATCH = route(async (req: NextRequest, { params }: Params) => {
  const { id } = await params;
  const g = await guard(id);
  if (!g.ok) return notFound();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }
  const result = parse(mediaPatchSchema, body);
  if (!result.ok) return validationError(result.errors);

  const data = result.data;
  if (data.action) {
    moveMedia(g.media.profileId, id, data.action === 'up' ? -1 : 1);
  }
  const { action: _action, ...patch } = data;
  if (Object.keys(patch).length) updateMedia(id, patch);

  return json({ media: getMediaById(id) });
});

export const DELETE = route(async (_req: NextRequest, { params }: Params) => {
  const { id } = await params;
  const g = await guard(id);
  if (!g.ok) return notFound();
  deleteMedia(id);
  return json({ ok: true });
});
