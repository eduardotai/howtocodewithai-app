import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { loadPublished } = await import("@/lib/drafts");
        const { publicSitemapPaths, sitemapXml } = await import("@/lib/seo");
        const slugs = (await loadPublished()).map((entry) => entry.slug);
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
