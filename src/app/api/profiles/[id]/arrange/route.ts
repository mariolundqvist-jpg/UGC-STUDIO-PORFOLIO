import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, notFound, route } from '@/lib/api';
import { arrangeProfile } from '@/lib/ai';
import { canEditProfile, getProfileById, getProfileDetail } from '@/lib/repo/profiles';
import { paymentMode } from '@/lib/payments';

type Params = { params: Promise<{ id: string }> };

/**
 * Runs the auto-arrange engine (or LLM, when AI_API_KEY is configured).
 * Returns which mode actually ran — the UI shows it to the user.
 */
export const POST = route(async (_req: NextRequest, { params }: Params) => {
  const user = await requireSessionUser();
  const { id } = await params;
  const profile = getProfileById(id);
  if (!profile) return notFound();
  if (!canEditProfile(user, profile)) return notFound();

  const result = await arrangeProfile(id, user.locale);
  return json({
    ...result,
    aiConfigured: Boolean(process.env.AI_API_KEY),
    paymentMode: paymentMode(),
    detail: getProfileDetail(id),
  });
});
