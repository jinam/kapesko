import { drizzleGenerate } from "@jinam/jam";

export async function main() {
  await drizzleGenerate({
    dialect: "postgresql",
    schema: "packages/db/src/schema/index.ts",
    out: "packages/db/migrations",
  });
}
