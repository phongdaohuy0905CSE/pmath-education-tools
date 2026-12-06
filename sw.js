// PMATH EDUCATION TOOLS — Service Worker (Offline & Cache Optimization v5.1)
const CACHE_NAME = "pmath-cache-v5.1";

const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./styles.css?v=5.0",
  "./app.js",
  "./app.js?v=5.0",
  "./pmath-teaching-suite.js",
  "./pmath-teaching-suite.js?v=5.0",
  "./google-drive.js",
  "./google-drive.js?v=5.0",
  "./calculators.js",
  "./calculators.js?v=5.0",
  "./data.js",
  "./data.js?v=5.0",
  "./formulas-data.js",
  "./formulas-data.js?v=5.0",
  "./equations.js",
  "./equations.js?v=5.0",
  "./analysis-engine.js",
  "./analysis-engine.js?v=5.0",
  "./knowledge-handbook.js",
  "./knowledge-handbook.js?v=5.0",
  "./favicon.png",
  "./pmath-logo.png",
  "./manifest.json",
  "./assets/index-B5VXrJpN.css",
  "./assets/index-Cfxrtuua.js",
  "./assets/index-Cfxrtuua.js?v=5.0",
  "./assets/pdf-VJcNm7C7.js",
  "./assets/pdfimport-OaRpQMT4.js",
  "./assets/pdfimport-v2.js",
  "./assets/pdf.worker-CI4BB1ED.js",
  "./assets/AxMath-Regular-BJ-pkwBB.ttf",
  "./assets/AxMath-Bold-BrMN_prG.ttf",
  "./assets/AxMath-Italic-0cLRlryO.ttf",
  "./assets/AxMath-BoldItalic-D1qX9GvX.ttf"
];

// Install Event: Pre-cache core static assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[ServiceWorker] Pre-caching PMATH static assets");
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn("[ServiceWorker] Some assets could not be pre-cached:", err);
      });
    })
  );
  self.skipWaiting();
});

// Activate Event: Clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log("[ServiceWorker] Removing old cache:", key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event: TRUE Network-First for HTML/JS/CSS (always gets latest update online), Cache-First for heavy static fonts/PDF chunks
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Skip cross-origin requests like Google Identity API or external CDNs
  if (!url.origin.includes(self.location.origin)) {
    return;
  }

  const isHtmlOrAppCode =
    event.request.mode === "navigate" ||
    url.pathname === "/" ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith("/app.js") ||
    url.pathname.endsWith("/styles.css") ||
    url.pathname.endsWith("/pmath-teaching-suite.js") ||
    url.pathname.endsWith("/calculators.js");

  if (isHtmlOrAppCode) {
    event.respondWith(
      fetch(event.request, { cache: "no-store" })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request).then((res) => res || caches.match("./index.html")))
    );
    return;
  }

  // Handle heavy static assets (fonts, pdfjs, icons): Cache-First with background update
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== "basic") {
            return networkResponse;
          }
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
          return networkResponse;
        })
        .catch(() => {
          if (event.request.headers.get("accept") && event.request.headers.get("accept").includes("text/html")) {
            return caches.match("./index.html");
          }
        });
    })
  );
});
