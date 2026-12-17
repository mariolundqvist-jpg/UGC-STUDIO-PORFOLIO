/**
 * Seeds the database with sample accounts and content so the platform can be
 * explored immediately after `npm run seed`.
 *
 *   npm run seed
 *
 * Demo logins (password for all: demo1234)
 *   creator: demo@ugcstudio.app   → Alva Lindqvist (published portfolio)
 *   agency:  agency@ugcstudio.app → Nordic UGC Studio (4 creators)
 *   owner:   nora@ugcstudio.app   → Nora Berg (claimed by invite)
 *
 * Everything created here is fictional sample data. Seeded portfolios are
 * marked published with `provider='demo'` test payments so the whole flow is
 * visible locally — no real payments are involved.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getDb } from '../src/lib/db';

const DEMO_EMAILS = [
  'demo@ugcstudio.app',
  'agency@ugcstudio.app',
  'nora@ugcstudio.app',
];

const VIDEO_1 =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
const VIDEO_2 =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4';

function id(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

function copySample(name: string): { filePath: string; url: string } {
  const src = path.resolve('public/samples', name);
  const dstName = `seed_${name}`;
  const dst = path.resolve('storage/uploads', dstName);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  return { filePath: `storage/uploads/${dstName}`, url: `/api/media/file/${dstName}` };
}

const db = getDb();

// ---------------------------------------------------------------------------
// wipe previous seed data
// ---------------------------------------------------------------------------
db.prepare(
  `DELETE FROM profiles
    WHERE owner_user_id IN (SELECT id FROM users WHERE email IN (${DEMO_EMAILS.map(() => '?').join(',')}))
       OR agency_user_id IN (SELECT id FROM users WHERE email IN (${DEMO_EMAILS.map(() => '?').join(',')}))`,
).run(...DEMO_EMAILS, ...DEMO_EMAILS);
db.prepare(`DELETE FROM users WHERE email IN (${DEMO_EMAILS.map(() => '?').join(',')})`).run(
  ...DEMO_EMAILS,
);
try {
  for (const f of fs.readdirSync('storage/uploads')) {
    if (f.startsWith('seed_')) fs.rmSync(path.join('storage/uploads', f), { force: true });
  }
} catch {
  /* no uploads dir yet */
}

// ---------------------------------------------------------------------------
// images
// ---------------------------------------------------------------------------
const img = {
  alva: copySample('creator-alva.jpg'),
  marcus: copySample('creator-marcus.jpg'),
  nora: copySample('creator-nora.jpg'),
  jonas: copySample('creator-jonas.jpg'),
  skincare: copySample('work-skincare.jpg'),
  coffee: copySample('work-coffee.jpg'),
  app: copySample('work-app.jpg'),
  fitness: copySample('work-fitness.jpg'),
  tech: copySample('work-tech.jpg'),
  ai: copySample('work-ai.jpg'),
};

// ---------------------------------------------------------------------------
// users
// ---------------------------------------------------------------------------
const now = () => new Date().toISOString();

const userAlva = id('usr');
const userAgency = id('usr');
const userNora = id('usr');

db.prepare(
  `INSERT INTO users (id, email, password_hash, name, role, locale, created_at, updated_at)
   VALUES (?, ?, ?, ?, 'creator', 'en', ?, ?)`,
).run(userAlva, 'demo@ugcstudio.app', hashPassword('demo1234'), 'Alva Lindqvist', now(), now());

db.prepare(
  `INSERT INTO users (id, email, password_hash, name, role, locale, agency_name, agency_slug,
    agency_description, created_at, updated_at)
   VALUES (?, ?, ?, ?, 'agency', 'en', ?, ?, ?, ?, ?)`,
).run(
  userAgency,
  'agency@ugcstudio.app',
  hashPassword('demo1234'),
  'Nordic UGC Studio',
  'Nordic UGC Studio',
  'nordic-ugc-studio',
  'We connect Nordic UGC creators with global brands — authentic short-form content, fast turnaround, transparent rates.',
  now(),
  now(),
);

db.prepare(
  `INSERT INTO users (id, email, password_hash, name, role, locale, created_at, updated_at)
   VALUES (?, ?, ?, ?, 'creator', 'sv', ?, ?)`,
).run(userNora, 'nora@ugcstudio.app', hashPassword('demo1234'), 'Nora Berg', now(), now());

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------
interface ProfileInput {
  slug: string;
  owner: string | null;
  agency: string | null;
  displayName: string;
  headline: string;
  location: string;
  intro: string;
  bio: string;
  photo: string;
  languages: string[];
  niches: string[];
  socials: Array<{ platform: string; url: string }>;
  contactEmail: string;
  contactMode: 'email' | 'form';
  status: 'draft' | 'published';
  featured?: boolean;
  views?: number;
}

function insertProfile(p: ProfileInput): string {
  const profileId = id('prf');
  db.prepare(
    `INSERT INTO profiles (id, slug, owner_user_id, agency_user_id, display_name, headline, location,
       intro, bio, photo, languages, niches, socials, contact_email, contact_mode, status,
       featured_on_roster, view_count, created_at, updated_at, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    profileId,
    p.slug,
    p.owner,
    p.agency,
    p.displayName,
    p.headline,
    p.location,
    p.intro,
    p.bio,
    p.photo,
    JSON.stringify(p.languages),
    JSON.stringify(p.niches),
    JSON.stringify(p.socials),
    p.contactEmail,
    p.contactMode,
    p.status,
    p.featured ? 1 : 0,
    p.views ?? 0,
    now(),
    now(),
    p.status === 'published' ? now() : null,
  );
  if (p.owner) {
    db.prepare(
      `INSERT INTO profile_members (profile_id, user_id, role) VALUES (?, ?, 'owner')
       ON CONFLICT(profile_id, user_id) DO NOTHING`,
    ).run(profileId, p.owner);
  }
  return profileId;
}

interface MediaInput {
  section: 'ugc' | 'demo' | 'testimonials' | 'app' | 'ai' | 'other';
  kind: 'video' | 'image';
  title: string;
  description: string;
  platform: string;
  campaign: string;
  file?: { filePath: string };
  external?: string;
  isPublic?: boolean;
}

function insertMedia(profileId: string, items: MediaInput[]): void {
  items.forEach((m, i) => {
    db.prepare(
      `INSERT INTO media (id, profile_id, section, kind, title, description, platform, campaign_category,
         source, file_path, external_url, is_public, position, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id('med'),
      profileId,
      m.section,
      m.kind,
      m.title,
      m.description,
      m.platform,
      m.campaign,
      m.file ? 'upload' : 'url',
      m.file ? m.file.filePath : null,
      m.file ? null : m.external ?? null,
      m.isPublic === false ? 0 : 1,
      i,
      now(),
      now(),
    );
  });
}

function insertOfferings(
  profileId: string,
  items: Array<{
    kind: 'service' | 'package';
    title: string;
    description: string;
    deliverables: string[];
    price: number | null;
    highlighted?: boolean;
  }>,
): void {
  items.forEach((o, i) => {
    db.prepare(
      `INSERT INTO offerings (id, profile_id, kind, title, description, deliverables, price, currency,
         highlighted, position, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'USD', ?, ?, ?, ?)`,
    ).run(
      id('off'),
      profileId,
      o.kind,
      o.title,
      o.description,
      JSON.stringify(o.deliverables),
      o.price,
      o.highlighted ? 1 : 0,
      i,
      now(),
      now(),
    );
  });
}

function insertPayment(profileId: string, userId: string): void {
  db.prepare(
    `INSERT INTO payments (id, user_id, profile_id, amount_cents, currency, status, provider, provider_reference, created_at)
     VALUES (?, ?, ?, 1298, 'usd', 'succeeded', 'demo', 'seed_test_payment', ?)`,
  ).run(id('pay'), userId, profileId, now());
}

function insertMessage(profileId: string, name: string, email: string, message: string, read: boolean): void {
  db.prepare(
    `INSERT INTO contact_messages (id, profile_id, sender_name, sender_email, message, is_read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(id('msg'), profileId, name, email, message, read ? 1 : 0, now());
}

// ===========================================================================
// 1) Alva — individual creator, published
// ===========================================================================
const alva = insertProfile({
  slug: 'alva-lindqvist',
  owner: userAlva,
  agency: null,
  displayName: 'Alva Lindqvist',
  headline: 'Beauty & lifestyle UGC creator — Stockholm',
  location: 'Stockholm, Sweden',
  intro:
    'I make authentic short-form videos for beauty and lifestyle brands — hooks that stop the scroll and copy that converts.',
  bio: `Hey! I'm Alva, a Stockholm-based UGC creator with a soft spot for skincare, slow mornings and strong hooks.

Over the past three years I've produced more than 200 videos for Nordic and international brands — from first-draft concepts to final cut. My style is natural, warm and direct: content that feels like a friend's recommendation, not an ad.

I shoot daily in natural light, deliver fast, and I'm happy to iterate until it's right. Let's make something people actually watch.`,
  photo: img.alva.url,
  languages: ['Swedish', 'English', 'Danish'],
  niches: ['Beauty', 'Skincare', 'Lifestyle'],
  socials: [
    { platform: 'Instagram', url: 'https://www.instagram.com/' },
    { platform: 'TikTok', url: 'https://www.tiktok.com/' },
    { platform: 'YouTube', url: 'https://www.youtube.com/' },
  ],
  contactEmail: 'alva@example.com',
  contactMode: 'form',
  status: 'published',
  views: 137,
});

insertMedia(alva, [
  {
    section: 'ugc',
    kind: 'video',
    title: 'Morning routine hook — skincare launch',
    description: '30-second hook-driven UGC video that opened the Glowify spring campaign.',
    platform: 'TikTok',
    campaign: 'Skincare launch',
    external: VIDEO_1,
  },
  {
    section: 'ugc',
    kind: 'image',
    title: 'Serum demo — bathroom POV',
    description: 'Hand-held POV still from the serum application sequence.',
    platform: 'Instagram',
    campaign: 'Skincare launch',
    file: img.skincare,
  },
  {
    section: 'demo',
    kind: 'image',
    title: 'Coffee brand unboxing',
    description: 'Kitchen-counter unboxing frame with natural morning light.',
    platform: 'TikTok',
    campaign: 'Nordic roastery',
    file: img.coffee,
  },
  {
    section: 'testimonials',
    kind: 'image',
    title: 'Fitness brand testimonial cut',
    description: 'Talking-head testimonial still, delivered in 4 aspect ratios.',
    platform: 'YouTube Shorts',
    campaign: 'App launch',
    file: img.fitness,
  },
  {
    section: 'app',
    kind: 'video',
    title: 'Fitness app onboarding walkthrough',
    description: 'Screen-recording style walkthrough with voice-over.',
    platform: 'YouTube',
    campaign: 'App launch',
    external: VIDEO_2,
  },
  {
    section: 'app',
    kind: 'image',
    title: 'Fitness app demo — UI close-up',
    description: 'Close-up of the onboarding flow for the paid social cut.',
    platform: 'Instagram',
    campaign: 'App launch',
    file: img.app,
  },
  {
    section: 'ugc',
    kind: 'image',
    title: 'Earbuds quick review',
    description: 'Feature showcase shot for a tech accessory drop.',
    platform: 'TikTok',
    campaign: 'Tech accessory',
    file: img.tech,
  },
  {
    section: 'ai',
    kind: 'image',
    title: 'AI-generated campaign visual',
    description: 'Concept visual made with an AI image tool for the pitch deck — clearly labeled as AI.',
    platform: 'Instagram',
    campaign: 'Pitch concept',
    file: img.ai,
  },
]);

insertOfferings(alva, [
  {
    kind: 'service',
    title: 'UGC video (30s)',
    description: 'Hook-driven short-form video, edited with captions.',
    deliverables: ['1× 30s edited video', '1× raw cut', '30-day paid usage'],
    price: 150,
  },
  {
    kind: 'service',
    title: 'Product demo video',
    description: 'Step-by-step demo with voice-over and text overlays.',
    deliverables: ['1× 45s demo video', '2 hook options', 'Raw footage'],
    price: 180,
  },
  {
    kind: 'package',
    title: 'Starter bundle',
    description: 'Perfect first test for a new product launch.',
    deliverables: [
      '2× UGC videos',
      '1× product demo',
      'Raw footage included',
      '30-day usage rights',
    ],
    price: 249,
    highlighted: true,
  },
  {
    kind: 'package',
    title: 'Campaign pack',
    description: 'A month of content across formats and aspect ratios.',
    deliverables: [
      '5× UGC videos',
      '2× demo videos',
      '3 platform-native cuts',
      '60-day usage rights',
    ],
    price: 690,
  },
]);

insertPayment(alva, userAlva);
insertMessage(
  alva,
  'Sara Lindgren',
  'sara@glowify.example',
  'Hi Alva! We loved your serum video. Could you do 3 hooks for our June launch? Budget around $500.',
  false,
);
insertMessage(
  alva,
  'Tom Reeves',
  'tom@northbrew.example',
  'Following up on the coffee unboxing — are you available next week for two more videos?',
  true,
);

// ===========================================================================
// 2) Marcus — incomplete, agency-managed, invite pending
// ===========================================================================
const marcus = insertProfile({
  slug: 'marcus-ek',
  owner: null,
  agency: userAgency,
  displayName: 'Marcus Ek',
  headline: 'Fitness & tech UGC',
  location: 'Gothenburg, Sweden',
  intro: 'Fitness and tech content with a no-nonsense style.',
  bio: '',
  photo: img.marcus.url,
  languages: ['Swedish', 'English'],
  niches: ['Fitness', 'Technology'],
  socials: [],
  contactEmail: '',
  contactMode: 'email',
  status: 'draft',
});

insertMedia(marcus, [
  {
    section: 'ugc',
    kind: 'video',
    title: 'Workout app first-impression video',
    description: '',
    platform: 'TikTok',
    campaign: '',
    external: VIDEO_2,
  },
  {
    section: 'demo',
    kind: 'image',
    title: 'Home workout filming setup',
    description: '',
    platform: 'Instagram',
    campaign: '',
    file: img.fitness,
  },
]);

db.prepare(
  `INSERT INTO invites (id, agency_user_id, email, token, profile_id, status, created_at, expires_at)
   VALUES (?, ?, 'marcus@creator.example', 'inv_demo_marcus_0001', ?, 'pending', ?, ?)`,
).run(id('inv'), userAgency, marcus, now(), new Date(Date.now() + 14 * 86400_000).toISOString());

// ===========================================================================
// 3) Nora — claimed by the invited creator, published + on roster
// ===========================================================================
const nora = insertProfile({
  slug: 'nora-berg',
  owner: userNora,
  agency: userAgency,
  displayName: 'Nora Berg',
  headline: 'Skincare & tech UGC — Umeå',
  location: 'Umeå, Sweden',
  intro:
    'Clean, calm product videos for skincare and tech brands. Swedish and English, fast delivery.',
  bio: `I'm Nora — a UGC creator based in northern Sweden, working with skincare and tech brands across the Nordics.

I film in natural light, write my own scripts and deliver platform-native cuts for TikTok, Reels and Shorts. My content is honest and to the point: viewers get the information they need in the first three seconds.

Available for ongoing retainers and one-off campaigns.`,
  photo: img.nora.url,
  languages: ['Swedish', 'English'],
  niches: ['Skincare', 'Technology'],
  socials: [
    { platform: 'Instagram', url: 'https://www.instagram.com/' },
    { platform: 'TikTok', url: 'https://www.tiktok.com/' },
  ],
  contactEmail: 'nora@example.com',
  contactMode: 'form',
  status: 'published',
  featured: true,
  views: 64,
});

insertMedia(nora, [
  {
    section: 'ugc',
    kind: 'video',
    title: 'Skincare launch — 20s hook',
    description: 'Scroll-stopping opener tested on three audiences.',
    platform: 'TikTok',
    campaign: 'Skincare launch',
    external: VIDEO_1,
  },
  {
    section: 'ugc',
    kind: 'image',
    title: 'Earbuds hands-on still',
    description: 'Clean product-in-hand frame for paid social.',
    platform: 'Instagram',
    campaign: 'Tech accessory',
    file: img.tech,
  },
  {
    section: 'demo',
    kind: 'image',
    title: 'App walkthrough frame',
    description: 'Step one of the onboarding demo.',
    platform: 'YouTube Shorts',
    campaign: 'App launch',
    file: img.app,
  },
  {
    section: 'testimonials',
    kind: 'image',
    title: 'Client testimonial cut',
    description: 'Talking-head style testimonial, subtitled.',
    platform: 'Instagram',
    campaign: 'Always-on',
    file: img.coffee,
  },
]);

insertOfferings(nora, [
  {
    kind: 'service',
    title: 'UGC video package',
    description: 'Script, film and edit one platform-native video.',
    deliverables: ['1× 30s video', '2 hooks', 'Raw footage'],
    price: 140,
  },
  {
    kind: 'package',
    title: 'Monthly content partner',
    description: 'Four videos every month, on retainer.',
    deliverables: ['4× UGC videos/month', 'Quarterly creative review', '45-day usage'],
    price: 480,
    highlighted: true,
  },
]);

insertPayment(nora, userAgency);
insertMessage(
  nora,
  'Elin Forsberg',
  'elin@lumena.example',
  'Hej Nora! Vi skulle vilja ha tre videor till vår höstlansering. Har du kapacitet i oktober?',
  false,
);

// ===========================================================================
// 4) Jonas — complete but unpublished draft, invite pending
// ===========================================================================
const jonas = insertProfile({
  slug: 'jonas-reed',
  owner: null,
  agency: userAgency,
  displayName: 'Jonas Reed',
  headline: 'SaaS & gadget UGC that actually explains the product',
  location: 'Malmö, Sweden',
  intro: 'I turn product features into 30-second stories people finish watching.',
  bio: `Former tech support turned UGC creator. I specialise in software and gadget videos that explain rather than hype — screen recordings, hands-on shots and a script that respects the viewer's time.

Based in Malmö, working with Swedish and international SaaS teams. Two rounds of revisions are always included, and I deliver within five working days.`,
  photo: img.jonas.url,
  languages: ['Swedish', 'English'],
  niches: ['SaaS', 'Technology'],
  socials: [{ platform: 'YouTube', url: 'https://www.youtube.com/' }],
  contactEmail: 'jonas@example.com',
  contactMode: 'email',
  status: 'draft',
});

insertMedia(jonas, [
  {
    section: 'demo',
    kind: 'image',
    title: 'Earbuds feature showcase',
    description: 'Feature-by-feature walkthrough still.',
    platform: 'YouTube',
    campaign: 'Tech accessory',
    file: img.tech,
  },
  {
    section: 'app',
    kind: 'image',
    title: 'Dashboard walkthrough frame',
    description: 'Screen-recording style frame with callouts.',
    platform: 'LinkedIn',
    campaign: 'SaaS launch',
    file: img.app,
  },
  {
    section: 'ugc',
    kind: 'video',
    title: 'Gadget first-impression video',
    description: 'Unscripted first take, captions burned in.',
    platform: 'TikTok',
    campaign: 'Tech accessory',
    external: VIDEO_2,
  },
  {
    section: 'other',
    kind: 'image',
    title: 'Desk setup B-roll',
    description: 'B-roll used as an opener in two videos.',
    platform: 'Instagram',
    campaign: '',
    file: img.coffee,
  },
]);

insertOfferings(jonas, [
  {
    kind: 'service',
    title: 'SaaS explainer video',
    description: 'Scripted 40-second explainer with screen recording.',
    deliverables: ['1× 40s explainer', '1 alternate hook', 'Captions in EN/SE'],
    price: 220,
  },
  {
    kind: 'package',
    title: 'Launch kit',
    description: 'Everything a launch needs in one go.',
    deliverables: ['2× explainer videos', '1× testimonial edit', '5 static frames'],
    price: 540,
    highlighted: true,
  },
]);

db.prepare(
  `INSERT INTO invites (id, agency_user_id, email, token, profile_id, status, created_at, expires_at)
   VALUES (?, ?, 'jonas@creator.example', 'inv_demo_jonas_00001', ?, 'pending', ?, ?)`,
).run(id('inv'), userAgency, jonas, now(), new Date(Date.now() + 14 * 86400_000).toISOString());

// ===========================================================================
// 5) Sofia — published + on roster, unclaimed (agency-owned)
// ===========================================================================
const sofia = insertProfile({
  slug: 'sofia-lind',
  owner: null,
  agency: userAgency,
  displayName: 'Sofia Lind',
  headline: 'Food & home UGC — warm, real, relatable',
  location: 'Lund, Sweden',
  intro: 'Cozy food and home content that makes viewers stop scrolling and start cooking.',
  bio: `I'm Sofia, a food and home UGC creator based in Lund. My videos feel like cooking with a friend — real kitchens, real mistakes, real enthusiasm.

I work with grocery, kitchen and home brands on recipe videos, hauls and honest reviews. Swedish or English, vertical-first, delivered ready to post.`,
  photo: '',
  languages: ['Swedish', 'English'],
  niches: ['Food', 'Home'],
  socials: [{ platform: 'Instagram', url: 'https://www.instagram.com/' }],
  contactEmail: 'sofia@example.com',
  contactMode: 'form',
  status: 'published',
  featured: true,
  views: 22,
});

insertMedia(sofia, [
  {
    section: 'ugc',
    kind: 'image',
    title: 'Morning coffee ritual',
    description: 'Soft-light opener for a roastery campaign.',
    platform: 'Instagram',
    campaign: 'Nordic roastery',
    file: img.coffee,
  },
  {
    section: 'demo',
    kind: 'image',
    title: 'Skincare shelf restock',
    description: 'Restock-style demo with satisfying pacing.',
    platform: 'TikTok',
    campaign: 'Skincare launch',
    file: img.skincare,
  },
  {
    section: 'testimonials',
    kind: 'image',
    title: 'Home workout honest review',
    description: 'Review cut with before/after framing.',
    platform: 'YouTube Shorts',
    campaign: 'Fitness app',
    file: img.fitness,
  },
]);

insertOfferings(sofia, [
  {
    kind: 'service',
    title: 'Recipe video (30s)',
    description: 'Scripted recipe video with overhead and POV shots.',
    deliverables: ['1× 30s recipe video', '1× cover frame', 'Raw footage'],
    price: 130,
  },
  {
    kind: 'package',
    title: 'Kitchen week',
    description: 'Five days of content for a product push.',
    deliverables: ['5× recipe videos', '5 cover frames', '45-day usage'],
    price: 560,
    highlighted: true,
  },
]);

insertPayment(sofia, userAgency);

// ---------------------------------------------------------------------------
// daily view history for published profiles (last 30 days, deterministic)
// ---------------------------------------------------------------------------
const dayStmt = db.prepare(
  `INSERT OR REPLACE INTO profile_views (profile_id, day, views) VALUES (?, ?, ?)`,
);
for (const pid of [alva, nora]) {
  for (let i = 29; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
    const wobble = (Math.sin(i * 1.7 + pid.length) + 1) * 8; // 0..16
    const trend = (29 - i) * 0.4; // gentle growth over the month
    const weekend = [0, 6].includes(new Date(day).getDay()) ? -4 : 3;
    const views = Math.max(1, Math.round(7 + wobble + trend + weekend));
    dayStmt.run(pid, day, views);
  }
}

// ---------------------------------------------------------------------------
console.log('Seed complete.');
console.log('  creator login: demo@ugcstudio.app / demo1234  (Alva — published)');
console.log('  agency  login: agency@ugcstudio.app / demo1234 (Nordic UGC Studio)');
console.log('  owner   login: nora@ugcstudio.app  / demo1234  (Nora — claimed)');
console.log('  public pages:  /p/alva-lindqvist · /p/nora-berg · /agency/nordic-ugc-studio');
