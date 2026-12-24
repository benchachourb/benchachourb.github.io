// Keeps the app working without a connection: network first, then the saved copy.
const CACHE = 'dala-1';
const FILES = ['./', 'app.js', 'queue.js', 'qrcode.js', 'style.css', 'manifest.webmanifest', '../../assets/base.css', '../../assets/base.js', '../../assets/icon.svg',
  ...['arabic-400', 'arabic-700', 'latin-400', 'latin-700'].map((f) => `../../assets/fonts/ibm-plex-sans-arabic-${f}-normal.woff2`)];
addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => skipWaiting())); });
addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('dala-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => clients.claim())); });
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(location.origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((r) => { if (r.ok) void cache.put(e.request, r.clone()); return r; });
    if (!saved) return fresh;
    fresh.catch(() => {});
    // A weak signal must not freeze the queue: after 2 seconds use the saved copy.
    return Promise.race([fresh.catch(() => saved), new Promise((done) => setTimeout(() => done(saved), 2000))]);
  })());
});
