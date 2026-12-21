import { drizzleCheck } from "@jinam/jam";

export async function main() {
  await drizzleCheck({ dialect: "postgresql", out: "packages/db/migrations" });
}
