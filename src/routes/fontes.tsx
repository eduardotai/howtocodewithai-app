import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { useState } from "react";
import { CatalogHero, FilterChips } from "@/components/catalog";
import { Icon, Shell, type CmdConfig } from "@/components/shell";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/fontes")({
  head: () => ({ meta: [{ title: "Sources — howtocodewithai.app" }] }),
  component: Fontes,
});

type Format = "todos" | "podcast" | "artigo" | "livro";

const FORMATS: { key: Format; label: string }[] = [
  { key: "todos", label: "All formats (7)" },
  { key: "podcast", label: "Podcasts & Interviews" },
  { key: "artigo", label: "Articles & Papers" },
  { key: "livro", label: "Books & Skills" },
];

const ENTRY = { to: "/entries/$slug", params: { slug: "matt-pocock-networkchuck" } } as const;
const ARTICLE = { to: "/entries/$slug", params: { slug: "agentic-dev-setup-omarchy" } } as const;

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
    body: "A conversation about the 6-step loop, the 150k-token smart zone and why the strategic layer is human.",
    status: "Digest published",
    cta: "Read wrap-up",
    link: ENTRY,
  },
  {
    format: "artigo",
    icon: "article",
    kind: "ARTICLE · ANTHROPIC",
    title: "Building Effective Agents",
    body: "When to use deterministic workflows instead of autonomous agents and how to keep tools simple.",
    status: "Growing",
    cta: "View notes",
    link: ENTRY,
  },
  {
    format: "artigo",
    icon: "terminal",
    kind: "FIELD REPORT · OMARCHY",
    title: "Agentic Setup on Omarchy Linux",
    body: "How we organized five repositories with Herdr worktrees, guardrails, just verify, and a four-role AI team — plus what broke in real testing.",
    status: "Growing",
    cta: "Read field report",
    link: ARTICLE,
  },
  {
    format: "artigo",
    icon: "science",
    kind: "PAPER · STANFORD",
    title: "Lost in the Middle",
    body: "Why models lose attention in the middle of long windows and how to compact context before each task.",
    status: "Evergreen",
    cta: "View findings",
    link: ENTRY,
  },
  {
    format: "livro",
    icon: "menu_book",
    kind: "BOOK · OUSTERHOUT",
    title: "A Philosophy of Software Design",
    body: "Deep modules with narrow interfaces: the foundation for agents to change code without breaking tests.",
    status: "Core shelf",
    cta: "Open shelf",
    link: { to: "/jardim" },
  },
  {
    format: "livro",
    icon: "terminal",
    kind: "SKILLS · REPOSITORY",
    title: "Matt Pocock's Skills Pack",
    body: "Ready-made grill-with-docs, to-spec, code-review and retro prompts extracted from real workflows.",
    status: "6 skills",
    cta: "Copy prompts",
    link: { to: "/skills" },
  },
  {
    format: "podcast",
    icon: "mic",
    kind: "INTERVIEW · NEXT ISSUE",
    title: "AI in Small Teams",
    body: "How lean teams use parallel worktrees and deterministic CI without losing deploy speed.",
    status: "Seed",
    cta: "Coming soon",
    link: ENTRY,
  },
];

const FONTES_CMD: CmdConfig = {
  placeholder: "Search sources, podcasts or digests...",
  heading: "QUICK NAVIGATION",
  links: [
    { label: "Digest Hub", meta: "Home", to: "/" },
    { label: "Digest: Matt Pocock × NetworkChuck", meta: "Podcast", accent: true, ...ENTRY },
    { label: "Skills Catalog", meta: "6 skills", to: "/skills" },
  ],
};

function Fontes() {
  const [format, setFormat] = useState<Format>("todos");
  const { t } = useLang();

  return (
    <Shell active="fontes" cmd={FONTES_CMD} tagline="Two digests a week on AI-assisted engineering, without the noise.">
      <CatalogHero
        kicker="Curation Radar"
        extra="2 wrap-ups a week"
        title="Where the hub's digests come from."
        lead="We follow podcasts, interviews, technical articles, papers, books and skill repositories to turn hours of dense material into concise digests — twice a week."
      >
        <FilterChips label="Filter sources by format" value={format} onChange={setFormat} options={FORMATS} />
      </CatalogHero>

      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {SOURCES.filter((source) => format === "todos" || source.format === format).map((source) => (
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
