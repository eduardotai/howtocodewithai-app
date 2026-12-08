import { createFileRoute } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { CatalogHero, FilterChips } from "@/components/catalog";
import { Shell, copyText, useFlash, type CmdConfig } from "@/components/shell";
import { listPublishedSkills } from "@/lib/drafts";
import { useLang } from "@/lib/i18n";
import { PAGES, seoHead } from "@/lib/seo";
import { SKILL_CATS, countSkillsByCat, type Skill, type SkillCat } from "@/lib/skills";

export const Route = createFileRoute("/skills")({
  head: () => seoHead(PAGES.skills),
  loader: () => listPublishedSkills(),
  component: Skills,
});

type Cat = "todas" | SkillCat;

const CAT_LABEL: Record<SkillCat, string> = Object.fromEntries(SKILL_CATS.map((item) => [item.key, item.label])) as Record<
  SkillCat,
  string
>;

const SKILLS_CMD: CmdConfig = {
  placeholder: "Search prompts, skills, or summaries...",
  heading: "QUICK LINKS",
  links: [
    { label: "Home", meta: "Start", to: "/" },
    { label: "How to really code with AI", meta: "Core guide", accent: true, to: "/entries/$slug", params: { slug: "matt-pocock-networkchuck" } },
    { label: "Field Notes", meta: "Notes", to: "/jardim" },
  ],
};

function ChipCountLabel({ text, count }: { text: string; count: number }) {
  const { t } = useLang();
  return (
    <>
      {t(text)} ({count})
    </>
  );
}

function skillCatOptions(skills: Skill[]): { key: Cat; label: ReactNode }[] {
  const { total, byCat } = countSkillsByCat(skills);
  return [
    { key: "todas", label: <ChipCountLabel text="All" count={total} /> },
    ...SKILL_CATS.map((item) => ({
      key: item.key as Cat,
      label: <ChipCountLabel text={item.label} count={byCat[item.key]} />,
    })),
  ];
}

function Skills() {
  const skills = Route.useLoaderData();
  const [cat, setCat] = useState<Cat>("todas");
  const [copied, flashCopied] = useFlash();
  const { t } = useLang();
  const options = skillCatOptions(skills);

  return (
    <Shell active="skills" cmd={SKILLS_CMD} footerBordered>
      <CatalogHero
        kicker="Prompts & Skills"
        title="Ready-to-use prompts for every step of coding with AI."
        lead="Copy these six prompts — adapted from the Matt Pocock × NetworkChuck workflow — to plan better, avoid messy code, and catch bugs early."
      >
        <FilterChips label="Filter prompts by stage" value={cat} onChange={setCat} options={options} />
      </CatalogHero>

      <section className="bg-light-surface-container-low">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            {skills.filter((skill) => cat === "todas" || skill.cat === cat).map((skill) => (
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
