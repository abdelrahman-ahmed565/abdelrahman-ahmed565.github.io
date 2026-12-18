/**
 * ── The service worker ─────────────────────────────────────────────────
 *
 * This is the file that decides whether the app exists when there is no
 * network — and, less obviously, whether it *resumes*.
 *
 * Installed to an iPhone home screen, the app is a web page, and iOS
 * discards web pages whenever it wants the memory. Switching to
 * another app for a while is usually enough. When it is discarded, the
 * next tap on the icon is not a resume at all: it is a cold start, and
 * a cold start has to fetch everything again. The bundle is seven
 * megabytes. On a weak signal that measured 39 seconds with nothing on
 * screen, and offline it simply never loaded. Quitting and reopening
 * sometimes felt better only because it sometimes caught the HTTP
 * cache.
 *
 * So: every file the app is built from is written into a cache when the
 * worker installs, and afterwards served from that cache without
 * asking the network. A cold start then costs a disk read. The network
 * is consulted only to find out whether a *new* build exists, and only
 * for the one small file that would say so.
 *
 * __PRECACHE__ is replaced at build time with the real file list,
 * because the bundle's name contains a content hash that nobody can
 * know in advance. __VERSION__ likewise: it changes whenever the files
 * do, which is what makes the old cache collectable.
 */

const VERSION = '__VERSION__';
const CACHE = `noor-${VERSION}`;
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // One at a time rather than cache.addAll, which rejects the whole
      // install if any single file 404s. A missing icon should not be
      // the reason the app has no offline mode.
      await Promise.all(
        PRECACHE.map(async (url) => {
          try {
            const res = await fetch(url, { cache: 'reload' });
            // A redirected response is never stored: see the note in
            // the navigate handler for what that costs.
            if (res.ok && !res.redirected) await cache.put(url, res);
          } catch (e) {
            /* carry on; the fetch handler will fill this in later */
          }
        }),
      );
      // Take over immediately. The alternative is a user sitting on an
      // old build with no idea why, through however many launches it
      // takes for every tab to close.
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE && k.startsWith('noor-')).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

/** Static build output: the name carries a hash, so it can never go stale. */
function isImmutable(url) {
  return (
    url.pathname.startsWith('/_expo/') ||
    url.pathname.startsWith('/assets/') ||
    /\.(?:ttf|otf|woff2?|png|jpg|jpeg|svg|ico|webp)$/.test(url.pathname)
  );
}

/** Real pages that must never be answered with the app shell. */
const STANDALONE_PAGES = ['/privacy.html', '/support.html'];

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Another origin: recitation audio, tafsir, the mosque map. Those are
  // the genuinely online parts of the app, and they are left alone —
  // caching someone else's megabytes without being asked is not this
  // worker's business.
  if (url.origin !== self.location.origin) return;

  // Other sites hosted on this same GitHub Pages address (the owner's
  // portfolio lives at /portfolio/) are not part of the app. Without this
  // line they would be answered with the app shell for anyone who has
  // ever opened Mithqal on the web.
  if (url.pathname === '/portfolio' || url.pathname.startsWith('/portfolio/')) return;

  // The privacy policy and the support page are documents in their own
  // right, not routes of the app. Left to the handler below, anyone who
  // had ever opened the app would be served the app shell at
  // /privacy.html — the URL both stores are given for the policy would
  // open the Today screen. They go to the network like any other page.
  if (req.mode === 'navigate' && STANDALONE_PAGES.includes(url.pathname)) {
    // Network first, so an updated policy is never served stale; the
    // precached copy only if there is no connection at all.
    event.respondWith(
      fetch(req).catch(async () => (await caches.match(url.pathname)) || Response.error()),
    );
    return;
  }

  // A navigation. Serve the app shell from the cache so that opening
  // the icon never waits on a network, then refresh it in the
  // background so the next launch has the newest build.
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const cached = await cache.match('/index.html');

        // Rebuilt rather than returned as-is, and this is not
        // defensive tidiness — it is the difference between the app
        // opening and a blank ERR_FAILED. A navigation may not be
        // answered with a response that followed a redirect, and the
        // host redirects "/" to "/index.html", so the shell that was
        // cached under "/" arrived flagged as redirected and poisoned
        // every launch after the worker took over. Copying the body
        // into a fresh Response drops the flag.
        const shell = cached
          ? new Response(await cached.clone().arrayBuffer(), {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            })
          : null;

        // The newest shell is fetched in the background so a deploy is
        // picked up on the next launch, but nothing waits for it.
        const refresh = fetch('/index.html', { cache: 'reload' })
          .then((res) => {
            if (res.ok && !res.redirected) cache.put('/index.html', res.clone());
          })
          .catch(() => {});
        if (shell) {
          event.waitUntil(refresh);
          return shell;
        }

        try {
          const res = await fetch(req);
          if (res.ok && !res.redirected) cache.put('/index.html', res.clone());
          return res;
        } catch (e) {
          return new Response(
            '<!doctype html><meta charset="utf-8"><title>Mithqal</title>' +
              '<body style="background:#0E0D0B"></body>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
          );
        }
      })(),
    );
    return;
  }

  if (isImmutable(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res.ok) cache.put(req, res.clone());
          return res;
        } catch (e) {
          return new Response('', { status: 504 });
        }
      })(),
    );
    return;
  }

  // Everything else on this origin: try the network, fall back to
  // whatever was cached.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch (e) {
        const cached = await cache.match(req);
        return cached || new Response('', { status: 504 });
      }
    })(),
  );
});
