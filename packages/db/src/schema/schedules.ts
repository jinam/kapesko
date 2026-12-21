import { sql } from "drizzle-orm";
import { bigint, check, date, index, integer, pgEnum, pgTable, timestamp, unique, uuid, varchar } from "drizzle-orm/pg-core";
import { accounts } from "./accounts.ts";

export const scheduleFrequency = pgEnum("schedule_frequency", ["daily", "weekly", "monthly", "yearly"]);

export const schedules = pgTable(
  "schedules",
  {
    id: uuid("id").primaryKey().default(sql`uuidv7()`),
    accountId: uuid("account_id").notNull().references(() => accounts.id),
    name: varchar("name", { length: 100 }).notNull(),
    // Positive for deposits, negative for withdrawals, in the account's minor units.
    amount: bigint("amount", { mode: "bigint" }).notNull(),
    frequency: scheduleFrequency("frequency").notNull(),
    interval: integer("interval").notNull().default(1),
    startsOn: date("starts_on", { mode: "string" }).notNull(),
    endsOn: date("ends_on", { mode: "string" }),
    // Skip payments by advancing this timestamp without changing startsOn.
    nextRunAt: timestamp("next_run_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [
    unique("schedules_id_account_unique").on(table.id, table.accountId),
    index("schedules_account_id_idx").on(table.accountId),
    index("schedules_next_run_at_idx").on(table.nextRunAt).where(sql`${table.nextRunAt} IS NOT NULL`),
    check("schedules_amount_nonzero", sql`${table.amount} <> 0`),
    check("schedules_interval_positive", sql`${table.interval} > 0`),
    check("schedules_date_range", sql`${table.endsOn} >= ${table.startsOn}`),
  ],
);

export type Schedule = typeof schedules.$inferSelect;
export type NewSchedule = typeof schedules.$inferInsert;
