import { resolveDist, viteBuild } from "@jinam/jam";

export async function main() {
  process.env.NODE_ENV = "production";
  await viteBuild({
    root: "apps/webapp",
    build: { outDir: resolveDist("webapp"), emptyOutDir: true },
  });
}
