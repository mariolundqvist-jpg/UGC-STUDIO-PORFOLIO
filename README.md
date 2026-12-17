# UGC Studio — portfolios for UGC creators & agencies

A working SaaS MVP where UGC creators (and agencies managing many creators) build
professional portfolio pages without code: upload videos/photos, add bio, languages,
niches, services and packages, **auto-arrange with AI**, preview, then publish to a
shareable link for **$12.98 one-time**.

Full plan + data model: [`docs/IMPLEMENTATION-PLAN.md`](docs/IMPLEMENTATION-PLAN.md)

---

## Run it

```bash
npm install
npm run seed     # sample accounts + content (safe to re-run)
npm run dev      # http://localhost:3000
# or production:
npm run build && npm start
```

No configuration required — SQLite file DB, local media storage, session auth and a
clearly-labeled **test checkout** all work out of the box.

### Sample logins (password `demo1234` for all)

| Role | Email | What you'll see |
|---|---|---|
| Creator | `demo@ugcstudio.app` | Alva Lindqvist — published portfolio, messages, payments |
| Agency | `agency@ugcstudio.app` | Nordic UGC Studio — 4 creators (published/incomplete/draft), invites, roster |
| Owner | `nora@ugcstudio.app` | Nora Berg — creator who accepted an agency invite |

**Public sample pages:** `/p/alva-lindqvist`, `/p/nora-berg`, `/p/sofia-lind`,
`/agency/nordic-ugc-studio`

---

## What works (tested end-to-end)

- **Auth** — signup (creator/agency), login, logout, DB-backed sessions, scrypt hashing,
  **password reset** (no email service: a one-hour reset link is created and shown to
  copy/send manually, same honest pattern as invites; resets revoke all sessions),
  account settings (name, language, password), **account deletion** cascades profiles,
  media and messages.
- **Creator portfolio builder** — profile (photo upload, name, location, headline, intro,
  bio, languages, niches, social links), media library (upload video/image *or* external
  URL incl. YouTube embed; title, description, platform, campaign category, section,
  per-item public toggle, reorder, delete), sections (UGC / demos / testimonials / app /
  **AI-generated** / other), services & packages (deliverables, prices in **USD/EUR/SEK/GBP**,
  highlight), contact settings (mailto or built-in form), inbox for form messages, slug
  editor, delete portfolio, **preview before publishing**.
- **Auto-arrange (“AI”)** — one click groups items into the right sections, reorders them
  and fills missing headline/intro. Runs the **built-in local layout engine** by default;
  uses an LLM only if `AI_API_KEY` is set — the UI always shows which mode ran.
- **AI copy suggestions** — a *Suggest* button next to headline, intro and bio cycles
  through alternative copy (engine templates or LLM when configured), with the active
  mode shown next to the button; suggestions stay editable until you save.
- **Insights** — `/dashboard/insights` shows per-portfolio view statistics: 30-day bar
  chart, totals, best day, message counts (view history is tracked on every public-page
  view). No chart library — plain CSS bars.
- **Duplicate portfolio** — copies profile, media files (duplicated on disk so deletes
  don't collide), offerings and settings into a new draft; owner or managing agency.
- **Publish flow** — checklist, **$12.98 one-time unlock** (test checkout until Stripe is
  configured), publish/unpublish, copy shareable link `/p/<slug>`, view counter.
- **Agency dashboard** — create/invite/delete creators, status badges
  (published / draft / incomplete), completeness %, search + filters (language, niche,
  location, content type), roster toggles, agency settings (name, description, website,
  logo upload), public roster page `/agency/<slug>` (published + featured only),
  invite links with accept flow (auto-attach on signup).
- **Public portfolio** — responsive desktop/mobile design, large media previews with
  native video controls (HTTP Range supported), sticky nav, clearly labeled AI section,
  services/pricing cards, contact form → editor inbox, agency attribution, EN/SV UI.
- **i18n** — full English + Swedish dictionaries, cookie-based switcher, structure ready
  for more languages (`src/lib/dictionaries/`).
- **Privacy controls** — edit, unpublish, delete portfolio, delete account; unpublished
  pages are invisible to visitors but previewable by their owner.

## What needs configuration (optional)

| Env var | Effect when set |
|---|---|
| `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` | Real $12.98 Stripe Checkout + signed webhook (`/api/webhooks/stripe`). Until then: labeled **TEST checkout**, no charges. |
| `AI_API_KEY` (+ `AI_BASE_URL`, `AI_MODEL`) | Auto-arrange copy comes from an OpenAI-compatible model. Until then: built-in engine (honest “Engine” badge in UI). |
| `SESSION_SECRET` | Cookie signing secret (auto-generated dev secret otherwise). |
| `NEXT_PUBLIC_SITE_URL` | Absolute URLs in share links (defaults to request origin). |

Not included on purpose (no fake integrations): email delivery — invite and
password-reset links are shown to copy/send manually; production media host
(S3/Cloudinary) and Postgres — swap points are isolated in `src/lib/media.ts` and
`src/lib/db.ts`.

## Tech stack (why)

- **Next.js 15 (App Router) + TypeScript** — one codebase for marketing site, app,
  public portfolios and APIs; SSR makes portfolio pages fast and shareable.
- **SQLite (`better-sqlite3`)** — zero-config persistent storage; SQL isolated in
  `src/lib/repo/*` for a mechanical Postgres migration later.
- **Session cookies + `scrypt`** — auditable auth with revocable DB sessions, no
  third-party dependency.
- **Tailwind CSS 3.4** — consistent blue-led design system across app and public pages.
- **zod** — shared client/server validation with field-level error messages.
- **stripe** — official SDK, used only when keys are present.

## Project layout

```
src/app/(site)          landing, pricing
src/app/p/[slug]        public portfolios        src/app/agency/[slug]  public roster
src/app/dashboard/*     editor, preview, publish, agency, account
src/app/api/*           auth, profiles, media (Range), checkout, webhook, agency, invites
src/components/*        ui, site, editor, portfolio, agency, publish, account
src/lib/*               db, auth, validation, payments, ai, i18n (client/server), repos
scripts/seed.ts         sample data (re-runnable)
storage/                SQLite db + uploaded media (git-ignored)
public/samples/         generated sample imagery
```

## Notes

- Seeded portfolios are **fictional demo content** marked published with `provider=demo`
  test payments so every state is visible locally — re-run `npm run seed` to reset.
- Sample videos in seed data link to Google's public sample MP4s (external URLs).
