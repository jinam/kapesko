import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "./env.ts";
import { relations } from "./relations.ts";

export function createDb() {
  return drizzle({ client: postgres(env.DATABASE_URL), relations });
}

export type Database = ReturnType<typeof createDb>;

export async function withDb<T>(run: (db: Database) => Promise<T>): Promise<T> {
  const db = createDb();
  try {
    return await run(db);
  } finally {
    await db.$client.end();
  }
}
