-- Seed the 6 live /skills prompts into D1 as already-approved rows.
-- Idempotent: INSERT ... SELECT WHERE NOT EXISTS (slug or stable id).
-- Does NOT touch rows that already exist, so pending editorial drafts stay pendente.
--
-- Workers Builds / `wrangler deploy` does NOT apply this. After merge, run:
--   npx wrangler d1 migrations apply howtocodewithai --remote
--   npx wrangler d1 migrations apply howtocodewithai-preview --remote
-- Apply after 0003 (one `migrations apply` command runs every pending file).

insert into drafts (
  id, status, slug, format, meta, source, stage, title, lead, body,
  kicker, topic, audience, list_kind, short_title, list_excerpt, who_label, reading_label,
  title_pt, lead_pt, body_pt, content_json, published_at, created_at, updated_at
)
select
  'skill-grill-with-docs',
  'aprovado',
  'grill-with-docs',
  'Skill',
  '/grill-with-docs',
  'Matt Pocock × NetworkChuck',
  'Perene',
  'Align before coding',
  'Gets the AI to read your project docs first and ask clarifying questions before writing any code.',
  'Read our project docs and decision notes (docs/glossary.md, docs/adr/*.md). Ask me about anything unclear before proposing a plan or code.',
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
  '{"kind":"skill","cmd":"/grill-with-docs","cat":"planejamento","title":"Align before coding","body":"Gets the AI to read your project docs first and ask clarifying questions before writing any code.","prompt":"Read our project docs and decision notes (docs/glossary.md, docs/adr/*.md). Ask me about anything unclear before proposing a plan or code.","step":"Step 1"}',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z'
where not exists (select 1 from drafts where slug = 'grill-with-docs' or id = 'skill-grill-with-docs');

insert into drafts (
  id, status, slug, format, meta, source, stage, title, lead, body,
  kicker, topic, audience, list_kind, short_title, list_excerpt, who_label, reading_label,
  title_pt, lead_pt, body_pt, content_json, published_at, created_at, updated_at
)
select
  'skill-to-spec',
  'aprovado',
  'to-spec',
  'Skill',
  '/to-spec',
  'Matt Pocock × NetworkChuck',
  'Perene',
  'Turn a chat into a clear plan',
  'Saves what you agreed on into a short plan listing the goal, what ''done'' looks like, and what to leave out.',
  'Turn our discussion into a short spec.md with: Goal, What Done Looks Like, Out of Scope, and Risks.',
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
  '{"kind":"skill","cmd":"/to-spec","cat":"planejamento","title":"Turn a chat into a clear plan","body":"Saves what you agreed on into a short plan listing the goal, what ''done'' looks like, and what to leave out.","prompt":"Turn our discussion into a short spec.md with: Goal, What Done Looks Like, Out of Scope, and Risks.","step":"Step 2"}',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z'
where not exists (select 1 from drafts where slug = 'to-spec' or id = 'skill-to-spec');

insert into drafts (
  id, status, slug, format, meta, source, stage, title, lead, body,
  kicker, topic, audience, list_kind, short_title, list_excerpt, who_label, reading_label,
  title_pt, lead_pt, body_pt, content_json, published_at, created_at, updated_at
)
select
  'skill-implement-spec',
  'aprovado',
  'implement-spec',
  'Skill',
  '/implement-spec',
  'Matt Pocock × NetworkChuck',
  'Perene',
  'Build one small task at a time',
  'Keeps the AI focused on a single task so the conversation stays short and accurate (under ~150k tokens).',
  'Implement only Task #2 from spec.md. Don''t change unrelated files, and verify your work with tests.',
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
  '{"kind":"skill","cmd":"/implement-spec","cat":"execucao","title":"Build one small task at a time","body":"Keeps the AI focused on a single task so the conversation stays short and accurate (under ~150k tokens).","prompt":"Implement only Task #2 from spec.md. Don''t change unrelated files, and verify your work with tests.","step":"Steps 3 & 4"}',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z'
where not exists (select 1 from drafts where slug = 'implement-spec' or id = 'skill-implement-spec');

insert into drafts (
  id, status, slug, format, meta, source, stage, title, lead, body,
  kicker, topic, audience, list_kind, short_title, list_excerpt, who_label, reading_label,
  title_pt, lead_pt, body_pt, content_json, published_at, created_at, updated_at
)
select
  'skill-code-review',
  'aprovado',
  'code-review',
  'Skill',
  '/code-review',
  'Matt Pocock × NetworkChuck',
  'Perene',
  'Review by risk, not line by line',
  'Spot changes that are hard to undo, see what else could break, and check that the result matches your plan.',
  'Review these changes focusing on: 1) hard-to-reverse decisions (database or public APIs), 2) what else in the app could break, and 3) anything that drifts from spec.md.',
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
  '{"kind":"skill","cmd":"/code-review","cat":"revisao","title":"Review by risk, not line by line","body":"Spot changes that are hard to undo, see what else could break, and check that the result matches your plan.","prompt":"Review these changes focusing on: 1) hard-to-reverse decisions (database or public APIs), 2) what else in the app could break, and 3) anything that drifts from spec.md.","step":"Step 5"}',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z'
where not exists (select 1 from drafts where slug = 'code-review' or id = 'skill-code-review');

insert into drafts (
  id, status, slug, format, meta, source, stage, title, lead, body,
  kicker, topic, audience, list_kind, short_title, list_excerpt, who_label, reading_label,
  title_pt, lead_pt, body_pt, content_json, published_at, created_at, updated_at
)
select
  'skill-retro',
  'aprovado',
  'retro',
  'Skill',
  '/retro',
  'Matt Pocock × NetworkChuck',
  'Perene',
  'Turn recurring mistakes into rules',
  'Converts feedback from code reviews into automated checks — lint rules, types, or tests — so the same bug doesn''t come back.',
  'Based on the review comments in this PR, suggest a linter rule, TypeScript check, or test that prevents this mistake from happening again.',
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
  '{"kind":"skill","cmd":"/retro","cat":"revisao","title":"Turn recurring mistakes into rules","body":"Converts feedback from code reviews into automated checks — lint rules, types, or tests — so the same bug doesn''t come back.","prompt":"Based on the review comments in this PR, suggest a linter rule, TypeScript check, or test that prevents this mistake from happening again.","step":"Step 6"}',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z'
where not exists (select 1 from drafts where slug = 'retro' or id = 'skill-retro');

insert into drafts (
  id, status, slug, format, meta, source, stage, title, lead, body,
  kicker, topic, audience, list_kind, short_title, list_excerpt, who_label, reading_label,
  title_pt, lead_pt, body_pt, content_json, published_at, created_at, updated_at
)
select
  'skill-improve-codebase-architecture',
  'aprovado',
  'improve-codebase-architecture',
  'Skill',
  '/improve-codebase-architecture',
  'Matt Pocock × NetworkChuck',
  'Perene',
  'Simplify tangled code',
  'Finds overly split, messy files and suggests how to group them behind a cleaner, easier-to-test interface.',
  'Look at this folder, point out where files are too tangled together, and suggest how to simplify them into a clean module with a small public interface.',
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
  '{"kind":"skill","cmd":"/improve-codebase-architecture","cat":"execucao","title":"Simplify tangled code","body":"Finds overly split, messy files and suggests how to group them behind a cleaner, easier-to-test interface.","prompt":"Look at this folder, point out where files are too tangled together, and suggest how to simplify them into a clean module with a small public interface.","step":"Code Health"}',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z',
  '2026-12-01T00:00:00.000Z'
where not exists (select 1 from drafts where slug = 'improve-codebase-architecture' or id = 'skill-improve-codebase-architecture');
