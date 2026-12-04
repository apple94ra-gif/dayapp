
const CACHE_NAME = "my-little-days-v1.0.7";

const CACHE_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./version.json",

  "./page/calendar.html",

  "./css/calendar.css",

  "./js/calendar.js",
  "./js/holidays.js",
  "./js/update.js",

  "./data/holidays.json",

  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png"
];

// INSTALL：強制下載最新資源
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache =>
        Promise.all(
          CACHE_FILES.map(async file => {
            const response = await fetch(file, {
              cache: "reload"
            });

            if (!response.ok) {
              throw new Error("下載失敗：" + file);
            }

            await cache.put(file, response);
          })
        )
      )
      .then(() => self.skipWaiting())
  );
});

// ACTIVATE：清除舊版快取
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key =>
              key.startsWith("my-little-days-") &&
              key !== CACHE_NAME
            )
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// FETCH：讀取資源
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  // 版本資訊永遠從網路取得
  if (url.pathname.endsWith("/version.json")) {
    event.respondWith(
      fetch(event.request, { cache: "no-store" })
    );
    return;
  }

  // 其他資源優先使用快取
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

