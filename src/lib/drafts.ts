import { createServerFn } from "@tanstack/react-start";
import type { DraftRow } from "@/lib/catalog";
import type { Skill } from "@/lib/skills";
import type { Entry, ListKind, Stage, Topic } from "@/lib/taxonomy";

export type DraftStatus = "pendente" | "aprovado" | "recusado";
export type Draft = {
  id: string;
  status: DraftStatus;
  slug: string | null;
  format: string;
  meta: string;
  source: string;
  stage: Stage;
  title: string;
  lead: string;
  body: string;
  kicker: string;
  topic: Topic;
  audience: string;
  list_kind: ListKind;
  short_title: string;
  list_excerpt: string;
  who_label: string;
  reading_label: string;
  title_pt: string;
  lead_pt: string;
  body_pt: string;
  content_json: string;
};
export type PublishedDraft = Omit<Draft, "id" | "status"> & { slug: string };

export async function queryDrafts<T>(sql: string, ...params: unknown[]) {
  const mod = await import("@/lib/d1.server");
  return mod.query<T>(sql, ...params);
}

function publishedSlug(data: unknown): string {
  const slug = typeof data === "object" && data && "slug" in data ? String((data as { slug: unknown }).slug) : "";
  return slug.length > 0 && slug.length <= 120 ? slug : "";
}

async function loadDraftRows(): Promise<{ ok: true; rows: DraftRow[] } | { ok: false }> {
  try {
    const rows = await queryDrafts<DraftRow>(`select * from drafts where slug is not null`);
    return { ok: true, rows };
  } catch (error) {
    console.error("[drafts] D1 catalog read failed:", error);
    return { ok: false };
  }
}

/** Public catalog: approved D1 rows + bundled fallback. Catalog/entries stay off the client graph. */
export async function loadCatalog(): Promise<Entry[]> {
  const { mergeCatalog } = await import("@/lib/catalog");
  const result = await loadDraftRows();
  if (!result.ok) return mergeCatalog(false, []);
  return mergeCatalog(true, result.rows);
}

export async function loadEntry(slug: string): Promise<Entry | undefined> {
  const { resolveEntry } = await import("@/lib/catalog");
  try {
    const rows = await queryDrafts<DraftRow>(`select * from drafts where slug = ?`, slug);
    return resolveEntry(true, rows, slug);
  } catch (error) {
    console.error("[drafts] loadEntry failed:", error);
    return resolveEntry(false, [], slug);
  }
}

export async function loadPublished(): Promise<Entry[]> {
  return loadCatalog();
}

export async function loadSkills(): Promise<Skill[]> {
  const { mergeSkills } = await import("@/lib/skills");
  const result = await loadDraftRows();
  if (!result.ok) return mergeSkills(false, []);
  return mergeSkills(true, result.rows);
}

export const listPublished = createServerFn({ method: "GET" }).handler(loadCatalog);

export const listPublishedSkills = createServerFn({ method: "GET" }).handler(loadSkills);

export const getPublished = createServerFn({ method: "GET" })
  .validator((data: unknown) => {
    const slug = publishedSlug(data);
    if (!slug) throw new Error("invalid slug");
    return { slug };
  })
  .handler(async ({ data }) => (await loadEntry(data.slug)) ?? null);
