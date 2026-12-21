import { once } from "node:events";
import { afterAll, beforeAll, expect, it } from "vitest";
import { server } from "../server.mjs";
import http from "../convex/http";

let origin;
beforeAll(async () => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = "http://127.0.0.1:" + server.address().port;
});
afterAll(() => new Promise(resolve => server.close(resolve)));

it("retires the generator and private pages without sharing old query parameters", async () => {
  for (const path of ["/sayt-po-idee/", "/mvp-za-3-dnya", "/request/", "/request-admin/index.html"]) {
    const response = await fetch(origin + path + "?token=private_value", { redirect: "manual" });
    expect(response.status).toBe(410);
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    const page = await response.text();
    expect(page).not.toMatch(/private_value|<form/i);
    expect(page).toContain("mailto:hello@lazysoft.ru");
    expect(page).toContain("https://t.me/SeeeRGo88");
  }
});

it("redirects the old catalog and Script Factory URLs to their case pages", async () => {
  for (const slug of ["", "/script-factory"]) {
    for (const suffix of ["", "/", "/index.html", "/?utm_source=link"]) {
      const result = await fetch(origin + "/apps" + slug + suffix, { redirect: "manual" });
      expect(result.status).toBe(301);
      expect(result.headers.get("location")).toBe("/projects" + slug + "/" + new URL(result.url).search);
    }
  }
});

it("rejects old API requests and keeps health checks working", async () => {
  for (const route of ["mvp-brief", "mvp-request", "request-thread", "request-automation",
    "request-thread/message", "request-admin/thread", "request-admin/message", "request-admin/notified"]) {
    const response = await fetch(origin + "/api/" + route, { method: "POST", body: "{}" });
    expect(response.status).toBe(410);
    expect(response.headers.get("cache-control")).toBe("no-store");
  }
  expect(await (await fetch(origin + "/healthz")).json()).toEqual({ ok: true });
});

it("leaves only the independent portfolio in the Convex HTTP router", () => {
  expect(http.getRoutes().map(([path, method]) => [path, method])).toEqual(
    ["GET", "OPTIONS", "POST"].map(method => ["/portfolio-03212396", method])
  );
});
