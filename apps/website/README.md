# Kapesko website

From the repository root, follow the [server setup](../server/README.md) and
run `pnpm exec jam` for development at http://localhost:3000.

Fastify serves prerendered pages at `/`, `/login` and `/register` to guests.
Signed-in users are redirected from these pages to `/app`. The client handles
all routes under `/app`, including `/app/bank/:id`. Guests follow a login
redirect with `returnTo` for deep links. The `/privacy` page is always public.

Build and check the production HTML with Node 22.20 or newer.

```sh
pnpm exec jam build
node --test apps/website/pages.test.mjs
pnpm exec jam preview
```

Preview uses the built assets with local development settings. Use
`pnpm exec jam start` for production. The website build includes Czech HTML
for both USD and CZK. Fastify selects the regional price on the server.
The internal /_czk directory is never a public route. No Worker is required.
See the server guide for trusted proxy settings and cache rules.
