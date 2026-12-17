# UGC Studio — Implementation Plan & Data Model

## 1. Product summary

A SaaS platform where UGC creators (and creator agencies) build professional, shareable
portfolio pages without code: upload videos/photos, add bio, languages, niches, services,
rates and packages, preview, then publish to a public URL (`/p/<slug>`) to send to brands.
One portfolio costs **$12.98 one-time** to publish. Agencies get a dashboard to manage many
creator profiles plus a public roster page. Initial languages: **English + Swedish**.

## 2. Tech stack (and why)

| Layer | Choice | Reason |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | One codebase for marketing site, app dashboard, public portfolio pages and API routes; SSR makes public portfolios fast and indexable; React Server Components keep the public pages light. |
| Styling | **Tailwind CSS 3.4** | Fast, consistent design system; easy to keep the blue-led identity coherent across app + public pages. |
| Database | **SQLite via `better-sqlite3`** | Zero-config persistent storage that works out of the box (file-based). SQL lives in a thin repository layer (`lib/repo/*`), so swapping to Postgres later is mechanical. No cloud service needed to run the MVP. |
| Auth | **Session cookies (HMAC-signed) + `scrypt` password hashing** | Standard, auditable, no third-party dependency. Sessions are DB-backed rows so logout-everywhere and account deletion really revoke access. |
| Media | **Local validated uploads** (`storage/uploads`) served through an authenticated-free public route with HTTP `Range` support | Real upload pipeline (type/size validation, random filenames, inline serving). Not a fake CDN. Path to S3/Cloudinary is a single repository swap, documented in README. |
| Validation | **zod** | Shared client/server schemas, helpful error messages. |
| Payments | **Stripe Checkout (real code) + clearly-labeled demo mode** | Publish requires a **$12.98** one-time payment. If `STRIPE_SECRET_KEY` is set → real Stripe Checkout + signed webhook. If not → an explicitly labeled **TEST checkout** (never pretends a real charge happened). |
| AI arrangement | **Built-in layout engine (always works) + optional OpenAI-compatible LLM** | "AI arranges your portfolio": a real content engine (grouping, ordering, completeness, generated headline/intro suggestions) runs offline. If `AI_API_KEY` is set, an LLM enhances bio/headline/copy. UI always shows which mode is active — no fake AI. |
| i18n | **Dictionary-based (`en`, `sv`) + locale cookie** | Typed keys, easy to add languages later; public pages and UI both localized. |

## 3. Main user flows (MVP)

1. **Sign up / log in** → creator or agency account.
2. **Create creator profile** (name, location, intro, bio, photo, languages, niches, socials, contact).
3. **Add portfolio media** — upload video/image or add external URL; title, description, platform,
   campaign category, section (UGC videos / Product demos / Testimonials / App videos / **AI-generated** / Other), public toggle.
4. **Auto-arrange** — "AI" button organizes sections, orders items, fills missing copy (engine mode or LLM mode, shown honestly).
5. **Add services & packages** (deliverables, starting prices).
6. **Preview** the exact public page before publishing.
7. **Publish**: one-time **$12.98** checkout (test mode until Stripe is configured) → published → copy shareable link `/p/<slug>`.
8. **Agency**: create/invite creators, see status (draft / published / incomplete), search & filter by
   language, niche, location, content type, pick roster members → public `/agency/<slug>` roster.
9. **Privacy**: edit anytime, unpublish anytime, delete portfolio, delete account (cascades data + files).

## 4. Data model (SQLite)

```
users               — account (email, scrypt hash, name, role: creator|agency, locale)
   └ agency fields live ONLY here (agency_name, agency_slug, agency_description,
      agency_website, agency_logo) → agency info stays separate from creator info.

sessions            — DB-backed sessions (id, user_id, expires_at) → real revocation

profiles            — one creator portfolio page
   owner_user_id    nullable: creator owner (NULL = agency-managed until claimed)
   agency_user_id   nullable: managing agency (separation of concerns)
   slug (public URL), display_name, headline, location, intro, bio, photo,
   languages[], niches[], socials[{platform,url}], contact_email,
   contact_mode (email|form), status (draft|published), show_ai_section,
   featured_on_roster, view_count, timestamps

profile_members     — profile_id, user_id, role (owner|editor) → agency staff access

invites             — agency invite tokens (email, token, profile_id?, status, expiry)
                      → invited creators get ownership after signing up

media               — portfolio examples
   profile_id, section (ugc|demo|testimonials|app|ai|other), kind (video|image),
   title, description, platform, campaign_category,
   source (upload|url), file_path | external_url,
   is_public, position, timestamps

offerings           — services & packages
   profile_id, kind (service|package), title, description,
   deliverables[], price, currency, highlighted, position

contact_messages    — public contact form submissions (profile_id, name, email, message, read)

payments            — profile_id, user_id, amount_cents (1298), currency usd,
                      status (pending|succeeded|failed), provider (demo|stripe),
                      provider_reference → publish entitlement per portfolio
```

**Publish rule**: `status=published` allowed only when a `succeeded` payment exists for that
profile (demo mode records `provider=demo`, clearly labeled). Unpublish/delete always free.

**Completeness rule** (drives dashboard status): photo + ≥3 public media + bio ≥120 chars +
≥1 offering + contact + languages + niches → `published` / `incomplete` / `draft` badges.

## 5. Page map

**Public:** `/` landing · `/pricing` · `/login` · `/signup` · `/invite/<token>` ·
`/p/<slug>` portfolio · `/agency/<slug>` roster
**App:** `/dashboard` (home) · `/dashboard/editor` (tabs: Profile, Media, AI, Services,
Contact, Settings) · `/dashboard/preview` · `/dashboard/publish` (checkout + link) ·
`/agency` (creators, filters, invites, roster) · `/account`
**API:** `/api/auth/*` · `/api/profiles/*` · `/api/media/[id]` (Range serving) ·
`/api/checkout` · `/api/webhooks/stripe` · `/api/agency/*` · `/api/invites/accept` ·
`/api/profiles/[id]/contact` · `/api/profiles/[id]/arrange` · `/api/account`

## 6. Design direction

Refined **blue-led** identity: deep navy (`#0A1B33`) hero/footer bands, royal blue primary
(`#1D4ED8`), sky accent (`#38BDF8`), cool white surfaces (`#F5F8FC`) — no green/beige mains.
Large media previews (16:9 cards, play overlay), Inter variable typography, generous spacing,
obvious affordances for non-technical users. Public portfolios: hero with big photo/name,
sticky section nav, media grid, services/pricing cards, highlighted package, contact CTA.
Fully responsive (mobile: single column, chip nav).

## 7. Delivery phases in this build

1. Scaffold + design system + i18n dictionaries
2. DB schema/migrations + repository layer + seed data (sample accounts & content)
3. Auth (signup/login/logout/session) + account settings
4. Profile editor (all tabs) + media upload pipeline + validation
5. Auto-arrange engine (+ optional LLM) 
6. Public portfolio renderer + contact form + preview
7. Payments ($12.98) + publish/unpublish/share
8. Agency dashboard + invites + roster
9. Sample content polish, tests (build + smoke), README

## 8. What needs configuration later (documented, not faked)

- `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` → real $12.98 charges (test mode works now)
- `AI_API_KEY` (+ `AI_BASE_URL`, `AI_MODEL`) → LLM-powered copy/arranging (built-in engine works now)
- Production media host (S3/Cloudinary) and Postgres — swap points documented in README
