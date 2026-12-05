import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CatalogHero, FilterChips } from "@/components/catalog";
import { Shell, copyText, useFlash, type CmdConfig } from "@/components/shell";

export const Route = createFileRoute("/skills")({
  head: () => ({ meta: [{ title: "Skills — howtocodewithai.app" }] }),
  component: Skills,
});

type Cat = "todas" | "planejamento" | "execucao" | "revisao";

const CATS: { key: Cat; label: string }[] = [
  { key: "todas", label: "Todas (6)" },
  { key: "planejamento", label: "Planejamento" },
  { key: "execucao", label: "Execução" },
  { key: "revisao", label: "Revisão & Retro" },
];

const CAT_LABEL: Record<Cat, string> = {
  todas: "",
  planejamento: "Planejamento",
  execucao: "Execução",
  revisao: "Revisão & Retro",
};

const SKILLS: { cmd: string; cat: Cat; title: string; body: string; prompt: string; step: string }[] = [
  {
    cmd: "/grill-with-docs",
    cat: "planejamento",
    title: "Alinhamento com Docs e ADRs",
    body: "Obriga o agente a ler o glossário e as decisões de arquitetura antes de sugerir qualquer código.",
    prompt: "Leia docs/glossary.md e docs/adr/*.md. Faça perguntas sobre ambiguidades antes de propor plano ou código.",
    step: "Etapa 1 do Loop",
  },
  {
    cmd: "/to-spec",
    cat: "planejamento",
    title: "Conversa para Especificação",
    body: "Consolida decisões em um contrato Markdown com critérios de aceite e escopo negativo explícito.",
    prompt: "Transforme nossa discussão em spec.md com: Objetivo, Critérios de Aceitação, Fora de Escopo e Riscos.",
    step: "Etapa 2 do Loop",
  },
  {
    cmd: "/implement-spec",
    cat: "execucao",
    title: "Implementação na Smart Zone",
    body: "Executa um ticket isolado em worktree dedicado, mantendo o contexto abaixo de 150k tokens.",
    prompt: "Implemente apenas o Ticket #2 da spec.md. Não altere módulos fora do escopo e valide com os testes da interface.",
    step: "Etapas 3 e 4",
  },
  {
    cmd: "/code-review",
    cat: "revisao",
    title: "Review por Merge Danger",
    body: "Classifica alterações por reversibilidade (porta de mão única vs mão dupla) e raio de impacto.",
    prompt: "Revise este diff focando em: 1) decisões irreversíveis (DB/API pública), 2) raio de impacto e 3) desvios da spec.md.",
    step: "Etapa 5 do Loop",
  },
  {
    cmd: "/retro",
    cat: "revisao",
    title: "Erro Recorrente para Regra",
    body: "Converte falhas repetidas em regras de lint, tipos estritos ou testes permanentes no repositório.",
    prompt: "Com base nos comentários deste PR, proponha uma regra de ESLint, tipo TypeScript ou teste que impeça o erro de voltar.",
    step: "Etapa 6 do Loop",
  },
  {
    cmd: "/improve-codebase-architecture",
    cat: "execucao",
    title: "Módulos Profundos",
    body: "Identifica módulos rasos e entrelaçados para consolidá-los atrás de uma interface estreita e testável.",
    prompt: "Mapeie onde há acoplamento excessivo nesta pasta e sugira como unir em um módulo profundo com interface mínima.",
    step: "Saúde de Longo Prazo",
  },
];

const SKILLS_CMD: CmdConfig = {
  placeholder: "Buscar skills ou entradas...",
  heading: "NAVEGAÇÃO RÁPIDA",
  links: [
    { label: "Hub Inicial", meta: "Início", to: "/" },
    { label: "Como codar de verdade com IA", meta: "Perene", accent: true, to: "/entries/$slug", params: { slug: "matt-pocock-networkchuck" } },
    { label: "Jardim Digital", meta: "Notas", to: "/jardim" },
  ],
};

function Skills() {
  const [cat, setCat] = useState<Cat>("todas");
  const [copied, flashCopied] = useFlash();

  return (
    <Shell active="skills" cmd={SKILLS_CMD} footerBordered>
      <CatalogHero
        kicker="Skills & Prompts do Repositório"
        title="Comandos reutilizáveis para cada etapa do ciclo."
        lead="Copie os prompts estruturados das seis skills centrais usadas no método Matt Pocock × NetworkChuck para manter o código legível no longo prazo."
      >
        <FilterChips label="Filtrar skills por fase" value={cat} onChange={setCat} options={CATS} />
      </CatalogHero>

      <section className="bg-light-surface-container-low">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            {SKILLS.filter((skill) => cat === "todas" || skill.cat === cat).map((skill) => (
              <article
                key={skill.cmd}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md card-lift p-gutter-lg flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-label-sm text-light-secondary break-all">{skill.cmd}</span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant shrink-0">{CAT_LABEL[skill.cat]}</span>
                  </header>
                  <h2 className="font-headline text-headline-md text-light-on-surface">{skill.title}</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{skill.body}</p>
                  <pre className="font-mono text-mono-md text-light-on-surface bg-light-surface-container-low p-gutter-md rounded border border-light-outline-variant whitespace-pre-wrap">
                    {skill.prompt}
                  </pre>
                </div>
                <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-label-sm text-light-on-surface-variant">{skill.step}</span>
                  <button
                    type="button"
                    onClick={() => {
                      copyText(skill.prompt);
                      flashCopied(skill.cmd);
                    }}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change"
                  >
                    <span className="font-label text-label-lg">{copied === skill.cmd ? "Copiado!" : "Copiar prompt"}</span>
                  </button>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
