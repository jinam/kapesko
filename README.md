# Kapesko

Kapesko helps families manage children's pocket money and virtual accounts.
This TypeScript monorepo contains the Czech public website, its Fastify server
and the PostgreSQL schema.

## Run the website

Use Node.js 22.20+ and the pnpm version pinned in [package.json](package.json).
Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm exec jam
```

Open [localhost:3000](http://localhost:3000). Vite reloads the website as you
edit it. Website development works without Fastify or PostgreSQL.

For custom settings, copy [.env.example](.env.example) to `.env` if you
don't already have one. The [website guide](apps/website/README.md) explains
how to change the port and configure footer links.

## Check and build

| Command | Purpose |
| --- | --- |
| `pnpm exec jam check` | Check TypeScript across the repository. |
| `pnpm exec jam logo/generate` | Regenerate the SVG logo and favicon. |
| `pnpm exec jam website/build` | Prerender the website into `dist/website`. |
| `pnpm exec jam build` | Regenerate both SVGs, build the website and bundle Fastify into `dist/server`. |

See the [server guide](apps/server/README.md) to run or deploy the built site.

## Database

For local development, create a PostgreSQL 18 database named `kapesko` and
set `DATABASE_URL` in `.env` to point to it. Run `pnpm exec jam db/migrate`
to apply migrations. Optionally run `pnpm exec jam db/seed` to add sample data.

**`pnpm exec jam db/seed --reset` clears all application tables in the local
database before inserting sample data.**

After editing the [Drizzle schema](packages/db/src/schema/), run
`pnpm exec jam db/generate`, review the [generated SQL](packages/db/migrations/)
and run `pnpm exec jam db/check`. Both commands work offline.

## Repository layout

- `apps/website` and `apps/server` contain the React site and its HTTP server.
- `packages/db` contains the database connection, schema and migrations.
- [i18n](packages/i18n/README.md) and [theme](packages/theme/README.md) provide
  translations, localized formatting and shared styles.
- `packages/ui` contains logo components. `packages/utils` defines website paths.
- `jam/` contains the tasks above. The default task is `jam/main.ts`.
- `apps/client`, `apps/cron` and `packages/backend` are empty workspaces.
