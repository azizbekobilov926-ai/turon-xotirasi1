/* Turon xotirasi — oflayn rejim.
   Sahifalar: avval internetdan (yangi bo'lsin), bo'lmasa saqlangan nusxa, u ham bo'lmasa /offline.
   CSS, JS va ma'lumot fayllari ham avval internetdan (sahifa bilan mos bo'lishi uchun).
   Rasm va shriftlar: saqlangan nusxa darhol beriladi, fonda yangilanadi.
   Yangi versiya chiqqanda VERSION ni o'zgartiring. */
const VERSION = 'v1';
const PAGES = 'turon-sahifa-' + VERSION, FILES = 'turon-fayl-' + VERSION, IMAGES = 'turon-rasm-' + VERSION;
const CORE = ['/', '/offline', '/bosh.css', '/sahifa.css', '/qidiruv.js', '/qidiruv-data.json', '/favicon.svg', '/manifest.webmanifest', '/icons/icon-192.png'];
const MAX_IMAGES = 200, MAX_PAGES = 250;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(PAGES).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  const keep = [PAGES, FILES, IMAGES];
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('turon-') && !keep.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trim(name, max) {
  const c = await caches.open(name), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}
async function page(req, name = PAGES, max = MAX_PAGES) {
  const c = await caches.open(name);
  try {
    const r = await fetch(req);
    if (r.ok && r.type === 'basic') { c.put(req, r.clone()); if (max) trim(name, max); }
    return r;
  } catch (err) {
    return (await c.match(req, { ignoreSearch: name === PAGES })) || (name === PAGES && (await c.match('/offline'))) || Response.error();
  }
}
async function asset(req, name) {
  const c = await caches.open(name), hit = await c.match(req);
  const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { c.put(req, r.clone()); if (name === IMAGES) trim(IMAGES, MAX_IMAGES); } return r; }).catch(() => null);
  return hit || (await net) || Response.error();
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  if (same && (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_vercel/') || url.pathname.endsWith('.pdf'))) return;
  if (req.mode === 'navigate' && same) return e.respondWith(page(req));
  if (same && /\.(css|js|json|webmanifest)$/.test(url.pathname)) return e.respondWith(page(req, FILES, 0));
  if (same && /\.(webp|jpe?g|png|svg|gif|ico)$/.test(url.pathname)) return e.respondWith(asset(req, IMAGES));
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return e.respondWith(asset(req, FILES));
});

// "Butun saytni oflayn saqlash": sahifa ro'yxati yuboriladi, har biri yuklab saqlanadi
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type !== 'save-all' || !Array.isArray(d.urls)) return;
  const port = e.ports && e.ports[0];
  e.waitUntil((async () => {
    const pc = await caches.open(PAGES), fc = await caches.open(FILES), ic = await caches.open(IMAGES);
    let done = 0, failed = 0;
    for (const u of d.urls) {
      try {
        const p = new URL(u, location.origin).pathname, isFile = /\.(css|js|json)$/.test(p), isImg = /\.(webp|jpe?g|png|svg)$/.test(p);
        const r = await fetch(u, { cache: 'no-cache' });
        if (!r.ok) throw Error(r.status);
        await (isImg ? ic : isFile ? fc : pc).put(u, r);
      } catch (err) { failed++; }
      done++;
      if (port && (done % 5 === 0 || done === d.urls.length)) port.postMessage({ done, total: d.urls.length, failed });
    }
  })());
});
