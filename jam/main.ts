import { manifest } from "../apps/client/src/manifest.ts";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { viteReactPlugin, viteTailwindPlugin } from "@jinam/jam";
import { createServer } from "vite";
import { startServer } from "../apps/server/src/server.ts";

export async function main() {
  process.env.NODE_ENV = "development";
  await startServer({
    async frontend(app) {
      app.get("/manifest.webmanifest", (_, reply) => reply.type("application/manifest+json").send(manifest));
      const vite = await createServer({
        configFile: false, root: resolve("apps"), appType: "custom", publicDir: false,
        envDir: resolve("apps/website"), plugins: [viteReactPlugin(), viteTailwindPlugin()],
        resolve: { dedupe: ["react", "react-dom"] },
        server: {
          middlewareMode: true, hmr: { server: app.server },
          fs: { allow: ["apps/client", "apps/website", "packages", "node_modules", "apps/node_modules"].map(path => resolve(path)) },
        },
      });
      app.addHook("onClose", async () => { await vite.close(); });
      app.setNotFoundHandler((req, reply) => {
        if (req.method !== "GET" || !/^\/(?:@|node_modules\/|client\/src\/|website\/src\/)/.test(req.url)) {
          return reply.code(404).send({ code: "not_found" });
        }
        reply.hijack();
        vite.middlewares(req.raw, reply.raw, (error?: unknown) => {
          reply.raw.writeHead(error ? 500 : 404).end();
        });
      });
      return async route => {
        const page = route === "client" ? "client" : "website";
        const html = await readFile(resolve("apps", page, "index.html"), "utf8");
        return vite.transformIndexHtml(`/${page}/index.html`, html.replace('src="/src/', `src="/${page}/src/`));
      };
    },
  });
}
