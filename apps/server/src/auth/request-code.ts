import { randomInt, randomUUID } from "node:crypto";
import { z } from "zod";
import { email, lang } from "@kapesko/backend/registration";
import { AuthErrorResponse, type AuthContext } from "./session.ts";
import type { Session } from "@kapesko/auth";

export async function requestCode({ sql, hash, setCookie, deliver }: AuthContext, input: unknown): Promise<Session> {
  const parsed = z.object({ email, lang }).safeParse(input);
  if (!parsed.success) throw new AuthErrorResponse("invalid");
  const address = parsed.data.email;
  const challenge = randomUUID();
  const code = String(randomInt(1000000)).padStart(6, "0");
  await sql.begin(async tx => {
    await tx`select pg_advisory_xact_lock(hashtextextended(${address}, 0))`;
    const [limit] = await tx`select ceil(extract(epoch from greatest(max(created_at) + interval '1 minute',
      case when count(*) >= 5 then min(created_at) + interval '1 hour' end) - now()))::int as wait
      from otps where lower(email) = ${address} and created_at > now() - interval '1 hour'`;
    if (limit.wait > 0) throw new AuthErrorResponse("limited", limit.wait);
    await tx`update otps set revoked_at = now() where lower(email) = ${address}
      and verified_at is null and revoked_at is null`;
    await tx`insert into otps (id, email, code_hash, expires_at)
      values (${challenge}, ${address}, ${hash(challenge + ":" + code)}, now() + interval '10 minutes')`;
  });
  try {
    await deliver(address, code, parsed.data.lang);
  } catch {
    await sql`update otps set revoked_at = now() where id = ${challenge} and verified_at is null`;
    throw new AuthErrorResponse("delivery", 60);
  }
  setCookie("otp." + challenge, 600);
  return { stage: "code", email: address, retryAfter: 60 };
}
