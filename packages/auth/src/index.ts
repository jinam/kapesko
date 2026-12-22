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

export type Session = {
  stage: "guest" | "code" | "registration" | "signedIn";
  billingCurrency?: "CZK" | "USD";
  email?: string;
  retryAfter?: number;
};

export const paths = {
  session: "/api/auth/session",
  requestCode: "/api/auth/request-code",
  verifyCode: "/api/auth/verify-code",
  register: "/api/auth/register",
  logout: "/api/auth/logout",
} as const;

export type AuthRequests = {
  session: undefined;
  requestCode: { email: string; lang: Locale };
  verifyCode: { email: string; code: string };
  register: Registration;
  logout: undefined;
};

export const errors = ["invalid", "expired", "incorrect", "locked", "limited", "delivery", "unavailable"] as const;
export type AuthError = typeof errors[number];
