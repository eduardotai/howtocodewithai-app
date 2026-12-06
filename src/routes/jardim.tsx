import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { CatalogHero, FilterChips } from "@/components/catalog";
import { Icon, Shell, type CmdConfig } from "@/components/shell";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/jardim")({
  head: () => ({ meta: [{ title: "Field Notes — howtocodewithai.app" }] }),
  component: Jardim,
});

type Stage = "todos" | "perene" | "cultivo" | "semente";

const STAGES: { key: Stage; label: ReactNode }[] = [
  { key: "todos", label: "All notes (7)" },
  { key: "perene", label: <StageLabel icon="eco" text="Core guide" /> },
  { key: "cultivo", label: <StageLabel icon="spa" text="Growing" /> },
  { key: "semente", label: <StageLabel icon="lightbulb" text="Seed" /> },
];

const STAGE_META = {
  perene: { icon: "eco", label: "Core guide" },
  cultivo: { icon: "spa", label: "Growing" },
  semente: { icon: "lightbulb", label: "Seed" },
} as const;

const ENTRY = { to: "/entries/$slug", params: { slug: "matt-pocock-networkchuck" } } as const;
const ARTICLE = { to: "/entries/$slug", params: { slug: "agentic-dev-setup-omarchy" } } as const;

const NOTES: { stage: Exclude<Stage, "todos">; topic: string; title: string; link: { to: NonNullable<LinkProps["to"]>; params?: Record<string, string> } }[] = [
  { stage: "perene", topic: "Matt Pocock × NetworkChuck", title: "How to really code with AI", link: ENTRY },
  { stage: "perene", topic: "Context & Planning", title: "Simple outside, powerful inside: why clean modules help AI", link: ENTRY },
  { stage: "cultivo", topic: "Workflow", title: "Why shorter chats (under ~150k tokens) get better code", link: { to: "/fontes" } },
  { stage: "cultivo", topic: "Testing & Review", title: "Reviewing by risk: easy-to-undo vs. hard-to-reverse changes", link: ENTRY },
  { stage: "semente", topic: "Agents & Tools", title: "Running AI tasks in parallel without code conflicts", link: { to: "/skills" } },
  { stage: "semente", topic: "Open Source", title: "Open source with AI: why good bug reports beat rushed PRs", link: ENTRY },
  { stage: "cultivo", topic: "Omarchy · Herdr · Multi-Model", title: "Agentic Setup on Omarchy Linux", link: ARTICLE },
];

const BOOKS = [
  { title: "A Philosophy of Software Design", author: "John Ousterhout" },
  { title: "Domain-Driven Design", author: "Eric Evans" },
  { title: "Working Effectively with Legacy Code", author: "Michael Feathers" },
];

const JARDIM_CMD: CmdConfig = {
  placeholder: "Search notes...",
  heading: "QUICK LINKS",
  links: [
    { label: "Home", meta: "Start", to: "/" },
    { label: "How to really code with AI", meta: "Core guide", accent: true, ...ENTRY },
    { label: "The 6-Step Workflow", meta: "Workflow", to: "/fontes" },
  ],
};

function StageLabel({ icon, text }: { icon: string; text: string }) {
  const { t } = useLang();
  return (
    <>
      <Icon name={icon} className="text-title-md" />
      <span>{t(text)}</span>
    </>
  );
}

function Jardim() {
  const [stage, setStage] = useState<Stage>("todos");
  const { t } = useLang();

  return (
    <Shell active="jardim" cmd={JARDIM_CMD}>
      <CatalogHero
        kicker="Digital Garden"
        title="Field Notes"
        lead="Ideas and practical notes organized by how tested they are — from early seeds to core guides proven in real projects."
      >
        <FilterChips label="Filter by maturity stage" value={stage} onChange={setStage} options={STAGES} />
      </CatalogHero>

      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
            {NOTES.filter((note) => stage === "todos" || note.stage === stage).map((note) => (
              <Link
                key={note.title}
                to={note.link.to}
                params={note.link.params}
                className="group p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-secondary">
                      <Icon name={STAGE_META[note.stage].icon} className="text-label-lg" />
                      {t(STAGE_META[note.stage].label)}
                    </span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">{t(note.topic)}</span>
                  </div>
                  <h2 className="font-headline text-headline-md text-light-on-surface group-hover:text-light-primary transition-colors duration-state-change">
                    {t(note.title)}
                  </h2>
                </div>
                <Icon name="north_east" className="nudge text-title-md text-light-on-surface-variant group-hover:text-light-primary shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">{t("Reading List")}</span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">{t("Books that sharpen your engineering judgment")}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {BOOKS.map((book) => (
              <div
                key={book.title}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md card-lift p-gutter-lg flex flex-col justify-between gap-gutter-sm"
              >
                <h3 className="font-headline text-headline-md text-light-on-surface">{book.title}</h3>
                <span className="font-mono text-label-sm text-light-on-surface-variant">{book.author}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
