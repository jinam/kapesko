import { resolveDist, viteBuild } from "@jinam/jam";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export async function main() {
  // Jam loads the local .env, including NODE_ENV=development.
  process.env.NODE_ENV = "production";
  const root = resolve("apps/website");
  const dist = resolveDist("website");
  // Keep the renderer inside the package so Node can resolve React.
  const temp = await mkdtemp(join(root, "node_modules", ".ssg-"));
  try {
    await viteBuild({ root, build: { assetsDir: "assets/website", outDir: dist, emptyOutDir: true } });
    await viteBuild({
      root,
      publicDir: false,
      build: { ssr: "src/server.tsx", outDir: temp, emptyOutDir: true },
    });

    const template = await readFile(join(dist, "index.html"), "utf8");
    if (!template.includes("<!-- metadata -->") || !template.includes("<!-- content -->")) {
      throw new Error("Missing content or metadata placeholder in the website template.");
    }
    const { render } = await import(pathToFileURL(join(temp, "server.js")).href);
    const pages: { path: string; html: string }[] = render(template);
    for (const { path, html } of pages) {
      const file = join(dist, path === "/" ? "index.html" : path.slice(1) + ".html");
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, html);
      console.log("Generated", file);
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
