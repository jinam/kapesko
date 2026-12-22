import { errors, operations, type Registration, type AuthState, type HistoryPage, type Variables, type AuthError } from "@kapesko/graphql";

export class AuthFailure extends Error {
  readonly code: AuthError;
  readonly retryAfter: number;
  constructor(code: AuthError, retryAfter = 0) {
    super(code);
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

export function auth<K extends keyof Variables>(operation: K, variables: Variables[K]): Promise<AuthState> {
  return request(operations[operation], variables, "auth");
}

export function history(accountId: string, before?: string): Promise<HistoryPage> {
  return request(operations.history, { accountId, before }, "history");
}

export function startCheckout(bankId: string, lang: Registration["lang"]): Promise<string> {
  return request(operations.checkout, { bankId, lang }, "checkout");
}

async function request<T>(query: string, variables: unknown, field: "auth" | "history" | "checkout"): Promise<T> {
  const response = await fetch("/api/graphql", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(25000),
  });
  const result = await response.json();
  const issue = result.errors?.[0]?.extensions;
  if (!response.ok || !result.data?.[field]) {
    throw new AuthFailure(errors.includes(issue?.code) ? issue.code : "unavailable", issue?.retryAfter);
  }
  return result.data[field];
}
