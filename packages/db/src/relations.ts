import { defineRelations } from "drizzle-orm";
import * as schema from "./schema.ts";

export const relations = defineRelations(schema, (r) => ({
  bankPayments: {
    bank: r.one.banks({ from: r.bankPayments.bankId, to: r.banks.id, optional: false }),
  },
  bankTrials: {
    bank: r.one.banks({ from: r.bankTrials.bankId, to: r.banks.id }),
    founder: r.one.users({ from: r.bankTrials.founderId, to: r.users.id, optional: false }),
  },
  banks: {
    payments: r.many.bankPayments(),
    trial: r.one.bankTrials({ from: r.banks.id, to: r.bankTrials.bankId }),
    members: r.many.members(),
    users: r.many.users({
      from: r.banks.id.through(r.members.bankId),
      to: r.users.id.through(r.members.userId),
    }),
    accounts: r.many.accounts(),
    invitations: r.many.invitations(),
  },
  users: {
    trial: r.one.bankTrials({ from: r.users.id, to: r.bankTrials.founderId }),
    memberships: r.many.members(),
    banks: r.many.banks({
      from: r.users.id.through(r.members.userId),
      to: r.banks.id.through(r.members.bankId),
    }),
    accounts: r.many.accounts(),
    transactions: r.many.transactions(),
    sentInvitations: r.many.invitations(),
    sessions: r.many.sessions(),
  },
  members: {
    bank: r.one.banks({ from: r.members.bankId, to: r.banks.id, optional: false }),
    user: r.one.users({ from: r.members.userId, to: r.users.id, optional: false }),
  },
  accounts: {
    bank: r.one.banks({ from: r.accounts.bankId, to: r.banks.id, optional: false }),
    user: r.one.users({ from: r.accounts.userId, to: r.users.id }),
    schedules: r.many.schedules(),
    rate: r.one.rates({ from: r.accounts.id, to: r.rates.accountId }),
    transactions: r.many.transactions(),
    invitations: r.many.invitations(),
  },
  schedules: {
    account: r.one.accounts({ from: r.schedules.accountId, to: r.accounts.id, optional: false }),
    transactions: r.many.transactions(),
  },
  rates: {
    account: r.one.accounts({ from: r.rates.accountId, to: r.accounts.id, optional: false }),
    transactions: r.many.transactions(),
  },
  transactions: {
    account: r.one.accounts({ from: r.transactions.accountId, to: r.accounts.id, optional: false }),
    user: r.one.users({ from: r.transactions.userId, to: r.users.id }),
    schedule: r.one.schedules({
      from: [r.transactions.scheduleId, r.transactions.accountId],
      to: [r.schedules.id, r.schedules.accountId],
    }),
    rate: r.one.rates({
      from: [r.transactions.rateId, r.transactions.accountId],
      to: [r.rates.id, r.rates.accountId],
    }),
  },
  invitations: {
    sender: r.one.users({ from: r.invitations.userId, to: r.users.id, optional: false }),
    bank: r.one.banks({ from: r.invitations.bankId, to: r.banks.id }),
    account: r.one.accounts({ from: r.invitations.accountId, to: r.accounts.id }),
  },
  sessions: {
    user: r.one.users({ from: r.sessions.userId, to: r.users.id, optional: false }),
  },
}));
