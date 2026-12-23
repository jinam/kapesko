# Kapesko server

Fastify serves the prerendered pages and assets from `dist/website`.
For development with [Vite](../website/README.md) and hot reload, run `pnpm exec jam`.

## Deployment

Run `pnpm exec jam build` and deploy `dist/server` and `dist/website` together.
The CommonJS bundle exports `startServer()`. Call it from the directory
containing `dist/` so Fastify can locate the website.

```sh
node -e "require('./dist/server/server.cjs').startServer()"
```

Set environment variables in the process that launches Node. For local use,
add `--env-file=.env` before `-e` to load the root `.env`.

- `PORT` defaults to `3000`. Fastify listens on `127.0.0.1`.
- `LOG_LEVEL` defaults to `info` and controls Fastify logging.

Forward requests to the configured port. Preserve the server's cache headers.
HTML responses use `private, no-store`. Files under `/assets/` are immutable
and can be cached for one year.
