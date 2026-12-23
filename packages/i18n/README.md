# @kapesko/i18n

Use `@kapesko/i18n` for supported locales and the website offer.
`familyOffer(locale)` formats the CZK price for the selected locale.
Import React bindings from `@kapesko/i18n/react` and the website factory
`createWebsiteI18n(locale)` from `@kapesko/i18n/website`.

## Czech website

Czech (`cs`) is the only active locale and the source language. Edit
`src/translations/cs/common.json` for shared strings and
`src/translations/cs/website.json` for website copy. The prerenderer creates
one i18n instance per render run. The browser creates its own for hydration.

## Adding a language

Adding translation files alone does not publish localized pages.

1. Add the language code, native name and Intl locale to `src/locales.ts`.
2. Translate the JSON files into a matching directory under `src/translations/`.
   Preserve interpolation names and use the target language's i18next plural suffixes.
   Register both namespaces in `src/website.ts`.
3. Define localized paths in `packages/utils/src/paths.ts` and associate each
   page with its locale in `apps/website/src/routes.ts`.
4. Update `apps/website/src/server.tsx` and `client.tsx` to select the same
   locale for each URL. Use it for price formatting in `Homepage.tsx` and
   for page metadata, alternate links and share images. Set the document
   language for each page instead of hard-coding `lang="cs"` in the template.
5. Run `pnpm exec jam check` and `pnpm exec jam website/build` from the repository
   root. Inspect each localized page for missing strings and verify that
   the browser hydrates it in the same language.
