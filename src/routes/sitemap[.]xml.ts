import { createFileRoute } from "@tanstack/react-router";
import { loadPublished } from "@/lib/drafts";
import { publicSitemapPaths, sitemapXml } from "@/lib/seo";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const extra = (await loadPublished()).map((draft) => draft.slug);
        return new Response(sitemapXml(publicSitemapPaths(extra)), {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
