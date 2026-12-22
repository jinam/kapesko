import { paths } from "@kapesko/utils";
import type { FastifyInstance } from "fastify";
import rateLimit from "@fastify/rate-limit";
import { isIP } from "node:net";
import type { Database } from "@kapesko/db";
import type { Session } from "@kapesko/auth";
import type { sendCode } from "@kapesko/backend/code";
import type { Sessions } from "../plugins/session.ts";
import { authContext, AuthErrorResponse, session, type AuthContext } from "../auth/session.ts";
import { requestCode } from "../auth/request-code.ts";
import { verifyCode } from "../auth/verify-code.ts";
import { register } from "../auth/register.ts";
import { logout } from "../auth/logout.ts";

type Handler = (context: AuthContext, input: unknown) => Promise<Session>;
const handlers: Record<keyof typeof paths.auth, Handler> = { session, requestCode, verifyCode, register, logout };

export async function authRoutes(app: FastifyInstance, db: Database, sessions: Sessions, sessionsSecret: string, deliver: typeof sendCode) {
  await app.register(rateLimit, {
    global: false, max: 30, timeWindow: 600_000, cache: 10_000,
    keyGenerator(req) {
      const ip = req.headers["x-real-ip"];
      return sessions.trusted && typeof ip === "string" && isIP(ip) ? ip : req.ip;
    },
    errorResponseBuilder: (_, { ttl }) => new AuthErrorResponse("limited", Math.ceil(ttl / 1000)),
  });
  for (const key of Object.keys(paths.auth) as (keyof typeof paths.auth)[]) {
    app.route({
      method: key === "session" ? "GET" : "POST",
      url: paths.auth[key],
      config: { rateLimit: key === "requestCode" ? {} : false },
      async handler(req, reply) {
        let cookie: { value: string; maxAge: number } | undefined;
        const ctx = authContext(db.$client, sessionsSecret, sessions.cookie(req), (value, maxAge) => {
          cookie = { value, maxAge };
        }, deliver, sessions.currency(req));
        const result = await handlers[key](ctx, req.body);
        if (cookie) reply.setCookie(sessions.name, cookie.value, {
          httpOnly: true, secure: sessions.secure, sameSite: "lax", path: "/", maxAge: cookie.maxAge,
        });
        return result;
      },
    });
  }
}
