import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CANONICAL_SLUGS, predictApprovalSlug, slugify, uniqueSlug } from "./catalog.ts";
import { FALLBACK_SKILL_SLUGS, skillSlugFromCmd } from "./skills.ts";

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

  it("assigns a skill slug from the command, without stealing a live guide URL", () => {
    const taken = new Set([...CANONICAL_SLUGS, ...FALLBACK_SKILL_SLUGS]);
    const slug = uniqueSlug(slugify(skillSlugFromCmd("/grill-with-docs")), taken);
    assert.equal(slug, "grill-with-docs-2");
    assert.equal(FALLBACK_SKILL_SLUGS.includes("grill-with-docs"), true);
  });
});

describe("predictApprovalSlug", () => {
  it("is the slug first approval would persist", () => {
    const taken = ["other-draft"];
    assert.equal(
      predictApprovalSlug({ currentSlug: null, title: "A brand new guide", taken }),
      uniqueSlug(slugify("A brand new guide"), new Set([...CANONICAL_SLUGS, ...FALLBACK_SKILL_SLUGS, ...taken])),
    );
    assert.equal(
      predictApprovalSlug({ currentSlug: null, title: "Align", skill: true, cmd: "/grill-with-docs", taken: [] }),
      "grill-with-docs-2",
    );
    assert.equal(predictApprovalSlug({ currentSlug: "kept-slug", title: "Changed title", taken: [] }), "kept-slug");
  });
});
