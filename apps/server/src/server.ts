import { createServer } from "node:http";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { isIP } from "node:net";
import { parseCookie, stringifySetCookie } from "cookie";
import { executeOperation } from "./schema.ts";
import { createDb, type Database } from "@kapesko/db";
import { paths, type Session } from "@kapesko/auth";
import { bankService, InvalidBankRequest } from "@kapesko/backend/banks";
import { sendCode } from "@kapesko/backend/code";
import { configureCheckout } from "@kapesko/backend/checkout";
import { authContext, AuthErrorResponse, currentUser, session, type AuthContext } from "./auth/session.ts";
import { requestCode } from "./auth/request-code.ts";
import { verifyCode } from "./auth/verify-code.ts";
import { register } from "./auth/register.ts";
import { logout } from "./auth/logout.ts";
import { stripeWebhook } from "./webhooks/stripe.ts";

type Handler = (context: AuthContext, input: unknown) => Promise<Session>;
const routes = new Map<string, Handler>([
  [paths.session, session],
  [paths.requestCode, requestCode],
  [paths.verifyCode, verifyCode],
  [paths.register, register],
  [paths.logout, logout],
]);

function mailLimiter() {
  const limits = new Map<string, { count: number; until: number }>();
  return (ip: string) => {
    const now = Date.now();
    let limit = limits.get(ip);
    if (!limit || limit.until <= now) {
      if (limits.size >= 10000) {
        for (const [key, entry] of limits) if (entry.until <= now) limits.delete(key);
        if (limits.size >= 10000) return 60;
      }
      limit = { count: 0, until: now + 600000 };
      limits.set(ip, limit);
    }
    return ++limit.count > 30 ? Math.ceil((limit.until - now) / 1000) : 0;
  };
}

export async function startServer(options: { db?: Database; deliver?: typeof sendCode } = {}) {
  const dev = process.env.NODE_ENV === "development";
  const origin = process.env.APP_ORIGIN || (dev ? "http://localhost:3100" : "");
  const secret = process.env.AUTH_SECRET || (dev ? randomBytes(32).toString("hex") : "");
  if (secret.length < 32 || !origin || new URL(origin).origin !== origin || (!dev && !origin.startsWith("https://"))) {
    throw new Error("Check APP_ORIGIN and AUTH_SECRET");
  }
  const checkout = configureCheckout(origin);
  const secure = origin.startsWith("https://");
  const name = secure ? "__Host-kapesko" : "kapesko";
  const db = options.db ?? createDb();
  const sql = db.$client;
  const throttle = mailLimiter();
  const server = createServer(async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Type", "application/json");
    const route = routes.get(req.url ?? "");
    const graphql = req.url === "/api/graphql";
    const webhook = req.url === "/api/stripe/webhook" && checkout;
    function fail(status: number, code = "invalid", retryAfter = 0) {
      const error = { code, retryAfter };
      if (retryAfter) res.setHeader("Retry-After", retryAfter);
      res.writeHead(status).end(JSON.stringify(graphql
        ? { errors: [{ message: code, extensions: error }] } : error));
    }
    if (!webhook && !graphql && !route) return fail(404);
    const readSession = req.url === paths.session;
    if (req.method !== (readSession ? "GET" : "POST")) return fail(405);
    // Same-origin GET requests can omit Origin. All browser writes require it.
    const checkOrigin = !webhook && (!readSession || req.headers.origin !== undefined);
    if (checkOrigin && req.headers.origin !== origin) return fail(403);
    if (!readSession && req.headers["content-type"]?.split(";")[0] !== "application/json") return fail(415);
    try {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > (webhook ? 1048576 : 8192)) return fail(413);
        chunks.push(chunk);
      }
      if (webhook) {
        if (!await stripeWebhook(db, webhook, req.headers["stripe-signature"], Buffer.concat(chunks))) return fail(400);
        res.end("{}");
        return;
      }
      const cookie = parseCookie(req.headers.cookie || "")[name] || "";
      let body;
      if (size) {
        try { body = JSON.parse(Buffer.concat(chunks).toString()); } catch { return fail(400); }
      }
      if (route) {
        if (req.url === paths.requestCode) {
          const ip = req.headers["x-real-ip"];
          const wait = throttle(process.env.TRUST_PROXY === "1" && typeof ip === "string" && isIP(ip)
            ? ip : req.socket.remoteAddress || "unknown");
          if (wait) return fail(429, "limited", wait);
        }
        let nextCookie: string | undefined;
        const ctx = authContext(sql, secret, cookie, (value, maxAge) => {
          nextCookie = stringifySetCookie(name, value, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge });
        }, options.deliver ?? sendCode, process.env.TRUST_PROXY === "1"
          ? (req.headers["cf-ipcountry"] === "CZ" ? "CZK" : "USD")
          : dev ? undefined : "USD");
        const state = await route(ctx, body);
        if (nextCookie) res.setHeader("Set-Cookie", nextCookie);
        res.end(JSON.stringify(state));
        return;
      }
      const user = await currentUser(sql, cookie);
      if (!user) return fail(401, "expired");
      if (typeof body?.query !== "string") return fail(400);
      const result = await executeOperation({ db, user, banks: bankService(sql, user.id, checkout) }, body.query, body.variables);
      if (!result) return fail(400);
      if (result.errors) {
        const error = result.errors[0].originalError;
        if (error instanceof InvalidBankRequest || !result.errors[0].path) return fail(400);
        throw error;
      }
      res.end(JSON.stringify(result));
    } catch (error) {
      if (error instanceof AuthErrorResponse) {
        const status = error.code === "limited" ? 429 : error.code === "delivery" ? 503 : 400;
        return fail(status, error.code, error.retryAfter);
      }
      console.error("API request failed", error instanceof Error ? error.name : "Unknown");
      fail(500, "unavailable");
    }
  });
  if (!options.db) server.on("close", () => void sql.end());
  const port = Number(process.env.API_PORT || 4000);
  try {
    server.listen(port, "127.0.0.1");
    await once(server, "listening");
    return server;
  } catch (error) {
    if (!options.db) await sql.end();
    if ((error as NodeJS.ErrnoException).code === "EADDRINUSE") {
      throw new Error(`Port ${port} je obsazený. Zkontrolujte, zda už běží Kapesko, nebo změňte API_PORT.`);
    }
    throw error;
  }
}
