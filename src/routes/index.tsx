import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Icon, Shell, copyText, useFlash, type CmdConfig } from "@/components/shell";
import { listPublished } from "@/lib/drafts";

export const Route = createFileRoute("/")({ loader: () => listPublished(), component: Home });

const STAGE_ICON = { Perene: "eco", "Em Cultivo": "spa", Semente: "lightbulb" } as const;

const HUB_CMD: CmdConfig = {
  placeholder: "Buscar guias, prompts ou estágios do jardim...",
  heading: "ACESSO RÁPIDO",
  links: [
    { label: "Contexto Mínimo Viável (AGENTS.md)", meta: "Perene", accent: true, hash: "jardim" },
    { label: "Laboratório: Diffs atômicos e contratos", meta: "Método", hash: "metodo" },
    { label: "Prompt de Auditoria antes do Merge", meta: "Prompt", hash: "prompts" },
  ],
};

const AUDIENCES = [
  { key: "todos", label: "Todos" },
  { key: "iniciante", label: "Iniciantes" },
  { key: "avancado", label: "Devs Avançados" },
  { key: "times", label: "Times" },
];

const TOPICS = [
  { key: "todos", label: "Todos os temas" },
  { key: "contexto", label: "Arquitetura & Contexto" },
  { key: "revisao", label: "Revisão & Testes" },
  { key: "agentes", label: "Agentes & MCP" },
];

const FEATURED = { topic: "contexto", audience: ["avancado", "times"] };

const GUIDES = [
  {
    topic: "contexto",
    audience: ["iniciante"],
    icon: "eco",
    stage: "Perene · 6 min",
    title: "Seu primeiro fluxo sem copiar código às cegas",
    body: "Como pedir explicações linha a linha, validar dependências e manter o controle do repositório desde o dia um.",
    who: "Iniciantes",
    theme: "Fundamentos",
  },
  {
    topic: "revisao",
    audience: ["avancado", "times"],
    icon: "spa",
    stage: "Em Cultivo · 8 min",
    title: "Testes guiados por invariantes antes da implementação",
    body: "Escreva as asserções críticas primeiro e deixe o modelo preencher a lógica dentro de limites verificáveis.",
    who: "Avançado & Times",
    theme: "Revisão & Testes",
  },
  {
    topic: "agentes",
    audience: ["avancado", "times"],
    icon: "lightbulb",
    stage: "Semente · 5 min",
    title: "Conectando servidores MCP sem vazar segredos",
    body: "Padrões de isolamento, permissões mínimas e auditoria de chamadas para times que usam agentes locais.",
    who: "Times",
    theme: "Agentes & MCP",
  },
];

const METHOD = [
  {
    key: "contexto",
    label: "Contexto antes do código",
    fragile: '"Cria um sistema de autenticação completo em Next.js com login, cadastro, esqueci a senha e dashboard bonito."',
    fragileReason:
      "Mistura arquitetura, UI e segurança em um único turno; gera arquivos desconexos e suposições incompatíveis com o seu banco atual.",
    good: '"Contexto: Next.js 15 App Router + Drizzle (@/db/schema.ts).\nObjetivo: Implementar apenas a server action de login por e-mail/senha.\nRestrições:\n1. Não alterar o schema existente.\n2. Retornar { ok: boolean, errorCode?: string }.\n3. Incluir 2 testes unitários para senha inválida e usuário inexistente."',
    goodReason: "Delimita arquivos, contrato de retorno e critérios de aceite — permitindo revisão rápida e integração segura.",
  },
  {
    key: "diffs",
    label: "Diffs atômicos",
    fragile: '"Refatora o componente inteiro de checkout para ficar mais limpo e rápido."',
    fragileReason: "Reescreve linhas que já funcionavam em produção, apaga edge cases silenciosamente e dificulta o code review.",
    good: '"Arquivo: src/components/CheckoutSummary.tsx.\nTarefa: Extrair apenas o cálculo de frete para src/lib/shipping.ts.\nRegra: Manter a assinatura das props intacta e exibir apenas o diff mínimo necessário."',
    goodReason: "Mudanças atômicas preservam o histórico do git e permitem validar cada passo isoladamente.",
  },
  {
    key: "revisao",
    label: "Revisão adversarial",
    fragile: '"Esse código está bom? Pode melhorar alguma coisa?"',
    fragileReason: "Gera elogios genéricos e sugestões cosméticas de estilo sem testar falhas reais.",
    good: '"Atue como revisor sênior cético analisando o diff abaixo.\nListe apenas:\n1. Condições de corrida ou falhas de estado.\n2. Inputs não validados.\n3. Regressões potenciais em mobile."',
    goodReason: "Direciona a atenção do modelo para riscos concretos de produção em vez de formatação.",
  },
];

const pillIdle =
  "bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:border-light-primary hover:text-light-on-surface";

function Home() {
  const published = Route.useLoaderData();
  const [audience, setAudience] = useState("todos");
  const [topic, setTopic] = useState("todos");
  const [methodKey, setMethodKey] = useState(METHOD[0].key);
  const [copied, flashCopied] = useFlash();
  const method = METHOD.find((item) => item.key === methodKey) ?? METHOD[0];

  const matches = (card: { topic: string; audience: string[] }) =>
    (topic === "todos" || card.topic === topic) && (audience === "todos" || card.audience.includes(audience));
  const showFeatured = matches(FEATURED);
  const guides = GUIDES.filter(matches);

  return (
    <Shell active="sinteses" cmd={HUB_CMD}>
      {/* Hero */}
      <section className="border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">Curadoria de Engenharia com IA</span>
              <span className="text-light-outline-variant" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-label-sm text-light-on-surface-variant">2× por semana · Dez 2026</span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              O melhor sobre codar com IA, destilado em sínteses práticas.
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              Podcasts, entrevistas, artigos, papers, livros, skills e prompts de quem constrói software com IA — resumidos duas vezes por
              semana para iniciantes, devs avançados e times.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md">
              <Link
                to="/entries/$slug"
                params={{ slug: "matt-pocock-networkchuck" }}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change"
              >
                <Icon name="arrow_forward" className="text-title-md" />
                <span className="font-label text-label-lg">Última síntese</span>
              </Link>

              <Link
                to="/fontes"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">Explorar fontes</span>
              </Link>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center gap-gutter-lg">
              <div className="flex items-center gap-gutter-xs">
                <Icon name="podcasts" className="text-title-md text-light-secondary" />
                <span className="font-mono text-label-sm text-light-on-surface tabular-nums">Podcasts · Papers · Livros</span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <Icon name="terminal" className="text-title-md text-light-primary" />
                <span className="font-mono text-label-sm text-light-on-surface tabular-nums">42 skills e prompts</span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <Icon name="groups" className="text-title-md text-light-on-surface-variant" />
                <span className="font-mono text-label-sm text-light-on-surface-variant">Iniciante · Avançado · Times</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-sm flex flex-col gap-gutter-sm">
              <img
                src="/images/hub-jardim.webp"
                alt="Ilustração editorial botânica conectando folhas orgânicas a blocos arquitetônicos de código"
                className="w-full aspect-[4/3] object-cover rounded"
              />
              <figcaption className="px-gutter-xs pb-gutter-xs flex flex-wrap items-center justify-between gap-gutter-xs">
                <span className="font-mono text-label-sm text-light-on-surface-variant">Fig. 01 — Jardim de sínteses vivas</span>
                <span className="font-mono text-label-sm text-light-secondary">Semente → Perene</span>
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
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">Sínteses &amp; Curadoria</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Filtre por tema ou público para encontrar os melhores resumos de podcasts, artigos e livros.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Filtrar por público">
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
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant"
            role="group"
            aria-label="Filtrar por tópico"
          >
            <span className="font-mono text-label-sm text-light-on-surface-variant mr-gutter-xs">TÓPICOS:</span>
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
                <span className="font-label text-label-lg">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {published.length > 0 ? (
        <section id="publicadas" aria-label="Sínteses publicadas recentemente" className="border-b border-light-outline-variant scroll-mt-16">
          <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg pt-gutter-xl flex flex-col gap-gutter-md">
            <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">Recém-publicadas</span>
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
                        {item.stage}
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
                  alt="Ilustração de fluxo arquitetônico estruturado"
                  className="w-full aspect-square object-cover rounded border border-light-outline-variant"
                />
              </div>
              <div className="lg:col-span-8 flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">
                    <Icon name="eco" className="text-label-lg" />
                    Perene
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">ENSAIO PRINCIPAL · 12 MIN</span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">Devs Avançados &amp; Times</span>
                </div>

                <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                  Contexto Mínimo Viável: o fim dos prompts gigantes e frágeis
                </h3>

                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                  Por que passar menos arquivos — mas com contratos de tipo, invariantes de negócio e um único exemplo canônico — reduz
                  alucinações e acelera revisões de PR em times inteiros.
                </p>

                <div className="pt-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-outline-variant">
                  <span className="font-mono text-label-sm text-light-on-surface-variant">Inclui template de AGENTS.md e checklist de PR</span>
                  <Link
                    to="/entries/$slug"
                    params={{ slug: "matt-pocock-networkchuck" }}
                    className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-light-secondary transition-colors duration-state-change"
                  >
                    <span>Ler ensaio completo</span>
                    <Icon name="north_east" className="nudge text-title-md" />
                  </Link>
                </div>
              </div>
            </article>
          ) : null}

          {guides.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {guides.map((guide) => (
                <a
                  key={guide.title}
                  href="#metodo"
                  className="group h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:bg-light-surface-container-low card-lift"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <header className="flex items-center justify-between gap-gutter-sm">
                      <span className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-secondary">
                        <Icon name={guide.icon} className="text-label-lg" />
                        {guide.stage}
                      </span>
                      <Icon name="north_east" className="nudge text-title-md text-light-on-surface-variant group-hover:text-light-primary" />
                    </header>
                    <h3 className="font-headline text-headline-md text-light-on-surface text-balance">{guide.title}</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{guide.body}</p>
                  </div>
                  <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                    <span className="font-mono text-label-sm text-light-on-surface-variant">{guide.who}</span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">{guide.theme}</span>
                  </footer>
                </a>
              ))}
            </div>
          ) : null}

          {!showFeatured && guides.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant py-gutter-lg text-center border border-dashed border-light-outline-variant rounded-md">
              Nenhum guia corresponde a essa combinação de filtros. Selecione &quot;Todos&quot; para ver o catálogo completo.
            </p>
          ) : null}
        </div>
      </section>

      {/* Method lab */}
      <section id="metodo" className="bg-light-surface-container-low border-b border-light-outline-variant scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs max-w-prose">
              <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">Laboratório do Método</span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                Da intenção vaga ao contrato executável
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Compare como pequenos ajustes na estrutura do pedido transformam saídas genéricas em código pronto para revisão.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded-md border border-light-outline-variant"
              role="tablist"
              aria-label="Princípios do método"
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
                  {item.label}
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
                  ABORDAGEM FRÁGIL
                </span>
                <span className="font-mono text-label-sm text-light-on-surface-variant">Alto retrabalho</span>
              </div>
              <pre className="font-mono text-mono-md text-light-on-surface-variant whitespace-pre-wrap leading-relaxed">{method.fragile}</pre>
              <p className="font-body text-body-md text-light-on-surface-variant pt-gutter-sm border-t border-light-outline-variant text-balance">
                {method.fragileReason}
              </p>
            </div>

            <div className="p-gutter-lg flex flex-col justify-between gap-gutter-md bg-light-surface-container-lowest">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-primary">
                    <Icon name="check_circle" className="text-label-lg" />
                    PRÁTICA RECOMENDADA
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      copyText(method.good);
                      flashCopied("Copiado!");
                    }}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change shrink-0"
                  >
                    <Icon name="content_copy" className="text-label-lg" />
                    <span className="font-label text-label-lg">{copied ?? "Copiar prompt"}</span>
                  </button>
                </div>
                <pre className="font-mono text-mono-md text-light-on-surface whitespace-pre-wrap leading-relaxed bg-light-surface-container-low p-gutter-md rounded border border-light-outline-variant">
                  {method.good}
                </pre>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant pt-gutter-sm border-t border-light-outline-variant">
                {method.goodReason}
              </p>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
}
