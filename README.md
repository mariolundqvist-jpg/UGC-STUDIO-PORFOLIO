# UGC Studio

Nordisk, coach-ledd plattform som matchar brands med UGC-creators.

## Stack

- Next.js (App Router) + React + TypeScript
- Postgres via Cursor Apps (`DATABASE_URL`) — lokalt PGlite i `.pglite/`
- Creator-studio med profil, sociala länkar och video-portfolio
- Waitlist/leads API för brands & creators

## Utveckling

```bash
npm install
env -u DATABASE_URL npm run dev
```

Öppna http://127.0.0.1:3000 och http://127.0.0.1:3000/creator

## Bygg

```bash
env -u DATABASE_URL npm run build
```
