import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { entries, type Stage } from "@/lib/entries";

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
};
export type PublishedDraft = Omit<Draft, "id" | "status"> & { slug: string };

export const draftFields = z.object({
  format: z.string().trim().max(40).default("Artigo"),
  meta: z.string().trim().max(200).default(""),
  source: z.string().trim().max(2000).default(""),
  stage: z.enum(["Semente", "Em Cultivo", "Perene"]).default("Semente"),
  title: z.string().trim().max(300).default(""),
  lead: z.string().trim().max(2000).default(""),
  body: z.string().max(50_000).default(""),
});

const COLUMNS = "id, status, slug, format, meta, source, stage, title, lead, body";

async function query<T>(sql: string, ...params: unknown[]) {
  const mod = await import("@/lib/d1.server");
  return mod.query<T>(sql, ...params);
}

async function admin() {
  const mod = await import("@/lib/admin.server");
  await mod.requireAdmin();
}

export function slugify(title: string) {
  return (
    title
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "sintese"
  );
}

// ---- Admin (cookie-gated) ----

export const getAdminData = createServerFn({ method: "GET" }).handler(async () => {
  const { adminConfigured, isAdmin } = await import("@/lib/admin.server");
  if (!(await isAdmin())) return { configured: adminConfigured(), authed: false as const, drafts: [] as Draft[] };
  const drafts = await query<Draft>(`select ${COLUMNS} from drafts order by created_at desc`);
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
  const [row] = await query<{ id: string }>("insert into drafts (title) values ('Novo resumo') returning id");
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
    const [current] = await query<{ slug: string | null }>("select slug from drafts where id = ?", data.id);
    if (!current) throw new Error("Draft not found.");
    if (data.status === "aprovado" && !data.fields.title) throw new Error("Add a title before publishing.");

    // A slug is assigned once, on first approval, so published links never change.
    let slug = current.slug;
    if (!slug && data.status === "aprovado") {
      const base = slugify(data.fields.title);
      const taken = new Set([
        ...entries.map((entry) => entry.slug),
        ...(await query<{ slug: string }>("select slug from drafts where slug like ?", `${base}%`)).map((row) => row.slug),
      ]);
      slug = base;
      for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
    }

    const f = data.fields;
    const now = new Date().toISOString();
    await query(
      `update drafts set
        format = ?1, meta = ?2, source = ?3, stage = ?4, title = ?5, lead = ?6, body = ?7,
        status = coalesce(?8, status),
        slug = ?9,
        published_at = case when coalesce(?8, status) = 'aprovado' then coalesce(published_at, ?10) else published_at end,
        updated_at = ?10
      where id = ?11`,
      f.format, f.meta, f.source, f.stage, f.title, f.lead, f.body, data.status ?? null, slug, now, data.id,
    );
    return { slug };
  });

// ---- Public (approved only) ----

const PUBLIC_COLUMNS = "slug, format, meta, source, stage, title, lead, body";

// Public reads never take the site down: a DB outage just hides the published drafts.
export async function loadPublished(): Promise<PublishedDraft[]> {
  try {
    return await query<PublishedDraft>(`select ${PUBLIC_COLUMNS} from drafts where status = 'aprovado' order by published_at desc limit 50`);
  } catch (error) {
    console.error("[drafts] listPublished failed:", error);
    return [];
  }
}

export const listPublished = createServerFn({ method: "GET" }).handler(loadPublished);

export const getPublished = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().max(120) }))
  .handler(async ({ data }) => {
    try {
      const rows = await query<PublishedDraft>(`select ${PUBLIC_COLUMNS} from drafts where status = 'aprovado' and slug = ?`, data.slug);
      return rows[0] ?? null;
    } catch (error) {
      console.error("[drafts] getPublished failed:", error);
      return null;
    }
  });
