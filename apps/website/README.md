# Website on Cloudflare Workers

Run from the repository root with Node 22.20 or newer.

```sh
pnpm exec jam website/build
node --experimental-strip-types --test apps/website/worker.test.mjs
pnpm dlx wrangler@4.176.2 dev --local --config apps/website/wrangler.jsonc
```

The build produces USD pages at the public paths and CZK variants under
`/_czk/`. The Worker selects the variant using `request.cf.country` before
sending HTML. Both languages use CZK for CZ and USD everywhere else,
including unknown locations. A plain Vite preview uses USD. Use Wrangler
to preview country routing. Local country information may be simulated.

Keep the Worker and assets together when releasing. The configuration
leaves public domains, workers.dev and preview URLs disabled. The public
site origin in the page metadata is https://kapesko.com. Avoid CDN rules
that override the private no-store headers on HTML.

The signup URL receives a display currency hint. When implementing checkout,
determine the actual price server-side and confirm the currency with the customer.
