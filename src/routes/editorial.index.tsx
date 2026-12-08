import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { Icon, LanguageButton, Logo, useFlash } from "@/components/shell";
import { AUDIENCE_LIST, TOPICS_LIST, isListKind, isTopic, parseAudience } from "@/lib/catalog";
import { STAGE_EN } from "@/lib/taxonomy";
import { useLang } from "@/lib/i18n";
import { adminLogin, adminLogout, createDraft, draftFields, getAdminData, updateDraft } from "@/lib/drafts-admin";
import type { Draft, DraftStatus } from "@/lib/drafts";
import { SKILL_CATS, SKILL_FORMAT, isSkillCat, isSkillRow, parseSkillJson } from "@/lib/skills";

export const Route = createFileRoute("/editorial/")({
  loader: () => getAdminData(),
  component: Editorial,
});

const TABS: { key: DraftStatus; label: string }[] = [
  { key: "pendente", label: "Pending" },
  { key: "aprovado", label: "Approved" },
  { key: "recusado", label: "Rejected" },
];

const STATUS_LABEL: Record<DraftStatus, string> = {
  pendente: "AWAITING REVIEW",
  aprovado: "APPROVED & PUBLISHED",
  recusado: "REJECTED",
};

const FORMATS = ["Artigo", "Podcast", "Paper", "Vídeo", "Livro", "Thread", SKILL_FORMAT];
// Formats are stored as typed; these give the Portuguese values an English label to translate from.
const FORMAT_EN: Record<string, string> = { Artigo: "Article", Vídeo: "Video", Livro: "Book", Skill: "Skill" };

type Fields = ReturnType<typeof draftFields.parse>;
const pick = (draft: Draft): Fields => {
  const skill = parseSkillJson(draft.content_json);
  return draftFields.parse({
    format: isSkillRow(draft) ? SKILL_FORMAT : draft.format,
    meta: draft.meta,
    source: draft.source,
    stage: draft.stage,
    title: draft.title || skill.title || "",
    lead: draft.lead || skill.body || "",
    body: draft.body || skill.prompt || "",
    kicker: draft.kicker,
    topic: isTopic(draft.topic) ? draft.topic : "contexto",
    audience: parseAudience(draft.audience),
    list_kind: isListKind(draft.list_kind) ? draft.list_kind : "card",
    short_title: draft.short_title,
    list_excerpt: draft.list_excerpt,
    who_label: draft.who_label,
    reading_label: draft.reading_label,
    title_pt: draft.title_pt,
    lead_pt: draft.lead_pt,
    body_pt: draft.body_pt,
    cmd: skill.cmd || "",
    cat: isSkillCat(skill.cat) ? skill.cat : "planejamento",
    prompt: skill.prompt || draft.body || "",
    step: skill.step || "",
  });
};

const inputBase = "w-full px-gutter-md py-gutter-sm text-light-on-surface rounded border border-light-outline-variant focus:border-light-primary focus:ring-0";
const labelClass = "font-mono text-label-sm text-light-on-surface-variant";
const ghostButton =
  "inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-50";

function Editorial() {
  const data = Route.useLoaderData();
  return data.authed ? <Panel drafts={data.drafts} /> : <Login configured={data.configured} />;
}

function Header({ children }: { children?: ReactNode }) {
  const { t } = useLang();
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
          <span className="font-mono text-label-sm text-light-secondary hidden md:inline">{t("EDITORIAL PANEL · HUMAN REVIEW")}</span>
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <LanguageButton />
          {children}
        </div>
      </div>
    </header>
  );
}

function Login({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { t } = useLang();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { ok } = await adminLogin({ data: { password } }).catch(() => ({ ok: false }));
    setBusy(false);
    if (!ok) return setError(t("Wrong password."));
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
              {t("RESTRICTED ACCESS")}
            </span>
            <h1 className="font-headline text-headline-md text-light-on-surface">{t("Editorial Panel")}</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">{t("Editor-only area. Nothing is published without your approval.")}</p>
          </div>

          {configured ? (
            <>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="admin-password" className={labelClass}>
                  {t("ADMIN PASSWORD")}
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
                <span className="font-label text-label-lg">{t(busy ? "Signing in..." : "Sign in")}</span>
              </button>
            </>
          ) : (
            <p role="alert" className="font-body text-body-md text-light-error">
              {t("Access is locked: no admin password has been set on the server.")}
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
  const { t } = useLang();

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
      flashFeedback(t(message));
    } catch (error) {
      flashFeedback(t(error instanceof Error ? error.message : "Something went wrong."));
    } finally {
      setBusy(false);
    }
  };
  const save = (status?: DraftStatus) => {
    if (!selected || !fields) return;
    const messages: Record<string, string> = {
      aprovado: "Summary approved and published to the site.",
      recusado: "Draft moved to Rejected.",
      pendente: "Summary unpublished and moved back to Pending.",
      salvar: "Changes saved.",
    };
    return run(() => updateDraft({ data: { id: selected.id, fields, status } }), messages[status ?? "salvar"]);
  };
  const newDraft = () =>
    run(async () => {
      const id = await createDraft();
      setTab("pendente");
      setSelectedId(id);
    }, "New draft created.");
  const logout = () => run(() => adminLogout(), "Signed out.");

  const field = (key: Exclude<keyof Fields, "audience">) => ({
    value: typeof fields?.[key] === "string" ? fields[key] : "",
    onChange: (event: { target: { value: string } }) =>
      setFields((current) => current && { ...current, [key]: event.target.value as Fields[typeof key] }),
  });
  const toggleAudience = (key: Fields["audience"][number]) => {
    setFields((current) => {
      if (!current) return current;
      const has = current.audience.includes(key);
      const audience = has ? current.audience.filter((item) => item !== key) : [...current.audience, key];
      return { ...current, audience: audience.length > 0 ? audience : current.audience };
    });
  };

  const isLive = selected?.status === "aprovado";
  const isSkill = Boolean(fields && (fields.format === SKILL_FORMAT || (selected && isSkillRow(selected))));
  const pendingCount = drafts.filter((draft) => draft.status === "pendente").length;

  return (
    <div className="min-h-screen flex flex-col">
      <Header>
        <span className="hidden lg:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant">
          <Icon name="smart_toy" className="text-label-lg text-light-primary" />
          <span>
            {pendingCount} {t("drafts waiting")}
          </span>
        </span>
        <Link to="/" aria-label={t("View public site")} className={ghostButton}>
          <Icon name="public" className="text-title-md" />
          <span className="font-label text-label-lg hidden sm:inline">{t("View site")}</span>
        </Link>
        <button type="button" onClick={logout} disabled={busy} aria-label={t("Sign out")} className={ghostButton}>
          <Icon name="logout" className="text-title-md" />
          <span className="font-label text-label-lg hidden sm:inline">{t("Sign out")}</span>
        </button>
      </Header>

      <main className="flex-1 bg-light-surface-container-low">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">{t("Editorial Approval Queue")}</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t("Review, edit, or reject summaries before publishing them to the site. Only what you approve goes live.")}
              </p>
            </div>

            <div
              className="grid grid-cols-3 md:flex items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded-md border border-light-outline-variant"
              role="tablist"
              aria-label={t("Queue status")}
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
                  {t(item.label)} ({drafts.filter((draft) => draft.status === item.key).length})
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <section
              aria-label={t("Queued summaries")}
              className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden"
            >
              <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                <span className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">{t("Drafts")}</span>
                <button
                  type="button"
                  onClick={newDraft}
                  disabled={busy}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-light-secondary transition-colors duration-state-change disabled:opacity-50"
                >
                  <Icon name="add" className="text-title-md" />
                  {t("New")}
                </button>
              </div>
              <div className="divide-y divide-light-outline-variant">
                {queue.length === 0 ? (
                  <p className="p-gutter-lg font-body text-body-md text-light-on-surface-variant text-center">{t("No items in this queue.")}</p>
                ) : (
                  queue.map((draft) => (
                    <div
                      key={draft.id}
                      className={
                        draft.id === selected?.id
                          ? "flex items-stretch bg-light-surface-container-low border-l-2 border-light-primary transition-colors duration-state-change"
                          : "flex items-stretch bg-light-surface-container-lowest hover:bg-light-surface-container-low transition-colors duration-state-change"
                      }
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(draft.id)}
                        className="min-w-0 flex-1 text-left p-gutter-md flex flex-col gap-gutter-xs"
                      >
                        <div className="flex items-center justify-between gap-gutter-xs">
                          <span className="font-mono text-label-sm text-light-secondary">{t(FORMAT_EN[draft.format] ?? draft.format).toUpperCase()}</span>
                          <span className="font-mono text-label-sm text-light-on-surface-variant">{t(STAGE_EN[draft.stage])}</span>
                        </div>
                        <span className="font-title text-title-md text-light-on-surface">{draft.title || t("Untitled")}</span>
                      </button>
                      <Link
                        to="/editorial/preview/$id"
                        params={{ id: draft.id }}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={t("Preview")}
                        className="shrink-0 self-stretch px-gutter-sm flex items-center text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                      >
                        <Icon name="visibility" className="text-title-md" />
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section
              aria-label={t("Summary editor and preview")}
              className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md flex flex-col"
            >
              <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">
                    {selected ? t(STATUS_LABEL[selected.status]) : "—"}
                  </span>
                  {isLive && isSkill ? (
                    <Link
                      to="/skills"
                      target="_blank"
                      className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-primary hover:text-light-secondary"
                    >
                      /skills
                      <Icon name="north_east" className="text-label-lg" />
                    </Link>
                  ) : isLive && selected?.slug ? (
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
                  {selected ? (
                    <Link
                      to="/editorial/preview/$id"
                      params={{ id: selected.id }}
                      target="_blank"
                      rel="noreferrer"
                      className={ghostButton}
                    >
                      <Icon name="visibility" className="text-title-md" />
                      <span className="font-label text-label-lg">{t("Preview")}</span>
                    </Link>
                  ) : null}
                  {selected?.status !== "recusado" ? (
                    <button
                      type="button"
                      onClick={() => save(isLive ? "pendente" : "recusado")}
                      disabled={!selected || busy}
                      className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-error rounded border border-light-outline-variant hover:bg-light-error-container transition-colors duration-state-change disabled:opacity-50"
                    >
                      <Icon name={isLive ? "visibility_off" : "close"} className="text-title-md" />
                      <span className="font-label text-label-lg">{t(isLive ? "Unpublish" : "Reject")}</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => save("aprovado")}
                    disabled={!selected || busy}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-50"
                  >
                    <Icon name="check" className="text-title-md" />
                    <span className="font-label text-label-lg">{t(isLive ? "Save live" : "Approve and publish")}</span>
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
                  {isSkill ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                        <div className="flex flex-col gap-gutter-xs">
                          <label htmlFor="field-format" className={labelClass}>
                            {t("FORMAT")}
                          </label>
                          <select id="field-format" {...field("format")} className={`${inputBase} bg-light-surface-container-low font-body text-body-md`}>
                            {[...new Set([...FORMATS, fields.format])].map((format) => (
                              <option key={format} value={format}>
                                {t(FORMAT_EN[format] ?? format)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-col gap-gutter-xs">
                          <label htmlFor="field-cmd" className={labelClass}>
                            {t("COMMAND (E.G. /GRILL-WITH-DOCS)")}
                          </label>
                          <input id="field-cmd" type="text" {...field("cmd")} className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md`} />
                        </div>
                        <div className="flex flex-col gap-gutter-xs">
                          <label htmlFor="field-cat" className={labelClass}>
                            {t("SKILL CATEGORY")}
                          </label>
                          <select id="field-cat" {...field("cat")} className={`${inputBase} bg-light-surface-container-low font-body text-body-md`}>
                            {SKILL_CATS.map((item) => (
                              <option key={item.key} value={item.key}>
                                {t(item.label)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                        <div className="md:col-span-2 flex flex-col gap-gutter-xs">
                          <label htmlFor="field-source-skill" className={labelClass}>
                            {t("ORIGINAL SOURCE (URL / REFERENCE)")}
                          </label>
                          <input id="field-source-skill" type="text" {...field("source")} className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md`} />
                        </div>
                        <div className="flex flex-col gap-gutter-xs">
                          <label htmlFor="field-step" className={labelClass}>
                            {t("STEP LABEL (E.G. STEP 1)")}
                          </label>
                          <input id="field-step" type="text" {...field("step")} className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md`} />
                        </div>
                      </div>

                      <div className="flex flex-col gap-gutter-xs">
                        <label htmlFor="field-title" className={labelClass}>
                          {t("SKILL TITLE")}
                        </label>
                        <input id="field-title" type="text" {...field("title")} className={`${inputBase} bg-light-surface-container-lowest font-headline text-headline-md`} />
                      </div>

                      <div className="flex flex-col gap-gutter-xs">
                        <label htmlFor="field-lead" className={labelClass}>
                          {t("SHORT DESCRIPTION")}
                        </label>
                        <textarea id="field-lead" rows={2} {...field("lead")} className={`${inputBase} bg-light-surface-container-lowest font-body text-body-md`} />
                      </div>

                      <div className="flex flex-col gap-gutter-xs">
                        <label htmlFor="field-prompt" className={labelClass}>
                          {t("PROMPT (COPYABLE)")}
                        </label>
                        <textarea
                          id="field-prompt"
                          rows={6}
                          {...field("prompt")}
                          className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md leading-relaxed`}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                        <div className="md:col-span-2 flex flex-col gap-gutter-xs">
                          <label htmlFor="field-source" className={labelClass}>
                            {t("ORIGINAL SOURCE (URL / REFERENCE)")}
                          </label>
                          <input id="field-source" type="text" {...field("source")} className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md`} />
                        </div>
                        <div className="flex flex-col gap-gutter-xs">
                          <label htmlFor="field-stage" className={labelClass}>
                            {t("MATURITY STAGE")}
                          </label>
                          <select id="field-stage" {...field("stage")} className={`${inputBase} bg-light-surface-container-low font-body text-body-md`}>
                            {(["Semente", "Em Cultivo", "Perene"] as const).map((stage) => (
                              <option key={stage} value={stage}>
                                {t(STAGE_EN[stage])}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                        <div className="flex flex-col gap-gutter-xs">
                          <label htmlFor="field-format" className={labelClass}>
                            {t("FORMAT")}
                          </label>
                          <select id="field-format" {...field("format")} className={`${inputBase} bg-light-surface-container-low font-body text-body-md`}>
                            {[...new Set([...FORMATS, fields.format])].map((format) => (
                              <option key={format} value={format}>
                                {t(FORMAT_EN[format] ?? format)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-2 flex flex-col gap-gutter-xs">
                          <label htmlFor="field-meta" className={labelClass}>
                            {t("SOURCE LINE (E.G. PODCAST · LATENT SPACE · 1H 18M)")}
                          </label>
                          <input id="field-meta" type="text" {...field("meta")} className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md`} />
                        </div>
                      </div>

                      <div className="flex flex-col gap-gutter-xs">
                        <label htmlFor="field-title" className={labelClass}>
                          {t("SUMMARY TITLE")}
                        </label>
                        <input id="field-title" type="text" {...field("title")} className={`${inputBase} bg-light-surface-container-lowest font-headline text-headline-md`} />
                      </div>

                      <div className="flex flex-col gap-gutter-xs">
                        <label htmlFor="field-lead" className={labelClass}>
                          {t("SHORT SUMMARY (CARD PREVIEW)")}
                        </label>
                        <textarea id="field-lead" rows={2} {...field("lead")} className={`${inputBase} bg-light-surface-container-lowest font-body text-body-md`} />
                      </div>

                      <div className="flex flex-col gap-gutter-xs">
                        <label htmlFor="field-body" className={labelClass}>
                          {t("KEY POINTS (EDITABLE)")}
                        </label>
                        <textarea
                          id="field-body"
                          rows={9}
                          {...field("body")}
                          className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md leading-relaxed`}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                        <div className="flex flex-col gap-gutter-xs">
                          <label htmlFor="field-kicker" className={labelClass}>
                            {t("KICKER (E.G. FIELD REPORT)")}
                          </label>
                          <input id="field-kicker" type="text" {...field("kicker")} className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md`} />
                        </div>
                        <div className="flex flex-col gap-gutter-xs">
                          <label htmlFor="field-topic" className={labelClass}>
                            {t("HUB TOPIC")}
                          </label>
                          <select id="field-topic" {...field("topic")} className={`${inputBase} bg-light-surface-container-low font-body text-body-md`}>
                            {TOPICS_LIST.map((item) => (
                              <option key={item.key} value={item.key}>
                                {t(item.label)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-col gap-gutter-xs">
                          <label htmlFor="field-list-kind" className={labelClass}>
                            {t("HUB LAYOUT")}
                          </label>
                          <select id="field-list-kind" {...field("list_kind")} className={`${inputBase} bg-light-surface-container-low font-body text-body-md`}>
                            <option value="card">{t("Card")}</option>
                            <option value="featured">{t("Featured")}</option>
                            <option value="banner">{t("Banner")}</option>
                          </select>
                        </div>
                      </div>

                      <fieldset className="flex flex-col gap-gutter-sm">
                        <legend className={labelClass}>{t("SHOWN TO")}</legend>
                        <div className="flex flex-wrap gap-gutter-sm">
                          {AUDIENCE_LIST.map((item) => (
                            <label key={item.key} className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface">
                              <input
                                type="checkbox"
                                checked={fields.audience.includes(item.key)}
                                onChange={() => toggleAudience(item.key)}
                              />
                              {t(item.label)}
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <details className="border border-light-outline-variant rounded-md">
                        <summary className="cursor-pointer px-gutter-md py-gutter-sm font-mono text-label-sm text-light-on-surface-variant">
                          {t("PORTUGUESE (OPTIONAL)")}
                        </summary>
                        <div className="px-gutter-md pb-gutter-md flex flex-col gap-gutter-md">
                          <p className="font-body text-body-md text-light-on-surface-variant">
                            {t("Leave blank to keep using the built-in English → PT-BR dictionary. Fill these in for new guides that are not in the dictionary yet.")}
                          </p>
                          <div className="flex flex-col gap-gutter-xs">
                            <label htmlFor="field-title-pt" className={labelClass}>
                              {t("TITLE (PT-BR)")}
                            </label>
                            <input id="field-title-pt" type="text" {...field("title_pt")} className={`${inputBase} bg-light-surface-container-lowest font-headline text-headline-md`} />
                          </div>
                          <div className="flex flex-col gap-gutter-xs">
                            <label htmlFor="field-lead-pt" className={labelClass}>
                              {t("SHORT SUMMARY (PT-BR)")}
                            </label>
                            <textarea id="field-lead-pt" rows={2} {...field("lead_pt")} className={`${inputBase} bg-light-surface-container-lowest font-body text-body-md`} />
                          </div>
                          <div className="flex flex-col gap-gutter-xs">
                            <label htmlFor="field-body-pt" className={labelClass}>
                              {t("KEY POINTS (PT-BR)")}
                            </label>
                            <textarea id="field-body-pt" rows={6} {...field("body_pt")} className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md leading-relaxed`} />
                          </div>
                        </div>
                      </details>
                    </>
                  )}

                  <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
                    <span className="font-mono text-label-sm text-light-on-surface-variant">
                      {t(isLive ? "Saving here updates the published page." : "Saving doesn't publish — only “Approve” puts it live.")}
                    </span>
                    <button type="submit" disabled={busy} className={ghostButton}>
                      <Icon name="save" className="text-title-md" />
                      <span className="font-label text-label-lg">{t("Save")}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <p className="p-gutter-xl font-body text-body-md text-light-on-surface-variant text-center">{t("Select or create a draft.")}</p>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
