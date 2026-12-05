import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Icon, Logo, useFlash } from "@/components/shell";

// shortcut: front-end prototype of the Stitch "Painel editorial" screen; drafts live in component state only.
// Upgrade with a database + sign-in before using it to really publish.
export const Route = createFileRoute("/editorial")({
  head: () => ({ meta: [{ title: "Painel Editorial — howtocodewithai.app" }, { name: "robots", content: "noindex" }] }),
  component: Editorial,
});

type Status = "pendente" | "aprovado" | "recusado";
type Draft = {
  id: string;
  status: Status;
  format: string;
  meta: string;
  source: string;
  stage: string;
  title: string;
  lead: string;
  body: string;
};

const INITIAL: Draft[] = [
  {
    id: "d1",
    status: "pendente",
    format: "Podcast",
    meta: "Podcast · Latent Space · 1h 18m",
    source: "https://latent.space/p/context-engineering",
    stage: "Em Cultivo",
    title: "Context Engineering além do Prompt Engineering",
    lead: "Por que a qualidade da resposta de um agente depende mais da curadoria do contexto injetado do que de truques de redação no prompt.",
    body: "ACHADOS:\n- Compactar histórico antigo antes de atingir 60% da janela evita perda de instruções.\n- Separar memória de longo prazo (ADRs) do estado da tarefa atual.\n\nFAÇA:\n- Injetar apenas contratos de tipo e testes relevantes.\n\nNÃO FAÇA:\n- Colar logs inteiros de erro sem filtrar o stack trace.",
  },
  {
    id: "d2",
    status: "pendente",
    format: "Artigo",
    meta: "Artigo · Anthropic Engineering · 14 min",
    source: "https://anthropic.com/research/building-effective-agents",
    stage: "Perene",
    title: "Workflows determinísticos vs. Agentes autônomos",
    lead: "Quando um fluxo encadeado simples com validação supera um agente aberto em custo, latência e previsibilidade.",
    body: "ACHADOS:\n- Comece com chamadas diretas e adicione autonomia apenas onde há ramificação real.\n- Documente ferramentas de MCP como se fossem APIs públicas para humanos.\n\nSKILLS RELACIONADAS:\n- to-spec\n- code-review",
  },
  {
    id: "d3",
    status: "pendente",
    format: "Paper",
    meta: "Paper · Stanford / Berkeley · 22 pág",
    source: "https://arxiv.org/abs/2307.03172",
    stage: "Semente",
    title: "Lost in the Middle: degradação em janelas longas",
    lead: "Modelos recuperam melhor informações no início e no fim do contexto, ignorando regras enterradas no meio.",
    body: "ACHADOS:\n- Posicione invariantes críticas no topo do system prompt e no final da última mensagem.\n- Divida tarefas grandes em tickets independentes abaixo de 150k tokens.",
  },
  {
    id: "d4",
    status: "aprovado",
    format: "Podcast",
    meta: "Podcast · Matt Pocock × NetworkChuck",
    source: "https://howtocodewithai.app/entries/matt-pocock-networkchuck",
    stage: "Perene",
    title: "Como codar de verdade com IA",
    lead: "A IA é excelente no tático — resolver o problema de hoje — e péssima no estratégico. O trabalho humano agora é a camada estratégica.",
    body: "O LOOP:\n1. Grill with Docs\n2. Spec\n3. Tickets (≤ 150k tokens)\n4. Sub-agentes em worktrees\n5. Review por merge danger\n6. Retro",
  },
  {
    id: "d5",
    status: "recusado",
    format: "Artigo",
    meta: "Thread · X / Redes Sociais",
    source: "https://example.com/thread-10-prompts-magicos",
    stage: "Semente",
    title: "10 prompts mágicos para criar um SaaS em 5 minutos",
    lead: "Lista genérica sem validação em produção ou critérios de arquitetura.",
    body: "MOTIVO DA RECUSA:\nConteúdo focado em hype sem boas práticas reais de engenharia ou manutenção.",
  },
];

const TABS: { key: Status; label: string }[] = [
  { key: "pendente", label: "Pendentes" },
  { key: "aprovado", label: "Aprovadas" },
  { key: "recusado", label: "Recusadas" },
];

const STATUS_LABEL: Record<Status, string> = {
  pendente: "AGUARDANDO REVISÃO",
  aprovado: "APROVADA & PUBLICADA",
  recusado: "RECUSADA",
};

type Fields = Pick<Draft, "source" | "stage" | "title" | "lead" | "body">;

function Editorial() {
  const [drafts, setDrafts] = useState(INITIAL);
  const [tab, setTab] = useState<Status>("pendente");
  const [selectedId, setSelectedId] = useState("d1");
  const [feedback, flashFeedback] = useFlash(2200);

  const queue = drafts.filter((draft) => draft.status === tab);
  const selected = queue.find((draft) => draft.id === selectedId) ?? queue[0];
  const [fields, setFields] = useState<Fields>(INITIAL[0]);
  // Load the editor whenever the selected draft changes (tab switch, click, or approve/reject moving it away).
  const [loadedId, setLoadedId] = useState(INITIAL[0].id);
  if (selected && selected.id !== loadedId) {
    setLoadedId(selected.id);
    setFields(selected);
  }

  const update = (patch: Partial<Draft>) =>
    setDrafts((list) => list.map((draft) => (draft.id === selected?.id ? { ...draft, ...patch } : draft)));
  const field = (key: keyof Fields) => ({
    value: fields[key],
    onChange: (event: { target: { value: string } }) => setFields((current) => ({ ...current, [key]: event.target.value })),
  });

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!selected) return;
    update(fields);
    flashFeedback("Rascunho salvo com sucesso.");
  };
  const approve = () => {
    if (!selected) return;
    update({ ...fields, status: "aprovado" });
    flashFeedback("Síntese aprovada e enviada para o Hub.");
  };
  const reject = () => {
    if (!selected) return;
    update({ status: "recusado" });
    flashFeedback("Rascunho movido para Recusadas.");
  };

  const inputBase = "w-full px-gutter-md py-gutter-sm text-light-on-surface rounded border border-light-outline-variant focus:border-light-primary focus:ring-0";
  const labelClass = "font-mono text-label-sm text-light-on-surface-variant";

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <Link
              to="/"
              className="inline-flex items-center gap-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded-sm"
            >
              <Logo />
              <span className="font-headline text-title-lg text-light-on-surface tracking-tight">howtocodewithai.app</span>
            </Link>
            <span className="text-light-outline-variant hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-label-sm text-light-secondary hidden sm:inline">PAINEL EDITORIAL · REVISÃO HUMANA</span>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <span className="hidden md:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant">
              <Icon name="smart_toy" className="text-label-lg text-light-primary" />
              <span>Pipeline IA ativo · {drafts.filter((draft) => draft.status === "pendente").length} rascunhos</span>
            </span>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change shrink-0"
            >
              <Icon name="arrow_back" className="text-title-md" />
              <span className="font-label text-label-lg">Ver hub público</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-light-surface-container-low">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">Fila de Aprovação Editorial</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Revise, edite ou recuse sínteses geradas automaticamente antes de publicar no Hub.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded-md border border-light-outline-variant"
              role="tablist"
              aria-label="Status da fila"
            >
              {TABS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.key}
                  onClick={() => setTab(item.key)}
                  className={`px-gutter-md py-gutter-xs rounded border font-label text-label-lg tabular-nums transition-colors duration-state-change ${
                    tab === item.key
                      ? "bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant"
                      : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  {item.label} ({drafts.filter((draft) => draft.status === item.key).length})
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <section
              aria-label="Lista de sínteses na fila"
              className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden"
            >
              <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between">
                <span className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">Rascunhos da IA</span>
                <span className="font-mono text-label-sm text-light-secondary">2×/semana</span>
              </div>
              <div className="divide-y divide-light-outline-variant">
                {queue.length === 0 ? (
                  <p className="p-gutter-lg font-body text-body-md text-light-on-surface-variant text-center">Nenhum item nesta fila.</p>
                ) : (
                  queue.map((draft) => (
                    <button
                      key={draft.id}
                      type="button"
                      onClick={() => setSelectedId(draft.id)}
                      className={
                        draft.id === selected?.id
                          ? "w-full text-left p-gutter-md bg-light-surface-container-low border-l-2 border-light-primary flex flex-col gap-gutter-xs transition-colors duration-state-change"
                          : "w-full text-left p-gutter-md bg-light-surface-container-lowest hover:bg-light-surface-container-low flex flex-col gap-gutter-xs transition-colors duration-state-change"
                      }
                    >
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <span className="font-mono text-label-sm text-light-secondary">{draft.format.toUpperCase()}</span>
                        <span className="font-mono text-label-sm text-light-on-surface-variant">{draft.stage}</span>
                      </div>
                      <span className="font-title text-title-md text-light-on-surface">{draft.title}</span>
                    </button>
                  ))
                )}
              </div>
            </section>

            <section
              aria-label="Editor e prévia da síntese"
              className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md flex flex-col"
            >
              <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">
                    {selected ? STATUS_LABEL[selected.status] : "—"}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">{selected?.meta}</span>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={reject}
                    disabled={!selected}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-error rounded border border-light-outline-variant hover:bg-light-error-container transition-colors duration-state-change"
                  >
                    <Icon name="close" className="text-title-md" />
                    <span className="font-label text-label-lg">Recusar</span>
                  </button>
                  <button
                    type="button"
                    onClick={approve}
                    disabled={!selected}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change"
                  >
                    <Icon name="check" className="text-title-md" />
                    <span className="font-label text-label-lg">Aprovar e publicar</span>
                  </button>
                </div>
              </div>

              {feedback ? (
                <div className="px-gutter-lg py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-label-sm text-light-primary" role="status">
                    {feedback}
                  </span>
                </div>
              ) : null}

              <form onSubmit={save} className="p-gutter-lg flex flex-col gap-gutter-lg">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  <div className="md:col-span-2 flex flex-col gap-gutter-xs">
                    <label htmlFor="field-source" className={labelClass}>
                      FONTE ORIGINAL (URL / REFERÊNCIA)
                    </label>
                    <input id="field-source" type="text" {...field("source")} className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md`} />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="field-stage" className={labelClass}>
                      ESTÁGIO NO JARDIM
                    </label>
                    <select id="field-stage" {...field("stage")} className={`${inputBase} bg-light-surface-container-low font-body text-body-md`}>
                      <option value="Semente">Semente</option>
                      <option value="Em Cultivo">Em Cultivo</option>
                      <option value="Perene">Perene</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="field-title" className={labelClass}>
                    TÍTULO DA SÍNTESE
                  </label>
                  <input id="field-title" type="text" {...field("title")} className={`${inputBase} bg-light-surface-container-lowest font-headline text-headline-md`} />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="field-lead" className={labelClass}>
                    TESE CENTRAL (RESUMO DE CAPA)
                  </label>
                  <textarea id="field-lead" rows={2} {...field("lead")} className={`${inputBase} bg-light-surface-container-lowest font-body text-body-md`} />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="field-body" className={labelClass}>
                    PONTOS EXTRAÍDOS PELA IA (EDITÁVEL)
                  </label>
                  <textarea
                    id="field-body"
                    rows={7}
                    {...field("body")}
                    className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md leading-relaxed`}
                  />
                </div>

                <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
                  <span className="font-mono text-label-sm text-light-on-surface-variant">Edições ficam salvas no rascunho antes de publicar</span>
                  <button
                    type="submit"
                    disabled={!selected}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change"
                  >
                    <Icon name="save" className="text-title-md" />
                    <span className="font-label text-label-lg">Salvar rascunho</span>
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
