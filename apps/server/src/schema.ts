import { execute, parse, validate, type DocumentNode } from "graphql";
import { operations } from "@kapesko/graphql";
import { builder, type Context } from "./schema/builder.ts";
import "./schema/query.ts";
import "./schema/mutation.ts";

export const schema = builder.toSchema();

// Only the operations shipped with the client can reach the executor.
const documents = new Map<string, DocumentNode>(Object.values(operations).map(source => {
  const document = parse(source);
  const errors = validate(schema, document);
  if (errors.length) throw new AggregateError(errors, "Invalid client GraphQL operation");
  return [source, document];
}));

export function executeOperation(contextValue: Context, source: string, variableValues?: Record<string, unknown>) {
  const document = documents.get(source);
  if (!document) return null;
  return execute({ schema, document, variableValues, contextValue });
}
