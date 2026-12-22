import { User } from "./user.ts";
import { builder } from "./builder.ts";
import { History } from "./history.ts";

builder.queryType({
  fields: t => ({
    me: t.field({ type: User, resolve: (_, __, ctx) => ctx.user }),
    history: t.field({
      type: History,
      args: { accountId: t.arg.id({ required: true }), before: t.arg.id() },
      resolve: (_, { accountId, before }, ctx) => ctx.banks.history({
        accountId: String(accountId), before: before?.toString(),
      }),
    }),
  }),
});
