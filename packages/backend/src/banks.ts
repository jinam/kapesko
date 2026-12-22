import type { Sql } from "postgres";
import type { BankSummary, HistoryPage } from "@kapesko/graphql";
import { z } from "zod";
import { startCheckout, type Checkout } from "./checkout.ts";
import { lang } from "./registration.ts";

export class InvalidBankRequest extends Error {}

type BankAccess = Omit<BankSummary, "name" | "billingCurrency" | "accounts">;

export function bankService(sql: Sql, userId: string, config?: Checkout) {
  return {
    async bankAccess() {
      const rows = await sql<(Omit<BankAccess, "checkoutEnabled" | "validUntil"> & { validUntil: Date | null })[]>`
        select m.bank_id as id, access.status, access.valid_until as "validUntil", m.role = 'owner' as "isOwner",
          last_order.id as "lastCheckoutId", last_order.status as "paymentStatus"
        from members m join bank_access access on access.bank_id = m.bank_id
        left join lateral (select id, status from bank_checkouts c where c.bank_id = m.bank_id
          and c.buyer_id = m.user_id order by c.created_at desc limit 1) last_order on true
        where m.user_id = ${userId}`;
      return new Map<string, BankAccess>(rows.map(row => [row.id, {
        ...row, checkoutEnabled: !!config && row.isOwner, validUntil: row.validUntil?.toISOString() ?? null,
      }]));
    },
    async history({ accountId, before }: { accountId: string; before?: string | null }): Promise<HistoryPage> {
      if (!z.uuid().safeParse(accountId).success || !z.uuid().nullish().safeParse(before).success) {
        throw new InvalidBankRequest();
      }
      const rows = await sql`select t.id, t.name, t.amount::text, t.occurred_at
        from transactions t join accounts a on a.id = t.account_id
        join members m on m.bank_id = a.bank_id
        where m.user_id = ${userId}
          and a.id = ${accountId}
          ${before ? sql`and (t.occurred_at, t.id) < (select occurred_at, id from transactions
            where id = ${before} and account_id = ${accountId})` : sql``}
        order by t.occurred_at desc, t.id desc limit 21`;
      return {
        entries: rows.slice(0, 20).map(row => ({
          id: row.id, name: row.name, amount: row.amount, occurredAt: row.occurred_at.toISOString(),
        })),
        next: rows.length > 20 ? rows[19].id : null,
      };
    },

    async checkout(args: { bankId: string; lang: string }) {
      const locale = lang.safeParse(args.lang);
      if (!config || !locale.success || !z.uuid().safeParse(args.bankId).success) throw new InvalidBankRequest();
      return startCheckout(sql, config, userId, args.bankId, locale.data);
    },
  };
}
