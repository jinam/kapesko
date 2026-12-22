import { builder } from "./builder.ts";

builder.mutationType({
  fields: t => ({
    checkout: t.string({
      args: { bankId: t.arg.id({ required: true }), lang: t.arg.string({ required: true }) },
      resolve: (_, { bankId, lang }, ctx) => ctx.banks.checkout({ bankId: String(bankId), lang }),
    }),
  }),
});
