#!/usr/bin/env node
/**
 * Writes migrations-d1/0003_seed_canonical_guides.sql from src/lib/entries.ts.
 * Idempotent INSERTs (WHERE NOT EXISTS on slug/id). Never UPDATEs existing rows.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outPath = join(root, "migrations-d1/0003_seed_canonical_guides.sql");

function loadEntries() {
  const result = spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--input-type=module",
      "-e",
      `
        import { entries } from ${JSON.stringify(join(root, "src/lib/entries.ts"))};
        const formatFromEntry = (entry) => {
          const kicker = (entry.kicker ?? "").toLowerCase();
          if (kicker.includes("podcast") || kicker.includes("talk")) return "Podcast";
          return "Artigo";
        };
        const payload = entries.map((entry) => ({ entry, format: formatFromEntry(entry) }));
        process.stdout.write(JSON.stringify(payload));
      `,
    ],
    { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 },
  );
  if (result.status !== 0) {
    console.error(result.stderr);
    throw new Error("Failed to load entries.ts");
  }
  return JSON.parse(result.stdout);
}

function sqlString(value) {
  return `'${String(value ?? "").replaceAll("'", "''")}'`;
}

const payload = loadEntries();
const rows = Array.isArray(payload) && payload[0]?.entry ? payload : payload.map((entry) => ({ entry, format: "Artigo" }));

const header = `-- Seed the 6 live guides into D1 as already-approved rows.
-- Idempotent: INSERT ... SELECT WHERE NOT EXISTS (slug or stable id).
-- Does NOT touch rows that already exist, so the 3 pending editorial drafts stay pendente.
--
-- Apply after 0002 (same command applies every pending file):
--   npx wrangler d1 migrations apply howtocodewithai --remote
--   npx wrangler d1 migrations apply howtocodewithai-preview --remote

`;

const statements = rows.map(({ entry, format }) => {
  const id = `guide-${entry.slug}`;
  const audience = JSON.stringify(entry.audience ?? ["iniciante", "avancado", "times"]);
  const content = JSON.stringify(entry);
  return `insert into drafts (
  id, status, slug, format, meta, source, stage, title, lead, body,
  kicker, topic, audience, list_kind, short_title, list_excerpt, who_label, reading_label,
  title_pt, lead_pt, body_pt, content_json, published_at, created_at, updated_at
)
select
  ${sqlString(id)},
  'aprovado',
  ${sqlString(entry.slug)},
  ${sqlString(format)},
  ${sqlString(entry.source)},
  ${sqlString(entry.origin ?? "")},
  ${sqlString(entry.stage ?? "Perene")},
  ${sqlString(entry.title)},
  ${sqlString(entry.excerpt)},
  ${sqlString(entry.body ?? "")},
  ${sqlString(entry.kicker ?? "")},
  ${sqlString(entry.topic ?? "contexto")},
  ${sqlString(audience)},
  ${sqlString(entry.listKind ?? "card")},
  ${sqlString(entry.shortTitle ?? "")},
  ${sqlString(entry.listExcerpt ?? "")},
  ${sqlString(entry.who ?? "")},
  ${sqlString(entry.readingLabel ?? "")},
  ${sqlString(entry.titlePt ?? "")},
  ${sqlString(entry.leadPt ?? "")},
  ${sqlString(entry.bodyPt ?? "")},
  ${sqlString(content)},
  ${sqlString(entry.publishedAt ?? "2026-12-01T00:00:00.000Z")},
  ${sqlString(entry.publishedAt ?? "2026-12-01T00:00:00.000Z")},
  ${sqlString(entry.publishedAt ?? "2026-12-01T00:00:00.000Z")}
where not exists (select 1 from drafts where slug = ${sqlString(entry.slug)} or id = ${sqlString(id)});
`;
});

writeFileSync(outPath, header + statements.join("\n"));
console.log(`Wrote ${outPath} (${rows.length} guides)`);
