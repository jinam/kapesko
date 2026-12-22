import type { HistoryPage } from "@kapesko/graphql";
import { builder } from "./builder.ts";

export const Entry = builder.objectRef<HistoryPage["entries"][number]>("Entry").implement({
  fields: t => ({
    id: t.exposeID("id"),
    name: t.exposeString("name"),
    amount: t.exposeString("amount"),
    occurredAt: t.exposeString("occurredAt"),
  }),
});
