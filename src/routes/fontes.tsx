import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { useState } from "react";
import { CatalogHero, FilterChips } from "@/components/catalog";
import { Icon, Shell, type CmdConfig } from "@/components/shell";

export const Route = createFileRoute("/fontes")({
  head: () => ({ meta: [{ title: "Fontes — howtocodewithai.app" }] }),
  component: Fontes,
});

type Format = "todos" | "podcast" | "artigo" | "livro";

const FORMATS: { key: Format; label: string }[] = [
  { key: "todos", label: "Todos os formatos (6)" },
  { key: "podcast", label: "Podcasts & Entrevistas" },
  { key: "artigo", label: "Artigos & Papers" },
  { key: "livro", label: "Livros & Skills" },
];

const ENTRY = { to: "/entries/$slug", params: { slug: "matt-pocock-networkchuck" } } as const;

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
    body: "Conversa sobre o loop de 6 etapas, smart zone de 150k tokens e por que a camada estratégica é humana.",
    status: "Síntese publicada",
    cta: "Ler wrap-up",
    link: ENTRY,
  },
  {
    format: "artigo",
    icon: "article",
    kind: "ARTIGO · ANTHROPIC",
    title: "Building Effective Agents",
    body: "Quando usar workflows determinísticos em vez de agentes autônomos e como manter ferramentas simples.",
    status: "Em cultivo",
    cta: "Ver notas",
    link: ENTRY,
  },
  {
    format: "artigo",
    icon: "science",
    kind: "PAPER · STANFORD",
    title: "Lost in the Middle",
    body: "Por que modelos perdem atenção no meio de janelas longas e como compactar contexto antes de cada tarefa.",
    status: "Perene",
    cta: "Ver achados",
    link: ENTRY,
  },
  {
    format: "livro",
    icon: "menu_book",
    kind: "LIVRO · OUSTERHOUT",
    title: "A Philosophy of Software Design",
    body: "Módulos profundos com interfaces estreitas: a base para agentes alterarem código sem quebrar testes.",
    status: "Estante base",
    cta: "Abrir estante",
    link: { to: "/jardim" },
  },
  {
    format: "livro",
    icon: "terminal",
    kind: "SKILLS · REPOSITÓRIO",
    title: "Pacote de Skills do Matt Pocock",
    body: "Prompts prontos de grill-with-docs, to-spec, code-review e retro extraídos de fluxos reais.",
    status: "6 skills",
    cta: "Copiar prompts",
    link: { to: "/skills" },
  },
  {
    format: "podcast",
    icon: "mic",
    kind: "ENTREVISTA · PRÓXIMA EDIÇÃO",
    title: "AI em Times Pequenos",
    body: "Como times enxutos usam worktrees paralelos e CI determinístico sem perder velocidade de deploy.",
    status: "Semente",
    cta: "Em breve",
    link: ENTRY,
  },
];

const FONTES_CMD: CmdConfig = {
  placeholder: "Buscar fontes, podcasts ou sínteses...",
  heading: "NAVEGAÇÃO RÁPIDA",
  links: [
    { label: "Hub de Sínteses", meta: "Início", to: "/" },
    { label: "Síntese: Matt Pocock × NetworkChuck", meta: "Podcast", accent: true, ...ENTRY },
    { label: "Catálogo de Skills", meta: "6 skills", to: "/skills" },
  ],
};

function Fontes() {
  const [format, setFormat] = useState<Format>("todos");

  return (
    <Shell active="fontes" cmd={FONTES_CMD} tagline="Duas sínteses por semana sobre engenharia assistida por IA, sem ruído.">
      <CatalogHero
        kicker="Radar de Curadoria"
        extra="2 wrap-ups por semana"
        title="De onde vêm as sínteses do hub."
        lead="Acompanhamos podcasts, entrevistas, artigos técnicos, papers, livros e repositórios de skills para transformar horas de material denso em sínteses objetivas — duas vezes por semana."
      >
        <FilterChips label="Filtrar fontes por formato" value={format} onChange={setFormat} options={FORMATS} />
      </CatalogHero>

      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {SOURCES.filter((source) => format === "todos" || source.format === format).map((source) => (
              <Link
                key={source.title}
                to={source.link.to}
                params={source.link.params}
                className="group h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <span className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-secondary">
                      <Icon name={source.icon} className="text-label-lg" />
                      {source.kind}
                    </span>
                    <Icon name="north_east" className="text-title-md text-light-on-surface-variant group-hover:text-light-primary" />
                  </header>
                  <h2 className="font-headline text-headline-md text-light-on-surface">{source.title}</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{source.body}</p>
                </div>
                <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                  <span className="font-mono text-label-sm text-light-on-surface-variant">{source.status}</span>
                  <span className="font-mono text-label-sm text-light-primary">{source.cta}</span>
                </footer>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
