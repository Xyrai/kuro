const CACHE = "kuro-pwa-v6";
const ASSETS = [
  "/",
  "/index.html",
  "/styles.css",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
  "/looks/leehk_henley.jpg",
  "/looks/look_sggen_chore.jpg",
  "/looks/look_sousa_knit.jpg",
  "/looks/look_sousa_hoodie.jpg",
  "/looks/look_seoul_jacket.jpg",
  "/looks/look_overcoat.jpg",
  "/looks/look_old_money.jpg",
  "/looks/look_thrift_jacket.jpg",
  "/models/model_studio_full.jpg",
  "/models/model_studio_coat.jpg",
  "/models/model_korean_knit.jpg",
  "/models/model_athletic_tee.jpg",
  "/garments/g_knit.jpg",
  "/garments/g_denim.jpg",
  "/garments/g_trousers.jpg",
  "/garments/g_watch.jpg",
  "/garments/g_loafers.jpg",
  "/garments/g_suede.jpg",
  "/garments/g_sneakers.jpg",
  "/garments/g_hoodie.jpg",
  "/garments/g_coat.jpg",
  "/garments/g_jacket.jpg",
  "/garments/g_tee.jpg",
  "/garments/g_acc.jpg",
  "/js/fashion_data.js",
  "/js/store_rack.js",
  "/js/color_engine.js",
  "/js/outfit_generator.js",
  "/js/style_intel.js",
  "/js/tryon_studio.js",
  "/js/qr_mini.js",
  "/js/app.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.url.includes("/api/")) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, clone)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
