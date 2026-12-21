import { alexCzk, alexSavings, matejCzk, sofieCzk, sofieEur } from "./accounts.ts";
import { id } from "./ids.ts";

// Monthly payments use a day of the month. Weekly allowances run on Mondays.
export const schedules = [
  { id: id(41), accountId: alexCzk, name: "Kapesné", amount: 50000n, day: 1 },
  { id: id(42), accountId: alexCzk, name: "Mobilní tarif", amount: -15000n, day: 5 },
  { id: id(43), accountId: sofieCzk, name: "Kapesné", amount: 10000n },
  { id: id(44), accountId: matejCzk, name: "Kapesné", amount: 5000n },
  { id: id(45), accountId: matejCzk, name: "Herní předplatné", amount: -24900n, day: 1 },
  { id: id(46), accountId: alexSavings, name: "Spoření", amount: 50000n, day: 1 },
  { id: id(47), accountId: sofieEur, name: "Spoření", amount: 2000n, day: 1 },
];
