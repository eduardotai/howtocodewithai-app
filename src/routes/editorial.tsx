import { Outlet, createFileRoute } from "@tanstack/react-router";
import { PAGES, seoHead } from "@/lib/seo";

export const Route = createFileRoute("/editorial")({
  head: () => seoHead(PAGES.editorial),
  component: EditorialLayout,
});

function EditorialLayout() {
  return <Outlet />;
}
