import { sql } from "drizzle-orm";
import {
  bigint, check, foreignKey, index, integer, pgTable, timestamp, uniqueIndex, uuid, varchar,
} from "drizzle-orm/pg-core";
import { accounts } from "./accounts.ts";
import { rates } from "./rates.ts";
import { schedules } from "./schedules.ts";
import { users } from "./users.ts";

// The caller must authorize the operation and update the balance in the same transaction.
export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").primaryKey().default(sql`uuidv7()`),
    accountId: uuid("account_id").notNull().references(() => accounts.id),
    userId: uuid("user_id").references(() => users.id),
    scheduleId: uuid("schedule_id"),
    rateId: uuid("rate_id"),
    name: varchar("name", { length: 100 }).notNull(),
    amount: bigint("amount", { mode: "bigint" }).notNull(),
    // Snapshot of the applied interest rate in basis points.
    appliedRate: integer("applied_rate"),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    foreignKey({
      columns: [table.scheduleId, table.accountId],
      foreignColumns: [schedules.id, schedules.accountId],
    }),
    foreignKey({
      columns: [table.rateId, table.accountId],
      foreignColumns: [rates.id, rates.accountId],
    }),
    check("transactions_amount_nonzero", sql`${table.amount} <> 0`),
    check("transactions_one_source", sql`num_nonnulls(${table.userId}, ${table.scheduleId}, ${table.rateId}) = 1`),
    check("transactions_rate_required", sql`(${table.rateId} IS NULL) = (${table.appliedRate} IS NULL)`),
    check("transactions_rate_positive", sql`${table.appliedRate} > 0`),
    uniqueIndex("transactions_schedule_occurrence").on(table.scheduleId, table.occurredAt)
      .where(sql`${table.scheduleId} IS NOT NULL`),
    uniqueIndex("transactions_rate_occurrence").on(table.rateId, table.occurredAt)
      .where(sql`${table.rateId} IS NOT NULL`),
    index("transactions_history_idx").on(table.accountId, table.occurredAt, table.id),
  ],
);

export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
