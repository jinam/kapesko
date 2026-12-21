import { drizzleMigrate } from "@jinam/jam";

export async function main() {
  await drizzleMigrate({ config: "packages/db/drizzle.config.ts" });
}
