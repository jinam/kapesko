import { index, integer, primaryKey, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { users } from "./users.ts";
import { banks } from "./banks.ts";

// Retain the founder's claim even if the bank is transferred or deleted.
export const bankTrials = pgTable("bank_trials", {
  founderId: uuid("founder_id").primaryKey().references(() => users.id),
  bankId: uuid("bank_id").unique().references(() => banks.id, { onDelete: "set null" }),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
});

// A verified payment can extend exactly one bank once.
export const bankPayments = pgTable("bank_payments", {
  reference: varchar("reference", { length: 255 }).primaryKey(),
  bankId: uuid("bank_id").notNull().references(() => banks.id),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
  paidUntil: timestamp("paid_until", { withTimezone: true }).notNull(),
}, table => [index("bank_payments_bank_expiry_idx").on(table.bankId, table.paidUntil)]);

// Persist the checkout quote so a later price change cannot affect an in-flight payment.
export const bankCheckouts = pgTable("bank_checkouts", {
  id: varchar("id", { length: 255 }).primaryKey(),
  bankId: uuid("bank_id").notNull().references(() => banks.id),
  buyerId: uuid("buyer_id").notNull().references(() => users.id),
  amount: integer("amount").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  paymentIntent: varchar("payment_intent", { length: 255 }).unique(),
  status: varchar("status", { length: 16 }).notNull().default("open"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, table => [index("bank_checkout_lookup").on(table.bankId, table.createdAt)]);

export const bankReminders = pgTable("bank_reminders", {
  bankId: uuid("bank_id").notNull().references(() => banks.id, { onDelete: "cascade" }),
  validUntil: timestamp("valid_until", { withTimezone: true }).notNull(),
  days: integer("days").notNull(),
  sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
}, table => [primaryKey({ columns: [table.bankId, table.validUntil, table.days] })]);
