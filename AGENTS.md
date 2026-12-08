# HowToCodeWithAI

This repo is **howtocodewithai.app**, a bilingual EN / PT-BR content site. It started as a Grok App Builder (Nitro/Vercel) scaffold and now deploys to **Cloudflare Workers**. `.grok/` is leftover template material — not the deploy contract.

## Product

- Public pages: `/`, `/fontes`, `/skills`, `/jardim`, `/entries/<slug>`
- Owner-only `/editorial` (password cookie, D1 drafts)
- Language: client toggle in `localStorage`; SSR is always English
- Do **not** change design or copy unless asked

## Stack (do not revert)

- TanStack Start + React 19 + Vite + Tailwind 4
- `@cloudflare/vite-plugin` in `vite.config.ts`
- `wrangler.jsonc` → Worker `howtocodewithai`, D1 binding `DB`
- **Not** Vercel, **not** Nitro. Do not add `vercel.json`, `nitro()`, or `serverDir: "./server"`.

## Content

- Guides: `src/lib/entries.ts` (source of truth for published articles)
- UI strings / PT-BR: `src/lib/i18n.ts`
- Drafts: Cloudflare D1 (`migrations-d1/0001_drafts.sql`), via `src/lib/d1.server.ts` + `src/lib/drafts.ts`
- SEO tags: `src/lib/seo.ts` and route `head()` — crawlers never saw the old Nitro PWA middleware
- Web manifest: static `public/manifest.webmanifest` (not `/__grok/...`)

Approved D1 drafts are world-readable. Do not persist personal data there. Do not import `authMiddleware` / `requireUserId` for editorial — that is Grok-template Better Auth, unused for site accounts.

## Local and CI

```bash
npm install
npm run dev          # Vite on 0.0.0.0:8080
npm run typecheck
npm test
npm run build        # must pass before merge
```

`npm run build` also runs `scripts/migrate.mjs` (Postgres). It skips without `DATABASE_URL`. D1 migrations are Wrangler’s, not that script.

## Secrets

Worker secrets only (never a `.env` in git): `ADMIN_PASSWORD`, optional `INGEST_TOKEN`, and for newsletter signup `RESEND_API_KEY` + `RESEND_AUDIENCE_ID`. D1 is the `DB` binding in `wrangler.jsonc`.

## www

`src/start.ts` 301s `www.howtocodewithai.app` → `https://howtocodewithai.app` (path + query). Wrangler `routes` mark both hostnames as custom domains so deploy can create www DNS. If that record is still NXDOMAIN after deploy, add it in the Cloudflare dashboard (see the PR that introduced the routes).

## Files to leave alone unless the task names them

- `public/__grok/` and `server/middleware` are **gone on purpose** (Grok/Nitro chrome that never ran on Workers).
- Newsletter: footer form → `POST /api/subscribe` (`src/lib/newsletter*`). Needs Worker secrets `RESEND_API_KEY` and `RESEND_AUDIENCE_ID`.
- Platform leftovers that still run locally (`src/lib/auth/*`, `src/lib/db.ts`, `scripts/grok-pwa-*`, `PreviewHostBridge`) are unused in production but wired into the Vite app; do not rip them out in a drive-by.
