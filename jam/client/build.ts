import { writeFile } from "node:fs/promises";
import { manifest } from "../../apps/client/src/manifest.ts";
import { resolveDist, viteBuild } from "@jinam/jam";

export async function main() {
  process.env.NODE_ENV = "production";
  await viteBuild({
    root: "apps/client",
    build: { assetsDir: "assets/client", outDir: resolveDist("client"), emptyOutDir: true },
  });
  await writeFile(resolveDist("client/manifest.webmanifest"), JSON.stringify(manifest));
}
