import { resolveDist, viteBuild } from "@jinam/jam";

export async function main() {
  process.env.NODE_ENV = "production";
  await viteBuild({
    root: "apps/client",
    build: { assetsDir: "assets/client", outDir: resolveDist("client"), emptyOutDir: true },
  });
}
