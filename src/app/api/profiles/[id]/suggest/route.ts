import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, notFound, route, validationError } from '@/lib/api';
import { suggestCopy, type SuggestField } from '@/lib/ai';
import { canEditProfile, getProfileById, listMedia } from '@/lib/repo/profiles';
import { z } from 'zod';
import { parse } from '@/lib/validation';

type Params = { params: Promise<{ id: string }> };

const suggestSchema = z.object({
  field: z.enum(['headline', 'intro', 'bio']),
  variant: z.number().int().min(0).max(50).default(0),
});

export const POST = route(async (req: NextRequest, { params }: Params) => {
  const user = await requireSessionUser();
  const { id } = await params;
  const profile = getProfileById(id);
  if (!profile) return notFound();
  if (!canEditProfile(user, profile)) return notFound();

  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const result = parse(suggestSchema, body);
  if (!result.ok) return validationError(result.errors);

  const mediaCount = listMedia(id, true).length;
  const out = await suggestCopy(
    profile,
    mediaCount,
    result.data.field as SuggestField,
    result.data.variant,
    user.locale,
  );
  return json(out);
});
