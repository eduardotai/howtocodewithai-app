import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CANONICAL_SLUGS, predictApprovalSlug, slugify, uniqueSlug, type DraftRow } from "./catalog.ts";
import { FALLBACK_SKILLS, FALLBACK_SKILL_SLUGS, skillSlugFromCmd } from "./skills.ts";
import { loadDraftPreview, mapDraftPreview } from "./draft-preview.ts";

const grill = FALLBACK_SKILLS[0];
assert.ok(grill);

function articleRow(overrides: Partial<DraftRow> & Pick<DraftRow, "title">): DraftRow {
  return {
    id: "draft-article",
    format: "Artigo",
    meta: "Podcast · Example",
    source: "https://example.com",
    stage: "Semente",
    lead: "A short summary.",
    body: "Key point one.",
    slug: null,
    status: "pendente",
    ...overrides,
  };
}

function skillRow(overrides: Partial<DraftRow> & Pick<DraftRow, "title">): DraftRow {
  return {
    id: "draft-skill",
    format: "Skill",
    meta: "",
    source: "",
    stage: "Semente",
    lead: grill.body,
    body: grill.prompt,
    slug: null,
    status: "pendente",
    content_json: JSON.stringify({ kind: "skill", ...grill }),
    ...overrides,
  };
}

describe("predictApprovalSlug matches first approval", () => {
  it("keeps an existing slug so published URLs never change", () => {
    assert.equal(
      predictApprovalSlug({ currentSlug: "already-live", title: "A new title", taken: ["already-live"] }),
      "already-live",
    );
  });

  it("assigns the same article slug updateDraft would persist", () => {
    const title = "Lost in the Middle: degradação em janelas longas";
    const taken = ["other-draft"];
    const predicted = predictApprovalSlug({ currentSlug: null, title, taken });
    const approved = uniqueSlug(slugify(title), new Set([...CANONICAL_SLUGS, ...FALLBACK_SKILL_SLUGS, ...taken]));
    assert.equal(predicted, approved);
  });

  it("assigns the same skill slug from the command, without stealing a live prompt", () => {
    const taken: string[] = [];
    const predicted = predictApprovalSlug({
      currentSlug: null,
      title: grill.title,
      skill: true,
      cmd: grill.cmd,
      taken,
    });
    const approved = uniqueSlug(
      slugify(skillSlugFromCmd(grill.cmd)),
      new Set([...CANONICAL_SLUGS, ...FALLBACK_SKILL_SLUGS, ...taken]),
    );
    assert.equal(predicted, "grill-with-docs-2");
    assert.equal(predicted, approved);
  });
});

describe("mapDraftPreview", () => {
  it("maps article drafts to an Entry with the predicted /entries URL", () => {
    const preview = mapDraftPreview(articleRow({ title: "A brand new guide" }), []);
    assert.ok(preview);
    assert.equal(preview.kind, "entry");
    if (preview.kind !== "entry") return;
    assert.equal(preview.slug, "a-brand-new-guide");
    assert.equal(preview.url, "/entries/a-brand-new-guide");
    assert.equal(preview.entry.title, "A brand new guide");
    assert.equal(preview.status, "pendente");
  });

  it("maps format Skill and content_json.kind skill to a Skill card, not an article", () => {
    const byFormat = mapDraftPreview(skillRow({ title: grill.title }), []);
    assert.ok(byFormat);
    assert.equal(byFormat.kind, "skill");
    if (byFormat.kind !== "skill") return;
    assert.equal(byFormat.url, "/skills");
    assert.equal(byFormat.skill.cmd, grill.cmd);
    assert.equal(byFormat.skill.title, grill.title);
    assert.equal(byFormat.slug, "grill-with-docs-2");

    const byKind = mapDraftPreview(
      skillRow({
        format: "Artigo",
        title: grill.title,
        content_json: JSON.stringify({ kind: "skill", ...grill }),
      }),
      [],
    );
    assert.ok(byKind);
    assert.equal(byKind.kind, "skill");
  });

  it("previews rejected and approved rows, and reuses a stored slug", () => {
    const rejected = mapDraftPreview(
      articleRow({ title: "Held back", status: "recusado", slug: "held-back" }),
      ["held-back"],
    );
    assert.equal(rejected?.kind, "entry");
    assert.equal(rejected?.status, "recusado");
    assert.equal(rejected?.slug, "held-back");

    const approved = mapDraftPreview(
      skillRow({ title: grill.title, status: "aprovado", slug: "grill-with-docs" }),
      ["grill-with-docs"],
    );
    assert.equal(approved?.kind, "skill");
    assert.equal(approved?.status, "aprovado");
    assert.equal(approved?.slug, "grill-with-docs");
  });
});

describe("loadDraftPreview", () => {
  it("returns null for non-admin without reading the drafts row (404, no leak)", async () => {
    let loaded = false;
    const result = await loadDraftPreview("secret-id", {
      isAdmin: async () => false,
      loadById: async () => {
        loaded = true;
        return articleRow({ id: "secret-id", title: "Secret pending draft" });
      },
      takenSlugs: async () => [],
    });
    assert.equal(result, null);
    assert.equal(loaded, false);
  });

  it("returns null when the admin asks for a missing id", async () => {
    const result = await loadDraftPreview("missing", {
      isAdmin: async () => true,
      loadById: async () => undefined,
      takenSlugs: async () => [],
    });
    assert.equal(result, null);
  });

  it("loads any-status rows by id, including a null slug", async () => {
    const row = articleRow({ id: "abc", title: "Null slug pending", slug: null, status: "pendente" });
    const result = await loadDraftPreview("abc", {
      isAdmin: async () => true,
      loadById: async (id) => (id === "abc" ? row : undefined),
      takenSlugs: async () => ["taken"],
    });
    assert.ok(result);
    assert.equal(result.kind, "entry");
    assert.equal(result.slug, "null-slug-pending");
  });
});
