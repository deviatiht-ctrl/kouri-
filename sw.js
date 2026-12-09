/**
 * ======================================================================
 * KOURI — Service Worker (sw.js)
 * Zero-Stale Cache Strategy:
 * 1. HTML Navigation: Network-First with Offline Fallback (NO Ctrl+Shift+R needed!)
 * 2. Static CSS/JS: Stale-While-Revalidate with Auto-Update
 * 3. Map Tiles: Cache-First with Corridor Prefetch & Size Cap
 * 4. API Calls: Network-First with Offline Outbox Fallback
 * ======================================================================
 */

const CACHE_VERSION = 'kouri-v4.8';
const CACHE_NAME_SHELL = 'kouri-shell-' + CACHE_VERSION;
const CACHE_NAME_TILES = 'kouri-map-tiles-v1';
const MAX_TILE_CACHE_ITEMS = 800;

// Force immediate activation of any new service worker version
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          // Delete all old shell caches immediately so users never see stale cache
          if (key.startsWith('kouri-shell-') && key !== CACHE_NAME_SHELL) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Ignore non-GET requests and never intercept /api/ endpoints
  if (req.method !== 'GET' || url.pathname.startsWith('/api/')) return;

  // 1. Map Tiles (OpenFreeMap, Esri, OSM, Terrarium) -> Cache-First
  if (
    url.hostname.includes('openfreemap.org') ||
    url.hostname.includes('arcgisonline.com') ||
    url.hostname.includes('openstreetmap.org') ||
    url.hostname.includes('elevation-tiles-prod')
  ) {
    event.respondWith(
      caches.open(CACHE_NAME_TILES).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;

        try {
          const networkRes = await fetch(req);
          if (networkRes.status === 200) {
            cache.put(req, networkRes.clone());
            limitCacheSize(CACHE_NAME_TILES, MAX_TILE_CACHE_ITEMS);
          }
          return networkRes;
        } catch (e) {
          return cached || new Response('', { status: 408 });
        }
      })
    );
    return;
  }

  // 2. HTML Navigation Requests -> STRICT Network-First (no-cache) with Offline Fallback
  if (req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((networkRes) => {
          if (networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME_SHELL).then((cache) => cache.put(req, copy));
          }
          return networkRes;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          if (cached) return cached;
          return caches.match('/pages/rider/home.html') || caches.match('/index.html');
        })
    );
    return;
  }

  // 3. API / External Endpoints -> Direct Network
  if (
    url.pathname.includes('/rest/v1/') ||
    url.pathname.includes('/auth/v1/') ||
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('onrender.com')
  ) {
    event.respondWith(fetch(req));
    return;
  }

  // 4. Same-origin CSS, JS, Images -> Network-First (no-cache) so Ctrl+Shift+R is NEVER needed
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((networkRes) => {
          if (networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME_SHELL).then((cache) => cache.put(req, copy));
          }
          return networkRes;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // 5. External CDN fonts/icons -> Cache-First with network fallback
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});

// Cache size limiter helper
async function limitCacheSize(cacheName, maxItems) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxItems) {
      await cache.delete(keys[0]);
      limitCacheSize(cacheName, maxItems);
    }
  } catch (e) {}
}

// Prefetch Message Listener for route corridors
self.addEventListener('message', async (event) => {
  if (event.data && event.data.type === 'PREFETCH_ROUTE_TILES') {
    const coords = event.data.coords || [];
    const tileCache = await caches.open(CACHE_NAME_TILES);
    const zooms = [13, 15];

    for (let i = 0; i < coords.length; i += Math.max(1, Math.floor(coords.length / 10))) {
      const [lng, lat] = coords[i];
      for (const z of zooms) {
        const x = Math.floor((lng + 180) / 360 * Math.pow(2, z));
        const y = Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, z));
        const tileUrl = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
        try {
          const res = await fetch(tileUrl, { mode: 'no-cors' });
          if (res) tileCache.put(tileUrl, res);
        } catch (e) {}
      }
    }
  }
});
