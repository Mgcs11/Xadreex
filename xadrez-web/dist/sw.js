const CACHE_NAME = 'xadreex-v8';
const APP_SHELL = [
  './',
  './index.html',
  './xadrez.html',
  './conta.html',
  './hero-chess.jpg',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './pieces/cburnett/wK.svg',
  './pieces/cburnett/wQ.svg',
  './pieces/cburnett/wR.svg',
  './pieces/cburnett/wB.svg',
  './pieces/cburnett/wN.svg',
  './pieces/cburnett/wP.svg',
  './pieces/cburnett/bK.svg',
  './pieces/cburnett/bQ.svg',
  './pieces/cburnett/bR.svg',
  './pieces/cburnett/bB.svg',
  './pieces/cburnett/bN.svg',
  './pieces/cburnett/bP.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => Promise.allSettled(APP_SHELL.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    const fallback = url.pathname.endsWith('xadrez.html') || url.pathname.endsWith('/xadrez')
      ? './xadrez.html'
      : url.pathname.endsWith('conta.html') || url.pathname.endsWith('/conta')
        ? './conta.html'
        : './index.html';
    event.respondWith(
      fetch(event.request)
        .then((resp) => {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return resp;
        })
        .catch(() => caches.match(event.request).then((r) => r || caches.match(fallback))),
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(event.request)),
  );
});
