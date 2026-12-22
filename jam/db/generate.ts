import { drizzleGenerate } from "@jinam/jam";

export async function main() {
  await drizzleGenerate({
    dialect: "postgresql",
    schema: "packages/db/src/schema.ts",
    out: "packages/db/migrations",
  });
}
