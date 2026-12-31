/* TypeFight service worker: precaches the app shell so the game keeps working offline. */
const CACHE = "typefight-v2";
const CORE = [
  "./",
  "./index.html",
  "./lastorbit.js",
  "./storyfx.js",
  "./manifest.webmanifest",
  "./fonts/fonts.css",
  "./fonts/BricolageGrotesque-400-800-normal-latin-56561c.woff2",
  "./fonts/InstrumentSans-400-normal-latin-046090.woff2",
  "./fonts/InstrumentSerif-400-normal-latin-2d243d.woff2",
  "./fonts/InstrumentSerif-400-italic-latin-52a6c2.woff2",
  "./fonts/SplineSansMono-400-normal-latin-35c441.woff2",
  "./fonts/Fraunces-100-900-normal-latin.woff2",
  "./fonts/Fraunces-100-900-italic-latin.woff2",
  "./fonts/JetBrainsMono-400-700-normal-latin.woff2",
  "./favicon.svg",
  "./favicon.ico",
  "./favicon-32.png",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Pages: network first so updates land, cached shell when offline.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(res => {
        if (res && res.ok) caches.open(CACHE).then(cache => cache.put("./index.html", res.clone()));
        return res;
      }).catch(() => caches.match("./index.html").then(hit => hit || caches.match("./")))
    );
    return;
  }

  // Static assets: serve the cache immediately, refresh it in the background.
  event.respondWith(
    caches.open(CACHE).then(async cache => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req).then(res => {
        if (res && res.ok && res.type === "basic") cache.put(req, res.clone());
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
