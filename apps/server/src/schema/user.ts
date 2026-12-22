import type { CurrentUser } from "../auth/session.ts";
import { Bank } from "./bank.ts";
import { builder } from "./builder.ts";

export const User = builder.objectRef<CurrentUser>("User").implement({
  fields: t => ({
    id: t.exposeID("id"),
    name: t.exposeString("name"),
    email: t.exposeString("email"),
    banks: t.drizzleField({
      type: [Bank],
      resolve: async (query, user, _, ctx) => {
        ctx.access = await ctx.banks.bankAccess();
        if (!ctx.access.size) return [];
        return ctx.db.query.banks.findMany(query({
          where: { id: { in: [...ctx.access.keys()] }, members: { userId: user.id } },
          orderBy: { createdAt: "asc", id: "asc" },
        }));
      },
    }),
  }),
});
