import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CANONICAL_SLUGS, slugify, uniqueSlug } from "./catalog.ts";

describe("slugify", () => {
  it("strips accents and punctuation", () => {
    assert.equal(slugify("Lost in the Middle: degradação em janelas longas"), "lost-in-the-middle-degradacao-em-janelas-longas");
  });
});

describe("uniqueSlug", () => {
  it("never steals a live guide URL when approving a related draft", () => {
    const taken = new Set(CANONICAL_SLUGS);
    const slug = uniqueSlug("context-rot-lost-in-the-middle", taken);
    assert.equal(slug, "context-rot-lost-in-the-middle-2");
    assert.equal(CANONICAL_SLUGS.includes("context-rot-lost-in-the-middle"), true);
  });
});
