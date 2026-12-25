/* كوماندو service worker — separate catalogue section pages */
const V = 'catalog-sections-v7';
const CORE = ["computer.html", "computer-en.html", "index.html", "catalog.html", "catalog-pens.html", "catalog-paper.html", "catalog-other.html", "catalog-services.html", "catalog.css?v=motion-1", "index-en.html", "repair.html", "repair-en.html", "offline.html", "cairo-arabic.woff2", "cairo-latin.woff2", "amiri-400-arabic.woff2", "amiri-700-arabic.woff2", "books.jpg", "notebooks.jpg", "stationery.jpg", "repair.jpg", "delivery.jpg", "og.jpg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "3d-preview.css", "motion.js", "assets/renders/notebooks.webp", "assets/renders/pens.webp", "assets/renders/laptop.webp", "assets/renders/stationery-smalls.webp", "assets/renders/lunchbox-bottle.webp", "assets/catalog-ballpoint-pens.webp", "assets/catalog-whiteboard-markers.webp", "assets/catalog-graphite-pencils.webp", "assets/catalog-colored-pencils.webp", "assets/catalog-coloring-tools.webp", "assets/catalog-rulers.webp", "assets/catalog-erasers-sharpeners.webp", "assets/catalog-notebooks.webp", "assets/catalog-drawing-notebook.webp", "assets/catalog-envelopes-folders.webp", "assets/catalog-quran.webp", "assets/catalog-beads.webp", "assets/catalog-calculators.webp", "assets/catalog-print-notes.webp", "assets/catalog-glossy-copybooks.webp", "assets/lunchbox-bottle.webp", "assets/laptop.webp", "assets/catalog-pencil-case.webp", "assets/catalog-mechanical-pencils.webp", "assets/catalog-geometry-set.webp", "assets/catalog-stylus-pen.webp"];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await Promise.all(CORE.map((u) => c.add(new Request(u, {cache: 'reload'})).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

function offlineFallback() {
  return caches.match('offline.html', {cacheName: V});
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // الصفحات: الشبكة أولًا حتى ما تخدمش نسخة قديمة لحد متصل
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const fresh = await Promise.race([
          fetch(req),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000)),
        ]);
        const c = await caches.open(V);
        c.put(req, fresh.clone()).catch(() => {});
        return fresh;
      } catch (_) {
        const hit = await caches.match(req, {cacheName: V});
        return hit || (await offlineFallback()) || new Response('', {status: 503});
      }
    })());
    return;
  }

  // ملفات التنسيق والسكربت: الشبكة أولًا حتى ما تتخزنش نسخة قديمة من غير ما حد يحس
  if (/\.(css|js)$/.test(url.pathname)) {
    e.respondWith((async () => {
      try {
        const fresh = await Promise.race([
          fetch(req),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000)),
        ]);
        if (fresh && fresh.ok) {
          const c = await caches.open(V);
          c.put(req, fresh.clone()).catch(() => {});
        }
        return fresh;
      } catch (_) {
        return (await caches.match(req, {cacheName: V})) || new Response('', {status: 503});
      }
    })());
    return;
  }

  // الملفات الثابتة: الكاش أولًا
  e.respondWith((async () => {
    const hit = await caches.match(req, {cacheName: V});
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) {
        const c = await caches.open(V);
        c.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch (_) {
      return (await offlineFallback()) || new Response('', {status: 503});
    }
  })());
});
