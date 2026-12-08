import { createFileRoute } from "@tanstack/react-router";
import { listPublished } from "@/lib/drafts";
import { publicSitemapPaths, sitemapXml } from "@/lib/seo";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const slugs = (await listPublished()).map((entry) => entry.slug);
        return new Response(sitemapXml(publicSitemapPaths(slugs)), {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
