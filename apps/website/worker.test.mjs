import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import worker from "./worker.ts";

const assets = new URL("../../dist/website/", import.meta.url);
const env = {
  ASSETS: {
    async fetch(request) {
      const url = new URL(request.url);
      assert.equal(url.search, "");
      const file = new URL(url.pathname.slice(1) + "index.html", assets);
      return new Response(await readFile(file), { headers: { "Cache-Control": "public" } });
    },
  },
};

for (const path of ["/", "/cz/"]) {
  test(`regional pricing on ${path}`, async () => {
    for (const country of ["CZ", "US", "GB", null, "XX"]) {
      const currency = country === "CZ" ? "CZK" : "USD";
      const other = country === "CZ" ? "USD" : "CZK";
      const request = new Request(`https://kapesko.com${path}?currency=${other}`, {
        headers: { "CF-IPCountry": country === "CZ" ? "US" : "CZ" },
      });
      request.cf = { country };
      const response = await worker.fetch(request, env);
      assert.equal(response.headers.get("Cache-Control"), "private, no-store");
      const html = await response.text();
      assert.ok(html.includes(`data-currency="${currency}"`));
      assert.ok(html.includes(`<html lang="${path === "/" ? "en" : "cs"}"`));
      assert.match(html, currency === "CZK" ? /99.Kč|CZK.99/ : /4[.,]99/);
      assert.ok(!html.includes(`currency=${other}`));
    }
  });
}

test("internal price variants stay private", async () => {
  for (const path of ["/_czk/", "/_czk/cz/"]) {
    const response = await worker.fetch(new Request("https://kapesko.com" + path), env);
    assert.equal(response.status, 404);
  }
});
