import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { getOrigin, json, notFound, route, validationError } from '@/lib/api';
import { canEditProfile, getProfileById } from '@/lib/repo/profiles';
import { hasEntitlement, startCheckout } from '@/lib/payments';
import { parse, checkoutSchema } from '@/lib/validation';

export const POST = route(async (req: NextRequest) => {
  const user = await requireSessionUser();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }
  const result = parse(checkoutSchema, body);
  if (!result.ok) return validationError(result.errors);

  const profile = getProfileById(result.data.profileId);
  if (!profile) return notFound();
  if (!canEditProfile(user, profile)) return notFound();

  if (hasEntitlement(profile.id)) {
    return json({ mode: 'already_paid' });
  }

  const origin = await getOrigin();
  const checkout = await startCheckout(user, profile, origin);
  return json(checkout);
});
