import type { NewTransaction } from "../../../packages/db/src/schema.ts";
import { accounts, alexCzk, alexSavings, matejCzk, sofieCzk, sofieEur } from "./accounts.ts";
import { id } from "./ids.ts";
import { rates } from "./rates.ts";
import { schedules } from "./schedules.ts";
import { jan, josef, petra } from "./users.ts";

const manual = [
  { month: 0, day: 8, accountId: alexCzk, userId: jan.id, name: "Kino", amount: -12000n },
  { month: 0, day: 9, accountId: matejCzk, userId: petra.id, name: "Hra", amount: -8500n },
  { month: 1, day: 6, accountId: sofieCzk, userId: petra.id, name: "Knížka", amount: -19900n },
  { month: 1, day: 20, accountId: alexSavings, userId: josef.id, name: "Dárek k narozeninám", amount: 100000n },
  { month: 2, day: 14, accountId: alexCzk, userId: jan.id, name: "Odměna za úklid", amount: 10000n },
  { month: 2, day: 22, accountId: sofieEur, userId: josef.id, name: "Pohlednice", amount: -350n },
  { month: 3, day: 11, accountId: sofieCzk, userId: jan.id, name: "Výtvarné potřeby", amount: -14000n },
  { month: 4, day: 19, accountId: alexCzk, userId: petra.id, name: "Sluchátka", amount: -59900n },
  { month: 5, day: 3, accountId: sofieCzk, userId: petra.id, name: "Dárek od tety", amount: 25000n },
  { month: 5, day: 12, accountId: alexCzk, userId: jan.id, name: "Kino", amount: -15000n },
];

function localDate(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0")).join("-");
}

export function history(now: Date) {
  const month = now.getMonth() - 5;
  const start = new Date(now.getFullYear(), month, 1);
  const transactions: NewTransaction[] = [];
  const balances = new Map(accounts.map((account) => [account.id, 0n]));
  const nextRuns = new Map<string, Date>();
  const starts = new Map<string, string>();

  const date = new Date(start);
  function post(entry: NewTransaction) {
    const time = new Date(date);
    transactions.push({ ...entry, id: id(1000 + transactions.length), occurredAt: time, createdAt: time });
    balances.set(entry.accountId, balances.get(entry.accountId)! + entry.amount);
  }

  function isDue(ruleId: string) {
    if (date <= now) return true;
    if (!nextRuns.has(ruleId)) nextRuns.set(ruleId, new Date(date));
    return false;
  }

  // Use calendar days in Prague so noon stays at noon across DST changes.
  const end = new Date(now.getFullYear(), now.getMonth() + 4, 1);
  for (; date < end; date.setDate(date.getDate() + 1)) {
    if (nextRuns.size === schedules.length + rates.length) break;
    const day = date.getDate();
    const offset = (date.getFullYear() - start.getFullYear()) * 12 + date.getMonth() - start.getMonth();

    date.setHours(12);
    if (day === 1) {
      for (const rate of rates) {
        if (rate.frequency === "quarterly" && date.getMonth() % 3 !== 0) continue;
        if (!isDue(rate.id)) continue;
        // Interest precedes same-day payments. Round half away from zero.
        const balance = balances.get(rate.accountId)!;
        const appliedRate = balance < 0n ? rate.debitRate : rate.creditRate;
        const amount = (balance * BigInt(appliedRate) + (balance < 0n ? -5000n : 5000n)) / 10000n;
        if (amount !== 0n) {
          post({
            accountId: rate.accountId, rateId: rate.id, appliedRate, amount,
            name: amount < 0n ? "Úrok z dluhu" : "Úrok z úspor",
          });
        }
      }
    }

    for (const rule of schedules) {
      if (rule.day ? day !== rule.day : date.getDay() !== 1) continue;
      if (!starts.has(rule.id)) starts.set(rule.id, localDate(date));
      if (!isDue(rule.id)) continue;
      // Skip one weekly allowance in the third month.
      if (rule.accountId === sofieCzk && offset === 2 && day <= 7) continue;
      post({ accountId: rule.accountId, scheduleId: rule.id, name: rule.name, amount: rule.amount });
    }

    date.setHours(16);
    if (date <= now) {
      for (const { month, day: due, ...entry } of manual) {
        if (month === offset && due === day) post(entry);
      }
    }
  }

  if (nextRuns.size !== schedules.length + rates.length) {
    throw new Error("Missing next occurrence for a seed schedule or rate.");
  }

  return {
    start,
    transactions,
    accounts: accounts.map((a) => ({ ...a, balance: balances.get(a.id)! })),
    rates: rates.map((r) => ({ ...r, nextRunAt: nextRuns.get(r.id)! })),
    schedules: schedules.map(({ day, ...s }) => ({
      ...s, frequency: day ? "monthly" as const : "weekly" as const,
      startsOn: starts.get(s.id)!, nextRunAt: nextRuns.get(s.id)!,
    })),
  };
}
