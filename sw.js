// Sin cobertura también se juega: red primero y, si falla, lo último guardado.
const CAJA = 'madlen-1';
const LISTA = ['./', 'index.html', 'estilo.css', 'icono.svg', 'manifest.webmanifest', 'js/app.js', 'js/motor.js', 'js/datos.js', 'js/dibujos.js', 'js/almacen.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAJA).then(c => c.addAll(LISTA)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copia = r.clone(); if (r.ok || r.type === 'opaque') caches.open(CAJA).then(c => c.put(e.request, copia)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
