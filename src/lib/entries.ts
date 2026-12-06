// Stored values (the drafts table checks them), so they stay in Portuguese; show them through STAGE_EN.
export type Stage = "Semente" | "Em Cultivo" | "Perene";
export const STAGE_EN: Record<Stage, string> = { Semente: "Seed", "Em Cultivo": "Growing", Perene: "Core guide" };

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
      "A practical 6-step workflow: align first, write a short plan, break into small tasks, build in parallel, review by risk, and turn mistakes into permanent rules.",
    status: "ready",
    kicker: "Podcast Summary",
    stage: "Perene",
    origin: "Podcast · Matt Pocock × NetworkChuck",
    facts: [{ label: "SWEET SPOT", value: "≤ 150k tokens" }],
    lead: "AI is great at solving today's task quickly, but bad at keeping a codebase healthy over months. Your main job as a developer is now the big-picture strategy.",
    quote:
      "AI is very good at quick tactical coding and terrible at long-term strategy. The strategy part is now your job.",
    rules: [
      { label: "Small change:", text: "Align first, then build." },
      { label: "Big feature:", text: "Follow all 6 steps — align, plan, split, build, review, and improve the setup." },
    ],
    steps: [
      {
        title: "Align before coding",
        icon: "forum",
        body: "Before writing any code, have the AI read your project docs and decision notes, then ask you questions until you both agree on what to build.",
      },
      {
        title: "Write a short plan (spec)",
        icon: "description",
        body: "Turn that conversation into a simple document — an issue or Markdown file — listing what 'done' looks like and what stays out of scope.",
      },
      {
        title: "Break into small tasks",
        icon: "view_agenda",
        body: "Split the plan into bite-sized tasks so each chat stays focused and under ~150k tokens, where AI makes its best decisions.",
      },
      {
        title: "Build in isolated copies",
        icon: "account_tree",
        body: "Run tasks in parallel using separate copies of the repo (git worktrees) so agents don't step on each other, then combine everything into one pull request.",
      },
      {
        title: "Review by risk",
        icon: "shield",
        body: "Skip checking every trivial line. Focus on changes that are hard to undo (like databases or public APIs), how much of the app they affect, and whether they match the plan.",
      },
      {
        title: "Turn mistakes into rules",
        icon: "autorenew",
        body: "When the AI repeats a mistake, add a permanent safeguard — a linter rule, a stricter type, or a test. Fix the environment, not just the prompt.",
      },
    ],
    dos: [
      "Talk through the goal with the AI before generating code.",
      "Keep a short glossary and key project decisions written down in the repo.",
      "Plan big changes first and break them into small tasks.",
      "Focus your review on high-risk or hard-to-reverse changes.",
      "Turn repeated review feedback into automated checks or rules.",
      "Design modules that are simple to use on the outside, even if they handle complex logic inside.",
      "Deploy with automated pipelines (CI/CD), never by letting an AI run commands directly on a live server.",
    ],
    donts: [
      "Don't ask for an entire big feature in a single prompt.",
      "Don't let a chat drag on so long that the AI starts losing track of context.",
      "Don't run the heaviest reasoning mode on every small task.",
      "Don't spend the same review energy on every trivial line of code.",
      "Don't assume every AI mistake is just a bad prompt — often the project lacks clear rules.",
      "Don't split code into lots of tiny, tangled files that depend on each other.",
      "Don't trade away long-term readability just to ship faster today.",
    ],
    findings: [
      { label: "150k", text: "Keep chats under roughly 150k tokens. Past that point, AI models get noticeably noisier and make worse decisions." },
      { label: "PACE", text: "Use medium reasoning effort for everyday coding. Save maximum effort for tricky bugs, research, or final checks." },
      { label: "SETUP", text: "A well-set-up project — clear docs, types, tests, and linters — matters more than switching to a new AI model every week." },
      { label: "TESTS", text: "Test what a module does from the outside, not its internal details. That way you can improve the internals without breaking your tests." },
      { label: "OSS", text: "In open source projects, a clear bug report with steps to reproduce is much more helpful than a rushed, AI-generated pull request." },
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
    title: "Clear engineering and system design",
    excerpt: "Practical engineering habits and how to explain technical decisions clearly. Summary coming soon.",
    status: "soon",
  },
  {
    slug: "fabio-akita",
    source: "Fabio Akita",
    title: "Software fundamentals in the age of AI",
    excerpt: "Why classic software engineering skills matter even more when working with AI agents. Summary coming soon.",
    status: "soon",
  },
  {
    slug: "grok-bot-101",
    source: "Grok Bot 101",
    title: "Building bots with routines and memory",
    excerpt: "A practical guide to building and running AI bots that remember context and use tools. Summary coming soon.",
    status: "soon",
  },
  {
    slug: "theo-t3",
    source: "Theo · T3",
    title: "Tools and real-world AI workflows",
    excerpt: "Honest takes on modern dev tools and what actually works with coding agents day to day. Summary coming soon.",
    status: "soon",
  },
  {
    slug: "lucas-montano",
    source: "Lucas Montano",
    title: "Career, learning, and building with AI",
    excerpt: "Clear advice on learning, growing your career, and building real software with AI. Summary coming soon.",
    status: "soon",
  },
];

export function getEntry(slug: string): Entry | undefined {
  return entries.find((entry) => entry.slug === slug);
}
