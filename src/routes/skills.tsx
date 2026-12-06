import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CatalogHero, FilterChips } from "@/components/catalog";
import { Shell, copyText, useFlash, type CmdConfig } from "@/components/shell";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/skills")({
  head: () => ({ meta: [{ title: "Prompts & Skills — howtocodewithai.app" }] }),
  component: Skills,
});

type Cat = "todas" | "planejamento" | "execucao" | "revisao";

const CATS: { key: Cat; label: string }[] = [
  { key: "todas", label: "All (6)" },
  { key: "planejamento", label: "Planning" },
  { key: "execucao", label: "Building" },
  { key: "revisao", label: "Review & Improvement" },
];

const CAT_LABEL: Record<Cat, string> = {
  todas: "",
  planejamento: "Planning",
  execucao: "Building",
  revisao: "Review & Improvement",
};

const SKILLS: { cmd: string; cat: Cat; title: string; body: string; prompt: string; step: string }[] = [
  {
    cmd: "/grill-with-docs",
    cat: "planejamento",
    title: "Align before coding",
    body: "Gets the AI to read your project docs first and ask clarifying questions before writing any code.",
    prompt: "Read our project docs and decision notes (docs/glossary.md, docs/adr/*.md). Ask me about anything unclear before proposing a plan or code.",
    step: "Step 1",
  },
  {
    cmd: "/to-spec",
    cat: "planejamento",
    title: "Turn a chat into a clear plan",
    body: "Saves what you agreed on into a short plan listing the goal, what 'done' looks like, and what to leave out.",
    prompt: "Turn our discussion into a short spec.md with: Goal, What Done Looks Like, Out of Scope, and Risks.",
    step: "Step 2",
  },
  {
    cmd: "/implement-spec",
    cat: "execucao",
    title: "Build one small task at a time",
    body: "Keeps the AI focused on a single task so the conversation stays short and accurate (under ~150k tokens).",
    prompt: "Implement only Task #2 from spec.md. Don't change unrelated files, and verify your work with tests.",
    step: "Steps 3 & 4",
  },
  {
    cmd: "/code-review",
    cat: "revisao",
    title: "Review by risk, not line by line",
    body: "Spot changes that are hard to undo, see what else could break, and check that the result matches your plan.",
    prompt: "Review these changes focusing on: 1) hard-to-reverse decisions (database or public APIs), 2) what else in the app could break, and 3) anything that drifts from spec.md.",
    step: "Step 5",
  },
  {
    cmd: "/retro",
    cat: "revisao",
    title: "Turn recurring mistakes into rules",
    body: "Converts feedback from code reviews into automated checks — lint rules, types, or tests — so the same bug doesn't come back.",
    prompt: "Based on the review comments in this PR, suggest a linter rule, TypeScript check, or test that prevents this mistake from happening again.",
    step: "Step 6",
  },
  {
    cmd: "/improve-codebase-architecture",
    cat: "execucao",
    title: "Simplify tangled code",
    body: "Finds overly split, messy files and suggests how to group them behind a cleaner, easier-to-test interface.",
    prompt: "Look at this folder, point out where files are too tangled together, and suggest how to simplify them into a clean module with a small public interface.",
    step: "Code Health",
  },
];

const SKILLS_CMD: CmdConfig = {
  placeholder: "Search prompts, skills, or summaries...",
  heading: "QUICK LINKS",
  links: [
    { label: "Home", meta: "Start", to: "/" },
    { label: "How to really code with AI", meta: "Core guide", accent: true, to: "/entries/$slug", params: { slug: "matt-pocock-networkchuck" } },
    { label: "Field Notes", meta: "Notes", to: "/jardim" },
  ],
};

function Skills() {
  const [cat, setCat] = useState<Cat>("todas");
  const [copied, flashCopied] = useFlash();
  const { t } = useLang();

  return (
    <Shell active="skills" cmd={SKILLS_CMD} footerBordered>
      <CatalogHero
        kicker="Prompts & Skills"
        title="Ready-to-use prompts for every step of coding with AI."
        lead="Copy these six prompts — adapted from the Matt Pocock × NetworkChuck workflow — to plan better, avoid messy code, and catch bugs early."
      >
        <FilterChips label="Filter prompts by stage" value={cat} onChange={setCat} options={CATS} />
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
