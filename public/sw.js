// Service worker: la app funciona sin conexión con lo último que se cargó.
// El catálogo (cursos.json) se pide primero a la red para tenerlo siempre al día.
const CACHE = 'cursos-gratis-v1'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './cursos.json'])).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return
  const esDatoOPagina = req.mode === 'navigate' || req.url.endsWith('cursos.json')
  if (esDatoOPagina) {
    // Red primero; si no hay conexión, lo guardado
    e.respondWith(
      fetch(req)
        .then((r) => { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); return r })
        .catch(() => caches.match(req).then((r) => r || caches.match('./'))),
    )
  } else {
    // Archivos con nombre versionado (JS, CSS, fuentes, iconos): caché primero
    e.respondWith(
      caches.match(req).then((r) => r || fetch(req).then((res) => {
        if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)) }
        return res
      })),
    )
  }
})
