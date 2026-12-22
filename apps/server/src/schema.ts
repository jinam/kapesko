import SchemaBuilder from "@pothos/core";
import DrizzlePlugin from "@pothos/plugin-drizzle";
import { getTableConfig } from "drizzle-orm/pg-core";
import { execute, parse, validate, type DocumentNode } from "graphql";
import { relations, type Database } from "@kapesko/db";
import type { authResolvers, SessionState } from "@kapesko/backend/auth";
import { operations, type HistoryPage } from "@kapesko/graphql";

type Auth = ReturnType<typeof authResolvers>;
type Context = {
  db: Database;
  auth: Auth;
  access?: Awaited<ReturnType<Auth["bankAccess"]>>;
};

const builder = new SchemaBuilder<{
  Context: Context;
  DrizzleRelations: typeof relations;
  DefaultFieldNullability: false;
}>({
  defaultFieldNullability: false,
  plugins: [DrizzlePlugin],
  drizzle: { client: ctx => ctx.db, getTableConfig, relations },
});

builder.drizzleObject("accounts", {
  name: "Account",
  select: {},
  fields: t => ({
    id: t.exposeID("id"),
    name: t.exposeString("name"),
    currency: t.exposeString("currency"),
    balance: t.string({
      select: { columns: { balance: true } },
      resolve: account => account.balance.toString(),
    }),
  }),
});

const BankStatus = builder.enumType("BankStatus", { values: ["trial", "paid", "readOnly"] as const });

function access(ctx: Context, id: string) {
  const row = ctx.access?.get(id);
  if (!row) throw new Error("Missing bank membership");
  return row;
}

const Bank = builder.drizzleObject("banks", {
  name: "Bank",
  select: { columns: { id: true } },
  fields: t => ({
    id: t.exposeID("id"),
    name: t.exposeString("name"),
    billingCurrency: t.exposeString("billingCurrency"),
    status: t.field({ type: BankStatus, resolve: (bank, _, ctx) => access(ctx, bank.id).status }),
    validUntil: t.string({ nullable: true, resolve: (bank, _, ctx) => access(ctx, bank.id).validUntil }),
    isOwner: t.boolean({ resolve: (bank, _, ctx) => access(ctx, bank.id).isOwner }),
    checkoutEnabled: t.boolean({ resolve: (bank, _, ctx) => access(ctx, bank.id).checkoutEnabled }),
    lastCheckoutId: t.string({ nullable: true, resolve: (bank, _, ctx) => access(ctx, bank.id).lastCheckoutId }),
    paymentStatus: t.string({ nullable: true, resolve: (bank, _, ctx) => access(ctx, bank.id).paymentStatus }),
    accounts: t.relation("accounts", {
      query: { where: { archivedAt: { isNull: true } }, orderBy: { createdAt: "asc", id: "asc" } },
    }),
  }),
});

const AuthState = builder.objectRef<SessionState>("Auth").implement({
  fields: t => ({
    stage: t.exposeString("stage"),
    name: t.exposeString("name", { nullable: true }),
    email: t.exposeString("email", { nullable: true }),
    billingCurrency: t.exposeString("billingCurrency", { nullable: true }),
    retryAfter: t.exposeInt("retryAfter", { nullable: true }),
    banks: t.drizzleField({
      type: [Bank],
      nullable: true,
      resolve: async (query, session, _, ctx) => {
        if (!session.userId) return null;
        ctx.access = await ctx.auth.bankAccess(session.userId);
        if (!ctx.access.size) return [];
        return ctx.db.query.banks.findMany(query({
          where: { id: { in: [...ctx.access.keys()] }, members: { userId: session.userId } },
          orderBy: { createdAt: "asc", id: "asc" },
        }));
      },
    }),
  }),
});

const Entry = builder.objectRef<HistoryPage["entries"][number]>("Entry").implement({
  fields: t => ({
    id: t.exposeID("id"),
    name: t.exposeString("name"),
    amount: t.exposeString("amount"),
    occurredAt: t.exposeString("occurredAt"),
  }),
});
const History = builder.objectRef<HistoryPage>("History").implement({
  fields: t => ({
    entries: t.expose("entries", { type: [Entry] }),
    next: t.exposeID("next", { nullable: true }),
  }),
});

const Child = builder.inputType("Child", {
  fields: t => ({
    name: t.string({ required: true }),
    opening: t.string({ required: true }),
    allowance: t.string({ required: true }),
    frequency: t.string({ required: true }),
    interest: t.string({ required: true }),
  }),
});
const Registration = builder.inputType("Registration", {
  fields: t => ({
    email: t.string({ required: true }),
    name: t.string({ required: true }),
    bank: t.string({ required: true }),
    currency: t.string({ required: true }),
    timezone: t.string({ required: true }),
    lang: t.string({ required: true }),
    billingCurrency: t.string(),
    child: t.field({ type: Child }),
  }),
});

builder.queryType({
  fields: t => ({
    viewer: t.field({ type: AuthState, resolve: (_, __, ctx) => ctx.auth.viewer() }),
    history: t.field({
      type: History,
      args: { accountId: t.arg.id({ required: true }), before: t.arg.id() },
      resolve: (_, { accountId, before }, ctx) => ctx.auth.history({
        accountId: String(accountId), before: before?.toString(),
      }),
    }),
  }),
});

builder.mutationType({
  fields: t => ({
    requestCode: t.field({
      type: AuthState,
      args: { email: t.arg.string({ required: true }), lang: t.arg.string({ required: true }) },
      resolve: (_, args, ctx) => ctx.auth.requestCode(args),
    }),
    verifyCode: t.field({
      type: AuthState,
      args: { email: t.arg.string({ required: true }), code: t.arg.string({ required: true }) },
      resolve: (_, args, ctx) => ctx.auth.verifyCode(args),
    }),
    register: t.field({
      type: AuthState,
      args: { input: t.arg({ type: Registration, required: true }) },
      resolve: (_, args, ctx) => ctx.auth.register(args),
    }),
    checkout: t.string({
      args: { bankId: t.arg.id({ required: true }), lang: t.arg.string({ required: true }) },
      resolve: (_, { bankId, lang }, ctx) => ctx.auth.checkout({ bankId: String(bankId), lang }),
    }),
    logout: t.field({ type: AuthState, resolve: (_, __, ctx) => ctx.auth.logout() }),
  }),
});

export const schema = builder.toSchema();

// Only the operations shipped with the client can reach the executor.
const documents = new Map<string, DocumentNode>(Object.values(operations).map(source => {
  const document = parse(source);
  const errors = validate(schema, document);
  if (errors.length) throw new AggregateError(errors, "Invalid client GraphQL operation");
  return [source, document];
}));

export function executeOperation(db: Database, auth: Auth, source: string, variableValues?: Record<string, unknown>) {
  const document = documents.get(source);
  if (!document) return null;
  return execute({ schema, document, variableValues, contextValue: { db, auth } satisfies Context });
}
