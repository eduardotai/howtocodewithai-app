import type { ReactNode } from "react";
import { CatalogHero } from "@/components/catalog";
import { Shell, copyText, useFlash, type CmdConfig } from "@/components/shell";
import { useLang } from "@/lib/i18n";
import { SKILL_CATS, type Skill, type SkillCat } from "@/lib/skills";

export type { Skill, SkillCat };

const CAT_LABEL: Record<SkillCat, string> = Object.fromEntries(SKILL_CATS.map((item) => [item.key, item.label])) as Record<
  SkillCat,
  string
>;

export const SKILLS_CMD: CmdConfig = {
  placeholder: "Search prompts, skills, or summaries...",
  heading: "QUICK LINKS",
  links: [
    { label: "Home", meta: "Start", to: "/" },
    { label: "How to really code with AI", meta: "Core guide", accent: true, to: "/entries/$slug", params: { slug: "matt-pocock-networkchuck" } },
    { label: "Field Notes", meta: "Notes", to: "/jardim" },
  ],
};

/** Public /skills chrome: hero + card grid. `heroExtra` is the filter chips on the live page. */
export function SkillsLayout({ heroExtra, children }: { heroExtra?: ReactNode; children: ReactNode }) {
  return (
    <Shell active="skills" cmd={SKILLS_CMD} footerBordered>
      <CatalogHero
        kicker="Prompts & Skills"
        title="Ready-to-use prompts for every step of coding with AI."
        lead="Copy these six prompts — adapted from the Matt Pocock × NetworkChuck workflow — to plan better, avoid messy code, and catch bugs early."
      >
        {heroExtra ?? null}
      </CatalogHero>

      <section className="bg-light-surface-container-low">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">{children}</div>
        </div>
      </section>
    </Shell>
  );
}

export function SkillCard({
  skill,
  copied,
  onCopy,
}: {
  skill: Skill;
  copied?: string | null;
  onCopy?: (cmd: string) => void;
}) {
  const { t } = useLang();
  const [localCopied, flashLocal] = useFlash();
  const shown = copied !== undefined ? copied : localCopied;
  const flash = onCopy ?? flashLocal;

  return (
    <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md card-lift p-gutter-lg flex flex-col justify-between gap-gutter-md">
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
            flash(skill.cmd);
          }}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change"
        >
          <span className="font-label text-label-lg">{t(shown === skill.cmd ? "Copied!" : "Copy prompt")}</span>
        </button>
      </footer>
    </article>
  );
}
