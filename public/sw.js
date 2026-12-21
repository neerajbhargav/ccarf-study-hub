// Offline support: network first, cache as a fallback. API calls are never cached.
const CACHE = 'ccarf-hub-v1';
const CORE = [
  '/', '/css/app.css', '/manifest.webmanifest', '/icons/favicon.svg', '/icons/icon-192.png',
  '/js/app.js', '/js/store.js', '/js/merge.js', '/js/ui.js', '/js/data.js',
  '/js/views/shared.js', '/js/views/today.js', '/js/views/plan.js', '/js/views/learn.js', '/js/views/watch.js',
  '/js/views/practice.js', '/js/views/diary.js', '/js/views/examday.js', '/js/views/account.js', '/js/views/more.js',
  '/data/texts.json', '/data/questions.json',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  const key = req.mode === 'navigate' ? '/' : req;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {});
      }
      return res;
    } catch {
      const c = await caches.open(CACHE);
      return (await c.match(key, { ignoreSearch: true })) || (await c.match('/')) || Response.error();
    }
  })());
});
