/**
 * Service worker for the GitHub Pages build. `scripts/build.ts` replaces
 * `__SW_CONFIG__` and writes the result to `dist/sw.js`.
 *
 * - Precaches the entire export on install, so the app works offline after
 *   the first visit.
 * - Serves precached files cache-first; every navigation gets the cached
 *   `index.html` (it's an SPA), so deep links work offline too.
 * - A new deploy changes `cacheName`, so the browser installs the new worker.
 *   It then waits until the page sends `SKIP_WAITING` (the "Reload to update"
 *   prompt in apps/native/src/lib/pwa.ts).
 */
const CONFIG = __SW_CONFIG__;
const INDEX = `${CONFIG.base}/index.html`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CONFIG.cacheName)
      // `reload` skips the HTTP cache so we never precache a stale file.
      .then((cache) =>
        cache.addAll(CONFIG.precache.map((url) => new Request(url, { cache: 'reload' }))),
      ),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          // Only touch this app's caches: the origin may be shared with other Pages sites.
          keys
            .filter((key) => key.startsWith(CONFIG.cachePrefix) && key !== CONFIG.cacheName)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(`${CONFIG.base}/`)) return;

  const lastSegment = url.pathname.slice(url.pathname.lastIndexOf('/') + 1);
  const isAppRoute = request.mode === 'navigate' && !lastSegment.includes('.');

  const cached = isAppRoute
    ? caches.match(INDEX, { cacheName: CONFIG.cacheName })
    : caches.match(request, { cacheName: CONFIG.cacheName, ignoreSearch: true });

  event.respondWith(cached.then((response) => response ?? fetch(request)));
});
