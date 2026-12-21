import { sql } from "drizzle-orm";
import { index, pgEnum, pgTable, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { banks } from "./banks.ts";
import { users } from "./users.ts";

export const memberRole = pgEnum("member_role", ["owner", "admin"]);

export const members = pgTable(
  "members",
  {
    id: uuid("id").primaryKey().default(sql`uuidv7()`),
    bankId: uuid("bank_id").notNull().references(() => banks.id),
    userId: uuid("user_id").notNull().references(() => users.id),
    role: memberRole("role").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [
    uniqueIndex("members_bank_user_unique").on(table.bankId, table.userId),
    uniqueIndex("members_bank_owner_unique").on(table.bankId).where(sql`${table.role} = 'owner'`),
    index("members_user_id_idx").on(table.userId),
  ],
);

export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;
