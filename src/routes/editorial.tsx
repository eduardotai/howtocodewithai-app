import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { Icon, Logo, useFlash } from "@/components/shell";
import { adminLogin, adminLogout, createDraft, getAdminData, updateDraft, type Draft, type DraftStatus } from "@/lib/drafts";

export const Route = createFileRoute("/editorial")({
  head: () => ({ meta: [{ title: "Painel Editorial — howtocodewithai.app" }, { name: "robots", content: "noindex, nofollow" }] }),
  loader: () => getAdminData(),
  component: Editorial,
});

const TABS: { key: DraftStatus; label: string }[] = [
  { key: "pendente", label: "Pendentes" },
  { key: "aprovado", label: "Aprovadas" },
  { key: "recusado", label: "Recusadas" },
];

const STATUS_LABEL: Record<DraftStatus, string> = {
  pendente: "AGUARDANDO REVISÃO",
  aprovado: "APROVADA & PUBLICADA",
  recusado: "RECUSADA",
};

const FORMATS = ["Artigo", "Podcast", "Paper", "Vídeo", "Livro", "Thread"];

type Fields = Pick<Draft, "format" | "meta" | "source" | "stage" | "title" | "lead" | "body">;
const pick = ({ format, meta, source, stage, title, lead, body }: Draft): Fields => ({ format, meta, source, stage, title, lead, body });

const inputBase = "w-full px-gutter-md py-gutter-sm text-light-on-surface rounded border border-light-outline-variant focus:border-light-primary focus:ring-0";
const labelClass = "font-mono text-label-sm text-light-on-surface-variant";
const ghostButton =
  "inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-50";

function Editorial() {
  const data = Route.useLoaderData();
  return data.authed ? <Panel drafts={data.drafts} /> : <Login configured={data.configured} />;
}

function Header({ children }: { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <Link
            to="/"
            className="inline-flex items-center gap-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded-sm"
          >
            <Logo />
            <span className="font-headline text-title-lg text-light-on-surface tracking-tight hidden sm:inline">howtocodewithai.app</span>
          </Link>
          <span className="text-light-outline-variant hidden md:inline" aria-hidden="true">
            /
          </span>
          <span className="font-mono text-label-sm text-light-secondary hidden md:inline">PAINEL EDITORIAL · REVISÃO HUMANA</span>
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">{children}</div>
      </div>
    </header>
  );
}

function Login({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { ok } = await adminLogin({ data: { password } }).catch(() => ({ ok: false }));
    setBusy(false);
    if (!ok) return setError("Senha incorreta.");
    setPassword("");
    await router.invalidate();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-light-surface-container-low flex items-center justify-center px-gutter-md py-gutter-xl">
        <form
          onSubmit={submit}
          className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs">
            <span className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-secondary">
              <Icon name="lock" className="text-label-lg" />
              ACESSO RESTRITO
            </span>
            <h1 className="font-headline text-headline-md text-light-on-surface">Painel Editorial</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">Área exclusiva do editor. Nada é publicado sem a sua aprovação.</p>
          </div>

          {configured ? (
            <>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="admin-password" className={labelClass}>
                  SENHA DE ADMIN
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  autoFocus
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md`}
                />
              </div>
              {error ? (
                <p role="alert" className="font-mono text-label-sm text-light-error">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60"
              >
                <Icon name="login" className="text-title-md" />
                <span className="font-label text-label-lg">{busy ? "Entrando..." : "Entrar"}</span>
              </button>
            </>
          ) : (
            <p role="alert" className="font-body text-body-md text-light-error">
              O acesso está bloqueado: nenhuma senha de admin foi configurada no servidor.
            </p>
          )}
        </form>
      </main>
    </div>
  );
}

function Panel({ drafts }: { drafts: Draft[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<DraftStatus>("pendente");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, flashFeedback] = useFlash(2600);

  const queue = drafts.filter((draft) => draft.status === tab);
  const selected = queue.find((draft) => draft.id === selectedId) ?? queue[0];
  const [fields, setFields] = useState<Fields | null>(null);
  // Reload the editor whenever the selected draft changes (tab switch, click, or a status change moving it away).
  const [loadedId, setLoadedId] = useState<string | null>(null);
  if ((selected?.id ?? null) !== loadedId) {
    setLoadedId(selected?.id ?? null);
    setFields(selected ? pick(selected) : null);
  }

  const run = async (action: () => Promise<unknown>, message: string) => {
    setBusy(true);
    try {
      await action();
      await router.invalidate();
      flashFeedback(message);
    } catch (error) {
      flashFeedback(error instanceof Error ? error.message : "Algo deu errado.");
    } finally {
      setBusy(false);
    }
  };
  const save = (status?: DraftStatus) => {
    if (!selected || !fields) return;
    const messages: Record<string, string> = {
      aprovado: "Síntese aprovada e publicada no Hub.",
      recusado: "Rascunho movido para Recusadas.",
      pendente: "Síntese despublicada e devolvida para Pendentes.",
      salvar: "Alterações salvas.",
    };
    return run(() => updateDraft({ data: { id: selected.id, fields, status } }), messages[status ?? "salvar"]);
  };
  const newDraft = () =>
    run(async () => {
      const id = await createDraft();
      setTab("pendente");
      setSelectedId(id);
    }, "Novo rascunho criado.");
  const logout = () => run(() => adminLogout(), "Sessão encerrada.");

  const field = (key: keyof Fields) => ({
    value: fields?.[key] ?? "",
    onChange: (event: { target: { value: string } }) => setFields((current) => current && { ...current, [key]: event.target.value }),
  });

  const isLive = selected?.status === "aprovado";
  const pendingCount = drafts.filter((draft) => draft.status === "pendente").length;

  return (
    <div className="min-h-screen flex flex-col">
      <Header>
        <span className="hidden lg:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant">
          <Icon name="smart_toy" className="text-label-lg text-light-primary" />
          <span>{pendingCount} rascunhos aguardando</span>
        </span>
        <Link to="/" aria-label="Ver hub público" className={ghostButton}>
          <Icon name="public" className="text-title-md" />
          <span className="font-label text-label-lg hidden sm:inline">Ver hub</span>
        </Link>
        <button type="button" onClick={logout} disabled={busy} aria-label="Sair" className={ghostButton}>
          <Icon name="logout" className="text-title-md" />
          <span className="font-label text-label-lg hidden sm:inline">Sair</span>
        </button>
      </Header>

      <main className="flex-1 bg-light-surface-container-low">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">Fila de Aprovação Editorial</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Revise, edite ou recuse sínteses antes de publicar no Hub. Só o que você aprovar vai ao ar.
              </p>
            </div>

            <div
              className="grid grid-cols-3 md:flex items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded-md border border-light-outline-variant"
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
                  className={`px-gutter-xs md:px-gutter-md py-gutter-xs rounded border font-label text-label-lg tabular-nums whitespace-nowrap transition-colors duration-state-change ${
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
              <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                <span className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">Rascunhos</span>
                <button
                  type="button"
                  onClick={newDraft}
                  disabled={busy}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-light-secondary transition-colors duration-state-change disabled:opacity-50"
                >
                  <Icon name="add" className="text-title-md" />
                  Novo
                </button>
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
                      <span className="font-title text-title-md text-light-on-surface">{draft.title || "Sem título"}</span>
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
                  {isLive && selected?.slug ? (
                    <Link
                      to="/entries/$slug"
                      params={{ slug: selected.slug }}
                      target="_blank"
                      className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-primary hover:text-light-secondary"
                    >
                      /entries/{selected.slug}
                      <Icon name="north_east" className="text-label-lg" />
                    </Link>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm">
                  {selected?.status !== "recusado" ? (
                    <button
                      type="button"
                      onClick={() => save(isLive ? "pendente" : "recusado")}
                      disabled={!selected || busy}
                      className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-error rounded border border-light-outline-variant hover:bg-light-error-container transition-colors duration-state-change disabled:opacity-50"
                    >
                      <Icon name={isLive ? "visibility_off" : "close"} className="text-title-md" />
                      <span className="font-label text-label-lg">{isLive ? "Despublicar" : "Recusar"}</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => save("aprovado")}
                    disabled={!selected || busy}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-50"
                  >
                    <Icon name="check" className="text-title-md" />
                    <span className="font-label text-label-lg">{isLive ? "Salvar no ar" : "Aprovar e publicar"}</span>
                  </button>
                </div>
              </div>

              {feedback ? (
                <div className="px-gutter-lg py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant">
                  <span className="font-mono text-label-sm text-light-primary" role="status">
                    {feedback}
                  </span>
                </div>
              ) : null}

              {selected && fields ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    save();
                  }}
                  className="p-gutter-lg flex flex-col gap-gutter-lg"
                >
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

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs">
                      <label htmlFor="field-format" className={labelClass}>
                        FORMATO
                      </label>
                      <select id="field-format" {...field("format")} className={`${inputBase} bg-light-surface-container-low font-body text-body-md`}>
                        {[...new Set([...FORMATS, fields.format])].map((format) => (
                          <option key={format} value={format}>
                            {format}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-gutter-xs">
                      <label htmlFor="field-meta" className={labelClass}>
                        LINHA DE ORIGEM (EX.: PODCAST · LATENT SPACE · 1H 18M)
                      </label>
                      <input id="field-meta" type="text" {...field("meta")} className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md`} />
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
                      PONTOS PRINCIPAIS (EDITÁVEL)
                    </label>
                    <textarea
                      id="field-body"
                      rows={9}
                      {...field("body")}
                      className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md leading-relaxed`}
                    />
                  </div>

                  <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
                    <span className="font-mono text-label-sm text-light-on-surface-variant">
                      {isLive ? "Salvar aqui atualiza a página publicada." : "Salvar não publica — só “Aprovar” leva ao ar."}
                    </span>
                    <button type="submit" disabled={busy} className={ghostButton}>
                      <Icon name="save" className="text-title-md" />
                      <span className="font-label text-label-lg">Salvar</span>
                    </button>
                  </div>
                </form>
              ) : (
                <p className="p-gutter-xl font-body text-body-md text-light-on-surface-variant text-center">Selecione ou crie um rascunho.</p>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
