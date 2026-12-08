import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { DraftRow } from "@/lib/catalog";
import { queryDrafts, type Draft } from "@/lib/drafts";
import { SKILL_FORMAT, isSkillRow, nextSkillContentJson, parseSkillJson, skillSlugFromCmd } from "@/lib/skills";
import type { Audience, ListKind, Topic } from "@/lib/taxonomy";

export const draftFields = z.object({
  format: z.string().trim().max(40).default("Artigo"),
  meta: z.string().trim().max(200).default(""),
  source: z.string().trim().max(2000).default(""),
  stage: z.enum(["Semente", "Em Cultivo", "Perene"]).default("Semente"),
  title: z.string().trim().max(300).default(""),
  lead: z.string().trim().max(2000).default(""),
  body: z.string().max(50_000).default(""),
  kicker: z.string().trim().max(80).default(""),
  topic: z.enum(["contexto", "revisao", "agentes"]).default("contexto"),
  audience: z
    .array(z.enum(["iniciante", "avancado", "times"]))
    .min(1)
    .max(3)
    .default(["iniciante", "avancado", "times"]),
  list_kind: z.enum(["featured", "banner", "card"]).default("card"),
  short_title: z.string().trim().max(300).default(""),
  list_excerpt: z.string().trim().max(2000).default(""),
  who_label: z.string().trim().max(80).default(""),
  reading_label: z.string().trim().max(80).default(""),
  title_pt: z.string().trim().max(300).default(""),
  lead_pt: z.string().trim().max(2000).default(""),
  body_pt: z.string().max(50_000).default(""),
  cmd: z.string().trim().max(80).default(""),
  cat: z.enum(["planejamento", "execucao", "revisao"]).default("planejamento"),
  prompt: z.string().max(50_000).default(""),
  step: z.string().trim().max(80).default(""),
});

async function admin() {
  const mod = await import("@/lib/admin.server");
  await mod.requireAdmin();
}

export function audienceJson(audience: Audience[]): string {
  return JSON.stringify(audience);
}

function emptyDraftExtras() {
  return {
    kicker: "",
    topic: "contexto" as Topic,
    audience: '["iniciante","avancado","times"]',
    list_kind: "card" as ListKind,
    short_title: "",
    list_excerpt: "",
    who_label: "",
    reading_label: "",
    title_pt: "",
    lead_pt: "",
    body_pt: "",
    content_json: "",
  };
}

function withDraftDefaults<T extends Partial<Draft>>(row: T): T & ReturnType<typeof emptyDraftExtras> {
  return { ...emptyDraftExtras(), ...row };
}

export const getAdminData = createServerFn({ method: "GET" }).handler(async () => {
  const { adminConfigured, isAdmin } = await import("@/lib/admin.server");
  if (!(await isAdmin())) return { configured: adminConfigured(), authed: false as const, drafts: [] as Draft[] };
  const drafts = (await queryDrafts<Draft>(`select * from drafts order by created_at desc`)).map((row) =>
    withDraftDefaults(row),
  );
  return { configured: true, authed: true as const, drafts };
});

export const adminLogin = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(500) }))
  .handler(async ({ data }) => {
    const { signIn } = await import("@/lib/admin.server");
    return { ok: await signIn(data.password) };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const { signOut } = await import("@/lib/admin.server");
  signOut();
});

export const createDraft = createServerFn({ method: "POST" }).handler(async () => {
  await admin();
  const [row] = await queryDrafts<{ id: string }>("insert into drafts (title) values ('Novo resumo') returning id");
  return row.id;
});

export const updateDraft = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string().max(64),
      fields: draftFields,
      status: z.enum(["pendente", "aprovado", "recusado"]).optional(),
    }),
  )
  .handler(async ({ data }) => {
    await admin();
    const [current] = await queryDrafts<{ slug: string | null; format: string; content_json?: string | null }>(
      "select * from drafts where id = ?",
      data.id,
    );
    if (!current) throw new Error("Draft not found.");
    if (data.status === "aprovado" && !data.fields.title) throw new Error("Add a title before publishing.");

    const skill = data.fields.format === SKILL_FORMAT || isSkillRow(current);
    const format = skill ? SKILL_FORMAT : data.fields.format;
    const existingSkill = parseSkillJson(current.content_json);
    const cmd = skill ? data.fields.cmd || existingSkill.cmd || "" : "";
    if (data.status === "aprovado" && skill && !skillSlugFromCmd(cmd)) {
      throw new Error("Add a command (e.g. /grill-with-docs) before publishing.");
    }

    // A slug is assigned once, on first approval, so published links never change.
    let slug = current.slug;
    if (!slug && data.status === "aprovado") {
      const { predictApprovalSlug } = await import("@/lib/catalog");
      const taken = (await queryDrafts<{ slug: string }>("select slug from drafts where slug is not null")).map((row) => row.slug);
      slug = predictApprovalSlug({ currentSlug: null, title: data.fields.title, skill, cmd, taken });
    }

    const f = data.fields;
    const now = new Date().toISOString();
    const prompt = skill ? f.prompt || f.body : f.body;
    // Original columns (0001) — always present. content_json is not written for
    // articles so approving cannot wipe a seeded guide. Skills merge into
    // content_json below, keeping cmd/cat/prompt/step when the form omits them.
    await queryDrafts(
      `update drafts set
        format = ?1, meta = ?2, source = ?3, stage = ?4, title = ?5, lead = ?6, body = ?7,
        status = coalesce(?8, status),
        slug = ?9,
        published_at = case when coalesce(?8, status) = 'aprovado' then coalesce(published_at, ?10) else published_at end,
        updated_at = ?10
      where id = ?11`,
      format,
      f.meta,
      f.source,
      f.stage,
      f.title,
      f.lead,
      prompt,
      data.status ?? null,
      slug,
      now,
      data.id,
    );
    try {
      await queryDrafts(
        `update drafts set
          kicker = ?1, topic = ?2, audience = ?3, list_kind = ?4,
          short_title = ?5, list_excerpt = ?6, who_label = ?7, reading_label = ?8,
          title_pt = ?9, lead_pt = ?10, body_pt = ?11, updated_at = ?12
        where id = ?13`,
        f.kicker,
        f.topic,
        audienceJson(f.audience),
        f.list_kind,
        f.short_title,
        f.list_excerpt,
        f.who_label,
        f.reading_label,
        f.title_pt,
        f.lead_pt,
        f.body_pt,
        now,
        data.id,
      );
      if (skill) {
        await queryDrafts(
          `update drafts set content_json = ?1, updated_at = ?2 where id = ?3`,
          nextSkillContentJson(current.content_json, { ...f, cmd, prompt }),
          now,
          data.id,
        );
      }
    } catch (error) {
      console.error("[drafts] catalog columns not applied yet; saved core fields only:", error);
    }
    return { slug };
  });

export const getDraftPreview = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data }) => {
    const { isAdmin } = await import("@/lib/admin.server");
    const { loadDraftPreview } = await import("@/lib/draft-preview");
    return loadDraftPreview(data.id, {
      isAdmin,
      loadById: async (id) => {
        const [row] = await queryDrafts<DraftRow>("select * from drafts where id = ?", id);
        return row;
      },
      takenSlugs: async () =>
        (await queryDrafts<{ slug: string }>("select slug from drafts where slug is not null")).map((row) => row.slug),
    });
  });
