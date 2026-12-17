import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, notFound, route } from '@/lib/api';
import { canEditProfile, duplicateProfile, getProfileById } from '@/lib/repo/profiles';

type Params = { params: Promise<{ id: string }> };

/** Creates an unpublished copy of the portfolio (media files included). */
export const POST = route(async (_req: NextRequest, { params }: Params) => {
  const user = await requireSessionUser();
  const { id } = await params;
  const profile = getProfileById(id);
  if (!profile) return notFound();
  // Owner or managing agency may duplicate
  const allowed = profile.ownerUserId === user.id || profile.agencyUserId === user.id;
  if (!allowed && !canEditProfile(user, profile)) return notFound();

  const copy = duplicateProfile(id);
  if (!copy) return notFound();
  return json({ profile: copy }, 201);
});
