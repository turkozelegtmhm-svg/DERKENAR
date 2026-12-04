// Çevrimdışı çalışma: uygulama dosyaları ilk açılışta cihaza alınır
const CACHE = 'derkenar-562a2bdba93d';
const FILES = ["./","app.css","app.js","apple-touch-icon.png","icon-192.png","icon-512.png","index.html","manifest.json","maskable-512.png","pdf.worker.js"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(new Request(f, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('derkenar-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Önce önbellek; yoksa ağdan al ve sonraki açılışlar için sakla (yazı tipleri, cmap dosyaları)
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  })));
});
