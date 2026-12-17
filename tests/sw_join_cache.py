#!/usr/bin/env python3
"""sw_join_cache.py -- the offline worker never writes a join code into Cache Storage.

Usage: python3 tests/sw_join_cache.py [repo] [worker.js]
  (with no argument: the repository this file is in; a worker file given second is served in place of
  site/lantern-sw.js, e.g. 1.24.59's from git, which must fail)

Serves <repo>/site from a stand-in that, once keyed, asks a key (Authorization: Bearer
or X-Api-Key) for everything but /, /index.html and /health. Phase 1: no key; the worker
(site/lantern-sw.js, or the file given) installs and takes control. Phase 2: keyed; the
page is opened as /?kit=1#join=ABCD2345 (so JOIN_CODE adds the key to its fetches) and
the page also fetches with the key itself. Every Cache Storage key URL and stored request
header is listed: none may hold the code or "join=". Phase 3: the stand-in is stopped and
the page must still load from the cache at /, /index.html, /?kit=1 and /?kit=1#join=...
Ends with "ALL SW JOIN CACHE CHECKS PASS" only when every check passes.
"""
import mimetypes, os, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

for v in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "all_proxy", "ALL_PROXY"):
    os.environ.pop(v, None)
from playwright.sync_api import sync_playwright

REPO = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(REPO, "site")
SWFILE = sys.argv[2] if len(sys.argv) > 2 else os.path.join(SITE, "lantern-sw.js")
CODE = "ABCD2345"
PUBLIC = ("/", "/index.html", "/health")
STATE = {"key": None}
FAILS = []


def check(ok, what):
    print(("ok    " if ok else "FAIL  ") + what)
    if not ok: FAILS.append(what)


class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def send(self, code, body, ctype):
        self.send_response(code); self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body))); self.end_headers()
        if self.command != "HEAD": self.wfile.write(body)

    def do_GET(self):
        p = urlsplit(self.path).path
        k = STATE["key"]
        if k and p not in PUBLIC:
            a = self.headers.get("Authorization") or self.headers.get("X-Api-Key") or ""
            if a.startswith("Bearer "): a = a[7:]
            if a != k: return self.send(401, b'{"error":"key"}', "application/json")
        if p == "/health": return self.send(200, b'{"status":"ok"}', "application/json")
        if p == "/lantern-sw.js": return self.send(200, open(SWFILE, "rb").read(), "text/javascript")
        f = os.path.normpath(os.path.join(SITE, p.lstrip("/") or "index.html"))
        if os.path.isdir(f): f = os.path.join(f, "index.html")
        if not f.startswith(SITE) or not os.path.isfile(f): return self.send(404, b"{}", "application/json")
        self.send(200, open(f, "rb").read(), mimetypes.guess_type(f)[0] or "application/octet-stream")
    do_HEAD = do_GET


LIST = """async () => { var out = []; for (const n of await caches.keys()) { const c = await caches.open(n);
  for (const r of await c.keys()) { var hs = []; r.headers.forEach(function (v, k) { hs.push(k + '=' + v); });
  out.push(r.url + (hs.length ? ' [headers ' + hs.join(', ') + ']' : '')); } } return out; }"""


def main():
    srv = ThreadingHTTPServer(("127.0.0.1", 0), H)
    th = threading.Thread(target=srv.serve_forever, daemon=True); th.start()
    base = "http://127.0.0.1:%d" % srv.server_address[1]
    print("worker: %s" % SWFILE)
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        ctx = br.new_context(service_workers="allow")
        # phase 1: no key; the worker installs and takes control
        pg = ctx.new_page(); pg.goto(base + "/", wait_until="load")
        pg.wait_for_function("navigator.serviceWorker.getRegistration().then(function (r) { return !!(r && r.active); })", timeout=30000)
        time.sleep(1.0); pg.reload(wait_until="load")
        pg.wait_for_function("navigator.serviceWorker.controller !== null", timeout=30000)
        check(True, "phase 1: worker installed and in control")
        before = pg.evaluate(LIST); pg.close()
        urls = [u.split(" [")[0] for u in before]
        check(base + "/" in urls and base + "/index.html" in urls, "phase 1: the shell is cached (%d keys)" % len(before))
        # phase 2: keyed; the page opened with the join code
        STATE["key"] = CODE
        pg = ctx.new_page(); pg.goto(base + "/?kit=1&share=" + base + "/#join=" + CODE, wait_until="load")
        check(bool(pg.evaluate("() => !!navigator.serviceWorker.controller")), "phase 2: worker in control of the joined page")
        time.sleep(1.5)
        r = pg.evaluate("""async (c) => {
          var a = await fetch('places.txt', {headers: {Authorization: 'Bearer ' + c}});
          var b = await fetch('manifest.webmanifest?x=1', {headers: {'X-Api-Key': c}});
          var d = await fetch('index.html#join=' + c, {headers: {Authorization: 'Bearer ' + c}});
          var e = await fetch('ai/wllama/index.js', {headers: {Authorization: 'Bearer ' + c}});
          var f = await fetch('places.txt');
          return [a.status, b.status, d.status, e.status, f.status]; }""", CODE)
        print("      keyed fetches: places %s, manifest %s, index %s, engine %s; unkeyed places (after) %s" % tuple(r))
        check(r[:4] == [200, 200, 200, 200], "phase 2: keyed fetches through the worker succeed")
        time.sleep(1.0)
        keys = pg.evaluate(LIST); pg.close()
        bad = [k for k in keys if CODE in k or "join=" in k or "authorization" in k.lower() or "x-api-key" in k.lower()]
        print("      %d cache keys, %d hold the code, join= or a key header" % (len(keys), len(bad)))
        for k in bad[:6]: print("        " + k)
        check(not bad, "phase 2: no cache key or stored header holds %s, join= or a key header" % CODE)
        # phase 3: offline
        srv.shutdown(); srv.server_close(); time.sleep(0.5)
        for path in ("/", "/index.html", "/?kit=1", "/?kit=1&share=x#join=" + CODE):
            pg = ctx.new_page(); ok = False
            try:
                pg.goto(base + path, wait_until="load", timeout=20000)
                ok = bool(pg.evaluate("() => !!(window.Lantern && window.Lantern.version && document.querySelector('main'))"))
            except Exception as e:
                print("      %s: %s" % (path, str(e).splitlines()[0]))
            check(ok, "phase 3 offline: %s loads Lantern from the cache" % path)
            pg.close()
        pg = ctx.new_page()
        try:
            pg.goto(base + "/index.html", wait_until="load", timeout=20000)
            keys = pg.evaluate(LIST)
            bad = [k for k in keys if CODE in k or "join=" in k]
            check(not bad, "phase 3: still no key holds the code after the offline visits")
        except Exception as e:
            check(False, "phase 3: list keys offline (%s)" % str(e).splitlines()[0])
        br.close()
    if FAILS:
        print("%d SW JOIN CACHE CHECK(S) FAILED" % len(FAILS)); sys.exit(1)
    print("ALL SW JOIN CACHE CHECKS PASS")


if __name__ == "__main__":
    main()
