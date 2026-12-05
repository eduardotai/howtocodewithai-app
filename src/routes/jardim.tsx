import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { CatalogHero, FilterChips } from "@/components/catalog";
import { Icon, Shell, type CmdConfig } from "@/components/shell";

export const Route = createFileRoute("/jardim")({
  head: () => ({ meta: [{ title: "Jardim Digital — howtocodewithai.app" }] }),
  component: Jardim,
});

type Stage = "todos" | "perene" | "cultivo" | "semente";

const STAGES: { key: Stage; label: ReactNode }[] = [
  { key: "todos", label: <span>Todas as notas (6)</span> },
  { key: "perene", label: <StageLabel icon="eco" text="Perene" /> },
  { key: "cultivo", label: <StageLabel icon="spa" text="Em Cultivo" /> },
  { key: "semente", label: <StageLabel icon="lightbulb" text="Semente" /> },
];

const STAGE_META = {
  perene: { icon: "eco", label: "Perene" },
  cultivo: { icon: "spa", label: "Em Cultivo" },
  semente: { icon: "lightbulb", label: "Semente" },
} as const;

const ENTRY = { to: "/entries/$slug", params: { slug: "matt-pocock-networkchuck" } } as const;

const NOTES: { stage: Exclude<Stage, "todos">; topic: string; title: string; link: { to: NonNullable<LinkProps["to"]>; params?: Record<string, string> } }[] = [
  { stage: "perene", topic: "Matt Pocock × NetworkChuck", title: "Como codar de verdade com IA", link: ENTRY },
  { stage: "perene", topic: "Arquitetura & Contexto", title: "Módulos profundos com interface estreita", link: ENTRY },
  { stage: "cultivo", topic: "O Método", title: "Por que 150 mil tokens definem a smart zone", link: { to: "/fontes" } },
  { stage: "cultivo", topic: "Revisão & Testes", title: "Review por merge danger: portas de mão única vs mão dupla", link: ENTRY },
  { stage: "semente", topic: "Agentes & Worktrees", title: "Sub-agentes paralelos sem conflitos de merge", link: { to: "/skills" } },
  { stage: "semente", topic: "Open Source", title: "Issues com evidência reproduzível valem mais que PRs gerados em lote", link: ENTRY },
];

const BOOKS = [
  { title: "A Philosophy of Software Design", author: "John Ousterhout" },
  { title: "Domain-Driven Design", author: "Eric Evans" },
  { title: "Working Effectively with Legacy Code", author: "Michael Feathers" },
];

const JARDIM_CMD: CmdConfig = {
  placeholder: "Buscar notas do jardim...",
  heading: "NAVEGAÇÃO RÁPIDA",
  links: [
    { label: "Hub Inicial", meta: "Início", to: "/" },
    { label: "Como codar de verdade com IA", meta: "Perene", accent: true, ...ENTRY },
    { label: "O Método (6 etapas)", meta: "Fluxo", to: "/fontes" },
  ],
};

function StageLabel({ icon, text }: { icon: string; text: string }) {
  return (
    <>
      <Icon name={icon} className="text-title-md" />
      <span>{text}</span>
    </>
  );
}

function Jardim() {
  const [stage, setStage] = useState<Stage>("todos");

  return (
    <Shell active="jardim" cmd={JARDIM_CMD}>
      <CatalogHero
        kicker="Arquivo Vivo de Notas"
        title="Jardim Digital"
        lead="Ensaios e notas técnicas organizados pelo grau de maturidade — de ideias recém-plantadas a práticas consolidadas em produção."
      >
        <FilterChips label="Filtrar por estágio do jardim" value={stage} onChange={setStage} options={STAGES} />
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
                      {STAGE_META[note.stage].label}
                    </span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">{note.topic}</span>
                  </div>
                  <h2 className="font-headline text-headline-md text-light-on-surface group-hover:text-light-primary transition-colors duration-state-change">
                    {note.title}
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
            <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">Estante Fundamental</span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">Livros que sustentam a camada estratégica</h2>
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
