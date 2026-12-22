import { createServer } from "node:http";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { isIP } from "node:net";
import { parseCookie, stringifySetCookie } from "cookie";
import { executeOperation } from "./schema.ts";
import { createDb } from "@kapesko/db";
import { operations } from "@kapesko/graphql";
import { configureCheckout, handleStripeEvent } from "@kapesko/backend/checkout";
import { authResolvers, AuthErrorResponse } from "@kapesko/backend/auth";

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

export async function startServer() {
  const dev = process.env.NODE_ENV === "development";
  const origin = process.env.APP_ORIGIN || (dev ? "http://localhost:3100" : "");
  const secret = process.env.AUTH_SECRET || (dev ? randomBytes(32).toString("hex") : "");
  if (secret.length < 32 || !origin || new URL(origin).origin !== origin || (!dev && !origin.startsWith("https://"))) {
    throw new Error("Check APP_ORIGIN and AUTH_SECRET");
  }
  const checkout = configureCheckout(origin);
  const secure = origin.startsWith("https://");
  const name = secure ? "__Host-kapesko" : "kapesko";
  const db = createDb();
  const sql = db.$client;
  const throttle = mailLimiter();
  const server = createServer(async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Type", "application/json");
    function fail(status: number, code = "invalid", retryAfter = 0) {
      res.writeHead(status).end(JSON.stringify({ errors: [{ message: code, extensions: { code, retryAfter } }] }));
    }
    const webhook = req.url === "/api/stripe/webhook" && checkout;
    if (!webhook && req.url !== "/api/graphql") return fail(404);
    if (req.method !== "POST" || (!webhook && req.headers.origin !== origin) ||
        req.headers["content-type"]?.split(";")[0] !== "application/json") return fail(403);
    try {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > (webhook ? 1048576 : 8192)) return fail(413);
        chunks.push(chunk);
      }
      if (webhook) {
        const signature = req.headers["stripe-signature"];
        if (typeof signature !== "string") return fail(400);
        let event;
        try {
          event = webhook.stripe.webhooks.constructEvent(Buffer.concat(chunks), signature, webhook.secret);
        } catch { return fail(400); }
        await handleStripeEvent(sql, webhook, event);
        res.end("{}");
        return;
      }
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString()); } catch { return fail(400); }
      if (typeof body?.query !== "string") return fail(400);
      if (body.query === operations.requestCode) {
        const ip = req.headers["x-real-ip"];
        const wait = throttle(process.env.TRUST_PROXY === "1" && typeof ip === "string" && isIP(ip)
          ? ip : req.socket.remoteAddress || "unknown");
        if (wait) return fail(429, "limited", wait);
      }
      let cookie: string | undefined;
      const auth = authResolvers(sql, secret, parseCookie(req.headers.cookie || "")[name] || "", (value, maxAge) => {
        cookie = stringifySetCookie(name, value, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge });
      }, undefined, checkout, process.env.TRUST_PROXY === "1"
        ? (req.headers["cf-ipcountry"] === "CZ" ? "CZK" : "USD")
        : dev ? undefined : "USD");
      const result = await executeOperation(db, auth, body.query, body.variables);
      if (!result) return fail(400);
      if (result.errors) {
        const error = result.errors[0].originalError;
        if (error instanceof AuthErrorResponse) return fail(200, error.code, error.retryAfter);
        if (!result.errors[0].path) return fail(400);
        throw error;
      }
      if (cookie) res.setHeader("Set-Cookie", cookie);
      res.end(JSON.stringify(result));
    } catch (error) {
      console.error("API request failed", error instanceof Error ? error.name : "Unknown");
      fail(500, "unavailable");
    }
  });
  server.on("close", () => void sql.end());
  const port = Number(process.env.API_PORT || 4000);
  try {
    server.listen(port, "127.0.0.1");
    await once(server, "listening");
    return server;
  } catch (error) {
    await sql.end();
    if ((error as NodeJS.ErrnoException).code === "EADDRINUSE") {
      throw new Error(`Port ${port} je obsazený. Zkontrolujte, zda už běží Kapesko, nebo změňte API_PORT.`);
    }
    throw error;
  }
}
