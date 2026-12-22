import type { JamTaskContext } from "@jinam/jam";
import { env } from "../../packages/db/src/env.ts";
import { withDb, type Database } from "../../packages/db/src/db.ts";
import * as schema from "../../packages/db/src/schema.ts";
import { family, grandparents } from "./seed/banks.ts";
import { invitations } from "./seed/invitations.ts";
import { members } from "./seed/members.ts";
import { history } from "./seed/transactions.ts";
import { alex, jan, josef, petra, sofie } from "./seed/users.ts";

function localDatabase() {
  const url = new URL(env.DATABASE_URL);
  if (
    !["development", "test"].includes(process.env.NODE_ENV ?? "development") ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    !/^\/kapesko(?:_test(?:_\d+)?)?$/.test(url.pathname) ||
    url.searchParams.has("host")
  ) {
    throw new Error("Seeding is restricted to local Kapesko development and test databases.");
  }
  return url;
}

export async function main({ yargs }: JamTaskContext) {
  const { reset } = await yargs
    .option("reset", { type: "boolean", default: false, description: "Clear all local application data first" })
    .strict()
    .parseAsync();

  const url = localDatabase();
  const previousZone = process.env.TZ;
  try {
    process.env.TZ = family.timezone;
    const result = await withDb((db) => seed(db, url, reset));
    console.log(result);
  } finally {
    if (previousZone === undefined) delete process.env.TZ;
    else process.env.TZ = previousZone;
  }
}

function seed(db: Database, url: URL, reset: boolean) {
  return db.transaction(async (tx) => {
    const [server] = await tx.execute(`
      SELECT current_database() AS name, inet_server_addr() IN ('127.0.0.1', '::1') AS local
    `);
    if (Array.isArray(server) || !server.local || server.name !== url.pathname.slice(1)) {
      throw new Error("Unexpected seed target.");
    }
    await tx.execute("SELECT pg_advisory_xact_lock(hashtext('kapesko.seed'))");
    if (reset) {
      await tx.execute(`
        TRUNCATE bank_checkouts, bank_reminders, bank_trials, bank_payments, sessions, otps, invitations, transactions, rates, schedules, accounts, members, banks, users
      `);
    } else if (await tx.query.banks.findFirst({ where: { id: { in: [family.id, grandparents.id] } } })) {
      return "Seed already present. Existing data left unchanged.";
    }

    const now = new Date();
    const data = history(now);
    const timestamps = { createdAt: data.start, updatedAt: data.start };
    await tx.insert(schema.users).values([jan, petra, josef, alex, sofie].map(u => ({ ...u, ...timestamps })));
    await tx.insert(schema.banks).values([family, grandparents].map(b => ({ ...b, billingLanguage: "cs", billingCurrency: "CZK", ...timestamps })));
    await tx.insert(schema.members).values(members.map(m => ({ ...m, ...timestamps })));
    const owners = members.filter(member => member.role === "owner");
    await tx.insert(schema.bankTrials).values(owners.map(m => ({
      founderId: m.userId, bankId: m.bankId, endsAt: new Date(data.start.getTime() + 90 * 86400000),
    })));
    await tx.insert(schema.bankPayments).values(owners.map(m => ({
      bankId: m.bankId, reference: "seed-" + m.bankId, paidUntil: new Date(now.getTime() + 365 * 86400000),
    })));
    await tx.insert(schema.accounts).values(data.accounts.map(a => ({ ...a, createdAt: data.start })));
    await tx.insert(schema.schedules).values(data.schedules.map(s => ({ ...s, createdAt: data.start })));
    await tx.insert(schema.rates).values(data.rates.map(r => ({ ...r, createdAt: data.start })));
    await tx.insert(schema.transactions).values(data.transactions);
    await tx.insert(schema.invitations).values(invitations(now, data.start));
    return `Seeded ${server.name} with ${data.accounts.length} accounts and ${data.transactions.length} transactions.`;
  });
}
