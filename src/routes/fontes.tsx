import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { CatalogHero, FilterChips } from "@/components/catalog";
import { Icon, Shell, type CmdConfig } from "@/components/shell";
import { listPublished } from "@/lib/drafts";
import { useLang } from "@/lib/i18n";
import type { Entry } from "@/lib/taxonomy";
import { PAGES, seoHead } from "@/lib/seo";

export const Route = createFileRoute("/fontes")({
  loader: () => listPublished(),
  head: () => seoHead(PAGES.fontes),
  component: Fontes,
});

type Format = "todos" | "podcast" | "artigo" | "livro";

function formatOptions(count: number): { key: Format; label: ReactNode }[] {
  return [
    { key: "todos", label: <AllFormatsLabel count={count} /> },
    { key: "podcast", label: "Podcasts & Talks" },
    { key: "artigo", label: "Articles & Research" },
    { key: "livro", label: "Books & Prompts" },
  ];
}

function AllFormatsLabel({ count }: { count: number }) {
  const { t } = useLang();
  return (
    <>
      {t("All formats")} ({count})
    </>
  );
}

const MATT_ENTRY = { to: "/entries/$slug", params: { slug: "matt-pocock-networkchuck" } } as const;
const OMARCHY_ENTRY = { to: "/entries/$slug", params: { slug: "agentic-dev-setup-omarchy" } } as const;
const LAUREN_ENTRY = { to: "/entries/$slug", params: { slug: "lauren-tan-slop-free-agents" } } as const;
const ANTHROPIC_ENTRY = { to: "/entries/$slug", params: { slug: "anthropic-effective-agents-context" } } as const;
const CONTEXT_ROT_ENTRY = { to: "/entries/$slug", params: { slug: "context-rot-lost-in-the-middle" } } as const;
const MITCHELL_ENTRY = { to: "/entries/$slug", params: { slug: "mitchell-hashimoto-ai-adoption" } } as const;

const SOURCES: {
  format: Format;
  icon: string;
  kind: string;
  title: string;
  body: string;
  status: string;
  cta: string;
  link: { to: NonNullable<LinkProps["to"]>; params?: Record<string, string> };
}[] = [
  {
    format: "podcast",
    icon: "podcasts",
    kind: "PODCAST · 1H 42M",
    title: "Matt Pocock × NetworkChuck",
    body: "A deep dive into the 6-step coding workflow, why staying under 150k tokens matters, and why humans still own long-term code quality.",
    status: "Published",
    cta: "Read summary",
    link: MATT_ENTRY,
  },
  {
    format: "podcast",
    icon: "mic",
    kind: "KEYNOTE · X · PSTACK",
    title: "Lauren Tan (@poteto) — All Code Is Slop",
    body: "How pushing rules from prose into architecture, linters, CI, and runtime verification lets high-output teams ship with ~0.5% reverts.",
    status: "Published",
    cta: "Read summary",
    link: LAUREN_ENTRY,
  },
  {
    format: "artigo",
    icon: "terminal",
    kind: "FIELD REPORT · OMARCHY",
    title: "Agentic Setup on Omarchy Linux",
    body: "How we organized five repositories with Herdr worktrees, guardrails, just verify, and a four-role AI team — plus what broke in real testing.",
    status: "Published",
    cta: "Read field report",
    link: OMARCHY_ENTRY,
  },
  {
    format: "artigo",
    icon: "article",
    kind: "ARTICLES · ANTHROPIC",
    title: "Building Effective Agents & Context Engineering",
    body: "When simple composable workflows beat autonomous agents, how to design clear tools (ACI), and how compaction, notes, and subagents guard attention.",
    status: "Published",
    cta: "Read guide",
    link: ANTHROPIC_ENTRY,
  },
  {
    format: "artigo",
    icon: "science",
    kind: "RESEARCH · STANFORD & CHROMA",
    title: "Lost in the Middle & Context Rot",
    body: "Why AI models pay most attention to prompt boundaries and why Chroma's 18-model study proves accuracy decays as context length and distractors grow.",
    status: "Published",
    cta: "Read research",
    link: CONTEXT_ROT_ENTRY,
  },
  {
    format: "artigo",
    icon: "description",
    kind: "ESSAY · MITCHELL HASHIMOTO",
    title: "My AI Adoption Journey",
    body: "Six practical steps from skeptic to daily terminal agents — reproducing your own work, end-of-day runs, and engineering the harness.",
    status: "Published",
    cta: "Read summary",
    link: MITCHELL_ENTRY,
  },
  {
    format: "livro",
    icon: "menu_book",
    kind: "BOOK · OUSTERHOUT",
    title: "A Philosophy of Software Design",
    body: "How to design clean, self-contained modules so both humans and AI can change code without breaking unrelated features.",
    status: "Reading list",
    cta: "View books",
    link: { to: "/jardim" },
  },
  {
    format: "livro",
    icon: "terminal",
    kind: "PROMPTS · REPOSITORY",
    title: "Matt Pocock's Skills Pack",
    body: "Ready-to-copy prompts for planning, writing short specs, reviewing risky changes, and preventing recurring bugs.",
    status: "6 prompts",
    cta: "Copy prompts",
    link: { to: "/skills" },
  },
];

const FONTES_CMD: CmdConfig = {
  placeholder: "Search sources, podcasts, or summaries...",
  heading: "QUICK LINKS",
  links: [
    { label: "Home", meta: "Start", to: "/" },
    { label: "Lauren Tan (@poteto) — All Code Is Slop", meta: "Talk & X", accent: true, ...LAUREN_ENTRY },
    { label: "Summary: Matt Pocock × NetworkChuck", meta: "Podcast", ...MATT_ENTRY },
    { label: "Building Effective Agents & Context Engineering", meta: "Anthropic", ...ANTHROPIC_ENTRY },
    { label: "Prompts & Skills", meta: "6 prompts", to: "/skills" },
  ],
};

function extraSources(catalog: Entry[]): (typeof SOURCES)[number][] {
  const known = new Set(SOURCES.map((source) => source.link.params?.slug).filter((slug): slug is string => Boolean(slug)));
  return catalog
    .filter((entry) => !known.has(entry.slug))
    .map((entry) => {
      const kicker = (entry.kicker ?? "").toLowerCase();
      const isTalk = kicker.includes("podcast") || kicker.includes("talk");
      return {
        format: (isTalk ? "podcast" : "artigo") as Format,
        icon: isTalk ? "podcasts" : "article",
        kind: (entry.kicker || entry.source).toUpperCase(),
        title: entry.title,
        body: entry.excerpt,
        status: "Published",
        cta: "Read summary",
        link: { to: "/entries/$slug" as const, params: { slug: entry.slug } },
      };
    });
}

function Fontes() {
  const catalog = Route.useLoaderData();
  const [format, setFormat] = useState<Format>("todos");
  const { t } = useLang();
  const sources = [...SOURCES, ...extraSources(catalog)];

  return (
    <Shell active="fontes" cmd={FONTES_CMD} tagline="Two practical summaries a week on coding with AI — without the hype.">
      <CatalogHero
        kicker="Curated Sources"
        extra="2 summaries a week"
        title="Where our summaries come from."
        lead="We follow podcasts, interviews, articles, research papers, books, and open prompt libraries — turning hours of dense material into short, practical reads twice a week."
      >
        <FilterChips label="Filter sources by format" value={format} onChange={setFormat} options={formatOptions(sources.length)} />
      </CatalogHero>

      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {sources.filter((source) => format === "todos" || source.format === format).map((source) => (
              <Link
                key={t(source.title)}
                to={source.link.to}
                params={source.link.params}
                className="group h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:bg-light-surface-container-low card-lift"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <span className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-secondary">
                      <Icon name={source.icon} className="text-label-lg" />
                      {t(source.kind)}
                    </span>
                    <Icon name="north_east" className="nudge text-title-md text-light-on-surface-variant group-hover:text-light-primary" />
                  </header>
                  <h2 className="font-headline text-headline-md text-light-on-surface">{t(source.title)}</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{t(source.body)}</p>
                </div>
                <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                  <span className="font-mono text-label-sm text-light-on-surface-variant">{t(source.status)}</span>
                  <span className="font-mono text-label-sm text-light-primary">{t(source.cta)}</span>
                </footer>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
