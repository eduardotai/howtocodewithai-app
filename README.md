# HowToCodeWithAI

Bilingual (English / PT-BR) site at [howtocodewithai.app](https://howtocodewithai.app): practical guides and summaries on coding with AI. The language toggle is client-side (`localStorage`); SSR always renders English.

## Stack

- TanStack Start + React 19 + Vite 8 + Tailwind 4
- Cloudflare Workers (`wrangler.jsonc`, Worker name `howtocodewithai`)
- Cloudflare D1 for the `/editorial` draft queue (binding `DB`)

## Local development

```bash
npm install
npm run dev          # http://localhost:8080
npm run typecheck
npm test
npm run build        # production Worker bundle in dist/
```

`npm run build` also runs `db:migrate`. That is a leftover Postgres migrator; it no-ops unless `DATABASE_URL` is set. Editorial data uses D1 (`migrations-d1/`), not that path.

Local Worker runtime (D1, secrets from `.dev.vars`):

```bash
npx wrangler dev
```

## Deploy

Push to `main`. **Cloudflare Workers Builds** runs `npm run build` and deploys Worker `howtocodewithai`. Do not add a Vercel project.

D1 schema: `npx wrangler d1 migrations apply howtocodewithai --remote` (and the preview database if you use branch previews).

## Secrets and bindings

Set as **Worker secrets** (dashboard → Workers → `howtocodewithai` → Settings → Variables and Secrets, or `npx wrangler secret put <NAME>`). Never commit values.

| Name | Required | Used for |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Yes (min 12 chars) | `/editorial` login. Unset → panel locked for everyone. |
| `INGEST_TOKEN` | No until the ingest API is used (min 24 chars) | `POST /api/drafts` bearer token. |
| `RESEND_API_KEY` | For live footer signup | Resend API. Never send to the client. Unset → form shows a friendly error. |
| `RESEND_AUDIENCE_ID` | For live footer signup | Resend Audience / Segment id. |
| D1 binding `DB` | Yes | Database `howtocodewithai` (preview: `howtocodewithai-preview`). |

Local secrets: copy `.dev.vars.example` to `.dev.vars` (gitignored).

Footer signup is `POST /api/subscribe` (`src/routes/api/subscribe.ts` + `src/lib/newsletter.server.ts`). It adds the email to the Resend audience; already-subscribed counts as success. Capture only — no broadcasts.

## Where content lives

| Kind | Location | How it appears |
| --- | --- | --- |
| Published guides | `src/lib/entries.ts` | `/entries/<slug>`, hub, sitemap |
| Copy / PT-BR | `src/lib/i18n.ts` | Client language toggle |
| Editorial drafts | D1 table `drafts` | `/editorial` (owner). Approved rows also show as `/entries/<slug>` and on the hub |

Do not store drafts in `entries.ts`. Do not put `user_id` / personal data in D1; approved drafts are public.

## Manifest

`/manifest.webmanifest` is a static file (name HowToCodeWithAI, theme `#FBF9F6`). This is a reading site, not an offline PWA: `display` is `browser`, and there is no service worker.
