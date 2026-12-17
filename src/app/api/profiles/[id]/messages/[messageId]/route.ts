import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, notFound, route } from '@/lib/api';
import { canEditProfile, getProfileById, markMessageRead } from '@/lib/repo/profiles';
import { getDb } from '@/lib/db';

type Params = { params: Promise<{ id: string; messageId: string }> };

export const PATCH = route(async (_req: NextRequest, { params }: Params) => {
  const user = await requireSessionUser();
  const { id, messageId } = await params;
  const profile = getProfileById(id);
  if (!profile || !canEditProfile(user, profile)) return notFound();

  const row = getDb()
    .prepare('SELECT profile_id FROM contact_messages WHERE id = ?')
    .get(messageId) as { profile_id: string } | undefined;
  if (!row || row.profile_id !== id) return notFound();

  markMessageRead(messageId);
  return json({ ok: true });
});
