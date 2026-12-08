import { createFileRoute } from "@tanstack/react-router";

// Public newsletter signup: POST { email, lang, website? } → Resend Audience contact.
// API key stays on the Worker (RESEND_API_KEY / RESEND_AUDIENCE_ID secrets).
export const Route = createFileRoute("/api/subscribe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleSubscribeRequest } = await import("@/lib/newsletter.server");
        return handleSubscribeRequest(request);
      },
    },
  },
});
