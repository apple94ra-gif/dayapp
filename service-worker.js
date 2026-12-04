
const CACHE_NAME = "my-little-days-v1.0.1";

const CACHE_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./version.json",

  // Pages
  "./page/calendar.html",

  // CSS
  "./css/calendar.css",

  // JavaScript
  "./js/calendar.js",
  "./js/holidays.js",
  "./js/update.js",

  // Data
  "./data/holidays.json",

  // Icons
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png"
];

// INSTALL：安裝新版
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CACHE_FILES))
      .then(() => self.skipWaiting())
  );
});

// ACTIVATE：清除舊版快取
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            key.startsWith("my-little-days-") &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});


// FETCH：讀取快取
self.addEventListener("fetch", event => {

  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  // version.json：永遠優先取得網路最新版本
  if (url.pathname.endsWith("/version.json")) {

    event.respondWith(
      fetch(event.request, { cache: "no-store" })
        .catch(() =>
          caches.match(event.request)
        )
    );

    return;
  }

  // 其他檔案：優先使用快取
  event.respondWith(
    caches.match(event.request).then(cached => {

      if (cached) return cached;

      return fetch(event.request).then(response => {

        if (response.ok) {
          const copy = response.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, copy);
          });
        }

        return response;
      });

    })
  );

});

