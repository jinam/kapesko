import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { defaultLocale, supportedLocales, type Locale } from "../../packages/i18n/src/locales.ts";

const directory = "packages/i18n/src/translations";
const plural = /_(zero|one|two|few|many|other)$/;

function variables(text: string) {
  const names = Array.from(text.matchAll(/{{-?\s*([^,}\s]+)[^}]*}}/g), (match) => match[1]);
  return [...new Set(names)].sort().join(", ");
}

function collect(value: unknown, key: string, messages: Map<string, string>) {
  if (typeof value === "string" && value.trim()) {
    messages.set(key, variables(value));
    return;
  }
  if (!value || typeof value !== "object" || Array.isArray(value) || !Object.keys(value).length) {
    throw new Error(`Expected a non-empty translation or object at ${key}`);
  }
  for (const [child, entry] of Object.entries(value)) {
    collect(entry, `${key}.${child}`, messages);
  }
}

async function readMessages(locale: Locale) {
  const messages = new Map<string, string>();
  const path = join(directory, locale);
  for (const file of (await readdir(path)).filter((name) => name.endsWith(".json"))) {
    const data: unknown = JSON.parse(await readFile(join(path, file), "utf8"));
    collect(data, file.slice(0, -5), messages);
  }
  return messages;
}

export function checkMessages(source: Map<string, string>, target: Map<string, string>, locale: Locale) {
  const categories = new Intl.PluralRules(locale).resolvedOptions().pluralCategories;
  const expected = new Map<string, string>();
  for (const [key, params] of source) {
    if (plural.test(key)) {
      for (const category of categories) {
        const variant = key.replace(plural, "_" + category);
        expected.set(variant, source.get(variant) ?? source.get(key.replace(plural, "_other")) ?? params);
      }
    } else {
      expected.set(key, params);
    }
  }

  const errors: string[] = [];
  for (const [key, params] of expected) {
    if (!target.has(key)) errors.push(`Missing ${locale}.${key}`);
    else if (target.get(key) !== params) errors.push(`Interpolation mismatch at ${locale}.${key}`);
  }
  for (const key of target.keys()) {
    if (!expected.has(key)) errors.push(`Unexpected ${locale}.${key}`);
  }
  return errors;
}

export async function main() {
  const source = await readMessages(defaultLocale);
  const errors: string[] = [];
  for (const locale of supportedLocales) {
    const messages = locale === defaultLocale ? source : await readMessages(locale);
    errors.push(...checkMessages(source, messages, locale));
  }
  if (errors.length) throw new Error(errors.join("\n"));
}
