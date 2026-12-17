const CACHE = 'keuangan-v2';
const FILES = ['./', 'index.html', 'fitur.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
// Tiap file di-cache sendiri-sendiri: satu file hilang tidak menggagalkan instalasi.
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
// Utamakan jaringan agar pembaruan cepat masuk; cache dipakai saat offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
