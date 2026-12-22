import { createHash, createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import type { Sql, TransactionSql } from "postgres";
import type { AuthError, AuthState, BankSummary, HistoryPage, Variables } from "@kapesko/graphql";
import { z } from "zod";
import { sendCode } from "./mail/code.ts";
import { startCheckout, type Checkout } from "./checkout.ts";
import { createFamily, email, lang, registration } from "./registration.ts";

export class AuthErrorResponse extends Error {
  constructor(public code: AuthError, public retryAfter = 0) { super(code); }
}

const randomToken = () => randomBytes(32).toString("hex");
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const guest: AuthState = { stage: "guest" };

async function signedIn(tx: Sql | TransactionSql, userId: string, enabled: boolean): Promise<AuthState> {
  const [user] = await tx`select name, email from users where id = ${userId}`;
  const banks = await tx<BankSummary[]>`select b.id, b.name, access.status, access.valid_until as "validUntil",
    b.billing_currency as "billingCurrency", m.role = 'owner' as "isOwner",
    last_order.id as "lastCheckoutId", last_order.status as "paymentStatus",
    coalesce(json_agg(json_build_object('id', a.id, 'name', a.name, 'balance', a.balance::text,
      'currency', a.currency) order by a.created_at) filter(where a.id is not null), '[]') as accounts
    from members m join banks b on m.bank_id = b.id
    join bank_access access on access.bank_id = b.id
    left join lateral (select id, status from bank_checkouts c where c.bank_id = b.id
      and c.buyer_id = m.user_id order by c.created_at desc limit 1) last_order on true
    left join accounts a on a.bank_id = b.id and a.archived_at is null
    where m.user_id = ${userId} group by b.id, m.role, last_order.id, last_order.status, access.status, access.valid_until order by b.created_at, b.id`;
  return { stage: "signedIn", name: user.name, email: user.email,
    banks: banks.map(bank => ({ ...bank, checkoutEnabled: enabled && bank.isOwner, validUntil: bank.validUntil && new Date(bank.validUntil).toISOString() })) };
}

export function authResolvers(
  sql: Sql, secret: string, cookie: string,
  setCookie: (value: string, seconds: number) => void,
  deliver = sendCode,
  config?: Checkout, billingCurrency?: "CZK" | "USD",
) {
  const [stage, value = "", proof = ""] = cookie.split(".");
  const id = z.uuid().safeParse(value).success ? value : null;
  const hash = (data: string) => createHmac("sha256", secret).update(data).digest("hex");
  const validSetup = sql`id = ${id} and verified_at > now() - interval '20 minutes'
    and code_hash = ${hash("setup:" + id + ":" + proof)}`;

  async function login(tx: TransactionSql, userId: string) {
    const token = randomToken();
    await tx`insert into sessions (user_id, token_hash, expires_at)
      values (${userId}, ${digest(token)}, now() + interval '30 days')`;
    setCookie("session." + token, 30 * 86400);
    return signedIn(tx, userId, !!config);
  }
  return {
    async history({ accountId, before }: { accountId: string; before?: string | null }): Promise<HistoryPage> {
      if (stage !== "session") throw new AuthErrorResponse("expired");
      if (!z.uuid().safeParse(accountId).success || !z.uuid().nullish().safeParse(before).success) {
        throw new AuthErrorResponse("invalid");
      }
      const rows = await sql`select t.id, t.name, t.amount::text, t.occurred_at
        from transactions t join accounts a on a.id = t.account_id
        join members m on m.bank_id = a.bank_id join sessions s on s.user_id = m.user_id
        where s.token_hash = ${digest(value)} and s.revoked_at is null and s.expires_at > now()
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
      if (!config || stage !== "session" || !z.uuid().safeParse(args.bankId).success)
        throw new AuthErrorResponse("invalid");
      const [session] = await sql`select user_id from sessions where token_hash = ${digest(value)}
        and revoked_at is null and expires_at > now()`;
      if (!session) throw new AuthErrorResponse("expired");
      return startCheckout(sql, config, session.user_id, args.bankId, lang.parse(args.lang));
    },
    async viewer(): Promise<AuthState> {
      if (stage === "session") {
        const [session] = await sql`update sessions set last_seen_at = now() where token_hash = ${digest(value)}
          and revoked_at is null and expires_at > now() returning user_id`;
        if (session) return signedIn(sql, session.user_id, !!config);
      } else if (stage === "setup") {
        const [setup] = await sql`select email from otps where ${validSetup}`;
        if (setup) return { stage: "registration", billingCurrency, email: setup.email };
      } else if (stage === "otp") {
        const [otp] = await sql`select email, greatest(0, ceil(extract(epoch from created_at + interval '1 minute' - now())))::int as retry
          from otps where id = ${id} and verified_at is null and revoked_at is null and expires_at > now()`;
        if (otp) return { stage: "code", email: otp.email, retryAfter: otp.retry };
      }
      return { ...guest, billingCurrency };
    },

    async requestCode(args: Variables["requestCode"]): Promise<AuthState> {
      const parsed = z.object({ email, lang }).safeParse(args);
      if (!parsed.success) throw new AuthErrorResponse("invalid");
      const address = parsed.data.email;
      const challenge = randomUUID();
      const code = String(randomInt(1000000)).padStart(6, "0");
      await sql.begin(async tx => {
        await tx`select pg_advisory_xact_lock(hashtextextended(${address}, 0))`;
        const [limit] = await tx`select ceil(extract(epoch from greatest(max(created_at) + interval '1 minute',
          case when count(*) >= 5 then min(created_at) + interval '1 hour' end) - now()))::int as wait
          from otps where lower(email) = ${address} and created_at > now() - interval '1 hour'`;
        if (limit.wait > 0) throw new AuthErrorResponse("limited", limit.wait);
        await tx`update otps set revoked_at = now() where lower(email) = ${address}
          and verified_at is null and revoked_at is null`;
        await tx`insert into otps (id, email, code_hash, expires_at)
          values (${challenge}, ${address}, ${hash(challenge + ":" + code)}, now() + interval '10 minutes')`;
      });
      try {
        await deliver(address, code, parsed.data.lang);
      } catch {
        await sql`update otps set revoked_at = now() where id = ${challenge} and verified_at is null`;
        throw new AuthErrorResponse("delivery", 60);
      }
      setCookie("otp." + challenge, 600);
      return { stage: "code", email: address, retryAfter: 60 };
    },

    async verifyCode(args: Variables["verifyCode"]): Promise<AuthState> {
      if (stage !== "otp" || !id) throw new AuthErrorResponse("expired");
      if (!/^\d{6}$/.test(args.code)) throw new AuthErrorResponse("invalid");
      const result = await sql.begin(async tx => {
        const [otp] = await tx`select code_hash, attempts from otps where id = ${id} and email = ${args.email}
          and revoked_at is null and verified_at is null and expires_at > now() for update`;
        if (!otp) throw new AuthErrorResponse("expired");
        if (!timingSafeEqual(Buffer.from(otp.code_hash), Buffer.from(hash(id + ":" + args.code)))) {
          const locked = otp.attempts >= 4;
          await tx`update otps set attempts = attempts + 1, revoked_at = case when ${locked} then now() end where id = ${id}`;
          return locked ? "locked" : "incorrect";
        }
        // Replace the spent code with a single-use proof for the profile step.
        const token = randomToken();
        await tx`update otps set verified_at = now(), code_hash = ${hash("setup:" + id + ":" + token)} where id = ${id}`;
        const [user] = await tx`select id from users where lower(email) = ${args.email}`;
        if (user) return login(tx, user.id);
        setCookie("setup." + id + "." + token, 1200);
        return { stage: "registration", billingCurrency, email: args.email } as const;
      });
      // Commit failed attempts before reporting an incorrect code.
      if (typeof result === "string") throw new AuthErrorResponse(result);
      return result;
    },

    async register({ input }: Variables["register"]) {
      if (stage !== "setup") throw new AuthErrorResponse("expired");
      const parsed = registration.safeParse(input);
      if (!parsed.success) throw new AuthErrorResponse("invalid");
      const data = parsed.data;
      return sql.begin(async tx => {
        const [zone] = await tx`select 1 from pg_timezone_names where name = ${data.timezone}`;
        if (!zone) throw new AuthErrorResponse("invalid");
        const [proof] = await tx`update otps set code_hash = ${randomToken()} where ${validSetup}
          and email = ${data.email} returning id`;
        if (!proof) throw new AuthErrorResponse("expired");
        await tx`select pg_advisory_xact_lock(hashtextextended(${data.email}, 0))`;
        const [existing] = await tx`select id from users where lower(email) = ${data.email}`;
        if (existing) throw new AuthErrorResponse("expired");
        return login(tx, await createFamily(tx, data, billingCurrency ?? data.billingCurrency ?? "CZK"));
      });
    },

    async logout() {
      if (stage === "session") await sql`update sessions set revoked_at = now() where token_hash = ${digest(value)}`;
      if (stage === "setup") await sql`update otps set code_hash = ${randomToken()} where ${validSetup}`;
      if (stage === "otp") await sql`update otps set revoked_at = now() where id = ${id} and verified_at is null`;
      setCookie("", 0);
      return { ...guest, billingCurrency };
    },
  };
}
