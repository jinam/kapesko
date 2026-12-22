import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, timestamp, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";

export const otps = pgTable(
  "otps",
  {
    id: uuid("id").primaryKey().default(sql`uuidv7()`),
    email: varchar("email", { length: 254 }).notNull(),
    // Hex-encoded HMAC-SHA256 of the challenge ID and code, replaced by a single-use setup proof after verification.
    codeHash: varchar("code_hash", { length: 64 }).notNull(),
    attempts: integer("attempts").notNull().default(0),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // Revoke any outstanding code, even an expired one, before issuing its replacement.
    uniqueIndex("otps_pending_email_unique")
      .on(sql`lower(${table.email})`)
      .where(sql`${table.verifiedAt} IS NULL AND ${table.revokedAt} IS NULL`),
    index("otps_expires_at_idx").on(table.expiresAt),
    check("otps_attempts_nonnegative", sql`${table.attempts} >= 0`),
    check("otps_expiry", sql`${table.expiresAt} > ${table.createdAt}`),
    check("otps_one_outcome", sql`${table.verifiedAt} IS NULL OR ${table.revokedAt} IS NULL`),
  ],
);

export type Otp = typeof otps.$inferSelect;
export type NewOtp = typeof otps.$inferInsert;
