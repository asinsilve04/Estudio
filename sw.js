/* Estudio · funcionamiento sin conexión.
   Primero intenta la red (para recibir siempre la versión más reciente)
   y, si no hay conexión, usa la copia guardada. */
const CACHE = 'estudio-v6';
const ASSETS = ['./', 'index.html', 'cromateca.html', 'iconoteca.html', 'privacidad.html', 'cloud.js', 'firebase-config.js',
  'suite.css', 'suite.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png',
  'fonts/Gotham-Light.otf', 'fonts/Gotham-Book.otf', 'fonts/Gotham-BookItalic.otf',
  'fonts/Gotham-Medium.otf', 'fonts/Gotham-Bold.otf', 'fonts/Gotham-Black.otf'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  /* También se guardan las fuentes de Google y la colección de iconos para usarlas sin conexión */
  const cacheable = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || url.hostname === 'cdn.jsdelivr.net';
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (cacheable && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then(m => m || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined)))
  );
});
