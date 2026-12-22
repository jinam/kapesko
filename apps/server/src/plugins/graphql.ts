import { paths } from "@kapesko/utils";
import type { FastifyInstance } from "fastify";
import mercurius from "mercurius";
import type { Database } from "@kapesko/db";
import { bankService, InvalidBankRequest } from "@kapesko/backend/banks";
import type { Checkout } from "@kapesko/backend/checkout";
import { documents, schema } from "../schema.ts";
import type { Context } from "../schema/builder.ts";
import type { Sessions } from "./session.ts";

export async function graphqlRoutes(app: FastifyInstance, db: Database, sessions: Sessions, checkout?: Checkout) {
  // Use one authenticated endpoint. Do not mount Mercurius' default routes or playground.
  await app.register(mercurius, {
    schema, routes: false, graphiql: false,
    errorFormatter: execution => {
      const error = execution.errors[0];
      const invalid = !error.path || error.originalError instanceof InvalidBankRequest;
      const code = invalid ? "invalid" : "unavailable";
      if (!invalid) app.log.error({ type: error.originalError?.name }, "GraphQL execution failed");
      return { statusCode: invalid ? 400 : 500, response: {
        data: null, errors: [{ message: code, extensions: { code } }],
      } };
    },
  });
  app.post<{ Body: { query?: string; variables?: Record<string, unknown> } }>(paths.graphql, async (req, reply) => {
    const user = await sessions.user(req);
    if (!user) return reply.code(401).send({ errors: [{ message: "expired", extensions: { code: "expired" } }] });
    const { query, variables } = req.body ?? {};
    if (typeof query !== "string" || !documents.has(query) ||
        (variables != null && (typeof variables !== "object" || Array.isArray(variables)))) {
      return reply.code(400).send({ errors: [{ message: "invalid", extensions: { code: "invalid" } }] });
    }
    const ctx: Context = { db, user, banks: bankService(db.$client, user.id, checkout) };
    return reply.graphql(query, ctx, variables);
  });
}
