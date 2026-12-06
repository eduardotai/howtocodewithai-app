import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Icon, Shell, copyText, useFlash, type CmdConfig } from "@/components/shell";
import { useLang } from "@/lib/i18n";
import { listPublished } from "@/lib/drafts";
import { STAGE_EN } from "@/lib/entries";

export const Route = createFileRoute("/")({ loader: () => listPublished(), component: Home });

const STAGE_ICON = { Perene: "eco", "Em Cultivo": "spa", Semente: "lightbulb" } as const;

const HUB_CMD: CmdConfig = {
  placeholder: "Search guides, prompts or garden stages...",
  heading: "QUICK ACCESS",
  links: [
    { label: "Minimum Viable Context (AGENTS.md)", meta: "Evergreen", accent: true, hash: "jardim" },
    { label: "Lab: Atomic diffs and contracts", meta: "Method", hash: "metodo" },
    { label: "Pre-merge Audit Prompt", meta: "Prompt", hash: "prompts" },
  ],
};

const AUDIENCES = [
  { key: "todos", label: "All" },
  { key: "iniciante", label: "Beginners" },
  { key: "avancado", label: "Advanced Devs" },
  { key: "times", label: "Teams" },
];

const TOPICS = [
  { key: "todos", label: "All topics" },
  { key: "contexto", label: "Architecture & Context" },
  { key: "revisao", label: "Review & Testing" },
  { key: "agentes", label: "Agents & MCP" },
];

const FEATURED = { topic: "contexto", audience: ["avancado", "times"] };
const FIELD_REPORT = { topic: "agentes", audience: ["avancado", "times"] };

const GUIDES = [
  {
    topic: "contexto",
    audience: ["iniciante"],
    icon: "eco",
    stage: "Evergreen · 6 min",
    title: "Your first workflow without blindly copying code",
    body: "How to ask for line-by-line explanations, validate dependencies and stay in control of the repo from day one.",
    who: "Beginners",
    theme: "Fundamentals",
  },
  {
    topic: "revisao",
    audience: ["avancado", "times"],
    icon: "spa",
    stage: "Growing · 8 min",
    title: "Invariant-driven tests before implementation",
    body: "Write the critical assertions first and let the model fill in the logic within verifiable bounds.",
    who: "Advanced & Teams",
    theme: "Review & Testing",
  },
  {
    topic: "agentes",
    audience: ["avancado", "times"],
    icon: "lightbulb",
    stage: "Seed · 5 min",
    title: "Connecting MCP servers without leaking secrets",
    body: "Isolation patterns, least-privilege permissions and call auditing for teams running local agents.",
    who: "Teams",
    theme: "Agents & MCP",
  },
];

const METHOD = [
  {
    key: "contexto",
    label: "Context before code",
    fragile: '"Build a complete authentication system in Next.js with login, sign-up, forgot password and a nice dashboard."',
    fragileReason:
      "Mixes architecture, UI and security in a single turn; produces disconnected files and assumptions that clash with your current database.",
    good: '"Context: Next.js 15 App Router + Drizzle (@/db/schema.ts).\nGoal: Implement only the email/password login server action.\nConstraints:\n1. Do not change the existing schema.\n2. Return { ok: boolean, errorCode?: string }.\n3. Include 2 unit tests for an invalid password and a non-existent user."',
    goodReason: "Scopes the files, return contract and acceptance criteria — enabling quick review and safe integration.",
  },
  {
    key: "diffs",
    label: "Atomic diffs",
    fragile: '"Refactor the whole checkout component to make it cleaner and faster."',
    fragileReason: "Rewrites lines that already worked in production, silently drops edge cases and makes code review harder.",
    good: '"File: src/components/CheckoutSummary.tsx.\nTask: Extract only the shipping calculation into src/lib/shipping.ts.\nRule: Keep the props signature intact and show only the minimal diff needed."',
    goodReason: "Atomic changes preserve git history and let you validate each step in isolation.",
  },
  {
    key: "revisao",
    label: "Adversarial review",
    fragile: '"Is this code good? Can you improve anything?"',
    fragileReason: "Produces generic praise and cosmetic style suggestions without probing for real failures.",
    good: '"Act as a skeptical senior reviewer analyzing the diff below.\nList only:\n1. Race conditions or state bugs.\n2. Unvalidated inputs.\n3. Potential mobile regressions."',
    goodReason: "Points the model's attention at concrete production risks instead of formatting.",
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
              <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">{t("AI Engineering Curation")}</span>
              <span className="text-light-outline-variant" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Twice a week · Dec 2026")}</span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              {t("The best on coding with AI, distilled into practical digests.")}
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              {t("Podcasts, interviews, articles, papers, books, skills and prompts from people building software with AI — summarized twice a week for beginners, advanced devs and teams.")}
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md">
              <Link
                to="/entries/$slug"
                params={{ slug: "matt-pocock-networkchuck" }}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change"
              >
                <Icon name="arrow_forward" className="text-title-md" />
                <span className="font-label text-label-lg">{t("Latest digest")}</span>
              </Link>

              <Link
                to="/fontes"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">{t("Explore sources")}</span>
              </Link>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center gap-gutter-lg">
              <div className="flex items-center gap-gutter-xs">
                <Icon name="podcasts" className="text-title-md text-light-secondary" />
                <span className="font-mono text-label-sm text-light-on-surface tabular-nums">{t("Podcasts · Papers · Books")}</span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <Icon name="terminal" className="text-title-md text-light-primary" />
                <span className="font-mono text-label-sm text-light-on-surface tabular-nums">{t("42 skills and prompts")}</span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <Icon name="groups" className="text-title-md text-light-on-surface-variant" />
                <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Beginner · Advanced · Teams")}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-sm flex flex-col gap-gutter-sm">
              <img
                src="/images/hub-jardim.webp"
                alt={t("Botanical editorial illustration connecting organic leaves to architectural blocks of code")}
                className="w-full aspect-[4/3] object-cover rounded"
              />
              <figcaption className="px-gutter-xs pb-gutter-xs flex flex-wrap items-center justify-between gap-gutter-xs">
                <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Fig. 01 — A garden of living digests")}</span>
                <span className="font-mono text-label-sm text-light-secondary">{t("Seed → Evergreen")}</span>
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
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">{t("Digests & Curation")}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t("Filter by topic or audience to find the best summaries of podcasts, articles and books.")}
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
        <section id="published" aria-label={t("Recently published digests")} className="border-b border-light-outline-variant scroll-mt-16">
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
                  alt={t("Illustration of a structured architectural flow")}
                  className="w-full aspect-square object-cover rounded border border-light-outline-variant"
                />
              </div>
              <div className="lg:col-span-8 flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">
                    <Icon name="eco" className="text-label-lg" />
                    {t("Evergreen")}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">{t("FEATURED ESSAY · 12 MIN")}</span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Advanced Devs & Teams")}</span>
                </div>

                <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                  {t("Minimum Viable Context: the end of giant, fragile prompts")}
                </h3>

                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                  {t("Why passing fewer files — but with type contracts, business invariants and a single canonical example — reduces hallucinations and speeds up PR reviews across entire teams.")}
                </p>

                <div className="pt-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-outline-variant">
                  <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Includes an AGENTS.md template and PR checklist")}</span>
                  <Link
                    to="/entries/$slug"
                    params={{ slug: "matt-pocock-networkchuck" }}
                    className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-light-secondary transition-colors duration-state-change"
                  >
                    <span>{t("Read the full essay")}</span>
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {guides.map((guide) => (
                <a
                  key={t(guide.title)}
                  href="#metodo"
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
                </a>
              ))}
            </div>
          ) : null}

          {!showFeatured && guides.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant py-gutter-lg text-center border border-dashed border-light-outline-variant rounded-md">
              {t("No guide matches this combination of filters. Select \"All\" to see the full catalog.")}
            </p>
          ) : null}
        </div>
      </section>

      {/* Method lab */}
      <section id="metodo" className="bg-light-surface-container-low border-b border-light-outline-variant scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs max-w-prose">
              <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">{t("Method Lab")}</span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                {t("From vague intent to an executable contract")}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {t("See how small tweaks to the structure of a request turn generic output into review-ready code.")}
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded-md border border-light-outline-variant"
              role="tablist"
              aria-label={t("Method principles")}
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
                  {t("FRAGILE APPROACH")}
                </span>
                <span className="font-mono text-label-sm text-light-on-surface-variant">{t("High rework")}</span>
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
                    {t("RECOMMENDED PRACTICE")}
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
