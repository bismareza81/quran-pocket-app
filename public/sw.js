const STATIC_CACHE = "nurul-quran-static-v2";
const API_CACHE = "nurul-quran-api-v2";

const PRECACHE_ASSETS = [
  "/",
  "/icon.svg",
  "/fonts/LPMQ-Isep-Misbah.woff",
  "/fonts/LPMQ-Isep-Misbah.ttf",
  "/pwa-192x192.png",
  "/pwa-512x512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== STATIC_CACHE && k !== API_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  // Never intercept byte-range audio streaming requests
  if (request.headers.has("range")) return;

  const url = new URL(request.url);

  // Runtime cache for Quran, Doa, Tafsir, and Prayer Times APIs:
  // Network-First when online (always fresh), Cache Fallback when offline
  if (url.hostname === "equran.id" || url.hostname === "api.aladhan.com") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(API_CACHE).then((c) => c.put(request, clone));
          }
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Skip cross-origin audio / CDN requests so online streaming works natively
  if (url.origin !== self.location.origin) return;

  // Navigation requests: Network-first when online with cached shell fallback offline
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(STATIC_CACHE).then((c) => c.put(request, clone));
          }
          return res;
        })
        .catch(() => caches.match(request).then((m) => m || caches.match("/")))
    );
    return;
  }

  // Immutable local fonts & icons: Cache-first for instant loads
  const isImmutableAsset =
    url.pathname.startsWith("/fonts/") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".svg");

  if (isImmutableAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(STATIC_CACHE).then((c) => c.put(request, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  // Other same-origin JS/CSS assets: Network-first so online users always get latest updates
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res && res.status === 200 && !url.pathname.startsWith("/_next/webpack")) {
          const clone = res.clone();
          caches.open(STATIC_CACHE).then((c) => c.put(request, clone));
        }
        return res;
      })
      .catch(() => caches.match(request))
  );
});
