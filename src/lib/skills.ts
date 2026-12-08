/** Bundled /skills catalog: seed for the original 6 + fallback when D1 is down. */

export const SKILL_FORMAT = "Skill";

export type SkillCat = "planejamento" | "execucao" | "revisao";
export type Skill = {
  cmd: string;
  cat: SkillCat;
  title: string;
  body: string;
  prompt: string;
  step: string;
};

export const SKILL_CATS: { key: SkillCat; label: string }[] = [
  { key: "planejamento", label: "Planning" },
  { key: "execucao", label: "Building" },
  { key: "revisao", label: "Review & Improvement" },
];

const SKILL_CAT_SET = new Set<string>(SKILL_CATS.map((item) => item.key));

export function isSkillCat(value: string | undefined | null): value is SkillCat {
  return Boolean(value && SKILL_CAT_SET.has(value));
}

/** The 6 prompts currently on /skills. New skills are D1 drafts, not entries here. */
export const FALLBACK_SKILLS: Skill[] = [
  {
    cmd: "/grill-with-docs",
    cat: "planejamento",
    title: "Align before coding",
    body: "Gets the AI to read your project docs first and ask clarifying questions before writing any code.",
    prompt:
      "Read our project docs and decision notes (docs/glossary.md, docs/adr/*.md). Ask me about anything unclear before proposing a plan or code.",
    step: "Step 1",
  },
  {
    cmd: "/to-spec",
    cat: "planejamento",
    title: "Turn a chat into a clear plan",
    body: "Saves what you agreed on into a short plan listing the goal, what 'done' looks like, and what to leave out.",
    prompt: "Turn our discussion into a short spec.md with: Goal, What Done Looks Like, Out of Scope, and Risks.",
    step: "Step 2",
  },
  {
    cmd: "/implement-spec",
    cat: "execucao",
    title: "Build one small task at a time",
    body: "Keeps the AI focused on a single task so the conversation stays short and accurate (under ~150k tokens).",
    prompt: "Implement only Task #2 from spec.md. Don't change unrelated files, and verify your work with tests.",
    step: "Steps 3 & 4",
  },
  {
    cmd: "/code-review",
    cat: "revisao",
    title: "Review by risk, not line by line",
    body: "Spot changes that are hard to undo, see what else could break, and check that the result matches your plan.",
    prompt:
      "Review these changes focusing on: 1) hard-to-reverse decisions (database or public APIs), 2) what else in the app could break, and 3) anything that drifts from spec.md.",
    step: "Step 5",
  },
  {
    cmd: "/retro",
    cat: "revisao",
    title: "Turn recurring mistakes into rules",
    body: "Converts feedback from code reviews into automated checks — lint rules, types, or tests — so the same bug doesn't come back.",
    prompt:
      "Based on the review comments in this PR, suggest a linter rule, TypeScript check, or test that prevents this mistake from happening again.",
    step: "Step 6",
  },
  {
    cmd: "/improve-codebase-architecture",
    cat: "execucao",
    title: "Simplify tangled code",
    body: "Finds overly split, messy files and suggests how to group them behind a cleaner, easier-to-test interface.",
    prompt:
      "Look at this folder, point out where files are too tangled together, and suggest how to simplify them into a clean module with a small public interface.",
    step: "Code Health",
  },
];

export const FALLBACK_SKILL_SLUGS = FALLBACK_SKILLS.map((skill) => skillSlugFromCmd(skill.cmd));

export type SkillDraftRow = {
  status?: string;
  slug: string | null;
  format: string;
  title: string;
  lead: string;
  body: string;
  content_json?: string | null;
};

export type SkillFormFields = {
  cmd?: string;
  cat?: string;
  title?: string;
  lead?: string;
  body?: string;
  prompt?: string;
  step?: string;
};

function firstNonEmpty(...values: (string | undefined | null)[]): string {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return "";
}

export function skillSlugFromCmd(cmd: string): string {
  return cmd.trim().replace(/^\//, "");
}

export function normalizeSkillCmd(cmd: string): string {
  const trimmed = cmd.trim();
  if (!trimmed) return "";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function isSkillRow(row: { format?: string | null; content_json?: string | null }): boolean {
  if (row.format === SKILL_FORMAT) return true;
  const parsed = parseSkillJson(row.content_json);
  return parsed.kind === "skill";
}

export function parseSkillJson(raw: string | undefined | null): Partial<Skill> & { kind?: string } {
  if (!raw?.trim()) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const record = parsed as Record<string, unknown>;
    const out: Partial<Skill> & { kind?: string } = {};
    if (record.kind === "skill") out.kind = "skill";
    if (typeof record.cmd === "string") out.cmd = record.cmd;
    if (isSkillCat(typeof record.cat === "string" ? record.cat : undefined)) out.cat = record.cat as SkillCat;
    if (typeof record.title === "string") out.title = record.title;
    if (typeof record.body === "string") out.body = record.body;
    if (typeof record.prompt === "string") out.prompt = record.prompt;
    if (typeof record.step === "string") out.step = record.step;
    return out;
  } catch {
    return {};
  }
}

/**
 * Map a D1 drafts row onto the Skill shape /skills already renders.
 * Column values win over content_json (title/lead/body) so the admin form can
 * edit live copy. cmd/cat/step live in content_json and are merged on save —
 * empty form fields must not wipe them.
 */
export function draftToSkill(row: SkillDraftRow): Skill | null {
  const parsed = parseSkillJson(row.content_json);
  const cmd = normalizeSkillCmd(firstNonEmpty(parsed.cmd, row.slug ? `/${skillSlugFromCmd(row.slug)}` : ""));
  const title = firstNonEmpty(row.title, parsed.title);
  const body = firstNonEmpty(row.lead, parsed.body);
  const prompt = firstNonEmpty(row.body, parsed.prompt);
  const cat = parsed.cat;
  const step = firstNonEmpty(parsed.step);
  if (!cmd || !title || !prompt || !isSkillCat(cat)) return null;
  return { cmd, cat, title, body, prompt, step };
}

/**
 * Merge skill fields into content_json without dropping cmd/cat/prompt/step
 * when the editorial form omits them (the article-shaped save path).
 */
export function nextSkillContentJson(existingRaw: string | undefined | null, fields: SkillFormFields): string {
  const existing = parseSkillJson(existingRaw);
  const cmd = normalizeSkillCmd(firstNonEmpty(fields.cmd, existing.cmd));
  const cat = isSkillCat(fields.cat) ? fields.cat : (existing.cat ?? "planejamento");
  const title = firstNonEmpty(fields.title, existing.title);
  const body = firstNonEmpty(fields.lead, existing.body);
  const prompt = firstNonEmpty(fields.prompt, fields.body, existing.prompt);
  const step = firstNonEmpty(fields.step, existing.step);
  return JSON.stringify({ kind: "skill", cmd, cat, title, body, prompt, step });
}

export function countSkillsByCat(skills: Skill[]): { total: number; byCat: Record<SkillCat, number> } {
  const byCat: Record<SkillCat, number> = { planejamento: 0, execucao: 0, revisao: 0 };
  for (const skill of skills) byCat[skill.cat] += 1;
  return { total: skills.length, byCat };
}

const FALLBACK_RANK = new Map(FALLBACK_SKILLS.map((skill, index) => [skill.cmd, index]));

function skillCmdOf(row: SkillDraftRow): string | null {
  const mapped = draftToSkill(row)?.cmd;
  if (mapped) return mapped;
  return normalizeSkillCmd(firstNonEmpty(parseSkillJson(row.content_json).cmd, row.slug ?? "")) || null;
}

/**
 * Live /skills rule (same ownership as mergeCatalog):
 * - D1 rows with status=aprovado and format/kind skill are published.
 * - Any cmd that already exists in D1 (any status) is owned by D1, so unpublishing removes it.
 * - Bundled skills with no D1 row yet still appear (migration not applied yet).
 * - If D1 is unavailable, `d1Available` is false and the bundled 6 are used as a fallback.
 */
export function mergeSkills(d1Available: boolean, rows: SkillDraftRow[]): Skill[] {
  if (!d1Available) return [...FALLBACK_SKILLS];
  const skillRows = rows.filter(isSkillRow);
  const owned = new Set(skillRows.map(skillCmdOf).filter((cmd): cmd is string => Boolean(cmd)));
  const published = skillRows
    .filter((row) => row.status === "aprovado")
    .map(draftToSkill)
    .filter((skill): skill is Skill => Boolean(skill));
  const fallback = FALLBACK_SKILLS.filter((skill) => !owned.has(skill.cmd));
  const byCmd = new Map<string, Skill>();
  for (const skill of [...fallback, ...published]) byCmd.set(skill.cmd, skill);
  return [...byCmd.values()].sort((a, b) => {
    const rankA = FALLBACK_RANK.get(a.cmd) ?? 1000;
    const rankB = FALLBACK_RANK.get(b.cmd) ?? 1000;
    if (rankA !== rankB) return rankA - rankB;
    return a.cmd.localeCompare(b.cmd);
  });
}
