// Hub/jardim labels live here so public list pages can import them without
// the bundled guide bodies in entries.ts.

export type Stage = "Semente" | "Em Cultivo" | "Perene";
export const STAGE_EN: Record<Stage, string> = { Semente: "Seed", "Em Cultivo": "Growing", Perene: "Core guide" };

export const TOPICS = {
  contexto: "Context & Planning",
  revisao: "Testing & Review",
  agentes: "Agents & Tools",
} as const;
export type Topic = keyof typeof TOPICS;

export const AUDIENCE_LABEL = {
  iniciante: "Beginners",
  avancado: "Intermediate & Advanced",
  times: "Teams",
} as const;
export type Audience = keyof typeof AUDIENCE_LABEL;

export type ListKind = "featured" | "banner" | "card";

export type ArticleBlock =
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[]; ordered?: boolean }
  | { kind: "code"; lang: "bash" | "toml" | "json" | "yaml" | "ts" | "text"; code: string; caption?: string }
  | { kind: "callout"; tone: "info" | "warn" | "danger"; title: string; text: string }
  | { kind: "table"; head: string[]; rows: string[][] };

export type ArticleSection = {
  /** Stable kebab-case anchor, unique on the page. */
  id: string;
  kicker: string;
  title: string;
  blocks: ArticleBlock[];
};

export type Entry = {
  slug: string;
  source: string;
  title: string;
  excerpt: string;
  status: "ready" | "soon";
  kicker?: string;
  stage?: Stage;
  origin?: string;
  facts?: { label: string; value: string }[];
  references?: { label: string; url: string }[];
  lead?: string;
  quote?: string;
  stepsTitle?: string;
  steps?: { title: string; body: string; icon: string }[];
  rules?: { label: string; text: string }[];
  dos?: string[];
  donts?: string[];
  findings?: { label: string; text: string }[];
  skills?: string[];
  books?: { title: string; author: string }[];
  /** Free-text points from an approved editorial draft. */
  body?: string;
  /** Long-form article body, rendered in order right after the header. */
  sections?: ArticleSection[];
  /** Hub/jardim taxonomy. New editorial drafts default to card + contexto + all audiences. */
  topic?: Topic;
  audience?: Audience[];
  listKind?: ListKind;
  /** Jardim topic line when it should be shorter than source/origin. */
  gardenTopic?: string;
  /** Jardim / field-report title when it should be shorter than the article H1. */
  shortTitle?: string;
  /** Hub card/banner blurb when it should differ from the article excerpt. */
  listExcerpt?: string;
  /** Hub card footer (left). */
  who?: string;
  /** Hub card stage line, e.g. "Core guide · 8 min". */
  readingLabel?: string;
  /** ISO timestamp used to sort the live catalog. */
  publishedAt?: string;
  /** Optional PT-BR overrides; the EN/PT toggle still uses `t()` + ARTICLE_PT when these are empty. */
  titlePt?: string;
  leadPt?: string;
  bodyPt?: string;
};
