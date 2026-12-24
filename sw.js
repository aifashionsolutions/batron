/* Batron admin — service worker. Cache-first for the shell only; never for bridge calls. */
const CACHE = 'batron-admin-v1';
const SHELL = ['./admin-app.html', './admin-manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) { return; }         /* bridge calls go to the network untouched */
  if (e.request.method !== 'GET') { return; }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
