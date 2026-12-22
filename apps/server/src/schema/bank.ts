import { Account } from "./account.ts";
import { builder, type Context } from "./builder.ts";

const BankStatus = builder.enumType("BankStatus", { values: ["trial", "paid", "readOnly"] as const });

function access(ctx: Context, id: string) {
  const row = ctx.access?.get(id);
  if (!row) throw new Error("Missing bank membership");
  return row;
}

export const Bank = builder.drizzleObject("banks", {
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
      type: Account,
      query: { where: { archivedAt: { isNull: true } }, orderBy: { createdAt: "asc", id: "asc" } },
    }),
  }),
});
