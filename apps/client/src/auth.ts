import { errors, paths, type AuthRequests, type AuthError, type Session } from "@kapesko/auth";

export class AuthFailure extends Error {
  readonly code: AuthError;
  readonly retryAfter: number;
  constructor(code: AuthError, retryAfter = 0) {
    super(code);
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

export async function auth<K extends keyof AuthRequests>(key: K, input: AuthRequests[K]): Promise<Session> {
  const response = await fetch(paths[key], {
    credentials: "same-origin",
    signal: AbortSignal.timeout(25000),
    ...(key === "session" ? { method: "GET" } : {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input ?? {}),
    }),
  });
  const result = await response.json();
  if (!response.ok) {
    throw new AuthFailure(errors.includes(result.code) ? result.code : "unavailable", result.retryAfter);
  }
  return result;
}
