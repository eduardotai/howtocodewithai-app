/** Canonical host. www is attached to the same Worker only so it can 301 here. */
export const APEX_HOST = "howtocodewithai.app";
export const WWW_HOST = `www.${APEX_HOST}`;

function hostnameOf(value: string): string {
  return value.split(":")[0].toLowerCase();
}

/** Absolute https URL on the apex, or null when the request is already canonical. */
export function apexUrlFromWww(requestUrl: string, hostHeader?: string | null): string | null {
  const url = new URL(requestUrl);
  const host = hostnameOf(hostHeader?.trim() || url.hostname);
  if (host !== WWW_HOST) return null;
  url.hostname = APEX_HOST;
  url.protocol = "https:";
  url.port = "";
  return url.toString();
}

export function redirectWwwToApex(request: Request): Response | null {
  const location = apexUrlFromWww(request.url, request.headers.get("host"));
  if (!location) return null;
  return Response.redirect(location, 301);
}
