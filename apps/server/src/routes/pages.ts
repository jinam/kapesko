import fastifyStatic from "@fastify/static";
import type { FastifyInstance } from "fastify";
import { glob } from "node:fs/promises";
import { resolve, sep } from "node:path";

export async function pageRoutes(app: FastifyInstance) {
  const root = resolve("dist/website");
  const assets = resolve(root, "assets") + sep;
  await app.register(fastifyStatic, {
    root,
    wildcard: false,
    globIgnore: ["**/*.html"],
    setHeaders(reply, file) {
      if (file.endsWith(".html")) reply.header("Cache-Control", "private, no-store");
      if (file.startsWith(assets)) reply.header("Cache-Control", "public, max-age=31536000, immutable");
    },
  });

  for await (const file of glob("**/*.html", { cwd: root, exclude: ["404.html", "500.html"] })) {
    const path = file === "index.html" ? "/" : "/" + file.slice(0, -5).replaceAll(sep, "/");
    app.get(path, (_, reply) => reply.sendFile(file));
  }
  app.setNotFoundHandler((_, reply) => reply.code(404).sendFile("404.html"));
  app.setErrorHandler((error: Error & { statusCode?: number }, req, reply) => {
    if (error.statusCode && error.statusCode < 500) return reply.code(error.statusCode).send();
    req.log.error(error);
    return reply.code(500).sendFile("500.html");
  });
}
