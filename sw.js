/* The Exclusives 017 - lets the site install like an app.
   Pages are always fetched fresh when online, so updates show straight away.
   The saved copy is only used when the phone has no signal. */
const CACHE = "ex017-v2";
const SHELL = ["./", "index.html", "bakery.html", "policies.html", "admin.html", "admin.webmanifest", "style.css", "bakery.css", "common.js", "app.js", "bakery.js", "images/logo.png", "images/logo-white.png", "images/bakery-logo.png", "images/bakery-logo-white.png", "icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (/\.apk$/i.test(new URL(r.url).pathname)) return; /* downloads go straight to the phone */
  e.respondWith(
    fetch(r).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r).then((m) => m || caches.match("index.html")))
  );
});
