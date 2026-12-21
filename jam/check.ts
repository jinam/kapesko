import { tsCheck } from "@jinam/jam";

export async function main() {
  await tsCheck({
    include: ["{apps,packages,jam}/**/*.{ts,tsx,mts,cts}", "!**/node_modules/**", "!**/dist/**"],
    types: ["node"],
    allowImportingTsExtensions: true,
    noEmit: true,
  });
}
