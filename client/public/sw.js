/* Basic app-shell SW for Vite builds */
const VERSION = "v1";
const APP_CACHE = `leveling-app-${VERSION}`;
const OFFLINE_URL = "/offline.html";

// Keep the pre-cache small. Vite will hash JS/CSS filenames, so we rely on runtime caching for those.
const PRECACHE_URLS = [
  "/",              // app shell (will fallback to runtime)
  "/index.html",
  "/manifest.webmanifest",
  OFFLINE_URL
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.map((n) => (n !== APP_CACHE ? caches.delete(n) : Promise.resolve())));
      await self.clients.claim();
    })()
  );
});

/**
 * Strategy:
 * - Navigation requests: network-first → fallback to cache → offline.html
 * - /api/*: network-first → fallback to cache (if any)
 * - Assets (js/css/png/jpg/svg): cache-first → fetch & update cache on miss
 */
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Only handle GET
  if (req.method !== "GET") return;

  // Navigation requests (SPA routes)
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req);
          const cache = await caches.open(APP_CACHE);
          cache.put(req, fresh.clone());
          return fresh;
        } catch {
          const cache = await caches.open(APP_CACHE);
          const cached = await cache.match(req);
          return cached || cache.match(OFFLINE_URL);
        }
      })()
    );
    return;
  }

  // API calls: network-first
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req);
          const cache = await caches.open(APP_CACHE);
          cache.put(req, fresh.clone());
          return fresh;
        } catch {
          const cache = await caches.open(APP_CACHE);
          const cached = await cache.match(req);
          return cached || new Response(JSON.stringify({ ok: false, offline: true }), { headers: { "Content-Type": "application/json" }, status: 503 });
        }
      })()
    );
    return;
  }

  // Static assets: cache-first
  if (/\.(?:js|css|png|jpg|jpeg|gif|svg|webp|ico|woff2?)$/i.test(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(APP_CACHE);
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const fresh = await fetch(req);
          cache.put(req, fresh.clone());
          return fresh;
        } catch {
          return cached; // may be undefined, that's okay
        }
      })()
    );
  }
});
