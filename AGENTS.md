# Kapesko

Rodinná aplikace pro správu kapesného a virtuálních účtů dětí. Monorepo používá TypeScript, pnpm a Jam.

## Kde začít

- `apps/server/src/server.ts` exportuje funkci `startServer()`, která spustí Fastify a zpřístupní soubory z `dist/website`.
- `apps/server/src/routes/pages.ts` registruje cesty podle hotových HTML souborů bez přípony.
- `apps/website/src/` obsahuje veřejný web v Reactu. `server.tsx` slouží k předrenderování HTML, `client.tsx` k hydrataci. Stránky registruj v `pages.ts`, jejich cesty v `packages/utils/src/paths.ts`.
- `apps/client`, `apps/cron` a `packages/backend` jsou zatím prázdné balíčky.
- `packages/ui` sdílí komponenty loga. Barvy a další tokeny upravuj přímo v `packages/theme/src/theme.css`.

## Data

- PostgreSQL používá Drizzle. Schéma je v `packages/db/src/schema/`, migrace v `packages/db/migrations/`. Po změně schématu spusť `pnpm exec jam db/generate` a zkontroluj vzniklé SQL.

## Příkazy z kořene repozitáře

Používej Node.js 22.20+ a verzi pnpm z `package.json`. Příkaz `pnpm exec jam <úloha>` odpovídá souboru `jam/<úloha>.ts`.

- `db/generate` a `db/check` pracují se soubory bez připojení k databázi. Pro `db/migrate` a `db/seed` potřebuješ PostgreSQL 18 a `DATABASE_URL` podle `.env.example`.
- `pnpm exec jam db/migrate` aplikuje migrace do nakonfigurované databáze. `pnpm exec jam db/check` kontroluje soubory migrací.
- `pnpm exec jam db/seed` naplní lokální vývojovou nebo testovací databázi ukázkovými daty. Volba `--reset` před vložením smaže všechna data z aplikačních tabulek.
- `pnpm exec jam` spustí přes `jam/website/dev.ts` Vite s HMR. Výchozí adresu `http://localhost:3000` můžeš změnit nastavením portu `PORT`.
- `pnpm exec jam check` zkontroluje TypeScript napříč repozitářem.
- `pnpm exec jam logo/generate` vygeneruje symbol loga a favicon ve formátu SVG.
- `pnpm exec jam build` zavolá `logo/generate` a poté sestaví web a server do `dist/`.

## Lokalizace

- Během vývoje je čeština (`cs`) jediným aktivním a zdrojovým jazykem. Další překlady doplníme hromadně před spuštěním.
- Nové uživatelské texty webu, aplikace a serveru ukládej pod překladovými klíči do `packages/i18n/src/translations/cs/`. V komponentách používej i18n.
- Zachovej podporu lokalizovaného formátování. Web má jednu nabídku v CZK. Měnu banky určuje její nastavení.

## Úsporná práce

- Začni u souboru nebo symbolu, kterého se úkol týká. Pomocí `rg` najdi související místa a čti jen potřebné úseky.
- Při běžném průzkumu vynech `node_modules/`, `dist/`, cache a lockfile. U dlouhých výstupů zobraz jen relevantní řádky.
- Zachovej rozpracované změny uživatele. Drž úpravy v rozsahu zadání a kontroly vybírej podle dotčených částí.
- Odpovídej stručně. Uveď výsledek, co se podařilo ověřit a případné zbývající problémy.
