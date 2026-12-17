import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, notFound, route } from '@/lib/api';
import { canEditProfile, getProfileById, setProfileStatus } from '@/lib/repo/profiles';
import { hasEntitlement } from '@/lib/payments';

type Params = { params: Promise<{ id: string }> };

export const POST = route(async (_req: NextRequest, { params }: Params) => {
  const user = await requireSessionUser();
  const { id } = await params;
  const profile = getProfileById(id);
  if (!profile) return notFound();
  if (!canEditProfile(user, profile)) return notFound();

  if (!hasEntitlement(id)) {
    return json({ error: 'paymentRequired' }, 402);
  }
  const updated = setProfileStatus(id, 'published');
  return json({ profile: updated });
});

export const DELETE = route(async (_req: NextRequest, { params }: Params) => {
  const user = await requireSessionUser();
  const { id } = await params;
  const profile = getProfileById(id);
  if (!profile) return notFound();
  if (!canEditProfile(user, profile)) return notFound();

  const updated = setProfileStatus(id, 'draft');
  return json({ profile: updated });
});
