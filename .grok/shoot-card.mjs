import { chromium } from "playwright";
import { pathToFileURL } from "node:url";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL("/workspace/.grok/og-card.html").href);
await page.screenshot({
  path: "/workspace/.grok/og.jpg.tmp",
  type: "jpeg",
  quality: 90,
});
await browser.close();
