import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { entries } from "./entries.ts";
import {
  draftToEntry,
  listExcerpt,
  listTitle,
  mergeCatalog,
  parseAudience,
  resolveEntry,
  type DraftRow,
} from "./catalog.ts";
import { FALLBACK_SKILLS } from "./skills.ts";

const matt = entries.find((entry) => entry.slug === "matt-pocock-networkchuck");
assert.ok(matt);

function row(overrides: Partial<DraftRow> & Pick<DraftRow, "slug" | "title">): DraftRow {
  return {
    format: "Artigo",
    meta: "",
    source: "",
    stage: "Semente",
    lead: "Lead",
    body: "Body",
    status: "aprovado",
    ...overrides,
  };
}

describe("parseAudience", () => {
  it("defaults to all levels and ignores junk", () => {
    assert.deepEqual(parseAudience(""), ["iniciante", "avancado", "times"]);
    assert.deepEqual(parseAudience('["avancado","times"]'), ["avancado", "times"]);
    assert.deepEqual(parseAudience("not-json"), ["iniciante", "avancado", "times"]);
  });
});

describe("draftToEntry", () => {
  it("prefers admin columns over content_json so saving in /editorial updates the live page", () => {
    const entry = draftToEntry(
      row({
        slug: "new-guide",
        title: "Edited title",
        lead: "Edited lead",
        body: "Edited body",
        kicker: "Field Report",
        source: "https://example.com",
        meta: "Edited source line",
        stage: "Perene",
        topic: "revisao",
        audience: '["times"]',
        list_kind: "card",
        title_pt: "Título editado",
        content_json: JSON.stringify({
          title: "Old title",
          excerpt: "Old excerpt",
          sections: [{ id: "one", kicker: "A", title: "Section", blocks: [{ kind: "p", text: "Hello" }] }],
        }),
      }),
    );
    assert.ok(entry);
    assert.equal(entry.title, "Edited title");
    assert.equal(entry.excerpt, "Edited lead");
    assert.equal(entry.lead, "Edited lead");
    assert.equal(entry.body, "Edited body");
    assert.equal(entry.kicker, "Field Report");
    assert.equal(entry.origin, "https://example.com");
    assert.equal(entry.source, "Edited source line");
    assert.equal(entry.topic, "revisao");
    assert.deepEqual(entry.audience, ["times"]);
    assert.equal(entry.titlePt, "Título editado");
    assert.equal(entry.sections?.[0]?.id, "one");
  });

  it("keeps the article intro from content_json when the admin short summary is the excerpt", () => {
    const entry = draftToEntry(
      row({
        slug: matt.slug,
        title: matt.title,
        lead: matt.excerpt,
        body: "",
        stage: "Perene",
        content_json: JSON.stringify(matt),
      }),
    );
    assert.ok(entry);
    assert.equal(entry.excerpt, matt.excerpt);
    assert.equal(entry.lead, matt.lead);
  });

  it("keeps structured article sections when body is empty (canonical guides)", () => {
    const entry = draftToEntry(
      row({
        slug: matt.slug,
        title: matt.title,
        lead: matt.excerpt,
        body: "",
        stage: "Perene",
        content_json: JSON.stringify(matt),
      }),
    );
    assert.ok(entry);
    assert.equal(entry.body, "");
    assert.ok((entry.sections?.length ?? 0) > 0 || (entry.steps?.length ?? 0) > 0);
    assert.equal(entry.title, matt.title);
  });
});

describe("mergeCatalog", () => {
  it("falls back to the bundled 6 when D1 is down", () => {
    const catalog = mergeCatalog(false, []);
    assert.deepEqual(
      catalog.map((entry) => entry.slug).sort(),
      entries.map((entry) => entry.slug).sort(),
    );
  });

  it("fills in bundled guides that have no D1 row yet, and lists newly approved drafts", () => {
    const catalog = mergeCatalog(true, [
      row({
        slug: "brand-new-guide",
        title: "A newly approved guide",
        status: "aprovado",
        published_at: "2026-12-09T00:00:00.000Z",
      }),
    ]);
    const slugs = catalog.map((entry) => entry.slug);
    assert.ok(slugs.includes("brand-new-guide"));
    for (const entry of entries) assert.ok(slugs.includes(entry.slug), entry.slug);
  });

  it("does not publish pending drafts, even when they overlap a live topic", () => {
    const catalog = mergeCatalog(true, [
      row({
        slug: null,
        title: "Lost in the Middle: degradação em janelas longas",
        status: "pendente",
      }),
      row({
        slug: "pending-with-slug",
        title: "Should not appear",
        status: "pendente",
      }),
    ]);
    const titles = catalog.map((entry) => entry.title);
    assert.equal(titles.includes("Lost in the Middle: degradação em janelas longas"), false);
    assert.equal(titles.includes("Should not appear"), false);
    assert.ok(catalog.some((entry) => entry.slug === "context-rot-lost-in-the-middle"));
  });

  it("lets D1 own a canonical slug so unpublishing actually removes it from lists", () => {
    const catalog = mergeCatalog(true, [
      row({
        slug: "matt-pocock-networkchuck",
        title: matt.title,
        status: "pendente",
      }),
    ]);
    assert.equal(
      catalog.some((entry) => entry.slug === "matt-pocock-networkchuck"),
      false,
    );
  });
});

describe("resolveEntry", () => {
  it("renders a bundled guide when D1 has no row for that slug", () => {
    const entry = resolveEntry(true, [], "matt-pocock-networkchuck");
    assert.equal(entry?.title, matt.title);
  });

  it("returns 404-equivalent undefined when the D1 row exists but is not approved", () => {
    const entry = resolveEntry(
      true,
      [row({ slug: "matt-pocock-networkchuck", title: matt.title, status: "pendente" })],
      "matt-pocock-networkchuck",
    );
    assert.equal(entry, undefined);
  });

  it("does not publish an approved skill as a hub article", () => {
    const grill = FALLBACK_SKILLS[0];
    const skillRow = row({
      slug: "grill-with-docs",
      format: "Skill",
      title: grill.title,
      status: "aprovado",
      content_json: JSON.stringify({ kind: "skill", ...grill }),
    });
    assert.equal(draftToEntry(skillRow), null);
    const catalog = mergeCatalog(true, [skillRow]);
    assert.equal(
      catalog.some((entry) => entry.slug === "grill-with-docs"),
      false,
    );
    assert.equal(resolveEntry(true, [skillRow], "grill-with-docs"), undefined);
  });

  it("prefers the approved D1 row, including edited title", () => {
    const entry = resolveEntry(
      true,
      [
        row({
          slug: "matt-pocock-networkchuck",
          title: "Edited live title",
          status: "aprovado",
          content_json: JSON.stringify(matt),
        }),
      ],
      "matt-pocock-networkchuck",
    );
    assert.equal(entry?.title, "Edited live title");
    assert.ok((entry?.steps?.length ?? 0) > 0);
  });
});

describe("list helpers", () => {
  it("keeps the Omarchy field-report short title and hub blurb", () => {
    const omarchy = entries.find((entry) => entry.slug === "agentic-dev-setup-omarchy");
    assert.ok(omarchy);
    assert.equal(listTitle(omarchy), "Agentic Setup on Omarchy Linux");
    assert.match(listExcerpt(omarchy), /Herdr worktrees/);
  });
});
