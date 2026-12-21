import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzip } from "node:zlib";
import { promisify } from "node:util";

const gzipAsync = promisify(gzip);
const root = resolve(process.cwd(), "dist");
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const jsonHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};

function sendJson(response, status, payload) {
  response.writeHead(status, jsonHeaders);
  response.end(JSON.stringify(payload));
}

async function findStaticFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const safePath = normalize(decoded).replace(/^(\.\.(\/|\\|$))+/, "");
  const direct = resolve(root, `.${safePath}`);
  if (!direct.startsWith(`${root}/`) && direct !== root) return null;

  const candidates = [];
  if (safePath.endsWith("/")) candidates.push(join(direct, "index.html"));
  else {
    candidates.push(direct);
    candidates.push(join(direct, "index.html"));
  }
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate);
      if (info.isFile()) return { file: candidate, info, needsSlash: !safePath.endsWith("/") && candidate.endsWith("/index.html") };
    } catch {}
  }
  return null;
}

async function serveStatic(request, response, url, canonicalHost) {
  // Old links may include the file name, or the slash once appended to it.
  const pathname = url.pathname.replace(/\/index\.html\/?$/, "/");
  const match = pathname === "/404.html" ? null : await findStaticFile(pathname);
  if (!match) {
    const notFound = join(root, "404.html");
    response.writeHead(404, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
    if (request.method === "HEAD") return response.end();
    return createReadStream(notFound).pipe(response);
  }
  if (canonicalHost || match.needsSlash || pathname !== url.pathname) {
    const target = match.needsSlash ? pathname + "/" : pathname;
    response.writeHead(301, { Location: canonicalHost + target + url.search });
    return response.end();
  }

  const extension = extname(match.file).toLowerCase();
  const contentType = mimeTypes[extension] || "application/octet-stream";
  const immutable = url.pathname.startsWith("/_astro/");
  const cacheControl = immutable ? "public, max-age=31536000, immutable" : [".html", ".xml", ".txt"].includes(extension) ? "no-cache" : "public, max-age=2592000";
  const headers = {
    "Content-Type": contentType,
    "Cache-Control": cacheControl,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; frame-src 'none'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self' mailto: https://t.me",
  };
  // HTML is revalidated on every visit. Let returning readers reuse the full
  // page (including the home page's fonts) until the static build changes.
  if (extension === ".html") {
    const tag = `"${match.info.size.toString(16)}-${match.info.mtimeMs.toString(16)}"`;
    headers.ETag = "W/" + tag;
    headers.Vary = "Accept-Encoding";
    const validators = request.headers["if-none-match"]?.split(",") ?? [];
    if (validators.some(value => value.trim() === "*" || value.trim().replace(/^W\//, "") === tag)) {
      response.writeHead(304, headers);
      return response.end();
    }
  }
  if (request.method === "HEAD") {
    response.writeHead(200, { ...headers, "Content-Length": match.info.size });
    return response.end();
  }

  const acceptsGzip = String(request.headers["accept-encoding"] || "").includes("gzip");
  const compressible = /^(text\/|application\/(javascript|json|xml))/.test(contentType);
  if (acceptsGzip && compressible && match.info.size > 1024) {
    const compressed = await gzipAsync(await readFile(match.file));
    response.writeHead(200, { ...headers, "Content-Encoding": "gzip", Vary: "Accept-Encoding", "Content-Length": compressed.length });
    return response.end(compressed);
  }
  response.writeHead(200, { ...headers, "Content-Length": match.info.size });
  createReadStream(match.file).pipe(response);
}

// Never forward the query string of a retired private link to another page.
const gonePage = `<!doctype html>
<html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Страница больше недоступна — Lazysoft</title>
<style>
body{background:#001337;color:#fff;font:1.15rem/1.5 system-ui;margin:0}
main{max-width:34rem;padding:16vh 7vw;margin:auto}h1{line-height:1.12;letter-spacing:-.04em}
a{color:#95f4df;display:inline-block;margin:0 1.3rem .8rem 0}strong{color:#ff997d}
</style>
<main><strong>Lazysoft</strong><h1>Эта страница больше недоступна</h1>
<p>Если вы уже обсуждали со мной проект или хотите начать новый, напишите мне напрямую.</p>
<p><a href="https://t.me/SeeeRGo88">Написать в Telegram</a>
<a href="mailto:hello@lazysoft.ru">hello@lazysoft.ru</a></p>
<a href="/">На главную</a></main></html>`;

export const server = createServer(async (request, response) => {
  try {
    const forwardedHost = String(request.headers["x-forwarded-host"] || request.headers.host || "lazysoft.ru").split(",")[0].trim();
    const url = new URL(request.url || "/", `http://${forwardedHost}`);
    if (/^\/api\/(?:mvp-brief|mvp-request|request-thread|request-automation|request-admin)(?:\/|$)/.test(url.pathname)) {
      return sendJson(response, 410, { error: "Приём заявок на сайте закрыт" });
    }
    if (/^\/(?:sayt-po-idee|mvp-za-3-dnya|request|request-admin)(?:\/|$)/.test(url.pathname)) {
      response.writeHead(410, {
        "Content-Type": mimeTypes[".html"],
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
      });
      if (request.method === "HEAD") return response.end();
      return response.end(gonePage);
    }
    // Keep robots.txt accessible on both hosts. Combine host and path redirects.
    const canonicalHost = /^www\.lazysoft\.ru(?::\d+)?$/i.test(forwardedHost) && url.pathname !== "/robots.txt"
      ? "https://lazysoft.ru" : "";
    const oldProjects = /^\/apps(\/script-factory)?(?:\/index\.html)?\/?$/.exec(url.pathname);
    if (oldProjects) {
      response.writeHead(301, { Location: `${canonicalHost}/projects${oldProjects[1] ?? ""}/${url.search}` });
      return response.end();
    }
    if (url.pathname === "/healthz") return sendJson(response, 200, { ok: true });
    if (!["GET", "HEAD"].includes(request.method || "")) {
      response.writeHead(405, { Allow: "GET, HEAD" });
      return response.end();
    }
    return await serveStatic(request, response, url, canonicalHost);
  } catch (error) {
    console.error("Unhandled server error", error?.message || error);
    if (!response.headersSent) sendJson(response, 500, { error: "Внутренняя ошибка сервера" });
    else response.end();
  }
});

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  server.listen(Number(process.env.PORT || 8080), "0.0.0.0", () => {
    console.log(`Lazysoft server listening on :${server.address().port}`);
  });
}
