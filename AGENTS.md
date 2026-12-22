# Kapesko

Rodinná aplikace pro správu kapesného a virtuálních účtů dětí. Monorepo používá TypeScript, pnpm a Jam.

## Kde začít

- `apps/server/src/server.ts` spouští Fastify. Obsluhuje web, klienta i API. Ve vývoji připojuje `jam/main.ts` také Vite s HMR.
- `apps/server/src/routes/pages.ts` přesměruje přihlášené uživatele z `/`, `/login` a `/register` na `/app`. `/privacy` je veřejná v obou stavech.
- `apps/website/src/` obsahuje veřejný web v Reactu včetně přihlášení a registrace. `server.tsx` slouží k předrenderování HTML, `client.tsx` k hydrataci. Server vybírá regionální variantu ceny.
- `apps/client/src/` obsahuje React aplikaci pro přihlášené pod `/app`, včetně `/app/bank/:id`. Začni v `App.tsx`.
- `packages/ui` sdílí komponenty a hooky. Barvy a další tokeny upravuj v `packages/theme/src/{colors,index}.ts`. Po změně spusť `pnpm exec jam theme/generate` a zahrň i vygenerované CSS.

## API a data

- Přihlášení a registrace používají HTTP pod `/api/auth/`. Typy sdílí `packages/auth`. Cesty webu, klienta a API jsou v `packages/utils/src/paths.ts`. Obsluhu najdeš v `apps/server/src/routes/auth.ts`, správu relace v `plugins/session.ts` pod stejným `src/`.
- GraphQL běží na `POST /api/graphql`. Při změně operace zkontroluj serverové schéma v `apps/server/src/schema.ts` i sdílené operace a typy v `packages/graphql/src/index.ts`.
- Logika bank, registrace, plateb, připomínek a e-mailů patří do `packages/backend/src/`.
- PostgreSQL používá Drizzle. Schéma je v `packages/db/src/schema/`, migrace v `packages/db/migrations/`. Po změně schématu spusť `pnpm exec jam db/generate` a zkontroluj vzniklé SQL.

## Příkazy z kořene repozitáře

Používej Node.js 22.20+ a verzi pnpm z `package.json`. Příkaz `pnpm exec jam <úloha>` odpovídá souboru `jam/<úloha>.ts`.

- Lokální prostředí vyžaduje PostgreSQL 18, SMTP (např. Mailpit) a nastavení podle `.env.example`. Podrobnosti jsou v `apps/server/README.md`.
- `pnpm exec jam db/migrate` aplikuje migrace do nakonfigurované databáze. `pnpm exec jam db/check` kontroluje soubory migrací.
- `pnpm exec jam` spustí celý vývojový server na `http://localhost:3000`.
- `pnpm exec jam check` ověří překlady, aktuálnost log a CSS motivu a TypeScript napříč repozitářem.
- `pnpm exec jam server/test` spouští integrační testy s dočasnou databází na localhostu na portu 5432. Potřebuje `createdb`, `psql` a `dropdb`.
- `pnpm exec jam build` sestaví web, klienta a server do `dist/`. Poté `node --test apps/website/pages.test.mjs` ověří výsledné HTML.
- `pnpm exec jam preview` spustí sestavenou aplikaci s vývojovým nastavením, `pnpm exec jam start` v produkčním režimu.

## Lokalizace

- Během vývoje je čeština (`cs`) jediným aktivním a zdrojovým jazykem. Další překlady doplníme hromadně před spuštěním.
- Nové uživatelské texty webu, aplikace a serveru ukládej pod překladovými klíči do `packages/i18n/src/translations/cs/`. V komponentách používej i18n.
- Zachovej podporu lokalizovaného formátování. Měnu nabídky určuje region a měnu existující banky její nastavení, nezávisle na jazyce.
- Po úpravě překladů spusť `pnpm exec jam i18n/check`.

## Úsporná práce

- Začni u souboru nebo symbolu, kterého se úkol týká. Pomocí `rg` najdi související místa a čti jen potřebné úseky.
- Při běžném průzkumu vynech `node_modules/`, `dist/`, cache a lockfile. U dlouhých výstupů zobraz jen relevantní řádky.
- Zachovej rozpracované změny uživatele. Drž úpravy v rozsahu zadání a kontroly vybírej podle dotčených částí.
- Odpovídej stručně. Uveď výsledek, co se podařilo ověřit a případné zbývající problémy.
