import { digest, randomToken, type AuthContext } from "./session.ts";
import type { Session } from "@kapesko/auth";

export async function logout({ sql, stage, value, validSetup, id, setCookie, billingCurrency }: AuthContext): Promise<Session> {
  if (stage === "session") await sql`update sessions set revoked_at = now() where token_hash = ${digest(value)}`;
  if (stage === "setup") await sql`update otps set code_hash = ${randomToken()} where ${validSetup}`;
  if (stage === "otp") await sql`update otps set revoked_at = now() where id = ${id} and verified_at is null`;
  setCookie("", 0);
  return { stage: "guest", billingCurrency };
}
