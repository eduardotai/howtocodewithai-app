import {
  AUDIENCE_LABEL,
  STAGE_EN,
  TOPICS,
  entries,
  type Audience,
  type Entry,
  type ListKind,
  type Stage,
  type Topic,
} from "./entries.ts";

export const CANONICAL_SLUGS = entries.map((entry) => entry.slug);

export function slugify(title: string) {
  return (
    title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "sintese"
  );
}

export function uniqueSlug(base: string, taken: Iterable<string>) {
  const used = new Set(taken);
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export const TOPICS_LIST: { key: Topic; label: string }[] = [
  { key: "contexto", label: TOPICS.contexto },
  { key: "revisao", label: TOPICS.revisao },
  { key: "agentes", label: TOPICS.agentes },
];

export const AUDIENCE_LIST: { key: Audience; label: string }[] = [
  { key: "iniciante", label: AUDIENCE_LABEL.iniciante },
  { key: "avancado", label: AUDIENCE_LABEL.avancado },
  { key: "times", label: AUDIENCE_LABEL.times },
];

export const LIST_KINDS: ListKind[] = ["featured", "banner", "card"];

export type DraftRow = {
  id?: string;
  status?: string;
  slug: string | null;
  format: string;
  meta: string;
  source: string;
  stage: Stage;
  title: string;
  lead: string;
  body: string;
  kicker?: string;
  topic?: string;
  audience?: string;
  list_kind?: string;
  short_title?: string;
  list_excerpt?: string;
  who_label?: string;
  reading_label?: string;
  title_pt?: string;
  lead_pt?: string;
  body_pt?: string;
  content_json?: string;
  published_at?: string | null;
};

const TOPICS_SET = new Set<string>(Object.keys(TOPICS));
const AUDIENCE_SET = new Set<string>(Object.keys(AUDIENCE_LABEL));
const LIST_KIND_SET = new Set<string>(LIST_KINDS);
const STAGE_SET = new Set<string>(Object.keys(STAGE_EN));

export function isTopic(value: string | undefined): value is Topic {
  return Boolean(value && TOPICS_SET.has(value));
}

export function isListKind(value: string | undefined): value is ListKind {
  return Boolean(value && LIST_KIND_SET.has(value));
}

export function isStage(value: string | undefined): value is Stage {
  return Boolean(value && STAGE_SET.has(value));
}

export function parseAudience(raw: string | undefined | null): Audience[] {
  if (!raw?.trim()) return ["iniciante", "avancado", "times"];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ["iniciante", "avancado", "times"];
    const audience = parsed.filter((item): item is Audience => typeof item === "string" && AUDIENCE_SET.has(item));
    return audience.length > 0 ? audience : ["iniciante", "avancado", "times"];
  } catch {
    return ["iniciante", "avancado", "times"];
  }
}

export function parseContentJson(raw: string | undefined | null): Partial<Entry> {
  if (!raw?.trim()) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as Partial<Entry>;
  } catch {
    return {};
  }
}

function overlay(value: string | undefined | null, fallback: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

/** Map a D1 drafts row onto the Entry shape the public pages already render. Column values win over content_json so the admin form can edit live copy. */
export function draftToEntry(row: DraftRow): Entry | null {
  if (!row.slug) return null;
  const parsed = parseContentJson(row.content_json);
  const title = overlay(row.title, parsed.title);
  if (!title) return null;
  // Admin "short summary" is the card/SEO excerpt. The article intro (`lead`)
  // stays in content_json so editing a card blurb cannot rewrite the H1 dek.
  const excerpt = overlay(row.lead, parsed.excerpt ?? parsed.lead) ?? "";
  const lead = parsed.lead || excerpt;
  return {
    ...parsed,
    slug: row.slug,
    title,
    excerpt,
    lead,
    status: "ready",
    source: overlay(row.meta, parsed.source) ?? row.format,
    origin: overlay(row.source, parsed.origin),
    kicker: overlay(row.kicker, parsed.kicker),
    stage: isStage(row.stage) ? row.stage : parsed.stage,
    body: row.body,
    topic: isTopic(row.topic) ? row.topic : parsed.topic,
    audience: row.audience ? parseAudience(row.audience) : parsed.audience,
    listKind: isListKind(row.list_kind) ? row.list_kind : (parsed.listKind ?? "card"),
    shortTitle: overlay(row.short_title, parsed.shortTitle),
    listExcerpt: overlay(row.list_excerpt, parsed.listExcerpt),
    who: overlay(row.who_label, parsed.who),
    readingLabel: overlay(row.reading_label, parsed.readingLabel),
    publishedAt: overlay(row.published_at ?? undefined, parsed.publishedAt),
    titlePt: overlay(row.title_pt, parsed.titlePt),
    leadPt: overlay(row.lead_pt, parsed.leadPt),
    bodyPt: overlay(row.body_pt, parsed.bodyPt),
  };
}

export function whoLabel(entry: Entry): string {
  if (entry.who) return entry.who;
  const audience = entry.audience ?? ["iniciante", "avancado", "times"];
  if (audience.length >= 3) return "All levels";
  if (audience.length === 1) return AUDIENCE_LABEL[audience[0]!];
  return audience.map((item) => AUDIENCE_LABEL[item]).join(" & ");
}

export function themeLabel(entry: Entry): string {
  return TOPICS[entry.topic ?? "contexto"];
}

export function readingLabel(entry: Entry): string {
  if (entry.readingLabel) return entry.readingLabel;
  return STAGE_EN[entry.stage ?? "Semente"];
}

export function listTitle(entry: Entry): string {
  return entry.shortTitle || entry.title;
}

export function gardenTopic(entry: Entry): string {
  return entry.gardenTopic || entry.source;
}

export function listExcerpt(entry: Entry): string {
  return entry.listExcerpt || entry.excerpt;
}

export function matchesFilters(entry: Entry, topic: string, audience: string): boolean {
  const entryTopic = entry.topic ?? "contexto";
  const entryAudience = entry.audience ?? ["iniciante", "avancado", "times"];
  return (topic === "todos" || entryTopic === topic) && (audience === "todos" || entryAudience.includes(audience as Audience));
}

function byPublishedAtDesc(a: Entry, b: Entry): number {
  const aTime = a.publishedAt ?? "";
  const bTime = b.publishedAt ?? "";
  if (aTime !== bTime) return bTime.localeCompare(aTime);
  return a.slug.localeCompare(b.slug);
}

/**
 * Live catalog rule:
 * - D1 rows with status=aprovado and a slug are published.
 * - Any slug that already exists in D1 (any status) is owned by D1, so unpublishing a seeded guide actually removes it.
 * - Bundled guides with no D1 row yet still appear (migration not applied yet).
 * - If D1 is unavailable, `d1Available` is false and the bundled 6 are used as a fallback.
 */
export function mergeCatalog(d1Available: boolean, rows: DraftRow[]): Entry[] {
  if (!d1Available) return [...entries];
  const owned = new Set(rows.map((row) => row.slug).filter((slug): slug is string => Boolean(slug)));
  const published = rows
    .filter((row) => row.status === "aprovado")
    .map(draftToEntry)
    .filter((entry): entry is Entry => Boolean(entry));
  const fallback = entries.filter((entry) => !owned.has(entry.slug));
  const bySlug = new Map<string, Entry>();
  for (const entry of [...fallback, ...published]) bySlug.set(entry.slug, entry);
  return [...bySlug.values()].sort(byPublishedAtDesc);
}

export function resolveEntry(d1Available: boolean, rowsForSlug: DraftRow[], slug: string): Entry | undefined {
  if (!d1Available) return entries.find((entry) => entry.slug === slug);
  const owned = rowsForSlug.filter((row) => row.slug === slug);
  if (owned.length > 0) {
    const published = owned.find((row) => row.status === "aprovado");
    return published ? (draftToEntry(published) ?? undefined) : undefined;
  }
  return entries.find((entry) => entry.slug === slug);
}

export function formatFromEntry(entry: Entry): string {
  const kicker = (entry.kicker ?? "").toLowerCase();
  if (kicker.includes("podcast") || kicker.includes("talk")) return "Podcast";
  if (kicker.includes("essay")) return "Artigo";
  if (kicker.includes("research") || kicker.includes("engineering") || kicker.includes("field")) return "Artigo";
  return "Artigo";
}
