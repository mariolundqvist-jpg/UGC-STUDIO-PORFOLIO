import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, notFound, route, validationError } from '@/lib/api';
import {
  canEditProfile,
  getProfileDetail,
  getProfileById,
  replaceOfferings,
  slugAvailable,
  updateProfile,
} from '@/lib/repo/profiles';
import { deleteProfile } from '@/lib/repo/profiles';
import { parse, profilePatchSchema } from '@/lib/validation';

type Params = { params: Promise<{ id: string }> };

export const GET = route(async (_req: NextRequest, { params }: Params) => {
  const user = await requireSessionUser();
  const { id } = await params;
  const profile = getProfileById(id);
  if (!profile) return notFound();
  if (!canEditProfile(user, profile)) return notFound();
  return json(getProfileDetail(id));
});

export const PATCH = route(async (req: NextRequest, { params }: Params) => {
  const user = await requireSessionUser();
  const { id } = await params;
  const profile = getProfileById(id);
  if (!profile) return notFound();
  if (!canEditProfile(user, profile)) return notFound();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }
  const result = parse(profilePatchSchema, body);
  if (!result.ok) return validationError(result.errors);

  const data = result.data;

  if (data.slug && data.slug !== profile.slug && !slugAvailable(data.slug, profile.id)) {
    return validationError({ slug: 'That link address is already taken. Try another.' });
  }

  const { offerings, ...profileFields } = data;
  const updated = updateProfile(id, profileFields);
  if (offerings) replaceOfferings(id, offerings);

  return json({ profile: updated, detail: getProfileDetail(id) });
});

export const DELETE = route(async (_req: NextRequest, { params }: Params) => {
  const user = await requireSessionUser();
  const { id } = await params;
  const profile = getProfileById(id);
  if (!profile) return notFound();
  // Only the owner or the managing agency may delete a portfolio.
  const isOwner = profile.ownerUserId === user.id;
  const isAgency = profile.agencyUserId === user.id;
  if (!isOwner && !isAgency) return notFound();

  deleteProfile(id);
  return json({ ok: true });
});
