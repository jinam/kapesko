# @kapesko/i18n

Use `@kapesko/i18n` for locale validation and formatting. Pass amounts in major
currency units, percentages as fractions and dates with an explicit time zone.
Import React bindings from `@kapesko/i18n/react` and website resources from
`@kapesko/i18n/website`. Create one instance per rendered page.

## Adding a language

1. Add the language code, native name and Intl locale to `src/locales.ts`.
2. Translate the JSON files in `src/translations/cs` into a matching language directory.
   Keep interpolation names and use i18next cardinal plural suffixes for the target language.
3. Register the resources in `src/website.ts`, `src/client.ts` and `src/backend.ts` and the public URL in
   `apps/website/src/home.ts`. For example, Czech uses `cs` and the path `/`.
4. Run `pnpm exec jam check` and `pnpm exec jam website/build` from the repository root.
   Run `pnpm exec jam i18n/check` for translation checks alone.
