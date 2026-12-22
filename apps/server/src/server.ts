import { paths } from "@kapesko/utils";
import { randomBytes } from "node:crypto";
import Fastify, { LogController, type FastifyInstance } from "fastify";
import cookie from "@fastify/cookie";
import { createDb, type Database } from "@kapesko/db";
import { sendCode } from "@kapesko/backend/code";
import { configureCheckout } from "@kapesko/backend/checkout";
import { AuthErrorResponse } from "./auth/session.ts";
import { sessions } from "./plugins/session.ts";
import { graphqlRoutes } from "./plugins/graphql.ts";
import { authRoutes } from "./routes/auth.ts";
import { pageRoutes, type DevFrontend } from "./routes/pages.ts";
import { stripeWebhook } from "./webhooks/stripe.ts";

type Options = {
  db?: Database;
  deliver?: typeof sendCode;
  frontend?: (app: FastifyInstance) => Promise<DevFrontend>;
};

export async function startServer(options: Options = {}) {
  const dev = process.env.NODE_ENV === "development";
  const port = Number(process.env.PORT ?? process.env.API_PORT ?? 3000);
  const origin = process.env.APP_ORIGIN || (dev ? `http://localhost:${port}` : "");
  const secret = process.env.AUTH_SECRET || (dev ? randomBytes(32).toString("hex") : "");
  if (secret.length < 32 || !origin || new URL(origin).origin !== origin || (!dev && !origin.startsWith("https://"))) {
    throw new Error("Check APP_ORIGIN and AUTH_SECRET");
  }
  const checkout = configureCheckout(origin);
  const app = Fastify({
    bodyLimit: 8192, logger: { level: process.env.LOG_LEVEL || "info" }, logController: new LogController({ disableRequestLogging: true }),
  });
  const db = options.db ?? createDb();
  if (!options.db) app.addHook("onClose", async () => { await db.$client.end(); });
  const session = sessions(db, origin, dev);
  try {
    await app.register(cookie);
    app.setErrorHandler((error: Error & { statusCode?: number }, req, reply) => {
      if (error instanceof AuthErrorResponse) {
        const { code, retryAfter } = error;
        if (retryAfter) reply.header("Retry-After", retryAfter);
        return reply.code(code === "limited" ? 429 : code === "delivery" ? 503 : 400).send({ code, retryAfter });
      }
      const status = error.statusCode ?? 500;
      if (status >= 500) req.log.error({ type: error.name, route: req.routeOptions.url }, "Request failed");
      return reply.code(status).send({ code: status >= 500 ? "unavailable" : "invalid" });
    });
    await app.register(async api => {
      api.addHook("onRequest", async (req, reply) => {
        reply.header("Cache-Control", "private, no-store");
        if ((req.method === "POST" || req.headers.origin) && req.headers.origin !== origin)
          return reply.code(403).send({ code: "invalid" });
        if (req.method === "POST" && req.headers["content-type"]?.split(";")[0] !== "application/json")
          return reply.code(415).send({ code: "invalid" });
      });
      await api.register(scope => authRoutes(scope, db, session, secret, options.deliver ?? sendCode));
      await api.register(scope => graphqlRoutes(scope, db, session, checkout));
    });
    if (checkout) await app.register(async hooks => {
      hooks.removeContentTypeParser("application/json");
      hooks.addContentTypeParser("application/json", { parseAs: "buffer", bodyLimit: 1048576 },
        (_req, body, done) => done(null, body));
      hooks.post<{ Body: Buffer }>(paths.stripeWebhook, { bodyLimit: 1048576 }, async (req, reply) => {
        if (!Buffer.isBuffer(req.body) || !await stripeWebhook(db, checkout, req.headers["stripe-signature"], req.body))
          return reply.code(400).send({ code: "invalid" });
        return {};
      });
    });
    await pageRoutes(app, session, await options.frontend?.(app));
    await app.listen({ port, host: "127.0.0.1", listenTextResolver: () => `Kapesko ${origin}` });
    return app;
  } catch (error) {
    await app.close();
    if ((error as NodeJS.ErrnoException).code === "EADDRINUSE") {
      throw new Error(`Port ${port} je obsazený. Zkontrolujte, zda už běží Kapesko, nebo změňte PORT.`);
    }
    throw error;
  }
}
