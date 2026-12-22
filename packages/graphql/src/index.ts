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

export type User = {
  id: string;
  name: string;
  email: string;
  banks: BankSummary[];
};

export const operations = {
  me: `query Me {
    me {
      id name email
      banks {
        id name status validUntil billingCurrency isOwner checkoutEnabled lastCheckoutId paymentStatus
        accounts { id name balance currency }
      }
    }
  }`,
  checkout: `mutation Checkout($bankId: ID!, $lang: String!) { checkout(bankId: $bankId, lang: $lang) }`,
  history: `query History($accountId: ID!, $before: ID) {
    history(accountId: $accountId, before: $before) { entries { id name amount occurredAt } next }
  }`,
} as const;
