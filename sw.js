const CACHE = 'marwa-writings-v2';
const PAGES = [
  "./",
  "./index.html",
  "./about.html",
  "./contact.html",
  "./khawater.html",
  "./works.html"
];
const ASSETS = [
  "./apple-touch-icon.png",
  "./css/fonts.css",
  "./css/style.css",
  "./fonts/amiri-v30-J7aRnpd8CGxBHpUgtLMA7w.woff2",
  "./fonts/amiri-v30-J7aRnpd8CGxBHpUrtLMA7w.woff2",
  "./fonts/amiri-v30-J7aRnpd8CGxBHpUutLM.woff2",
  "./fonts/amiri-v30-J7acnpd8CGxBHp2VkaY6zp5yGw.woff2",
  "./fonts/amiri-v30-J7acnpd8CGxBHp2VkaY_zp4.woff2",
  "./fonts/amiri-v30-J7acnpd8CGxBHp2VkaYxzp5yGw.woff2",
  "./fonts/tajawal-v12-Iura6YBj_oCad4k1nzGBCw.woff2",
  "./fonts/tajawal-v12-Iura6YBj_oCad4k1nzSBC45I.woff2",
  "./fonts/tajawal-v12-Iurf6YBj_oCad4k1l4qkHrFpiQ.woff2",
  "./fonts/tajawal-v12-Iurf6YBj_oCad4k1l4qkHrRpiYlJ.woff2",
  "./fonts/tajawal-v12-Iurf6YBj_oCad4k1l8KiHrFpiQ.woff2",
  "./fonts/tajawal-v12-Iurf6YBj_oCad4k1l8KiHrRpiYlJ.woff2",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./images/avatar.svg",
  "./images/cover-ala-mahl.svg",
  "./images/cover-farashat.svg",
  "./images/cover-hamish.svg",
  "./images/cover-maqad.svg",
  "./images/cover-qabla.svg",
  "./images/favicon.svg",
  "./images/hero-ornament.svg",
  "./images/khawater-ashtaq-ila-nafsi.jpg",
  "./js/main.js",
  "./manifest.webmanifest"
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(PAGES.concat(ASSETS)); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (key) { return key !== CACHE; }).map(function (key) { return caches.delete(key); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const accept = request.headers.get('accept') || '';
  const isPage = request.mode === 'navigate' || accept.indexOf('text/html') !== -1;
  if (isPage) {
    event.respondWith(
      fetch(request)
        .then(function (response) {
          const copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
          return response;
        })
        .catch(function () {
          return caches.match(request, { ignoreSearch: true })
            .then(function (hit) { return hit || caches.match('./index.html'); });
        })
    );
    return;
  }
  event.respondWith(
    caches.match(request, { ignoreSearch: true })
      .then(function (hit) {
        if (hit) return hit;
        return fetch(request).then(function (response) {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
          }
          return response;
        });
      })
  );
});
