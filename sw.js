const CACHE_NAME = 'pod-retur-v42';
const NETWORK_TIMEOUT_MS = 4000;
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './app.js',
  './style.css',
  './manifest.json',
  './icon.svg?v=2',
  './icon-192.png?v=2',
  './icon-512.png?v=2',
  './icon-512-maskable.png?v=2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          PRECACHE_ASSETS.map((assetUrl) =>
            cache.add(new Request(assetUrl, { cache: 'no-store' }))
          )
        )
      )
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

async function fetchOnlineFirst(request) {
  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);

  try {
    const networkRequest = isSameOrigin
      ? new Request(request.url, { cache: 'no-store' })
      : request;

    const networkResponse = await fetch(networkRequest, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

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
    clearTimeout(timeoutId);

    const cachedResponse = await caches.match(request, { ignoreSearch: true });
    if (cachedResponse) {
      return cachedResponse;
    }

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
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  event.respondWith(fetchOnlineFirst(event.request));
});

