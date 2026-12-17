/**
 * Auto-arrange engine.
 *
 * Two honest modes:
 *  - "engine": deterministic, local content engine (always available, no keys).
 *  - "llm":    used only when AI_API_KEY is configured — calls an OpenAI-compatible
 *              chat completions endpoint to plan sections/order/copy, and falls
 *              back to the engine (reporting that) on any failure.
 *
 * Nothing here pretends an external service is connected: the active mode is
 * always returned to the UI and shown to the user.
 */
import { getProfileById, listMedia, updateMedia, updateProfile } from './repo/profiles';
import type { Locale, MediaItem, Profile } from './types';
import { sectionOrderKey } from './utils';

export type ArrangeMode = 'engine' | 'llm';

export type ArrangeChangeCode =
  | { code: 'sections'; count: number }
  | { code: 'order' }
  | { code: 'headline' }
  | { code: 'intro' }
  | { code: 'llmFallback'; message: string };

export interface ArrangeResult {
  mode: ArrangeMode;
  changes: ArrangeChangeCode[];
}

interface Plan {
  sections: Map<string, MediaItem['section']>;
  order: string[];
  headline?: string;
  intro?: string;
}

// ---------------------------------------------------------------------------
// Keyword heuristics (engine mode)
// ---------------------------------------------------------------------------

const RULES: Array<{ section: MediaItem['section']; re: RegExp; priority: number }> = [
  { section: 'testimonials', re: /testimonial|review|referral|feedback|rating|says about/i, priority: 1 },
  { section: 'ai', re: /\bAI[- ]|\bAI\b|generated|sora|runway|midjourney|veo ?\d|kling|lipsync/i, priority: 2 },
  { section: 'app', re: /\bapp\b|ui screen|screen recording|onboarding|walkthrough|app store/i, priority: 3 },
  { section: 'demo', re: /demo|how to|how-to|unboxing|tutorial|before ?& ?after|product demo|routine/i, priority: 4 },
  { section: 'ugc', re: /ugc|voiceover|talking head|selfie|skincare|haul|unbox/i, priority: 5 },
];

function inferSection(item: MediaItem): { section: MediaItem['section']; priority: number } | null {
  const text = `${item.title} ${item.description} ${item.campaignCategory} ${item.platform}`;
  let best: { section: MediaItem['section']; priority: number } | null = null;
  for (const rule of RULES) {
    if (rule.re.test(text)) {
      if (!best || rule.priority < best.priority) {
        best = { section: rule.section, priority: rule.priority };
      }
    }
  }
  return best;
}

function enginePlan(profile: Profile, media: MediaItem[]): Plan {
  const sections = new Map<string, MediaItem['section']>();
  let sectionMoves = 0;

  for (const item of media) {
    // Never move items OUT of the AI section — that label is deliberate.
    if (item.section === 'ai') {
      sections.set(item.id, 'ai');
      continue;
    }
    const guess = inferSection(item);
    if (guess && item.section === 'other') {
      sections.set(item.id, guess.section);
      sectionMoves++;
    } else if (guess && item.section === 'ugc' && guess.section !== 'ugc' && guess.priority <= 4) {
      sections.set(item.id, guess.section);
      sectionMoves++;
    } else {
      sections.set(item.id, item.section);
    }
  }

  // Order: canonical sections, videos first inside a section, newest first.
  const ordered = [...media].sort((a, b) => {
    const sa = sectionOrderKey(sections.get(a.id) ?? a.section);
    const sb = sectionOrderKey(sections.get(b.id) ?? b.section);
    if (sa !== sb) return sa - sb;
    if (a.kind !== b.kind) return a.kind === 'video' ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });

  const plan: Plan = {
    sections,
    order: ordered.map((m) => m.id),
  };

  if (!profile.headline.trim()) {
    const niche = profile.niches.slice(0, 2).join(' & ');
    const where = profile.location ? ` · ${profile.location}` : '';
    plan.headline =
      (niche ? `${niche} UGC creator` : 'UGC content creator') + where;
  }

  if (!profile.intro.trim()) {
    const langs = profile.languages.slice(0, 3).join(', ');
    const niches = profile.niches.slice(0, 2).join(', ');
    const n = media.filter((m) => m.isPublic).length;
    plan.intro =
      localeIntro(profile, langs, niches, n) ;
  }

  return plan;
}

function localeIntro(profile: Profile, langs: string, niches: string, n: number): string {
  // Profile copy language follows the interface locale of the editing session
  // (passed via process-level argument below); default English.
  const locale = (globalThis as { __arrangeLocale?: Locale }).__arrangeLocale ?? 'en';
  if (locale === 'sv') {
    const språk = langs || 'svenska & engelska';
    const nisch = niches ? ` inom ${niches}` : '';
    return `Jag skapar autentiskt UGC-innehåll${nisch} på ${språk}. ${n} exempel finns nedan — hör av dig inför nästa kampanj!`;
  }
  const languageList = langs || 'English';
  const nicheList = niches ? ` in ${niches}` : '';
  return `I create authentic UGC content${nicheList} in ${languageList}. ${n} examples below — happy to help with your next campaign!`;
}

// ---------------------------------------------------------------------------
// LLM mode (only when AI_API_KEY is set)
// ---------------------------------------------------------------------------

async function llmPlan(profile: Profile, media: MediaItem[]): Promise<Plan> {
  const baseUrl = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${process.env.AI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          {
            role: 'system',
            content:
              'You organize UGC creator portfolios. Reply ONLY with JSON: ' +
              '{"headline": string (<=160 chars, only if missing), "intro": string (<=300 chars, only if missing), ' +
              '"order": [mediaId...] (best first), "sections": {mediaId: "ugc"|"demo"|"testimonials"|"app"|"ai"|"other"}}. ' +
              'Never move items out of the "ai" section. Only include headline/intro keys when they should be filled.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              profile: {
                displayName: profile.displayName,
                headline: profile.headline,
                intro: profile.intro,
                location: profile.location,
                languages: profile.languages,
                niches: profile.niches,
              },
              media: media.map((m) => ({
                id: m.id,
                title: m.title,
                description: m.description,
                platform: m.platform,
                kind: m.kind,
                section: m.section,
              })),
            }),
          },
        ],
      }),
    });
    if (!res.ok) throw new Error(`AI HTTP ${res.status}`);
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content ?? '';
    const json = JSON.parse(raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')) as {
      headline?: string;
      intro?: string;
      order?: string[];
      sections?: Record<string, MediaItem['section']>;
    };

    const sections = new Map<string, MediaItem['section']>();
    for (const item of media) {
      const s = json.sections?.[item.id];
      sections.set(item.id, item.section === 'ai' ? 'ai' : s ?? item.section);
    }
    const validIds = new Set(media.map((m) => m.id));
    const order = (json.order ?? []).filter((id) => validIds.has(id));
    for (const id of validIds) if (!order.includes(id)) order.push(id);

    return {
      sections,
      order,
      headline: !profile.headline.trim() && json.headline ? json.headline.slice(0, 160) : undefined,
      intro: !profile.intro.trim() && json.intro ? json.intro.slice(0, 600) : undefined,
    };
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------

export async function arrangeProfile(profileId: string, locale: Locale = 'en'): Promise<ArrangeResult> {
  const profile = getProfileById(profileId);
  if (!profile) throw new Error('Profile not found');
  const media = listMedia(profileId);
  const changes: ArrangeChangeCode[] = [];

  (globalThis as { __arrangeLocale?: Locale }).__arrangeLocale = locale;

  let mode: ArrangeMode = 'engine';
  let plan: Plan;

  if (process.env.AI_API_KEY) {
    try {
      plan = await llmPlan(profile, media);
      mode = 'llm';
    } catch (err) {
      plan = enginePlan(profile, media);
      mode = 'engine';
      changes.push({
        code: 'llmFallback',
        message: err instanceof Error ? err.message : 'AI request failed',
      });
    }
  } else {
    plan = enginePlan(profile, media);
  }

  // --- apply: sections + ordering ---------------------------------------
  let sectionMoves = 0;
  media.forEach((item, i) => {
    const target = plan.sections.get(item.id) ?? item.section;
    const desiredOrderIndex = plan.order.indexOf(item.id);
    const position = desiredOrderIndex === -1 ? i : desiredOrderIndex;
    if (target !== item.section || position !== item.position) {
      updateMedia(item.id, { section: target, position });
      if (target !== item.section) sectionMoves++;
    }
  });
  if (sectionMoves > 0) changes.push({ code: 'sections', count: sectionMoves });
  changes.push({ code: 'order' });

  // --- apply: missing copy only (never overwrite user text) --------------
  const patch: Parameters<typeof updateProfile>[1] = {};
  if (plan.headline && !profile.headline.trim()) {
    patch.headline = plan.headline;
    changes.push({ code: 'headline' });
  }
  if (plan.intro && !profile.intro.trim()) {
    patch.intro = plan.intro;
    changes.push({ code: 'intro' });
  }
  if (Object.keys(patch).length) updateProfile(profileId, patch);

  return { mode, changes };
}

// ---------------------------------------------------------------------------
// Copy suggestions (headline / intro / bio)
// ---------------------------------------------------------------------------

export type SuggestField = 'headline' | 'intro' | 'bio';

export interface SuggestResult {
  suggestion: string;
  mode: ArrangeMode;
}

function engineSuggest(
  profile: Profile,
  mediaCount: number,
  field: SuggestField,
  variant: number,
  locale: Locale,
): string {
  const niche = profile.niches.slice(0, 2).join(' & ') || (locale === 'sv' ? 'innehåll' : 'content');
  const langs =
    profile.languages.slice(0, 3).join(locale === 'sv' ? ', ' : ', ') ||
    (locale === 'sv' ? 'svenska & engelska' : 'English & Swedish');
  const loc = profile.location;
  const name = profile.displayName.split(' ')[0];

  if (field === 'headline') {
    const en = [
      `${niche} UGC creator${loc ? ' — ' + loc : ''}`,
      `Authentic ${niche} videos that convert${loc ? ' · ' + loc : ''}`,
      `${niche} content in ${langs} — hooks that stop the scroll`,
      `Short-form ${niche} creator${loc ? ' based in ' + loc : ''}`,
    ];
    const sv = [
      `${niche}-UGC-kreatör${loc ? ' — ' + loc : ''}`,
      `Autentiska ${niche}-videor som konverterar${loc ? ' · ' + loc : ''}`,
      `${niche}-innehåll på ${langs} — hooks som stoppar scrollandet`,
      `Kortfilmskreatör inom ${niche}${loc ? ' baserad i ' + loc : ''}`,
    ];
    const list = locale === 'sv' ? sv : en;
    return list[variant % list.length];
  }

  if (field === 'intro') {
    const en = [
      `I create authentic ${niche} content in ${langs} — natural delivery, strong hooks, ready to post.${loc ? ' Based in ' + loc + '.' : ''}`,
      `${mediaCount}+ examples below. I help ${niche} brands turn features into short stories people finish watching — in ${langs}.`,
      `Fast turnaround, honest delivery, platform-native cuts for TikTok, Reels and Shorts.${loc ? ' Working from ' + loc + '.' : ''}`,
    ];
    const sv = [
      `Jag skapar autentiskt ${niche}-innehåll på ${langs} — naturligt levererat, starka hooks, klart att publicera.${loc ? ' Baserad i ' + loc + '.' : ''}`,
      `${mediaCount}+ exempel nedan. Jag hjälper ${niche}-varumärken förvandla funktioner till korta berättelser som faktiskt ses klart — på ${langs}.`,
      `Snabb leverans, ärlig ton och plattformsanpassade klipp för TikTok, Reels och Shorts.${loc ? ' Verksam från ' + loc + '.' : ''}`,
    ];
    const list = locale === 'sv' ? sv : en;
    return list[variant % list.length];
  }

  // bio
  const en = [
    `Hi, I'm ${name} — a UGC creator${loc ? ' based in ' + loc : ''} working with ${niche} brands.\n\nMy content feels like a friend's recommendation, not an ad: I shoot in natural light, write my own scripts and deliver platform-native cuts in ${langs}.\n\n${mediaCount} examples in my portfolio — happy to help with your next campaign.`,
    `I'm ${name}, a ${niche} UGC creator${loc ? ' from ' + loc : ''}.\n\nOver the years I've learned that the first three seconds decide everything. My videos open with a hook, keep a natural pace and end with a clear call to action — in ${langs}.\n\nAvailable for one-off campaigns and ongoing retainers.`,
  ];
  const sv = [
    `Hej, jag är ${name} — UGC-kreatör${loc ? ' baserad i ' + loc : ''} som jobbar med ${niche}-varumärken.\n\nMitt innehåll känns som en väns rekommendation, inte en annons: jag filmar i naturligt ljus, skriver mina egna manus och levererar plattformsanpassade klipp på ${langs}.\n\n${mediaCount} exempel i min portfölj — gärna med i er nästa kampanj.`,
    `Jag är ${name}, en ${niche}-UGC-kreatör${loc ? ' från ' + loc : ''}.\n\nJag har lärt mig att de första tre sekunderna avgör allt. Mina videor öppnar med en hook, har ett naturligt tempo och avslutar med en tydlig upmaning — på ${langs}.\n\nTillgänglig för engångskampanjer och löpande samarbeten.`,
  ];
  const list = locale === 'sv' ? sv : en;
  return list[variant % list.length];
}

async function llmSuggest(
  profile: Profile,
  field: SuggestField,
  variant: number,
): Promise<string> {
  const baseUrl = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${process.env.AI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.8,
        messages: [
          {
            role: 'system',
            content:
              `You write short portfolio copy for UGC creators. Reply with ONLY the ${field} text, no quotes, no labels. ` +
              (variant > 0 ? 'Give a clearly different alternative than before. ' : '') +
              (field === 'headline'
                ? 'Max 160 characters.'
                : field === 'intro'
                  ? '1-2 sentences, max 300 characters.'
                  : '2-3 short paragraphs, max 900 characters.'),
          },
          {
            role: 'user',
            content: JSON.stringify({
              name: profile.displayName,
              location: profile.location,
              languages: profile.languages,
              niches: profile.niches,
              current: profile[field],
            }),
          },
        ],
      }),
    });
    if (!res.ok) throw new Error(`AI HTTP ${res.status}`);
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('Empty AI response');
    return text.replace(/^["'\s]+|["'\s]+$/g, '');
  } finally {
    clearTimeout(timer);
  }
}

/** Suggests copy for a profile field. Mode is reported honestly to the UI. */
export async function suggestCopy(
  profile: Profile,
  mediaCount: number,
  field: SuggestField,
  variant: number,
  locale: Locale,
): Promise<SuggestResult> {
  if (process.env.AI_API_KEY) {
    try {
      const suggestion = await llmSuggest(profile, field, variant);
      return { suggestion, mode: 'llm' };
    } catch {
      // fall through to engine
    }
  }
  return { suggestion: engineSuggest(profile, mediaCount, field, variant, locale), mode: 'engine' };
}
