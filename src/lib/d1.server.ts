import { env } from "cloudflare:workers";
import type { z } from "zod";
import type { draftFields } from "@/lib/drafts";

// Cloudflare D1 binding "DB" (wrangler.jsonc). SQL here is SQLite.
export async function query<T>(sql: string, ...params: unknown[]) {
  return (await env.DB.prepare(sql).bind(...params).all<T>()).results;
}

export async function insertDraft(f: z.infer<typeof draftFields>) {
  const [row] = await query<{ id: string }>(
    "insert into drafts (format, meta, source, stage, title, lead, body) values (?, ?, ?, ?, ?, ?, ?) returning id",
    f.format, f.meta, f.source, f.stage, f.title, f.lead, f.body,
  );
  return row.id;
}
