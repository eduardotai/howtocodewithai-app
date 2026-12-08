-- Additive catalog fields so /editorial can publish structured, bilingual guides.
-- Safe on production: only ADD COLUMN with defaults. Does not UPDATE or DELETE rows,
-- so the existing pending drafts stay pendente with their current copy.
--
-- Workers Builds / `wrangler deploy` does NOT apply this. After merge, run:
--   npx wrangler d1 migrations apply howtocodewithai --remote
--   npx wrangler d1 migrations apply howtocodewithai-preview --remote
-- (`--preview` database is bound only on branch preview Workers.)

alter table drafts add column kicker text not null default '';
alter table drafts add column topic text not null default 'contexto';
alter table drafts add column audience text not null default '["iniciante","avancado","times"]';
alter table drafts add column list_kind text not null default 'card';
alter table drafts add column short_title text not null default '';
alter table drafts add column list_excerpt text not null default '';
alter table drafts add column who_label text not null default '';
alter table drafts add column reading_label text not null default '';
alter table drafts add column title_pt text not null default '';
alter table drafts add column lead_pt text not null default '';
alter table drafts add column body_pt text not null default '';
alter table drafts add column content_json text not null default '';
