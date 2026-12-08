import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { entries, getEntry } from "./entries.ts";
import { ARTICLE_PT } from "./i18n-articles.ts";
import { BASE_PT, registerPt, translatePt } from "./i18n.ts";

/** Every string of the entry that goes through t() in the renderer (code blocks excluded on purpose). */
function translatableStrings(slug: string): string[] {
  const entry = getEntry(slug);
  assert.ok(entry, `entry ${slug} exists`);
  const out: (string | undefined)[] = [
    entry.title,
    entry.excerpt,
    entry.lead,
    entry.quote,
    entry.kicker,
    entry.origin,
    entry.stepsTitle,
  ];
  for (const fact of entry.facts ?? []) out.push(fact.label, fact.value);
  for (const ref of entry.references ?? []) out.push(ref.label);
  for (const section of entry.sections ?? []) {
    out.push(section.kicker, section.title);
    for (const block of section.blocks) {
      switch (block.kind) {
        case "p":
          out.push(block.text);
          break;
        case "list":
          out.push(...block.items);
          break;
        case "code":
          out.push(block.caption); // never block.code
          break;
        case "callout":
          out.push(block.title, block.text);
          break;
        case "table":
          out.push(...block.head, ...block.rows.flat());
          break;
      }
    }
  }
  for (const step of entry.steps ?? []) out.push(step.title, step.body);
  for (const rule of entry.rules ?? []) out.push(rule.label, rule.text);
  out.push(...(entry.dos ?? []), ...(entry.donts ?? []));
  for (const finding of entry.findings ?? []) out.push(finding.label, finding.text);
  return out.filter((text): text is string => Boolean(text));
}

describe("published entries & translations", () => {
  const has = (text: string) => text in ARTICLE_PT || text in BASE_PT;

  it("ships only ready entries with no placeholder coming-soon stubs", () => {
    assert.ok(entries.length >= 4, "expected at least 4 published entries");
    const placeholders = entries.filter((entry) => entry.status !== "ready").map((entry) => entry.slug);
    assert.deepEqual(placeholders, []);
  });

  for (const entry of entries) {
    it(`${entry.slug} has a Portuguese string for every translatable text`, () => {
      const missing = translatableStrings(entry.slug).filter((text) => !has(text));
      assert.deepEqual(missing, []);
    });

    it(`${entry.slug} keeps code blocks out of the dictionary`, () => {
      for (const section of entry.sections ?? []) {
        for (const block of section.blocks) {
          if (block.kind === "code") assert.ok(!(block.code in ARTICLE_PT), "code must not be translated");
        }
      }
    });

    it(`${entry.slug} uses unique section ids`, () => {
      const ids = (entry.sections ?? []).map((section) => section.id);
      assert.equal(new Set(ids).size, ids.length);
    });
  }

  it("translates the UI strings used by the code blocks, palette and discovery cards", () => {
    for (const text of [
      "Copy",
      "Copied",
      "Search sections...",
      "REFERENCES",
      "FEATURED GUIDE · PODCAST",
      "Includes 6 copyable skills and recommended books",
      "FIELD REPORT · 10 MIN",
      "Omarchy · Herdr · Multi-Model",
      "Read field report",
      "FIELD REPORT · OMARCHY",
      "Agentic Setup on Omarchy Linux",
      "How we organized five repositories with Herdr worktrees, guardrails, just verify, and a four-role AI team — plus what broke in real testing.",
      "Core guide · 8 min",
      "Core guide · 9 min",
      "Core guide · 7 min",
      "Growing · 8 min",
      "All notes (8)",
      "All notes",
      "All formats (8)",
      "All formats",
      "All",
      "Podcasts & Talks",
      "KEYNOTE · X · PSTACK",
      "ARTICLES · ANTHROPIC",
      "RESEARCH · STANFORD & CHROMA",
      "ESSAY · MITCHELL HASHIMOTO",
      "Read guide",
      "Read research",
      "Talk & X",
      "Anthropic",
      "Lauren Tan (@poteto) — All Code Is Slop",
      "Building Effective Agents & Context Engineering",
      "Lost in the Middle & Context Rot",
      "My AI Adoption Journey",
    ]) {
      assert.ok(has(text), `missing PT for: ${text}`);
    }
  });
});

describe("registerPt", () => {
  it("keeps BASE_PT winning over article dictionaries", () => {
    registerPt(ARTICLE_PT);
    assert.equal(translatePt("Copied!"), "Copiado!");
    assert.equal(translatePt("The Starting Point"), "O Ponto de Partida");
    assert.equal(translatePt("no such string"), "no such string");
  });
});
