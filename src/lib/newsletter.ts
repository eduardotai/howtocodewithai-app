/**
 * Visitor language stored on the Resend contact (`properties.language`).
 * That string property must already exist in Resend (Contacts → Properties);
 * unknown keys are dropped (create still succeeds with `properties: {}`).
 */
export type NewsletterLanguage = "en" | "pt-BR";

export type NewsletterSecrets = {
  RESEND_API_KEY?: string;
  RESEND_AUDIENCE_ID?: string;
};

export type SubscribeError = "invalid" | "unavailable";

export type SubscribeJson = {
  ok: boolean;
  error?: SubscribeError;
};

const EMAIL_MAX = 320;

/**
 * Tight, obvious-junk filter — not a full RFC parser. Rejects missing TLD,
 * spaces, consecutive dots, quotes/brackets, and oversized input.
 */
export function isPlausibleEmail(value: string): boolean {
  if (value.length < 6 || value.length > EMAIL_MAX) return false;
  if (/[\s<>'"\\()]/.test(value)) return false;
  if (value.includes("..")) return false;
  const at = value.indexOf("@");
  if (at <= 0 || at !== value.lastIndexOf("@")) return false;
  const local = value.slice(0, at);
  const domain = value.slice(at + 1);
  if (!local || !domain) return false;
  if (local.startsWith(".") || local.endsWith(".")) return false;
  if (domain.startsWith(".") || domain.endsWith(".") || domain.startsWith("-")) return false;
  if (!/^[a-zA-Z0-9._%+-]+$/.test(local)) return false;
  if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(domain)) return false;
  return true;
}

export function toContactLanguage(lang: unknown): NewsletterLanguage {
  const value = String(lang ?? "")
    .trim()
    .toLowerCase()
    .replace("_", "-");
  if (value === "pt" || value === "pt-br") return "pt-BR";
  return "en";
}

export type ParsedSubscribe =
  | { ok: true; email: string; language: NewsletterLanguage; honeypot: boolean }
  | { ok: false; error: "invalid" };

/** JSON body from the footer form. `website` is a honeypot and must stay empty. */
export function parseSubscribeBody(input: unknown): ParsedSubscribe {
  if (!input || typeof input !== "object") return { ok: false, error: "invalid" };
  const rec = input as Record<string, unknown>;

  const website = typeof rec.website === "string" ? rec.website : "";
  if (website.trim() !== "") {
    return { ok: true, email: "honeypot@invalid", language: "en", honeypot: true };
  }

  const email = typeof rec.email === "string" ? rec.email.trim().toLowerCase() : "";
  if (!isPlausibleEmail(email)) return { ok: false, error: "invalid" };
  return { ok: true, email, language: toContactLanguage(rec.lang), honeypot: false };
}

export function secretsConfigured(secrets: NewsletterSecrets): secrets is { RESEND_API_KEY: string; RESEND_AUDIENCE_ID: string } {
  return Boolean(secrets.RESEND_API_KEY?.trim() && secrets.RESEND_AUDIENCE_ID?.trim());
}
