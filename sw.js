/* sw.js — service worker: membuat aplikasi bisa di-install & terbuka cepat.
   Data penjualan TIDAK pernah disimpan di sini (selalu langsung ke server). */
const VERSI = 'dapursukamu-v3';
const INTI = ['./', 'index.html', 'styles.css', 'app.js', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin !== location.origin) return;        // API Google & font: langsung ke jaringan
  e.respondWith(
    fetch(req).then(res => {                          // jaringan dulu, cadangan dari cache
      const salinan = res.clone();
      caches.open(VERSI).then(c => c.put(req, salinan));
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
