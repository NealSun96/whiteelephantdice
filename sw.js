const CACHE = 'gift-shuffle-christmas-v5';
const FILES = ['./','./index.html','./styles.css','./app.js','./dice.js','./photos.js','./icon.svg','./manifest.webmanifest',
  './SunniePhoto/IMG_2423.JPG','./SunniePhoto/IMG_2729.jpg','./SunniePhoto/IMG_4168.JPG',
  './SunniePhoto/IMG_4219.JPG','./SunniePhoto/IMG_4293.JPG','./SunniePhoto/IMG_4712.jpeg',
  './assets/christmas/christmas-tree.svg','./assets/christmas/wreath.svg',
  './assets/christmas/holly.svg','./assets/christmas/candy-canes.svg',
  './assets/christmas/snowman.svg','./assets/christmas/pine.svg','./assets/christmas/snow.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('gift-shuffle-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)));}
    return response;
  }).catch(()=>caches.match(event.request).then(cached=>cached||Response.error())));
});
