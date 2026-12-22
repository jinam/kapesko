import { sql } from "drizzle-orm";
import { pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const banks = pgTable("banks", {
  id: uuid("id").primaryKey().default(sql`uuidv7()`),
  name: varchar("name", { length: 100 }).notNull(),
  defaultCurrency: varchar("default_currency", { length: 3 }).notNull().default("CZK"),
  billingCurrency: varchar("billing_currency", { length: 3 }).notNull().default("USD"),
  billingLanguage: varchar("billing_language", { length: 2 }).notNull().default("cs"),
  timezone: varchar("timezone", { length: 64 }).notNull().default("Europe/Prague"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => sql`now()`),
});

export type Bank = typeof banks.$inferSelect;
export type NewBank = typeof banks.$inferInsert;
