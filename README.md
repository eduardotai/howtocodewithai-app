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

D1 schema is **not** applied by Workers Builds. After deploy, run the commands in **D1 migrations** below (`--remote` on `howtocodewithai` and `howtocodewithai-preview`).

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

**One publishing pipeline.** Approving a draft in `/editorial` (status `aprovado`) is what makes a guide live: hub lists, `/jardim`, `/fontes`, `/entries/<slug>`, SEO tags, and `sitemap.xml`.

| Kind | Location | How it appears |
| --- | --- | --- |
| Live catalog | D1 table `drafts` where `status = 'aprovado'` | Hub, garden, sources, guide page, sitemap |
| Bundled fallback + seed | `src/lib/entries.ts` | Used only when D1 is down, or for a slug that has **no D1 row yet** (migration 0003 not applied). If D1 already has that slug, D1 wins — including unpublish. |
| Copy / PT-BR | `src/lib/i18n.ts` + optional `title_pt` / `lead_pt` / `body_pt` on the draft | Client language toggle. Existing guides keep the dictionary; new guides can store PT-BR in the admin. |
| Editorial drafts | D1 `drafts` (`pendente` / `recusado`) | `/editorial` only. Pending rows are never listed or added to the sitemap. |

Do not put `user_id` / personal data in D1; approved drafts are public.

### D1 migrations (manual — Workers Builds does not apply them)

`wrangler deploy` / Cloudflare Workers Builds ships the Worker only. Schema and seed live in `migrations-d1/` and must be applied separately:

```bash
npx wrangler d1 migrations apply howtocodewithai --remote
npx wrangler d1 migrations apply howtocodewithai-preview --remote
```

| File | What it does | Safe on production? |
| --- | --- | --- |
| `0001_drafts.sql` | Original drafts table | Already applied |
| `0002_catalog_columns.sql` | `ALTER TABLE … ADD COLUMN` (kicker, topic, bilingual fields, `content_json`, …) | Yes — additive, no row updates |
| `0003_seed_canonical_guides.sql` | `INSERT … SELECT WHERE NOT EXISTS` the 6 live guides as `aprovado` | Yes — never updates existing rows, so the 3 pending drafts stay `pendente` |
| `0004_seed_canonical_skills.sql` | `INSERT … SELECT WHERE NOT EXISTS` the 6 live `/skills` prompts as `aprovado` (`format = 'Skill'`) | Yes — never updates existing rows |

Apply pending files (one `migrations apply` command runs them in order) after this code is on `main`. Until 0003/0004 run, the original 6 guides still render from `entries.ts` and the original 6 skills from `src/lib/skills.ts`.

Regenerate 0003 after editing `src/lib/entries.ts`, and 0004 after editing `src/lib/skills.ts`:

```bash
node scripts/generate-guide-seed.mjs
node scripts/generate-skill-seed.mjs
```

## Manifest

`/manifest.webmanifest` is a static file (name HowToCodeWithAI, theme `#FBF9F6`). This is a reading site, not an offline PWA: `display` is `browser`, and there is no service worker.
