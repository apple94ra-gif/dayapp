
const CACHE_NAME = "my-little-days-v1";

const CACHE_FILES = [
  "./",
  "./index.html",
  "./manifest.json",

  // Pages
  "./pages/home.html",
  "./pages/calendar.html",
  "./pages/todo.html",
  "./pages/finance.html",
  "./pages/notes.html",
  "./pages/habits.html",

  // CSS
  "./css/common.css",
  "./css/layout.css",
  "./css/home.css",
  "./css/calendar.css",
  "./css/todo.css",
  "./css/finance.css",
  "./css/notes.css",

  // JavaScript
  "./js/app.js",
  "./js/navigation.js",
  "./js/calendar.js",
  "./js/holidays.js",
  "./js/todo.js",
  "./js/finance.js",
  "./js/notes.js",
  "./js/habits.js",

  // Data
  "./data/holidays.json",
  "./data/settings.json",

  // App Icons
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png"
];

// 安裝：建立快取
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CACHE_FILES))
      .then(() => self.skipWaiting())
  );
});

// 啟用：清除舊版本快取
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// 讀取：優先使用快取
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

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
