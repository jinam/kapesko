# Kapesko server

Run PostgreSQL 18 and a local SMTP catcher such as Mailpit. Configure the repository
root environment from `.env.example`, then run `pnpm exec jam db/migrate` and
`pnpm exec jam`. Fastify serves the website, client, API and Vite HMR at
http://localhost:3000. The client/dev and website/dev commands are aliases.
Read the verification email at http://localhost:8025.

`pnpm exec jam server/test` creates a disposable database on localhost port 5432
using the current PostgreSQL user. It requires createdb, psql and dropdb.
It captures codes in memory and never sends mail.

## HTTP authentication

The shared routes and payload types live in `packages/auth`. Send JSON directly
as the request body. The server maintains the current stage in an HttpOnly cookie.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/auth/session | Restore guest, code, registration or signedIn state |
| POST | /api/auth/request-code | Send a code for the supplied email and language |
| POST | /api/auth/verify-code | Verify the email and six-digit code |
| POST | /api/auth/register | Create the family from the registration form |
| POST | /api/auth/logout | Revoke the session or discard unfinished authentication |

On `signedIn`, request `me` through GraphQL to load the profile and banks.
Authentication failures return an HTTP error with `code` and `retryAfter` in seconds.

## GraphQL

`src/schema.ts` assembles the Pothos schema and validates approved operations.
Mercurius executes these documents through POST /api/graphql.
A valid session is required before execution. Guests, incomplete registrations
and expired or revoked sessions get HTTP 401. Each resolver receives the current
user in its context. Each object has its own module in `src/schema/`.
Import the shared builder from `builder.ts` and reference the types you need
in `query.ts` or `mutation.ts`.

The Drizzle plugin loads banks and active accounts using the relations exported by `@kapesko/db`.
Membership and payment details are scoped to the current request. The server handles
authentication. The backend handles writes and cursor-based transaction history.

Add client operations in `packages/graphql/src/index.ts`. The server validates
them against the schema at startup and only executes those exact documents.
Run `pnpm exec jam server/test` to exercise the resolvers against PostgreSQL.

## Deployment

- Run `pnpm exec jam build` from the repository root. Deploy dist/server,
  dist/client and dist/website together. Start with `pnpm exec jam start`
  (alias server/start) or `NODE_ENV=production node -e 'require("./dist/server/server.cjs").startServer()'`
  from the root with environment variables already loaded.
- Set APP_ORIGIN to the exact HTTPS origin without a trailing slash,
  a stable random AUTH_SECRET of at least 32 characters, DATABASE_URL,
  SMTP_URL and a verified SMTP_FROM. Set LOG_LEVEL for Pino if needed.
- Forward all routes from the TLS proxy to 127.0.0.1 on PORT (default 3000).
  Preserve Origin, Cookie and Set-Cookie. Respect private, no-store responses.
  The server selects the HTML using the session on every navigation.
- The API limits mail by address in PostgreSQL and by IP in process memory.
  Set TRUST_PROXY=1 only behind a proxy that replaces X-Real-IP with the verified
  client IP. Otherwise all traffic behind that proxy shares the same IP limit.
  Apply a shared rate limit at the edge for multiple instances.

## Bank access

Run `pnpm exec jam db/migrate` before updating the API. For existing accounts
the migration uses the oldest currently owned bank and its original creation
time because there is no historical record of founders.

Use `createBank` in a transaction when creating a bank. A unique claim in
`bank_trials` gives each founder 90 days on their first bank. Ownership
transfers and membership changes leave this claim and bank payments alone.
Additional banks start in read-only mode.

`bank_access` derives the status of each bank from its trial and annual payments.
Database triggers block changes to accounts, transactions, rates and schedules
without active access. Members retain access to balances and paginated history.
A future scheduler should select eligible banks before posting.

## One-time payments

1. Confirm eligibility and enable [Stripe Managed Payments](https://docs.stripe.com/payments/managed-payments/set-up).
   Start in the sandbox. Configure a product for 12 months of access to one bank
   with the applicable supported tax code. Set STRIPE_PRODUCT_ID and STRIPE_SECRET_KEY
   on the server. Keep all three Stripe variables empty to disable checkout.
2. Forward POST /api/stripe/webhook with the original body and Stripe-Signature
   to the API. Register it in Stripe, set STRIPE_WEBHOOK_SECRET for that endpoint
   and subscribe to checkout.session.completed, checkout.session.async_payment_succeeded,
   checkout.session.async_payment_failed, checkout.session.expired and charge.refunded.
   Match the endpoint API version to the installed Stripe SDK. Verify test purchases,
   asynchronous payments, refunds and replay before switching products and secrets to live mode.
3. Behind Cloudflare, restrict origin access and overwrite both CF-IPCountry and
   X-Real-IP from trusted edge data before enabling TRUST_PROXY=1. New banks use
   CZK in CZ and USD elsewhere. Without a trusted country production defaults to USD.
   Development without a trusted proxy defaults to CZK. Check migrated banks before launch.
   Europe/Prague defaults to CZK and other time zones to USD. All messages use Czech.
4. Schedule `pnpm exec jam server/reminders` hourly with production environment variables.
   The job sends the owner one reminder in each of the 7-day and 1-day windows
   per expiry. Monitor failures and Stripe webhook retries.

The bank owner can buy one year. Prices in packages/i18n/src/currencies.ts are
inclusive minor units. No subscriptions are created. A verified paid checkout
adds one year to the later of current expiry and now. A full refund removes the
corresponding year. Partial refunds leave access unchanged. A browser redirect
alone never grants access. Test fixtures use synthetic signed events and local mail capture.
