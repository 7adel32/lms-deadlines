const CACHE_NAME = 'lms-board-v11';

const PRECACHE_URLS = [
  './',
  './index.html',
  './site-config.js',
  './styles.css?v=33',
  './app.js?v=45',
  './manifest.json',
  './favicon.svg',
  './icon-192.png',
  './icon-512.png',
  './deadlines.json',
  './announcements.json',
  './files.json',
  './grades.json',
];

function getCacheKey(request) {
  const url = new URL(request.url);
  if (url.pathname.endsWith('.json')) {
    url.search = '';
    return url.toString();
  }
  return request;
}

async function respondWithCacheFallback(cacheKey, request) {
  const cache = await caches.open(CACHE_NAME);
  let cached = await cache.match(cacheKey, { ignoreSearch: true });

  if (!cached && request.mode === 'navigate') {
    cached = (await cache.match('./index.html')) || (await cache.match('./'));
  }
  if (!cached) {
    return Response.error();
  }

  const headers = new Headers(cached.headers);
  headers.set('X-From-Cache', '1');
  return new Response(cached.body, {
    status: cached.status,
    statusText: cached.statusText,
    headers,
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Network-first with offline cache backup
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const cacheKey = getCacheKey(request);

  event.respondWith(
    (async () => {
      try {
        const networkResp = await fetch(request);
        if (networkResp && networkResp.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(cacheKey, networkResp.clone()).catch(() => {});
          return networkResp;
        }
        if (networkResp && networkResp.status >= 500) {
          return respondWithCacheFallback(cacheKey, request);
        }
        return networkResp;
      } catch {
        return respondWithCacheFallback(cacheKey, request);
      }
    })()
  );
});
