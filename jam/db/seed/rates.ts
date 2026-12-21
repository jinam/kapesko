import { alexCzk, alexSavings, matejCzk, sofieCzk } from "./accounts.ts";
import { id } from "./ids.ts";

export const rates = [
  { id: id(51), accountId: alexCzk, creditRate: 200, debitRate: 500, frequency: "monthly" },
  { id: id(52), accountId: sofieCzk, creditRate: 100, debitRate: 0, frequency: "monthly" },
  { id: id(53), accountId: matejCzk, creditRate: 0, debitRate: 200, frequency: "monthly" },
  { id: id(54), accountId: alexSavings, creditRate: 300, debitRate: 0, frequency: "quarterly" },
] as const;
