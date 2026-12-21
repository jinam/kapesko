import { sql } from "drizzle-orm";
import { check, index, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { accounts } from "./accounts.ts";
import { banks } from "./banks.ts";
import { users } from "./users.ts";

export const invitations = pgTable(
  "invitations",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`uuidv7()`),
    bankId: uuid("bank_id").references(() => banks.id),
    accountId: uuid("account_id").references(() => accounts.id),
    // The sender must exist, but the recipient may register after the invitation.
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    email: varchar("email", { length: 254 }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    declinedAt: timestamp("declined_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("invitations_email_lower_idx").on(sql`lower(${table.email})`),
    check("invitations_one_target", sql`num_nonnulls(${table.bankId}, ${table.accountId}) = 1`),
    check(
      "invitations_one_outcome",
      sql`num_nonnulls(${table.acceptedAt}, ${table.declinedAt}, ${table.revokedAt}) <= 1`,
    ),
    check("invitations_expiry", sql`${table.expiresAt} > ${table.createdAt}`),
  ],
);

export type Invitation = typeof invitations.$inferSelect;
export type NewInvitation = typeof invitations.$inferInsert;
