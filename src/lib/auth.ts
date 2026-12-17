import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cookies } from 'next/headers';
import { getDb, newId } from './db';
import type { SessionUser } from './types';

const COOKIE_NAME = 'ugc_session';
const SESSION_DAYS = 7;

// ---------------------------------------------------------------------------
// Password hashing (scrypt, no external dependency)
// ---------------------------------------------------------------------------

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hex] = parts;
  try {
    const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
    const expected = Buffer.from(hex, 'hex');
    return expected.length === derived.length && crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Session secret (env var in production, persisted dev fallback otherwise)
// ---------------------------------------------------------------------------

function sessionSecret(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const devPath = path.resolve('storage/.dev-secret');
  try {
    if (fs.existsSync(devPath)) return fs.readFileSync(devPath, 'utf8').trim();
    const secret = crypto.randomBytes(32).toString('hex');
    fs.mkdirSync(path.dirname(devPath), { recursive: true });
    fs.writeFileSync(devPath, secret, { mode: 0o600 });
    return secret;
  } catch {
    // Read-only filesystem fallback: per-process secret (sessions reset on restart)
    return `dev-${crypto.randomBytes(16).toString('hex')}`;
  }
}

function sign(value: string): string {
  return crypto.createHmac('sha256', sessionSecret()).update(value).digest('base64url');
}

function verifySignature(value: string, signature: string): boolean {
  const expected = sign(value);
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------------------------------------------------------------------------
// Session lifecycle
// ---------------------------------------------------------------------------

export async function createSession(userId: string): Promise<void> {
  const db = getDb();
  const sessionId = crypto.randomBytes(24).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000).toISOString();
  db.prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)').run(
    sessionId,
    userId,
    expiresAt,
  );
  const jar = await cookies();
  const secure =
    process.env.NODE_ENV === 'production' &&
    (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https');
  jar.set(COOKIE_NAME, `${sessionId}.${sign(sessionId)}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const raw = jar.get(COOKIE_NAME)?.value;
  if (raw) {
    const sessionId = raw.split('.')[0];
    try {
      getDb().prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
    } catch {
      // ignore
    }
  }
  jar.delete(COOKIE_NAME);
}

const USER_SELECT = `
  SELECT u.id, u.email, u.name, u.role, u.locale, u.agency_name, u.agency_slug,
         u.agency_description, u.agency_website, u.agency_logo, u.created_at
  FROM users u
`;

export interface UserRow {
  id: string;
  email: string;
  name: string;
  role: 'creator' | 'agency';
  locale: 'en' | 'sv';
  agency_name: string | null;
  agency_slug: string | null;
  agency_description: string | null;
  agency_website: string | null;
  agency_logo: string | null;
  created_at: string;
}

export function mapUser(row: UserRow): SessionUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    locale: row.locale,
    agencyName: row.agency_name,
    agencySlug: row.agency_slug,
    agencyDescription: row.agency_description,
    agencyWebsite: row.agency_website,
    agencyLogo: row.agency_logo,
    createdAt: row.created_at,
  };
}

/** Returns the signed-in user or null. Safe in server components & routes. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  const [sessionId, signature] = raw.split('.');
  if (!sessionId || !signature || !verifySignature(sessionId, signature)) return null;
  const db = getDb();
  const row = db
    .prepare(
      `${USER_SELECT}
       JOIN sessions s ON s.user_id = u.id
       WHERE s.id = ? AND s.expires_at > datetime('now') AND u.deleted_at IS NULL`,
    )
    .get(sessionId) as UserRow | undefined;
  return row ? mapUser(row) : null;
}

export async function requireSessionUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new UnauthorizedError();
  return user;
}

export class UnauthorizedError extends Error {
  constructor() {
    super('Unauthorized');
    this.name = 'UnauthorizedError';
  }
}

export function createUser(input: {
  email: string;
  password: string;
  name: string;
  role: 'creator' | 'agency';
  locale?: 'en' | 'sv';
  agencyName?: string;
}): SessionUser {
  const db = getDb();
  const id = newId('usr');
  const email = input.email.trim().toLowerCase();
  const agencySlug =
    input.role === 'agency'
      ? uniqueSlug(
          input.agencyName || input.name || 'agency',
          (candidate) =>
            !db.prepare('SELECT 1 FROM users WHERE agency_slug = ?').get(candidate),
        )
      : null;
  db.prepare(
    `INSERT INTO users (id, email, password_hash, name, role, locale, agency_name, agency_slug)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    email,
    hashPassword(input.password),
    input.name.trim(),
    input.role,
    input.locale || 'en',
    input.role === 'agency' ? (input.agencyName || input.name).trim() : null,
    agencySlug,
  );
  const row = db.prepare(`${USER_SELECT} WHERE u.id = ?`).get(id) as UserRow;
  return mapUser(row);
}

export function findUserByEmail(email: string): (UserRow & { password_hash: string }) | undefined {
  return getDb()
    .prepare('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL')
    .get(email.trim().toLowerCase()) as
    | (UserRow & { password_hash: string })
    | undefined;
}

function uniqueSlug(base: string, isAvailable: (slug: string) => boolean): string {
  const root =
    base
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'agency';
  let slug = root;
  let n = 2;
  while (!isAvailable(slug)) slug = `${root}-${n++}`;
  return slug;
}
