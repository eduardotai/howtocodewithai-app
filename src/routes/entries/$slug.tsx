import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { EntryView } from "@/components/entry-view";
import { Icon, Shell } from "@/components/shell";
import { getPublished } from "@/lib/drafts";
import { useLang } from "@/lib/i18n";
import { entrySeo } from "@/lib/seo";
import type { Entry } from "@/lib/taxonomy";

export const Route = createFileRoute("/entries/$slug")({
  loader: async ({ params }): Promise<Entry> => {
    const entry = await getPublished({ data: { slug: params.slug } });
    if (!entry) throw notFound();
    return entry;
  },
  head: ({ loaderData }) => (loaderData ? entrySeo(loaderData) : {}),
  notFoundComponent: NotFoundEntry,
  component: EntryPage,
});

function EntryPage() {
  const entry = Route.useLoaderData();
  return <EntryView entry={entry} />;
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
