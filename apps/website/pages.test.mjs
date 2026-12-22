import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Czech homepage with both regional prices and same-origin links", async () => {
  for (const currency of ["CZK", "USD"]) {
    const other = currency === "CZK" ? "USD" : "CZK";
    const path = currency === "CZK" ? "_czk/index.html" : "index.html";
    const html = await readFile(new URL("../../dist/website/" + path, import.meta.url), "utf8");
    assert.match(html, /href="\/login\?lang=cs/);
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
      const target = new URL(href.replaceAll("&amp;", "&"), "https://kapesko.com");
      assert.equal(target.origin + target.pathname, "https://kapesko.com/register");
      assert.equal(target.searchParams.get("lang"), "cs");
      assert.equal(target.searchParams.get("currency"), currency);
    }
  }
});

test("login and registration are prerendered for both regions", async () => {
  for (const prefix of ["", "_czk/"]) {
    for (const page of ["login", "register"]) {
      const html = await readFile(new URL(`../../dist/website/${prefix}${page}/index.html`, import.meta.url), "utf8");
      assert.match(html, /<input [^>]*type="email"/);
      assert.ok(html.includes(`data-currency="${prefix ? "CZK" : "USD"}"`));
      assert.match(html, page === "login" ? /Vítejte zpět/ : /Založte si rodinnou banku/);
      if (page === "register") assert.match(html, prefix ? /99.Kč|CZK.99/ : /4[.,]99/);
    }
  }
});
