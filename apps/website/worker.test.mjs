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

test("legacy Czech links redirect to the root", async () => {
  for (const path of ["/cz", "/cz/", "/cz/index.html", "/index.html"]) {
    const response = await worker.fetch(new Request("https://kapesko.com" + path + "?ref=test"), env);
    assert.equal(response.status, 308);
    assert.equal(response.headers.get("location"), "https://kapesko.com/?ref=test");
  }
});

test("Czech homepage with regional pricing", async () => {
  for (const country of ["CZ", "US", "GB", null, "XX"]) {
    const currency = country === "CZ" ? "CZK" : "USD";
    const other = country === "CZ" ? "USD" : "CZK";
    const request = new Request(`https://kapesko.com/?currency=${other}`, {
      headers: { "CF-IPCountry": country === "CZ" ? "US" : "CZ" },
    });
    request.cf = { country };
    const response = await worker.fetch(request, env);
    assert.equal(response.headers.get("Cache-Control"), "private, no-store");
    const html = await response.text();
    assert.ok(html.includes(`data-currency="${currency}"`));
    assert.doesNotMatch(html, /share-en|class="languages|hrefLang="en"/i);
    assert.match(html, /rel="canonical" href="https:\/\/kapesko.com\/"/);
    assert.ok(html.includes(`<html lang="cs"`));
    assert.match(html, currency === "CZK" ? /99.Kč|CZK.99/ : /4[.,]99/);
    assert.ok(!html.includes(`currency=${other}`));
    assert.doesNotMatch(html, /#demo|id="demo"|signup-preview/);
    assert.match(html, /Zaváděcí cena/);
    assert.match(html, /bez automatického prodlužování/);
    assert.doesNotMatch(html, /<(del|s)>|[0-9]+% off|sleva/i);
    const hero = html.match(/<section class="wrap hero [^>]+>(.*?)<\/section>/s)?.[1];
    assert.ok(hero);
    assert.equal(hero.match(/<a /g)?.length, 1);
    assert.match(hero, /90 dní zdarma · Bez platební karty/);
    const actions = [...html.matchAll(/<a class="action [^"]+" href="([^"]+)"/g)];
    assert.equal(actions.length, 3);
    for (const [, href] of actions) {
      const target = new URL(href.replaceAll("&amp;", "&"));
      assert.equal(target.searchParams.get("lang"), "cs");
      assert.equal(target.searchParams.get("currency"), currency);
    }
  }
});

test("internal price variants stay private", async () => {
  for (const path of ["/_czk/", "/_czk/cz/"]) {
    const response = await worker.fetch(new Request("https://kapesko.com" + path), env);
    assert.equal(response.status, 404);
  }
});
