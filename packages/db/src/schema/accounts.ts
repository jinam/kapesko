import { sql } from "drizzle-orm";
import { bigint, index, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { banks } from "./banks.ts";
import { users } from "./users.ts";

export const accounts = pgTable(
  "accounts",
  {
    id: uuid("id").primaryKey().default(sql`uuidv7()`),
    bankId: uuid("bank_id").notNull().references(() => banks.id),
    userId: uuid("user_id").references(() => users.id),
    name: varchar("name", { length: 100 }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    // Store amounts in the currency's smallest unit.
    balance: bigint("balance", { mode: "bigint" }).notNull().default(0n),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [
    index("accounts_bank_id_idx").on(table.bankId),
    index("accounts_user_id_idx").on(table.userId),
  ],
);

export type Account = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;
