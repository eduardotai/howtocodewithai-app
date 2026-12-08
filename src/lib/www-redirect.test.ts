import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { APEX_HOST, WWW_HOST, apexUrlFromWww, redirectWwwToApex } from "./www-redirect.ts";

describe("apexUrlFromWww", () => {
  it("rewrites www to the apex and keeps path and query", () => {
    assert.equal(
      apexUrlFromWww(`https://${WWW_HOST}/entries/matt-pocock-networkchuck?x=1`),
      `https://${APEX_HOST}/entries/matt-pocock-networkchuck?x=1`,
    );
  });

  it("forces https and drops a non-default port", () => {
    assert.equal(apexUrlFromWww(`http://${WWW_HOST}:8080/fontes`), `https://${APEX_HOST}/fontes`);
  });

  it("leaves the apex and localhost alone", () => {
    assert.equal(apexUrlFromWww(`https://${APEX_HOST}/`), null);
    assert.equal(apexUrlFromWww("http://127.0.0.1:8080/"), null);
    assert.equal(apexUrlFromWww("http://localhost:8080/skills"), null);
  });

  it("honors the Host header when request.url is a loopback preview", () => {
    assert.equal(
      apexUrlFromWww("http://127.0.0.1:8788/fontes?x=1", WWW_HOST),
      `https://${APEX_HOST}/fontes?x=1`,
    );
    assert.equal(apexUrlFromWww("http://127.0.0.1:8788/", `${WWW_HOST}:443`), `https://${APEX_HOST}/`);
    assert.equal(apexUrlFromWww("http://127.0.0.1:8788/", APEX_HOST), null);
  });
});

describe("redirectWwwToApex", () => {
  it("returns a 301 for www and nothing otherwise", () => {
    const redirected = redirectWwwToApex(new Request(`https://${WWW_HOST}/jardim`));
    assert.ok(redirected);
    assert.equal(redirected.status, 301);
    assert.equal(redirected.headers.get("location"), `https://${APEX_HOST}/jardim`);
    assert.equal(redirectWwwToApex(new Request(`https://${APEX_HOST}/jardim`)), null);

    const viaHost = redirectWwwToApex(
      new Request("http://127.0.0.1:8788/jardim", { headers: { host: WWW_HOST } }),
    );
    assert.ok(viaHost);
    assert.equal(viaHost.status, 301);
    assert.equal(viaHost.headers.get("location"), `https://${APEX_HOST}/jardim`);
  });
});
