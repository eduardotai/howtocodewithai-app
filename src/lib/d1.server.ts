import { env } from "cloudflare:workers";
import type { z } from "zod";
import type { draftFields } from "@/lib/drafts-admin";

// Cloudflare D1 binding "DB" (wrangler.jsonc). SQL here is SQLite.
export async function query<T>(sql: string, ...params: unknown[]) {
  return (await env.DB.prepare(sql).bind(...params).all<T>()).results;
}

export async function insertDraft(f: z.infer<typeof draftFields>) {
  const [row] = await query<{ id: string }>(
    "insert into drafts (format, meta, source, stage, title, lead, body) values (?, ?, ?, ?, ?, ?, ?) returning id",
    f.format, f.meta, f.source, f.stage, f.title, f.lead, f.body,
  );
  try {
    await query(
      `update drafts set
        kicker = ?, topic = ?, audience = ?, list_kind = ?,
        short_title = ?, list_excerpt = ?, who_label = ?, reading_label = ?,
        title_pt = ?, lead_pt = ?, body_pt = ?
      where id = ?`,
      f.kicker,
      f.topic,
      JSON.stringify(f.audience),
      f.list_kind,
      f.short_title,
      f.list_excerpt,
      f.who_label,
      f.reading_label,
      f.title_pt,
      f.lead_pt,
      f.body_pt,
      row.id,
    );
  } catch (error) {
    console.error("[d1] catalog columns not applied yet; stored core draft fields only:", error);
  }
  return row.id;
}
