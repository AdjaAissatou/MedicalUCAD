// Service worker — UCAD Medical PWA (v2)
// Confidentialité : les pages authentifiées (données médicales) ne sont JAMAIS
// mises en cache. Navigation = réseau d'abord, avec repli sur une page
// hors-ligne ; les ressources statiques sont mises en cache.
const CACHE = "ucad-medical-v2";
const PRECACHE = [
  "/offline",
  "/login",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(PRECACHE)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation : réseau d'abord ; en cas d'échec, page hors-ligne.
  // On NE met PAS en cache ces réponses (données potentiellement sensibles).
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match("/offline")));
    return;
  }

  // Ressources statiques : cache d'abord, puis réseau (et mise en cache).
  const statique =
    url.pathname.startsWith("/_next/") ||
    url.pathname.startsWith("/icon") ||
    /\.(?:png|svg|jpg|jpeg|webp|woff2?|ico)$/.test(url.pathname);

  if (statique) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request)
            .then((res) => {
              if (res.ok) {
                const copy = res.clone();
                caches.open(CACHE).then((c) => c.put(request, copy)).catch(() => {});
              }
              return res;
            })
            .catch(() => cached)
      )
    );
  }
  // Autres GET (API, etc.) : laissés au réseau (pas d'interception).
});
