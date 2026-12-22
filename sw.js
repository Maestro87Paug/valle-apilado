// Cambiar la versión al publicar archivos nuevos para renovar el juego sin borrar partidas.
const VERSION = 'valle-progresion-v7';
const root = new URL('./', self.location.href).href;
const files = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']
  .map(file => new URL(file, root).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION)
    .then(cache => cache.addAll(files.map(url => new Request(url, {cache:'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('valle-progresion-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// La portada y su URL explícita usan una sola copia. No se repite la descarga al volver a jugar.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = url.hash = '';
  const key = url.href === root ? files[0] : url.href;
  if (!files.includes(key)) return;
  event.respondWith(caches.open(VERSION).then(async cache => {
    const saved = await cache.match(key);
    if (saved) return saved;
    const response = await fetch(event.request);
    if (response.ok) await cache.put(key, response.clone()).catch(() => {});
    return response;
  }));
});
