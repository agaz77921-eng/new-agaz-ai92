// FittGenZ Service Worker v1.4 - the app opens without internet
const CACHE_NAME = 'fittgenz-v1.4';
const KEEP = 'fgzw-'; // workout demos and app files the user saved for offline use

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE_NAME && !n.startsWith(KEEP)).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

async function saved(key) {
  const own = await (await caches.open(CACHE_NAME)).match(key);
  return own || caches.match(key);
}

// Only the real app page is kept, never a sign-in, loading or error page
async function isApp(res) {
  return (await res.clone().text()).includes('id="root"');
}

// Always the network first, so nobody is stuck on an old version. The saved copy is only used with no internet.
async function networkFirst(request, key) {
  try {
    const res = await fetch(request);
    if (res && res.ok && res.type === 'basic' && !res.redirected) {
      const copy = res.clone();
      caches.open(CACHE_NAME).then(async (c) => {
        if (key === '/' && !(await isApp(copy))) return;
        await c.put(key, copy);
        const all = await c.keys();
        if (all.length > 250) await Promise.all(all.slice(0, 60).map((k) => c.delete(k)));
      }).catch(() => {});
    }
    return res;
  } catch (err) {
    const hit = await saved(key);
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api') || url.pathname.startsWith('/__') || req.headers.has('range')) return;
  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req, '/'));
    return;
  }
  event.respondWith(networkFirst(req, req));
});
