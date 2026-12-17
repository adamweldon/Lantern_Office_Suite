#!/usr/bin/env python3
"""join_page.py -- acceptance test for orders j1 (JOIN_CODE), j2 (JOIN_PROMPT) and j3 (SHARE_CARD) of the job of
2026-12-16: the join code of a shared computer (agent/orders/2026-12-16-join/spec.md). Written before any module code;
parts J, P and S fail on the untouched 1.24.59 page.

A stand-in answers as llama-server b11435 does when it was started with --api-key (read in tools/server/server-http.cpp
at tag b11435 and tried on the kit's own engine, 2026-12-16): "/", "/index.html", "/manifest.webmanifest", "/health"
and "/v1/health" answer without the key; every other path, the page's own files beside it included, answers 401 with
{"error":{"message":"Invalid API Key","type":"authentication_error","code":401}} unless the request carries
"Authorization: Bearer <key>" (or, with no Authorization, "X-Api-Key: <key>"). Started without a key it answers
everything, as the kit's server without share does. It records every request as it came (method, path and query,
headers in their order, body).

Chromium opens the page as http://127.0.0.1:<port>/ (the computer that shares) and as http://lantern-host.test:<port>/
(a phone's view of the same stand-in), each in a fresh browser context (no service worker, nothing kept between them
unless a part puts it there first).

  J. Lantern.join (JOIN_CODE): the code taken from #join= and removed from the address; kept in
     localStorage["lantern-join"] and nowhere Lantern's Backup reaches; sent as "Authorization: Bearer" on the page's
     own requests only, in every form fetch can be called with; never in a URL, a Referer, another origin's request, a
     link or text of the page; with no code kept every request byte for byte as the page of 1.24.59 sends it; the
     states none, held, needed, refused; normalize, format, use; a file: page and a page with no AI server never
     asked for a code; the app routes (#writer) unchanged.
  P. The bar #lantern-join (JOIN_PROMPT): shown when a code is needed or refused, in the spec's words for a device and
     for this computer; takes a typed code; Not now; never on an open server or a file: page; at 360 px it leaves
     Chat's typing box free.
  S. The AI tile's section "share" (SHARE_CARD) on a keyed server: the address with its code as a QR code and as text,
     confirmed by this computer's own server only (nothing asked of the address); a link with no code, or a wrong
     one, is not confirmed; a device that joined says so; an open server as 1.24.58.

Usage: python3 tests/join_page.py   (LANTERN_PAGE=<an html file> to serve another page than site/index.html;
       JOIN_BASE_PAGE=<an html file> for the page to compare with, else lantern-1.24.59's site/index.html from git)
"""
import json, os, re, socket, subprocess, sys, tempfile, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE_PATH = os.environ.get("LANTERN_PAGE") or os.path.join(ROOT, "site", "index.html")
PAGE = open(PAGE_PATH, "rb").read()


def _base_page():
    p = os.environ.get("JOIN_BASE_PAGE")
    if p: return open(p, "rb").read()
    for ref in ("lantern-1.24.59", "origin/lantern-1.24.59"):
        r = subprocess.run(["git", "-C", ROOT, "show", ref + ":site/index.html"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=60)
        if r.returncode == 0 and r.stdout: return r.stdout
    return None


BASE = _base_page()
CODE, SHOWN, WRONG, OTHER = "ABCD2345", "ABCD-2345", "ZZZZ2345", "QRST6789"
ALPHA = "ABCDEFGHJKMNPQRSTVWXYZ23456789"
PUBLIC = ("/", "/index.html", "/manifest.webmanifest", "/health", "/v1/health")
DENY = '{"error":{"message":"Invalid API Key","type":"authentication_error","code":401}}'
REPLY = "The stand-in says hello."
FAILS = []

# the spec's words (section 3 and 4); \u2019 is the closing quote Lantern writes
W_NEED_DEV = "This shared computer asks for its join code. Scan the code on its screen again, or type the code shown under it."
W_NEED_OWN = "Lantern\u2019s AI here asks for the join code. Type the code that Lantern\u2019s start window shows."
W_REF_DEV = "The join code this device kept is no longer right: the shared computer was started again and has a new one. Scan its code again, or type the new code."
W_REF_OWN = "The join code this page kept is no longer right. Type the code that Lantern\u2019s start window shows now."
W_WITHOUT = "Without it, everything in Lantern works here except the shared computer\u2019s AI."
W_BAD = "A join code has 8 letters and numbers, like ABCD-EFGH. Check it and try again."
W_REFUSED = "The shared computer did not take that code. Check it on its screen and try again."
W_DOWN = "The shared computer does not answer. It may be asleep or switched off. Try again in a moment."
W_OK = "Joined. This device can use the shared computer\u2019s AI now."
W_NOT = "Lantern could not confirm the sharing address from this page, so it is not shown. Use the address in Lantern\u2019s start window."
W_CHECK = "Check that it is the address Lantern\u2019s start window printed, with the same join code."
W_ONLY = "Only devices with the join code can use this computer\u2019s AI while Lantern\u2019s start window is open."
W_JOINED = "This device joined with a code."
W_EACH = "Each start with share makes a new join code; phones get it from the code on this computer\u2019s screen."


def check(name, ok, detail=""):
    print(("ok   " if ok else "FAIL ") + name + ("" if ok or detail == "" else " -- got: " + str(detail)[:600]))
    if not ok:
        FAILS.append(name)


# --- the stand-in ----------------------------------------------------------------------------------------------------
class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    def send(self, code, body, ctype="application/json"):
        b = body if isinstance(body, bytes) else body.encode("utf-8")
        self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        o = self.headers.get("Origin")
        if o: self.send_header("Access-Control-Allow-Origin", o); self.send_header("Access-Control-Allow-Credentials", "true")
        else: self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers(); self.wfile.write(b)

    def keyed_ok(self):
        k = self.server.cfg["key"]
        if not k: return True
        a = self.headers.get("Authorization") or ""
        if not a: a = self.headers.get("X-Api-Key") or ""
        if a.startswith("Bearer "): a = a[7:]
        return a == k

    def note(self, body=b""):
        self.server.seen.append({"method": self.command, "path": self.path, "headers": [(k.lower(), v) for k, v in self.headers.items()],
                                 "body": body.decode("utf-8", "replace")})

    def do_OPTIONS(self):
        self.note()
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", self.headers.get("Origin") or "*"); self.send_header("Access-Control-Allow-Credentials", "true")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS"); self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Content-Length", "0"); self.end_headers()

    def route(self, body=b""):
        c = self.server.cfg
        p = self.path.split("?")[0]
        if c.get("drop_keyed") and p == "/v1/models" and (self.headers.get("Authorization") or self.headers.get("X-Api-Key")):
            try: self.connection.shutdown(2)
            except Exception: pass
            self.close_connection = True
            return
        if p not in PUBLIC and not self.keyed_ok(): return self.send(401, DENY, "application/json; charset=utf-8")
        if self.command == "POST":
            if p != "/v1/chat/completions": return self.send(404, "{}")
            time.sleep(c.get("delay", 0.0))
            return self.send(200, json.dumps({"choices": [{"message": {"role": "assistant", "content": REPLY}, "finish_reason": "stop"}], "usage": {"prompt_tokens": 5, "completion_tokens": 6}}))
        if p in ("/", "/index.html"): return self.send(200, c["page"], "text/html; charset=utf-8")
        if p in ("/health", "/v1/health"): return self.send(200, '{"status":"ok"}')
        if p == "/manifest.webmanifest": return self.send(200, '{"name":"Lantern"}', "application/manifest+json")
        if p == "/places.txt":
            if c.get("places401"): return self.send(401, DENY)
            return self.send(200, "# stand-in places\n", "text/plain")
        if not c.get("models", True): return self.send(404, "{}")
        if p == "/v1/models": return self.send(200, json.dumps({"data": [{"id": c.get("model", "Qwen3.5-4B-Q4_K_M.gguf")}]}))
        if p == "/props": return self.send(200, json.dumps({"modalities": {"vision": False, "audio": False}}))
        if p == "/metrics":
            return self.send(200, "# HELP llamacpp:requests_processing Number of requests processing.\n# TYPE llamacpp:requests_processing gauge\nllamacpp:requests_processing 1\n"
                             "# HELP llamacpp:requests_deferred Number of requests deferred.\n# TYPE llamacpp:requests_deferred gauge\nllamacpp:requests_deferred 0\n", "text/plain; version=0.0.4")
        return self.send(404, "{}")

    def do_GET(self):
        self.note(); self.route()

    def do_HEAD(self):
        self.note(); self.route()

    def do_POST(self):
        n = int(self.headers.get("Content-Length") or 0); raw = self.rfile.read(n)
        self.note(raw); self.route(raw)


def standin(**cfg):
    s = ThreadingHTTPServer(("127.0.0.1", 0), H); s.daemon_threads = True
    s.cfg = {"key": None, "page": PAGE, "delay": 0.0}; s.cfg.update(cfg); s.seen = []
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


A = standin()                       # the shared computer (its cfg is changed part by part)
B = standin()                       # another computer: another origin
PA, PB = A.server_address[1], B.server_address[1]
OWN = "http://127.0.0.1:%d/" % PA
FAR = "http://lantern-host.test:%d/" % PA
OTHER_ORIGIN = "http://lantern-host.test:%d/" % PB     # the same name, another port: another origin
ADDR = "http://192.168.1.20:%d/" % PA                  # a private address handed over by the start script: never asked in part S
CADDR = "http://lantern-mac.local:%d/" % PA             # this computer under its .local name (open server, as share_page.py's C1)

# --- what is run in the page -----------------------------------------------------------------------------------------
JOIN = """() => { var j = window.Lantern && window.Lantern.join; if (!j || typeof j.state !== 'function') return null;
  var s = j.state(); return {state: s && s.state, fromLink: s && s.fromLink, code: typeof j.code === 'function' ? j.code() : null}; }"""
KEPT = """() => { try { var v = localStorage.getItem('lantern-join'); return v ? JSON.parse(v) : null; } catch (e) { return 'threw'; } }"""
CALL = """() => { window.__r = null; window.Lantern.ai.callServer([{role: 'user', content: 'hello there'}], {max_tokens: 64})
  .then(function (x) { window.__r = {ok: true}; }, function (e) { window.__r = {ok: false, message: String(e && e.message)}; }); }"""
# every form fetch is called with; t= names each one in the stand-in's record
FORMS = """async (other) => {
  var f = function (a, b) { return window.fetch(a, b).then(function (r) { return r.status; }, function (e) { return 'threw ' + e.message; }); };
  var out = {};
  out.rel = await f('places.txt?t=rel');
  out.dotrel = await f('./v1/models?t=dotrel');
  out.urlobj = await f(new URL('props?t=urlobj', location.href));
  out.request = await f(new Request('v1/models?t=request'));
  out.abs = await f(location.origin + '/props?t=abs');
  out.schemeless = await f('//' + location.host + '/v1/models?t=schemeless');
  out.headersobj = await f('v1/models?t=headersobj', {headers: new Headers({'X-Test': 'kept'})});
  out.plainhdr = await f('v1/models?t=plainhdr', {headers: {'X-Test': 'kept'}});
  out.arrayhdr = await f('v1/models?t=arrayhdr', {headers: [['X-Test', 'kept']]});
  out.post = await f(new Request('v1/chat/completions?t=post', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{"messages":[{"role":"user","content":"form"}]}'}));
  out.ownauth = await f('v1/models?t=ownauth', {headers: {'Authorization': 'Bearer QRST6789'}});
  out.ownx = await f('v1/models?t=ownx', {headers: {'X-Api-Key': 'QRST6789'}});
  out.other = await f(other + 'v1/models?t=other', {credentials: 'omit'});
  out.otherreq = await f(new Request(other + 'props?t=otherreq'));
  return out; }"""
CARD = """() => { var p = (window.Lantern.aiPanels || []).filter(function (x) { return x && x.id === 'share'; })[0]; if (!p) return null;
  var d = document.createElement('div'); d.id = 'share-test'; document.body.appendChild(d); p.render(d); return true; }"""
CARD_READ = """(want) => { var d = document.getElementById('share-test'), c = d.querySelector('canvas[data-share-qr]'), same = null, m;
  if (c && want && window.Lantern.qr) {
    m = window.Lantern.qr.matrix(want);
    if (m) { var n = m.length + 8, k = c.width / n, g = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, x, y, dark, i;
      same = (k === Math.floor(k)) && c.width === c.height;
      for (y = 0; same && y < n; y++) for (x = 0; same && x < n; x++) {
        i = ((y * k + Math.floor(k / 2)) * c.width + (x * k + Math.floor(k / 2))) * 4; dark = g[i] < 128;
        if (dark !== !!(x >= 4 && y >= 4 && x < n - 4 && y < n - 4 && m[y - 4][x - 4])) same = false; } } }
  var btn = [].filter.call(d.querySelectorAll('button'), function (b) { return /Type a new join code/.test(b.textContent); })[0];
  return {text: d.textContent.replace(/\\s+/g, ' '), canvas: !!c, same: same, label: c ? c.getAttribute('aria-label') : null, w: c ? c.width : 0, button: !!btn}; }"""
BAR = """() => { var b = document.getElementById('lantern-join'); if (!b) return {shown: false};
  var r = b.getBoundingClientRect(), cs = getComputedStyle(b), say = document.getElementById('lantern-join-say'), inp = document.getElementById('lantern-join-code');
  var shown = !!(b.getClientRects().length && cs.display !== 'none' && cs.visibility !== 'hidden' && r.height > 0);
  return {shown: shown, text: b.textContent.replace(/\\s+/g, ' ').trim(), say: say ? say.textContent.trim() : null, role: b.getAttribute('role'),
    input: inp ? {maxlength: inp.getAttribute('maxlength'), cap: inp.getAttribute('autocapitalize'), ac: inp.getAttribute('autocomplete'), placeholder: inp.getAttribute('placeholder')} : null,
    rect: [r.left, r.top, r.right, r.bottom]}; }"""
LEAKS = """(code) => { var out = [], i, k, v, a = document.querySelectorAll('[href],[src],[action]');
  if (location.href.indexOf(code) >= 0) out.push('location ' + location.href);
  if (String(document.title).indexOf(code) >= 0) out.push('title');
  var ex = document.getElementById('share-test'), html = document.documentElement.outerHTML;
  if (ex) html = html.split(ex.outerHTML).join('');
  if (html.indexOf(code) >= 0) out.push('page html: ...' + html.slice(Math.max(0, html.indexOf(code) - 80), html.indexOf(code) + 20));
  for (i = 0; i < a.length; i++) { v = a[i].getAttribute('href') || a[i].getAttribute('src') || a[i].getAttribute('action') || ''; if (v.indexOf(code) >= 0) out.push('link ' + v); }
  for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (k === 'lantern-join') continue; v = localStorage.getItem(k) || ''; if (k.indexOf(code) >= 0 || v.indexOf(code) >= 0) out.push('storage ' + k); }
  try { if (window.Lantern.store.keys().some(function (k2) { return JSON.stringify(window.Lantern.store.get(k2, null)).indexOf(code) >= 0; })) out.push('Lantern.store'); } catch (e) { out.push('store threw'); }
  try { if (JSON.stringify(window.Lantern.ai.lastSent || null).indexOf(code) >= 0) out.push('AI.lastSent'); } catch (e) {}
  return out; }"""


def main():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        br = pw.chromium.launch(args=["--host-resolver-rules=MAP lantern-host.test 127.0.0.1, MAP lantern-mac.local 127.0.0.1"])
        errs, consoles = [], []

        def open_page(url, kept=None, width=1100, wait_checked=True):
            ctx = br.new_context(viewport={"width": width, "height": 800}, service_workers="block", accept_downloads=True)
            if kept is not None:
                ctx.add_init_script("try { localStorage.setItem('lantern-join', %s); } catch (e) {}" % json.dumps(json.dumps({"code": kept, "at": 1})))
            pg = ctx.new_page()
            pg.set_default_timeout(8000)
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: consoles.append(m.text))
            sent = []
            pg.on("request", lambda r: sent.append({"url": r.url, "headers": r.headers}))
            pg.goto(url, wait_until="load", timeout=120000)
            if wait_checked and url.startswith("http"):
                pg.wait_for_function("window.Lantern && window.Lantern.ai && window.Lantern.ai.server && window.Lantern.ai.server.checked", timeout=120000)
            pg.sent = sent
            return pg

        def part(name, fn):
            try: fn()
            except Exception as e:
                check("part %s ran to its end" % name, False, str(e).split("\n")[0][:300])

        def shut(pg):
            try: pg.context.close()
            except Exception: pass

        def seen(srv, tag):
            return [r for r in srv.seen if ("t=" + tag) in r["path"].split("?", 1)[-1].split("&")]

        def hdr(rec, name):
            for k, v in rec["headers"]:
                if k == name: return v
            return None

        has_join = False

        # ================================================================ J
        def _part():
            # J0, J3: with no code, every request byte for byte as the page of 1.24.59 sends it
            def scenario(page_bytes, url):
                A.cfg.update(key=None, page=page_bytes, delay=0.2, models=True, places401=False, drop_keyed=False); A.seen = []; B.seen = []
                pg = open_page(url)
                pg.evaluate(CALL); pg.wait_for_function("window.__r !== null", timeout=30000)
                pg.evaluate(FORMS, OTHER_ORIGIN)
                pg.evaluate(CARD)
                time.sleep(1.0)
                j = pg.evaluate(JOIN)
                shut(pg)
                norm = lambda s: {(r["method"], r["path"], tuple(r["headers"]), r["body"]) for r in s}
                return norm(A.seen), norm(B.seen), j
            if BASE is None:
                check("J0. the page of 1.24.59 to compare with (lantern-1.24.59's site/index.html in git, or JOIN_BASE_PAGE)", False, "not found")
            else:
                for url in (FAR, OWN):
                    oa, ob, _ = scenario(BASE, url)
                    na, nb, j = scenario(PAGE, url)
                    check("J3. no code kept (%s): every request the page makes (method, path and query, every header in its order, body) is as the page of 1.24.59 makes it (%d kinds)" % ("a device" if url == FAR else "this computer", len(oa)),
                          oa == na and ob == nb, {"only new": sorted(list(na - oa))[:3], "only old": sorted(list(oa - na))[:3], "other origin new": sorted(list(nb - ob))[:2]})
                check("J5. ...and with no code and an open server the state is none", j is not None and j["state"] == "none" and j["code"] == "", j)
                has_join = j is not None

        part('J3', _part)
        def _part():
            # J1, J2, J4: the code taken from the address and sent on the page's own requests only
            A.cfg.update(key=CODE, page=PAGE, delay=0.2, models=True, places401=False, drop_keyed=False); A.seen = []; B.seen = []
            pg = open_page(FAR + "#join=" + CODE)
            j, kept = pg.evaluate(JOIN), pg.evaluate(KEPT)
            loc = pg.evaluate("location.href")
            check("J1. opened at <address>#join=<code>: the code is gone from the address (%s) and kept in localStorage['lantern-join']" % loc,
                  CODE not in loc and "#join" not in loc and isinstance(kept, dict) and kept.get("code") == CODE, [loc, kept])
            check("J1b. ...and Lantern.join.state() is held, from the link, with that code", j is not None and j["state"] == "held" and j["fromLink"] is True and j["code"] == CODE, j)
            check("J1c. ...and the page's server was found with it (v1/models answered: the AI is ready)", pg.evaluate("window.Lantern.ai.server.state") == "ready", pg.evaluate("window.Lantern.ai.server.state"))
            pg.evaluate(CALL); pg.wait_for_function("window.__r !== null", timeout=30000)
            res = pg.evaluate("window.__r")
            forms = pg.evaluate(FORMS, OTHER_ORIGIN)
            time.sleep(0.5)
            auth = "Bearer " + CODE
            mine = [r for r in A.seen if r["path"].split("?")[0] in ("/v1/models", "/props", "/v1/chat/completions") and "t=" not in r["path"]]
            check("J2. the page's own calls to its server (v1/models, props, chat/completions: %d) carry Authorization: Bearer <code>, and the AI answered" % len(mine),
                  len(mine) >= 3 and all(hdr(r, "authorization") == auth for r in mine) and res.get("ok"), [(r["method"], r["path"], hdr(r, "authorization")) for r in mine][:6] + [res])
            want_auth = ["rel", "dotrel", "urlobj", "request", "abs", "schemeless", "headersobj", "plainhdr", "arrayhdr", "post"]
            got = {t: [hdr(r, "authorization") for r in seen(A, t)] for t in want_auth}
            check("J2b. every same-origin form of fetch carries it: a relative path, ./, a URL object, a Request, an absolute URL, a scheme-less //host URL, a Headers, a plain object and an array of headers, a POST Request (%d forms)" % len(want_auth),
                  all(v == [auth] for v in got.values()), {k: v for k, v in got.items() if v != [auth]})
            kept_hdr = all(hdr(r, "x-test") == "kept" for t in ("headersobj", "plainhdr", "arrayhdr") for r in seen(A, t))
            post = seen(A, "post")
            check("J2c. ...the request's own headers and body are kept", kept_hdr and post and '"content":"form"' in post[0]["body"] and hdr(post[0], "content-type") == "application/json", [kept_hdr, post[:1]])
            oa, ox = seen(A, "ownauth"), seen(A, "ownx")
            check("J2d. a request that brings its own Authorization or X-Api-Key is left alone (no Bearer <code> put in or beside it)",
                  oa and hdr(oa[0], "authorization") == "Bearer " + OTHER and ox and hdr(ox[0], "x-api-key") == OTHER and hdr(ox[0], "authorization") is None, [oa[:1], ox[:1]])
            ob = [r for r in B.seen if r["method"] != "OPTIONS"]
            check("J2e. another origin (the same name on another port; a string and a Request) is never sent the code, in any header",
                  len(ob) >= 2 and not any(CODE in json.dumps(r) for r in B.seen), [(r["method"], r["path"], r["headers"]) for r in B.seen][:3])
            allrec = A.seen + B.seen
            check("J2f. the stand-ins never saw the code in a path, a query or a Referer (%d requests)" % len(allrec),
                  not any(CODE in r["path"] or CODE in (hdr(r, "referer") or "") for r in allrec), [r["path"] for r in allrec if CODE in r["path"]][:3])
            check("J2g. no request the browser made has the code in its URL", not any(CODE in s["url"] for s in pg.sent), [s["url"] for s in pg.sent if CODE in s["url"]][:3])
            lk = pg.evaluate(LEAKS, CODE)
            check("J4. the code is in no text or link of the page, no Lantern.store key (what a Backup carries), no other localStorage key, not in what was sent to the AI", lk == [], lk)
            bk = None
            try:
                pg.evaluate("location.hash = 'backup'")
                pg.wait_for_selector("button:has-text('Export backup file')", timeout=15000)
                with pg.expect_download(timeout=15000) as dl:
                    pg.click("button:has-text('Export backup file')")
                fn = dl.value.path(); bk = open(fn, encoding="utf-8").read()
            except Exception as e:
                bk = "could not export: " + str(e)[:120]
            check("J4b. Backup's file (the Backup app's own Export button) does not hold the code", bk is not None and not bk.startswith("could not") and CODE not in bk, (bk or "")[:200])
            check("J4c. no console line holds the code", not any(CODE in c for c in consoles), [c for c in consoles if CODE in c][:2])
            shut(pg)

        part('J1 J2 J4', _part)
        def _part():
            # J6: the states needed and refused; a 401 elsewhere changes nothing
            A.cfg.update(key=CODE); A.seen = []
            pg = open_page(FAR); time.sleep(0.5); j = pg.evaluate(JOIN); shut(pg)
            check("J6. a device with no code at a keyed server: state needed (its v1/models answered 401)", j is not None and j["state"] == "needed" and j["code"] == "", j)
            pg = open_page(FAR, kept=WRONG); time.sleep(0.5); j = pg.evaluate(JOIN); shut(pg)
            check("J6b. a device that kept a code the server no longer takes: state refused, the kept code still there", j is not None and j["state"] == "refused" and j["code"] == WRONG, j)
            A.cfg.update(key=None, places401=True); A.seen = []
            pg = open_page(FAR)
            st = pg.evaluate("window.fetch('places.txt').then(function (r) { return r.status; })"); time.sleep(0.3); j = pg.evaluate(JOIN); shut(pg)
            check("J6c. an open server that answers 401 for places.txt alone: the state stays none (only the AI's paths count)", st == 401 and j is not None and j["state"] == "none", [st, j])
            A.cfg.update(key=None, places401=True, models=False)
            pg = open_page(FAR); time.sleep(1.0); j = pg.evaluate(JOIN); b = pg.evaluate(BAR); shut(pg)
            check("J11. a page served with no AI server at all (a website: v1/models 404) is never asked for a code", j is not None and j["state"] == "none" and not b["shown"], [j, b])
            A.cfg.update(places401=False, models=True)

        part('J6 J11', _part)
        def _part():
            # J7: normalize and format
            pg = open_page(FAR)
            nf = pg.evaluate("""() => { var j = window.Lantern.join; if (!j || !j.normalize) return null; var n = function (t) { return j.normalize(t); };
              return [n(' abcd-2345 '), n('ABCD 2345'), n('abcd2345'), n('ABCDO345'), n('ABCD1345'), n('ABCD234'), n('ABCD23456'), n(''), n(null), j.format('ABCD2345'), j.format('abc')]; }""")
            check("J7. normalize: lower case, spaces and a dash taken; O, 1, 7 and 9 characters, empty refused; format puts the dash after the fourth",
                  nf == ["ABCD2345", "ABCD2345", "ABCD2345", "", "", "", "", "", "", "ABCD-2345", ""], nf)
            shut(pg)

        part('J7', _part)
        def _part():
            # J8: use()
            A.cfg.update(key=CODE); A.seen = []
            pg = open_page(FAR)
            n0 = len(A.seen)
            u_bad = pg.evaluate("window.Lantern.join.use('x')")
            n1 = len(A.seen)
            u_ref = pg.evaluate("window.Lantern.join.use('zzzz-2345')")
            j_ref = pg.evaluate(JOIN)
            u_ok = pg.evaluate("window.Lantern.join.use('abcd-2345')")
            try: pg.wait_for_function("window.Lantern.ai.server.state === 'ready'", timeout=8000); ready = True
            except Exception: ready = False
            j_ok, kept = pg.evaluate(JOIN), pg.evaluate(KEPT)
            check("J8. use('x'): bad, and nothing asked of the server", u_bad == "bad" and n1 == n0, [u_bad, n0, n1])
            check("J8b. use() of a code the server refuses: refused, and nothing kept", u_ref == "refused" and j_ref["code"] == "", [u_ref, j_ref])
            check("J8c. use() of the right code typed as abcd-2345: ok, kept, state held (not from the link), and the AI found ready", u_ok == "ok" and j_ok["state"] == "held" and j_ok["fromLink"] is False and isinstance(kept, dict) and kept.get("code") == CODE and ready, [u_ok, j_ok, kept, ready])
            u_ref2 = pg.evaluate("window.Lantern.join.use('" + OTHER + "')")
            check("J8d. a wrong code after a right one: refused, and the right one stays kept", u_ref2 == "refused" and pg.evaluate(JOIN)["code"] == CODE, [u_ref2, pg.evaluate(JOIN)])
            A.cfg.update(drop_keyed=True)
            u_down = pg.evaluate("window.Lantern.join.use('" + OTHER + "')")
            A.cfg.update(drop_keyed=False)
            check("J8e. use() when the shared computer does not answer: down", u_down == "down", u_down)
            shut(pg)

        part('J8', _part)
        def _part():
            # J9: other fragments; the app routes
            for frag in ("abcd2345", "ABCD-2345", "ABCD234", "ABCD23456", "ABCDO345"):
                pg = open_page(FAR + "#join=" + frag); j, loc = pg.evaluate(JOIN), pg.evaluate("location.href"); shut(pg)
                check("J9. #join=%s is not taken, and is still taken out of the address" % frag, j is not None and j["code"] == "" and "#join" not in loc and frag not in loc, [j, loc])
            A.cfg.update(key=None)
            for app in ("writer", "sheet", "ai"):
                pg = open_page(FAR + "#" + app); time.sleep(0.4); da = pg.evaluate("document.body.getAttribute('data-app')"); loc = pg.evaluate("location.hash"); shut(pg)
                check("J9b. #%s still opens that app, and its address keeps #%s" % (app, app), da == app and loc == "#" + app, [da, loc])

        part('J9', _part)
        def _part():
            # J10: a file: page
            pg = open_page("file://" + os.path.abspath(PAGE_PATH) + "#join=" + CODE, wait_checked=False)
            time.sleep(1.5)
            j = pg.evaluate(JOIN); nat = pg.evaluate("String(window.fetch).indexOf('[native code]') >= 0"); b = pg.evaluate(BAR); kept = pg.evaluate(KEPT)
            check("J10. a page opened as a file: state none, nothing kept, the browser's own fetch, no bar", j is not None and j["state"] == "none" and kept is None and nat and not b["shown"], [j, kept, nat, b])
            shut(pg)

        part('J10', _part)
        def _part():
            # ================================================================ P
            A.cfg.update(key=CODE, delay=0.0); A.seen = []
            pg = open_page(FAR)
            try: pg.wait_for_function("(document.getElementById('lantern-join') || {}).offsetHeight > 0", timeout=6000)
            except Exception: pass
            b = pg.evaluate(BAR)
            check("P1. a device at a keyed server with no code: the bar #lantern-join shows the spec's words for a device, and the line under them",
                  b["shown"] and W_NEED_DEV in b["text"] and W_WITHOUT in b["text"] and b["role"] == "dialog", b)
            check("P1b. ...its input as the spec sets it (maxlength 12, autocapitalize characters, autocomplete off, placeholder ABCD-EFGH)",
                  b.get("input") == {"maxlength": "12", "cap": "characters", "ac": "off", "placeholder": "ABCD-EFGH"}, b.get("input"))
            if b["shown"]:
                def join_with(text, wait_for):
                    pg.fill("#lantern-join-code", text); pg.click("[data-join='go']")
                    try: pg.wait_for_function("(document.getElementById('lantern-join-say') || {}).textContent && document.getElementById('lantern-join-say').textContent.indexOf(%s) >= 0" % json.dumps(wait_for[:20]), timeout=8000)
                    except Exception: pass
                    return pg.evaluate(BAR)
                n0 = len(A.seen); b = join_with("xyz", W_BAD)
                check("P2. 'xyz': the sentence for a code of the wrong form, and nothing asked", b["say"] == W_BAD and len(A.seen) == n0, [b["say"], len(A.seen) - n0])
                b = join_with("zzzz-2345", W_REFUSED)
                check("P3. a code the server refuses: its sentence", b["say"] == W_REFUSED, b["say"])
                pg.fill("#lantern-join-code", "abcd-2345"); pg.press("#lantern-join-code", "Enter")
                try: pg.wait_for_function("(document.getElementById('lantern-join-say') || {}).textContent === %s" % json.dumps(W_OK), timeout=8000)
                except Exception: pass
                b = pg.evaluate(BAR)
                check("P4. the right code typed in lower case with a dash, and Enter: 'Joined...'", b["say"] == W_OK, b["say"])
                time.sleep(4.6)
                b = pg.evaluate(BAR)
                check("P4b. ...the bar gone 4 s later, and the AI ready", not b["shown"] and pg.evaluate("window.Lantern.ai.server.state") == "ready", [b, pg.evaluate("window.Lantern.ai.server.state")])
            shut(pg)
        part('P1-P4', _part)
        def _part():
            pg = open_page(FAR)
            try: pg.wait_for_selector("[data-join='later']", timeout=6000); pg.click("[data-join='later']")
            except Exception: pass
            time.sleep(0.5); b1 = pg.evaluate(BAR)
            pg.evaluate("window.fetch('v1/models')"); time.sleep(0.6); b2 = pg.evaluate(BAR)
            op = pg.evaluate("!!(window.Lantern.joinPrompt && window.Lantern.joinPrompt.open && (window.Lantern.joinPrompt.open(), true))"); time.sleep(0.3); b3 = pg.evaluate(BAR)
            check("P5. Not now hides the bar; another refusal while still needed does not bring it back; open() does", not b1["shown"] and not b2["shown"] and op and b3["shown"], [b1["shown"], b2["shown"], op, b3["shown"]])
            shut(pg)
        part('P5', _part)
        def _part():
            for url, kept, words, what in ((FAR, WRONG, W_REF_DEV, "a device that kept an old code"), (OWN, None, W_NEED_OWN, "this computer, no code"), (OWN, WRONG, W_REF_OWN, "this computer, an old code")):
                pg = open_page(url, kept=kept)
                try: pg.wait_for_function("(document.getElementById('lantern-join') || {}).offsetHeight > 0", timeout=6000)
                except Exception: pass
                b = pg.evaluate(BAR); shut(pg)
                check("P6. %s: the bar with the spec's words" % what, b["shown"] and words in b["text"], b)
            A.cfg.update(key=None)
            pg = open_page(FAR); time.sleep(2.0); b = pg.evaluate(BAR); shut(pg)
            check("P8. an open server: no bar", not b["shown"], b)
            pg = open_page("file://" + os.path.abspath(PAGE_PATH), wait_checked=False); time.sleep(1.5); b = pg.evaluate(BAR); shut(pg)
            check("P9. a file: page: no bar", not b["shown"], b)
        part('P6-P9', _part)
        def _part():
            A.cfg.update(key=CODE)
            pg = open_page(FAR + "#chat", width=360)
            try: pg.wait_for_function("(document.getElementById('lantern-join') || {}).offsetHeight > 0", timeout=6000)
            except Exception: pass
            time.sleep(0.5)
            geo = pg.evaluate("""() => { var b = document.getElementById('lantern-join'); if (!b) return null; var r = b.getBoundingClientRect();
              var t = [].filter.call(document.querySelectorAll('main textarea, main input[aria-label=Message]'), function (x) { return x.getClientRects().length; });
              var box = t.length ? t[t.length - 1] : null; if (!box) return {bar: [r.top, r.bottom], box: null};
              box.scrollIntoView({block: 'end'}); var q = box.getBoundingClientRect(); r = b.getBoundingClientRect();
              return {bar: [r.left, r.top, r.right, r.bottom], box: [q.left, q.top, q.right, q.bottom], over: !(r.bottom <= q.top || r.top >= q.bottom || r.right <= q.left || r.left >= q.right),
                width: document.documentElement.scrollWidth}; }""")
            shut(pg)
            check("P10. at 360 px with Chat open the bar shows, leaves Chat's typing box free, and makes the page no wider", geo is not None and geo.get("box") is not None and geo.get("over") is False and geo.get("width", 999) <= 360, geo)

        part('P10', _part)
        def _part():
            # ================================================================ S
            A.cfg.update(key=CODE, delay=0.0, models=True)

            def card_of(url, kept=None, wait=3.0, want=None):
                pg = open_page(url, kept=kept)
                if not pg.evaluate(CARD): shut(pg); return None, pg
                time.sleep(wait)
                c = pg.evaluate(CARD_READ, want); c["leaks"] = pg.evaluate(LEAKS, CODE)
                c["to_addr"] = [s["url"] for s in pg.sent if s["url"].startswith("http://192.168.1.20")]
                return c, pg
            c, pg = card_of(OWN + "?kit=1&share=" + ADDR + "#join=" + CODE, want=ADDR + "#join=" + CODE)
            check("S0. the AI tile has the share section", c is not None)
            if c:
                check("S1. opened by the start script (share= and #join=): the address, 'Join code: ABCD-2345' and the spec's sentences",
                      ADDR in c["text"] and ("Join code: " + SHOWN) in c["text"] and W_CHECK in c["text"] and W_ONLY in c["text"] and "unencrypted" in c["text"], c["text"][:500])
                check("S2. its QR code is, square for square, Lantern.qr.matrix(address + '#join=' + code), at least 150 px", c["canvas"] and c["same"] is True and c["w"] >= 150, [c["canvas"], c["same"], c["w"]])
                check("S3. nothing at all was asked of the address before it was shown (the code is never sent to an address not yet confirmed)", c["to_addr"] == [], c["to_addr"])
                check("S4. the QR code's label names the address, not the code; and outside the card the page holds the code nowhere", c["label"] is not None and CODE not in c["label"] and c["leaks"] == [], [c["label"], c["leaks"]])
            shut(pg)
            c, pg = card_of(OWN + "?kit=1&share=" + ADDR, kept=CODE); shut(pg)
            check("S5. the same link with no #join (a code kept from before: a link any page could open): not confirmed, no address, no code",
                  c is not None and not c["canvas"] and W_NOT in c["text"] and "http://" not in c["text"] and CODE not in c["text"] and c["to_addr"] == [], c and [c["text"][:200], c["to_addr"]])
            c, pg = card_of(OWN + "?kit=1&share=" + ADDR + "#join=" + WRONG); shut(pg)
            check("S6. a link with a wrong #join: not confirmed", c is not None and not c["canvas"] and W_NOT in c["text"] and c["to_addr"] == [], c and c["text"][:200])
            A.cfg.update(key=None)
            c, pg = card_of(OWN + "?kit=1&share=" + CADDR, want=CADDR); shut(pg)
            check("S7. an open server (a kit of 1.24.58): the address shown as in 1.24.58, its QR code the address alone, no join code",
                  c is not None and CADDR in c["text"] and "Anyone on this Wi-Fi" in c["text"] and "Join code" not in c["text"] and c["same"] is True, c and [c["text"][:300], c["same"]])
            c, pg = card_of(OWN); shut(pg)
            check("S8. not sharing: how to start it, and the new sentence on the join code", c is not None and "start-lantern.sh share" in c["text"] and W_EACH in c["text"] and not c["canvas"], c and c["text"][:400])
            A.cfg.update(key=CODE)
            c, pg = card_of(FAR, kept=CODE, wait=1.0)
            if c and c["button"]:
                pg.click("#share-test button:has-text('Type a new join code')"); time.sleep(0.4)
            b = pg.evaluate(BAR); shut(pg)
            check("S9. a device that joined: 'This device joined with a code.' and a button that opens the bar", c is not None and W_JOINED in c["text"] and c["button"] and b["shown"], [c and c["text"][:300], c and c["button"], b["shown"]])

        part('S', _part)
        check("no page error in any of the pages", not errs, errs[:3])
        br.close()


main()
A.shutdown(); B.shutdown()
print("JOIN PAGE CHECKS FAILED: %d" % len(FAILS) if FAILS else "ALL JOIN PAGE CHECKS PASS")
sys.exit(1 if FAILS else 0)
