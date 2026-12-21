import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { relations } from "./relations.ts";

export function createDb(url = process.env.DATABASE_URL) {
  if (!url) {
    throw new Error("DATABASE_URL is required.");
  }

  return drizzle({ client: postgres(url), relations });
}

export * from "./schema/index.ts";
