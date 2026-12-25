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
 * ["/_expo/static/js/web/AppEntry-f24cd31e262ff028f118ed7e8a14ab2b.js","/_expo/static/js/web/index-9cd857a6b31e055f476b3c39738856a2.js","/app-version.json","/apple-touch-icon.png","/assets/assets/sounds/adhan.665fe0e081612f3570c6ce86baa9c058.wav","/assets/assets/sounds/adhan_fajr.95e83fa97a2f9bf67c0ff6414f634ecf.wav","/assets/assets/sounds/dhikr0.6bcdf28e31f5a89f2fa3178b9020dc4c.wav","/assets/assets/sounds/dhikr1.7df6ac16750c8e34d472628b78070a3d.wav","/assets/assets/sounds/dhikr2.4815824d632977a15904b28748e1c435.wav","/assets/assets/sounds/dhikr3.d0854384c3e2eb84f51a228790f62265.wav","/assets/assets/sounds/dhikr4.34b0dffaef18c833c3622c9330d01812.wav","/assets/assets/sounds/dhikr5.6c5fa26979a8e94c2cfab55a39bdf380.wav","/assets/assets/sounds/dhikr6.ac4bcd5eb6b8eaf3f0efb0b8226c99c1.wav","/assets/assets/sounds/dhikr7.7fd1ec8b880ece5b77e1fdb463bdd44b.wav","/assets/vendor/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/assets/vendor/@expo-google-fonts/amiri/400Regular/Amiri_400Regular.5801fed976868a25cb76c6969c7d46bd.ttf","/assets/vendor/@expo-google-fonts/amiri/700Bold/Amiri_700Bold.4e6fcae427f9ae65c36f6a77f7f370e5.ttf","/assets/vendor/@expo-google-fonts/dm-mono/500Medium/DMMono_500Medium.9471d48e180ae37ead56e619929a5a37.ttf","/assets/vendor/@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.d9a925d7458ed2da54fad7e6b880b2cc.ttf","/assets/vendor/@expo-google-fonts/fraunces/700Bold/Fraunces_700Bold.091c5abf500e6edff91a07a51efee2ba.ttf","/assets/vendor/@expo-google-fonts/ibm-plex-sans-arabic/400Regular/IBMPlexSansArabic_400Regular.ba73b8c18f3ecabea995bfe7535607e1.ttf","/assets/vendor/@expo-google-fonts/ibm-plex-sans-arabic/500Medium/IBMPlexSansArabic_500Medium.daa38886b4ccd0f6e51cf6d2f5c6fb92.ttf","/assets/vendor/@expo-google-fonts/ibm-plex-sans-arabic/600SemiBold/IBMPlexSansArabic_600SemiBold.719a0ad23789571b3e5f40f95e50c791.ttf","/assets/vendor/@expo-google-fonts/ibm-plex-sans-arabic/700Bold/IBMPlexSansArabic_700Bold.db14cbdd87f0e4ad48c703f5313038f3.ttf","/assets/vendor/@expo-google-fonts/inter/400Regular/Inter_400Regular.51b6ad87261f18b6433ec52871ddfabc.ttf","/assets/vendor/@expo-google-fonts/inter/500Medium/Inter_500Medium.137ab18bace28dd0bd83eb3b8ed2bc54.ttf","/assets/vendor/@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.a5f35888d2da465de352e0dcfaf33324.ttf","/assets/vendor/@expo-google-fonts/inter/700Bold/Inter_700Bold.6e237de4f1f413afa2fcc45c77ac343a.ttf","/assets/vendor/@react-navigation/elements/lib/module/assets/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png","/assets/vendor/@react-navigation/elements/lib/module/assets/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png","/assets/vendor/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png","/assets/vendor/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@2x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@3x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@4x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png","/assets/vendor/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7@2x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7@3x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7@4x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png","/favicon.ico","/icon-192.png","/icon-512-maskable.png","/icon-512.png","/index.html","/manifest.json","/privacy.html","/support.html"] is replaced at build time with the real file list,
 * because the bundle's name contains a content hash that nobody can
 * know in advance. 68659422b782 likewise: it changes whenever the files
 * do, which is what makes the old cache collectable.
 */

const VERSION = '68659422b782';
const CACHE = `noor-${VERSION}`;
const PRECACHE = ["/_expo/static/js/web/AppEntry-f24cd31e262ff028f118ed7e8a14ab2b.js","/_expo/static/js/web/index-9cd857a6b31e055f476b3c39738856a2.js","/app-version.json","/apple-touch-icon.png","/assets/assets/sounds/adhan.665fe0e081612f3570c6ce86baa9c058.wav","/assets/assets/sounds/adhan_fajr.95e83fa97a2f9bf67c0ff6414f634ecf.wav","/assets/assets/sounds/dhikr0.6bcdf28e31f5a89f2fa3178b9020dc4c.wav","/assets/assets/sounds/dhikr1.7df6ac16750c8e34d472628b78070a3d.wav","/assets/assets/sounds/dhikr2.4815824d632977a15904b28748e1c435.wav","/assets/assets/sounds/dhikr3.d0854384c3e2eb84f51a228790f62265.wav","/assets/assets/sounds/dhikr4.34b0dffaef18c833c3622c9330d01812.wav","/assets/assets/sounds/dhikr5.6c5fa26979a8e94c2cfab55a39bdf380.wav","/assets/assets/sounds/dhikr6.ac4bcd5eb6b8eaf3f0efb0b8226c99c1.wav","/assets/assets/sounds/dhikr7.7fd1ec8b880ece5b77e1fdb463bdd44b.wav","/assets/vendor/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/assets/vendor/@expo-google-fonts/amiri/400Regular/Amiri_400Regular.5801fed976868a25cb76c6969c7d46bd.ttf","/assets/vendor/@expo-google-fonts/amiri/700Bold/Amiri_700Bold.4e6fcae427f9ae65c36f6a77f7f370e5.ttf","/assets/vendor/@expo-google-fonts/dm-mono/500Medium/DMMono_500Medium.9471d48e180ae37ead56e619929a5a37.ttf","/assets/vendor/@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.d9a925d7458ed2da54fad7e6b880b2cc.ttf","/assets/vendor/@expo-google-fonts/fraunces/700Bold/Fraunces_700Bold.091c5abf500e6edff91a07a51efee2ba.ttf","/assets/vendor/@expo-google-fonts/ibm-plex-sans-arabic/400Regular/IBMPlexSansArabic_400Regular.ba73b8c18f3ecabea995bfe7535607e1.ttf","/assets/vendor/@expo-google-fonts/ibm-plex-sans-arabic/500Medium/IBMPlexSansArabic_500Medium.daa38886b4ccd0f6e51cf6d2f5c6fb92.ttf","/assets/vendor/@expo-google-fonts/ibm-plex-sans-arabic/600SemiBold/IBMPlexSansArabic_600SemiBold.719a0ad23789571b3e5f40f95e50c791.ttf","/assets/vendor/@expo-google-fonts/ibm-plex-sans-arabic/700Bold/IBMPlexSansArabic_700Bold.db14cbdd87f0e4ad48c703f5313038f3.ttf","/assets/vendor/@expo-google-fonts/inter/400Regular/Inter_400Regular.51b6ad87261f18b6433ec52871ddfabc.ttf","/assets/vendor/@expo-google-fonts/inter/500Medium/Inter_500Medium.137ab18bace28dd0bd83eb3b8ed2bc54.ttf","/assets/vendor/@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.a5f35888d2da465de352e0dcfaf33324.ttf","/assets/vendor/@expo-google-fonts/inter/700Bold/Inter_700Bold.6e237de4f1f413afa2fcc45c77ac343a.ttf","/assets/vendor/@react-navigation/elements/lib/module/assets/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png","/assets/vendor/@react-navigation/elements/lib/module/assets/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png","/assets/vendor/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png","/assets/vendor/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@2x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@3x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@4x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png","/assets/vendor/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7@2x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7@3x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7@4x.png","/assets/vendor/@react-navigation/elements/lib/module/assets/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png","/favicon.ico","/icon-192.png","/icon-512-maskable.png","/icon-512.png","/index.html","/manifest.json","/privacy.html","/support.html"];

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
