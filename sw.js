// Second Home v25 Service Worker: lightweight shell & runtime asset cache.
// Always bypasses /api/*, /.well-known/*, /ios/altstore.json, and WebSocket upgrades.

const CACHE_NAME = 'second-home-v25';
const ASSETS_CACHE = 'second-home-assets-v25';
const SHELL_FETCH_TIMEOUT_MS = 3500;

const SHELL_URLS = [
  './',
  './index.html',
  './ios-download.html',
  './styles.css?v=25',
  './js/app.js?v=25',
  './js/room-layout.js',
  './js/art-room-rich.js?v=25',
  './js/art-room-dynamic.js',
  './js/art-spots-wall.js',
  './js/art-spots-fg.js',
  './js/art-spots-tiers.js',
  './assets/rooms/bg-living.webp',
  './assets/rooms/bg-bakery.webp',
  './assets/furniture/living-sofa-back.webp',
  './assets/furniture/living-chess-table.webp',
  './js/art-travel.js',
  './js/art-house-rooms.js',
  './js/house-features.js',
  './js/minigames-arcade.js',
  './js/minigames-arcade-b.js',
  './js/minigames-chess.js',
  './js/minigames-brain.js',
  './assets/chess/wK.svg',
  './assets/chess/wQ.svg',
  './assets/chess/wR.svg',
  './assets/chess/wB.svg',
  './assets/chess/wN.svg',
  './assets/chess/wP.svg',
  './assets/chess/bK.svg',
  './assets/chess/bQ.svg',
  './assets/chess/bR.svg',
  './assets/chess/bB.svg',
  './assets/chess/bN.svg',
  './assets/chess/bP.svg',
  './js/voice.js',
  './manifest.webmanifest',
  './assets/pets/pet-cat.webp',
  './assets/pets/pet-fox.webp',
  './assets/pets/pet-seal.webp',
  './assets/travel/dest-venice.webp',
  './assets/travel/dest-seoul.webp',
  './assets/travel/dest-tuscany.webp',
  './assets/travel/dest-maldives.webp',
  './assets/icons/icon-192.png',
  './assets/icons/apple-touch-icon-180.png',
];

function fetchWithTimeout(req, timeoutMs = SHELL_FETCH_TIMEOUT_MS) {
  if (typeof AbortController === 'undefined') {
    return fetch(req);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(req, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

function isHtmlResponse(res) {
  if (!res || !res.headers) return false;
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  return ct.includes('text/html');
}

function isNonHtmlAssetPath(pathname) {
  return /\.(js|mjs|css|webp|png|jpe?g|gif|svg|ico|json|webmanifest|woff2?|ttf|mp3|wav|ogg)$/i.test(pathname);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== ASSETS_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept API, Apple AASA, AltStore manifest, or WebSocket upgrades
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/.well-known/') ||
    url.pathname === '/ios/altstore.json' ||
    req.headers.get('upgrade')?.toLowerCase() === 'websocket'
  ) {
    return;
  }

  // Runtime stale-while-revalidate cache for /assets/travel/*, /assets/pets/*, and static assets
  const isRuntimeAsset =
    url.pathname.startsWith('/assets/travel/') ||
    url.pathname.startsWith('/assets/pets/') ||
    url.pathname.startsWith('/assets/');
  if (isRuntimeAsset) {
    event.respondWith(
      caches.open(ASSETS_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        const fetched = fetch(req)
          .then((res) => {
            if (res && res.ok && !isHtmlResponse(res)) {
              cache.put(req, res.clone()).catch(() => undefined);
            }
            return res;
          })
          .catch(() => cached);
        return cached || fetched;
      })
    );
    return;
  }

  // Normalize navigation cache keys (e.g. /?room=CODE -> ./index.html)
  const isNavigation =
    req.mode === 'navigate' ||
    req.destination === 'document' ||
    url.pathname === '/' ||
    url.pathname === '/index.html' ||
    url.pathname === '/ios' ||
    url.pathname === '/ios-download.html';

  if (isNavigation) {
    const cacheKey = url.pathname === '/ios' || url.pathname === '/ios-download.html'
      ? './ios-download.html'
      : './index.html';

    event.respondWith(
      fetchWithTimeout(req, SHELL_FETCH_TIMEOUT_MS)
        .then((res) => {
          if (res && res.ok && isHtmlResponse(res)) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, clone)).catch(() => undefined);
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          return (await cache.match(cacheKey)) || (await cache.match('./index.html'));
        })
    );
    return;
  }

  // Network-first with 3500ms abort timeout for JS/CSS/manifest shell files.
  // Never cache SPA HTML 200 fallbacks under JS/CSS/asset keys!
  const expectNonHtml = isNonHtmlAssetPath(url.pathname) || req.destination === 'script' || req.destination === 'style';

  event.respondWith(
    fetchWithTimeout(req, SHELL_FETCH_TIMEOUT_MS)
      .then((res) => {
        if (res && res.ok && !(expectNonHtml && isHtmlResponse(res))) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => undefined);
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
