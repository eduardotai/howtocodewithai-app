// Stored values (the drafts table checks them), so they stay in Portuguese; show them through STAGE_EN.
export type Stage = "Semente" | "Em Cultivo" | "Perene";
export const STAGE_EN: Record<Stage, string> = { Semente: "Seed", "Em Cultivo": "Growing", Perene: "Evergreen" };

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
