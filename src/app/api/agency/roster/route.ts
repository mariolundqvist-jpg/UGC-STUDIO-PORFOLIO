import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, route, validationError } from '@/lib/api';
import { getProfileById, setRosterFeatured } from '@/lib/repo/profiles';
import { z } from 'zod';
import { parse } from '@/lib/validation';

const schema = z.object({
  profileId: z.string().min(1),
  featured: z.boolean(),
});

/** Toggle whether a creator appears on the agency's public roster page. */
export const PATCH = route(async (req: NextRequest) => {
  const user = await requireSessionUser();
  if (user.role !== 'agency') return json({ error: 'needAgency' }, 403);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }
  const result = parse(schema, body);
  if (!result.ok) return validationError(result.errors);

  const profile = getProfileById(result.data.profileId);
  if (!profile || profile.agencyUserId !== user.id) return json({ error: 'notFound' }, 404);

  setRosterFeatured(profile.id, result.data.featured);
  return json({ ok: true, featured: result.data.featured });
});
