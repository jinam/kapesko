import { useState } from "react";
import { useTranslation } from "@kapesko/i18n/react";
import { Logo } from "@kapesko/ui";
import type { Home } from "./home";

// Sample balances follow the demo language, independently of subscription pricing.
const demoValues = {
  cs: {
    currency: "CZK", opening: [750, 960], weeklyOptions: [50, 100, 150, 200],
    goals: { headphones: 1200, bike: 3000 }, amounts: { reward: 100, expense: -50 }, book: -80,
  },
  en: {
    currency: "USD", opening: [35, 48], weeklyOptions: [2, 5, 10, 15],
    goals: { headphones: 60, bike: 150 }, amounts: { reward: 5, expense: -2 }, book: -8,
  },
} as const;

type DemoValues = (typeof demoValues)[Home["lang"]];
type Entry = keyof DemoValues["amounts"];
type Account = {
  name: string;
  opening: number;
  weekly: number;
  interest: number;
  goal: keyof DemoValues["goals"];
  entries: Entry[];
};

function initialAccounts({ opening, weeklyOptions }: DemoValues): Account[] {
  return [
    { name: "Ema", opening: opening[0], weekly: weeklyOptions[1], interest: 2, goal: "headphones", entries: [] },
    { name: "Adam", opening: opening[1], weekly: weeklyOptions[2], interest: 1, goal: "bike", entries: [] },
  ];
}

export function AppDemo({ lang }: { lang: Home["lang"] }) {
  const { t } = useTranslation("website", { keyPrefix: "homepage.demo" });
  const [role, setRole] = useState<"parent" | "child">("parent");
  const values = demoValues[lang];
  const { goals, amounts, weeklyOptions } = values;
  const [accounts, setAccounts] = useState(() => initialAccounts(values));
  const [index, setIndex] = useState(0);
  const account = accounts[index];
  const { opening, weekly, interest, goal, entries } = account;
  const balance = entries.reduce((sum, entry) => sum + amounts[entry], opening);
  const parent = role === "parent";
  const currency = new Intl.NumberFormat(lang, { style: "currency", currency: values.currency, maximumFractionDigits: 0 });
  const money = (amount: number) => currency.format(amount);
  const recent = [
    ...entries.map(key => ({ key, amount: amounts[key] })),
    { key: "book", amount: values.book } as const,
    { key: "allowance", amount: weeklyOptions[index + 1] } as const,
  ];

  function update(patch: Partial<Account>) {
    setAccounts(accounts.map((item, i) => i === index ? { ...item, ...patch } : item));
  }

  return (
    <section id="demo" className="wrap" aria-labelledby="demo-title">
      <div className="demo-heading">
        <h2 id="demo-title">{t("title")}</h2>
        <div className="demo-switch" role="group" aria-labelledby="demo-title">
          {(["parent", "child"] as const).map(view => (
            <button key={view} aria-pressed={view === role} onClick={() => setRole(view)}>{t(view)}</button>
          ))}
        </div>
      </div>
      <div className="demo-stage">
        <div className="phone">
          <div className="flex items-center justify-between text-xl">
            <Logo />
            <span className="demo-tag">{t("label")}</span>
          </div>
          <div className="demo-switch" role="group" aria-label={t("accounts")}>
            {accounts.map((item, i) => (
              <button key={item.name} aria-pressed={index === i} onClick={() => setIndex(i)}>{item.name}</button>
            ))}
          </div>
          <div className="demo-balance">
            <span>{t("balance")}</span>
            <strong aria-live="polite" aria-atomic="true">{money(balance)}</strong>
            <img src="/kangaroo.webp" width="118" height="118" loading="lazy" alt="" />
          </div>
          {parent ? (
            <>
              <label>{t("weekly")}
                <select value={weekly} onChange={event => update({ weekly: Number(event.target.value) })}>
                  {weeklyOptions.map(value => <option key={value} value={value}>{money(value)}</option>)}
                </select>
              </label>
              <label>{t("interest")}
                <select value={interest} onChange={event => update({ interest: Number(event.target.value) })}>
                  {[0, 1, 2, 3].map(value => <option key={value} value={value}>{value} %</option>)}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(["reward", "expense"] as const).map(key => (
                  <button className="demo-entry" key={key} disabled={balance + amounts[key] < 0}
                    onClick={() => update({ entries: [key, ...entries] })}>
                    {t(key)}<strong>{key === "reward" && "+"}{money(amounts[key])}</strong>
                  </button>
                ))}
              </div>
              {entries.length > 0 && (
                <button className="demo-link" onClick={() => update({ entries: entries.slice(1) })}>
                  {t("undo")} {money(amounts[entries[0]])}
                </button>
              )}
            </>
          ) : (
            <>
              <label>{t("goal")}
                <select value={goal} onChange={event => update({ goal: event.target.value as Account["goal"] })}>
                  <option value="headphones">{t("headphones")}</option>
                  <option value="bike">{t("bike")}</option>
                </select>
              </label>
              <div>
                <progress aria-label={t(goal)} value={Math.min(balance, goals[goal])} max={goals[goal]} />
                <div className="flex justify-between">
                  <strong>{balance >= goals[goal] ? t("reached") : t("remaining", { amount: money(goals[goal] - balance) })}</strong>
                  <span>{money(goals[goal])}</span>
                </div>
              </div>
              <div>
                <strong>{t("history")}</strong>
                <ul className="demo-history" tabIndex={0} aria-label={t("history")}>
                  {recent.map(({ key, amount }, i) => (
                    <li key={i} className="flex justify-between">
                      {t(key)}<strong className={amount > 0 ? "text-income" : "text-expense"}>{amount > 0 && "+"}{money(amount)}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="demo-tips">
        <h3>{t(parent ? "parentIntro" : "childIntro")}</h3>
        <ul>
          {(["first", "second", "third"] as const).map(key => (
            <li key={key}>{t(`${role}Tips.${key}`)}</li>
          ))}
        </ul>
        <button className="demo-link" onClick={() => { setAccounts(initialAccounts(values)); setIndex(0); setRole("parent"); }}>
          {t("reset")}
        </button>
      </div>
    </section>
  );
}
