import { sql } from "drizzle-orm";
import { check, index, integer, pgEnum, pgTable, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { accounts } from "./accounts.ts";

export const rateFrequency = pgEnum("rate_frequency", ["monthly", "quarterly", "yearly"]);

export const rates = pgTable(
  "rates",
  {
    id: uuid("id").primaryKey().default(sql`uuidv7()`),
    accountId: uuid("account_id").notNull().unique().references(() => accounts.id),
    // Both rates are per period in basis points (100 = 1%).
    creditRate: integer("credit_rate").notNull().default(0),
    debitRate: integer("debit_rate").notNull().default(0),
    frequency: rateFrequency("frequency").notNull().default("monthly"),
    nextRunAt: timestamp("next_run_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [
    unique("rates_id_account_unique").on(table.id, table.accountId),
    index("rates_next_run_at_idx").on(table.nextRunAt),
    check("rates_credit_rate_nonnegative", sql`${table.creditRate} >= 0`),
    check("rates_debit_rate_nonnegative", sql`${table.debitRate} >= 0`),
  ],
);

export type Rate = typeof rates.$inferSelect;
export type NewRate = typeof rates.$inferInsert;
