import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const HTML_FILES = [
  "index.html",
  "systems/index.html",
  "windows-on-android/index.html",
  "mac-and-switch-2-on-android/index.html",
  "retro-consoles/index.html",
  "requirements/index.html",
  "faq/index.html",
  "terms/index.html",
  "404.html",
];

let failures = 0;
function fail(msg) {
  console.error("FAIL:", msg);
  failures++;
}

for (const rel of HTML_FILES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    fail(`Missing file: ${rel}`);
    continue;
  }
  const html = fs.readFileSync(full, "utf8");
  const is404 = rel === "404.html";

  // Check single H1
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) fail(`${rel}: expected 1 <h1>, found ${h1Count}`);

  // Title & meta description
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch) fail(`${rel}: missing <title>`);
  const descMatch = html.match(/<meta name="description" content="([^"]+)"/i);
  if (!descMatch) fail(`${rel}: missing meta description`);

  if (!is404) {
    if (!/<link rel="canonical" href="https:\/\/m4xmya\.github\.io\//i.test(html)) {
      fail(`${rel}: missing canonical link`);
    }
    if (!/<meta property="og:image" content="https:\/\/m4xmya\.github\.io\/assets\/img\/og-image\.jpg"/i.test(html)) {
      fail(`${rel}: missing og:image`);
    }
    if (!/<meta name="twitter:card" content="summary_large_image"/i.test(html)) {
      fail(`${rel}: missing twitter:card`);
    }
  }

  // Validate all JSON-LD blocks
  const jsonLdMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (!is404 && jsonLdMatches.length === 0) fail(`${rel}: missing JSON-LD schema`);
  for (const m of jsonLdMatches) {
    try {
      JSON.parse(m[1]);
    } catch (err) {
      fail(`${rel}: invalid JSON-LD (${err.message})`);
    }
  }

  // Verify local image paths & internal hrefs
  const dir = path.dirname(full);
  for (const m of html.matchAll(/\b(?:src|href)="([^"]+)"/gi)) {
    const val = m[1];
    if (!val || val.startsWith("http://") || val.startsWith("https://") || val.startsWith("#") || val.startsWith("mailto:")) {
      continue;
    }
    const clean = val.split("#")[0].split("?")[0];
    if (!clean) continue;
    let target = clean.startsWith("/")
      ? path.join(ROOT, clean.slice(1))
      : path.resolve(dir, clean);
    if (clean.endsWith("/") || (fs.existsSync(target) && fs.statSync(target).isDirectory())) {
      target = path.join(target, "index.html");
    }
    if (!fs.existsSync(target)) {
      fail(`${rel}: broken local asset/link "${val}" -> ${target}`);
    }
  }

  console.log(`OK: ${rel} (title=${titleMatch?.[1].length ?? 0}ch, desc=${descMatch?.[1].length ?? 0}ch, schemas=${jsonLdMatches.length})`);
}

// Verify sitemap.xml and robots.txt
const sitemapPath = path.join(ROOT, "sitemap.xml");
const robotsPath = path.join(ROOT, "robots.txt");
if (!fs.existsSync(sitemapPath)) fail("Missing sitemap.xml");
if (!fs.existsSync(robotsPath)) fail("Missing robots.txt");
if (!fs.existsSync(path.join(ROOT, ".nojekyll"))) fail("Missing .nojekyll");

if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, "utf8");
  const locs = [...xml.matchAll(/<loc>https:\/\/m4xmya\.github\.io(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  if (locs.length !== 8) fail(`sitemap.xml: expected 8 URLs, found ${locs.length}`);
  for (const route of locs) {
    const target = route === "/" ? path.join(ROOT, "index.html") : path.join(ROOT, route.slice(1), "index.html");
    if (!fs.existsSync(target)) fail(`sitemap.xml: missing page for ${route}`);
  }
  console.log(`OK: sitemap.xml (${locs.length} canonical routes verified)`);
}

if (failures > 0) {
  console.error(`\nVerification failed with ${failures} issue(s).`);
  process.exit(1);
}
console.log("\nAll SEO, JSON-LD, sitemap, and internal link checks passed!");
