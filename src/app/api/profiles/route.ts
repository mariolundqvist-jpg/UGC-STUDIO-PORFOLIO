import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, route, validationError } from '@/lib/api';
import { createProfile, listProfilesForUser } from '@/lib/repo/profiles';
import { z } from 'zod';
import { parse } from '@/lib/validation';

const createSchema = z.object({
  displayName: z.string().trim().min(1).max(100).optional(),
  location: z.string().trim().max(120).optional(),
});

export const GET = route(async () => {
  const user = await requireSessionUser();
  return json({ profiles: listProfilesForUser(user) });
});

export const POST = route(async (req: NextRequest) => {
  const user = await requireSessionUser();
  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const parsed = parse(createSchema, body);
  if (!parsed.ok) return validationError(parsed.errors);

  const profile = createProfile({
    ownerUserId: user.id,
    agencyUserId: user.role === 'agency' ? user.id : null,
    displayName: parsed.data.displayName || user.name,
    location: parsed.data.location,
    contactEmail: user.email,
  });
  return json({ profile }, 201);
});
