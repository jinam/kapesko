import { build } from "esbuild";
import { resolveDist } from "@jinam/jam";

export async function main() {
  await build({
    entryPoints: ["apps/server/src/server.ts"],
    outfile: resolveDist("server/server.cjs"),
    bundle: true, platform: "node", target: "node22", format: "cjs",
    logLevel: "info",
  });
}
