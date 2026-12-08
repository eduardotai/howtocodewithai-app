/**
 * Server-rendered SEO / share tags for HowToCodeWithAI.
 *
 * Why this lives in route `head()` instead of server/middleware/grok-pwa.ts:
 * that middleware is Nitro/h3 (Vercel path). This app's vite.config.ts uses
 * @cloudflare/vite-plugin, so the Worker never loads it. TanStack Start's
 * `head()` is serialized into the SSR HTML that crawlers and social bots see.
 *
 * Language: EN/PT-BR is a client-only toggle (localStorage + <html data-lang>).
 * SSR always renders English (`useLang` server snapshot is "en"). There is no
 * /pt URL or ?lang= query, so Google cannot be given a distinct PT-BR URL.
 * We therefore:
 *   - canonical + hreflang="en" + hreflang="x-default" on the same URL
 *   - og:locale=en_US (what bots actually receive)
 *   - og:locale:alternate=pt_BR (UI can switch to Portuguese)
 * We do not emit hreflang="pt-BR" pointing at the same URL — Google requires
 * unique URLs per language version.
 */
import { entries } from "./entries.ts";

export const SITE_ORIGIN = "https://howtocodewithai.app";
export const SITE_NAME = "HowToCodeWithAI";
export const OG_IMAGE = `${SITE_ORIGIN}/og.jpg`;
export const OG_IMAGE_WIDTH = "1200";
export const OG_IMAGE_HEIGHT = "630";

export const DEFAULT_DESCRIPTION =
  "Practical guides and summaries on coding with AI — clear enough for beginners, useful enough for experienced developers.";

export type SeoPage = {
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
  robots?: string;
};

export const PAGES = {
  home: {
    path: "/",
    title: "HowToCodeWithAI — Practical guides on coding with AI",
    description: DEFAULT_DESCRIPTION,
  },
  fontes: {
    path: "/fontes",
    title: "Sources — HowToCodeWithAI",
    description:
      "Where our summaries come from. Podcasts, interviews, articles, research, books, and prompt libraries — turned into short, practical reads twice a week.",
  },
  skills: {
    path: "/skills",
    title: "Prompts & Skills — HowToCodeWithAI",
    description:
      "Ready-to-use prompts for every step of coding with AI. Copy six prompts adapted from the Matt Pocock × NetworkChuck workflow.",
  },
  jardim: {
    path: "/jardim",
    title: "Field Notes — HowToCodeWithAI",
    description:
      "Ideas and practical notes organized by how tested they are — from early seeds to core guides proven in real projects.",
  },
  editorial: {
    path: "/editorial",
    title: "Editorial Panel — HowToCodeWithAI",
    description: "Editor-only area. Nothing is published without approval.",
    robots: "noindex, nofollow",
  },
} as const satisfies Record<string, SeoPage>;

export function canonicalUrl(path: string): string {
  if (path === "/") return `${SITE_ORIGIN}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_ORIGIN}${normalized.replace(/\/+$/, "")}`;
}

export function seoHead(page: SeoPage) {
  const url = canonicalUrl(page.path);
  const type = page.type ?? "website";
  const meta: Array<Record<string, string>> = [
    { title: page.title },
    { name: "description", content: page.description },
    { property: "og:title", content: page.title },
    { property: "og:description", content: page.description },
    { property: "og:type", content: type },
    { property: "og:url", content: url },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "en_US" },
    { property: "og:locale:alternate", content: "pt_BR" },
    { property: "og:image", content: OG_IMAGE },
    { property: "og:image:width", content: OG_IMAGE_WIDTH },
    { property: "og:image:height", content: OG_IMAGE_HEIGHT },
    { property: "og:image:alt", content: page.title },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: page.title },
    { name: "twitter:description", content: page.description },
    { name: "twitter:image", content: OG_IMAGE },
    { name: "twitter:image:alt", content: page.title },
  ];
  if (page.robots) meta.push({ name: "robots", content: page.robots });
  return {
    meta,
    links: [
      { rel: "canonical", href: url },
      { rel: "alternate", hreflang: "en", href: url },
      { rel: "alternate", hreflang: "x-default", href: url },
    ],
  };
}

export function entrySeo(entry: { slug: string; title: string; excerpt: string }): ReturnType<typeof seoHead> {
  return seoHead({
    path: `/entries/${entry.slug}`,
    title: `${entry.title} — ${SITE_NAME}`,
    description: entry.excerpt,
    type: "article",
  });
}

const STATIC_PUBLIC_PATHS = ["/", "/fontes", "/skills", "/jardim"] as const;

/** Public URLs for sitemap.xml. Extra slugs are approved editorial drafts not in entries.ts. */
export function publicSitemapPaths(extraSlugs: string[] = []): string[] {
  const slugs = new Set(entries.map((entry) => entry.slug));
  for (const slug of extraSlugs) {
    const trimmed = slug.trim();
    if (trimmed) slugs.add(trimmed);
  }
  return [...STATIC_PUBLIC_PATHS, ...[...slugs].sort().map((slug) => `/entries/${slug}`)];
}

export function sitemapXml(paths: string[] = publicSitemapPaths()): string {
  const urls = paths
    .map((path) => `  <url>\n    <loc>${escapeXml(canonicalUrl(path))}</loc>\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function robotsTxt(): string {
  return `User-agent: *
Allow: /
Disallow: /editorial
Disallow: /editorial/
Disallow: /api/

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
}

function escapeXml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
