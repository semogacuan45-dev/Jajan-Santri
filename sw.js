// Service Worker - Uang Jajan Santri
// Membuat app tetap bisa dibuka walau tanpa internet (semua data tetap di localStorage HP masing-masing)

const CACHE_NAME = "uang-jajan-santri-v2";

const FILES_TO_CACHE = [
  "index.html",
  "dashboard.html",
  "santri.html",
  "transaksi.html",
  "tabungan.html",
  "laporan.html",
  "pengaturan.html",
  "backup.html",
  "profil-santri.html",
  "menu.html",
  "style.css",
  "common.js",
  "login.js",
  "dashboard.js",
  "santri.js",
  "transaksi.js",
  "tabungan.js",
  "laporan.js",
  "pengaturan.js",
  "backup.js",
  "profil-santri.js",
  "menu.js",
  "manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Strategi: network first untuk halaman (biar update terbaru kepakai kalau online),
// fallback ke cache kalau offline. Untuk file statis pakai cache first.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request).then((r) => r || caches.match("dashboard.html")))
  );
});
