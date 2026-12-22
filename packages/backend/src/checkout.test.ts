import assert from "node:assert/strict";
import type { Sql } from "postgres";
import Stripe from "stripe";
import { createBank } from "./billing.ts";
import { handleStripeEvent, startCheckout } from "./checkout.ts";
import { sendReminders } from "./reminders.ts";

export async function testCheckout(sql: Sql) {
  const stripe = new Stripe("sk_test_fixture");
  const origin = "https://app.example.com";
  const config = { stripe, origin, product: "prod_test", live: false, secret: "whsec_fixture" };
  const [user] = await sql`insert into users (name, email) values ('Owner', 'owner@example.org') returning id`;
  const bankId = await sql.begin(tx => createBank(tx, user.id, "Bank", "EUR", "UTC", "CZK", "cs"));
  const buy = (id = user.id) => startCheckout(sql, config, id, bankId, "cs");
  const access = async () => (await sql`select * from bank_access where bank_id = ${bankId}`)[0];
  let count = 0;
  const session = {
    id: "cs_test_1", client_reference_id: bankId, metadata: { bankId, buyerId: user.id, purpose: "bank-year" },
    mode: "payment", managed_payments: { enabled: true }, payment_intent: "pi_test_1",
    payment_status: "paid", amount_total: 9900, currency: "czk", livemode: false,
    url: "https://checkout.example.com", expires_at: Math.floor(Date.now() / 1000) + 3600,
  };
  Object.assign(stripe.checkout.sessions, {
    async create(params: Stripe.Checkout.SessionCreateParams) {
      count++;
      assert.equal(params.mode, "payment");
      assert.equal(params.success_url, origin + "/app?payment={CHECKOUT_SESSION_ID}");
      assert.equal(params.cancel_url, origin + "/app?payment=cancelled");
      assert.deepEqual(params.managed_payments, { enabled: true });
      assert.deepEqual(params.line_items, [{ quantity: 1, price_data: {
        product: config.product, currency: "czk", unit_amount: 9900, tax_behavior: "inclusive",
      } }]);
      assert.deepEqual(params.metadata, session.metadata);
      return session;
    },
    async retrieve() { return { ...session, status: "open" }; },
    async list() { return { data: [session] }; },
  });
  const event = (type: string, object: object) => {
    const payload = JSON.stringify({ type, livemode: false, data: { object } });
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret: config.secret });
    assert.throws(() => stripe.webhooks.constructEvent(payload + " ", header, config.secret));
    return handleStripeEvent(sql, config, stripe.webhooks.constructEvent(payload, header, config.secret));
  };
  await assert.rejects(buy("00000000-0000-4000-8000-000000000000"), /owner/);
  assert.deepEqual(await Promise.all([buy(), buy()]), [session.url, session.url]);
  assert.equal(count, 1);
  const completed = "checkout.session.completed";
  await assert.rejects(event(completed, { ...session, amount_total: 99 }), /match/);
  await assert.rejects(event(completed, { ...session, client_reference_id: "wrong" }), /match/);
  await event(completed, { ...session, payment_status: "unpaid" });
  assert.equal((await access()).status, "trial");
  const trial = (await access()).valid_until;
  const expected = new Date(trial);
  expected.setUTCFullYear(expected.getUTCFullYear() + 1);
  await Promise.all([event("checkout.session.async_payment_succeeded", session), event(completed, session)]);
  assert.deepEqual((await access()).valid_until, expected);
  const refund = () => event("charge.refunded", { refunded: true, payment_intent: session.payment_intent });
  await refund();
  await event(completed, session);
  assert.deepEqual((await access()).valid_until, trial);
  session.id = "cs_test_2";
  session.payment_intent = "pi_test_2";
  await buy();
  await refund();
  await event(completed, session);
  assert.deepEqual((await access()).valid_until, trial);

  const mail: string[] = [];
  const remind = () => sendReminders(sql, origin, async message => {
    assert.match(message.text, /Nic vám automaticky nestrhneme/);
    assert.equal(message.text.split("\n").at(-1), origin + "/app");
    mail.push(message.to);
  });
  await sql`update bank_trials set ends_at = now() + interval '7 days' where bank_id = ${bankId}`;
  await assert.rejects(sendReminders(sql, origin, async () => { throw new Error("offline"); }));
  await Promise.all([remind(), remind()]);
  assert.deepEqual(mail, ["owner@example.org"]);
  await sql`update bank_trials set ends_at = now() + interval '1 day' where bank_id = ${bankId}`;
  await remind();
  assert.equal(mail.length, 2);
}
