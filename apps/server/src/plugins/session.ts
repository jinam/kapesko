import type { FastifyRequest } from "fastify";
import type { Database } from "@kapesko/db";
import { currentUser } from "../auth/session.ts";

export function sessions(db: Database, origin: string, dev: boolean) {
  const secure = origin.startsWith("https://");
  const name = secure ? "__Host-kapesko" : "kapesko";
  const trusted = process.env.TRUST_PROXY === "1";
  const cookie = (req: FastifyRequest) => req.cookies[name] ?? "";
  return {
    name, secure, origin, trusted, cookie,
    user: (req: FastifyRequest) => currentUser(db.$client, cookie(req)),
    currency(req: FastifyRequest): "CZK" | "USD" {
      const czech = trusted ? req.headers["cf-ipcountry"] === "CZ" : dev;
      return czech ? "CZK" : "USD";
    },
  };
}

export type Sessions = ReturnType<typeof sessions>;
