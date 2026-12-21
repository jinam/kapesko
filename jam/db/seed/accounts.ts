import { family, grandparents } from "./banks.ts";
import { id } from "./ids.ts";
import { alex, sofie } from "./users.ts";

export const alexCzk = id(31);
export const sofieCzk = id(32);
export const matejCzk = id(33);
export const alexSavings = id(34);
export const sofieEur = id(35);

export const accounts = [
  { id: alexCzk, bankId: family.id, name: "Alex", userId: alex.id, currency: "CZK" },
  { id: sofieCzk, bankId: family.id, name: "Sofie", userId: sofie.id, currency: "CZK" },
  { id: matejCzk, bankId: family.id, name: "Matěj", currency: "CZK" },
  { id: alexSavings, bankId: grandparents.id, name: "Alex", userId: alex.id, currency: "CZK" },
  { id: sofieEur, bankId: grandparents.id, name: "Sofie", userId: sofie.id, currency: "EUR" },
];
