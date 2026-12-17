import { NextRequest } from 'next/server';
import { destroySession, hashPassword, requireSessionUser, verifyPassword } from '@/lib/auth';
import { json, route, validationError } from '@/lib/api';
import { deleteUserCascade, revokeAllSessions, updatePassword, updateUser } from '@/lib/repo/users';
import { parse, accountPatchSchema } from '@/lib/validation';
import { getDb } from '@/lib/db';

export const PATCH = route(async (req: NextRequest) => {
  const user = await requireSessionUser();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }
  const result = parse(accountPatchSchema, body);
  if (!result.ok) return validationError(result.errors);
  const data = result.data;

  if (data.password) {
    const row = getDb()
      .prepare('SELECT password_hash FROM users WHERE id = ?')
      .get(user.id) as { password_hash: string } | undefined;
    if (!row || !verifyPassword(data.password.current, row.password_hash)) {
      return validationError({ 'password.current': 'Current password is incorrect' });
    }
    updatePassword(user.id, hashPassword(data.password.next));
  }

  updateUser(user.id, {
    name: data.name,
    locale: data.locale,
    agency_name: data.agencyName === undefined ? undefined : data.agencyName,
    agency_description: data.agencyDescription === undefined ? undefined : data.agencyDescription,
    agency_website: data.agencyWebsite === undefined ? undefined : data.agencyWebsite,
    agency_logo: data.agencyLogo === undefined ? undefined : data.agencyLogo,
  });

  return json({ ok: true });
});

/** Deletes the account and all owned/managed portfolios (media files too). */
export const DELETE = route(async (req: NextRequest) => {
  const user = await requireSessionUser();
  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const confirm = (body as { confirm?: string }).confirm;
  if (!confirm || confirm.toLowerCase() !== user.email.toLowerCase()) {
    return validationError({ confirm: 'Confirmation does not match your email' });
  }

  deleteUserCascade(user.id);
  revokeAllSessions(user.id);
  await destroySession();
  return json({ ok: true });
});
