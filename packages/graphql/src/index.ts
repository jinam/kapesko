import type { Locale } from "@kapesko/i18n";

export type ChildInput = {
  name: string;
  opening: string;
  allowance: string;
  frequency: "weekly" | "monthly";
  interest: string;
};
export type Registration = {
  email: string;
  name: string;
  bank: string;
  currency: string;
  timezone: string;
  lang: Locale;
  billingCurrency?: "CZK" | "USD";
  child?: ChildInput;
};

export type BankSummary = {
  id: string;
  name: string;
  status: "trial" | "paid" | "readOnly";
  validUntil: string | null;
  billingCurrency: "CZK" | "USD";
  isOwner: boolean;
  checkoutEnabled: boolean;
  lastCheckoutId: string | null;
  paymentStatus: string | null;
  accounts: { id: string; name: string; balance: string; currency: string }[];
};
export type HistoryPage = {
  entries: { id: string; name: string; amount: string; occurredAt: string }[];
  next: string | null;
};

export type AuthState = {
  stage: "guest" | "code" | "registration" | "signedIn";
  billingCurrency?: "CZK" | "USD" | null;
  email?: string | null;
  name?: string | null;
  retryAfter?: number | null;
  banks?: BankSummary[] | null;
};
export const errors = ["invalid", "expired", "incorrect", "locked", "limited", "delivery", "unavailable"] as const;
export type AuthError = typeof errors[number];

const fields = `stage email name billingCurrency retryAfter banks { id name status validUntil billingCurrency isOwner checkoutEnabled lastCheckoutId paymentStatus accounts { id name balance currency } }`;
export const operations = {
  checkout: `mutation Checkout($bankId: ID!, $lang: String!) { checkout(bankId: $bankId, lang: $lang) }`,
  history: `query History($accountId: ID!, $before: ID) {
    history(accountId: $accountId, before: $before) { entries { id name amount occurredAt } next }
  }`,
  viewer: `query Viewer { auth: viewer { ${fields} } }`,
  requestCode: `mutation RequestCode($email: String!, $lang: String!) {
    auth: requestCode(email: $email, lang: $lang) { ${fields} }
  }`,
  verifyCode: `mutation VerifyCode($email: String!, $code: String!) {
    auth: verifyCode(email: $email, code: $code) { ${fields} }
  }`,
  register: `mutation Register($input: Registration!) { auth: register(input: $input) { ${fields} } }`,
  logout: `mutation Logout { auth: logout { ${fields} } }`,
} as const;
export type Variables = {
  viewer: undefined;
  requestCode: { email: string; lang: Registration["lang"] };
  verifyCode: { email: string; code: string };
  register: { input: Registration };
  logout: undefined;
};
