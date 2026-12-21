import { strict as assert } from "node:assert";
import { readFile, access, stat } from "node:fs/promises";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { once } from "node:events";
import { server } from "../server.mjs";
import { defaultLandscape, landscapeSwitchEnabled } from "../src/data/landscape.ts";

// Run against the static output inside the image. No external API or credentials needed.
const load = (path) => readFile(join("dist", path), "utf8");
const sitemap = await load("sitemap.xml");
const base = "https://lazysoft.ru";
const robots = await load("robots.txt");
assert.match(robots, /^User-agent: \*\s+Allow: \/\s*$/m);
assert(robots.includes("Sitemap: " + base + "/sitemap.xml"));
const pages = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => {
  assert.equal(new URL(url).origin, base);
  return new URL(url).pathname;
}));
for (const path of ["/", "/articles/", "/about/", "/contact/", "/services/", "/projects/"]) {
  assert(pages.has(path), path);
}
assert(!pages.has("/apps/"));
assert(!pages.has("/apps/script-factory/"));
const directions = [
  "/services/websites/", "/services/web-apps/", "/mobile-app-development/",
  "/services/business-automation/", "/crm-automation/", "/services/ai/",
  "/services/mvp/", "/services/browser-extensions/",
];
const directory = await load("services/index.html");
const solutions = ["ecommerce", "construction", "logistics", "small-business", "startups", "experts"];
const map = await load("solutions/index.html");
const contact = await load("contact/index.html");
for (const mode of ["pixel", "real"]) {
  const image = "/responsive/" + mode + "-radio-960.webp";
  assert(contact.includes(image) && contact.includes("/coast/" + mode + "-radio.webp"), mode);
  assert((await stat("dist" + image)).size < 80 * 1024, image);
}
assert.match(contact, /id="chat"[^>]+href="https:\/\/t\.me\/SeeeRGo88"/);
assert.match(contact, /id="email"[^>]+href="mailto:hello@lazysoft\.ru"/);
assert(contact.includes('id="topic"') && contact.includes('aria-describedby="hint"'));
const topics = [...contact.matchAll(/<option value="((?:project|service|solution)=[^"]+)" data-prompt="[^"]+">/g)]
  .map(match => match[1]);
assert.equal(new Set(topics).size, topics.length);
const journal = await load("articles/index.html");
for (const mode of ["pixel", "real"]) {
  for (const width of [720, 960]) {
    const url = "/responsive/" + mode + "-journal-" + width + ".webp";
    assert((await stat("dist" + url)).size < (width === 720 ? 55 : 80) * 1024, url);
  }
}
const jsonLd = html => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const person = jsonLd(contact).find(item => item["@type"] === "ContactPage")?.mainEntity;
assert.equal(person?.name, "Сергей Мизин");
assert.equal(person?.email, "hello@lazysoft.ru");
const collection = jsonLd(journal).find(item => item["@type"] === "CollectionPage");
const guides = collection.mainEntity.itemListElement.map(item => new URL(item.url).pathname);
assert.deepEqual(new Set(guides), new Set([...pages].filter(path => /^\/articles\/.+\/$/.test(path))));
const archive = jsonLd(journal).find(item => item["@type"] === "ItemList");
const publications = new Set(archive.itemListElement.map(item => item.url));
assert(publications.size >= 6);
for (const url of publications) {
  assert.match(url, /^https:\/\/habr\.com\/ru\/articles\/\d+\/$/);
  assert(journal.includes('href="' + url + '"'), url);
}
for (const [slug, service, example] of [
  ["first-automation", "business-automation", "time-calc"],
  ["first-version", "mvp", "scope"],
  ["ai-checks", "ai", "answer-check"],
]) {
  const path = "/articles/" + slug + "/";
  const article = await load(path + "index.html");
  assert(guides.includes(path) && journal.includes('href="' + path + '"'), path);
  assert(article.includes('class="worksheet ' + example + '"'), path);
  assert(article.includes('property="og:type" content="article"'), path);
  const data = jsonLd(article).find(item => item["@type"] === "Article");
  assert.equal(data.url, base + path);
  assert.equal(data.author.name, "Сергей Мизин");
  const direction = "/services/" + service + "/";
  assert((await load(direction + "index.html")).includes('href="' + path + '"'), direction);
  assert(article.includes('href="' + direction + '"'), path);
  assert(article.includes('href="/contact/?service=' + service + '"'), path);
  for (const [, id] of article.matchAll(/href="#([^"]+)"/g)) {
    assert(article.includes('id="' + id + '"'), path + "#" + id);
  }
}
const about = await load("about/index.html");
for (const part of ["work", "contact"]) {
  assert(about.includes('href="#' + part + '"') && about.includes('id="' + part + '"'), "/about/#" + part);
}
for (const revision of ["initial-report", "revised-report"]) {
  assert(about.includes('id="' + revision + '"') && about.includes('for="' + revision + '"'), revision);
}
const aboutData = jsonLd(about);
assert.equal(aboutData.find(value => value["@type"] === "AboutPage")?.mainEntity?.name, "Сергей Мизин");
const projectIndex = await load("projects/index.html");
for (const mode of ["pixel", "real"]) {
  for (const width of [512, 896]) {
    const url = "/responsive/" + mode + "-sub-" + width + ".webp";
    assert(projectIndex.includes(url), url);
    assert((await stat("dist" + url)).size < (width === 512 ? 55 : 115) * 1024, url);
  }
}
const cases = [["script-factory", "business-automation"], ["ai-consultant", "ai"]];
assert.deepEqual(new Set(topics), new Set([
  ...cases.map(([slug]) => "project=" + slug),
  ...solutions.map(slug => "solution=" + slug),
  ...directions.map(path => "service=" + path.split("/").at(-2)),
]));
for (const [slug, service] of cases) {
  const path = "/projects/" + slug + "/";
  const page = await load(path + "index.html");
  assert(pages.has(path), path);
  for (const html of [projectIndex, about, await load("index.html"), await load("services/" + service + "/index.html")]) {
    assert(html.includes('href="' + path + '"'), path);
  }
  assert.equal(page.match(/<h1\b/g)?.length, 1, path);
  assert(page.includes('href="/contact/?project=' + slug + '"'), path);
  assert(page.includes('href="/services/' + service + '/"'), path);
  assert(contact.includes('value="project=' + slug + '"'), path);
  assert(!page.includes(".containers.yandexcloud.net"), path);
}
assert(pages.has("/solutions/"));
assert(directory.includes('href="/solutions/"'));
for (const slug of solutions) {
  const path = "/solutions/" + slug + "/";
  const page = await load(path + "index.html");
  assert(pages.has(path) && map.includes('href="' + path + '"'), path);
  assert(page.includes('href="/contact/?solution=' + slug + '"'), path);
  assert(contact.includes('value="solution=' + slug + '"'), slug);
  assert.equal(page.match(/<h1\b/g)?.length, 1, path);
  assert(page.includes('id="branch-0"') && page.includes('id="branch-1"'), path);
  const related = directions.filter(url => page.includes('href="' + url + '"'));
  assert(related.length > 0, path);
  for (const url of related) {
    const service = await load(url + "index.html");
    assert(service.includes('href="' + path + '"'), url + " → " + path);
  }
}
for (const path of directions) {
  assert(pages.has(path), path);
  assert(directory.includes('href="' + path + '"'), path);
}
for (const path of ["/request/", "/request-admin/", "/sayt-po-idee/", "/mvp-za-3-dnya/"]) {
  assert(!pages.has(path));
  await assert.rejects(access(join("dist", path, "index.html")), {code:"ENOENT"});
}
const metrika = /mc\.yandex\.(?:ru|com)|__YANDEX_METRIKA_ID__|metrika\/tag\.js/i;
const checkFooter = (page, path) => {
  const footer = page.match(/<footer class="night-footer"[^>]*>([\s\S]*?)<\/footer>/)?.[1];
  assert(footer?.includes('class="night-scene"'), path);
  for (const target of ["/services/", "/solutions/", "/projects/", "/about/", "/articles/",
    "https://github.com/SeeeRGo/", "https://habr.com/ru/users/SeeeRgo/articles/",
    "mailto:hello@lazysoft.ru", "https://t.me/SeeeRGo88", path === "/" ? "#beach" : "#top"]) {
    assert(footer.includes('href="' + target + '"'), path + " footer → " + target);
  }
  const contactTarget = page.match(/class="write(?: btn)?" href="([^"]+)"/)?.[1];
  assert(contactTarget && footer.includes('href="' + contactTarget + '">Контакты</a>'), path + " contact");
  assert.match(footer, /ИП Мизин Сергей Юрьевич.*ИНН \d{12}.*ОГРНИП \d{15}/s, path);
  assert(!footer.includes('href="/apps/'), path);
};
for (const mode of ["pixel", "real"]) {
  for (const width of [720, 1088]) {
    const url = "/responsive/" + mode + "-hammock-" + width + ".webp";
    assert(contact.includes(url), url);
    assert((await stat("dist" + url)).size < (width === 720 ? 65 : 115) * 1024, url);
  }
}
const checkLandscape = (page, path) => {
  assert(page.includes('data-landscape="' + defaultLandscape + '"'), path);
  assert.equal(page.includes('aria-label="Стиль сайта"'), landscapeSwitchEnabled, path);
  if (!landscapeSwitchEnabled) {
    assert.doesNotMatch(page, /aria-keyshortcuts="[12]"|id="stylebar"|data-mode="pixel"|>8 бит</, path);
    assert.doesNotMatch(page, /<meta [^>]+content="[^"]*\/pixel-|localStorage\.getItem\("lazysoft\.landscape"\)/, path);
    if (path === "/") {
      assert.match(page, /<body [^>]*data-look="hybrid"/);
      assert.match(page, /<link [^>]*imagesrcset="\/responsive\/real-palm-/);
      assert.doesNotMatch(page, /pixel-palm-/);
    }
  }
};
const notFound = await load("404.html");
checkLandscape(notFound, "404.html");
assert.doesNotMatch(notFound, metrika, "404.html");
checkFooter(notFound, "404.html");
const titles = new Set();
const descriptions = new Set();
const links = new Map();
for (const path of pages) {
  const page = await load(path + "index.html");
  const title = page.match(/<title>([^<]+)<\/title>/)?.[1]?.trim();
  const description = page.match(/<meta name="description" content="([^"]+)"/)?.[1]?.trim();
  assert(title && !titles.has(title), path + " needs a unique title");
  assert(description && !descriptions.has(description), path + " needs a unique description");
  titles.add(title);
  descriptions.add(description);
  const targets = new Set();
  for (const [, href] of page.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
    const url = new URL(href, base + path);
    if (url.origin !== base) continue;
    assert(pages.has(url.pathname), path + " → " + href);
    if (url.hash) {
      const target = url.pathname === path ? page : await load(url.pathname + "index.html");
      assert(target.includes('id="' + url.hash.slice(1) + '"'), path + " → " + href);
    }
    targets.add(url.pathname);
  }
  links.set(path, targets);
  checkFooter(page, path);
  assert.doesNotMatch(page, metrika, path);
  for (const link of ["/services/", "/solutions/", "/projects/", "/about/", "/articles/"]) {
    assert(page.includes('href="' + link + '"'), path + " → " + link);
  }
  checkLandscape(page, path);
  if (path !== "/contact/") {
    assert.match(page, /class="write(?: btn)?" href="\/contact\/(?:\?(?:project|service|solution)=[\w-]+)?"/, path);
  }
  assert.equal(page.match(/<h1\b/g)?.length, 1, path);
  const data = jsonLd(page);
  const studio = data.find(item => item["@type"] === "Organization");
  assert.equal(studio?.["@id"], base + "/#organization", path);
  assert.equal(data.find(item => item["@type"] === "WebSite")?.publisher?.["@id"], studio["@id"], path);
  assert.equal(studio.founder["@id"], base + "/about/#sergey", path);
  for (const article of data.filter(item => item["@type"] === "Article")) {
    assert.equal(article.author["@id"], studio.founder["@id"], path);
  }
  assert(!page.includes('href="/apps/script-factory/'), path);
  assert(page.includes('rel="canonical" href="' + base + path + '"'), path);
  assert.doesNotMatch(page, /(?:href|src|action)="\/(?:request(?:-admin)?|sayt-po-idee|mvp-za-3-dnya|api)(?:\/|[?#"])/);
  assert.doesNotMatch(page, /<form(?![^>]*method="dialog")/i);
  assert(page.includes('href="https://t.me/SeeeRGo88"') && page.includes('href="mailto:hello@lazysoft.ru"'),path);
  if (directions.includes(path)) {
    assert(page.includes('href="/contact/?service=' + path.split("/").at(-2) + '"'), path);
    for (const id of ["example", "result", "faq", "contact"]) {
      assert(page.includes('id="' + id + '"'), path + "#" + id);
    }
    const service = data.find(item => item["@type"] === "Service");
    assert.equal(service?.url, base + path);
    assert.equal(service.name, page.match(/<h1>([^<]+)<\/h1>/)?.[1], path);
    assert.equal(service.provider["@id"], studio["@id"], path);
  }
  assert(!page.includes("fonts.googleapis.com") && !page.includes("fonts.gstatic.com"), path);
  for (const font of ["onest-basic", "onest-cyrillic-wght-normal"]) {
    const preload = 'rel="preload" href="/coast/' + font + '.woff2" as="font"';
    assert.equal(page.includes(preload), path !== "/", path + " " + font);
    assert(page.includes("url(/coast/" + font + ".woff2)"), path + " font fallback");
  }
  if (path !== "/") assert(!page.includes("Onest Initial"), path);
  for (const [, asset] of page.matchAll(/(?:href="|src="|url\(["']?)(\/(?:fonts|responsive|coast|sail|harbor)\/[\w.-]+)/g)) {
    await access(join("dist", asset));
  }
  assert(!page.includes('name="robots" content="noindex'), path);
}
// A sitemap alone cannot replace navigation from a page on the site.
const reachable = new Set(["/"]);
for (const path of reachable) {
  for (const target of links.get(path)) reachable.add(target);
}
assert.deepEqual(reachable, pages, "Pages unreachable from the homepage");
for (const path of directions) assert(links.get("/").has(path), "Homepage → " + path);
const home = await load("index.html");
assert(home.includes('href="/solutions/"'));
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
// Catch missing responsive files and accidental full-size images in the initial payload.
for (const kind of ["pixel", "real"]) {
  for (const [width, budget] of [[768, 48], [1088, 70], [1440, 100], [1672, 125]]) {
    const path = "/responsive/" + kind + "-palm-" + width + ".avif";
    const candidate = path + " " + width + "w";
    if (landscapeSwitchEnabled || kind === "real") {
      assert(home.split(candidate).length >= 3, path + " preload and picture");
    }
    assert((await stat(join("dist", path))).size < budget * 1024, path);
  }
  for (const width of [768, 1088, 1440]) {
    const path = "/responsive/" + kind + "-palm-" + width + ".webp";
    if (landscapeSwitchEnabled || kind === "real") assert(home.includes(path + " " + width + "w"), path);
    assert((await stat(join("dist", path))).size < (width === 1440 ? 180 : 95) * 1024, path);
  }
}
assert((await stat("dist/responsive/mark.webp")).size < 4 * 1024);
for (const font of ["onest-basic", "onest-cyrillic-wght-normal"]) {
  const data = await readFile("dist/coast/" + font + ".woff2");
  assert(data.length < 24 * 1024);
  assert.equal(home.split(data.toString("base64")).length, 2, font + " embedded once");
}
assert(!home.includes('as="font"'));
assert(gzipSync(home).length < 60 * 1024, "compressed homepage");
assert((await stat("dist/responsive/logo.webp")).size < 12 * 1024);
assert(!home.match(/<img[^>]*\ssrc="\/coast\/(?:real-palm|pixel-sub|break|repaired)\.webp"/));
// Test the production HTTP handler against the files actually emitted by Astro.
server.listen(0, "127.0.0.1");
await once(server, "listening");
try {
  const origin = "http://127.0.0.1:" + server.address().port;
  const request = (path, host = "lazysoft.ru") => fetch(origin + path, {
    method: "HEAD", redirect: "manual", headers: { "X-Forwarded-Host": host },
  });
  for (const path of pages) {
    assert.equal((await request(path)).status, 200, path);
    const aliases = [path + "index.html", path + "index.html/"];
    if (path !== "/") aliases.push(path.slice(0, -1));
    for (const alias of aliases) {
      const response = await request(alias + "?utm_source=test");
      assert.equal(response.status, 301, alias);
      assert.equal(response.headers.get("location"), path + "?utm_source=test", alias);
    }
  }
  const www = await request("/services/index.html", "www.lazysoft.ru");
  assert.equal(www.status, 301);
  assert.equal(www.headers.get("location"), base + "/services/");
  assert.equal((await request("/robots.txt", "www.lazysoft.ru")).status, 200);
  for (const path of ["/404.html", "/missing/index.html", "/missing/"]) {
    assert.equal((await request(path)).status, 404, path);
  }
} finally {
  server.close();
}
console.log("Checked metadata, navigation, redirects, homepage assets and", pages.size, "public pages");
