import crypto from 'node:crypto';
import { getDb, newId } from './db';

/**
 * Password reset tokens (email delivery is not configured in this MVP, so the
 * reset link is shown to be copied manually — same honest pattern as invites).
 */
export function createPasswordReset(email: string): { token: string; name: string } | null {
  const db = getDb();
  const user = db
    .prepare('SELECT id, name FROM users WHERE email = ? AND deleted_at IS NULL')
    .get(email.trim().toLowerCase()) as { id: string; name: string } | undefined;
  if (!user) return null;

  const token = crypto.randomBytes(24).toString('base64url');
  const expiresAt = new Date(Date.now() + 3600_000).toISOString(); // 1 hour
  db.prepare(
    `INSERT INTO password_resets (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)`,
  ).run(newId('rst'), user.id, token, expiresAt);
  return { token, name: user.name };
}

export function consumePasswordReset(token: string): { userId: string } | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, user_id, expires_at, used FROM password_resets WHERE token = ?`,
    )
    .get(token) as
    | { id: string; user_id: string; expires_at: string; used: number }
    | undefined;
  if (!row || row.used === 1) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;

  db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(row.id);
  // invalidate any other outstanding resets for this user
  db.prepare('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0').run(row.user_id);
  return { userId: row.user_id };
}
