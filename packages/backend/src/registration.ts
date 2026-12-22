import { supportedLocales } from "@kapesko/i18n";
import { backendMessages } from "@kapesko/i18n/backend";
import { createBank } from "./billing.ts";
import type { TransactionSql } from "postgres";
import { z } from "zod";

export const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
export const lang = z.enum(supportedLocales);
const name = z.string().trim().min(1).max(100).regex(/^[^\x00-\x1f]+$/);
const amount = z.string().trim().regex(/^(?:\d{1,9}(?:[.,]\d{1,2})?)?$/).transform(value => {
  const [whole, fraction = ""] = value.split(/[.,]/);
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
});
export const registration = z.object({
  name, email, bank: name, lang, billingCurrency: z.enum(["CZK", "USD"]).optional(),
  currency: z.enum(["CZK", "EUR", "USD", "GBP"]),
  timezone: z.string().min(1).max(64).regex(/^[A-Za-z0-9_+/-]+$/),
  child: z.object({
    name, opening: amount, allowance: amount, frequency: z.enum(["weekly", "monthly"]),
    interest: amount.pipe(z.number().max(10000)),
  }).optional(),
});

export async function createFamily(tx: TransactionSql, data: z.output<typeof registration>, billingCurrency: "USD" | "CZK") {
  const { name, email, bank, currency, timezone, child, lang } = data;
  const [owner] = await tx`insert into users (name, email) values (${name}, ${email}) returning id`;
  const bankId = await createBank(tx, owner.id, bank, currency, timezone, billingCurrency, lang);
  if (!child) return owner.id as string;

  const t = backendMessages(lang);
  const [account] = await tx`insert into accounts (bank_id, name, currency, balance)
    values (${bankId}, ${child.name}, ${currency}, ${child.opening}) returning id`;
  if (child.opening) {
    await tx`insert into transactions (account_id, user_id, name, amount)
      values (${account.id}, ${owner.id}, ${t("opening")}, ${child.opening})`;
  }
  const today = tx`(now() at time zone ${timezone})::date`;
  if (child.allowance) {
    const start = tx`(${today} + ${child.frequency === "weekly" ? "1 week" : "1 month"}::interval)`;
    await tx`insert into schedules (account_id, name, amount, frequency, starts_on, next_run_at)
      values (${account.id}, ${t("allowance")}, ${child.allowance},
        ${child.frequency}, ${start}, ${start} at time zone ${timezone})`;
  }
  if (child.interest) {
    await tx`insert into rates (account_id, credit_rate, next_run_at)
      values (${account.id}, ${child.interest}, (${today} + interval '1 month') at time zone ${timezone})`;
  }
  return owner.id as string;
}
