import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Icon, ReadingModeSwitch, Shell, copyText, useFlash, type CmdConfig } from "@/components/shell";
import { getEntry, type Entry } from "@/lib/entries";
import { getPublished } from "@/lib/drafts";

export const Route = createFileRoute("/entries/$slug")({
  loader: async ({ params }): Promise<Entry> => {
    const entry = getEntry(params.slug);
    if (entry) return entry;
    const draft = await getPublished({ data: { slug: params.slug } });
    if (!draft) throw notFound();
    return {
      slug: draft.slug,
      source: draft.meta || draft.format,
      title: draft.title,
      excerpt: draft.lead,
      lead: draft.lead,
      status: "ready",
      kicker: `Síntese de ${draft.format}`,
      stage: draft.stage,
      origin: draft.source,
      body: draft.body,
    };
  },
  head: ({ loaderData }) => ({ meta: loaderData ? [{ title: `${loaderData.title} — howtocodewithai.app` }] : [] }),
  notFoundComponent: NotFoundEntry,
  component: EntryPage,
});

const ENTRY_CMD: CmdConfig = {
  placeholder: "Buscar seções, skills ou entradas...",
  heading: "NESTA ENTRADA",
  links: [
    { label: "O Loop: Grill with Docs → Retro", meta: "6 etapas", accent: true, hash: "loop" },
    { label: "Matriz Faça e Não faça", meta: "Regras", hash: "faca-nao-faca" },
    { label: "Skills: grill-with-docs, to-spec, retro", meta: "Skills", hash: "skills" },
  ],
};

const STAGE_ICON = { Perene: "eco", "Em Cultivo": "spa", Semente: "lightbulb" } as const;

function toc(entry: Entry) {
  return [
    entry.body && { id: "pontos", label: "Pontos principais" },
    entry.steps && { id: "loop", label: `O Loop (${entry.steps.length} etapas)` },
    entry.dos && { id: "faca-nao-faca", label: "Faça e Não faça" },
    entry.findings && { id: "achados", label: "Achados principais" },
    entry.skills && { id: "skills", label: "Skills do repositório" },
    entry.books && { id: "livros", label: "Livros recomendados" },
  ].filter((item): item is { id: string; label: string } => Boolean(item));
}

function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">{kicker}</span>
      <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">{title}</h2>
    </div>
  );
}

function EntryPage() {
  const entry = Route.useLoaderData();
  const sections = toc(entry);
  const [activeToc, setActiveToc] = useState(sections[0]?.id);
  const [copied, flashCopied] = useFlash(1800);

  return (
    <Shell active="sinteses" cmd={entry.steps ? ENTRY_CMD : undefined} footerBordered>
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24 flex flex-col gap-gutter-lg">
          <Link
            to="/"
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
          >
            <Icon name="arrow_back" className="text-title-md" />
            <span>Todas as sínteses</span>
          </Link>

          {sections.length > 0 ? (
            <nav
              aria-label="Índice da síntese"
              className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
            >
              <span className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">Nesta síntese</span>
              <ul className="flex flex-col gap-gutter-xs">
                {sections.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={() => setActiveToc(item.id)}
                      className={
                        item.id === activeToc
                          ? "block px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg transition-colors duration-state-change"
                          : "block px-gutter-sm py-gutter-xs rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change"
                      }
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-xs">
              <span className="font-mono text-label-sm text-light-on-surface-variant">ESTÁGIO</span>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">
                <Icon name={STAGE_ICON[entry.stage ?? "Semente"]} className="text-label-lg" />
                {entry.stage ?? "Semente"}
              </span>
            </div>
            <div className="pt-gutter-xs border-t border-light-outline-variant flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm text-light-on-surface-variant">FONTE ORIGINAL</span>
              <span className="font-mono text-label-sm text-light-on-surface break-all">{entry.origin ?? entry.source}</span>
            </div>
            {entry.facts?.map((fact) => (
              <div
                key={fact.label}
                className="pt-gutter-xs border-t border-light-outline-variant flex items-center justify-between gap-gutter-xs"
              >
                <span className="font-mono text-label-sm text-light-on-surface-variant">{fact.label}</span>
                <span className="font-mono text-label-sm text-light-on-surface tabular-nums">{fact.value}</span>
              </div>
            ))}
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <ReadingModeSwitch />
          </div>
        </aside>

        <article className="lg:col-span-9 flex flex-col gap-gutter-xl">
          <header className="flex flex-col gap-gutter-md pb-gutter-xl border-b border-light-outline-variant">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">
                {entry.kicker ?? (entry.status === "soon" ? "Em breve" : "Síntese")}
              </span>
              <span className="text-light-outline-variant" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-label-sm text-light-on-surface-variant">{entry.source}</span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">{entry.title}</h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">{entry.lead ?? entry.excerpt}</p>

            {entry.quote ? (
              <blockquote className="my-gutter-sm py-gutter-lg border-y border-light-outline-variant">
                <p className="font-headline italic text-headline-md text-light-on-surface text-pretty max-w-prose">“{entry.quote}”</p>
              </blockquote>
            ) : null}
          </header>

          {entry.steps ? (
            <section id="loop" className="flex flex-col gap-gutter-lg pb-gutter-xl border-b border-light-outline-variant">
              <SectionHeading kicker="Fluxo de Trabalho" title="O Loop" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
                {entry.steps.map((step, index) => (
                  <div
                    key={step.title}
                    className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md card-lift p-gutter-lg flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-label-sm text-light-secondary">ETAPA {index + 1}</span>
                      <Icon name={step.icon} className="text-title-md text-light-on-surface-variant" />
                    </div>
                    <h3 className="font-headline text-headline-md text-light-on-surface">{step.title}</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{step.body}</p>
                  </div>
                ))}
              </div>

              {entry.rules ? (
                <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                  <div className="flex items-start gap-gutter-sm">
                    <Icon name="route" className="text-title-lg text-light-primary shrink-0" />
                    <p className="font-body text-body-md text-light-on-surface text-pretty">
                      {entry.rules.map((rule) => (
                        <span key={rule.label}>
                          <strong>{rule.label}</strong> {rule.text}{" "}
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}

          {entry.dos && entry.donts ? (
            <section id="faca-nao-faca" className="flex flex-col gap-gutter-lg pb-gutter-xl border-b border-light-outline-variant">
              <SectionHeading kicker="Disciplina de Engenharia" title="Faça e Não faça" />
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant">
                <div className="p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex items-center gap-gutter-xs pb-gutter-sm border-b border-light-outline-variant">
                    <Icon name="check_circle" className="text-title-md text-light-primary" />
                    <h3 className="font-title text-title-lg text-light-primary">Faça</h3>
                  </div>
                  <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface">
                    {entry.dos.map((item) => (
                      <li key={item} className="flex items-start gap-gutter-sm">
                        <Icon name="check" className="text-label-lg text-light-primary mt-1 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-gutter-lg flex flex-col gap-gutter-md bg-light-surface-container-low">
                  <div className="flex items-center gap-gutter-xs pb-gutter-sm border-b border-light-outline-variant">
                    <Icon name="cancel" className="text-title-md text-light-error" />
                    <h3 className="font-title text-title-lg text-light-error">Não faça</h3>
                  </div>
                  <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
                    {entry.donts.map((item) => (
                      <li key={item} className="flex items-start gap-gutter-sm">
                        <Icon name="close" className="text-label-lg text-light-error mt-1 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          ) : null}

          {entry.body ? (
            <section id="pontos" className="flex flex-col gap-gutter-lg pb-gutter-xl border-b border-light-outline-variant">
              <SectionHeading kicker="Síntese" title="Pontos principais" />
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md md:p-gutter-lg">
                <p className="font-body text-body-md text-light-on-surface whitespace-pre-line text-pretty">{entry.body}</p>
              </div>
            </section>
          ) : null}

          {entry.findings ? (
            <section id="achados" className="flex flex-col gap-gutter-lg pb-gutter-xl border-b border-light-outline-variant">
              <SectionHeading kicker="Notas de Campo" title="Achados" />
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
                {entry.findings.map((item) => (
                  <div key={item.label} className="p-gutter-md md:p-gutter-lg flex items-start gap-gutter-md">
                    <span className="font-mono text-label-sm text-light-secondary mt-1 shrink-0 tabular-nums">{item.label}</span>
                    <p className="font-body text-body-md text-light-on-surface text-pretty">{item.text}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {entry.skills || entry.books ? (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-start">
              {entry.skills ? (
                <div
                  id="skills"
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-headline text-headline-md text-light-on-surface">Skills</h2>
                    <span className="font-mono text-label-sm text-light-secondary" aria-live="polite">
                      {copied ? `Copiado: /${copied}` : "Clique para copiar"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-gutter-sm">
                    {entry.skills.map((skill) => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => {
                          copyText(`/${skill}`);
                          flashCopied(skill);
                        }}
                        className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:border-light-primary transition-colors duration-state-change"
                      >
                        <span className="font-mono text-label-sm">{skill}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {entry.books ? (
                <div
                  id="livros"
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <h2 className="font-headline text-headline-md text-light-on-surface">Livros</h2>
                  <ul className="divide-y divide-light-outline-variant">
                    {entry.books.map((book) => (
                      <li key={book.title} className="py-gutter-sm first:pt-0 last:pb-0 flex flex-col gap-gutter-xs">
                        <span className="font-title text-title-md text-light-on-surface">{book.title}</span>
                        <span className="font-mono text-label-sm text-light-on-surface-variant">{book.author}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          ) : null}
        </article>
      </div>
    </Shell>
  );
}

function NotFoundEntry() {
  return (
    <Shell active="sinteses">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-section flex flex-col items-start gap-gutter-md">
        <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">404</span>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface">Síntese não encontrada</h1>
        <Link
          to="/"
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-light-secondary transition-colors duration-state-change"
        >
          <Icon name="arrow_back" className="text-title-md" />
          <span>Voltar ao hub</span>
        </Link>
      </div>
    </Shell>
  );
}
