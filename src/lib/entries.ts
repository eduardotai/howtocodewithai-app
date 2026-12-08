// Stored values (the drafts table checks them), so they stay in Portuguese; show them through STAGE_EN.
export type Stage = "Semente" | "Em Cultivo" | "Perene";
export const STAGE_EN: Record<Stage, string> = { Semente: "Seed", "Em Cultivo": "Growing", Perene: "Core guide" };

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

export const entries: Entry[] = [
  {
    slug: "matt-pocock-networkchuck",
    source: "Matt Pocock × NetworkChuck",
    title: "How to really code with AI",
    excerpt:
      "A practical 6-step workflow: align first, write a short plan, break into small tasks, build in parallel, review by risk, and turn mistakes into permanent rules.",
    status: "ready",
    topic: "contexto",
    audience: ["iniciante", "avancado", "times"],
    listKind: "featured",
    publishedAt: "2026-12-01T00:00:00.000Z",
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
    "slug": "agentic-dev-setup-omarchy",
    "source": "Omarchy Linux · Herdr · Claude Code × Antigravity",
    "title": "Building a calm, safe workspace for coding with AI agents",
    "excerpt": "How we organized five real projects on Linux with isolated workspaces, automatic safety nets, one shared instruction file, and a multi-model team — plus what broke when we tested it for real.",
    "status": "ready",
    "topic": "agentes",
    "audience": ["avancado", "times"],
    "listKind": "banner",
    "shortTitle": "Agentic Setup on Omarchy Linux",
    "gardenTopic": "Omarchy · Herdr · Multi-Model",
    "listExcerpt": "How we organized five repositories with Herdr worktrees, guardrails, just verify, and a four-role AI team — plus what broke in real testing.",
    "publishedAt": "2026-12-05T00:00:00.000Z",
    "kicker": "Field Report",
    "stage": "Em Cultivo",
    "origin": "Hands-on setup & migration test · Dec 2026",
    "facts": [
      {
        "label": "ENVIRONMENT",
        "value": "Omarchy · Linux"
      },
      {
        "label": "PROJECTS",
        "value": "5 repos"
      },
      {
        "label": "AI ROLES",
        "value": "4 models"
      },
      {
        "label": "READING TIME",
        "value": "10 min"
      }
    ],
    "lead": "Coding with one AI assistant is easy. Running several agents across five real projects without them overwriting each other, leaking secrets, or breaking your machine takes a different craft: designing the workshop around them.",
    "quote": "Good AI engineering is less about writing the cleverest prompt and more about building a workshop where agents can move fast without breaking the house.",
    "sections": [
      {
        "id": "why-environment",
        "kicker": "The Starting Point",
        "title": "Why your setup matters more than the prompt",
        "blocks": [
          {
            "kind": "p",
            "text": "When you build software mostly with AI agents, the bottleneck stops being how well you phrase a single prompt. It quickly becomes day-to-day hygiene: where projects live, which rules every assistant follows, how you prevent two agents from editing the same files at once, and how you verify that changes actually work."
          },
          {
            "kind": "p",
            "text": "To put this to the test, we reorganized a real Linux workstation running Omarchy (an Arch-based desktop) across five active repositories with very different stacks — from web apps to a game engine and a Windows-targeted desktop utility."
          },
          {
            "kind": "table",
            "head": [
              "Project",
              "What it uses",
              "How we verify it"
            ],
            "rows": [
              [
                "grok-app",
                "TanStack Start, React 19, Tailwind v4, Cloudflare D1",
                "Lint, types, auth check, unit tests, browser QA"
              ],
              [
                "physics-playground",
                "Next.js 16, React 19, Prisma, Cloudflare",
                "Prisma validate, lint, types, Vitest, Playwright"
              ],
              [
                "ttbr",
                "Next.js 16 web + .NET 8 Windows desktop app",
                "Local web CI + GitHub Actions for Windows"
              ],
              [
                "game-mvp",
                "Godot 4.7 game + Supabase backend",
                "Headless Godot test runner"
              ],
              [
                "instscreen",
                "Rust desktop app (Windows target)",
                "Local JS tests + Windows Clippy & Cargo tests on CI"
              ]
            ]
          },
          {
            "kind": "p",
            "text": "Having five different tech stacks on one machine is the ultimate stress test for an AI setup. If a workflow only works on a single toy project, it falls apart the moment you switch repos."
          }
        ]
      },
      {
        "id": "one-house-one-manual",
        "kicker": "Foundation",
        "title": "One folder for code, one rulebook for every agent",
        "blocks": [
          {
            "kind": "p",
            "text": "Our first cleanup was surprisingly simple: stop cloning repositories directly into the home folder (~) and move all five into a single ~/Projects/ directory. Predictable folders mean scripts, backups, and agents never have to guess where your code lives."
          },
          {
            "kind": "p",
            "text": "Next, we solved rule drift. If you use more than one AI tool — like Claude Code, Codex, and Antigravity — copying instructions into three separate config files guarantees they will go out of sync. Instead, we keep one master instruction file (~/.agents/AGENTS.md) and link the other tools directly to it via symlinks."
          },
          {
            "kind": "code",
            "lang": "bash",
            "caption": "One global handbook shared by multiple agents, plus a one-line link inside each project",
            "code": "~/.claude/CLAUDE.md -> ~/.agents/AGENTS.md\n~/.codex/AGENTS.md  -> ~/.agents/AGENTS.md\n\n# Inside ~/Projects/grok-app/CLAUDE.md\n@AGENTS.md"
          },
          {
            "kind": "p",
            "text": "Tool versions follow the same principle. Each repository pins what it needs — Node 24 in mise.toml or Rust stable in rust-toolchain.toml — so agents always run the exact same runtime you do, without polluting global system packages."
          },
          {
            "kind": "callout",
            "tone": "info",
            "title": "Watch out for inherited project instructions",
            "text": "During our audit, we noticed grok-app still carried an AGENTS.md written for a remote cloud sandbox (/workspace on port 8080). Because local repo rules override global defaults, a literal-minded agent can get confused unless you stay aware of stale environment instructions."
          }
        ]
      },
      {
        "id": "safety-without-friction",
        "kicker": "Guardrails",
        "title": "Safety nets that work quietly in the background",
        "blocks": [
          {
            "kind": "p",
            "text": "Constantly clicking 'Approve' on every harmless terminal command kills flow. Removing all limits, on the other hand, is asking for trouble. The sweet spot is letting agents run freely inside clear boundaries while automated guards protect what matters."
          },
          {
            "kind": "list",
            "items": [
              "Sandboxed execution by default: routine shell commands run inside a restricted environment without nagging you, while sensitive folders and system sockets stay out of reach.",
              "Explicit deny rules: reading .env files, credential stores, or ~/.ssh keys is blocked, alongside destructive Git actions like force-pushing or pushing straight to main.",
              "Pre-commit secret scanning: every repository runs lefthook with gitleaks before a commit lands, redacting any accidental token before it ever leaves your machine.",
              "Calm desktop notifications: a small hook alerts you when an agent finishes or needs input — but stays silent if you are already looking at the terminal."
            ]
          },
          {
            "kind": "callout",
            "tone": "warn",
            "title": "Never rely on a single guardrail",
            "text": "While reviewing our Claude Code settings, we caught a subtle gap: blocking 'git push origin main*' does not catch a plain 'git push' if someone is already sitting on the main branch. That is why defense in depth matters — combine tool blocks with a strict habit of always working on feature branches."
          }
        ]
      },
      {
        "id": "parallel-worktrees",
        "kicker": "Parallel Work",
        "title": "Working in parallel without agents stepping on each other",
        "blocks": [
          {
            "kind": "p",
            "text": "Running two AI agents in the same project folder is like two chefs trying to cook different dishes in the same pan. Git worktrees solve this cleanly: they create separate working folders linked to the same repository, each on its own branch, without duplicating your entire Git history."
          },
          {
            "kind": "p",
            "text": "We paired Git worktrees with Herdr, a terminal manager built around coding agents. Every repository gets its own workspace, and every active task spawns a linked worktree workspace where one agent can work undisturbed. Two tiny helper scripts smooth out the rough edges:"
          },
          {
            "kind": "list",
            "items": [
              "wt-port: assigns each worktree its own deterministic local port (between 3010 and 3899) inside mise.local.toml, and hides that file via Git's shared info/exclude so it never shows up in commits.",
              "wt-clean: scans every project under ~/Projects and lists worktrees that are already merged and clean — always running as a safe preview first until you pass --apply."
            ]
          },
          {
            "kind": "callout",
            "tone": "warn",
            "title": "Two real gotchas we hit during testing",
            "text": "First, a brand-new worktree with zero new commits looks 'already merged' to Git, so wt-clean lists it as removable — always read the dry-run output before applying. Second, in grok-app the default dev script hard-codes port 8080 with strictPort enabled, ignoring mise.local.toml until you pass the port explicitly to Vite."
          }
        ]
      },
      {
        "id": "the-migration-test",
        "kicker": "Real-World Test",
        "title": "What actually happened when we migrated live workspaces",
        "blocks": [
          {
            "kind": "p",
            "text": "Theory is clean; live machines are messy. After moving all five repositories from ~/ into ~/Projects/, our old Herdr workspaces were still registered against the old paths. We asked the agent to redirect them as our first live test of the setup."
          },
          {
            "kind": "p",
            "text": "Three workspaces without active worktrees (physics-playground, ttbr, and instscreen) closed and reopened cleanly at their new ~/Projects/ locations. The other two — game-mvp and grok-app — pushed back with a protective error:"
          },
          {
            "kind": "code",
            "lang": "json",
            "caption": "Herdr's built-in safeguard when closing a repository workspace that still has linked worktrees open",
            "code": "{\n  \"error\": {\n    \"code\": \"workspace_group_close_required\",\n    \"message\": \"workspace has linked worktree workspaces; use --group to close the group\"\n  }\n}"
          },
          {
            "kind": "p",
            "text": "That refusal was actually a win. Both repositories still had idle agent sessions open in linked worktrees, including unmerged copywriting work. Instead of forcing a group close and wiping active context, we created fresh workspaces pointing to ~/Projects/, renamed the old ones as '(old)', and spawned a brand-new worktree off the updated grok-app workspace for this article."
          },
          {
            "kind": "callout",
            "tone": "info",
            "title": "The takeaway for migrations",
            "text": "Create the new workspaces first, check for unmerged branches or open agent sessions, and treat flags like --group as deliberate cleanup decisions — never as a shortcut to silence an error."
          }
        ]
      },
      {
        "id": "verification-and-cli",
        "kicker": "Definition of Done",
        "title": "One verification command and CLI tools over heavy plugins",
        "blocks": [
          {
            "kind": "p",
            "text": "An agent saying 'all done!' is not proof that the code builds or looks right. Every repository now exposes a single predictable command — just verify — that runs linting, type checking, safety checks, and tests in sequence. For visual changes, we also open the running app in a real headless browser on desktop and mobile sizes to catch layout bugs and console errors."
          },
          {
            "kind": "p",
            "text": "Whenever possible, we favor regular command-line tools (gh, just, wrangler, playwright-cli) over attaching lots of MCP servers. CLI tools keep the agent's context window lighter, behave deterministically, and let you run the exact same command yourself."
          },
          {
            "kind": "p",
            "text": "For Windows-only codebases like ttbr's .NET 8 desktop app or instscreen's Rust Windows build, we do not fight cross-compilation hacks on Linux. We run every Linux-compatible check locally, push the feature branch, and watch the real Windows runner on GitHub Actions."
          },
          {
            "kind": "callout",
            "tone": "info",
            "title": "Know where the sandbox ends",
            "text": "Sandboxing keeps everyday coding safe, but tools that talk to the network, Docker, or the local Herdr socket need explicit elevation. Keeping preparation and tests inside the sandbox — and elevating only the exact step that needs external access — gives you the best of both worlds."
          }
        ]
      },
      {
        "id": "multi-model-team",
        "kicker": "Division of Labor",
        "title": "Splitting the job across four specialized AI roles",
        "blocks": [
          {
            "kind": "p",
            "text": "Instead of cramming research, writing, coding, and verification into one overloaded chat, this very article was built using a four-role workflow where each model sticks to what it does best."
          },
          {
            "kind": "table",
            "head": [
              "Role",
              "Model",
              "What it owned on this task"
            ],
            "rows": [
              [
                "Technical Researcher",
                "Claude Opus 5.5",
                "Audited the live machine, scripts, Herdr behavior, and grok-app codebase; produced a structured technical dossier."
              ],
              [
                "Fast Fact-Checker",
                "Claude Haiku 5.5",
                "Verified exact tool versions, repo stacks, icon subsets, and audited final EN/PT-BR translations."
              ],
              [
                "Editor & Writer",
                "Gemini 4 Neon",
                "Orchestrated the workflow, turned dense technical notes into readable prose in English and Portuguese, and reviewed the result."
              ],
              [
                "Implementer",
                "Claude Sonnet 5.5",
                "Wrote the typed components, routes, and translations inside an isolated Git worktree."
              ]
            ]
          },
          {
            "kind": "p",
            "text": "The secret that kept four models from colliding was simple: hand off through files instead of long copy-pasted chats, fix the data contract before coding starts, and never let two agents write to the same worktree at the same time."
          }
        ]
      }
    ],
    "rules": [
      {
        "label": "Golden rule:",
        "text": "One writer per worktree, one clear task per session."
      },
      {
        "label": "Before opening a PR:",
        "text": "Run the full verification suite and inspect the rendered page on desktop and mobile."
      }
    ],
    "steps": [
      {
        "title": "Open a dedicated worktree",
        "icon": "account_tree",
        "body": "Spin up an isolated branch and folder from ~/Projects/ with its own local port so parallel tasks never collide."
      },
      {
        "title": "Research before editing",
        "icon": "search",
        "body": "Let a deep-reasoning model inspect the real codebase and system first, writing a clear technical brief before a single line changes."
      },
      {
        "title": "Fact-check the small details",
        "icon": "check_circle",
        "body": "Use a fast, lightweight model to verify exact versions, file paths, icon lists, and assumptions in seconds."
      },
      {
        "title": "Shape the content, then build",
        "icon": "description",
        "body": "Translate dense findings into clear human prose and hand a concrete contract to the implementing model."
      },
      {
        "title": "Pass the verification gate",
        "icon": "shield",
        "body": "Run lint, typecheck, tests, production build, and real browser checks — never rely on an agent's word alone."
      },
      {
        "title": "Ship a clean Pull Request",
        "icon": "route",
        "body": "Open a focused PR with a short summary and verification checklist so human review stays fast and high-signal."
      }
    ],
    "dos": [
      "Keep all repositories under one predictable ~/Projects/ folder.",
      "Maintain a single global AGENTS.md linked to every AI CLI you use.",
      "Give each task its own Git worktree and isolated port.",
      "Read dry-run output before cleaning old worktrees.",
      "Use one standardized verification command (just verify) in every repo.",
      "Separate research, writing, coding, and fact-checking into clear handoffs."
    ],
    "donts": [
      "Don't let two agents write to the same worktree at the same time.",
      "Don't use force flags like --group just to silence a safety error.",
      "Don't rely on a single deny rule to protect your main branch.",
      "Don't run wt-clean --apply blindly on brand-new worktrees.",
      "Don't declare a UI task done without checking it in a real browser.",
      "Don't feed raw secrets or .env files into agent sessions."
    ],
    "findings": [
      {
        "label": "MIGRATION",
        "text": "Herdr's workspace_group_close_required error saved open worktree sessions during our folder migration — create new workspaces before closing old groups."
      },
      {
        "label": "PORTS",
        "text": "Isolating PORT in mise.local.toml only works if your dev command honors it; hard-coded Vite strictPort settings silently override it."
      },
      {
        "label": "WORKTREES",
        "text": "Git's shared info/exclude hides local port files across every worktree at once, keeping git status clean without touching .gitignore."
      },
      {
        "label": "SANDBOX",
        "text": "Running routine work inside a sandbox and elevating only network or socket calls balances speed with strong secret protection."
      },
      {
        "label": "HANDOFF",
        "text": "Passing structured files between Opus, Haiku, Gemini, and Sonnet kept every model in its strength zone with minimal wasted context."
      }
    ]
  },
  {
    slug: "lauren-tan-slop-free-agents",
    source: "Lauren Tan (@poteto) · AI Engineer CODE",
    title: "All code is slop unless your environment stops it",
    excerpt:
      "Why automating a sloppy inner loop just produces faster slop — and how pushing rules from prose into architecture, linters, CI, and runtime proof lets agents ship at scale with ~0.5% reverts.",
    status: "ready",
    topic: "revisao",
    audience: ["avancado", "times"],
    listKind: "card",
    who: "Intermediate & Advanced",
    gardenTopic: "Lauren Tan (@poteto)",
    readingLabel: "Core guide · 8 min",
    publishedAt: "2026-12-08T00:00:00.000Z",
    kicker: "Talk & X Summary",
    stage: "Perene",
    origin: "Keynote · AI Engineer CODE · X & pstack",
    facts: [
      { label: "PRINCIPLE", value: "Trust first" },
      { label: "REVERT RATE", value: "~0.5%" },
      { label: "TOOLKIT", value: "pstack" },
      { label: "READING TIME", value: "8 min" },
    ],
    references: [
      { label: "AI Engineer CODE · Talk", url: "https://www.youtube.com/@aiDotEngineer" },
      { label: "Lauren Tan (@poteto) on X", url: "https://x.com/poteto" },
      { label: "pstack · Agent Playbooks", url: "https://github.com/poteto" },
    ],
    lead: "If your inner coding loop produces sloppy code, running ten agents in parallel just produces slop ten times faster. High-output teams do not fix agents with longer prompts — they engineer strict, machine-checked environments.",
    quote:
      "If your inner coding loop produces slop, automating that loop just produces more slop.",
    sections: [
      {
        id: "slop-is-an-environment-problem",
        kicker: "The Core Thesis",
        title: "Slop is an environment problem, not just a model problem",
        blocks: [
          {
            kind: "p",
            text: "In her AI Engineer CODE keynote 'All Code Is Slop (Except Mine)' and posts on X, Lauren Tan (@poteto, former React Compiler core team and engineer on SpaceX/xAI's Grokbot client) pushed back against the idea that bad AI code simply means you need a smarter model or a cleverer prompt.",
          },
          {
            kind: "p",
            text: "AI coding agents amplify whatever patterns already live in your repository. If a codebase allows messy shortcuts, fuzzy boundaries, and unchecked side effects, agents will copy and multiply them at machine speed. When the Grokbot team built strict deterministic rails around their Electron codebase, they shipped thousands of production pull requests per month while keeping revert rates around 0.5%.",
          },
          {
            kind: "callout",
            tone: "info",
            title: "From author to gardener",
            text: "Instead of hand-editing every line or lecturing an agent in chat, your main job becomes curating the repository so the easiest path for an agent is also the right path.",
          },
        ],
      },
      {
        id: "inverse-pyramid",
        kicker: "Constraint Hierarchy",
        title: "Push rules down from prose into hard code",
        blocks: [
          {
            kind: "p",
            text: "Long Markdown instruction files feel productive, but models routinely skim or forget nuance when context grows. Tan recommends an inverse pyramid of corrections: whenever an agent makes a mistake, push the fix as far down into deterministic tooling as possible.",
          },
          {
            kind: "table",
            head: ["Layer", "Enforcement", "Example in practice"],
            rows: [
              [
                "1. Architecture & APIs",
                "Hard — impossible to misuse",
                "Ban error-prone patterns like raw useEffect in product code; enforce Electron main/renderer boundaries in the framework.",
              ],
              [
                "2. Types, linters & CI",
                "Hard — fails the build",
                "Turn every repeated review comment into a custom lint rule, dependency-graph check, or strict type error.",
              ],
              [
                "3. Runtime verification",
                "Hard — observable proof",
                "Automated test suites, headless browser runs, screenshots, or formal checks that verify real user flows.",
              ],
              [
                "4. Agent skills & prose",
                "Soft — judgment calls only",
                "Short playbooks (like pstack) reserved for taste and investigation habits that cannot be expressed as a lint rule.",
              ],
              [
                "5. Human code review",
                "Last line of defense",
                "Focused on architecture, security, and product intent — never catching formatting or known anti-patterns.",
              ],
            ],
          },
          {
            kind: "callout",
            tone: "warn",
            title: "Why bloated instruction files fail",
            text: "Every rule you write in plain English competes for attention inside the context window. If a rule has zero exceptions, move it out of AGENTS.md and into a linter or compiler error that stops the agent cold.",
          },
        ],
      },
      {
        id: "trust-first-then-scale",
        kicker: "Verification",
        title: "Trust first, then scale in parallel",
        blocks: [
          {
            kind: "p",
            text: "A passing build or green typecheck does not prove a feature actually works for a user. Before scaling up to parallel or cloud agents running asynchronously, Tan emphasizes earning trust on a single reliable loop.",
          },
          {
            kind: "list",
            items: [
              "Inspect before diagnosing: force the agent to read the real code and reproduce a bug before proposing a fix.",
              "Require observable evidence: ask for failing-then-passing tests, live browser checks, screenshots, or command output — never take 'done' at face value.",
              "Keep review signals sharp: when automated gates already guarantee structure and runtime behavior, humans can review far more pull requests without rubber-stamping.",
            ],
          },
        ],
      },
      {
        id: "pstack-playbooks",
        kicker: "Playbooks",
        title: "How pstack removes agent escape hatches",
        blocks: [
          {
            kind: "p",
            text: "To package these habits for everyday coding tools (originally Cursor and later ported across Claude Code, Codex, and OpenCode), Tan released pstack — an open-source collection of agent skills and playbooks triggered via workflows like /poteto-mode.",
          },
          {
            kind: "p",
            text: "A recurring theme in pstack is removing 'escape hatches' that models use to hide weak code. For example, agents often write long explanatory comments rationalizing a hack instead of fixing the root cause — which is why pstack includes strict no-comment norms alongside protocols like attacking weak premises before coding.",
          },
          {
            kind: "code",
            lang: "text",
            caption: "A disciplined agent loop modeled after pstack: verify premises, enforce hard gates, require proof",
            code: "1. Read & reproduce  -> inspect real files and confirm the failing state first\n2. Attack the premise -> challenge vague requirements before editing code\n3. Enforce hard gates -> let types, custom lint rules, and CI block bad patterns\n4. Prove at runtime   -> attach test output or visual proof before claiming done\n5. Ratchet the repo   -> turn any new mistake into a permanent lint or test check",
          },
        ],
      },
    ],
    stepsTitle: "The 5-Step Trust Loop",
    steps: [
      {
        title: "Reproduce before editing",
        icon: "search",
        body: "Make the agent inspect the codebase and reproduce the bug or baseline behavior before changing a single line.",
      },
      {
        title: "Constrain the architecture",
        icon: "shield",
        body: "Remove ambiguous APIs and illegal cross-layer imports so bad patterns cannot even compile.",
      },
      {
        title: "Require runtime proof",
        icon: "check_circle",
        body: "Do not accept a green typecheck as proof — require passing behavior tests, screenshots, or live flow checks.",
      },
      {
        title: "Promote mistakes to hard checks",
        icon: "autorenew",
        body: "Every time you correct an agent, encode the fix as a linter rule, type check, or CI gate rather than another prose note.",
      },
      {
        title: "Scale only after trust holds",
        icon: "account_tree",
        body: "Once a single loop produces reliable, low-revert PRs, fan out to parallel or background agents with confidence.",
      },
    ],
    rules: [
      { label: "Core law:", text: "Trust first, then scale in parallel." },
      { label: "Correction rule:", text: "Prefer a compiler or lint error over another paragraph in AGENTS.md." },
    ],
    dos: [
      "Turn repeated review feedback into custom lint rules, types, or CI gates.",
      "Require tangible proof (failing-to-passing tests or screenshots) before merging.",
      "Keep natural-language agent rules short and reserved for true judgment calls.",
      "Challenge unclear premises before letting an agent generate code.",
      "Use strict architectural boundaries to block whole classes of bugs automatically.",
    ],
    donts: [
      "Don't scale up parallel agents before a single agent loop is trustworthy.",
      "Don't stuff hundreds of 'never do X' sentences into prose files when a linter can enforce them.",
      "Don't treat a green build or typecheck as proof that a user flow works.",
      "Don't let agents explain away fragile hacks with verbose comments.",
      "Don't rely on human line-by-line review as your primary safety net.",
    ],
    findings: [
      {
        label: "SLOP",
        text: "AI code quality mirrors repository hygiene: messy patterns get cloned at machine speed unless hard boundaries stop them.",
      },
      {
        label: "PYRAMID",
        text: "Fix mistakes at the lowest deterministic layer possible — Architecture > Lint/CI > Runtime Tests > Prose > Human Review.",
      },
      {
        label: "PROOF",
        text: "Observable runtime evidence replaces blind trust and lets small teams ship high PR volume with minimal reverts (~0.5%).",
      },
      {
        label: "PSTACK",
        text: "Reusable playbooks like /poteto-mode standardize investigation, premise checking, and verification across different AI CLIs.",
      },
    ],
    skills: ["poteto-mode", "attack-the-premise", "no-comments", "verify-before-done"],
  },
  {
    slug: "anthropic-effective-agents-context",
    source: "Anthropic Engineering",
    title: "Building effective agents and engineering their context",
    excerpt:
      "When simple composable workflows beat autonomous agents, how to design clear tools (ACI), and how compaction, external notes, and subagents protect a model's finite attention budget.",
    status: "ready",
    topic: "agentes",
    audience: ["avancado", "times"],
    listKind: "card",
    who: "Teams",
    readingLabel: "Core guide · 9 min",
    publishedAt: "2026-12-06T00:00:00.000Z",
    kicker: "Engineering Guide",
    stage: "Perene",
    origin: "Articles · Anthropic Engineering · Dec 2024 – Sep 2025",
    facts: [
      { label: "PATTERNS", value: "5 workflows" },
      { label: "FOCUS", value: "ACI & Context" },
      { label: "READING TIME", value: "9 min" },
    ],
    references: [
      {
        label: "Building Effective Agents (Dec 2024)",
        url: "https://www.anthropic.com/engineering/building-effective-agents",
      },
      {
        label: "Effective Context Engineering (Sep 2025)",
        url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
      },
    ],
    lead: "The most reliable AI systems in production rarely start with heavy agent frameworks. They start with the simplest composable workflow that works, clear tool interfaces, and disciplined management of what enters the context window.",
    quote:
      "Start with the simplest solution possible, and only increase complexity when it demonstrably improves outcomes.",
    sections: [
      {
        id: "workflows-vs-agents",
        kicker: "Core Distinction",
        title: "Start with a workflow, earn the right to an agent",
        blocks: [
          {
            kind: "p",
            text: "Across Anthropic's two landmark engineering guides — 'Building Effective Agents' (December 2024) and 'Effective Context Engineering for AI Agents' (September 2025) — the central lesson is restraint. Before reaching for full autonomy, separate two very different architectures.",
          },
          {
            kind: "list",
            items: [
              "Workflows orchestrate LLMs and tools through predefined code paths. They are predictable, cheaper, easier to debug, and ideal for well-defined tasks.",
              "Agents let the LLM dynamically choose its own steps and tool calls in a loop based on environment feedback. They shine on open-ended problems like real software engineering, at the cost of higher latency and variance.",
            ],
          },
          {
            kind: "callout",
            tone: "info",
            title: "Avoid framework lock-in early",
            text: "Anthropic notes that teams often get further by calling model APIs directly with small, transparent building blocks than by hiding prompts and control flow inside thick orchestration frameworks.",
          },
        ],
      },
      {
        id: "five-workflow-patterns",
        kicker: "Composable Patterns",
        title: "Five building blocks that beat heavy frameworks",
        blocks: [
          {
            kind: "p",
            text: "Most production AI features do not need an unconstrained loop. They can be built by combining five simple, predictable patterns:",
          },
          {
            kind: "table",
            head: ["Pattern", "How it works", "Best fit"],
            rows: [
              [
                "Prompt Chaining",
                "Split a task into sequential steps with programmatic checks between calls.",
                "Drafting an outline, validating structure, then writing the final document.",
              ],
              [
                "Routing",
                "Classify an input first and send it to a specialized prompt or model.",
                "Separating simple support questions from billing disputes or bug reports.",
              ],
              [
                "Parallelization",
                "Run independent calls concurrently via sectioning or multi-sample voting.",
                "Checking security, style, and accuracy at the same time — or running guardrails in parallel.",
              ],
              [
                "Orchestrator-Workers",
                "A central model breaks down an unpredictable task and delegates to focused workers.",
                "Multi-file code changes where you do not know which files need edits ahead of time.",
              ],
              [
                "Evaluator-Optimizer",
                "One call generates a solution and a separate call critiques it in a bounded loop.",
                "Translations, search refinement, or code that must satisfy clear review criteria.",
              ],
            ],
          },
        ],
      },
      {
        id: "aci-tool-design",
        kicker: "Agent-Computer Interface",
        title: "Design tools for models as carefully as UI for humans",
        blocks: [
          {
            kind: "p",
            text: "Teams spend weeks polishing human UI (HCI) and five minutes throwing together tool definitions for models. Anthropic calls the model's side the Agent-Computer Interface (ACI) — and argues it deserves the same engineering rigor.",
          },
          {
            kind: "list",
            items: [
              "Keep tool boundaries sharp: avoid bloated lists of overlapping tools that force the model to guess which one to pick.",
              "Write unambiguous schemas: name parameters clearly, state exact formats (like ISO dates or absolute paths), and include concrete usage notes.",
              "Return actionable errors: when a tool fails, tell the agent why and how to fix the call instead of returning an opaque stack trace.",
            ],
          },
          {
            kind: "code",
            lang: "json",
            caption: "Good ACI design removes guesswork with self-explanatory names, strict enums, and clear parameter descriptions",
            code: "{\n  \"name\": \"search_issues\",\n  \"description\": \"Search open or closed repository issues by keyword and label.\",\n  \"parameters\": {\n    \"query\": \"Plain keywords to match against issue title and body\",\n    \"state\": \"One of: open | closed | all (default: open)\",\n    \"limit\": \"Integer between 1 and 20 (default: 10)\"\n  }\n}",
          },
        ],
      },
      {
        id: "context-engineering",
        kicker: "Context Budget",
        title: "Compaction, external notes, and isolated subagents",
        blocks: [
          {
            kind: "p",
            text: "As coding agents run for dozens of turns, the bottleneck shifts from prompt wording to context engineering: curating the smallest set of high-signal tokens the model needs right now. Anthropic highlights three practical patterns for long-horizon tasks:",
          },
          {
            kind: "list",
            items: [
              "Compaction: summarize older turns and drop stale raw tool dumps (like massive file reads or old logs) while preserving key decisions and unresolved issues.",
              "Structured note-taking: let the agent write durable state outside the chat — like a NOTES.md or checklist — so progress survives across long runs and context resets.",
              "Subagents: delegate messy exploration (searching dozens of files or researching docs) to an isolated worker that returns a concise 1,000–2,000 token brief instead of polluting the main conversation.",
            ],
          },
          {
            kind: "callout",
            tone: "warn",
            title: "Guidelines vs. hard enforcement",
            text: "In Claude Code best practices, Anthropic also separates advice (a concise CLAUDE.md under ~200 lines) from hard enforcement (sandboxing, permission denies, hooks, and deterministic pass/fail test scripts).",
          },
        ],
      },
    ],
    stepsTitle: "The 5-Step Agent Architecture Checklist",
    steps: [
      {
        title: "Test a single prompt first",
        icon: "forum",
        body: "Measure what a well-structured single call with retrieval or tools achieves before adding orchestration complexity.",
      },
      {
        title: "Pick the simplest workflow",
        icon: "route",
        body: "Use chaining, routing, parallelization, or evaluator loops when the task structure is predictable.",
      },
      {
        title: "Invest in tool design (ACI)",
        icon: "terminal",
        body: "Give every tool clear names, minimal overlap, strict formats, and helpful recovery errors.",
      },
      {
        title: "Guard the attention budget",
        icon: "view_agenda",
        body: "Keep instruction files concise, compact stale tool outputs, and offload broad exploration to isolated subagents.",
      },
      {
        title: "Close the loop with checks",
        icon: "shield",
        body: "Ground every autonomous step in real environment feedback — tests, compilers, or sandboxed verification commands.",
      },
    ],
    rules: [
      { label: "Architecture rule:", text: "Use deterministic workflows by default; reach for open-ended agents only when steps cannot be predicted." },
      { label: "Context rule:", text: "Treat every token in the window as part of a scarce attention budget." },
    ],
    dos: [
      "Start with direct API calls and simple composable patterns before adding frameworks.",
      "Spend real engineering time polishing tool descriptions, parameter formats, and error messages.",
      "Keep repo instruction files concise (under ~200 lines) and move hard rules into hooks or CI.",
      "Use external scratchpads (NOTES.md / checklists) for multi-step work.",
      "Run broad codebase research in isolated subagents that return short summaries.",
    ],
    donts: [
      "Don't build an autonomous multi-agent loop for a task a 2-step workflow solves reliably.",
      "Don't expose dozens of overlapping tools that compete for model attention.",
      "Don't leave giant raw tool outputs and old error logs piling up in the main context.",
      "Don't rely on prose guidelines for security or formatting rules that must never break.",
      "Don't ship agents without deterministic environment feedback (tests, linters, or checks).",
    ],
    findings: [
      {
        label: "SIMPLICITY",
        text: "Composable workflows (chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer) cover most real-world AI needs with lower cost and higher reliability.",
      },
      {
        label: "ACI",
        text: "Tool clarity often moves agent reliability more than tweaking system-prompt phrasing.",
      },
      {
        label: "COMPACTION",
        text: "Summarizing old turns and clearing expired tool payloads keeps long sessions sharp without losing architectural state.",
      },
      {
        label: "SUBAGENTS",
        text: "Isolating heavy file reads and research into subagents keeps the main agent's context clean and focused on implementation.",
      },
    ],
  },
  {
    slug: "context-rot-lost-in-the-middle",
    source: "Stanford · Chroma Research",
    title: "Lost in the middle and context rot: why shorter context wins",
    excerpt:
      "What Stanford's U-shaped attention curve and Chroma's 18-model Context Rot study prove about long prompts — and how to structure context so your coding agent stops forgetting rules.",
    status: "ready",
    topic: "contexto",
    audience: ["iniciante", "avancado", "times"],
    listKind: "card",
    who: "All levels",
    readingLabel: "Core guide · 7 min",
    publishedAt: "2026-12-07T00:00:00.000Z",
    kicker: "Research Summary",
    stage: "Perene",
    origin: "Papers · Liu et al. (TACL 2024) & Chroma (Jul 2025)",
    facts: [
      { label: "MODELS TESTED", value: "18 LLMs" },
      { label: "EVAL CALLS", value: "~195k" },
      { label: "PATTERN", value: "U-shaped curve" },
      { label: "READING TIME", value: "7 min" },
    ],
    references: [
      {
        label: "Lost in the Middle (Liu et al., arXiv)",
        url: "https://arxiv.org/abs/2307.03172",
      },
      {
        label: "Context Rot (Chroma Research, Jul 2025)",
        url: "https://research.trychroma.com/context-rot",
      },
    ],
    lead: "Modern models advertise 1M+ token context windows, which makes it tempting to dump whole repositories and hours of chat logs into one session. Two landmark studies show why that silently wrecks reasoning long before you hit the token limit.",
    quote:
      "A context window is not uniform working memory — every extra token competes for attention with the facts that actually matter.",
    sections: [
      {
        id: "the-window-illusion",
        kicker: "The Myth",
        title: "Fitting in the context window is not the same as working memory",
        blocks: [
          {
            kind: "p",
            text: "When a model accepts 200k or 1M tokens, developers naturally assume the 100,000th token is processed just as reliably as the 100th. In practice, long context fails silently: the model does not throw an error — it simply overlooks constraints, blends outdated assumptions with new code, or hallucinates with full confidence.",
          },
          {
            kind: "p",
            text: "Two complementary pieces of research explain the mechanics behind this drop: Stanford and UC Berkeley's 'Lost in the Middle' paper (Nelson F. Liu et al., TACL 2024) and Chroma Research's 'Context Rot' technical report (Kelly Hong, Anton Troynikov, and Jeff Huber, July 2025).",
          },
        ],
      },
      {
        id: "lost-in-the-middle",
        kicker: "Positional Bias",
        title: "The U-shaped curve: beginnings and endings win",
        blocks: [
          {
            kind: "p",
            text: "Liu et al. tested how accurately language models retrieve and reason over key facts placed at different positions across multi-document prompts. Instead of a flat line, performance traced a sharp U-shaped curve.",
          },
          {
            kind: "list",
            items: [
              "Primacy bias (start of context): rules and facts near the very beginning receive strong attention.",
              "Recency bias (end of context): details right before the model starts generating are also recalled reliably.",
              "The middle dip: burying critical instructions, schemas, or edge cases in the middle of a long prompt causes steep accuracy drops — even in models built specifically for long context.",
            ],
          },
          {
            kind: "callout",
            tone: "info",
            title: "Why this hits coding sessions",
            text: "In a long debugging chat, your original requirements sit far at the top, dozens of noisy stack traces and failed edits pile up in the middle, and only the latest message feels fresh. Important constraints from turn 3 quietly vanish in the middle.",
          },
        ],
      },
      {
        id: "context-rot-findings",
        kicker: "Empirical Evidence",
        title: "What Chroma found across 18 frontier models",
        blocks: [
          {
            kind: "p",
            text: "In July 2025, Chroma evaluated 18 frontier and open models (across GPT, Claude, Gemini, and Qwen families) over roughly 195,000 calls. Their conclusion was blunt: every single model suffered measurable context rot as input tokens grew, even when task difficulty stayed flat.",
          },
          {
            kind: "table",
            head: ["Experiment", "What Chroma tested", "Practical lesson for devs"],
            rows: [
              [
                "Semantic vs. lexical needle",
                "Finding an answer phrased differently from the question instead of an exact keyword copy.",
                "Trivial needle-in-a-haystack benchmarks hide how fast real reasoning degrades on paraphrased requirements.",
              ],
              [
                "Plausible distractors",
                "Adding related but irrelevant or slightly conflicting snippets into the context.",
                "Old code drafts, stale docs, and abandoned approaches actively poison the model's judgment.",
              ],
              [
                "Model failure styles",
                "How models react when distracted in long contexts.",
                "Some models (like Claude) tend to abstain conservatively, while others (like GPT) hallucinate confidently — neither is safe unverified.",
              ],
              [
                "Long replication & structure",
                "Repeating sequences and comparing coherent vs. shuffled haystacks.",
                "Long spans strain attention even on trivial tasks, proving volume itself is a real tax.",
              ],
            ],
          },
          {
            kind: "callout",
            tone: "warn",
            title: "The agent clutter trap",
            text: "In agentic coding, context rot accelerates fast: huge MCP tool catalogs, full test logs, and failed edit attempts fill the window with high-similarity distractors that trigger self-conditioned loops.",
          },
        ],
      },
      {
        id: "practical-context-hygiene",
        kicker: "Day-to-Day Playbook",
        title: "How to keep your coding agent out of the rot zone",
        blocks: [
          {
            kind: "p",
            text: "Combined with Matt Pocock's ~150k token rule of thumb and Anthropic's context engineering patterns, the research points to a clear daily habit: curate context actively instead of letting chats grow forever.",
          },
          {
            kind: "code",
            lang: "text",
            caption: "Place non-negotiable constraints at the boundaries and keep noisy history out of the middle",
            code: "[TOP / PRIMACY]   Short repo rules + exact target files & types\n[MIDDLE / LEAN]   Only the minimal snippets or plan needed for THIS task\n[END / RECENCY]   Concrete acceptance criteria + verification command to run",
          },
          {
            kind: "list",
            items: [
              "Start a fresh session (or run /clear and /compact) whenever you switch from planning to implementation, or from one task to the next.",
              "Pass targeted file paths and filtered error snippets rather than pasting multi-thousand-line terminal dumps.",
              "Offload wide repo exploration to a subagent so only its clean summary enters your implementation thread.",
            ],
          },
        ],
      },
    ],
    stepsTitle: "4-Step Context Hygiene Habit",
    steps: [
      {
        title: "Put rules at the boundaries",
        icon: "view_agenda",
        body: "Keep core constraints at the start of the session and restate exact acceptance checks right at the end of your prompt.",
      },
      {
        title: "Strip distractors before asking",
        icon: "search",
        body: "Remove obsolete specs, dead drafts, and unrelated logs so the model does not confuse old code with current intent.",
      },
      {
        title: "Reset between distinct tasks",
        icon: "autorenew",
        body: "Open a clean chat or compact history once a subtask lands instead of dragging 80 turns of baggage into the next feature.",
      },
      {
        title: "Isolate messy exploration",
        icon: "account_tree",
        body: "Let research subagents absorb large file reads and return a short, verified brief to the main coding session.",
      },
    ],
    rules: [
      { label: "Position rule:", text: "Never bury a critical constraint in the middle of a giant prompt." },
      { label: "Volume rule:", text: "Smaller, cleaner context consistently beats dumping the entire repo." },
    ],
    dos: [
      "Place non-negotiable rules at the start and exact verification goals at the end.",
      "Clear or compact conversations when moving to a new subtask.",
      "Keep tool lists lean so unused schemas don't dilute attention.",
      "Filter error logs down to the failing test and stack frame that matter.",
      "Write durable decisions to short repo files instead of relying on 50-turn chat memory.",
    ],
    donts: [
      "Don't assume a 1M-token window means you can paste your whole codebase safely.",
      "Don't keep debugging in a polluted thread after multiple failed approaches.",
      "Don't mix outdated design notes and current specs in the same prompt.",
      "Don't trust simple exact-match needle-in-a-haystack benchmarks as proof of reasoning quality.",
      "Don't let verbose tool outputs pile up unchecked inside long agent loops.",
    ],
    findings: [
      {
        label: "U-CURVE",
        text: "Stanford's Lost in the Middle study showed attention peaks at the start and end of a prompt and drops sharply in the middle.",
      },
      {
        label: "18 MODELS",
        text: "Chroma's Context Rot report tested 18 leading models across ~195k calls and found universal accuracy decay as token count rises.",
      },
      {
        label: "DISTRACTORS",
        text: "Plausible-looking irrelevant snippets (like stale code or failed attempts) hurt accuracy far more than raw length alone.",
      },
      {
        label: "HYGIENE",
        text: "Short, task-scoped sessions and clean handoff files directly counteract both positional bias and context rot.",
      },
    ],
  },
  {
    slug: "mitchell-hashimoto-ai-adoption",
    source: "Mitchell Hashimoto · mitchellh.com",
    title: "My AI adoption journey: six steps from skeptic to harness engineering",
    excerpt:
      "How the co-founder of HashiCorp and creator of Ghostty moved past browser chatbots to terminal coding agents — calibrating trust by reproducing his own work and engineering the harness.",
    status: "ready",
    topic: "agentes",
    audience: ["iniciante", "avancado"],
    listKind: "card",
    who: "Beginners",
    gardenTopic: "Mitchell Hashimoto",
    readingLabel: "Growing · 8 min",
    publishedAt: "2026-12-07T12:00:00.000Z",
    kicker: "Essay Summary",
    stage: "Em Cultivo",
    origin: "Essay · mitchellh.com · Feb 2026",
    facts: [
      { label: "PHASES", value: "3 stages" },
      { label: "STEPS", value: "6 habits" },
      { label: "KEY IDEA", value: "Harness" },
      { label: "READING TIME", value: "8 min" },
    ],
    references: [
      {
        label: "My AI Adoption Journey (mitchellh.com)",
        url: "https://mitchellh.com/writing/my-ai-adoption-journey",
      },
    ],
    lead: "Most hype around AI coding skips the awkward middle. Mitchell Hashimoto's honest field account breaks down how a skeptical systems engineer climbed from slow copy-paste experiments to running productive terminal agents every day.",
    quote:
      "Every time an agent makes a mistake, engineer the harness so it never makes that same mistake again.",
    sections: [
      {
        id: "three-phases-of-adoption",
        kicker: "The Curve",
        title: "Why new tools always feel slower before they click",
        blocks: [
          {
            kind: "p",
            text: "In his February 2026 essay 'My AI Adoption Journey', Mitchell Hashimoto (co-founder of HashiCorp and creator of the Ghostty terminal emulator) frames adopting AI coding tools the same way he learned any major craft tool — through three distinct phases.",
          },
          {
            kind: "list",
            ordered: true,
            items: [
              "Inefficiency: everything feels slower and clunkier than doing it yourself, tempting you to quit.",
              "Adequacy: you reach break-even and start trusting the tool on bounded slices of work.",
              "Life-altering discovery: the workflow unlocks parallel exploration and leverage you simply could not do alone.",
            ],
          },
          {
            kind: "callout",
            tone: "info",
            title: "Skepticism is a feature, not a bug",
            text: "Hashimoto didn't adopt AI on faith. He earned conviction by forcing himself through deliberate practice until he knew exactly where agents excel and where they still fall flat.",
          },
        ],
      },
      {
        id: "drop-the-chatbot-and-calibrate",
        kicker: "Calibration",
        title: "Leave the web chat and reproduce your own work",
        blocks: [
          {
            kind: "p",
            text: "The first turning point was leaving browser chat windows behind. Copy-pasting snippets into a web chatbot forces you to act as a human clipboard, guessing which files matter and manually reporting every compiler error. Real leverage starts when you switch to a terminal-native coding agent that can inspect files, run builds, and execute tests in a loop.",
          },
          {
            kind: "p",
            text: "The second step was intentionally painful: doing real tasks twice. Hashimoto implemented a feature or bug fix himself, and then — without showing the agent his solution — pushed an agent to reach the exact same outcome from scratch. That double-work built an accurate internal radar for what to delegate and what to keep manual.",
          },
        ],
      },
      {
        id: "async-and-slam-dunks",
        kicker: "Daily Rhythm",
        title: "End-of-day agents, slam dunks, and turning off notifications",
        blocks: [
          {
            kind: "p",
            text: "Once you know an agent's boundaries, you stop forcing it onto messy open-ended architecture and start matching tasks to energy levels.",
          },
          {
            kind: "list",
            items: [
              "End-of-day agents: spend the last 30 minutes of your workday launching research, codebase exploration, or issue triage so you get a warm start the next morning.",
              "Outsource the slam dunks: hand over predictable, low-risk tasks with clear verification criteria while saving your sharpest focus for deep design work.",
              "Turn off agent notifications: constant pings destroy deep flow. Check on background agents on your own schedule during natural breaks.",
            ],
          },
        ],
      },
      {
        id: "harness-engineering",
        kicker: "Compounding",
        title: "Engineer the harness so mistakes only happen once",
        blocks: [
          {
            kind: "p",
            text: "The centerpiece of Hashimoto's workflow is what he calls harness engineering: treating every agent mistake as a missing piece of infrastructure in your repository — an AGENTS.md note, a tighter check script, or a helper tool — rather than a one-off annoyance.",
          },
          {
            kind: "table",
            head: ["Dimension", "Browser Chatbot", "Terminal Agent + Harness"],
            rows: [
              [
                "Context gathering",
                "You copy-paste files and errors manually.",
                "The agent reads the repo, diffs, and build output directly.",
              ],
              [
                "Verification",
                "You guess if the snippet compiles and paste back errors.",
                "The agent runs local builds, linters, and tests in a loop.",
              ],
              [
                "Learning from mistakes",
                "Same errors return in every fresh chat.",
                "Fixes land in AGENTS.md, scripts, and checks permanently.",
              ],
              [
                "Attention cost",
                "Blocks your focus while waiting for replies.",
                "Runs silently in a terminal tab until you choose to check in.",
              ],
            ],
          },
          {
            kind: "callout",
            tone: "warn",
            title: "Stay in the driver's seat",
            text: "Running an agent in the background does not mean abandoning manual coding. Hashimoto pairs deep, enjoyable hands-on engineering with a quiet background agent handling side investigations, tests, and cleanups.",
          },
        ],
      },
    ],
    stepsTitle: "Mitchell Hashimoto's 6-Step Adoption Path",
    steps: [
      {
        title: "Drop the chatbot",
        icon: "terminal",
        body: "Stop coding via browser copy-paste. Move to a terminal agent that can read files, run commands, and iterate on real feedback.",
      },
      {
        title: "Reproduce your own work",
        icon: "autorenew",
        body: "Build a real task manually, then challenge an agent to recreate it from scratch so you learn its true strengths and failure modes.",
      },
      {
        title: "Run end-of-day agents",
        icon: "search",
        body: "Use the final 30 minutes of your day to kick off research or bug triage so useful context is waiting the next morning.",
      },
      {
        title: "Outsource the slam dunks",
        icon: "check_circle",
        body: "Delegate predictable, well-scoped tasks to agents and reserve your deepest focus for hard architectural work.",
      },
      {
        title: "Engineer the harness",
        icon: "shield",
        body: "Whenever an agent slips up, improve your repo rules, scripts, or verification checks so the mistake cannot repeat.",
      },
      {
        title: "Always have an agent running",
        icon: "smart_toy",
        body: "Keep a quiet background agent tackling tests, research, or refactors — with notifications off — and check in during natural breaks.",
      },
    ],
    rules: [
      { label: "Calibration rule:", text: "Do a few tasks twice early on so you know what is a slam dunk and what isn't." },
      { label: "Focus rule:", text: "Mute agent notifications so you pull updates on your schedule instead of getting interrupted." },
    ],
    dos: [
      "Use terminal-native coding agents that can run builds and tests directly.",
      "Spend deliberate practice time reproducing work you already understand to calibrate trust.",
      "Use low-energy end-of-day minutes to queue background research and triage.",
      "Turn every repeated agent failure into a permanent repo rule or helper script.",
      "Disable noisy completion notifications to protect deep manual coding flow.",
    ],
    donts: [
      "Don't judge modern coding agents based on copy-pasting code in a browser chat.",
      "Don't quit during the initial inefficiency phase before building intuition.",
      "Don't assign ambiguous, high-stakes architecture to an agent before mastering slam dunks.",
      "Don't let agent pings interrupt you every two minutes.",
      "Don't repeat the same verbal correction across sessions without fixing the harness.",
    ],
    findings: [
      {
        label: "3 PHASES",
        text: "Real tool adoption moves through inefficiency, adequacy, and discovery — feeling slow on week one is normal.",
      },
      {
        label: "DOUBLE WORK",
        text: "Reproducing your own completed work with an agent is the fastest way to build honest intuition about its limits.",
      },
      {
        label: "HARNESS",
        text: "Harness engineering compounds over time: every rule, script, and test makes every future agent session smarter.",
      },
      {
        label: "SILENCE",
        text: "Turning off notifications keeps the human in charge of context switching while background agents stay productive.",
      },
    ],
  },
];

export function getEntry(slug: string): Entry | undefined {
  return entries.find((entry) => entry.slug === slug);
}
