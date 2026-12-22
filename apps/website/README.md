# Kapesko website

From the repository root, follow the [server setup](../server/README.md) and
run `pnpm exec jam` for development at http://localhost:3000.

Fastify serves the public homepage to guests and the client to signed-in users
at the same URL. The client handles /login, /register and /bank/:id.
The public /privacy page is available in both states.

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
