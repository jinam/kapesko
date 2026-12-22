import { testCheckout } from "../../packages/backend/src/checkout.test.ts";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHmac, randomUUID } from "node:crypto";
import { readdirSync } from "node:fs";
import { createBank, recordAnnualPayment } from "../../packages/backend/src/billing.ts";
import { appDestination, paths } from "../../packages/utils/src/paths.ts";
import type { AuthRequests, Registration, Session } from "../../packages/auth/src/index.ts";
import { operations, type User, type HistoryPage } from "../../packages/graphql/src/index.ts";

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
    const origin = "http://localhost:3000";
    Object.assign(process.env, {
      NODE_ENV: "development", APP_ORIGIN: origin, PORT: "0", LOG_LEVEL: "silent", TRUST_PROXY: "0",
      STRIPE_SECRET_KEY: "", STRIPE_PRODUCT_ID: "", STRIPE_WEBHOOK_SECRET: "",
    });
    const { startServer } = await import("../../apps/server/src/server.ts");
    const { schema } = await import("../../apps/server/src/schema.ts");
    assert.deepEqual(Object.keys(schema.getQueryType()!.getFields()).sort(), ["history", "me"]);
    assert.deepEqual(Object.keys(schema.getMutationType()!.getFields()), ["checkout"]);
    assert.equal(schema.getType("Auth"), undefined);
    await withDb(async db => {
      let code = "";
      const server = await startServer({ db, frontend: async () => async page => page, deliver: async (_, digits) => { code = digits; } });
      try {
        const address = server.server.address();
        assert.ok(address && typeof address !== "string");
        const base = "http://127.0.0.1:" + address.port;
        const sql = db.$client;
        const [current] = await sql`select current_database() as name`;
        assert.equal(current.name, database);
        let cookie = "";
        const page = async (url: string, token = cookie) => {
          const result = await server.inject({ url, headers: { cookie: token } });
          assert.equal(result.headers["cache-control"], "private, no-store");
          return result;
        };
        assert.equal((await page("/")).body, "website");
        assert.equal((await page("/", "kapesko=session.invalid")).body, "website");
        assert.equal((await page("/privacy")).body, "privacy");
        for (const name of ["login", "register"]) assert.equal((await page("/" + name)).body, name);
        assert.equal((await page("/app")).headers.location, "/login");
        for (const target of [null, "/application", "/app/../login", "//example.com/app", "https://example.com/app"]) {
          assert.equal(appDestination(target, origin), "/app");
        }
        const deepLink = "/app?payment=example";
        assert.equal(appDestination(deepLink, origin), origin + deepLink);
        for (const url of [deepLink, "/app/unknown?ref=123&x=abc"]) {
          const result = await page(url);
          assert.equal(result.statusCode, 302);
          assert.equal(result.headers.location, "/login?returnTo=" + encodeURIComponent(url));
        }
        const missingPages = ["/bank/abc", "/cz", "/cz/", "/cz/index.html", "/index.html", "/unknown", "/application"];
        for (const url of [...missingPages, "/api/unknown", "/assets/unknown", "/_czk/", "/_czk/index.html", "/graphql", "/graphiql"]) {
          assert.equal((await server.inject({ url })).statusCode, 404);
        }
        const api = (token = cookie) => {
          async function send(path: string, input?: unknown) {
            const get = path === paths.auth.session;
            const response = await fetch(base + path, {
              method: get ? "GET" : "POST",
              headers: { cookie: token, ...(get ? {} : { origin, "content-type": "application/json" }) },
              body: get ? undefined : JSON.stringify(input ?? {}),
            });
            const result = await response.json();
            if (!response.ok) {
              const issue = result.errors?.[0]?.extensions ?? result;
              throw Object.assign(new Error(issue.code), issue, { status: response.status });
            }
            const next = response.headers.get("set-cookie");
            if (next) {
              assert.match(next, /HttpOnly/i);
              assert.match(next, /SameSite=Lax/i);
              cookie = next.split(";")[0];
            }
            return result;
          }
          async function graph<T>(key: keyof typeof operations, variables?: Record<string, unknown>): Promise<T> {
            const result = await send(paths.graphql, { query: operations[key], variables });
            return result.data[key];
          }
          return {
            session: (): Promise<Session> => send(paths.auth.session),
            me: () => graph<User>("me"),
            requestCode: (args: AuthRequests["requestCode"]) => send(paths.auth.requestCode, args),
            verifyCode: (args: AuthRequests["verifyCode"]) => send(paths.auth.verifyCode, args),
            register: ({ input }: { input: Registration }) => send(paths.auth.register, input),
            history: (args: { accountId: string; before?: string }) => graph<HistoryPage>("history", args),
            checkout: (bankId: string) => graph<string>("checkout", { bankId, lang: "cs" }),
            logout: () => send(paths.auth.logout),
            send,
          };
        };
        assert.equal((await api().session()).stage, "guest");
        for (const query of Object.values(operations)) {
          await assert.rejects(api().send(paths.graphql, { query }), { status: 401, code: "expired" });
        }
        const foreign = await fetch(base + paths.auth.requestCode, {
          method: "POST", headers: { origin: "https://other.example", "content-type": "application/json" }, body: "{}",
        });
        assert.equal(foreign.status, 403);
        const email = "test@example.com";
        const request = () => api().requestCode({ email, lang: "cs" });
        const verify = () => api().verifyCode({ email, code });
        const age = () => sql`update otps set created_at = created_at - interval '2 minutes'`;

        await request();
        assert.equal((await api().session()).stage, "code");
        await assert.rejects(api().me(), { status: 401 });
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
        assert.equal((await api().session()).stage, "registration");

        await assert.rejects(api().me(), { status: 401 });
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
        assert.deepEqual(await api().session(), { stage: "signedIn" });
        await assert.rejects(api().send(paths.graphql, { query: "{ viewer { stage } }" }), { status: 400 });
        const viewer = await api().me();
        for (const url of ["/", "/login", "/register", "/app/"]) {
          const result = await page(url);
          assert.equal(result.statusCode, 302);
          assert.equal(result.headers.location, "/app");
        }
        assert.equal((await page("/privacy")).body, "privacy");
        for (const url of ["/app", "/app/bank/" + viewer.banks[0].id, "/app/unknown"]) {
          assert.equal((await page(url)).body, "client");
        }
        for (const url of missingPages) {
          assert.equal((await server.inject({ url, headers: { cookie } })).statusCode, 404);
        }
        assert.equal(viewer.email, email);
        assert.equal(viewer.name, input.name);
        assert.equal(viewer.banks.length, 1);
        assert.equal(viewer.banks[0].accounts[0].balance, "150");
        const [row] = await sql`select s.amount, r.credit_rate, t.amount as opening from schedules s
          join rates r on r.account_id = s.account_id join transactions t on t.account_id = s.account_id`;
        assert.equal(row.amount, "3000");
        assert.equal(row.credit_rate, 125);
        assert.equal(row.opening, "150");
        const bank = viewer.banks[0];
        const accountId = bank.accounts[0].id;
        const [owner] = await sql`select id from users where email = ${email}`;
        assert.equal(viewer.id, owner.id);
        assert.equal(bank.status, "trial");
        assert.equal(bank.isOwner, true);
        assert.equal(bank.checkoutEnabled, false);
        await assert.rejects(api().checkout(bank.id), { code: "invalid" });
        await sql`insert into accounts (bank_id, name, currency, balance, archived_at)
          values (${bank.id}, 'Archived', 'CZK', 0, now()), (${bank.id}, 'Large', 'CZK', 9007199254740993, null)`;
        const accounts = (await api().me()).banks[0].accounts;
        assert.deepEqual(accounts.map(a => a.balance), ["150", "9007199254740993"]);
        const [duration] = await sql`select (ends_at - created_at) = interval '2160 hours' as correct
          from bank_trials t join banks b on t.bank_id = b.id where b.id = ${bank.id}`;
        assert.equal(duration.correct, true);
        const second = await sql.begin(tx => createBank(tx, owner.id, "Second", "USD", "UTC"));
        const status = async (id: string) => (await api().me()).banks.find(b => b.id === id)?.status;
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
        const visible = (await api().me()).banks;
        assert.deepEqual(visible.map(b => b.id), [bank.id, second]);
        assert.equal(visible[0].isOwner, false);
        await sql`delete from members where user_id = ${owner.id} and bank_id = ${bank.id}`;
        assert.deepEqual((await api().me()).banks.map(b => b.id), [second]);
        assert.equal((await api().history({ accountId })).entries.length, 0);
        await sql`update bank_payments set paid_until = now() where bank_id = ${bank.id}`;
        await assert.rejects(sql`delete from accounts where id = ${accountId}`, /read-only/);

        const session = cookie;
        await api().logout();
        assert.equal((await page("/", session)).body, "website");
        await assert.rejects(api(session).me(), { status: 401 });
        assert.equal((await api(session).session()).stage, "guest");
        await age();
        await request();
        assert.equal((await verify()).stage, "signedIn");
        await sql`update sessions set created_at = now() - interval '31 days', expires_at = now() - interval '1 day'`;
        assert.equal((await api().session()).stage, "guest");

        await assert.rejects(api().me(), { status: 401 });
        await age();
        await assert.rejects(request(), { code: "limited" });
        const another = "another@example.com";
        await api().requestCode({ email: another, lang: "cs" });
        await api().verifyCode({ email: another, code });
        await sql`update otps set verified_at = now() - interval '21 minutes' where email = ${another}`;
        assert.equal((await api().session()).stage, "guest");
        await assert.rejects(api().register({ input: { ...input, email: another } }), { code: "expired" });
        await testCheckout(sql);
      } finally {
        await server.close();
      }

      Object.assign(process.env, {
        TRUST_PROXY: "1", STRIPE_SECRET_KEY: "sk_test_fixture",
        STRIPE_PRODUCT_ID: "prod_fixture", STRIPE_WEBHOOK_SECRET: "whsec_fixture",
      });
      const edge = await startServer({
        db, frontend: async () => async () => '<div id="root"></div>', deliver: async () => {},
      });
      try {
        for (const country of ["CZ", "US", "GB", "XX"]) {
          const currency = country === "CZ" ? "CZK" : "USD";
          const headers = { "cf-ipcountry": country };
          const home = await edge.inject({ url: "/?currency=USD", headers });
          assert.ok(home.body.includes(`data-currency="${currency}"`));
          const state = await edge.inject({ url: paths.auth.session, headers });
          assert.equal(state.json().billingCurrency, currency);
        }
        for (let n = 1; n <= 31; n++) {
          const response = await edge.inject({ method: "POST", url: paths.auth.requestCode, headers: { origin }, payload: {} });
          assert.equal(response.statusCode, n === 31 ? 429 : 400);
          if (n === 31) assert.equal(response.json().code, "limited");
        }
        // Verify that the parser preserves the exact signed bytes, including whitespace.
        const payload = '{ "type": "ping", "livemode": false, "data": { "object": {} } }';
        const now = Math.floor(Date.now() / 1000);
        const signature = createHmac("sha256", "whsec_fixture").update(now + "." + payload).digest("hex");
        const headers = { "content-type": "application/json", "stripe-signature": `t=${now},v1=${signature}` };
        for (const body of [payload, payload.trim() + " "]) {
          const result = await edge.inject({ method: "POST", url: paths.stripeWebhook, headers, payload: body });
          assert.equal(result.statusCode, body === payload ? 200 : 400);
        }
      } finally {
        await edge.close();
      }
    });
  } finally {
    execFileSync("dropdb", args);
  }
}
