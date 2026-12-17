import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, route, validationError } from '@/lib/api';
import { createInvite, listInvitesForAgency } from '@/lib/repo/users';
import { getProfileById } from '@/lib/repo/profiles';
import { getDb } from '@/lib/db';
import { parse, inviteSchema } from '@/lib/validation';

export const GET = route(async () => {
  const user = await requireSessionUser();
  if (user.role !== 'agency') return json({ error: 'needAgency' }, 403);
  return json({ invites: listInvitesForAgency(user.id) });
});

/**
 * POST { email, profileId? }
 * - If a user with that email already exists → immediate editor access.
 * - Otherwise → a pending invite; the creator gets access after signing up.
 */
export const POST = route(async (req: NextRequest) => {
  const user = await requireSessionUser();
  if (user.role !== 'agency') return json({ error: 'needAgency' }, 403);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }
  const result = parse(inviteSchema, body);
  if (!result.ok) return validationError(result.errors);

  const email = result.data.email.toLowerCase();
  const db = getDb();

  const profileId =
    typeof (body as { profileId?: string }).profileId === 'string'
      ? (body as { profileId: string }).profileId
      : null;
  if (profileId) {
    const profile = getProfileById(profileId);
    if (!profile || profile.agencyUserId !== user.id) {
      return json({ error: 'notFound' }, 404);
    }
  }

  const existing = db
    .prepare('SELECT id FROM users WHERE email = ? AND deleted_at IS NULL')
    .get(email) as { id: string } | undefined;

  if (existing) {
    // Attach right away as editor (or owner if the profile is unclaimed)
    if (profileId) {
      const profile = getProfileById(profileId);
      if (profile && !profile.ownerUserId) {
        db.prepare("UPDATE profiles SET owner_user_id = ? WHERE id = ?").run(existing.id, profileId);
        db.prepare(
          `INSERT INTO profile_members (profile_id, user_id, role) VALUES (?, ?, 'owner')
           ON CONFLICT(profile_id, user_id) DO UPDATE SET role = 'owner'`,
        ).run(profileId, existing.id);
      } else {
        db.prepare(
          `INSERT OR IGNORE INTO profile_members (profile_id, user_id, role) VALUES (?, ?, 'editor')`,
        ).run(profileId, existing.id);
      }
    } else {
      // No specific profile: nothing to attach yet — create a pending invite anyway
      const invite = createInvite({ agencyUserId: user.id, email, profileId: null });
      return json({ attached: false, invite });
    }
    return json({ attached: true });
  }

  const invite = createInvite({ agencyUserId: user.id, email, profileId });
  return json({ attached: false, invite });
});

export const DELETE = route(async (req: NextRequest) => {
  const user = await requireSessionUser();
  if (user.role !== 'agency') return json({ error: 'needAgency' }, 403);
  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  if (!id) return validationError({ id: 'Missing id' });
  const row = getDb()
    .prepare('SELECT agency_user_id FROM invites WHERE id = ?')
    .get(id) as { agency_user_id: string } | undefined;
  if (!row || row.agency_user_id !== user.id) return json({ error: 'notFound' }, 404);
  getDb().prepare("UPDATE invites SET status = 'revoked' WHERE id = ?").run(id);
  return json({ ok: true });
});
