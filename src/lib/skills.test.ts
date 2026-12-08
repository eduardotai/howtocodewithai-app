import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FALLBACK_SKILLS } from "./skills.ts";
import {
  draftToSkill,
  isSkillRow,
  mergeSkills,
  nextSkillContentJson,
  normalizeSkillCmd,
  parseSkillJson,
  skillSlugFromCmd,
  type SkillDraftRow,
} from "./skills.ts";

const grill = FALLBACK_SKILLS[0];
assert.equal(grill.cmd, "/grill-with-docs");

function row(overrides: Partial<SkillDraftRow> & Pick<SkillDraftRow, "title">): SkillDraftRow {
  return {
    slug: "grill-with-docs",
    format: "Skill",
    lead: grill.body,
    body: grill.prompt,
    status: "aprovado",
    content_json: JSON.stringify({ kind: "skill", ...grill }),
    ...overrides,
  };
}

describe("skill identity", () => {
  it("normalizes commands and slugs from /cmd", () => {
    assert.equal(skillSlugFromCmd("/grill-with-docs"), "grill-with-docs");
    assert.equal(normalizeSkillCmd("grill-with-docs"), "/grill-with-docs");
    assert.equal(normalizeSkillCmd("/to-spec"), "/to-spec");
  });

  it("treats format Skill or content_json.kind as a skill row", () => {
    assert.equal(isSkillRow({ format: "Skill", content_json: "" }), true);
    assert.equal(isSkillRow({ format: "Artigo", content_json: JSON.stringify({ kind: "skill", ...grill }) }), true);
    assert.equal(isSkillRow({ format: "Artigo", content_json: JSON.stringify({ slug: "a-guide" }) }), false);
  });
});

describe("draftToSkill", () => {
  it("prefers admin columns over content_json so saving in /editorial updates /skills", () => {
    const skill = draftToSkill(
      row({
        title: "Edited title",
        lead: "Edited description",
        body: "Edited prompt",
      }),
    );
    assert.ok(skill);
    assert.equal(skill.cmd, "/grill-with-docs");
    assert.equal(skill.cat, "planejamento");
    assert.equal(skill.title, "Edited title");
    assert.equal(skill.body, "Edited description");
    assert.equal(skill.prompt, "Edited prompt");
    assert.equal(skill.step, "Step 1");
  });

  it("keeps cmd/cat/step from content_json when those columns do not exist", () => {
    const skill = draftToSkill(
      row({
        title: grill.title,
        lead: "",
        body: "",
      }),
    );
    assert.ok(skill);
    assert.equal(skill.cmd, grill.cmd);
    assert.equal(skill.body, grill.body);
    assert.equal(skill.prompt, grill.prompt);
    assert.equal(skill.step, grill.step);
  });
});

describe("approval must not overwrite skill fields", () => {
  it("keeps cmd, cat, prompt, and step when the article-shaped form sends blanks", () => {
    const existing = JSON.stringify({ kind: "skill", ...grill });
    const next = parseSkillJson(
      nextSkillContentJson(existing, {
        title: "Edited title",
        lead: "Edited description",
        body: "",
        cmd: "",
        cat: undefined,
        prompt: "",
        step: "",
      }),
    );
    assert.equal(next.kind, "skill");
    assert.equal(next.cmd, grill.cmd);
    assert.equal(next.cat, grill.cat);
    assert.equal(next.title, "Edited title");
    assert.equal(next.body, "Edited description");
    assert.equal(next.prompt, grill.prompt);
    assert.equal(next.step, grill.step);
  });

  it("writes edited skill fields when the editorial skill form sends them", () => {
    const existing = JSON.stringify({ kind: "skill", ...grill });
    const next = parseSkillJson(
      nextSkillContentJson(existing, {
        cmd: "/grill-with-docs",
        cat: "execucao",
        title: grill.title,
        lead: grill.body,
        prompt: "New prompt text",
        step: "Step 1",
      }),
    );
    assert.equal(next.cat, "execucao");
    assert.equal(next.prompt, "New prompt text");
    assert.equal(next.cmd, "/grill-with-docs");
  });
});

describe("mergeSkills", () => {
  it("falls back to the bundled 6 when D1 is down", () => {
    const skills = mergeSkills(false, []);
    assert.deepEqual(
      skills.map((skill) => skill.cmd),
      FALLBACK_SKILLS.map((skill) => skill.cmd),
    );
  });

  it("fills in bundled skills that have no D1 row yet, and lists newly approved drafts", () => {
    const skills = mergeSkills(true, [
      {
        slug: "new-skill",
        format: "Skill",
        title: "A newly approved skill",
        lead: "Description",
        body: "Prompt text",
        status: "aprovado",
        content_json: JSON.stringify({
          kind: "skill",
          cmd: "/new-skill",
          cat: "execucao",
          title: "A newly approved skill",
          body: "Description",
          prompt: "Prompt text",
          step: "New",
        }),
      },
    ]);
    const cmds = skills.map((skill) => skill.cmd);
    assert.ok(cmds.includes("/new-skill"));
    for (const skill of FALLBACK_SKILLS) assert.ok(cmds.includes(skill.cmd), skill.cmd);
  });

  it("does not publish pending skill drafts", () => {
    const skills = mergeSkills(true, [
      {
        slug: null,
        format: "Skill",
        title: "Pending skill",
        lead: "Body",
        body: "Prompt",
        status: "pendente",
        content_json: JSON.stringify({
          kind: "skill",
          cmd: "/pending-skill",
          cat: "revisao",
          title: "Pending skill",
          body: "Body",
          prompt: "Prompt",
          step: "Later",
        }),
      },
    ]);
    assert.equal(
      skills.some((skill) => skill.cmd === "/pending-skill"),
      false,
    );
    assert.equal(skills.length, FALLBACK_SKILLS.length);
  });

  it("lets D1 own a canonical cmd so unpublishing actually removes it from /skills", () => {
    const skills = mergeSkills(true, [
      row({
        title: grill.title,
        status: "pendente",
      }),
    ]);
    assert.equal(
      skills.some((skill) => skill.cmd === "/grill-with-docs"),
      false,
    );
  });
});
