// Stored values (the drafts table checks them), so they stay in Portuguese; show them through STAGE_EN.
export type Stage = "Semente" | "Em Cultivo" | "Perene";
export const STAGE_EN: Record<Stage, string> = { Semente: "Seed", "Em Cultivo": "Growing", Perene: "Evergreen" };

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
  lead?: string;
  quote?: string;
  steps?: { title: string; body: string; icon: string }[];
  rules?: { label: string; text: string }[];
  dos?: string[];
  donts?: string[];
  findings?: { label: string; text: string }[];
  skills?: string[];
  books?: { title: string; author: string }[];
  /** Free-text points from an approved editorial draft. */
  body?: string;
};

export const entries: Entry[] = [
  {
    slug: "matt-pocock-networkchuck",
    source: "Matt Pocock × NetworkChuck",
    title: "How to really code with AI",
    excerpt:
      "The full flow: align, specify, break into tickets, implement with sub-agents, review by risk and turn errors into rules.",
    status: "ready",
    kicker: "Podcast Digest",
    stage: "Perene",
    origin: "Podcast · Matt Pocock × NetworkChuck",
    facts: [{ label: "SMART ZONE", value: "≤ 150k tokens" }],
    lead: "AI is excellent at the tactical — solving today's problem — and terrible at the strategic, which is keeping code healthy in the long run. The human job is now the strategic layer.",
    quote:
      "AI is very good at tactical programming and terrible at strategic programming. The strategic part is now your job.",
    rules: [
      { label: "Small feature:", text: "Grill and implement." },
      { label: "Large feature:", text: "Grill, spec, tickets, sub-agents, review and retro." },
    ],
    steps: [
      {
        title: "Grill with Docs",
        icon: "forum",
        body: "Alignment before a single line. The agent reads the repo, the glossary and the ADRs, and asks questions until there is a shared language.",
      },
      {
        title: "Spec",
        icon: "description",
        body: "The conversation becomes a spec — an issue or markdown — with acceptance criteria and what is left out.",
      },
      {
        title: "Tickets",
        icon: "view_agenda",
        body: "The spec breaks into pieces that fit in the smart zone, around 150k tokens each.",
      },
      {
        title: "Sub-agents in worktrees",
        icon: "account_tree",
        body: "Parallel implementation, each agent in an isolated worktree, then merged into a single pull request.",
      },
      {
        title: "Review by merge danger",
        icon: "shield",
        body: "Look at reversibility and blast radius, not line by line. Check that it matches the spec and the repo's conventions.",
      },
      {
        title: "Retro",
        icon: "autorenew",
        body: "The recurring error becomes a permanent rule: lint, a stricter type or a test. The environment improves, not just the prompt.",
      },
    ],
    dos: [
      "Align with the agent before writing code.",
      "Keep a glossary and ADRs in the repo.",
      "Spec out large changes and break them into tickets.",
      "Review by risk: one-way or two-way door, and blast radius.",
      "Turn review comments into permanent rules.",
      "Prefer deep modules with a narrow interface.",
      "Deploy through deterministic CI/CD, not an agent logged into the server.",
    ],
    donts: [
      "Don't ask for the whole feature in a single prompt.",
      "Don't let the context overflow the smart zone.",
      "Don't use maximum effort by default.",
      "Don't review everything line by line.",
      "Don't treat agent failure as “just prompting”.",
      "Don't build shallow, tangled modules.",
      "Don't ignore the code's long-term health.",
    ],
    findings: [
      { label: "150k", text: "Below roughly 150k tokens the agent makes better decisions. Above that it enters the dumb zone." },
      { label: "PACE", text: "Medium effort most of the time. High effort only to verify, debug or research." },
      { label: "ENVIRONMENT", text: "The environment — glossary, types, tests, lint — is worth more than switching models every week." },
      { label: "TESTS", text: "A good test covers the deep module through its interface. Internal changes don't break the test." },
      { label: "OSS", text: "In open source, an issue with reproducible evidence is worth more than a low-quality pull request." },
    ],
    skills: [
      "grill-with-docs",
      "to-spec",
      "implement-spec",
      "code-review",
      "retro",
      "improve-codebase-architecture",
    ],
    books: [
      { title: "A Philosophy of Software Design", author: "John Ousterhout" },
      { title: "Domain-Driven Design", author: "Eric Evans" },
      { title: "Working Effectively with Legacy Code", author: "Michael Feathers" },
    ],
  },
  {
    slug: "lauren-tan",
    source: "Lauren Tan",
    title: "Systems and communication",
    excerpt: "Engineering practices and communicating system design. Entry not yet summarized.",
    status: "soon",
  },
  {
    slug: "fabio-akita",
    source: "Fabio Akita",
    title: "Classic engineering with agents",
    excerpt: "Classic software engineering applied to working with agents. Entry not yet summarized.",
    status: "soon",
  },
  {
    slug: "grok-bot-101",
    source: "Grok Bot 101",
    title: "Bots, routines and memory",
    excerpt: "Your course: how to build and run bots with routines, memory and tools.",
    status: "soon",
  },
  {
    slug: "theo-t3",
    source: "Theo · T3",
    title: "Stack and day-to-day",
    excerpt: "Tools, stack and practical opinions on agents day to day. Entry not yet summarized.",
    status: "soon",
  },
  {
    slug: "lucas-montano",
    source: "Lucas Montano",
    title: "Career and learning",
    excerpt: "Career, learning and engineering explained for people who are building. Entry not yet summarized.",
    status: "soon",
  },
];

export function getEntry(slug: string): Entry | undefined {
  return entries.find((entry) => entry.slug === slug);
}
