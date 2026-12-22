import { resolveDist } from "@jinam/jam";
import { preview } from "vite";

export async function main() {
  const server = await preview({
    root: "apps/website",
    appType: "mpa",
    configFile: false,
    build: { outDir: resolveDist("website") },
  });
  server.printUrls();
}
