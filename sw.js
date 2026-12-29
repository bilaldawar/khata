// Free Khata: keeps the app on the phone so it opens without internet
const PRE = 'hisaab-register-', NAME = PRE + 'v30';
const FILES = ['./', 'index.html', 'icon.png', 'pdf.js'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const nav = e.request.mode === 'navigate', key = nav ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(NAME), hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(e.request).then(async r => { if (r.ok && !r.redirected) await c.put(key, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});
