import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CatalogHero, FilterChips } from "@/components/catalog";
import { Shell, copyText, useFlash, type CmdConfig } from "@/components/shell";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/skills")({
  head: () => ({ meta: [{ title: "Skills — howtocodewithai.app" }] }),
  component: Skills,
});

type Cat = "todas" | "planejamento" | "execucao" | "revisao";

const CATS: { key: Cat; label: string }[] = [
  { key: "todas", label: "All (6)" },
  { key: "planejamento", label: "Planning" },
  { key: "execucao", label: "Execution" },
  { key: "revisao", label: "Review & Retro" },
];

const CAT_LABEL: Record<Cat, string> = {
  todas: "",
  planejamento: "Planning",
  execucao: "Execution",
  revisao: "Review & Retro",
};

const SKILLS: { cmd: string; cat: Cat; title: string; body: string; prompt: string; step: string }[] = [
  {
    cmd: "/grill-with-docs",
    cat: "planejamento",
    title: "Alignment with Docs and ADRs",
    body: "Forces the agent to read the glossary and architecture decisions before suggesting any code.",
    prompt: "Read docs/glossary.md and docs/adr/*.md. Ask about ambiguities before proposing a plan or code.",
    step: "Loop step 1",
  },
  {
    cmd: "/to-spec",
    cat: "planejamento",
    title: "Conversation to Spec",
    body: "Consolidates decisions into a Markdown contract with acceptance criteria and explicit out-of-scope items.",
    prompt: "Turn our discussion into spec.md with: Goal, Acceptance Criteria, Out of Scope and Risks.",
    step: "Loop step 2",
  },
  {
    cmd: "/implement-spec",
    cat: "execucao",
    title: "Implementation in the Smart Zone",
    body: "Runs a single ticket in a dedicated worktree, keeping context under 150k tokens.",
    prompt: "Implement only Ticket #2 from spec.md. Do not touch modules outside the scope and validate with the interface tests.",
    step: "Steps 3 and 4",
  },
  {
    cmd: "/code-review",
    cat: "revisao",
    title: "Review by Merge Danger",
    body: "Classifies changes by reversibility (one-way vs two-way door) and blast radius.",
    prompt: "Review this diff focusing on: 1) irreversible decisions (DB/public API), 2) blast radius and 3) deviations from spec.md.",
    step: "Loop step 5",
  },
  {
    cmd: "/retro",
    cat: "revisao",
    title: "Recurring Error to Rule",
    body: "Turns repeated failures into lint rules, stricter types or permanent tests in the repo.",
    prompt: "Based on this PR's comments, propose an ESLint rule, TypeScript type or test that keeps the error from coming back.",
    step: "Loop step 6",
  },
  {
    cmd: "/improve-codebase-architecture",
    cat: "execucao",
    title: "Deep Modules",
    body: "Finds shallow, tangled modules to consolidate them behind a narrow, testable interface.",
    prompt: "Map where there is excessive coupling in this folder and suggest how to merge it into a deep module with a minimal interface.",
    step: "Long-term Health",
  },
];

const SKILLS_CMD: CmdConfig = {
  placeholder: "Search skills or entries...",
  heading: "QUICK NAVIGATION",
  links: [
    { label: "Home Hub", meta: "Home", to: "/" },
    { label: "How to really code with AI", meta: "Evergreen", accent: true, to: "/entries/$slug", params: { slug: "matt-pocock-networkchuck" } },
    { label: "Digital Garden", meta: "Notes", to: "/jardim" },
  ],
};

function Skills() {
  const [cat, setCat] = useState<Cat>("todas");
  const [copied, flashCopied] = useFlash();
  const { t } = useLang();

  return (
    <Shell active="skills" cmd={SKILLS_CMD} footerBordered>
      <CatalogHero
        kicker="Repository Skills & Prompts"
        title="Reusable commands for every step of the cycle."
        lead="Copy the structured prompts from the six core skills used in the Matt Pocock × NetworkChuck method to keep code readable in the long run."
      >
        <FilterChips label="Filter skills by phase" value={cat} onChange={setCat} options={CATS} />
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
                    <span className="font-mono text-label-sm text-light-on-surface-variant shrink-0">{t(CAT_LABEL[skill.cat])}</span>
                  </header>
                  <h2 className="font-headline text-headline-md text-light-on-surface">{t(skill.title)}</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{t(skill.body)}</p>
                  <pre className="font-mono text-mono-md text-light-on-surface bg-light-surface-container-low p-gutter-md rounded border border-light-outline-variant whitespace-pre-wrap">
                    {t(skill.prompt)}
                  </pre>
                </div>
                <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-label-sm text-light-on-surface-variant">{t(skill.step)}</span>
                  <button
                    type="button"
                    onClick={() => {
                      copyText(t(skill.prompt));
                      flashCopied(skill.cmd);
                    }}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change"
                  >
                    <span className="font-label text-label-lg">{t(copied === skill.cmd ? "Copied!" : "Copy prompt")}</span>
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
