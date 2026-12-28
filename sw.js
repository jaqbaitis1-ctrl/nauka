/* Praca bez internetu. Strona-wejście i zaszyfrowana aplikacja: najpierw sieć, bez sieci kopia z pamięci.
   Czcionki i ikony: z pamięci. Połączeń z GitHubem (zapis postępów) ten plik nie dotyka. */
const V = '5898dbc35b5d';
const CACHE = 'nauka-' + V;
const PRE = ['./', 'index.html', 'app.enc', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'fonts/bricolage-grotesque-26093467.woff2', 'fonts/bricolage-grotesque-792fc84a.woff2', 'fonts/ibm-plex-mono-5ca4c3a5.woff2', 'fonts/ibm-plex-mono-01a7bb02.woff2', 'fonts/ibm-plex-mono-8aaa1aea.woff2', 'fonts/ibm-plex-mono-1772d8b1.woff2', 'fonts/source-sans-3-d600567f.woff2', 'fonts/source-sans-3-40b18df6.woff2', 'fonts/source-sans-3-b185df04.woff2', 'fonts/source-sans-3-e6c9ca63.woff2'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('nauka-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('/sw.js')) return;
  const fresh = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/app.enc');
  if (fresh) {
    e.respondWith(fetch(req, { cache: 'no-store' }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(url.pathname.endsWith('/app.enc') ? 'app.enc' : 'index.html', copy)); }
      return res;
    }).catch(() => caches.match(url.pathname.endsWith('/app.enc') ? 'app.enc' : 'index.html', { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  })));
});
