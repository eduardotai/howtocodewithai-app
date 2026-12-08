#!/usr/bin/env node
/**
 * Writes migrations-d1/0004_seed_canonical_skills.sql from src/lib/skills.ts.
 * Idempotent INSERTs (WHERE NOT EXISTS on slug/id). Never UPDATEs existing rows.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outPath = join(root, "migrations-d1/0004_seed_canonical_skills.sql");

function loadSkills() {
  const result = spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--input-type=module",
      "-e",
      `
        import { FALLBACK_SKILLS, skillSlugFromCmd } from ${JSON.stringify(join(root, "src/lib/skills.ts"))};
        process.stdout.write(JSON.stringify(FALLBACK_SKILLS.map((skill) => ({
          skill,
          slug: skillSlugFromCmd(skill.cmd),
        }))));
      `,
    ],
    { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 },
  );
  if (result.status !== 0) {
    console.error(result.stderr);
    throw new Error("Failed to load skills.ts");
  }
  return JSON.parse(result.stdout);
}

function sqlString(value) {
  return `'${String(value ?? "").replaceAll("'", "''")}'`;
}

const rows = loadSkills();
const publishedAt = "2026-12-01T00:00:00.000Z";

const header = `-- Seed the 6 live /skills prompts into D1 as already-approved rows.
-- Idempotent: INSERT ... SELECT WHERE NOT EXISTS (slug or stable id).
-- Does NOT touch rows that already exist, so pending editorial drafts stay pendente.
--
-- Workers Builds / \`wrangler deploy\` does NOT apply this. After merge, run:
--   npx wrangler d1 migrations apply howtocodewithai --remote
--   npx wrangler d1 migrations apply howtocodewithai-preview --remote
-- Apply after 0003 (one \`migrations apply\` command runs every pending file).

`;

const statements = rows.map(({ skill, slug }) => {
  const id = `skill-${slug}`;
  const content = JSON.stringify({ kind: "skill", ...skill });
  return `insert into drafts (
  id, status, slug, format, meta, source, stage, title, lead, body,
  kicker, topic, audience, list_kind, short_title, list_excerpt, who_label, reading_label,
  title_pt, lead_pt, body_pt, content_json, published_at, created_at, updated_at
)
select
  ${sqlString(id)},
  'aprovado',
  ${sqlString(slug)},
  'Skill',
  ${sqlString(skill.cmd)},
  'Matt Pocock × NetworkChuck',
  'Perene',
  ${sqlString(skill.title)},
  ${sqlString(skill.body)},
  ${sqlString(skill.prompt)},
  'Prompts & Skills',
  'contexto',
  '["iniciante","avancado","times"]',
  'card',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  ${sqlString(content)},
  ${sqlString(publishedAt)},
  ${sqlString(publishedAt)},
  ${sqlString(publishedAt)}
where not exists (select 1 from drafts where slug = ${sqlString(slug)} or id = ${sqlString(id)});
`;
});

writeFileSync(outPath, header + statements.join("\n"));
console.log(`Wrote ${outPath} (${rows.length} skills)`);
