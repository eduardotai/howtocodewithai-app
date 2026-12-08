import { draftToEntry, predictApprovalSlug, type DraftRow } from "./catalog.ts";
import type { DraftStatus } from "./drafts.ts";
import { draftToSkill, isSkillRow, parseSkillJson, type Skill } from "./skills.ts";
import type { Entry } from "./taxonomy.ts";

export const DRAFT_PREVIEW_HEADERS: Record<string, string> = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex",
};

export type DraftPreview =
  | {
      kind: "entry";
      id: string;
      status: DraftStatus;
      slug: string;
      url: string;
      entry: Entry;
    }
  | {
      kind: "skill";
      id: string;
      status: DraftStatus;
      slug: string;
      url: string;
      skill: Skill;
    };

function previewStatus(value: string | undefined): DraftStatus {
  if (value === "aprovado" || value === "recusado") return value;
  return "pendente";
}

/** Map a drafts row (any status, slug may be null) onto the public Entry or Skill render. */
export function mapDraftPreview(row: DraftRow & { id?: string }, taken: Iterable<string>): DraftPreview | null {
  const skill = isSkillRow(row);
  const cmd = skill ? parseSkillJson(row.content_json).cmd : undefined;
  const slug = predictApprovalSlug({
    currentSlug: row.slug,
    title: row.title,
    skill,
    cmd,
    taken,
  });
  const status = previewStatus(row.status);
  const id = row.id ?? "";
  const withSlug = { ...row, slug };
  if (skill) {
    const mapped = draftToSkill(withSlug);
    if (!mapped) return null;
    return { kind: "skill", id, status, slug, url: "/skills", skill: mapped };
  }
  const entry = draftToEntry(withSlug);
  if (!entry) return null;
  return { kind: "entry", id, status, slug, url: `/entries/${slug}`, entry };
}

/**
 * Admin-only preview load. Returns null for anonymous visitors and missing rows
 * so the route can 404 without revealing that a draft exists.
 */
export async function loadDraftPreview(
  id: string,
  deps: {
    isAdmin: () => boolean | Promise<boolean>;
    loadById: (id: string) => Promise<(DraftRow & { id?: string }) | undefined>;
    takenSlugs: () => Promise<string[]>;
  },
): Promise<DraftPreview | null> {
  if (!(await deps.isAdmin())) return null;
  const row = await deps.loadById(id);
  if (!row) return null;
  return mapDraftPreview(row, await deps.takenSlugs());
}
