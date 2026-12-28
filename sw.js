// Second Home v16 Service Worker: lightweight shell & asset cache.
// Always bypasses /api/* and WebSocket upgrades so live co-op stays instant.

const CACHE_NAME = 'second-home-v16';
const SHELL_URLS = [
  './',
  './index.html',
  './ios-download.html',
  './styles.css?v=16',
  './js/app.js?v=16',
  './js/art-travel.js',
  './js/minigames-arcade.js',
  './js/voice.js',
  './manifest.webmanifest',
  './assets/skies/sky-meadow.webp',
  './assets/pets/pet-fox.webp',
  './assets/pets/pet-seal.webp',
  './assets/travel/dest-venice.webp',
  './assets/travel/dest-seoul.webp',
  './assets/travel/dest-tuscany.webp',
  './assets/travel/dest-maldives.webp',
  './assets/icons/icon-192.png',
  './assets/icons/apple-touch-icon-180.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (req.headers.get('upgrade')?.toLowerCase() === 'websocket') return;

  // Stale-while-revalidate for static assets, network-first for HTML/JS/CSS
  const isAsset = url.pathname.startsWith('/assets/');
  if (isAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req);
        const fetched = fetch(req)
          .then((res) => {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || fetched;
      })
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => undefined);
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
