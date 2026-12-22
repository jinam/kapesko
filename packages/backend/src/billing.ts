import { defaultLocale, type Locale } from "@kapesko/i18n";
import type { Sql, TransactionSql } from "postgres";

// Called only at creation. Joining a bank or taking over ownership never grants a trial.
export async function createBank(tx: TransactionSql, founderId: string, name: string, currency: string, timezone: string,
  billingCurrency = "USD", billingLanguage: Locale = defaultLocale) {
  const [bank] = await tx`insert into banks (name, default_currency, timezone, billing_currency, billing_language)
    values (${name}, ${currency}, ${timezone}, ${billingCurrency}, ${billingLanguage}) returning id`;
  await tx`insert into members (bank_id, user_id, role) values (${bank.id}, ${founderId}, 'owner')`;
  await tx`insert into bank_trials (founder_id, bank_id, ends_at)
    select ${founderId}, id, created_at + interval '2160 hours' from banks where id = ${bank.id}
    on conflict (founder_id) do nothing`;
  return bank.id as string;
}

// Internal only. The caller must verify the payment, price, currency and bank before recording it.
export async function recordAnnualPayment(sql: Sql, bankId: string, reference: string) {
  if (!reference.trim()) throw new Error("Missing payment reference");
  return sql.begin(tx => extendAccess(tx, bankId, reference));
}

export async function extendAccess(tx: TransactionSql, bankId: string, reference: string) {
  const [bank] = await tx`select id from banks where id = ${bankId} for update`;
  if (!bank) throw new Error("Unknown bank");
  const [payment] = await tx`insert into bank_payments (reference, bank_id, paid_until)
    select ${reference}, bank_id, ((greatest(valid_until, now()) at time zone 'UTC') + interval '1 year') at time zone 'UTC'
    from bank_access where bank_id = ${bankId}
    on conflict (reference) do nothing returning paid_until`;
  if (payment) return payment.paid_until as Date;
  const [previous] = await tx`select paid_until from bank_payments where reference = ${reference} and bank_id = ${bankId}`;
  if (!previous) throw new Error("Payment already applied to a different bank");
  return previous.paid_until as Date;
}
