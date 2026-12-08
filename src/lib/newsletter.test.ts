import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isPlausibleEmail, parseSubscribeBody, toContactLanguage } from "./newsletter.ts";
import {
  contactCreatePayload,
  contactSegmentUrl,
  createResendContact,
  handleSubscribeRequest,
  type FetchLike,
} from "./newsletter.server.ts";

const SECRETS = { RESEND_API_KEY: "re_test_key", RESEND_AUDIENCE_ID: "91b74956-d713-4b63-bb31-401eacb2e008" };
const SEGMENT_ID = SECRETS.RESEND_AUDIENCE_ID;
const EMAIL = "ada@example.com";
const SEGMENT_URL = contactSegmentUrl(EMAIL, SEGMENT_ID);

function request(body: unknown) {
  return new Request("https://howtocodewithai.app/api/subscribe", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

type Call = { url: string; method: string; body: unknown };

function mockFetch(handler: (call: Call) => Response | Promise<Response>): FetchLike {
  return async (url, init) => {
    const method = (init?.method ?? "GET").toUpperCase();
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    return handler({ url, method, body });
  };
}

function record(calls: Call[], handler?: (call: Call) => Response): FetchLike {
  return mockFetch((call) => {
    calls.push(call);
    return handler?.(call) ?? new Response("{}", { status: call.url.includes("/segments/") ? 200 : 201 });
  });
}

describe("isPlausibleEmail", () => {
  it("accepts ordinary addresses", () => {
    assert.equal(isPlausibleEmail("ada@example.com"), true);
    assert.equal(isPlausibleEmail("first.last+tag@mail.co.uk"), true);
  });

  it("rejects obviously bad input", () => {
    for (const value of [
      "",
      "not-an-email",
      "a@b",
      "foo@",
      "@bar.com",
      "foo@bar",
      "foo@bar.c",
      "foo bar@example.com",
      "foo@exam ple.com",
      "foo..bar@example.com",
      "foo@example..com",
      "<ada@example.com>",
      "ada@example.com\n",
      `${"a".repeat(318)}@x.co`,
    ]) {
      assert.equal(isPlausibleEmail(value), false, value);
    }
  });
});

describe("parseSubscribeBody", () => {
  it("normalizes email and maps pt → pt-BR", () => {
    assert.deepEqual(parseSubscribeBody({ email: " Ada@Example.COM ", lang: "pt" }), {
      ok: true,
      email: "ada@example.com",
      language: "pt-BR",
      honeypot: false,
    });
  });

  it("defaults language to en", () => {
    const parsed = parseSubscribeBody({ email: "ada@example.com" });
    assert.equal(parsed.ok && parsed.language, "en");
  });

  it("treats a filled honeypot as a silent bot catch", () => {
    const parsed = parseSubscribeBody({ email: "bot@spam.com", website: "https://spam.test", lang: "en" });
    assert.equal(parsed.ok, true);
    assert.equal(parsed.ok && parsed.honeypot, true);
  });

  it("rejects missing or invalid email", () => {
    assert.deepEqual(parseSubscribeBody(null), { ok: false, error: "invalid" });
    assert.deepEqual(parseSubscribeBody({ email: "nope" }), { ok: false, error: "invalid" });
  });
});

describe("toContactLanguage", () => {
  it("maps UI and locale tags onto Resend property values", () => {
    assert.equal(toContactLanguage("pt"), "pt-BR");
    assert.equal(toContactLanguage("pt-BR"), "pt-BR");
    assert.equal(toContactLanguage("pt_br"), "pt-BR");
    assert.equal(toContactLanguage("en"), "en");
    assert.equal(toContactLanguage(undefined), "en");
  });
});

describe("Resend request shape", () => {
  it("creates contacts with segments[], not deprecated audience_id", () => {
    const payload = contactCreatePayload(EMAIL, SEGMENT_ID, "pt-BR");
    assert.deepEqual(payload, {
      email: EMAIL,
      unsubscribed: false,
      segments: [{ id: SEGMENT_ID }],
      properties: { language: "pt-BR" },
    });
    assert.equal("audience_id" in payload, false);
  });

  it("encodes the email in the add-to-segment path", () => {
    assert.equal(
      contactSegmentUrl(EMAIL, SEGMENT_ID),
      `https://api.resend.com/contacts/${encodeURIComponent(EMAIL)}/segments/${SEGMENT_ID}`,
    );
  });
});

describe("createResendContact", () => {
  it("POSTs /contacts then POST /contacts/{email}/segments/{id}", async () => {
    const calls: Call[] = [];
    const result = await createResendContact(
      { email: EMAIL, language: "pt-BR", apiKey: "re_test", audienceId: SEGMENT_ID },
      record(calls),
    );
    assert.equal(result.ok, true);
    assert.equal(calls.length, 2);
    assert.deepEqual(calls[0], {
      url: "https://api.resend.com/contacts",
      method: "POST",
      body: contactCreatePayload(EMAIL, SEGMENT_ID, "pt-BR"),
    });
    assert.deepEqual(calls[1], { url: SEGMENT_URL, method: "POST", body: null });
  });

  it("adds an already-existing global contact to the segment", async () => {
    const calls: Call[] = [];
    const result = await createResendContact(
      { email: EMAIL, language: "en", apiKey: "re_test", audienceId: SEGMENT_ID },
      record(calls, (call) => {
        if (call.url === "https://api.resend.com/contacts") {
          return new Response(JSON.stringify({ name: "contact_already_exists", message: "Contact already exists." }), { status: 409 });
        }
        return new Response(JSON.stringify({ id: SEGMENT_ID }), { status: 200 });
      }),
    );
    assert.equal(result.ok, true);
    assert.equal(calls[1]?.url, SEGMENT_URL);
  });

  it("treats already-in-segment as success", async () => {
    const result = await createResendContact(
      { email: EMAIL, language: "en", apiKey: "re_test", audienceId: SEGMENT_ID },
      mockFetch((call) => {
        if (call.url.includes("/segments/")) {
          return new Response(JSON.stringify({ message: "Contact is already a member of this segment." }), { status: 409 });
        }
        return new Response("{}", { status: 201 });
      }),
    );
    assert.equal(result.ok, true);
  });

  it("retries without properties when Resend rejects an unknown language property, then still attaches the segment", async () => {
    const calls: Call[] = [];
    const result = await createResendContact(
      { email: EMAIL, language: "en", apiKey: "re_test", audienceId: SEGMENT_ID },
      record(calls, (call) => {
        if (call.url === "https://api.resend.com/contacts" && call.body && typeof call.body === "object" && "properties" in call.body) {
          return new Response(JSON.stringify({ message: "Unknown contact property language" }), { status: 422 });
        }
        return new Response("{}", { status: call.url.includes("/segments/") ? 200 : 201 });
      }),
    );
    assert.equal(result.ok, true);
    assert.equal(calls.length, 3);
    assert.ok(calls[0]?.body && typeof calls[0].body === "object" && "properties" in calls[0].body);
    assert.deepEqual(calls[1]?.body, contactCreatePayload(EMAIL, SEGMENT_ID, null));
    assert.equal(calls[2]?.url, SEGMENT_URL);
  });

  it("does not add to a segment when create fails for another reason", async () => {
    const calls: Call[] = [];
    const result = await createResendContact(
      { email: EMAIL, language: "en", apiKey: "re_test", audienceId: SEGMENT_ID },
      record(calls, () => new Response("internal", { status: 500 })),
    );
    assert.equal(result.ok, false);
    assert.equal(calls.length, 1);
  });
});

describe("handleSubscribeRequest", () => {
  it("creates a contact and attaches the segment", async () => {
    const calls: Call[] = [];
    const response = await handleSubscribeRequest(request({ email: EMAIL, lang: "en", website: "" }), {
      env: SECRETS,
      fetch: record(calls),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.deepEqual(
      calls.map((call) => call.url),
      ["https://api.resend.com/contacts", SEGMENT_URL],
    );
  });

  it("does not call Resend when the honeypot is filled", async () => {
    let called = false;
    const response = await handleSubscribeRequest(request({ email: "bot@spam.com", website: "http://spam" }), {
      env: SECRETS,
      fetch: mockFetch(() => {
        called = true;
        return new Response("{}", { status: 201 });
      }),
    });
    assert.equal(response.status, 200);
    assert.equal(called, false);
  });

  it("returns invalid without calling Resend for a bad email", async () => {
    let called = false;
    const response = await handleSubscribeRequest(request({ email: "not-an-email" }), {
      env: SECRETS,
      fetch: mockFetch(() => {
        called = true;
        return new Response("{}", { status: 201 });
      }),
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { ok: false, error: "invalid" });
    assert.equal(called, false);
  });

  it("fails gracefully when secrets are missing", async () => {
    const logs: string[] = [];
    let called = false;
    const response = await handleSubscribeRequest(request({ email: EMAIL }), {
      env: {},
      fetch: mockFetch(() => {
        called = true;
        return new Response("{}", { status: 201 });
      }),
      log: (message) => logs.push(message),
    });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { ok: false, error: "unavailable" });
    assert.equal(called, false);
    assert.match(logs.join("\n"), /RESEND_API_KEY/);
    assert.match(logs.join("\n"), /RESEND_AUDIENCE_ID/);
  });

  it("returns a friendly error when Resend is down", async () => {
    const logs: string[] = [];
    const response = await handleSubscribeRequest(request({ email: EMAIL }), {
      env: SECRETS,
      fetch: mockFetch(() => new Response("internal", { status: 500 })),
      log: (message) => logs.push(message),
    });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { ok: false, error: "unavailable" });
    assert.match(logs.join("\n"), /Resend subscribe failed/);
  });
});
