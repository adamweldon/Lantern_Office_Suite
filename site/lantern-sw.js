// Lantern offline worker (site build). Keeps Lantern and the AI engine files
// on the device after the first visit so the app opens with no connection.
// Models are NOT cached here: the engine keeps them in the browser's private
// file store. Requests to a model server's API (/v1/...) and to Lantern's starter (/lantern-setup/) are never cached.
// With ?coi=1 it also adds cross-origin isolation headers, which lets the
// engine use several CPU threads on hosts that cannot send them (GitHub Pages).
var VERSION = "1.24.63-1e29bec1";
var CACHE = "lantern-" + VERSION;
var COI = new URL(self.location.href).searchParams.get("coi") === "1";
var CORE = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png",
  "icons/apple-touch-icon.png", "ai/wllama/index.js"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("lantern-") === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function isolate(res) {
  if (!COI || !res || res.status === 0 || res.type === "opaque") return res;
  var h = new Headers(res.headers);
  h.set("Cross-Origin-Embedder-Policy", "require-corp");
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  h.set("Cross-Origin-Resource-Policy", "same-origin");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
// (join code) a join code must never be written into the cache. A fragment (#join=...) is never sent to a server,
// so it is no part of a key; and a request that carries a key (Authorization, X-Api-Key) is stored, if at all,
// under its plain address with no headers. Fetched with a key, only the page's own shell files (CORE) are kept.
function plain(u) { var i = u.indexOf("#"); return i < 0 ? u : u.slice(0, i); }
function keyed(req) { var h = req.headers; return !!h && (h.has("Authorization") || h.has("X-Api-Key")); }
function shell(u) {
  for (var i = 0; i < CORE.length; i++) if (plain(new URL(CORE[i], self.location.href).href) === u) return true;
  return false;
}
function keyOf(req) { var u = plain(req.url); return u !== req.url || keyed(req) ? u : req; }
function keep(req, res) {
  if (keyed(req) && !shell(plain(req.url))) return res;
  // (1.24.22) not what its server says must not be kept: Lantern's starter's status (Cache-Control: no-store)
  if (res && res.ok && res.type === "basic" && !/no-store/i.test(res.headers.get("Cache-Control") || "")) {
    var copy = res.clone(), k = keyOf(req);
    caches.open(CACHE).then(function (c) { c.put(k, copy); });
  }
  return res;
}
// Pages: network first (so updates arrive), falling back to the saved copy
// after 4 seconds or when offline. Everything else: saved copy first.
function page(req) {
  return new Promise(function (resolve) {
    var done = false;
    function fallback() {
      if (done) return;
      caches.match(keyOf(req)).then(function (hit) { return hit || caches.match("index.html"); }).then(function (hit) {
        if (!done && hit) { done = true; resolve(hit); }
      });
    }
    var t = setTimeout(fallback, 4000);
    fetch(req).then(function (res) {
      clearTimeout(t);
      if (!done) { done = true; resolve(keep(req, res)); }
    }).catch(function () { clearTimeout(t); fallback(); });
  });
}
self.addEventListener("fetch", function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (/\/v1\//.test(url.pathname) || /\/(health|props|slots|metrics)$/.test(url.pathname)) return;
  // (1.24.22, Adam's laptop: the starter's first status, "downloading", was kept and given back for good, so Lantern
  // never heard that its AI had come, and asked a model file instead) -- Lantern's starter is always asked itself
  if (/\/lantern-setup\//.test(url.pathname)) return;
  var p = req.mode === "navigate" ? page(req) :
    caches.match(keyOf(req)).then(function (hit) { return hit || fetch(req).then(function (res) { return keep(req, res); }); });
  e.respondWith(p.then(isolate));
});
