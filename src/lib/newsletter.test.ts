import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isPlausibleEmail, parseSubscribeBody, toContactLanguage } from "./newsletter.ts";
import { createResendContact, handleSubscribeRequest, type FetchLike } from "./newsletter.server.ts";

const SECRETS = { RESEND_API_KEY: "re_test_key", RESEND_AUDIENCE_ID: "aud_123" };

function request(body: unknown) {
  return new Request("https://howtocodewithai.app/api/subscribe", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function mockFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>): FetchLike {
  return async (url, init) => handler(url, init);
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

describe("createResendContact", () => {
  it("POSTs email, audience, language property, and unsubscribed:false", async () => {
    let captured: { url: string; body: unknown } | undefined;
    const result = await createResendContact(
      { email: "ada@example.com", language: "pt-BR", apiKey: "re_test", audienceId: "aud_123" },
      mockFetch((url, init) => {
        captured = { url, body: JSON.parse(String(init?.body)) };
        return new Response(JSON.stringify({ id: "c1", object: "contact" }), { status: 201 });
      }),
    );
    assert.equal(result.ok, true);
    assert.equal(captured?.url, "https://api.resend.com/contacts");
    assert.deepEqual(captured?.body, {
      email: "ada@example.com",
      unsubscribed: false,
      audience_id: "aud_123",
      properties: { language: "pt-BR" },
    });
  });

  it("treats an already-subscribed 409 as success", async () => {
    const result = await createResendContact(
      { email: "ada@example.com", language: "en", apiKey: "re_test", audienceId: "aud_123" },
      mockFetch(() => new Response(JSON.stringify({ name: "contact_already_exists", message: "Contact already exists." }), { status: 409 })),
    );
    assert.equal(result.ok, true);
  });

  it("retries without properties when Resend rejects an unknown language property", async () => {
    const bodies: unknown[] = [];
    const result = await createResendContact(
      { email: "ada@example.com", language: "en", apiKey: "re_test", audienceId: "aud_123" },
      mockFetch((_url, init) => {
        const body = JSON.parse(String(init?.body));
        bodies.push(body);
        if (body.properties) {
          return new Response(JSON.stringify({ message: "Unknown contact property language" }), { status: 422 });
        }
        return new Response(JSON.stringify({ id: "c2" }), { status: 201 });
      }),
    );
    assert.equal(result.ok, true);
    assert.equal(bodies.length, 2);
    assert.ok("properties" in (bodies[0] as object));
    assert.equal("properties" in (bodies[1] as object), false);
  });
});

describe("handleSubscribeRequest", () => {
  it("creates a contact for a valid signup", async () => {
    const calls: string[] = [];
    const response = await handleSubscribeRequest(request({ email: "ada@example.com", lang: "en", website: "" }), {
      env: SECRETS,
      fetch: mockFetch((url) => {
        calls.push(url);
        return new Response("{}", { status: 201 });
      }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.deepEqual(calls, ["https://api.resend.com/contacts"]);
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
    const response = await handleSubscribeRequest(request({ email: "ada@example.com" }), {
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
    const response = await handleSubscribeRequest(request({ email: "ada@example.com" }), {
      env: SECRETS,
      fetch: mockFetch(() => new Response("internal", { status: 500 })),
      log: (message) => logs.push(message),
    });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { ok: false, error: "unavailable" });
    assert.match(logs.join("\n"), /Resend create contact failed/);
  });
});
