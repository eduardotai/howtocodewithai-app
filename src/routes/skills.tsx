import { createFileRoute } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { FilterChips } from "@/components/catalog";
import { SkillCard, SkillsLayout } from "@/components/skill-card";
import { useFlash } from "@/components/shell";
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
  const options = skillCatOptions(skills);

  return (
    <SkillsLayout heroExtra={<FilterChips label="Filter prompts by stage" value={cat} onChange={setCat} options={options} />}>
      {skills
        .filter((skill) => cat === "todas" || skill.cat === cat)
        .map((skill) => (
          <SkillCard key={skill.cmd} skill={skill} copied={copied} onCopy={flashCopied} />
        ))}
    </SkillsLayout>
  );
}
