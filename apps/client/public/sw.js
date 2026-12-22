// Offline fallback only. Never cache account pages, API responses or credentials.
const cacheName = "kapesko-offline-v2";
const fallback = "/offline.html";

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.add(fallback)));
});

self.addEventListener("activate", event => {
  event.waitUntil(Promise.all([caches.delete("kapesko-offline-v1"), self.clients.claim()]));
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.mode !== "navigate" || request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(fallback)) ?? Response.error();
  }));
});
