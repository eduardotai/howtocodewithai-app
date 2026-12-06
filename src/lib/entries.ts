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
  /** Long-form article body, rendered in order right after the header. */
  sections?: ArticleSection[];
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
    "slug": "agentic-dev-setup-omarchy",
    "source": "Omarchy Linux · Herdr · Claude Code × Antigravity",
    "title": "Building a calm, safe workspace for coding with AI agents",
    "excerpt": "How we organized five real projects on Linux with isolated workspaces, automatic safety nets, one shared instruction file, and a multi-model team — plus what broke when we tested it for real.",
    "status": "ready",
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
