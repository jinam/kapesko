import { createHash, createHmac, randomBytes } from "node:crypto";
import { z } from "zod";
import type { Database, TransactionSql, User } from "@kapesko/db";
import type { AuthError, Session } from "@kapesko/auth";
import type { sendCode } from "@kapesko/backend/code";

export class AuthErrorResponse extends Error {
  constructor(public code: AuthError, public retryAfter = 0) { super(code); }
}

export type CurrentUser = Pick<User, "id" | "name" | "email">;
type Sql = Database["$client"];
export const randomToken = () => randomBytes(32).toString("hex");
export const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export async function currentUser(sql: Sql, cookie: string): Promise<CurrentUser | undefined> {
  const [stage, token] = cookie.split(".");
  if (stage !== "session" || !token) return;
  const [user] = await sql<CurrentUser[]>`update sessions s set last_seen_at = now()
    from users u where s.user_id = u.id and s.token_hash = ${digest(token)}
    and s.revoked_at is null and s.expires_at > now() returning u.id, u.name, u.email`;
  return user;
}

export function authContext(
  sql: Sql, secret: string, cookie: string,
  setCookie: (value: string, seconds: number) => void,
  deliver: typeof sendCode, billingCurrency?: "CZK" | "USD",
) {
  const [stage, value = "", proof = ""] = cookie.split(".");
  const id = z.uuid().safeParse(value).success ? value : null;
  const hash = (data: string) => createHmac("sha256", secret).update(data).digest("hex");
  const validSetup = sql`id = ${id} and verified_at > now() - interval '20 minutes'
    and code_hash = ${hash("setup:" + id + ":" + proof)}`;

  async function login(tx: TransactionSql, userId: string): Promise<Session> {
    const token = randomToken();
    await tx`insert into sessions (user_id, token_hash, expires_at)
      values (${userId}, ${digest(token)}, now() + interval '30 days')`;
    setCookie("session." + token, 30 * 86400);
    return { stage: "signedIn" };
  }
  return { sql, stage, value, id, hash, validSetup, login, setCookie, deliver, billingCurrency, cookie };
}

export type AuthContext = ReturnType<typeof authContext>;

export async function session({ sql, cookie, stage, id, validSetup, billingCurrency }: AuthContext): Promise<Session> {
  if (stage === "session") {
    if (await currentUser(sql, cookie)) return { stage: "signedIn" };
  } else if (stage === "setup") {
    const [setup] = await sql`select email from otps where ${validSetup}`;
    if (setup) return { stage: "registration", billingCurrency, email: setup.email };
  } else if (stage === "otp") {
    const [otp] = await sql`select email, greatest(0, ceil(extract(epoch from created_at + interval '1 minute' - now())))::int as retry
      from otps where id = ${id} and verified_at is null and revoked_at is null and expires_at > now()`;
    if (otp) return { stage: "code", email: otp.email, retryAfter: otp.retry };
  }
  return { stage: "guest", billingCurrency };
}
