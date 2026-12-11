const CACHE_NAME = 'pod-retur-v45';
const CORE_ASSETS = [
  './',
  './index.html',
  './app.js',
  './style.css',
  './manifest.json'
];
const OPTIONAL_ASSETS = [
  './icon.svg?v=2',
  './icon-192.png?v=2',
  './icon-512.png?v=2',
  './icon-512-maskable.png?v=2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        await Promise.all(
          CORE_ASSETS.map((assetUrl) =>
            cache.add(new Request(assetUrl, { cache: 'no-store' }))
          )
        );
        await Promise.allSettled(
          OPTIONAL_ASSETS.map((assetUrl) =>
            cache.add(new Request(assetUrl, { cache: 'no-store' }))
          )
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function fetchCacheFirst(request) {
  const cachedResponse = await caches.match(request, { ignoreSearch: true });
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (
      networkResponse &&
      networkResponse.status === 200 &&
      (networkResponse.type === 'basic' || networkResponse.type === 'cors')
    ) {
      const responseClone = networkResponse.clone();
      caches.open(CACHE_NAME).then((cache) => {
        cache.put(request, responseClone);
      });
    }
    return networkResponse;
  } catch (err) {
    if (request.mode === 'navigate') {
      const fallbackPage = await caches.match('./index.html');
      if (fallbackPage) return fallbackPage;
    }
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:'\) return;

  event.respondWith(fetchCacheFirst(event.request));
});
