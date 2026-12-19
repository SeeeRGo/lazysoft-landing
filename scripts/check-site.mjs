import { strict as assert } from "node:assert";
import { readFile, access } from "node:fs/promises";
import { join } from "node:path";

// Run against the static output inside the image. No external API or credentials needed.
const load = (path) => readFile(join("dist", path), "utf8");
const sitemap = await load("sitemap.xml");
const base = "https://lazysoft.ru";
const pages = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => {
  assert.equal(new URL(url).origin, base);
  return new URL(url).pathname;
}));
for (const path of ["/", "/articles/", "/about/", "/contact/", "/services/", "/sayt-po-idee/", "/apps/script-factory/"]) {
  assert(pages.has(path), path);
}
assert(!pages.has("/apps/"));
for (const path of ["/request/", "/request-admin/"]) {
  assert(!pages.has(path));
  assert.match(await load(path + "index.html"), /name="robots" content="noindex/);
}
for (const path of pages) {
  const page = await load(path + "index.html");
  assert(page.includes('rel="canonical" href="' + base + path + '"'), path);
  assert.match(page, /<title>[^<]+<\/title>/);
  assert(!page.includes('name="robots" content="noindex'), path);
}
const home = await load("index.html");
for (const id of ["beach", "cases", "tasks", "quality", "about", "contact"]) {
  assert(home.includes('id="' + id + '"'), id);
}
assert.equal(home.match(/<h1\b/g)?.length, 1);
assert(!home.includes("@@"));
assert(!home.includes("data:image/png;base64,"));
for (const [, url] of home.matchAll(/(?:href|src)="([/#][^"]+)"/g)) {
  if (url.startsWith("#")) {
    assert(home.includes('id="' + url.slice(1) + '"'), url);
  } else {
    await access(join("dist", url, url.endsWith("/") ? "index.html" : ""));
  }
}
console.log("Checked homepage assets, navigation, canonical URLs and", pages.size, "public pages");
