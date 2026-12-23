# Kapesko website

Run `pnpm exec jam` from the repository root to start Vite with HMR at
http://localhost:3000 by default. Development runs without Fastify.

## Configuration

Set `PORT` in the root `.env` to change the development port. Two optional
values control footer links. Leave either value empty to hide its link.

- `VITE_CONTACT_EMAIL` sets the email address for the contact link.
- `VITE_TERMS_URL` sets the URL for the terms of service.

Both values are public. Restart Vite after editing them and rebuild before deployment.

## Pages

Keep pages in `src/pages/` and website components in `src/components/`.
Define URLs in `packages/utils/src/paths.ts` and register each page and title
in `apps/website/src/routes.ts`. Development and prerendering share this list.
The build writes `index.html`, `privacy.html`, `404.html` and `500.html`.
Fastify exposes pages without the HTML extension and reserves the error pages
for the corresponding HTTP responses.

## Build

Use Node.js 22.20 or newer and run commands from the repository root.

- `pnpm exec jam website/build` prerenders the site into `dist/website` using
  the existing favicon.
- `pnpm exec jam build` regenerates the SVG logo and favicon, then builds
  the website and Fastify server.

See the [server guide](../server/README.md) for deployment.
