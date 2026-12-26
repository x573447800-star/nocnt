// 微光 nocnt · 网络优先离线兜底 Service Worker（避免手机/微信死锁旧版 JS）
const CACHE_NAME = 'nocnt-still-light-v1.0.3';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=1.0.3',
  './app.js?v=1.0.3',
  './manifest.json?v=1.0.3',
  './icon.svg?v=1.0.3',
  './apple-touch-icon.png?v=1.0.3',
  './icon-192.png',
  './icon-512.png',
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

  // 全部同源静态资源采用网络优先，联网必得最新版，断网无缝回退缓存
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
