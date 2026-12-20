const CACHE = 'gift-shuffle-christmas-v8';
const FILES = ['./','./index.html','./styles.css','./app.js','./dice.js','./photos.js','./icon.svg','./manifest.webmanifest',
  './assets/sunnie/img_2423.webp','./assets/sunnie/img_2729.webp','./assets/sunnie/img_4168.webp',
  './assets/sunnie/img_4219.webp','./assets/sunnie/img_4293.webp','./assets/sunnie/img_4712.webp',
  './assets/christmas/christmas-tree.svg','./assets/christmas/wreath.svg',
  './assets/christmas/holly.svg','./assets/christmas/candy-canes.svg',
  './assets/christmas/snowman.svg','./assets/christmas/pine.svg','./assets/christmas/snow.svg'];
const URLS = new Set(FILES.map(path => new URL(path, self.registration.scope).href));

// A version is activated only after its complete app and small media set is cached.
self.addEventListener('install', event => event.waitUntil(
  caches.open(CACHE)
    .then(cache => cache.addAll([...URLS].map(url => new Request(url, {cache: 'reload'}))))
    .then(() => self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith('gift-shuffle-') && key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  if(!URLS.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(url.href);
    if(cached) return cached;
    const response = await fetch(event.request);
    if(response.ok) await cache.put(url.href, response.clone());
    return response;
  })());
});
