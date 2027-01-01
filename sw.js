const CACHE = "fascicolo-0a573483a23a";
const PRECACHE = ["/offline.html","/offline.css","/assets/index-DBviPDon.css","/logo.svg","/icon-180.png","/icon-192.png","/icon-512.png","/icon-512-maskable.png"];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((chiavi) =>
        Promise.all(chiavi.filter((chiave) => chiave !== CACHE).map((chiave) => caches.delete(chiave))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  const richiesta = evento.request;
  if (richiesta.method !== "GET") return;
  const url = new URL(richiesta.url);
  if (url.origin !== self.location.origin) return;
  if (richiesta.destination === "script" || richiesta.destination === "worker") return;
  if (/\.(mp4|pdf|webm)$/i.test(url.pathname)) return;
  if (richiesta.mode === "navigate") {
    evento.respondWith(fetch(richiesta).catch(() => caches.match("/offline.html")));
    return;
  }
  if (PRECACHE.includes(url.pathname)) {
    evento.respondWith(caches.match(richiesta).then((trovata) => trovata || fetch(richiesta)));
  }
});
