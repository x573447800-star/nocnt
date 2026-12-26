// 微光 v2.2.1 · 网络优先离线兜底 Service Worker
const CACHE_NAME = 'nocnt-still-light-v2.2.1';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=2.2.1',
  './app.js?v=2.2.1',
  './manifest.json?v=2.2.1',
  './icon.svg?v=2.2.1',
  './apple-touch-icon.png?v=2.2.1',
  './icon-192.png',
  './icon-512.png',
  './core/themes.js',
  './core/trial-engine.js',
  './core/nocnt-engine.js',
  './core/poster-renderer.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
