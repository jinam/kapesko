import { isLocale, defaultLocale, locales } from "@kapesko/i18n";
import { backendMessages } from "@kapesko/i18n/backend";
import type { Sql } from "postgres";
import { transport } from "./mail/transport.ts";

type Message = { to: string; subject: string; text: string };

export async function sendReminders(sql: Sql, origin: string,
  deliver = async (message: Message) => { await transport.sendMail(message); }) {
  const due = await sql`select bank_id from bank_access
    where ceil(extract(epoch from valid_until - now()) / 86400) in (7, 1)`;
  let failed = 0;
  for (const { bank_id } of due) {
    try {
      await sql.begin(async tx => {
        const [bank] = await tx`select b.name, b.billing_language, b.billing_currency, b.timezone, u.email,
          a.valid_until, a.valid_until::text as expiry,
          ceil(extract(epoch from a.valid_until - now()) / 86400)::int as days
          from bank_access a join banks b on b.id = a.bank_id
          join members m on m.bank_id = b.id and m.role = 'owner' join users u on u.id = m.user_id
          where b.id = ${bank_id}`;
        if (!bank || ![7, 1].includes(bank.days)) return;
        const claim = await tx`insert into bank_reminders (bank_id, valid_until, days)
          values (${bank_id}, ${bank.expiry}, ${bank.days}) on conflict do nothing returning days`;
        if (!claim.length) return;
        const lang = isLocale(bank.billing_language) ? bank.billing_language : defaultLocale;
        const t = backendMessages(lang);
        const date = new Intl.DateTimeFormat(locales[lang].intl, {
          dateStyle: "long", timeStyle: "short", timeZone: bank.timezone,
        }).format(bank.valid_until);
        const url = `${origin}/bank/${bank_id}?lang=${lang}&currency=${bank.billing_currency}&bank=${bank_id}`;
        await deliver({
          to: bank.email,
          subject: t("reminder.subject"),
          text: t("reminder.body", { bank: bank.name, date }) + "\n\n" + url,
        });
      });
    } catch { failed++; }
  }
  if (failed) throw new Error(`Failed to send ${failed} bank reminders`);
}
