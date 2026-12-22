import Stripe from "stripe";
import type { Sql, TransactionSql } from "postgres";
import { annualPrices, type Currency, type Locale } from "@kapesko/i18n";
import { extendAccess } from "./billing.ts";

export function configureCheckout(origin: string) {
  const { STRIPE_SECRET_KEY: key, STRIPE_WEBHOOK_SECRET: secret, STRIPE_PRODUCT_ID: product } = process.env;
  if (!key && !secret && !product) return;
  if (!key || !secret?.startsWith("whsec_") || !product?.startsWith("prod_")) {
    throw new Error("Incomplete Stripe configuration");
  }
  const live = key.startsWith("sk_live_") || key.startsWith("rk_live_");
  if (live && (process.env.NODE_ENV !== "production" || !origin.startsWith("https://"))) {
    throw new Error("Live payments require production and HTTPS");
  }
  const stripe = new Stripe(key, { timeout: 8000, maxNetworkRetries: 1 });
  return { origin, product, secret, live, stripe };
}

export type Checkout = NonNullable<ReturnType<typeof configureCheckout>>;

export async function startCheckout(sql: Sql, config: Checkout, userId: string, bankId: string, lang: Locale) {
  return sql.begin(async tx => {
    const [owner] = await tx`select b.billing_currency, u.email from banks b
      join members m on m.bank_id = b.id join users u on u.id = m.user_id
      where b.id = ${bankId} and m.user_id = ${userId} and m.role = 'owner' for update of b, m`;
    if (!owner) throw new Error("Only the owner can pay");
    const currency: Currency = owner.billing_currency;
    const amount = annualPrices[currency];
    if (!amount) throw new Error("Unsupported bank currency");
    const sessions = config.stripe.checkout.sessions;
    const [pending] = await tx`select * from bank_checkouts where bank_id = ${bankId}
      and status in ('open', 'processing') order by created_at desc limit 1`;
    if (pending) {
      const session = await sessions.retrieve(pending.id);
      if (session.status === "complete") throw new Error("Payment awaiting confirmation");
      if (session.status === "open" && session.url) {
        if (pending.buyer_id === userId && pending.amount === amount && pending.currency === currency) return session.url;
        await sessions.expire(session.id);
      }
      await tx`update bank_checkouts set status = 'expired' where id = ${pending.id}`;
    }
    const back = `${config.origin}/bank/${bankId}?lang=${lang}&currency=${currency}&bank=${bankId}`;
    const session = await sessions.create({
      mode: "payment",
      managed_payments: { enabled: true },
      adaptive_pricing: { enabled: false },
      customer_email: owner.email,
      locale: lang,
      client_reference_id: bankId,
      metadata: { bankId, buyerId: userId, purpose: "bank-year" },
      line_items: [{ quantity: 1, price_data: {
        product: config.product, currency: currency.toLowerCase(), unit_amount: amount, tax_behavior: "inclusive",
      } }],
      success_url: back + "&payment={CHECKOUT_SESSION_ID}",
      cancel_url: back + "&payment=cancelled",
      expires_at: Math.floor(Date.now() / 1000) + 3600,
    });
    if (!session.url || session.livemode !== config.live || !session.managed_payments?.enabled ||
        session.amount_total !== amount || session.currency !== currency.toLowerCase()) {
      throw new Error("Unexpected checkout configuration");
    }
    await tx`insert into bank_checkouts (id, bank_id, buyer_id, currency, amount, expires_at)
      values (${session.id}, ${bankId}, ${userId}, ${currency}, ${amount}, to_timestamp(${session.expires_at}))`;
    return session.url;
  });
}

// Preserve any later paid years when an earlier purchase is fully refunded.
async function revokePayment(tx: TransactionSql, bankId: string, reference: string) {
  const [removed] = await tx`delete from bank_payments where reference = ${reference} and bank_id = ${bankId}
    returning recorded_at::text as recorded`;
  if (!removed) return;
  const later = await tx`select reference from bank_payments where bank_id = ${bankId}
    and recorded_at >= ${removed.recorded} order by recorded_at, reference`;
  for (const payment of later) {
    await tx`update bank_payments p set paid_until = ((greatest(p.recorded_at,
        (select ends_at from bank_trials where bank_id = p.bank_id),
        (select max(paid_until) from bank_payments where bank_id = p.bank_id and recorded_at < p.recorded_at)
      ) at time zone 'UTC') + interval '1 year') at time zone 'UTC'
      where p.reference = ${payment.reference}`;
  }
}

export async function handleStripeEvent(sql: Sql, config: Checkout, event: Stripe.Event) {
  if (event.livemode !== config.live) throw new Error("Wrong Stripe environment");
  if (event.type === "charge.refunded") {
    const charge = event.data.object;
    if (!charge.refunded || typeof charge.payment_intent !== "string") return;
    const intent = charge.payment_intent;
    // The refund event can arrive before checkout.session.completed.
    const [session] = (await config.stripe.checkout.sessions.list({ payment_intent: intent, limit: 1 })).data;
    if (!session) return;
    await sql.begin(async tx => {
      const [order] = await tx`select * from bank_checkouts where id = ${session.id}`;
      if (!order) return;
      await tx`select id from banks where id = ${order.bank_id} for update`;
      await tx`update bank_checkouts set status = 'refunded', payment_intent = ${intent} where id = ${session.id}`;
      await revokePayment(tx, order.bank_id, session.id);
    });
    return;
  }
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded"
    && event.type !== "checkout.session.async_payment_failed" && event.type !== "checkout.session.expired") return;
  const session = event.data.object;
  if (session.metadata?.purpose !== "bank-year") return;
  await sql.begin(async tx => {
    const [order] = await tx`select c.* from bank_checkouts c join banks b on c.bank_id = b.id
      where c.id = ${session.id} for update of b, c`;
    if (!order) return;
    if (["paid", "refunded"].includes(order.status)) return;
    if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
      await tx`update bank_checkouts set status = 'failed' where id = ${session.id}`;
      return;
    }
    if (session.mode !== "payment" || !session.managed_payments?.enabled || session.livemode !== config.live ||
        session.metadata?.bankId !== order.bank_id || session.metadata?.buyerId !== order.buyer_id ||
        session.client_reference_id !== order.bank_id || session.amount_total !== order.amount ||
        session.currency !== order.currency.toLowerCase()) throw new Error("Checkout does not match stored order");
    if (session.payment_status !== "paid") {
      await tx`update bank_checkouts set status = 'processing' where id = ${session.id} and status = 'open'`;
      return;
    }
    if (typeof session.payment_intent !== "string") throw new Error("Missing payment intent");
    await extendAccess(tx, order.bank_id, session.id);
    await tx`update bank_checkouts set status = 'paid', payment_intent = ${session.payment_intent} where id = ${session.id}`;
  });
}
