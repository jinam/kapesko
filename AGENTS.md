# Kapesko

Rodinná aplikace pro správu kapesného a virtuálních účtů dětí. Monorepo používá TypeScript, pnpm a Jam.

## Pravidla vývoje

- Řeš pouze výslovně zadaný úkol. Nepouštěj se do dalších částí aplikace ani nepřidávej funkce pro hypotetické budoucí potřeby.
- Větší úkol rozděl na jednotlivé kroky. Před každým krokem si vyžádej souhlas uživatele a počkej na něj.
- Dodržuj zavedené postupy a konvence projektu. Když narazíš na novou situaci, chybí zavedený postup nebo je na výběr více způsobů řešení, zastav se a konzultuj další postup.
- Výběr nových technologií, knihoven, frameworků, služeb a závislostí vždy předem dohodni s uživatelem.
- Bez předchozí dohody nezaváděj nové architektonické vzory, abstrakce, balíčky ani strukturu adresářů.
- Bez předchozí dohody nepiš vlastní vanilla skripty ani pomocné nástroje.
- Pro práci s databází používej Drizzle. Raw SQL dotazy piš pouze po předchozím schválení uživatelem.
- Problémy mimo zadání a příležitosti k optimalizaci nebo refaktoringu pouze oznam. Bez souhlasu je neřeš.
- Po dokončení uceleného kroku navrhni zprávu commitu a push. Commit i push prováděj pouze na výslovný pokyn uživatele.

## Postup při konzultaci

1. Zastav práci na části, která vyžaduje rozhodnutí.
2. Stručně popiš problém.
3. Představ dostupné možnosti a jejich důsledky.
4. Doporuč konkrétní řešení a vysvětli proč.
5. Počkej na rozhodnutí uživatele a pokračuj podle něj.

## Kde začít

- `apps/server/src/server.ts` exportuje funkci `startServer()`, která spustí Fastify a zpřístupní soubory z `dist/website`.
- `apps/server/src/routes/pages.ts` registruje cesty podle hotových HTML souborů bez přípony.
- `apps/website/src/` obsahuje veřejný web v Reactu. `server.tsx` slouží k předrenderování HTML, `client.tsx` k hydrataci. Stránky patří do `pages/`, komponenty webu do `components/`. Stránky registruj v `routes.ts`, jejich cesty v `packages/utils/src/paths.ts`.
- `apps/client`, `apps/cron` a `packages/backend` jsou zatím prázdné balíčky.
- `packages/ui` obsahuje sdílený design systém Kapeska. Použití komponent a tématu popisuje `packages/ui/README.md`.

## Práce s UI

### Komponenty

- Nejprve zkontroluj exporty v `packages/ui/src/index.ts`. V aplikacích importuj sdílené komponenty z `@kapesko/ui`. Před vytvořením nové komponenty využij možnosti existujících variant a jejich kombinací.
- Obecné komponenty patří do `packages/ui/src/components/`. Komponenty specifické pro web včetně sekcí jednotlivých stránek patří do `apps/website/src/components/`. Stránky skládají sekce a předávají jim společná data.
- Sdílené komponenty přidávej podle aktuální potřeby. Vycházej z aktuální dokumentace shadcn/ui a konfigurace `packages/ui/components.json`. Před zápisem zkontroluj návrh CLI přes `--dry-run`, zejména závislosti a změny tématu. Zachovej úpravy Kapeska.
- Dodržuj PascalCase souborů a pojmenované exporty. U sdílených komponent zachovej podporu nativních atributů a `className`. Pro varianty používej `cva`, pro slučování tříd `cn` z balíčku `cn`. Nové veřejné exporty doplň do `src/index.ts` a popiš v README balíčku.
- Pro běžné ikony používej `lucide-react`. Zachovej vlastní logo a ilustrace Kapeska.

### Téma a stylování

- Barvy, typografii, zaoblení a další sdílené tokeny upravuj v `packages/ui/src/theme.css`. Světlou paletu definuj v `:root`, tmavou v `.dark`. Tokeny zpřístupni Tailwindu přes `@theme` nebo `@theme inline`.
- Používej Tailwind CSS v4 přímo v JSX. Kombinuj sémantické barvy pozadí a textu, například `bg-primary text-primary-foreground`. Využívej standardní stupnici rozestupů a velikostí. Specifické rozložení řeš v místě použití přes `className`, bez zásahů do vnitřních selektorů sdílené komponenty.
- Zachovej Outfit a sémantickou hierarchii nadpisů. Velikost vol nezávisle na HTML elementu pomocí `text-display`, `text-heading`, `text-subheading` nebo běžných velikostí Tailwindu. Pro nadpisy používej `font-heading leading-heading tracking-heading`, pro odstavce `leading-body`. Zarovnání a okraje určuje konkrétní rozložení.
- V `apps/website/src/index.css` ponech globální výchozí styly, vlastní utility, varianty a animace. Pro šířku obsahu používej `page-container`, pro navigaci `nav-compact` a `nav-wide` s hranicí 1080 px. Respektuj `prefers-reduced-motion`.

### Přístupnost a ověření

- Pro akce používej `Button`, pro navigaci `Link`. Odkaz se vzhledem tlačítka vytvoř přes `Button asChild` s jediným odkazem. Dekorativní ikony skryj před čtečkami. Ovládacím prvkům s pouhou ikonou dej lokalizovaný přístupný název.
- Zachovej viditelný `focus-visible` bez dvojitého obrysu. Výchozí obrys patří do `@layer base`. U vlastního prstence použij plnou barvu `ring` a zachovej zvýraznění v režimu vynucených barev. U neaktivních tlačítek potlač hover přes `not-disabled:hover:`.
- Pořadí klávesnicové navigace musí odpovídat vizuálnímu pořadí. U změn interakcí ověř v prohlížeči Tab, Shift+Tab a příslušné ovládací klávesy, návrat focusu a přístupné názvy a stavy. Zachovej předrenderování obsahu a správnou hydrataci.
- Při změnách vzhledu zkontroluj světlý i tmavý režim, kontrast a dotčené mobilní i desktopové rozložení. Při změně responsivity ověř obě strany dotčeného breakpointu. Při refaktoringu zachovej vzhled a chování, pokud zadání neurčuje jinak.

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
- Nečti znovu nezměněné soubory, pokud už máš potřebný obsah v kontextu.
- Zachovej rozpracované změny uživatele. Drž úpravy v rozsahu zadání a kontroly vybírej podle dotčených částí.
- U běžných změn kódu ověř TypeScript a build bez pořizování snímků.
- Při refaktoringu vzhledu automaticky porovnej snímky pouze dotčených stránek před změnou a po ní. Snímky vizuálně prohlížej jen při zjištěných rozdílech nebo při cílené změně designu.
- Před commitem a pushem neopakuj úspěšné kontroly, pokud se od jejich provedení kód nezměnil.
- Odpovídej stručně. Uveď výsledek, co se podařilo ověřit a případné zbývající problémy.
