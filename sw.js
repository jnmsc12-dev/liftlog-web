// Keeps LiftLog working offline. tool/build_ios_web.sh fills in the version
// and the file list.
const CACHE = 'liftlog-12c2a7e3a74d';
// Exercise animations, kept once seen.
const MEDIA = 'liftlog-media';
const FILES = ["./", "assets/AssetManifest.bin", "assets/AssetManifest.bin.json", "assets/FontManifest.json", "assets/assets/images/liftlog_logo.jpg", "assets/fonts/MaterialIcons-Regular.otf", "assets/fonts/fallback/Roboto-Regular.ttf", "assets/packages/wakelock_plus/assets/no_sleep.js", "assets/shaders/ink_sparkle.frag", "assets/shaders/stretch_effect.frag", "canvaskit/canvaskit.js", "canvaskit/canvaskit.wasm", "favicon.png", "flutter.js", "flutter_bootstrap.js", "fonts/Nunito-LICENSE.txt", "fonts/Nunito_400Regular.ttf", "fonts/Nunito_600SemiBold.ttf", "fonts/Nunito_700Bold.ttf", "fonts/Nunito_800ExtraBold.ttf", "icons/Icon-192.png", "icons/Icon-512.png", "icons/Icon-maskable-192.png", "icons/Icon-maskable-512.png", "icons/apple-touch-icon.png", "index.html", "main.dart.js", "manifest.json", "sqlite3.wasm", "version.json"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('liftlog-') && k !== CACHE && k !== MEDIA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()));
});

async function cached(name, request) {
  const cache = await caches.open(name);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    event.respondWith(cached(CACHE, request));
  } else if (url.hostname === 'cdn.jsdelivr.net') {
    event.respondWith(cached(MEDIA, request));
  }
});
