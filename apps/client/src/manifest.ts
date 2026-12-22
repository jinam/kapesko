import { paths } from "@kapesko/utils";

export const manifest = {
  "id": paths.home,
  "lang": "cs",
  "name": "Kapesko",
  "short_name": "Kapesko",
  "start_url": paths.app,
  "scope": "/",
  "display": "standalone",
  "theme_color": "#007580",
  "background_color": "#f6faf8",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
};
