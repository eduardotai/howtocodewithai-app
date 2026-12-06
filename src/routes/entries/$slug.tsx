import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Icon, ReadingModeSwitch, Shell, copyText, useFlash, type CmdConfig } from "@/components/shell";
import { STAGE_EN, getEntry, type ArticleBlock, type ArticleSection, type Entry } from "@/lib/entries";
import { useLang } from "@/lib/i18n";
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
  placeholder: "Search sections, prompts, or notes...",
  heading: "ON THIS PAGE",
  links: [
    { label: "The 6-Step Workflow", meta: "6 steps", accent: true, hash: "loop" },
    { label: "What works & what to avoid", meta: "Habits", hash: "dos-donts" },
    { label: "Ready-to-use skills", meta: "Prompts", hash: "skills" },
  ],
};

const STAGE_ICON = { Perene: "eco", "Em Cultivo": "spa", Semente: "lightbulb" } as const;

function toc(entry: Entry, t: (text: string) => string) {
  // Same order as the sections rendered in EntryPage.
  return [
    ...(entry.sections ?? []).map((section) => ({ id: section.id, label: t(section.title) })),
    entry.steps && { id: "loop", label: `${t("Workflow")} (${entry.steps.length} ${t("steps")})` },
    entry.dos && entry.donts && { id: "dos-donts", label: t("What works & what to avoid") },
    entry.body && { id: "key-points", label: t("Key points") },
    entry.findings && { id: "findings", label: t("Key takeaways") },
    entry.skills && { id: "skills", label: t("Ready-to-use skills") },
    entry.books && { id: "books", label: t("Recommended reading") },
  ].filter((item): item is { id: string; label: string } => Boolean(item));
}

// Palette links keep the original English titles: CommandModal translates labels itself.
function sectionsCmd(sections: ArticleSection[]): CmdConfig {
  return {
    placeholder: "Search sections...",
    heading: "ON THIS PAGE",
    links: sections.map((section, index) => ({ label: section.title, meta: "", accent: index === 0, hash: section.id })),
  };
}

const CALLOUT_TONE = {
  info: { icon: "info", box: "bg-light-surface-container-low border-light-outline-variant", accent: "text-light-primary" },
  warn: { icon: "warning", box: "bg-light-secondary-container/40 border-light-secondary", accent: "text-light-secondary" },
  danger: { icon: "warning", box: "bg-light-surface-container-low border-light-error", accent: "text-light-error" },
} as const;

function CodeBlock({ block }: { block: Extract<ArticleBlock, { kind: "code" }> }) {
  const { t } = useLang();
  const [copied, flashCopied] = useFlash(1800);
  return (
    <figure className="flex flex-col gap-gutter-xs">
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div className="flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-xs border-b border-light-outline-variant bg-light-surface-container-low">
          <span className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">{block.lang}</span>
          <button
            type="button"
            onClick={() => {
              copyText(block.code);
              flashCopied("copied");
            }}
            className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-primary hover:text-light-secondary transition-colors duration-state-change"
          >
            <Icon name={copied ? "check" : "content_copy"} className="text-label-lg" />
            <span aria-live="polite">{copied ? t("Copied") : t("Copy")}</span>
          </button>
        </div>
        <pre className="overflow-x-auto p-gutter-md">
          <code className="font-mono text-label-sm text-light-on-surface whitespace-pre">{block.code}</code>
        </pre>
      </div>
      {block.caption ? (
        <figcaption className="font-mono text-label-sm text-light-on-surface-variant text-pretty">{t(block.caption)}</figcaption>
      ) : null}
    </figure>
  );
}

function SectionBlock({ block }: { block: ArticleBlock }) {
  const { t } = useLang();
  switch (block.kind) {
    case "p":
      return <p className="font-body text-body-md text-light-on-surface text-pretty max-w-prose">{t(block.text)}</p>;
    case "list": {
      const ListTag = block.ordered ? "ol" : "ul";
      return (
        <ListTag
          className={`flex flex-col gap-gutter-sm pl-gutter-lg font-body text-body-md text-light-on-surface max-w-prose ${
            block.ordered ? "list-decimal" : "list-disc"
          }`}
        >
          {block.items.map((item, index) => (
            <li key={`${index}-${item.slice(0, 24)}`} className="text-pretty">
              {t(item)}
            </li>
          ))}
        </ListTag>
      );
    }
    case "code":
      return <CodeBlock block={block} />;
    case "callout": {
      const tone = CALLOUT_TONE[block.tone];
      return (
        <aside className={`border rounded-md p-gutter-md md:p-gutter-lg flex items-start gap-gutter-sm ${tone.box}`}>
          <Icon name={tone.icon} className={`text-title-lg shrink-0 ${tone.accent}`} />
          <div className="flex flex-col gap-gutter-xs">
            <strong className={`font-title text-title-md ${tone.accent}`}>{t(block.title)}</strong>
            <p className="font-body text-body-md text-light-on-surface text-pretty">{t(block.text)}</p>
          </div>
        </aside>
      );
    }
    case "table":
      return (
        <div className="overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md">
          <table className="w-full min-w-[32rem] border-collapse text-left">
            <thead className="bg-light-surface-container-low">
              <tr>
                {block.head.map((cell) => (
                  <th
                    key={cell}
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider border-b border-light-outline-variant"
                  >
                    {t(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {block.rows.map((row, rowIndex) => (
                <tr key={`${rowIndex}-${row[0]}`}>
                  {row.map((cell, cellIndex) => (
                    <td
                      key={`${cellIndex}-${cell.slice(0, 24)}`}
                      className={`px-gutter-md py-gutter-sm align-top font-body text-body-md text-pretty ${
                        cellIndex === 0 ? "text-light-on-surface font-medium" : "text-light-on-surface-variant"
                      }`}
                    >
                      {t(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    default: {
      const unreachable: never = block;
      return unreachable;
    }
  }
}

function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  const { t } = useLang();
  return (
    <div className="flex flex-col gap-gutter-xs">
      <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">{t(kicker)}</span>
      <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">{t(title)}</h2>
    </div>
  );
}

function EntryPage() {
  const entry = Route.useLoaderData();
  const { t } = useLang();
  const sections = toc(entry, t);
  const [activeToc, setActiveToc] = useState(sections[0]?.id);
  const [copied, flashCopied] = useFlash(1800);

  return (
    <Shell active="sinteses" cmd={entry.sections ? sectionsCmd(entry.sections) : entry.steps ? ENTRY_CMD : undefined} footerBordered>
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24 flex flex-col gap-gutter-lg">
          <Link
            to="/"
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
          >
            <Icon name="arrow_back" className="text-title-md" />
            <span>{t("All summaries")}</span>
          </Link>

          {sections.length > 0 ? (
            <nav
              aria-label={t("Page contents")}
              className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
            >
              <span className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">{t("On this page")}</span>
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
              <span className="font-mono text-label-sm text-light-on-surface-variant">{t("STAGE")}</span>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">
                <Icon name={STAGE_ICON[entry.stage ?? "Semente"]} className="text-label-lg" />
                {t(STAGE_EN[entry.stage ?? "Semente"])}
              </span>
            </div>
            <div className="pt-gutter-xs border-t border-light-outline-variant flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm text-light-on-surface-variant">{t("SOURCE")}</span>
              <span className="font-mono text-label-sm text-light-on-surface break-all">{t(entry.origin ?? entry.source)}</span>
            </div>
            {entry.facts?.map((fact) => (
              <div
                key={fact.label}
                className="pt-gutter-xs border-t border-light-outline-variant flex items-center justify-between gap-gutter-xs"
              >
                <span className="font-mono text-label-sm text-light-on-surface-variant">{t(fact.label)}</span>
                <span className="font-mono text-label-sm text-light-on-surface tabular-nums">{t(fact.value)}</span>
              </div>
            ))}
            {entry.references && entry.references.length > 0 ? (
              <div className="pt-gutter-xs border-t border-light-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-mono text-label-sm text-light-on-surface-variant">{t("REFERENCES")}</span>
                <ul className="flex flex-col gap-gutter-xs">
                  {entry.references.map((ref) => (
                    <li key={ref.url}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-gutter-xs font-mono text-label-sm text-light-primary hover:text-light-secondary transition-colors duration-state-change"
                      >
                        <span>{t(ref.label)}</span>
                        <Icon name="north_east" className="text-label-lg shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <ReadingModeSwitch />
          </div>
        </aside>

        <article className="lg:col-span-9 flex flex-col gap-gutter-xl">
          <header className="flex flex-col gap-gutter-md pb-gutter-xl border-b border-light-outline-variant">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">
                {t(entry.kicker ?? (entry.status === "soon" ? "Coming soon" : "Summary"))}
              </span>
              <span className="text-light-outline-variant" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-label-sm text-light-on-surface-variant">{entry.source}</span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">{t(entry.title)}</h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">{t(entry.lead ?? entry.excerpt)}</p>

            {entry.quote ? (
              <blockquote className="my-gutter-sm py-gutter-lg border-y border-light-outline-variant">
                <p className="font-headline italic text-headline-md text-light-on-surface text-pretty max-w-prose">“{t(entry.quote)}”</p>
              </blockquote>
            ) : null}
          </header>

          {entry.sections?.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 flex flex-col gap-gutter-lg pb-gutter-xl border-b border-light-outline-variant"
            >
              <SectionHeading kicker={section.kicker} title={section.title} />
              {section.blocks.map((block, index) => (
                <SectionBlock key={`${section.id}-${index}`} block={block} />
              ))}
            </section>
          ))}

          {entry.steps ? (
            <section id="loop" className="scroll-mt-24 flex flex-col gap-gutter-lg pb-gutter-xl border-b border-light-outline-variant">
              <SectionHeading kicker="Workflow" title={entry.stepsTitle ?? "The 6-Step Workflow"} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
                {entry.steps.map((step, index) => (
                  <div
                    key={step.title}
                    className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md card-lift p-gutter-lg flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-label-sm text-light-secondary">
                        {t("STEP")} {index + 1}
                      </span>
                      <Icon name={step.icon} className="text-title-md text-light-on-surface-variant" />
                    </div>
                    <h3 className="font-headline text-headline-md text-light-on-surface">{t(step.title)}</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{t(step.body)}</p>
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
                          <strong>{t(rule.label)}</strong> {t(rule.text)}{" "}
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}

          {entry.dos && entry.donts ? (
            <section id="dos-donts" className="scroll-mt-24 flex flex-col gap-gutter-lg pb-gutter-xl border-b border-light-outline-variant">
              <SectionHeading kicker="Good Habits" title="What works & what to avoid" />
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant">
                <div className="p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex items-center gap-gutter-xs pb-gutter-sm border-b border-light-outline-variant">
                    <Icon name="check_circle" className="text-title-md text-light-primary" />
                    <h3 className="font-title text-title-lg text-light-primary">{t("What works")}</h3>
                  </div>
                  <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface">
                    {entry.dos.map((item) => (
                      <li key={item} className="flex items-start gap-gutter-sm">
                        <Icon name="check" className="text-label-lg text-light-primary mt-1 shrink-0" />
                        <span>{t(item)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-gutter-lg flex flex-col gap-gutter-md bg-light-surface-container-low">
                  <div className="flex items-center gap-gutter-xs pb-gutter-sm border-b border-light-outline-variant">
                    <Icon name="cancel" className="text-title-md text-light-error" />
                    <h3 className="font-title text-title-lg text-light-error">{t("What to avoid")}</h3>
                  </div>
                  <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
                    {entry.donts.map((item) => (
                      <li key={item} className="flex items-start gap-gutter-sm">
                        <Icon name="close" className="text-label-lg text-light-error mt-1 shrink-0" />
                        <span>{t(item)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          ) : null}

          {entry.body ? (
            <section id="key-points" className="scroll-mt-24 flex flex-col gap-gutter-lg pb-gutter-xl border-b border-light-outline-variant">
              <SectionHeading kicker="Summary" title="Key points" />
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md md:p-gutter-lg">
                <p className="font-body text-body-md text-light-on-surface whitespace-pre-line text-pretty">{entry.body}</p>
              </div>
            </section>
          ) : null}

          {entry.findings ? (
            <section id="findings" className="scroll-mt-24 flex flex-col gap-gutter-lg pb-gutter-xl border-b border-light-outline-variant">
              <SectionHeading kicker="Takeaways" title="Key takeaways" />
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
                {entry.findings.map((item) => (
                  <div key={item.label} className="p-gutter-md md:p-gutter-lg flex items-start gap-gutter-md">
                    <span className="font-mono text-label-sm text-light-secondary mt-1 shrink-0 tabular-nums">{t(item.label)}</span>
                    <p className="font-body text-body-md text-light-on-surface text-pretty">{t(item.text)}</p>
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
                  className="scroll-mt-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-headline text-headline-md text-light-on-surface">{t("Ready-to-use skills")}</h2>
                    <span className="font-mono text-label-sm text-light-secondary" aria-live="polite">
                      {copied ? `${t("Copied")}: /${copied}` : t("Click to copy")}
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
                  id="books"
                  className="scroll-mt-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <h2 className="font-headline text-headline-md text-light-on-surface">{t("Recommended reading")}</h2>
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
  const { t } = useLang();
  return (
    <Shell active="sinteses">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-section flex flex-col items-start gap-gutter-md">
        <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">404</span>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface">{t("Summary not found")}</h1>
        <Link
          to="/"
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-light-secondary transition-colors duration-state-change"
        >
          <Icon name="arrow_back" className="text-title-md" />
          <span>{t("Back to home")}</span>
        </Link>
      </div>
    </Shell>
  );
}
