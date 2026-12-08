import { createFileRoute } from "@tanstack/react-router";

// Machine intake for the AI research pipeline: POST JSON draft fields with
// `Authorization: Bearer $INGEST_TOKEN`. Drafts always land as "pendente" — only the admin publishes.
export const Route = createFileRoute("/api/drafts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { bearerIsValid } = await import("@/lib/admin.server");
        if (!bearerIsValid(request.headers.get("authorization"))) return Response.json({ error: "unauthorized" }, { status: 401 });

        const { draftFields } = await import("@/lib/drafts-admin");
        const parsed = draftFields.safeParse(await request.json().catch(() => null));
        if (!parsed.success || !parsed.data.title) return Response.json({ error: "invalid draft", issues: parsed.error?.issues }, { status: 400 });

        const { insertDraft } = await import("@/lib/d1.server");
        const id = await insertDraft(parsed.data);
        return Response.json({ id, status: "pendente" }, { status: 201 });
      },
    },
  },
});
