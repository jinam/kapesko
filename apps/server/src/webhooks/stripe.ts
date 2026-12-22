import { handleStripeEvent, type Checkout } from "@kapesko/backend/checkout";
import type { Database } from "@kapesko/db";

export async function stripeWebhook(db: Database, checkout: Checkout, signature: string | string[] | undefined, body: Buffer) {
  if (typeof signature !== "string") return false;
  let event;
  try {
    event = checkout.stripe.webhooks.constructEvent(body, signature, checkout.secret);
  } catch { return false; }
  await handleStripeEvent(db.$client, checkout, event);
  return true;
}
