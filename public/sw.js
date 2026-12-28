self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const fresh = event.request.mode === 'navigate'
    || url.pathname === '/version.json'
    || url.pathname === '/sw.js'
    || url.pathname === '/manifest.json'
    || url.pathname === '/'
    || url.pathname.endsWith('.html');
  event.respondWith(fetch(event.request, fresh ? { cache: 'no-store' } : undefined));
});
