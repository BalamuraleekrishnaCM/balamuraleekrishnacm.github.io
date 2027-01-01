'use strict';
const CACHE = 'portfolio-public-v6';
const PAGES = new Set(["/","/index.html","/cv.html","/recruiters.html","/professional.html","/case-studies.html","/contact.html","/blog.html","/ml/","/ml/index.html","/ml/recruiters.html","/ml/contact.html"]);
const ASSETS = new Set(["/style.css","/theme.js","/contact.js","/portfolio.js","/cv-print.js","/pwa.js","/manifest.webmanifest","/assets/favicon.svg","/assets/icon-192.png","/assets/icon-512.png","/assets/contact-qr.svg","/assets/medical.svg","/assets/games.svg","/assets/education.svg","/assets/other.svg","/assets/training.svg","/assets/xr-headset.svg","/assets/social-card.png","/assets/contact.vcf","/assets/Balamuraleekrishna-CM-Resume.pdf","/assets/balamuraleekrishna-cm-resume.txt"]);
const OFFLINE = '/offline.html';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...PAGES, ...ASSETS, OFFLINE])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('portfolio-public-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.search || req.headers.has('range')) return;
  const isPage = PAGES.has(url.pathname);
  if (!isPage && !ASSETS.has(url.pathname)) {
    // Personal pages and unknown routes are deliberately not cached.
    if (req.mode === 'navigate') event.respondWith(fetch(req).catch(() => caches.match(OFFLINE)));
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req);
      if (response.ok && response.type === 'basic' && !response.redirected && !/no-store/i.test(response.headers.get('Cache-Control') || '')) {
        await cache.put(req, response.clone());
      }
      return response;
    } catch {
      return (await cache.match(req)) || (isPage ? await cache.match(OFFLINE) : Response.error());
    }
  })());
});
