import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Icon, LanguageButton, Logo, useFlash } from "@/components/shell";
import { useLang } from "@/lib/i18n";

// shortcut: front-end prototype of the Stitch "Painel editorial" screen; drafts live in component state only.
// Upgrade with a database + sign-in before using it to really publish.
export const Route = createFileRoute("/editorial")({
  head: () => ({ meta: [{ title: "Editorial Panel — howtocodewithai.app" }, { name: "robots", content: "noindex" }] }),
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
    stage: "Growing",
    title: "Context Engineering beyond Prompt Engineering",
    lead: "Why the quality of an agent's answer depends more on curating the injected context than on prompt-wording tricks.",
    body: "FINDINGS:\n- Compacting old history before reaching 60% of the window avoids losing instructions.\n- Keep long-term memory (ADRs) separate from the current task state.\n\nDO:\n- Inject only type contracts and relevant tests.\n\nDON'T:\n- Paste entire error logs without filtering the stack trace.",
  },
  {
    id: "d2",
    status: "pendente",
    format: "Article",
    meta: "Article · Anthropic Engineering · 14 min",
    source: "https://anthropic.com/research/building-effective-agents",
    stage: "Evergreen",
    title: "Deterministic workflows vs. autonomous agents",
    lead: "When a simple chained flow with validation beats an open-ended agent on cost, latency and predictability.",
    body: "FINDINGS:\n- Start with direct calls and add autonomy only where there is real branching.\n- Document MCP tools as if they were public APIs for humans.\n\nRELATED SKILLS:\n- to-spec\n- code-review",
  },
  {
    id: "d3",
    status: "pendente",
    format: "Paper",
    meta: "Paper · Stanford / Berkeley · 22 pp",
    source: "https://arxiv.org/abs/2307.03172",
    stage: "Seed",
    title: "Lost in the Middle: degradation in long windows",
    lead: "Models recall information at the start and end of the context best, ignoring rules buried in the middle.",
    body: "FINDINGS:\n- Place critical invariants at the top of the system prompt and at the end of the last message.\n- Split large tasks into independent tickets under 150k tokens.",
  },
  {
    id: "d4",
    status: "aprovado",
    format: "Podcast",
    meta: "Podcast · Matt Pocock × NetworkChuck",
    source: "https://howtocodewithai.app/entries/matt-pocock-networkchuck",
    stage: "Evergreen",
    title: "How to really code with AI",
    lead: "AI is excellent at the tactical — solving today's problem — and terrible at the strategic. The human job is now the strategic layer.",
    body: "THE LOOP:\n1. Grill with Docs\n2. Spec\n3. Tickets (≤ 150k tokens)\n4. Sub-agents in worktrees\n5. Review by merge danger\n6. Retro",
  },
  {
    id: "d5",
    status: "recusado",
    format: "Article",
    meta: "Thread · X / Social Media",
    source: "https://example.com/thread-10-prompts-magicos",
    stage: "Seed",
    title: "10 magic prompts to build a SaaS in 5 minutes",
    lead: "Generic list with no production validation or architecture criteria.",
    body: "REASON FOR REJECTION:\nHype-focused content without real engineering or maintenance best practices.",
  },
];

const TABS: { key: Status; label: string }[] = [
  { key: "pendente", label: "Pending" },
  { key: "aprovado", label: "Approved" },
  { key: "recusado", label: "Rejected" },
];

const STATUS_LABEL: Record<Status, string> = {
  pendente: "AWAITING REVIEW",
  aprovado: "APPROVED & PUBLISHED",
  recusado: "REJECTED",
};

type Fields = Pick<Draft, "source" | "stage" | "title" | "lead" | "body">;

function Editorial() {
  const [drafts, setDrafts] = useState(INITIAL);
  const [tab, setTab] = useState<Status>("pendente");
  const [selectedId, setSelectedId] = useState("d1");
  const [feedback, flashFeedback] = useFlash(2200);
  const { t } = useLang();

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
    flashFeedback(t("Draft saved successfully."));
  };
  const approve = () => {
    if (!selected) return;
    update({ ...fields, status: "aprovado" });
    flashFeedback(t("Digest approved and sent to the Hub."));
  };
  const reject = () => {
    if (!selected) return;
    update({ status: "recusado" });
    flashFeedback(t("Draft moved to Rejected."));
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
            <span className="font-mono text-label-sm text-light-secondary hidden sm:inline">{t("EDITORIAL PANEL · HUMAN REVIEW")}</span>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <LanguageButton />
            <span className="hidden md:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant">
              <Icon name="smart_toy" className="text-label-lg text-light-primary" />
              <span>
                {t("AI pipeline active")} · {drafts.filter((draft) => draft.status === "pendente").length} {t("drafts")}
              </span>
            </span>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change shrink-0"
            >
              <Icon name="arrow_back" className="text-title-md" />
              <span className="font-label text-label-lg">{t("View public hub")}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-light-surface-container-low">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">{t("Editorial Approval Queue")}</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t("Review, edit or reject auto-generated digests before publishing them to the Hub.")}
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-gutter-xs bg-light-surface-container p-gutter-xs rounded-md border border-light-outline-variant"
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
                  className={`px-gutter-md py-gutter-xs rounded border font-label text-label-lg tabular-nums transition-colors duration-state-change ${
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
              aria-label={t("Queued digests")}
              className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden"
            >
              <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between">
                <span className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">{t("AI Drafts")}</span>
                <span className="font-mono text-label-sm text-light-secondary">{t("2×/week")}</span>
              </div>
              <div className="divide-y divide-light-outline-variant">
                {queue.length === 0 ? (
                  <p className="p-gutter-lg font-body text-body-md text-light-on-surface-variant text-center">{t("No items in this queue.")}</p>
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
                        <span className="font-mono text-label-sm text-light-secondary">{t(draft.format).toUpperCase()}</span>
                        <span className="font-mono text-label-sm text-light-on-surface-variant">{t(draft.stage)}</span>
                      </div>
                      <span className="font-title text-title-md text-light-on-surface">{t(draft.title)}</span>
                    </button>
                  ))
                )}
              </div>
            </section>

            <section
              aria-label={t("Digest editor and preview")}
              className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md flex flex-col"
            >
              <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">
                    {selected ? t(STATUS_LABEL[selected.status]) : "—"}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">{selected && t(selected.meta)}</span>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={reject}
                    disabled={!selected}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-error rounded border border-light-outline-variant hover:bg-light-error-container transition-colors duration-state-change"
                  >
                    <Icon name="close" className="text-title-md" />
                    <span className="font-label text-label-lg">{t("Reject")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={approve}
                    disabled={!selected}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change"
                  >
                    <Icon name="check" className="text-title-md" />
                    <span className="font-label text-label-lg">{t("Approve and publish")}</span>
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
                      {t("ORIGINAL SOURCE (URL / REFERENCE)")}
                    </label>
                    <input id="field-source" type="text" {...field("source")} className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md`} />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="field-stage" className={labelClass}>
                      {t("GARDEN STAGE")}
                    </label>
                    <select id="field-stage" {...field("stage")} className={`${inputBase} bg-light-surface-container-low font-body text-body-md`}>
                      <option value="Seed">{t("Seed")}</option>
                      <option value="Growing">{t("Growing")}</option>
                      <option value="Evergreen">{t("Evergreen")}</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="field-title" className={labelClass}>
                    {t("DIGEST TITLE")}
                  </label>
                  <input id="field-title" type="text" {...field("title")} className={`${inputBase} bg-light-surface-container-lowest font-headline text-headline-md`} />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="field-lead" className={labelClass}>
                    {t("CORE THESIS (COVER SUMMARY)")}
                  </label>
                  <textarea id="field-lead" rows={2} {...field("lead")} className={`${inputBase} bg-light-surface-container-lowest font-body text-body-md`} />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="field-body" className={labelClass}>
                    {t("POINTS EXTRACTED BY AI (EDITABLE)")}
                  </label>
                  <textarea
                    id="field-body"
                    rows={7}
                    {...field("body")}
                    className={`${inputBase} bg-light-surface-container-low font-mono text-mono-md leading-relaxed`}
                  />
                </div>

                <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
                  <span className="font-mono text-label-sm text-light-on-surface-variant">{t("Edits are saved to the draft before publishing")}</span>
                  <button
                    type="submit"
                    disabled={!selected}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change"
                  >
                    <Icon name="save" className="text-title-md" />
                    <span className="font-label text-label-lg">{t("Save draft")}</span>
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
