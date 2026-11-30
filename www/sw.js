/* ARTÍFICE · caché sin conexión. La página y los iconos se guardan al instalar; los modelos 3D y texturas se guardan la primera vez que se usan. */
const V = 'artifice-v1', BASE = ['./', 'index.html', 'manifest.webmanifest', 'servidor.json', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url); if (u.origin !== location.origin) return; // el servidor de salas (ws/wss) no pasa por aquí
  if (u.pathname.endsWith('servidor.json')) return e.respondWith(fetch(r).then(x => { const c = x.clone(); caches.open(V).then(k => k.put(r, c)); return x }).catch(() => caches.match(r)));
  e.respondWith(caches.match(r).then(h => h || fetch(r).then(x => { if (x.ok && /\/(modelos3d|icons|lib)\//.test(u.pathname)) { const c = x.clone(); caches.open(V).then(k => k.put(r, c)) } return x })));
});
