// גרסה 2 (8.12.26): מעבר לאפליקציה החדשה. רשת קודם — תמיד מקבלים את הגרסה העדכנית כשיש קליטה; המטמון רק לגיבוי בלי קליטה
const CACHE_NAME = 'assaor-v2';
const ASSETS = ['index.html', 'manifest.json', 'logo.png', 'icon-192.png'];

self.addEventListener('install', (e) => {
  self.skipWaiting(); // הגרסה החדשה נכנסת לפעולה מיד
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return; // שליחות לשרת — תמיד ישירות
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok && new URL(e.request.url).origin === self.location.origin) {
        const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
