import { resolveDist } from "@jinam/jam";
import { preview } from "vite";

export async function main() {
  const server = await preview({
    root: "apps/client",
    appType: "spa",
    configFile: false,
    build: { outDir: resolveDist("client") },
  });
  server.printUrls();
}
