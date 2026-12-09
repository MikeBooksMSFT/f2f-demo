const CACHE = 'f2f-demo-v7';
const FILES = ['./', './index.html', './styles.css', './app.js', './manifest.webmanifest', './assets/f2f-logo.png', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', ...Array.from({ length: 36 }, (_, index) => `./assets/portraits/neighbor-${String(index + 1).padStart(2, '0')}.jpg`)];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('f2f-demo-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).catch(async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    if (event.request.mode === 'navigate') return caches.match('./index.html');
    return Response.error();
  }));
});
