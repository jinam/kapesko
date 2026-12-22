import { builder } from "./builder.ts";

export const Account = builder.drizzleObject("accounts", {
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
