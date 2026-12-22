import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { email } from "@kapesko/backend/registration";
import { AuthErrorResponse, randomToken, type AuthContext } from "./session.ts";
import type { Session } from "@kapesko/auth";

export async function verifyCode({ sql, stage, id, hash, login, setCookie, billingCurrency }: AuthContext, input: unknown): Promise<Session> {
  if (stage !== "otp" || !id) throw new AuthErrorResponse("expired");
  const parsed = z.object({ email, code: z.string().regex(/^\d{6}$/) }).safeParse(input);
  if (!parsed.success) throw new AuthErrorResponse("invalid");
  const args = parsed.data;
  const result = await sql.begin(async tx => {
    const [otp] = await tx`select code_hash, attempts from otps where id = ${id} and email = ${args.email}
      and revoked_at is null and verified_at is null and expires_at > now() for update`;
    if (!otp) throw new AuthErrorResponse("expired");
    if (!timingSafeEqual(Buffer.from(otp.code_hash), Buffer.from(hash(id + ":" + args.code)))) {
      const locked = otp.attempts >= 4;
      await tx`update otps set attempts = attempts + 1, revoked_at = case when ${locked} then now() end where id = ${id}`;
      return locked ? "locked" : "incorrect";
    }
    // Replace the spent code with a single-use proof for the profile step.
    const token = randomToken();
    await tx`update otps set verified_at = now(), code_hash = ${hash("setup:" + id + ":" + token)} where id = ${id}`;
    const [user] = await tx`select id from users where lower(email) = ${args.email}`;
    if (user) return login(tx, user.id);
    setCookie("setup." + id + "." + token, 1200);
    return { stage: "registration", billingCurrency, email: args.email } as const;
  });
  // Commit failed attempts before reporting an incorrect code.
  if (typeof result === "string") throw new AuthErrorResponse(result);
  return result;
}
