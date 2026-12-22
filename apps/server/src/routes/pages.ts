import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { FastifyInstance, FastifyRequest } from "fastify";
import fastifyStatic from "@fastify/static";
import type { Sessions } from "../plugins/session.ts";

type Page = "client" | "website" | "privacy";
export type DevFrontend = (page: Page) => Promise<string>;

async function productionHtml() {
  const [client, czk, usd, privacy] = await Promise.all([
    "client/index.html", "website/_czk/index.html", "website/index.html", "website/privacy/index.html",
  ].map(path => readFile(resolve("dist", path), "utf8")));
  return (page: Page, currency: string) => {
    if (page === "privacy") return privacy;
    if (page === "client") return client;
    return currency === "CZK" ? czk : usd;
  };
}

async function assets(app: FastifyInstance, dev: boolean) {
  await app.register(fastifyStatic, { serve: false });
  const paths = new Set<string>();
  for (const page of ["website", "client"]) {
    const root = dev ? resolve("apps", page, "public") : resolve("dist", page);
    for (const file of await readdir(root, { recursive: true, withFileTypes: true })) {
      if (!file.isFile() && !file.isSymbolicLink()) continue;
      const path = join(file.parentPath, file.name).slice(root.length + 1);
      // HTML variants can only be served through the session-aware routes below.
      if (path.startsWith("_") || (path.endsWith(".html") && path !== "offline.html")) continue;
      if (paths.has(path)) continue;
      paths.add(path);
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
  const search = (req: FastifyRequest) => new URL(req.url, sessions.origin).search;

  await app.register(async pages => {
    pages.addHook("onRequest", async (_, reply) => {
      reply.header("Cache-Control", "private, no-store");
    });
    for (const path of ["/cz", "/cz/", "/cz/index.html", "/index.html"]) {
      pages.get(path, (req, reply) => reply.redirect("/" + search(req), 308));
    }
    pages.get("/privacy", async (req, reply) =>
      reply.type("text/html").send(await render("privacy", sessions.currency(req))));
    pages.get("/", async (req, reply) => {
      const user = await sessions.user(req);
      return reply.type("text/html").send(await render(user ? "client" : "website", sessions.currency(req)));
    });
    for (const path of ["/login", "/register"]) {
      pages.get(path, async (req, reply) => {
        if (await sessions.user(req)) return reply.redirect("/" + search(req));
        return reply.type("text/html").send(await render("client", sessions.currency(req)));
      });
    }
    pages.get<{ Params: { id: string } }>("/bank/:id", async (req, reply) => {
      if (!await sessions.user(req)) {
        const params = new URLSearchParams(search(req));
        params.set("bank", req.params.id);
        return reply.redirect("/login?" + params);
      }
      return reply.type("text/html").send(await render("client", sessions.currency(req)));
    });
  });
}
