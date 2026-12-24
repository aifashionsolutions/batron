/* Batron admin — service worker. The shell is network-first: a cached page is only a fallback
 * for being offline. Bridge calls are never touched. */
const CACHE = 'batron-admin-v3';
const SHELL = ['./admin-app.html', './admin-manifest.webmanifest', './icon-afs-192.png', './icon-afs-512.png', './icon-afs-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) { return; }
  if (e.request.method !== 'GET') { return; }
  /* Everything this app owns goes to the network first. The cache exists only so the page still
   * opens with no connection; it is never allowed to answer while the network can. */
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
