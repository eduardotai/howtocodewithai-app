import {
  parseSubscribeBody,
  secretsConfigured,
  type NewsletterLanguage,
  type NewsletterSecrets,
  type SubscribeJson,
} from "./newsletter.ts";

const RESEND_CONTACTS = "https://api.resend.com/contacts";
const BODY_MAX = 4096;
const LANGUAGE_PROPERTY = "language";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export type SubscribeHandlerOptions = {
  env?: NewsletterSecrets;
  fetch?: FetchLike;
  log?: (message: string, extra?: Record<string, unknown>) => void;
};

function json(body: SubscribeJson, status = 200): Response {
  return Response.json(body, { status });
}

function missingSecretsMessage(secrets: NewsletterSecrets): string {
  const missing = [
    !secrets.RESEND_API_KEY?.trim() && "RESEND_API_KEY",
    !secrets.RESEND_AUDIENCE_ID?.trim() && "RESEND_AUDIENCE_ID",
  ].filter(Boolean);
  return `[newsletter] Signup is disabled: missing ${missing.join(" and ")}. Set them as Worker secrets (npx wrangler secret put <NAME>) and retry.`;
}

async function readWorkerSecrets(): Promise<NewsletterSecrets> {
  let apiKey = process.env.RESEND_API_KEY?.trim();
  let audienceId = process.env.RESEND_AUDIENCE_ID?.trim();
  try {
    const { env } = await import("cloudflare:workers");
    apiKey = env.RESEND_API_KEY?.trim() || apiKey;
    audienceId = env.RESEND_AUDIENCE_ID?.trim() || audienceId;
  } catch {
    // Node tests and non-Worker runtimes only have process.env.
  }
  return { RESEND_API_KEY: apiKey, RESEND_AUDIENCE_ID: audienceId };
}

function alreadyOk(status: number, body: string): boolean {
  if (status >= 200 && status < 300) return true;
  if (status === 409) return true;
  const lower = body.toLowerCase();
  return (
    lower.includes("already exists") ||
    lower.includes("already_exists") ||
    lower.includes("contact_already_exists") ||
    lower.includes("already been added") ||
    lower.includes("already a member") ||
    lower.includes("already in")
  );
}

function missingLanguageProperty(status: number, body: string): boolean {
  if (status !== 400 && status !== 422) return false;
  return body.toLowerCase().includes("propert");
}

type ResendOutcome = { ok: true } | { ok: false; status: number; body: string };

export function contactCreatePayload(email: string, segmentId: string, language: NewsletterLanguage | null) {
  return {
    email,
    unsubscribed: false,
    // Current Contacts API (Audiences → Segments, Nov 2025). `audience_id` is
    // deprecated and ignored: it creates a global contact with no membership.
    segments: [{ id: segmentId }],
    ...(language ? { properties: { [LANGUAGE_PROPERTY]: language } } : {}),
  };
}

export function contactSegmentUrl(email: string, segmentId: string) {
  return `${RESEND_CONTACTS}/${encodeURIComponent(email)}/segments/${encodeURIComponent(segmentId)}`;
}

async function addContactToSegment(
  params: { email: string; segmentId: string; apiKey: string },
  fetchImpl: FetchLike,
): Promise<ResendOutcome> {
  const response = await fetchImpl(contactSegmentUrl(params.email, params.segmentId), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      "Content-Type": "application/json",
    },
  });
  const body = await response.text().catch(() => "");
  if (alreadyOk(response.status, body)) return { ok: true };
  return { ok: false, status: response.status, body };
}

export async function createResendContact(
  params: {
    email: string;
    language: NewsletterLanguage;
    apiKey: string;
    audienceId: string;
  },
  fetchImpl: FetchLike = fetch,
): Promise<ResendOutcome> {
  const headers = {
    Authorization: `Bearer ${params.apiKey}`,
    "Content-Type": "application/json",
  };

  const postContact = (language: NewsletterLanguage | null) =>
    fetchImpl(RESEND_CONTACTS, {
      method: "POST",
      headers,
      body: JSON.stringify(contactCreatePayload(params.email, params.audienceId, language)),
    });

  try {
    let created = await postContact(params.language);
    let createdBody = await created.text().catch(() => "");

    if (!alreadyOk(created.status, createdBody) && missingLanguageProperty(created.status, createdBody)) {
      // Custom properties must already exist in Resend; signup still works without language.
      created = await postContact(null);
      createdBody = await created.text().catch(() => "");
    }

    if (!alreadyOk(created.status, createdBody)) {
      return { ok: false, status: created.status, body: createdBody };
    }

    // Always attach membership. Create with `segments` should do this for new
    // contacts; 409 (global contact already exists) still needs this POST.
    return addContactToSegment(
      { email: params.email, segmentId: params.audienceId, apiKey: params.apiKey },
      fetchImpl,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "network error";
    return { ok: false, status: 0, body: message };
  }
}

export async function handleSubscribeRequest(request: Request, options: SubscribeHandlerOptions = {}): Promise<Response> {
  const log = options.log ?? ((message, extra) => console.error(message, extra ?? ""));
  const secrets = options.env ?? (await readWorkerSecrets());

  let raw = "";
  try {
    raw = await request.text();
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }
  if (raw.length > BODY_MAX) return json({ ok: false, error: "invalid" }, 400);

  let payload: unknown;
  try {
    payload = raw ? JSON.parse(raw) : null;
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }

  const parsed = parseSubscribeBody(payload);
  if (!parsed.ok) return json({ ok: false, error: "invalid" }, 400);

  // Bots that fill the hidden field get a fake success; Resend is never called.
  if (parsed.honeypot) return json({ ok: true });

  if (!secretsConfigured(secrets)) {
    log(missingSecretsMessage(secrets));
    return json({ ok: false, error: "unavailable" }, 503);
  }

  const result = await createResendContact(
    {
      email: parsed.email,
      language: parsed.language,
      apiKey: secrets.RESEND_API_KEY,
      audienceId: secrets.RESEND_AUDIENCE_ID,
    },
    options.fetch ?? fetch,
  );

  if (result.ok) return json({ ok: true });

  log("[newsletter] Resend subscribe failed", { status: result.status, body: result.body.slice(0, 300) });
  return json({ ok: false, error: "unavailable" }, 503);
}
