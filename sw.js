/* TY不想背单词 · Service Worker */
const VERSION = 'ty-v1.5.2';
const SHELL = [
  './',
  './index.html',
  './css/style.css',
  './js/store.js',
  './js/srs.js',
  './js/dict.js',
  './js/bg.js',
  './js/review.js',
  './js/app.js',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSION).then(c => c.addAll(SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 只接管本站资源
  if (url.origin !== location.origin) return;

  // 词典分包：缓存优先（数据不变）
  if (url.pathname.includes('/data/dict/')){
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res && res.ok){
          const clone = res.clone();
          caches.open(VERSION).then(c => c.put(req, clone));
        }
        return res;
      }))
    );
    return;
  }

  // 页面导航：网络优先，离线回退
  if (req.mode === 'navigate'){
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.ok){
          const clone = res.clone();
          caches.open(VERSION).then(c => c.put('./index.html', clone));
        }
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 其他静态资源：stale-while-revalidate
  e.respondWith(
    caches.match(req).then(hit => {
      const network = fetch(req).then(res => {
        if (res && res.ok){
          const clone = res.clone();
          caches.open(VERSION).then(c => c.put(req, clone));
        }
        return res;
      }).catch(() => hit);
      return hit || network;
    })
  );
});
