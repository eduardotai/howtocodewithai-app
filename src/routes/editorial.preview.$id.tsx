import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { EntryView } from "@/components/entry-view";
import { Icon, Shell } from "@/components/shell";
import { SkillCard, SkillsLayout } from "@/components/skill-card";
import { DRAFT_PREVIEW_HEADERS, type DraftPreview } from "@/lib/draft-preview";
import { getDraftPreview } from "@/lib/drafts-admin";
import type { DraftStatus } from "@/lib/drafts";
import { useLang } from "@/lib/i18n";
import { PAGES, seoHead } from "@/lib/seo";

const STATUS_LABEL: Record<DraftStatus, string> = {
  pendente: "AWAITING REVIEW",
  aprovado: "APPROVED & PUBLISHED",
  recusado: "REJECTED",
};

export const Route = createFileRoute("/editorial/preview/$id")({
  headers: () => DRAFT_PREVIEW_HEADERS,
  head: ({ params }) =>
    seoHead({
      path: `/editorial/preview/${params.id}`,
      title: PAGES.editorial.title,
      description: PAGES.editorial.description,
      robots: PAGES.editorial.robots,
    }),
  loader: async ({ params }): Promise<DraftPreview> => {
    const preview = await getDraftPreview({ data: { id: params.id } });
    if (!preview) throw notFound({ headers: DRAFT_PREVIEW_HEADERS });
    return preview;
  },
  notFoundComponent: PreviewNotFound,
  component: DraftPreviewPage,
});

function DraftPreviewPage() {
  const preview = Route.useLoaderData() as DraftPreview;
  return (
    <>
      <PreviewBanner status={preview.status} slug={preview.slug} url={preview.url} />
      {preview.kind === "skill" ? (
        <SkillsLayout>
          <SkillCard skill={preview.skill} />
        </SkillsLayout>
      ) : (
        <EntryView entry={preview.entry} />
      )}
    </>
  );
}

function PreviewBanner({ status, slug, url }: { status: DraftStatus; slug: string; url: string }) {
  const { t } = useLang();
  return (
    <div className="bg-light-secondary-container border-b border-light-outline-variant">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-sm min-w-0">
          <span className="font-mono text-label-sm text-light-on-secondary-container uppercase tracking-wider">
            {t("PREVIEW, not published")}
          </span>
          <span className="text-light-outline-variant hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-label-sm text-light-on-secondary-container">{t(STATUS_LABEL[status])}</span>
          <span className="text-light-outline-variant hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-label-sm text-light-on-surface break-all">
            {slug} → {url}
          </span>
        </div>
        <Link
          to="/editorial"
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-light-secondary shrink-0"
        >
          <Icon name="arrow_back" className="text-title-md" />
          <span>{t("Back to editorial")}</span>
        </Link>
      </div>
    </div>
  );
}

function PreviewNotFound() {
  const { t } = useLang();
  return (
    <Shell>
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-section flex flex-col items-start gap-gutter-md">
        <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">404</span>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface">{t("Page not found")}</h1>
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
