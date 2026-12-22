import SchemaBuilder from "@pothos/core";
import DrizzlePlugin from "@pothos/plugin-drizzle";
import { getTableConfig } from "drizzle-orm/pg-core";
import { relations, type Database } from "@kapesko/db";
import type { bankService } from "@kapesko/backend/banks";
import type { CurrentUser } from "../auth/session.ts";

type Banks = ReturnType<typeof bankService>;
export type Context = {
  db: Database;
  user: CurrentUser;
  banks: Banks;
  access?: Awaited<ReturnType<Banks["bankAccess"]>>;
};

export const builder = new SchemaBuilder<{
  Context: Context;
  DrizzleRelations: typeof relations;
  DefaultFieldNullability: false;
}>({
  defaultFieldNullability: false,
  plugins: [DrizzlePlugin],
  drizzle: { client: ctx => ctx.db, getTableConfig, relations },
});
