import { withDb } from "../../packages/db/src/db.ts";
import { sendReminders } from "../../packages/backend/src/reminders.ts";
import { configureCheckout } from "../../packages/backend/src/checkout.ts";

export async function main() {
  const origin = process.env.APP_ORIGIN;
  if (!origin || new URL(origin).origin !== origin || !origin.startsWith("https://") || !configureCheckout(origin))
    throw new Error("Configure HTTPS APP_ORIGIN and Stripe before sending reminders");
  await withDb(db => sendReminders(db.$client, origin));
}
