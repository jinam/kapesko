import { parse, validate } from "graphql";
import { operations } from "@kapesko/graphql";
import { builder } from "./schema/builder.ts";
import "./schema/query.ts";
import "./schema/mutation.ts";

export const schema = builder.toSchema();

// Only the operations shipped with the client can reach the executor.
export const documents = new Set<string>(Object.values(operations));
for (const source of documents) {
  const errors = validate(schema, parse(source));
  if (errors.length) throw new AggregateError(errors, "Invalid client GraphQL operation");
}
