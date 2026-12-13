const CACHE_NAME = 'koch-banya-v1';
self.addEventListener('install', (e) => {
  self.skipWaiting();
});
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(e.request).then((res) => {
        const fetchPromise = fetch(e.request).then((networkRes) => {
          cache.put(e.request, networkRes.clone());
          return networkRes;
        });
        return res || fetchPromise;
      })
    )
  );
});
