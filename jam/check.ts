import { readFile } from "node:fs/promises";
import { tsCheck } from "@jinam/jam";
import { renderTheme, themePath } from "./theme/generate.ts";

export async function main() {
  if ((await readFile(themePath, "utf8")) !== renderTheme()) {
    throw new Error("Theme CSS is out of date. Run pnpm exec jam theme/generate.");
  }

  await tsCheck({
    include: ["{apps,packages,jam}/**/*.{ts,tsx,mts,cts}", "!**/node_modules/**", "!**/dist/**"],
    types: ["node"],
    allowImportingTsExtensions: true,
    noEmit: true,
  });
}
