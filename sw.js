const CORE_CACHE = 'prepper-core-v2.3.0';
const PACKS_CACHE = 'prepper-packs-v1.8.0';
const TILE_CACHE = 'prepper-map-tiles-v2';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './catalog.json',
  './assets/icon.svg',
  './css/styles.css',
  './js/i18n.js',
  './js/core-data.js',
  './js/meds-data.js',
  './js/tools.js',
  './js/usb-storage.js',
  './js/offline-map.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE_CACHE)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CORE_CACHE && key !== PACKS_CACHE && key !== TILE_CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (url.searchParams.has('refresh')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(url.pathname.startsWith('/') ? `.${url.pathname}` : event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request)
        .then((response) => {
          if (!response || response.status !== 200) return response;
          const targetCache = url.pathname.includes('/packs/') ? PACKS_CACHE : CORE_CACHE;
          const copy = response.clone();
          caches.open(targetCache).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        });
    })
  );
});

self.addEventListener('message', (event) => {
  const { type } = event.data || {};
  if (type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
