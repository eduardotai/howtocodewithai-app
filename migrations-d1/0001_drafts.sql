-- Editorial queue (Cloudflare D1 / SQLite): drafts only the admin can approve, reject or edit.
-- Approved rows are public at /entries/<slug>.
create table if not exists drafts (
  id text primary key default (lower(hex(randomblob(16)))),
  status text not null default 'pendente' check (status in ('pendente', 'aprovado', 'recusado')),
  slug text unique,
  format text not null default 'Artigo',
  meta text not null default '',
  source text not null default '',
  stage text not null default 'Semente' check (stage in ('Semente', 'Em Cultivo', 'Perene')),
  title text not null default '',
  lead text not null default '',
  body text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at text
);

create index if not exists drafts_status_idx on drafts (status, created_at desc);
