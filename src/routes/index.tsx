import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Icon, Shell, copyText, useFlash, type CmdConfig } from "@/components/shell";
import { useLang } from "@/lib/i18n";
import { listPublished } from "@/lib/drafts";
import { STAGE_EN } from "@/lib/entries";
import { PAGES, seoHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  loader: () => listPublished(),
  head: () => seoHead(PAGES.home),
  component: Home,
});

const STAGE_ICON = { Perene: "eco", "Em Cultivo": "spa", Semente: "lightbulb" } as const;

const HUB_CMD: CmdConfig = {
  placeholder: "Search guides, prompts, or notes...",
  heading: "QUICK ACCESS",
  links: [
    {
      label: "All code is slop unless your environment stops it",
      meta: "Talk & X Summary",
      accent: true,
      to: "/entries/$slug",
      params: { slug: "lauren-tan-slop-free-agents" },
    },
    {
      label: "How to really code with AI",
      meta: "Core guide",
      to: "/entries/$slug",
      params: { slug: "matt-pocock-networkchuck" },
    },
    {
      label: "Agentic Setup on Omarchy Linux",
      meta: "Field Report",
      to: "/entries/$slug",
      params: { slug: "agentic-dev-setup-omarchy" },
    },
    { label: "Before & After: clearer prompts", meta: "Examples", hash: "metodo" },
  ],
};

const AUDIENCES = [
  { key: "todos", label: "All levels" },
  { key: "iniciante", label: "Beginners" },
  { key: "avancado", label: "Intermediate & Advanced" },
  { key: "times", label: "Teams" },
];

const TOPICS = [
  { key: "todos", label: "All topics" },
  { key: "contexto", label: "Context & Planning" },
  { key: "revisao", label: "Testing & Review" },
  { key: "agentes", label: "Agents & Tools" },
];

const FEATURED = { topic: "contexto", audience: ["iniciante", "avancado", "times"] };
const FIELD_REPORT = { topic: "agentes", audience: ["avancado", "times"] };

const GUIDES = [
  {
    slug: "lauren-tan-slop-free-agents",
    topic: "revisao",
    audience: ["avancado", "times"],
    icon: "eco",
    stage: "Core guide · 8 min",
    title: "All code is slop unless your environment stops it",
    body: "Why automating a sloppy inner loop just produces faster slop — and how pushing rules from prose into architecture, linters, CI, and runtime proof lets agents ship at scale with ~0.5% reverts.",
    who: "Intermediate & Advanced",
    theme: "Testing & Review",
  },
  {
    slug: "anthropic-effective-agents-context",
    topic: "agentes",
    audience: ["avancado", "times"],
    icon: "eco",
    stage: "Core guide · 9 min",
    title: "Building effective agents and engineering their context",
    body: "When simple composable workflows beat autonomous agents, how to design clear tools (ACI), and how compaction, external notes, and subagents protect a model's finite attention budget.",
    who: "Teams",
    theme: "Agents & Tools",
  },
  {
    slug: "context-rot-lost-in-the-middle",
    topic: "contexto",
    audience: ["iniciante", "avancado", "times"],
    icon: "eco",
    stage: "Core guide · 7 min",
    title: "Lost in the middle and context rot: why shorter context wins",
    body: "What Stanford's U-shaped attention curve and Chroma's 18-model Context Rot study prove about long prompts — and how to structure context so your coding agent stops forgetting rules.",
    who: "All levels",
    theme: "Context & Planning",
  },
  {
    slug: "mitchell-hashimoto-ai-adoption",
    topic: "agentes",
    audience: ["iniciante", "avancado"],
    icon: "spa",
    stage: "Growing · 8 min",
    title: "My AI adoption journey: six steps from skeptic to harness engineering",
    body: "How the co-founder of HashiCorp and creator of Ghostty moved past browser chatbots to terminal coding agents — calibrating trust by reproducing his own work and engineering the harness.",
    who: "Beginners",
    theme: "Agents & Tools",
  },
];

const METHOD = [
  {
    key: "contexto",
    label: "Give context first",
    fragile: '"Build a complete login system in Next.js with sign-in, sign-up, forgot password, and a nice dashboard."',
    fragileReason:
      "Asks for too much at once — design, security, and backend logic all mixed together. The AI ends up guessing and clashing with your existing project.",
    good: '"Context: Next.js 15 App Router with Drizzle (@/db/schema.ts).\nGoal: Build only the email/password login function.\nRules:\n1. Don\'t change the existing database schema.\n2. Return { ok: boolean, errorCode?: string }.\n3. Add 2 tests: wrong password and user not found."',
    goodReason: "Sets clear boundaries, exact output format, and built-in checks — easy to review and safe to merge.",
  },
  {
    key: "diffs",
    label: "Small, focused changes",
    fragile: '"Refactor the whole checkout screen to make it cleaner and faster."',
    fragileReason: "Touches code that already works in production, quietly breaks edge cases, and creates a giant change that's hard to review.",
    good: '"File: src/components/CheckoutSummary.tsx.\nTask: Move only the shipping calculation into src/lib/shipping.ts.\nRule: Keep the component inputs unchanged and touch only the lines needed."',
    goodReason: "Small, isolated changes keep your history clean and let you verify one step at a time.",
  },
  {
    key: "revisao",
    label: "Critical review",
    fragile: '"Is this code good? Anything I should improve?"',
    fragileReason: "Usually gets polite praise and minor style tweaks instead of catching real bugs.",
    good: '"Review the changes below like a careful senior developer.\nFocus only on real risks:\n1. Timing or state bugs.\n2. Missing input validation.\n3. Anything that might break on mobile."',
    goodReason: "Directs the AI to hunt for real production bugs instead of nitpicking formatting.",
  },
];

const pillIdle =
  "bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:border-light-primary hover:text-light-on-surface";

function Home() {
  const { t } = useLang();
  const published = Route.useLoaderData();
  const [audience, setAudience] = useState("todos");
  const [topic, setTopic] = useState("todos");
  const [methodKey, setMethodKey] = useState(METHOD[0].key);
  const [copied, flashCopied] = useFlash();
  const method = METHOD.find((item) => item.key === methodKey) ?? METHOD[0];

  const matches = (card: { topic: string; audience: string[] }) =>
    (topic === "todos" || card.topic === topic) && (audience === "todos" || card.audience.includes(audience));
  const showFeatured = matches(FEATURED);
  const showFieldReport = matches(FIELD_REPORT);
  const guides = GUIDES.filter(matches);

  return (
    <Shell active="sinteses" cmd={HUB_CMD}>
      {/* Hero */}
      <section className="border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">{t("Coding with AI")}</span>
              <span className="text-light-outline-variant" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Twice a week · Dec 2026")}</span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              {t("The best on coding with AI, turned into clear, practical guides.")}
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              {t("We summarize the best podcasts, articles, books, and real-world workflows on building software with AI — clear enough if you're just starting out, and practical enough for experienced developers and teams.")}
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md">
              <Link
                to="/entries/$slug"
                params={{ slug: "lauren-tan-slop-free-agents" }}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change"
              >
                <Icon name="arrow_forward" className="text-title-md" />
                <span className="font-label text-label-lg">{t("Read latest summary")}</span>
              </Link>

              <Link
                to="/fontes"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">{t("Browse sources")}</span>
              </Link>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center gap-gutter-lg">
              <div className="flex items-center gap-gutter-xs">
                <Icon name="podcasts" className="text-title-md text-light-secondary" />
                <span className="font-mono text-label-sm text-light-on-surface tabular-nums">{t("Podcasts · Articles · Books")}</span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <Icon name="terminal" className="text-title-md text-light-primary" />
                <span className="font-mono text-label-sm text-light-on-surface tabular-nums">{t("Ready-to-use prompts & skills")}</span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <Icon name="groups" className="text-title-md text-light-on-surface-variant" />
                <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Beginners · Intermediate · Advanced")}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-sm flex flex-col gap-gutter-sm">
              <img
                src="/images/hub-jardim.webp"
                alt={t("Editorial botanical illustration blending leaves with clean blocks of code")}
                className="w-full aspect-[4/3] object-cover rounded"
              />
              <figcaption className="px-gutter-xs pb-gutter-xs flex flex-wrap items-center justify-between gap-gutter-xs">
                <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Fig. 01 — Notes that grow over time")}</span>
                <span className="font-mono text-label-sm text-light-secondary">{t("Seed → Core guide")}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Taxonomy & filters */}
      <section id="guias" className="bg-light-surface-container-low border-b border-light-outline-variant scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">{t("Summaries & Guides")}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t("Pick your experience level or a topic to find the right starting point.")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label={t("Filter by audience")}>
              {AUDIENCES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={audience === item.key}
                  onClick={() => setAudience(item.key)}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-lg transition-colors duration-state-change ${
                    audience === item.key ? "bg-light-primary text-light-on-primary border border-light-primary" : pillIdle
                  }`}
                >
                  {t(item.label)}
                </button>
              ))}
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant"
            role="group"
            aria-label={t("Filter by topic")}
          >
            <span className="font-mono text-label-sm text-light-on-surface-variant mr-gutter-xs">{t("TOPICS:")}</span>
            {TOPICS.map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={topic === item.key}
                onClick={() => setTopic(item.key)}
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full transition-colors duration-state-change ${
                  topic === item.key
                    ? "bg-light-secondary-container text-light-on-secondary-container border border-light-secondary"
                    : pillIdle
                }`}
              >
                <span className="font-label text-label-lg">{t(item.label)}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {published.length > 0 ? (
        <section id="published" aria-label={t("Recently published summaries")} className="border-b border-light-outline-variant scroll-mt-16">
          <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg pt-gutter-xl flex flex-col gap-gutter-md">
            <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">{t("Recently published")}</span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch pb-gutter-xl">
              {published.map((item) => (
                <Link
                  key={item.slug}
                  to="/entries/$slug"
                  params={{ slug: item.slug }}
                  className="group h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:bg-light-surface-container-low card-lift"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <header className="flex items-center justify-between gap-gutter-sm">
                      <span className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-secondary">
                        <Icon name={STAGE_ICON[item.stage]} className="text-label-lg" />
                        {t(STAGE_EN[item.stage])}
                      </span>
                      <Icon name="north_east" className="nudge text-title-md text-light-on-surface-variant group-hover:text-light-primary" />
                    </header>
                    <h3 className="font-headline text-headline-md text-light-on-surface text-balance">{item.title}</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty line-clamp-4">{item.lead}</p>
                  </div>
                  <footer className="pt-gutter-sm border-t border-light-outline-variant">
                    <span className="font-mono text-label-sm text-light-on-surface-variant">{item.meta || item.format}</span>
                  </footer>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Guides */}
      <section id="jardim" className="border-b border-light-outline-variant scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
          {showFeatured ? (
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg md:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
              <div className="lg:col-span-4">
                <img
                  src="/images/ensaio-contexto.webp"
                  alt={t("Illustration of a clear step-by-step workflow")}
                  className="w-full aspect-square object-cover rounded border border-light-outline-variant"
                />
              </div>
              <div className="lg:col-span-8 flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">
                    <Icon name="eco" className="text-label-lg" />
                    {t("Core guide")}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">{t("FEATURED GUIDE · PODCAST")}</span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">Matt Pocock × NetworkChuck</span>
                </div>

                <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                  {t("How to really code with AI")}
                </h3>

                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                  {t("A practical 6-step workflow: align first, write a short plan, break into small tasks, build in parallel, review by risk, and turn mistakes into permanent rules.")}
                </p>

                <div className="pt-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-outline-variant">
                  <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Includes 6 copyable skills and recommended books")}</span>
                  <Link
                    to="/entries/$slug"
                    params={{ slug: "matt-pocock-networkchuck" }}
                    className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-light-secondary transition-colors duration-state-change"
                  >
                    <span>{t("Read the full guide")}</span>
                    <Icon name="north_east" className="nudge text-title-md" />
                  </Link>
                </div>
              </div>
            </article>
          ) : null}

          {showFieldReport ? (
            <Link
              to="/entries/$slug"
              params={{ slug: "agentic-dev-setup-omarchy" }}
              className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg hover:bg-light-surface-container-low card-lift"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">
                    <Icon name="spa" className="text-label-lg" />
                    {t("Growing")}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">{t("FIELD REPORT · 10 MIN")}</span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Omarchy · Herdr · Multi-Model")}</span>
                </div>
                <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                  {t("Agentic Setup on Omarchy Linux")}
                </h3>
                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
                  {t("How we organized five repositories with Herdr worktrees, guardrails, just verify, and a four-role AI team — plus what broke in real testing.")}
                </p>
              </div>
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary shrink-0">
                <span>{t("Read field report")}</span>
                <Icon name="north_east" className="nudge text-title-md" />
              </span>
            </Link>
          ) : null}

          {guides.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
              {guides.map((guide) => (
                <Link
                  key={guide.slug}
                  to="/entries/$slug"
                  params={{ slug: guide.slug }}
                  className="group h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:bg-light-surface-container-low card-lift"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <header className="flex items-center justify-between gap-gutter-sm">
                      <span className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-secondary">
                        <Icon name={guide.icon} className="text-label-lg" />
                        {t(guide.stage)}
                      </span>
                      <Icon name="north_east" className="nudge text-title-md text-light-on-surface-variant group-hover:text-light-primary" />
                    </header>
                    <h3 className="font-headline text-headline-md text-light-on-surface text-balance">{t(guide.title)}</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{t(guide.body)}</p>
                  </div>
                  <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                    <span className="font-mono text-label-sm text-light-on-surface-variant">{t(guide.who)}</span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">{t(guide.theme)}</span>
                  </footer>
                </Link>
              ))}
            </div>
          ) : null}

          {!showFeatured && !showFieldReport && guides.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant py-gutter-lg text-center border border-dashed border-light-outline-variant rounded-md">
              {t("No guide matches these filters yet. Select \"All levels\" and \"All topics\" to see everything.")}
            </p>
          ) : null}
        </div>
      </section>

      {/* Method lab */}
      <section id="metodo" className="bg-light-surface-container-low border-b border-light-outline-variant scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs max-w-prose">
              <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">{t("Before & After")}</span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                {t("Turn vague requests into clear instructions")}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {t("See how a few small changes in how you ask the AI lead to cleaner, safer code you can actually trust.")}
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded-md border border-light-outline-variant"
              role="tablist"
              aria-label={t("Prompt examples")}
            >
              {METHOD.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={item.key === methodKey}
                  onClick={() => setMethodKey(item.key)}
                  className={
                    item.key === methodKey
                      ? "px-gutter-md py-gutter-xs rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg transition-colors duration-state-change"
                      : "px-gutter-md py-gutter-xs rounded border border-transparent text-light-on-surface-variant hover:text-light-on-surface font-label text-label-lg transition-colors duration-state-change"
                  }
                >
                  {t(item.label)}
                </button>
              ))}
            </div>
          </div>

          <div
            id="prompts"
            className="scroll-mt-16 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-light-outline-variant"
          >
            <div className="p-gutter-lg flex flex-col gap-gutter-md bg-light-surface-container-low">
              <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                <span className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-error">
                  <Icon name="close" className="text-label-lg" />
                  {t("COMMON MISTAKE")}
                </span>
                <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Usually needs rewriting")}</span>
              </div>
              <pre className="font-mono text-mono-md text-light-on-surface-variant whitespace-pre-wrap leading-relaxed">{t(method.fragile)}</pre>
              <p className="font-body text-body-md text-light-on-surface-variant pt-gutter-sm border-t border-light-outline-variant text-balance">
                {t(method.fragileReason)}
              </p>
            </div>

            <div className="p-gutter-lg flex flex-col justify-between gap-gutter-md bg-light-surface-container-lowest">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-primary">
                    <Icon name="check_circle" className="text-label-lg" />
                    {t("BETTER WAY")}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      copyText(t(method.good));
                      flashCopied(t("Copied!"));
                    }}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change shrink-0"
                  >
                    <Icon name="content_copy" className="text-label-lg" />
                    <span className="font-label text-label-lg">{copied ?? t("Copy prompt")}</span>
                  </button>
                </div>
                <pre className="font-mono text-mono-md text-light-on-surface whitespace-pre-wrap leading-relaxed bg-light-surface-container-low p-gutter-md rounded border border-light-outline-variant">
                  {t(method.good)}
                </pre>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant pt-gutter-sm border-t border-light-outline-variant">
                {t(method.goodReason)}
              </p>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
}
