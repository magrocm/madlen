// Sin cobertura (o con una rayita) se juega igual: todo se sirve de lo guardado en el móvil.
// La versión la pone `npm run sella`. Al cambiar, el navegador descarga el lote entero y lo deja preparado.
const VERSION = '148001ca53';
const CAJA = `madlen-${VERSION}`;
const LISTA = [
  'index.html', 'estilo.css', 'manifest.webmanifest', 'icono.svg', 'icono.png', 'fuentes/overpass.woff2',
  'js/app.js', 'js/motor.js', 'js/datos.js', 'js/dibujos.js', 'js/almacen.js',
];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CAJA).then(c => c.addAll(LISTA.map(u => new Request(u, { cache: 'reload' }))))));
// Sin relevos a mitad de partida: la versión nueva espera a que se cierre la app o a que alguien pulse «Actualizar».
self.addEventListener('message', e => { if (e.data === 'ya') self.skipWaiting(); });
// En github.io el origen es común a todas las webs del usuario: solo se borran cajas de Madlen.
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('madlen-') && k !== CAJA).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  const clave = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(CAJA).then(c => c.match(clave, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
