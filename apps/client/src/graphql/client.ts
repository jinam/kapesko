import { paths } from "@kapesko/utils";
import { operations, type User, type HistoryPage } from "@kapesko/graphql";
import type { Locale } from "@kapesko/i18n";
import { AuthFailure } from "@kapesko/auth/browser";

export function me(): Promise<User> {
  return request(operations.me, undefined, "me");
}

export function history(accountId: string, before?: string): Promise<HistoryPage> {
  return request(operations.history, { accountId, before }, "history");
}

export function startCheckout(bankId: string, lang: Locale): Promise<string> {
  return request(operations.checkout, { bankId, lang }, "checkout");
}

async function request<T>(query: string, variables: unknown, field: keyof typeof operations): Promise<T> {
  const response = await fetch(paths.graphql, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(25000),
  });
  const result = await response.json();
  if (response.status === 401) throw new AuthFailure("expired");
  if (!response.ok || !result.data?.[field]) throw new AuthFailure("unavailable");
  return result.data[field];
}
