import type { HistoryPage } from "@kapesko/graphql";
import { builder } from "./builder.ts";
import { Entry } from "./entry.ts";

export const History = builder.objectRef<HistoryPage>("History").implement({
  fields: t => ({
    entries: t.expose("entries", { type: [Entry] }),
    next: t.exposeID("next", { nullable: true }),
  }),
});
