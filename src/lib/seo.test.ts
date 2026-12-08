import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { entries } from "./entries.ts";
import {
  PAGES,
  SITE_ORIGIN,
  canonicalUrl,
  entrySeo,
  publicSitemapPaths,
  robotsTxt,
  seoHead,
  sitemapXml,
} from "./seo.ts";

describe("canonicalUrl", () => {
  it("uses the production origin and drops trailing slashes except home", () => {
    assert.equal(canonicalUrl("/"), `${SITE_ORIGIN}/`);
    assert.equal(canonicalUrl("/fontes"), `${SITE_ORIGIN}/fontes`);
    assert.equal(canonicalUrl("/fontes/"), `${SITE_ORIGIN}/fontes`);
    assert.equal(canonicalUrl("entries/x"), `${SITE_ORIGIN}/entries/x`);
  });
});

describe("seoHead", () => {
  it("emits title, description, canonical, hreflang, og, and twitter tags", () => {
    const head = seoHead(PAGES.home);
    const byName = Object.fromEntries(head.meta.filter((m) => m.name).map((m) => [m.name, m.content]));
    const byProperty = Object.fromEntries(
      head.meta.filter((m) => m.property).map((m) => [m.property, m.content]),
    );
    const title = head.meta.find((m) => m.title)?.title;
    assert.equal(title, PAGES.home.title);
    assert.equal(byName.description, PAGES.home.description);
    assert.equal(byName["twitter:card"], "summary_large_image");
    assert.equal(byName["twitter:image"], `${SITE_ORIGIN}/og.jpg`);
    assert.equal(byProperty["og:url"], `${SITE_ORIGIN}/`);
    assert.equal(byProperty["og:image"], `${SITE_ORIGIN}/og.jpg`);
    assert.equal(byProperty["og:locale"], "en_US");
    assert.equal(byProperty["og:locale:alternate"], "pt_BR");
    assert.equal(byProperty["og:type"], "website");
    assert.equal(head.links.find((l) => l.rel === "canonical")?.href, `${SITE_ORIGIN}/`);
    assert.equal(head.links.find((l) => l.hreflang === "en")?.href, `${SITE_ORIGIN}/`);
    assert.equal(head.links.find((l) => l.hreflang === "x-default")?.href, `${SITE_ORIGIN}/`);
    assert.equal(
      head.links.some((l) => l.hreflang === "pt-BR" || l.hreflang === "pt_BR"),
      false,
      "no hreflang for PT-BR: there is no distinct URL",
    );
  });

  it("marks the editorial panel noindex", () => {
    const head = seoHead(PAGES.editorial);
    assert.equal(head.meta.find((m) => m.name === "robots")?.content, "noindex, nofollow");
  });

  it("uses article type and excerpt for guides", () => {
    const entry = entries[0];
    assert.ok(entry);
    const head = entrySeo(entry);
    assert.equal(head.meta.find((m) => m.property === "og:type")?.content, "article");
    assert.equal(head.meta.find((m) => m.name === "description")?.content, entry.excerpt);
    assert.equal(
      head.links.find((l) => l.rel === "canonical")?.href,
      `${SITE_ORIGIN}/entries/${entry.slug}`,
    );
  });
});

describe("sitemapXml", () => {
  it("lists public routes and every guide, never editorial", () => {
    const extra = "approved-draft-from-d1";
    const paths = publicSitemapPaths([...entries.map((entry) => entry.slug), extra]);
    assert.deepEqual(
      ["/", "/fontes", "/skills", "/jardim"].every((path) => paths.includes(path)),
      true,
    );
    for (const entry of entries) {
      assert.ok(paths.includes(`/entries/${entry.slug}`), entry.slug);
    }
    assert.ok(paths.includes(`/entries/${extra}`));
    assert.equal(paths.includes("/editorial"), false);
    assert.equal(paths.some((path) => path.includes("/editorial/preview")), false);

    const xml = sitemapXml(paths);
    assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
    assert.match(xml, /<loc>https:\/\/howtocodewithai\.app\/<\/loc>/);
    assert.match(xml, /<loc>https:\/\/howtocodewithai\.app\/fontes<\/loc>/);
    assert.match(xml, /<loc>https:\/\/howtocodewithai\.app\/entries\/matt-pocock-networkchuck<\/loc>/);
    assert.doesNotMatch(xml, /editorial/);
  });
});

describe("robotsTxt", () => {
  it("allows crawling, blocks editorial, and points at the sitemap", () => {
    const txt = robotsTxt();
    assert.match(txt, /^User-agent: \*\nAllow: \/\n/);
    assert.match(txt, /Disallow: \/editorial\n/);
    assert.match(txt, /Sitemap: https:\/\/howtocodewithai\.app\/sitemap\.xml\n/);
  });
});
