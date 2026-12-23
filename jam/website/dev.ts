import { viteDev, viteReactPlugin, viteTailwindPlugin } from "@jinam/jam";
import { paths } from "../../packages/utils/src/paths.ts";

export async function main() {
  process.env.NODE_ENV = "development";
  const pagePaths = new Set<string>(Object.values(paths));
  await viteDev({
    root: "apps/website",
    appType: "mpa",
    server: { port: Number(process.env.PORT ?? 3000), strictPort: true },
    plugins: [
      viteReactPlugin(),
      viteTailwindPlugin(),
      {
        name: "website-pages",
        configureServer(server) {
          // All pages use the same HTML template during development.
          server.middlewares.use((req, res, next) => {
            const path = req.url?.split("?")[0];
            if (path && pagePaths.has(path)) req.url = "/index.html";
            else if (path?.endsWith(".html")) return res.writeHead(404).end();
            next();
          });
        },
      },
    ],
  });
}
