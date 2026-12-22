# Lokalizace

- Během vývoje je čeština (`cs`) jediným aktivním a zdrojovým jazykem. Další překlady doplníme hromadně před spuštěním.
- Nové uživatelské texty webu, aplikace a serveru ukládej pod překladovými klíči do `packages/i18n/src/translations/cs/`. V komponentách používej i18n.
- Zachovej podporu lokalizovaného formátování. Měnu nabídky určuje region a měnu existující banky její nastavení, nezávisle na jazyce.
- Po úpravě překladů spusť `pnpm exec jam i18n/check`.
