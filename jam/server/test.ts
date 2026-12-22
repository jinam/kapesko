import { testCheckout } from "../../packages/backend/src/checkout.test.ts";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readdirSync } from "node:fs";
import { createBank, recordAnnualPayment } from "../../packages/backend/src/billing.ts";
import { authResolvers } from "../../packages/backend/src/auth.ts";
import { operations, type AuthState, type HistoryPage, type Registration, type Variables } from "../../packages/graphql/src/index.ts";

export async function main() {
  const database = "kapesko_test_" + randomUUID().replaceAll("-", "");
  const args = ["-h", "localhost", "-p", "5432", database];
  execFileSync("createdb", args);
  try {
    for (const dir of readdirSync("packages/db/migrations").sort()) {
      if (/^\d+_/.test(dir)) execFileSync("psql", ["-Xq", "-v", "ON_ERROR_STOP=1",
        "-f", `packages/db/migrations/${dir}/migration.sql`, ...args]);
    }
    process.env.DATABASE_URL = "postgresql://localhost:5432/" + database;
    const { withDb } = await import("../../packages/db/src/db.ts");
    const { executeOperation } = await import("../../apps/server/src/schema.ts");
    await withDb(async db => {
      const sql = db.$client;
      const [current] = await sql`select current_database() as name`;
      assert.equal(current.name, database);
      let cookie = "";
      let code = "";
      const secret = randomUUID();
      const guest = authResolvers(sql, secret, "", () => {});
      assert.equal(await executeOperation(db, guest, "{ viewer { stage } }"), null);
      const anonymous = await executeOperation(db, guest, operations.viewer);
      assert.equal(anonymous?.errors, undefined);
      assert.equal((anonymous?.data?.auth as AuthState).banks, null);
      const api = (token = cookie) => {
        async function run<T = AuthState>(key: keyof typeof operations, variables?: Record<string, unknown>, field = "auth") {
          const auth = authResolvers(sql, secret, token,
            value => { cookie = value; }, async (_, digits) => { code = digits; });
          const result = await executeOperation(db, auth, operations[key], variables);
          assert.ok(result);
          const error = result.errors?.[0];
          if (error) throw error.originalError ?? error;
          return result.data![field] as T;
        }
        return {
          viewer: () => run("viewer"),
          requestCode: (args: Variables["requestCode"]) => run("requestCode", args),
          verifyCode: (args: Variables["verifyCode"]) => run("verifyCode", args),
          register: (args: Variables["register"]) => run("register", args),
          history: (args: { accountId: string; before?: string }) => run<HistoryPage>("history", args, "history"),
          checkout: (bankId: string) => run<string>("checkout", { bankId, lang: "cs" }, "checkout"),
          logout: () => run("logout"),
        };
      };
      const email = "test@example.com";
      const request = () => api().requestCode({ email, lang: "cs" });
      const verify = () => api().verifyCode({ email, code });
      const age = () => sql`update otps set created_at = created_at - interval '2 minutes'`;

      await request();
      await assert.rejects(request(), { code: "limited" });
      const wrong = code === "000000" ? "111111" : "000000";
      for (let i = 1; i <= 5; i++) {
        await assert.rejects(api().verifyCode({ email, code: wrong }), { code: i === 5 ? "locked" : "incorrect" });
      }
      await assert.rejects(verify(), { code: "expired" });
      await age();
      await request();
      await sql`update otps set expires_at = now() - interval '1 minute', created_at = now() - interval '12 minutes'`;
      await assert.rejects(verify(), { code: "expired" });
      await request();
      const oldCookie = cookie;
      const oldCode = code;
      await age();
      await request();
      await assert.rejects(api(oldCookie).verifyCode({ email, code: oldCode }), { code: "expired" });
      const challenge = cookie;
      const results = await Promise.allSettled([verify(), verify()]);
      assert.equal(results.filter(result => result.status === "fulfilled").length, 1);
      await assert.rejects(api(challenge).verifyCode({ email, code }), { code: "expired" });
      assert.equal((await api().viewer()).stage, "registration");

      const input: Registration = {
        name: "Jana", bank: "Rodina", email, lang: "cs", currency: "CZK", timezone: "Europe/Prague",
        child: { name: "Jan", opening: "1,50", allowance: "30", frequency: "weekly", interest: "1.25" },
      };
      await assert.rejects(api().register({ input: { ...input, email: "other@example.com" } }), { code: "expired" });
      await assert.rejects(api().register({ input: { ...input, bank: " " } }), { code: "invalid" });
      const proof = cookie;
      const registrations = await Promise.allSettled([api().register({ input }), api().register({ input })]);
      assert.equal(registrations.filter(result => result.status === "fulfilled").length, 1);
      await assert.rejects(api(proof).register({ input }), { code: "expired" });
      const viewer = await api().viewer();
      assert.equal(viewer.banks?.length, 1);
      assert.equal(viewer.banks?.[0].accounts[0].balance, "150");
      const [row] = await sql`select s.amount, r.credit_rate, t.amount as opening from schedules s
        join rates r on r.account_id = s.account_id join transactions t on t.account_id = s.account_id`;
      assert.equal(row.amount, "3000");
      assert.equal(row.credit_rate, 125);
      assert.equal(row.opening, "150");
      const bank = viewer.banks![0];
      const accountId = bank.accounts[0].id;
      const [owner] = await sql`select id from users where email = ${email}`;
      assert.equal(bank.status, "trial");
      assert.equal(bank.isOwner, true);
      assert.equal(bank.checkoutEnabled, false);
      await assert.rejects(api().checkout(bank.id), { code: "invalid" });
      await sql`insert into accounts (bank_id, name, currency, balance, archived_at)
        values (${bank.id}, 'Archived', 'CZK', 0, now()), (${bank.id}, 'Large', 'CZK', 9007199254740993, null)`;
      const accounts = (await api().viewer()).banks![0].accounts;
      assert.deepEqual(accounts.map(a => a.balance), ["150", "9007199254740993"]);
      const [duration] = await sql`select (ends_at - created_at) = interval '2160 hours' as correct
        from bank_trials t join banks b on t.bank_id = b.id where b.id = ${bank.id}`;
      assert.equal(duration.correct, true);
      const second = await sql.begin(tx => createBank(tx, owner.id, "Second", "USD", "UTC"));
      const status = async (id: string) => (await api().viewer()).banks?.find(b => b.id === id)?.status;
      assert.equal(await status(second), "readOnly");
      await assert.rejects(sql`insert into accounts (bank_id, name, currency) values (${second}, 'Child', 'USD')`, /read-only/);
      await sql`update bank_trials set ends_at = now() where bank_id = ${bank.id}`;
      assert.equal(await status(bank.id), "readOnly");
      assert.equal((await api().history({ accountId })).entries[0].amount, "150");
      await assert.rejects(sql`update accounts set balance = 0 where id = ${accountId}`, /read-only/);
      await assert.rejects(sql`delete from transactions where account_id = ${accountId}`, /read-only/);
      await assert.rejects(sql`update schedules set amount = 100 where account_id = ${accountId}`, /read-only/);
      await assert.rejects(sql`update rates set credit_rate = 0 where account_id = ${accountId}`, /read-only/);

      const [paid, duplicate] = await Promise.all([
        recordAnnualPayment(sql, bank.id, "test-1"), recordAnnualPayment(sql, bank.id, "test-1"),
      ]);
      assert.deepEqual(paid, duplicate);
      assert.equal(await status(bank.id), "paid");
      assert.equal(await status(second), "readOnly");
      await assert.rejects(recordAnnualPayment(sql, second, "test-1"), /different bank/);
      const renewed = await recordAnnualPayment(sql, bank.id, "test-2");
      assert.equal(renewed.getUTCFullYear(), paid.getUTCFullYear() + 1);
      await sql`insert into transactions (account_id, user_id, amount, name)
        select ${accountId}, ${owner.id}, 1, 'Test' from generate_series(1, 20)`;
      const firstPage = await api().history({ accountId });
      assert.equal(firstPage.entries.length, 20);
      assert.ok(firstPage.next);
      assert.equal((await api().history({ accountId, before: firstPage.next })).entries.length, 1);

      const [other] = await sql`insert into users (name, email) values ('Other', 'other@example.com') returning id`;
      await sql`update members set role = 'admin' where bank_id = ${bank.id}`;
      await sql`insert into members (bank_id, user_id, role) values (${bank.id}, ${other.id}, 'owner')`;
      assert.equal(await status(bank.id), "paid");
      const ids = await Promise.all(["A", "B"].map(name =>
        sql.begin(tx => createBank(tx, other.id, name, "CZK", "UTC"))));
      const trials = await sql`select bank_id from bank_trials where founder_id = ${other.id}`;
      assert.equal(trials.length, 1);
      assert.ok(ids.includes(trials[0].bank_id));
      const visible = (await api().viewer()).banks!;
      assert.deepEqual(visible.map(b => b.id), [bank.id, second]);
      assert.equal(visible[0].isOwner, false);
      await sql`delete from members where user_id = ${owner.id} and bank_id = ${bank.id}`;
      assert.deepEqual((await api().viewer()).banks?.map(b => b.id), [second]);
      assert.equal((await api().history({ accountId })).entries.length, 0);
      await sql`update bank_payments set paid_until = now() where bank_id = ${bank.id}`;
      await assert.rejects(sql`delete from accounts where id = ${accountId}`, /read-only/);

      const session = cookie;
      await api().logout();
      assert.equal((await api(session).viewer()).stage, "guest");
      await age();
      await request();
      assert.equal((await verify()).stage, "signedIn");
      await sql`update sessions set created_at = now() - interval '31 days', expires_at = now() - interval '1 day'`;
      assert.equal((await api().viewer()).stage, "guest");

      await age();
      await assert.rejects(request(), { code: "limited" });
      const another = "another@example.com";
      await api().requestCode({ email: another, lang: "cs" });
      await api().verifyCode({ email: another, code });
      await sql`update otps set verified_at = now() - interval '21 minutes' where email = ${another}`;
      assert.equal((await api().viewer()).stage, "guest");
      await assert.rejects(api().register({ input: { ...input, email: another } }), { code: "expired" });
      await testCheckout(sql);
    });
  } finally {
    execFileSync("dropdb", args);
  }
}
