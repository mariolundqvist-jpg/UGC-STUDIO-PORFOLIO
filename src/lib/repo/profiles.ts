import fs from 'node:fs';
import path from 'node:path';
import { getDb, newId } from '../db';
import type {
  ContactMessage,
  MediaItem,
  Offering,
  Profile,
  ProfileDetail,
  SessionUser,
  SocialLink,
} from '../types';
import { safeJson, slugify } from '../utils';
import { deleteProfileFiles } from './users';

// ---------------------------------------------------------------------------
// Mapping
// ---------------------------------------------------------------------------

interface ProfileRow {
  id: string;
  slug: string;
  owner_user_id: string | null;
  agency_user_id: string | null;
  display_name: string;
  headline: string;
  location: string;
  intro: string;
  bio: string;
  photo: string;
  languages: string;
  niches: string;
  socials: string;
  contact_email: string;
  contact_mode: 'email' | 'form';
  status: 'draft' | 'published';
  show_ai_section: number;
  featured_on_roster: number;
  view_count: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    slug: row.slug,
    ownerUserId: row.owner_user_id,
    agencyUserId: row.agency_user_id,
    displayName: row.display_name,
    headline: row.headline,
    location: row.location,
    intro: row.intro,
    bio: row.bio,
    photo: row.photo,
    languages: safeJson<string[]>(row.languages, []),
    niches: safeJson<string[]>(row.niches, []),
    socials: safeJson<SocialLink[]>(row.socials, []),
    contactEmail: row.contact_email,
    contactMode: row.contact_mode,
    status: row.status,
    showAiSection: row.show_ai_section === 1,
    featuredOnRoster: row.featured_on_roster === 1,
    viewCount: row.view_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

interface MediaRow {
  id: string;
  profile_id: string;
  section: MediaItem['section'];
  kind: MediaItem['kind'];
  title: string;
  description: string;
  platform: string;
  campaign_category: string;
  source: MediaItem['source'];
  file_path: string | null;
  external_url: string | null;
  is_public: number;
  position: number;
  created_at: string;
}

function mapMedia(row: MediaRow): MediaItem {
  return {
    id: row.id,
    profileId: row.profile_id,
    section: row.section,
    kind: row.kind,
    title: row.title,
    description: row.description,
    platform: row.platform,
    campaignCategory: row.campaign_category,
    source: row.source,
    filePath: row.file_path,
    externalUrl: row.external_url,
    isPublic: row.is_public === 1,
    position: row.position,
    createdAt: row.created_at,
  };
}

interface OfferingRow {
  id: string;
  profile_id: string;
  kind: Offering['kind'];
  title: string;
  description: string;
  deliverables: string;
  price: number | null;
  currency: string;
  highlighted: number;
  position: number;
}

function mapOffering(row: OfferingRow): Offering {
  return {
    id: row.id,
    profileId: row.profile_id,
    kind: row.kind,
    title: row.title,
    description: row.description,
    deliverables: safeJson<string[]>(row.deliverables, []),
    price: row.price,
    currency: row.currency,
    highlighted: row.highlighted === 1,
    position: row.position,
  };
}

interface MessageRow {
  id: string;
  profile_id: string;
  sender_name: string;
  sender_email: string;
  message: string;
  is_read: number;
  created_at: string;
}

function mapMessage(row: MessageRow): ContactMessage {
  return {
    id: row.id,
    profileId: row.profile_id,
    senderName: row.sender_name,
    senderEmail: row.sender_email,
    message: row.message,
    isRead: row.is_read === 1,
    createdAt: row.created_at,
  };
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

export function getProfileById(id: string): Profile | null {
  const row = getDb().prepare('SELECT * FROM profiles WHERE id = ?').get(id) as ProfileRow | undefined;
  return row ? mapProfile(row) : null;
}

export function getProfileBySlug(slug: string): Profile | null {
  const row = getDb().prepare('SELECT * FROM profiles WHERE slug = ?').get(slug) as
    | ProfileRow
    | undefined;
  return row ? mapProfile(row) : null;
}

export function listMedia(profileId: string, onlyPublic = false): MediaItem[] {
  const rows = getDb()
    .prepare(
      `SELECT * FROM media WHERE profile_id = ? ${onlyPublic ? 'AND is_public = 1' : ''}
       ORDER BY position ASC, created_at DESC`,
    )
    .all(profileId) as MediaRow[];
  return rows.map(mapMedia);
}

export function listOfferings(profileId: string): Offering[] {
  const rows = getDb()
    .prepare('SELECT * FROM offerings WHERE profile_id = ? ORDER BY position ASC, created_at ASC')
    .all(profileId) as OfferingRow[];
  return rows.map(mapOffering);
}

export function listMessages(profileId: string): ContactMessage[] {
  const rows = getDb()
    .prepare('SELECT * FROM contact_messages WHERE profile_id = ? ORDER BY created_at DESC')
    .all(profileId) as MessageRow[];
  return rows.map(mapMessage);
}

export function getProfileDetail(profileId: string): ProfileDetail | null {
  const profile = getProfileById(profileId);
  if (!profile) return null;
  const hasPayment = Boolean(
    getDb()
      .prepare(
        "SELECT 1 FROM payments WHERE profile_id = ? AND status = 'succeeded' LIMIT 1",
      )
      .get(profileId),
  );
  return {
    profile,
    media: listMedia(profileId),
    offerings: listOfferings(profileId),
    messages: listMessages(profileId),
    hasPayment,
  };
}

/** Profiles the user can edit: owner, member, or managing agency. */
export function listProfilesForUser(user: SessionUser): Profile[] {
  const rows = getDb()
    .prepare(
      `SELECT DISTINCT p.* FROM profiles p
       LEFT JOIN profile_members m ON m.profile_id = p.id AND m.user_id = ?
       WHERE p.owner_user_id = ? OR p.agency_user_id = ? OR m.user_id IS NOT NULL
       ORDER BY p.created_at ASC`,
    )
    .all(user.id, user.id, user.id) as ProfileRow[];
  return rows.map(mapProfile);
}

export function listProfilesForAgency(agencyUserId: string): Profile[] {
  const rows = getDb()
    .prepare('SELECT * FROM profiles WHERE agency_user_id = ? ORDER BY created_at ASC')
    .all(agencyUserId) as ProfileRow[];
  return rows.map(mapProfile);
}

export function canEditProfile(user: SessionUser | null, profile: Profile): boolean {
  if (!user) return false;
  if (profile.ownerUserId === user.id) return true;
  if (profile.agencyUserId === user.id) return true;
  const member = getDb()
    .prepare('SELECT 1 FROM profile_members WHERE profile_id = ? AND user_id = ?')
    .get(profile.id, user.id);
  return Boolean(member);
}

export function slugAvailable(slug: string, exceptId?: string): boolean {
  const row = getDb()
    .prepare('SELECT id FROM profiles WHERE slug = ?')
    .get(slug) as { id: string } | undefined;
  return !row || row.id === exceptId;
}

export function uniqueProfileSlug(base: string, exceptId?: string): string {
  const root = slugify(base) || 'portfolio';
  let slug = root;
  let n = 2;
  while (!slugAvailable(slug, exceptId)) slug = `${root}-${n++}`;
  return slug;
}

// ---------------------------------------------------------------------------
// Writes
// ---------------------------------------------------------------------------

export function createProfile(input: {
  ownerUserId: string | null;
  agencyUserId?: string | null;
  displayName: string;
  location?: string;
  contactEmail?: string;
  slugBase?: string;
}): Profile {
  const id = newId('prf');
  const slug = uniqueProfileSlug(input.slugBase || input.displayName || 'portfolio');
  getDb()
    .prepare(
      `INSERT INTO profiles (id, slug, owner_user_id, agency_user_id, display_name, location, contact_email)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      id,
      slug,
      input.ownerUserId,
      input.agencyUserId ?? null,
      input.displayName.trim(),
      input.location?.trim() || '',
      input.contactEmail?.trim() || '',
    );
  if (input.ownerUserId) {
    getDb()
      .prepare(
        `INSERT INTO profile_members (profile_id, user_id, role) VALUES (?, ?, 'owner')
         ON CONFLICT(profile_id, user_id) DO NOTHING`,
      )
      .run(id, input.ownerUserId);
  }
  return getProfileById(id)!;
}

export interface ProfilePatch {
  displayName?: string;
  headline?: string;
  location?: string;
  intro?: string;
  bio?: string;
  photo?: string;
  languages?: string[];
  niches?: string[];
  socials?: SocialLink[];
  contactEmail?: string;
  contactMode?: 'email' | 'form';
  slug?: string;
  showAiSection?: boolean;
}

export function updateProfile(id: string, patch: ProfilePatch): Profile | null {
  const map: Record<string, unknown> = {
    display_name: patch.displayName,
    headline: patch.headline,
    location: patch.location,
    intro: patch.intro,
    bio: patch.bio,
    photo: patch.photo,
    languages: patch.languages ? JSON.stringify(patch.languages) : undefined,
    niches: patch.niches ? JSON.stringify(patch.niches) : undefined,
    socials: patch.socials ? JSON.stringify(patch.socials) : undefined,
    contact_email: patch.contactEmail,
    contact_mode: patch.contactMode,
    slug: patch.slug,
    show_ai_section: patch.showAiSection === undefined ? undefined : patch.showAiSection ? 1 : 0,
  };
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [col, val] of Object.entries(map)) {
    if (val === undefined) continue;
    sets.push(`${col} = ?`);
    values.push(val);
  }
  if (!sets.length) return getProfileById(id);
  sets.push("updated_at = datetime('now')");
  values.push(id);
  getDb().prepare(`UPDATE profiles SET ${sets.join(', ')} WHERE id = ?`).run(...values);
  return getProfileById(id);
}

export function setProfileStatus(id: string, status: 'draft' | 'published'): Profile | null {
  getDb()
    .prepare(
      `UPDATE profiles SET status = ?, published_at = CASE WHEN ? = 'published' THEN datetime('now') ELSE published_at END,
       updated_at = datetime('now') WHERE id = ?`,
    )
    .run(status, status, id);
  return getProfileById(id);
}

export function setRosterFeatured(id: string, featured: boolean): void {
  getDb()
    .prepare('UPDATE profiles SET featured_on_roster = ?, updated_at = datetime(\'now\') WHERE id = ?')
    .run(featured ? 1 : 0, id);
}

export function deleteProfile(id: string): void {
  deleteProfileFiles(id);
  getDb().prepare('DELETE FROM profiles WHERE id = ?').run(id);
}

export function incrementView(id: string): void {
  const db = getDb();
  const day = new Date().toISOString().slice(0, 10);
  db.transaction(() => {
    db.prepare('UPDATE profiles SET view_count = view_count + 1 WHERE id = ?').run(id);
    db.prepare(
      `INSERT INTO profile_views (profile_id, day, views) VALUES (?, ?, 1)
       ON CONFLICT(profile_id, day) DO UPDATE SET views = views + 1`,
    ).run(id, day);
  })();
}

export interface DailyView {
  day: string;
  views: number;
}

/** Daily view counts for the last `days` days (zero-filled). */
export function viewHistory(profileId: string, days = 30): DailyView[] {
  const rows = getDb()
    .prepare(
      `SELECT day, views FROM profile_views
       WHERE profile_id = ? AND day >= date('now', ?)
       ORDER BY day ASC`,
    )
    .all(profileId, `-${days - 1} days`) as DailyView[];

  const map = new Map(rows.map((r) => [r.day, r.views]));
  const out: DailyView[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400_000);
    const key = d.toISOString().slice(0, 10);
    out.push({ day: key, views: map.get(key) ?? 0 });
  }
  return out;
}

/**
 * Creates an unpublished copy of a portfolio (profile fields, media with
 * duplicated upload files, offerings). Never copies payment/publish state.
 */
export function duplicateProfile(sourceId: string): Profile | null {
  const source = getProfileById(sourceId);
  if (!source) return null;
  const db = getDb();
  const newIdStr = newId('prf');
  const slug = uniqueProfileSlug(`${source.slug}-copy`);

  db.transaction(() => {
    db.prepare(
      `INSERT INTO profiles (id, slug, owner_user_id, agency_user_id, display_name, headline, location,
         intro, bio, photo, languages, niches, socials, contact_email, contact_mode, status,
         show_ai_section, featured_on_roster, view_count, created_at, updated_at, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, 0, 0, ?, ?, NULL)`,
    ).run(
      newIdStr,
      slug,
      source.ownerUserId,
      source.agencyUserId,
      source.displayName,
      source.headline,
      source.location,
      source.intro,
      source.bio,
      source.photo,
      JSON.stringify(source.languages),
      JSON.stringify(source.niches),
      JSON.stringify(source.socials),
      source.contactEmail,
      source.contactMode,
      source.showAiSection ? 1 : 0,
      new Date().toISOString(),
      new Date().toISOString(),
    );

    if (source.ownerUserId) {
      db.prepare(
        `INSERT INTO profile_members (profile_id, user_id, role) VALUES (?, ?, 'owner')
         ON CONFLICT(profile_id, user_id) DO NOTHING`,
      ).run(newIdStr, source.ownerUserId);
    }

    // media — duplicate upload files so deletes don't collide
    const uploadsRoot = path.resolve('storage/uploads');
    for (const m of listMedia(sourceId)) {
      let filePath = m.filePath;
      let externalUrl = m.externalUrl;
      if (m.source === 'upload' && filePath) {
        const abs = path.resolve(filePath);
        if (abs.startsWith(uploadsRoot) && fs.existsSync(abs)) {
          const ext = path.extname(abs);
          const name = `${newId('up')}${ext}`;
          fs.copyFileSync(abs, path.join(uploadsRoot, name));
          filePath = `storage/uploads/${name}`;
        }
      }
      db.prepare(
        `INSERT INTO media (id, profile_id, section, kind, title, description, platform, campaign_category,
           source, file_path, external_url, is_public, position, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        newId('med'),
        newIdStr,
        m.section,
        m.kind,
        m.title,
        m.description,
        m.platform,
        m.campaignCategory,
        m.source,
        filePath,
        externalUrl,
        m.isPublic ? 1 : 0,
        m.position,
        new Date().toISOString(),
        new Date().toISOString(),
      );
    }

    for (const o of listOfferings(sourceId)) {
      db.prepare(
        `INSERT INTO offerings (id, profile_id, kind, title, description, deliverables, price, currency,
           highlighted, position, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        newId('off'),
        newIdStr,
        o.kind,
        o.title,
        o.description,
        JSON.stringify(o.deliverables),
        o.price,
        o.currency,
        o.highlighted ? 1 : 0,
        o.position,
        new Date().toISOString(),
        new Date().toISOString(),
      );
    }
  })();

  return getProfileById(newIdStr);
}

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------

export function nextPosition(profileId: string): number {
  const row = getDb()
    .prepare('SELECT COALESCE(MAX(position), -1) AS p FROM media WHERE profile_id = ?')
    .get(profileId) as { p: number };
  return row.p + 1;
}

export function insertMedia(
  item: Omit<MediaItem, 'id' | 'position' | 'createdAt'> & { position?: number },
): MediaItem {
  const id = newId('med');
  const position = item.position ?? nextPosition(item.profileId);
  getDb()
    .prepare(
      `INSERT INTO media (id, profile_id, section, kind, title, description, platform, campaign_category,
        source, file_path, external_url, is_public, position)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      id,
      item.profileId,
      item.section,
      item.kind,
      item.title,
      item.description,
      item.platform,
      item.campaignCategory,
      item.source,
      item.filePath,
      item.externalUrl,
      item.isPublic ? 1 : 0,
      position,
    );
  return getMediaById(id)!;
}

export function getMediaById(id: string): MediaItem | null {
  const row = getDb().prepare('SELECT * FROM media WHERE id = ?').get(id) as MediaRow | undefined;
  return row ? mapMedia(row) : null;
}

export function updateMedia(
  id: string,
  patch: Partial<{
    title: string;
    description: string;
    platform: string;
    campaignCategory: string;
    section: MediaItem['section'];
    isPublic: boolean;
    position: number;
  }>,
): MediaItem | null {
  const map: Record<string, unknown> = {
    title: patch.title,
    description: patch.description,
    platform: patch.platform,
    campaign_category: patch.campaignCategory,
    section: patch.section,
    is_public: patch.isPublic === undefined ? undefined : patch.isPublic ? 1 : 0,
    position: patch.position,
  };
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [col, val] of Object.entries(map)) {
    if (val === undefined) continue;
    sets.push(`${col} = ?`);
    values.push(val);
  }
  if (!sets.length) return getMediaById(id);
  sets.push("updated_at = datetime('now')");
  values.push(id);
  getDb().prepare(`UPDATE media SET ${sets.join(', ')} WHERE id = ?`).run(...values);
  return getMediaById(id);
}

export function moveMedia(profileId: string, mediaId: string, delta: 1 | -1): void {
  const items = listMedia(profileId);
  const idx = items.findIndex((m) => m.id === mediaId);
  const target = idx + delta;
  if (idx === -1 || target < 0 || target >= items.length) return;
  const a = items[idx];
  const b = items[target];
  const db = getDb();
  db.transaction(() => {
    db.prepare('UPDATE media SET position = ? WHERE id = ?').run(b.position, a.id);
    db.prepare('UPDATE media SET position = ? WHERE id = ?').run(a.position, b.id);
  })();
}

export function deleteMedia(id: string): void {
  const item = getMediaById(id);
  if (item?.source === 'upload' && item.filePath) {
    try {
      const root = path.resolve('storage/uploads');
      const abs = path.resolve(item.filePath);
      if (abs.startsWith(root)) fs.rmSync(abs, { force: true });
    } catch {
      // best effort
    }
  }
  getDb().prepare('DELETE FROM media WHERE id = ?').run(id);
}

export function setMediaSection(id: string, section: MediaItem['section']): void {
  getDb()
    .prepare("UPDATE media SET section = ?, updated_at = datetime('now') WHERE id = ?")
    .run(section, id);
}

export function setMediaPositions(entries: Array<{ id: string; position: number }>): void {
  const db = getDb();
  db.transaction(() => {
    for (const e of entries) {
      db.prepare('UPDATE media SET position = ? WHERE id = ?').run(e.position, e.id);
    }
  })();
}

// ---------------------------------------------------------------------------
// Offerings
// ---------------------------------------------------------------------------

export function replaceOfferings(
  profileId: string,
  items: Array<Omit<Offering, 'id' | 'profileId' | 'position'> & { position?: number }>,
): Offering[] {
  const db = getDb();
  db.transaction(() => {
    db.prepare('DELETE FROM offerings WHERE profile_id = ?').run(profileId);
    items.forEach((item, index) => {
      db.prepare(
        `INSERT INTO offerings (id, profile_id, kind, title, description, deliverables, price, currency, highlighted, position)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        newId('off'),
        profileId,
        item.kind,
        item.title,
        item.description,
        JSON.stringify(item.deliverables),
        item.price,
        item.currency,
        item.highlighted ? 1 : 0,
        item.position ?? index,
      );
    });
  })();
  return listOfferings(profileId);
}

// ---------------------------------------------------------------------------
// Contact messages
// ---------------------------------------------------------------------------

export function insertMessage(input: {
  profileId: string;
  senderName: string;
  senderEmail: string;
  message: string;
}): ContactMessage {
  const id = newId('msg');
  getDb()
    .prepare(
      'INSERT INTO contact_messages (id, profile_id, sender_name, sender_email, message) VALUES (?, ?, ?, ?, ?)',
    )
    .run(id, input.profileId, input.senderName, input.senderEmail, input.message);
  const row = getDb().prepare('SELECT * FROM contact_messages WHERE id = ?').get(id) as MessageRow;
  return mapMessage(row);
}

export function markMessageRead(id: string): void {
  getDb().prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?').run(id);
}

// ---------------------------------------------------------------------------
// Public roster query
// ---------------------------------------------------------------------------

export function rosterProfiles(agencyUserId: string): Profile[] {
  const rows = getDb()
    .prepare(
      `SELECT * FROM profiles
       WHERE agency_user_id = ? AND featured_on_roster = 1 AND status = 'published'
       ORDER BY display_name ASC`,
    )
    .all(agencyUserId) as ProfileRow[];
  return rows.map(mapProfile);
}
