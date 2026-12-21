/* 우리집 대시보드 - service worker (network-first, offline shell fallback) */
const CACHE = 'home-dashboard-shell-v2';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './photos/xmas-01.jpg',
  './photos/xmas-02.jpg',
  './photos/xmas-03.jpg',
  './photos/xmas-04.jpg',
  './photos/xmas-05.jpg',
  './photos/xmas-06.jpg',
  './photos/xmas-07.jpg',
  './photos/xmas-08.jpg',
  './photos/xmas-09.jpg',
  './photos/xmas-10.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 다른 출처(Open-Meteo API 등)는 서비스워커가 가로채지 않는다.
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
      )
  );
});
