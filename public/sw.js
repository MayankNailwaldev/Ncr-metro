const CACHE_NAME = "ncr-metro-shell-v1";
const CORE_FILES = [
  "/manifest.webmanifest",
  "/favicon.svg",
  "/icons/ncr-metro-192.png",
  "/icons/ncr-metro-512.png",
];
const ASSET_PATTERN = /(?:src|href)="([^"]+\.(?:js|css))"/g;

async function cacheAppShell(cache) {
  const response = await fetch("/index.html", { cache: "reload" });
  if (!response.ok) {
    throw new Error(`Could not cache the app shell: ${response.status}`);
  }

  const html = await response.clone().text();
  await cache.put("/", response.clone());
  await cache.put("/index.html", response.clone());

  const assets = Array.from(html.matchAll(ASSET_PATTERN), (match) => match[1])
    .filter((asset) => new URL(asset, self.location.origin).origin === self.location.origin);
  await cache.addAll([...CORE_FILES, ...assets]);
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cacheAppShell(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames
        .filter((cacheName) => cacheName.startsWith("ncr-metro-") && cacheName !== CACHE_NAME)
        .map((cacheName) => caches.delete(cacheName))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);
  if (request.method !== "GET" || requestUrl.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    const networkResponse = fetch(request);
    event.waitUntil(
      networkResponse.then((response) => {
        if (!response.ok) return;
        return caches.open(CACHE_NAME).then((cache) => Promise.all([
          cache.put("/", response.clone()),
          cache.put("/index.html", response.clone()),
        ]));
      }, () => undefined)
    );
    event.respondWith(
      networkResponse.catch(async () => (await caches.match("/index.html")) || Response.error())
    );
    return;
  }

  if (requestUrl.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request, { ignoreVary: true }).then((cached) => cached || fetch(request).then(async (response) => {
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      }))
    );
  }
});
