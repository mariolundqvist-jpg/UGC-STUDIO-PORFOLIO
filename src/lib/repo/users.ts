import fs from 'node:fs';
import path from 'node:path';
import { getDb, newId } from '../db';
import type { Invite, SessionUser, User } from '../types';
import { mapUser, type UserRow } from '../auth';
import { safeJson } from '../utils';

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export function getUserById(id: string): User | null {
  const row = getDb()
    .prepare('SELECT * FROM users WHERE id = ? AND deleted_at IS NULL')
    .get(id) as (UserRow & { password_hash: string }) | undefined;
  return row ? mapUser(row) : null;
}

export function updateUser(
  id: string,
  patch: Partial<{
    name: string;
    locale: string;
    agency_name: string | null;
    agency_description: string | null;
    agency_website: string | null;
    agency_logo: string | null;
  }>,
): void {
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue;
    sets.push(`${k} = ?`);
    values.push(v);
  }
  if (!sets.length) return;
  sets.push('updated_at = datetime(\'now\')');
  values.push(id);
  getDb().prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...values);
}

export function updatePassword(id: string, passwordHash: string): void {
  getDb()
    .prepare('UPDATE users SET password_hash = ?, updated_at = datetime(\'now\') WHERE id = ?')
    .run(passwordHash, id);
}

export function emailExists(email: string): boolean {
  return Boolean(
    getDb().prepare('SELECT 1 FROM users WHERE email = ? AND deleted_at IS NULL').get(email),
  );
}

/** Deletes the account and everything that belongs to it (portfolios, media files handled by caller). */
export function deleteUserCascade(userId: string): void {
  const db = getDb();
  const profileIds = db
    .prepare(
      'SELECT id FROM profiles WHERE owner_user_id = ? OR agency_user_id = ?',
    )
    .all(userId, userId) as { id: string }[];
  db.transaction(() => {
    for (const { id } of profileIds) deleteProfileFiles(id);
    db.prepare('DELETE FROM profiles WHERE owner_user_id = ? OR agency_user_id = ?').run(
      userId,
      userId,
    );
    db.prepare('DELETE FROM users WHERE id = ?').run(userId);
  })();
}

/** Best-effort removal of uploaded files belonging to a profile. */
export function deleteProfileFiles(profileId: string): void {
  try {
    const rows = getDb()
      .prepare("SELECT file_path FROM media WHERE profile_id = ? AND source = 'upload'")
      .all(profileId) as { file_path: string | null }[];
    const root = path.resolve('storage/uploads');
    for (const row of rows) {
      if (!row.file_path) continue;
      const abs = path.resolve(row.file_path);
      if (abs.startsWith(root)) fs.rmSync(abs, { force: true });
    }
    // profile photo (uploaded under storage/uploads as well)
    const profile = getDb()
      .prepare('SELECT photo FROM profiles WHERE id = ?')
      .get(profileId) as { photo: string | null } | undefined;
    if (profile?.photo?.startsWith('/api/photo/')) {
      const abs = path.resolve('storage/uploads', profile.photo.replace('/api/photo/', ''));
      if (abs.startsWith(root)) fs.rmSync(abs, { force: true });
    }
  } catch {
    // file cleanup is best-effort
  }
}

// ---------------------------------------------------------------------------
// Sessions / invites
// ---------------------------------------------------------------------------

export function revokeAllSessions(userId: string): void {
  getDb().prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
}

interface InviteRow {
  id: string;
  agency_user_id: string;
  email: string;
  token: string;
  profile_id: string | null;
  status: 'pending' | 'accepted' | 'revoked';
  created_at: string;
  expires_at: string;
}

function mapInvite(row: InviteRow): Invite {
  return {
    id: row.id,
    agencyUserId: row.agency_user_id,
    email: row.email,
    token: row.token,
    profileId: row.profile_id,
    status: row.status,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
}

export function createInvite(input: {
  agencyUserId: string;
  email: string;
  profileId?: string | null;
}): Invite {
  const token = newId('inv');
  const expiresAt = new Date(Date.now() + 14 * 86400_000).toISOString();
  getDb()
    .prepare(
      `INSERT INTO invites (id, agency_user_id, email, token, profile_id, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(newId(), input.agencyUserId, input.email.trim().toLowerCase(), token, input.profileId ?? null, expiresAt);
  return getInviteByToken(token)!;
}

export function getInviteByToken(token: string): Invite | null {
  const row = getDb().prepare('SELECT * FROM invites WHERE token = ?').get(token) as
    | InviteRow
    | undefined;
  if (!row) return null;
  if (row.status !== 'pending') return mapInvite(row);
  if (new Date(row.expires_at).getTime() < Date.now()) {
    getDb().prepare("UPDATE invites SET status = 'revoked' WHERE id = ?").run(row.id);
    return { ...mapInvite(row), status: 'revoked' };
  }
  return mapInvite(row);
}

export function pendingInvitesForEmail(email: string): Invite[] {
  const rows = getDb()
    .prepare(
      `SELECT * FROM invites WHERE email = ? AND status = 'pending' AND expires_at > datetime('now')`,
    )
    .all(email.trim().toLowerCase()) as InviteRow[];
  return rows.map(mapInvite);
}

export function listInvitesForAgency(agencyUserId: string): (Invite & { agencyName: string })[] {
  const rows = getDb()
    .prepare(
      `SELECT i.*, u.name AS agency_name FROM invites i
       JOIN users u ON u.id = i.agency_user_id
       WHERE i.agency_user_id = ? ORDER BY i.created_at DESC`,
    )
    .all(agencyUserId) as (InviteRow & { agency_name: string })[];
  return rows.map((r) => ({ ...mapInvite(r), agencyName: r.agency_name }));
}

/**
 * Attaches the accepting user to the invite:
 * - profile with no owner → user becomes owner + member
 * - otherwise → user becomes editor member
 */
export function acceptInvite(inviteId: string, userId: string, userEmail: string): { ok: boolean; error?: string } {
  const db = getDb();
  const invite = getInviteByToken(inviteId);
  if (!invite || invite.status !== 'pending') return { ok: false, error: 'invalid' };
  if (invite.email.toLowerCase() !== userEmail.toLowerCase()) return { ok: false, error: 'email' };

  db.transaction(() => {
    if (invite.profileId) {
      const profile = db.prepare('SELECT owner_user_id FROM profiles WHERE id = ?').get(invite.profileId) as
        | { owner_user_id: string | null }
        | undefined;
      if (profile && !profile.owner_user_id) {
        db.prepare('UPDATE profiles SET owner_user_id = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
          userId,
          invite.profileId,
        );
        db.prepare(
          `INSERT INTO profile_members (profile_id, user_id, role) VALUES (?, ?, 'owner')
           ON CONFLICT(profile_id, user_id) DO UPDATE SET role = 'owner'`,
        ).run(invite.profileId, userId);
      } else {
        db.prepare(
          `INSERT OR IGNORE INTO profile_members (profile_id, user_id, role) VALUES (?, ?, 'editor')`,
        ).run(invite.profileId, userId);
      }
    }
    db.prepare("UPDATE invites SET status = 'accepted' WHERE id = ?").run(invite.id);
  })();
  return { ok: true };
}

/** Called after signup: auto-accept matching pending invites (ownership when unclaimed). */
export function autoAcceptInvites(userId: string, userEmail: string): void {
  for (const invite of pendingInvitesForEmail(userEmail)) {
    acceptInvite(invite.token, userId, userEmail);
  }
}

export type { SessionUser };
export { safeJson };
