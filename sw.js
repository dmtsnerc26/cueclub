// CueClub's own cache only. Leave other apps on the same origin alone.
const ROOT = new URL('./', self.location.href);
const PREFIX = 'cueclub:' + ROOT.pathname + ':';
const VERSION = PREFIX + 'v13';
const SHELL = [
  'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'apple-touch-icon.png', 'icon-maskable-512.png',
  'assets/supabase.js', 'assets/591.supabase.js',
  ...[400,500,600,700].map(n => `assets/barlow-latin-${n}-normal.woff2`),
  ...[500,600,700].map(n => `assets/barlow-condensed-latin-${n}-normal.woff2`)
];
const resources = new Set(SHELL.map(p => new URL(p, ROOT).href));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(SHELL.map(path => new Request(new URL(path, ROOT), {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== VERSION) await caches.delete(key);
      if (key === 'cueclub-v12') {
        const old = await caches.open(key);
        if (await old.match(new URL('index.html', ROOT))) await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});
async function navigate(request) {
  const cache = await caches.open(VERSION);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(request, {signal:controller.signal, cache:'no-cache'});
    clearTimeout(timer);
    if (response.ok && response.headers.get('content-type')?.includes('text/html') &&
        !response.redirected && !new URL(request.url).search) {
      await cache.put('index.html', response.clone()).catch(() => {});
    }
    if (response.ok) return response;
    return (await cache.match('index.html')) || response;
  } catch (err) {
    const offline = await cache.match('index.html');
    if (offline) return offline;
    throw err;
  } finally { clearTimeout(timer); }
}
self.addEventListener('fetch', event => {
  const r = event.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== ROOT.origin) return;
  if (r.mode === 'navigate' && [ROOT.pathname, ROOT.pathname+'index.html'].includes(u.pathname)) {
    event.respondWith(navigate(r));
  } else if (resources.has(u.href)) {
    event.respondWith(caches.open(VERSION).then(async cache => (await cache.match(r)) || fetch(r)));
  }
});
