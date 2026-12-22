import { loginPath, paths } from "@kapesko/utils";
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { FastifyInstance } from "fastify";
import fastifyStatic from "@fastify/static";
import type { Sessions } from "../plugins/session.ts";

type Page = "client" | "website" | "login" | "register" | "privacy";
export type DevFrontend = (page: Page) => Promise<string>;

async function productionHtml() {
  const read = (path: string) => readFile(resolve("dist", path, "index.html"), "utf8");
  const regional = async (path: string) => {
    const [czk, usd] = await Promise.all([read("website/_czk" + path), read("website" + path)]);
    return (currency: string) => currency === "CZK" ? czk : usd;
  };
  const [client, privacy, website, login, register] = await Promise.all([
    read("client"), read("website" + paths.privacy), regional(paths.home), regional(paths.login), regional(paths.register),
  ]);
  const pages = { client: () => client, privacy: () => privacy, website, login, register };
  return (page: Page, currency: string) => pages[page](currency);
}

async function assets(app: FastifyInstance, dev: boolean) {
  await app.register(fastifyStatic, { serve: false });
  const files = new Set<string>();
  for (const page of ["website", "client"]) {
    const root = dev ? resolve("apps", page, "public") : resolve("dist", page);
    for (const file of await readdir(root, { recursive: true, withFileTypes: true })) {
      if (!file.isFile() && !file.isSymbolicLink()) continue;
      const path = join(file.parentPath, file.name).slice(root.length + 1);
      // HTML variants can only be served through the session-aware routes below.
      if (path.startsWith("_") || (path.endsWith(".html") && path !== "offline.html")) continue;
      if (files.has(path)) continue;
      files.add(path);
      const immutable = path.startsWith("assets/");
      app.get("/" + path, (_, reply) => reply.sendFile(path, root, {
        maxAge: immutable ? "1y" : 0, immutable,
      }));
    }
  }
}

export async function pageRoutes(app: FastifyInstance, sessions: Sessions, dev?: DevFrontend) {
  const render = dev
    ? async (page: Page, currency: string) => (await dev(page)).replace('id="root"', `id="root" data-currency="${currency}"`)
    : await productionHtml();
  await assets(app, !!dev);

  await app.register(async pages => {
    pages.addHook("onRequest", async (_, reply) => {
      reply.header("Cache-Control", "private, no-store");
    });
    pages.get(paths.privacy, async (req, reply) =>
      reply.type("text/html").send(await render("privacy", sessions.currency(req))));
    for (const [path, page] of [[paths.home, "website"], [paths.login, "login"], [paths.register, "register"]] as const) {
      pages.get(path, async (req, reply) => {
        if (await sessions.user(req)) return reply.redirect(paths.app);
        return reply.type("text/html").send(await render(page, sessions.currency(req)));
      });
    }
    for (const path of [paths.app, paths.appWildcard]) {
      pages.get(path, async (req, reply) => {
        if (!await sessions.user(req)) {
          return reply.redirect(loginPath(req.url));
        }
        const url = new URL(req.url, sessions.origin);
        if (url.pathname === paths.appRoot) return reply.redirect(paths.app + url.search);
        return reply.type("text/html").send(await render("client", sessions.currency(req)));
      });
    }
  });
}
