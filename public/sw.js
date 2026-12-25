const CACHE_NAME = 'lineage163-shell-v13';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first so Cloud Run updates always take effect immediately on refresh
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request).then((res) => {
      if (res && res.status === 200 && (url.pathname === '/real_assets.js' || url.pathname === '/tw.min.js' || url.pathname === '/classic-navigation.js' || url.pathname === '/darkelf-override.js' || url.pathname === '/dungeon-rules.js' || url.pathname === '/dungeon-data.js' || url.pathname.endsWith('.png') || url.pathname.startsWith('/sfx/') || url.pathname.startsWith('/maps/'))) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(event.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(event.request))
  );
});
