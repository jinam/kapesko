import { createFamily, registration } from "@kapesko/backend/registration";
import { AuthErrorResponse, randomToken, type AuthContext } from "./session.ts";
import type { Session } from "@kapesko/auth";

export async function register({ sql, stage, validSetup, login, billingCurrency }: AuthContext, input: unknown): Promise<Session> {
  if (stage !== "setup") throw new AuthErrorResponse("expired");
  const parsed = registration.safeParse(input);
  if (!parsed.success) throw new AuthErrorResponse("invalid");
  const data = parsed.data;
  return sql.begin(async tx => {
    const [zone] = await tx`select 1 from pg_timezone_names where name = ${data.timezone}`;
    if (!zone) throw new AuthErrorResponse("invalid");
    const [proof] = await tx`update otps set code_hash = ${randomToken()} where ${validSetup}
      and email = ${data.email} returning id`;
    if (!proof) throw new AuthErrorResponse("expired");
    await tx`select pg_advisory_xact_lock(hashtextextended(${data.email}, 0))`;
    const [existing] = await tx`select id from users where lower(email) = ${data.email}`;
    if (existing) throw new AuthErrorResponse("expired");
    return login(tx, await createFamily(tx, data, billingCurrency ?? data.billingCurrency ?? "CZK"));
  });
}
