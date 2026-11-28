// Paths are relative, so this works under any GitHub Pages repo name.
// Bump CACHE_NAME whenever you change the icons or manifest.
const CACHE_NAME = 'ca-inter-tracker-v1';
const APP_SHELL = ['./', 'index.html', 'manifest.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png', 'icons/icon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isLib = url.hostname === 'cdn.jsdelivr.net';   // supabase-js, so the app still opens offline
  if (!sameOrigin && !isLib) return;                    // never cache Supabase API calls

  if (req.mode === 'navigate') {                        // network first, so updates arrive
    e.respondWith(fetch(req).then(r => {
      const copy = r.clone(); caches.open(CACHE_NAME).then(c => c.put('index.html', copy)); return r;
    }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    const copy = r.clone(); caches.open(CACHE_NAME).then(c => c.put(req, copy)); return r;
  })));
});
