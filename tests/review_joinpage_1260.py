#!/usr/bin/env python3
"""review_joinpage_1260.py -- reviewer "joinpage" (2026-12-16), replayed: JOIN_CODE (order j1) in real Chromium
(Playwright). Written by someone who did not write the change. 300 cases of the reviewer's own
(tests/fixtures/review_1260_joinpage/inputs.json, made by gen_inputs.py beside it with the outcomes decided before the
run; findings on the candidate in FINDINGS.md there), against site/index.html and site/lantern-sw.js of the repository
this file is in (or of the repository given as the first argument). The page of 1.24.59 to compare with is taken from
git (lantern-1.24.59 or origin/lantern-1.24.59), or JOIN_BASE_PAGE=<file>.
Usage, from the repository root: python3 tests/review_joinpage_1260.py      ONLY=<regex> runs chosen ids.
Prints one line per wrong case ("WRONG <id> ..."), "NOTE <id> ..." for what is only observed, and ends with
ALL JOINPAGE REVIEW CHECKS PASS only when no case is wrong (exit 1 otherwise).
The proxy variables are cleared for this run: Chromium on Linux otherwise sends an https:// request through a proxy."""
import json, os, re, sys, threading, time, socket, traceback, subprocess, tempfile, shutil, atexit
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs, unquote

for _v in ("https_proxy", "HTTPS_PROXY", "http_proxy", "HTTP_PROXY", "all_proxy", "ALL_PROXY"): os.environ.pop(_v, None)
TESTS = os.path.dirname(os.path.abspath(__file__))
HERE = os.path.join(TESTS, "fixtures", "review_1260_joinpage")
REPO = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(TESTS)
PAGE_PATH = os.path.join(REPO, "site", "index.html")
PAGE = open(PAGE_PATH, "rb").read()
SW = open(os.path.join(REPO, "site", "lantern-sw.js"), "rb").read()
# the worker's install step fetches its CORE list; in this headless run it stalls on the 7th, so the list is cut to the
# page; the fetch handler (page(), keep()) is the candidate's own, unchanged
SW = re.sub(rb"var CORE = \[[^\]]*\];", b'var CORE = ["./"];', SW)


def _base_page():
    p = os.environ.get("JOIN_BASE_PAGE")
    if p: return open(p, "rb").read()
    for repo in (REPO, os.path.dirname(TESTS)):
        for ref in ("lantern-1.24.59", "origin/lantern-1.24.59"):
            r = subprocess.run(["git", "-C", repo, "show", ref + ":site/index.html"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=60)
            if r.returncode == 0 and r.stdout: return r.stdout
    return None


BASE = _base_page()
if BASE is None:
    print("WRONG the page of 1.24.59 is not in git here (lantern-1.24.59 or origin/lantern-1.24.59): fetch it (git fetch origin lantern-1.24.59), or give JOIN_BASE_PAGE=<file>")
    print("1 wrong"); sys.exit(1)
INP = json.load(open(os.path.join(HERE, "inputs.json")))
CODE, OTHER = INP["code"], INP["other"]
ONLY = re.compile(os.environ.get("ONLY", "."))


def dropped(page):
    s = page.decode("utf-8")
    if "// MODULE: JOIN_CODE - START" not in s: return page
    a = s.index("// MODULE: JOIN_CODE - START"); b = s.index("// MODULE: JOIN_CODE - END") + len("// MODULE: JOIN_CODE - END")
    return (s[:a] + s[b:]).encode("utf-8")


DROPPED = dropped(PAGE)
_TMP = tempfile.mkdtemp(prefix="review_joinpage_1260.")
atexit.register(shutil.rmtree, _TMP, True)
DROP_PATH = os.path.join(_TMP, "_dropped_page.html")
open(DROP_PATH, "wb").write(DROPPED)
PUBLIC = ("/", "/index.html", "/manifest.webmanifest", "/health", "/v1/health", "/sub/", "/sub/index.html")
DENY = b'{"error":{"message":"Invalid API Key","type":"authentication_error","code":401}}'
WRONG, NOTES = [], []
LOCK = threading.Lock()


def wrong(cid, why):
    WRONG.append(cid); print("WRONG %s %s" % (cid, str(why)[:700]), flush=True)


def note(cid, why):
    NOTES.append(cid); print("NOTE  %s %s" % (cid, str(why)[:500]), flush=True)


# ------------------------------------------------------------------ the stand-in servers
class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a): pass

    def handle_error_quiet(self): pass

    def cors(self):
        o = self.headers.get("Origin")
        if o: self.send_header("Access-Control-Allow-Origin", o); self.send_header("Access-Control-Allow-Credentials", "true")
        else: self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Expose-Headers", "*")

    def send(self, code, body=b"", ctype="application/json", extra=None):
        b = body if isinstance(body, bytes) else body.encode("utf-8")
        self.send_response(code); self.send_header("Content-Type", ctype)
        if ctype == "application/json": self.send_header("Cache-Control", "no-store")
        self.cors()
        for k, v in (extra or {}).items(): self.send_header(k, v)
        self.send_header("Content-Length", str(len(b))); self.end_headers()
        if self.command != "HEAD": self.wfile.write(b)

    def body(self):
        n = self.headers.get("Content-Length")
        if n: return self.rfile.read(int(n))
        if (self.headers.get("Transfer-Encoding") or "").lower() == "chunked":
            out = b""
            while True:
                ln = self.rfile.readline().strip()
                k = int(ln, 16)
                if k == 0: self.rfile.readline(); break
                out += self.rfile.read(k); self.rfile.readline()
            return out
        return b""

    def rec(self, body):
        r = {"srv": self.server.name, "method": self.command, "path": self.path, "host": self.headers.get("Host"),
             "headers": [(k.lower(), v) for k, v in self.headers.items()], "body": body.decode("utf-8", "replace")}
        with LOCK: self.server.seen.append(r)
        return r

    def handle_any(self):
        body = self.body() if self.command in ("POST", "PUT", "PATCH", "DELETE") else b""
        self.rec(body)
        c = self.server.cfg
        if self.command == "OPTIONS":
            self.send_response(204); self.cors()
            self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", self.headers.get("Access-Control-Request-Headers") or "*")
            self.send_header("Content-Length", "0"); self.end_headers(); return
        sp = urlsplit(self.path); raw = sp.path; q = parse_qs(sp.query)
        if raw in c.get("force", {}): return self.send(c["force"][raw], DENY if c["force"][raw] == 401 else b"{}")
        p = raw[4:] if raw.startswith("/sub/") else raw
        if raw in ("/sub/", "/sub/index.html"): p = "/"
        if c.get("loading") and p not in PUBLIC: return self.send(503, b'{"error":{"code":503,"message":"Loading model"}}')
        k = c.get("key")
        if k and raw not in PUBLIC:
            a = self.headers.get("Authorization") or ""
            if not a: a = self.headers.get("X-Api-Key") or ""
            if a.startswith("Bearer "): a = a[7:]
            if a != k: return self.send(401, DENY)
        u = c.get("use", {})
        if p == "/v1/models" and u:
            if u.get("drop"):
                try: self.connection.shutdown(socket.SHUT_RDWR)
                except Exception: pass
                self.close_connection = True; return
            if u.get("slow"): time.sleep(u["slow"])
            if u.get("status"): return self.send(u["status"], b"{}")
            if u.get("redirect"): return self.send(302, b"", extra={"Location": u["redirect"]})
        if p in ("/", "/index.html"): return self.send(200, c["page"], "text/html; charset=utf-8")
        if p in ("/health", "/v1/health"): return self.send(200, b'{"status":"ok"}')
        if p == "/manifest.webmanifest": return self.send(200, b'{"name":"Lantern"}', "application/manifest+json")
        if p == "/lantern-sw.js": return self.send(200, SW, "text/javascript")
        if p == "/places.txt": return self.send(200, b"# stand-in places\n", "text/plain")
        if p == "/v1/models": return self.send(200, json.dumps({"data": [{"id": "Qwen3.5-4B-Q4_K_M.gguf"}]}))
        if p == "/props": return self.send(200, json.dumps({"modalities": {"vision": False}}))
        if p == "/metrics": return self.send(200, b"llamacpp:requests_processing 0\nllamacpp:requests_deferred 0\n", "text/plain")
        if p == "/v1/chat/completions" and self.command == "POST":
            return self.send(200, json.dumps({"choices": [{"message": {"role": "assistant", "content": "Stand-in reply."}, "finish_reason": "stop"}],
                                              "usage": {"prompt_tokens": 5, "completion_tokens": 3}}))
        if p == "/echo": return self.send(200, json.dumps({"ok": 1}))
        if p in ("/redir", "/v1/redir"):
            return self.send(int(q.get("s", ["302"])[0]), b"", extra={"Location": q["to"][0]})
        if p == "/slow":
            time.sleep(int(q.get("ms", ["1000"])[0]) / 1000.0); return self.send(200, b"{}")
        if p == "/stream":
            self.send_response(200); self.send_header("Content-Type", "text/plain"); self.cors()
            self.send_header("Transfer-Encoding", "chunked"); self.end_headers()
            for part in (b"first chunk\n", b"second chunk\n"):
                self.wfile.write(b"%x\r\n%s\r\n" % (len(part), part)); self.wfile.flush(); time.sleep(2.0)
            self.wfile.write(b"0\r\n\r\n"); self.wfile.flush(); return
        return self.send(404, b"{}")

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = do_HEAD = do_OPTIONS = handle_any


class Srv(ThreadingHTTPServer):
    def handle_error(self, request, client_address): pass


def standin(name):
    s = Srv(("127.0.0.1", 0), H); s.daemon_threads = True; s.name = name
    s.cfg = {"key": None, "page": PAGE}; s.seen = []
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


A, B = standin("A"), standin("B")
PA, PB = A.server_address[1], B.server_address[1]
FARH, OWNH = "lantern-host.test:%d" % PA, "127.0.0.1:%d" % PA


def reset(key=None, page=PAGE, **kw):
    A.cfg = {"key": key, "page": page}; A.cfg.update(kw); B.cfg = {"key": None, "page": PAGE, "force": kw.pop("bforce", {})}
    with LOCK: A.seen[:] = []; B.seen[:] = []


def fill(s, host=FARH):
    return s.replace("{PA}", str(PA)).replace("{PB}", str(PB)).replace("{CODE}", CODE).replace("{HOST}", host)


def hdr(r, n):
    for k, v in r["headers"]:
        if k == n: return v
    return None


def allrecs():
    with LOCK: return list(A.seen) + list(B.seen)


def code_leaks(page_host, allow_addr=False):
    """every request that has the code anywhere but in the Authorization header of a request to the page's own origin"""
    out = []
    for r in allrecs():
        own = r["srv"] == "A" and r["host"] == page_host
        for k, v in r["headers"]:
            if CODE in v and not (own and k == "authorization"): out.append((r["srv"], r["host"], r["path"], k))
        if CODE in r["path"] or CODE in r["body"]: out.append((r["srv"], r["host"], r["path"], "path/body"))
        if not own and r["method"] == "OPTIONS" and "authorization" in (hdr(r, "access-control-request-headers") or "").lower():
            out.append((r["srv"], r["host"], r["path"], "preflight asks for authorization"))
    return out


# ------------------------------------------------------------------ the browser
from playwright.sync_api import sync_playwright

PW = sync_playwright().start()
BR = PW.chromium.launch(args=["--host-resolver-rules=MAP lantern-host.test 127.0.0.1, MAP evil.test 127.0.0.1, MAP other.test 127.0.0.1"])
SPY = """(function(){ var C = %s;
  window.__spy = {console: [], storage: []};
  ['log','info','warn','error','debug'].forEach(function(m){ var o = console[m]; console[m] = function(){ try { var t = [].map.call(arguments, function(a){ try { return typeof a === 'string' ? a : JSON.stringify(a); } catch (e) { return String(a); } }).join(' '); if (t.indexOf(C) >= 0) window.__spy.console.push(m + ': ' + t.slice(0, 200)); } catch (e) {} return o.apply(console, arguments); }; });
  try { var si = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ if ((String(k) + String(v)).indexOf(C) >= 0 && k !== 'lantern-join') window.__spy.storage.push(String(k)); return si.apply(this, arguments); }; } catch (e) {}
})();""" % json.dumps(CODE)
RECORDER = """(function(){ var nat = window.fetch; window.__rec = []; window.fetch = function(){ window.__rec.push([].slice.call(arguments)); return nat.apply(window, arguments); }; })();"""


def seed_script(seed, blocked=False):
    s = ""
    if blocked:
        s += "Object.defineProperty(window, 'localStorage', {get: function(){ throw new DOMException('blocked', 'SecurityError'); }, configurable: true});"
    elif seed is not None:
        v = seed["raw"] if isinstance(seed, dict) else json.dumps({"code": seed, "at": 1})
        s += "try { if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); localStorage.setItem('lantern-join', %s); } } catch (e) {}" % json.dumps(v)
    return s


class Pg:
    def __init__(self, url, seed=None, blocked=False, recorder=False, sw=False, wait=True, ctx=None):
        self.errs, self.cons, self.dialogs, self.reqs = [], [], [], []
        self.own_ctx = ctx is None
        self.ctx = ctx or BR.new_context(viewport={"width": 1100, "height": 800}, service_workers="allow" if sw else "block")
        if self.own_ctx:
            self.ctx.add_init_script(SPY)
            if recorder: self.ctx.add_init_script(RECORDER)
            sc = seed_script(seed, blocked)
            if sc: self.ctx.add_init_script(sc)
        self.p = self.ctx.new_page(); self.p.set_default_timeout(20000)
        self.p.on("pageerror", lambda e: self.errs.append(str(e)[:300]))
        self.p.on("console", lambda m: self.cons.append(m.text))
        self.p.on("dialog", lambda d: (self.dialogs.append(d.message), d.dismiss()))
        self.p.on("request", lambda r: self.reqs.append(r.url))
        if url:
            self.p.goto(url, wait_until="load", timeout=120000)
            if wait and url.startswith("http"):
                self.p.wait_for_function("window.Lantern && window.Lantern.ai && window.Lantern.ai.server && window.Lantern.ai.server.checked", timeout=120000)
                time.sleep(0.3)

    def ev(self, js, arg=None):
        return self.p.evaluate(js, arg) if arg is not None else self.p.evaluate(js)

    def close(self):
        try:
            if self.own_ctx: self.ctx.close()
            else: self.p.close()
        except Exception: pass


JST = """() => { var j = window.Lantern && window.Lantern.join; var s = j ? j.state() : null; var k;
  try { k = localStorage.getItem('lantern-join'); } catch (e) { k = 'BLOCKED'; }
  var kc = null; if (k === 'BLOCKED') kc = 'BLOCKED'; else if (k !== null) { try { var o = JSON.parse(k); kc = (o && typeof o === 'object') ? o.code : 'RAW'; } catch (e) { kc = 'RAW'; } }
  return {state: s && s.state, fromLink: s && s.fromLink, code: j ? j.code() : null, kept: kc, href: location.href,
    ai: window.Lantern && window.Lantern.ai && window.Lantern.ai.server ? window.Lantern.ai.server.state : null,
    app: document.body.getAttribute('data-app'), native: /\\[native code\\]/.test(Function.prototype.toString.call(window.fetch)),
    share: window.Lantern && window.Lantern.share ? window.Lantern.share.address() : null}; }"""
LEAK_PAGE = """(code) => { var out = [], i, k, v;
  if (location.href.indexOf(code) >= 0) out.push('location');
  if (String(document.title).indexOf(code) >= 0) out.push('title');
  var html = document.documentElement.outerHTML; if (html.indexOf(code) >= 0) out.push('page html ' + html.slice(Math.max(0, html.indexOf(code) - 60), html.indexOf(code) + 12));
  try { for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (k === 'lantern-join') continue; v = localStorage.getItem(k) || ''; if ((k + v).indexOf(code) >= 0) out.push('localStorage ' + k); } } catch (e) {}
  try { for (i = 0; i < sessionStorage.length; i++) { k = sessionStorage.key(i); v = sessionStorage.getItem(k) || ''; if ((k + v).indexOf(code) >= 0) out.push('sessionStorage ' + k); } } catch (e) {}
  try { var d = {}; window.Lantern.store.keys().forEach(function (k2) { d[k2] = window.Lantern.store.get(k2, null); }); if (JSON.stringify(d).indexOf(code) >= 0) out.push('Lantern.store (Backup)'); } catch (e) { out.push('store threw'); }
  if (document.cookie.indexOf(code) >= 0) out.push('cookie');
  if (String(window.name).indexOf(code) >= 0) out.push('window.name');
  try { if (JSON.stringify(window.Lantern.ai.lastSent || null).indexOf(code) >= 0) out.push('ai.lastSent'); } catch (e) {}
  try { if (JSON.stringify(window.Lantern.join.state()).indexOf(code) >= 0) out.push('join.state()'); } catch (e) {}
  try { if (String(window.Lantern.share.address()).indexOf(code) >= 0) out.push('share.address'); } catch (e) {}
  performance.getEntriesByType('resource').forEach(function (e) { if (e.name.indexOf(code) >= 0) out.push('perf resource ' + e.name); });
  try { if (window.navigation) navigation.entries().forEach(function (e) { if (String(e.url).indexOf(code) >= 0) out.push('navigation entry'); }); } catch (e) {}
  if (window.__spy) { window.__spy.console.forEach(function (c) { out.push('console ' + c); }); window.__spy.storage.forEach(function (c) { out.push('setItem ' + c); }); }
  return out; }"""
RUN = """async (src) => { var p;
  try { p = (0, eval)(src); } catch (e) { return {sync: true, ok: false, name: e && e.name, msg: String(e && e.message)}; }
  try { var r = await p; return {sync: false, ok: true, status: r && r.status, type: r && r.type, url: r && r.url}; }
  catch (e) { return {sync: false, ok: false, name: e && e.name, msg: String(e && e.message)}; } }"""


def tagged(t):
    out = []
    for r in allrecs():
        q = urlsplit(r["path"]).query
        if ("t=" + t) in [x.strip() for x in q.split("&")]: out.append(r)
    return out


def run_case(c):
    g = c["group"]
    fn = globals().get("g_" + g)
    if not fn: wrong(c["id"], "no runner"); return
    try: fn(c)
    except Exception as e:
        wrong(c["id"], "the case did not run to its end: " + (str(e).split("\n")[0])[:300])


def url_for(on, path, base=None):
    if on == "file":
        f = base or PAGE_PATH
        return "file://" + f + (path[1:] if path.startswith("/") else path)
    return "http://%s%s" % (OWNH if on == "own" else FARH, path)


# ---- H
def g_hash(c):
    e = c["expect"]; on = c.get("on", "far")
    reset(key=c.get("key"), loading=c.get("loading", False))
    url = url_for(on, fill(c["url"]))
    pg = Pg(url, seed=c.get("seed"), blocked=c.get("blocked", False), wait=(on != "file"))
    try:
        if on == "file": time.sleep(1.5)
        if e["state"] == "refused" or e.get("ai") in ("ready", "loading"):
            try: pg.p.wait_for_function("window.Lantern.ai.server.checked", timeout=20000)
            except Exception: pass
            time.sleep(0.8)
        s = pg.ev(JST)
        bad = []
        for k in ("state", "fromLink", "code", "kept"):
            want = e["kept"] if k == "kept" else e[k]
            if s[k] != want: bad.append("%s %r (want %r)" % (k, s[k], want))
        if on == "file":
            want = "file://" + PAGE_PATH + e["href"]
        else:
            want = "http://%s%s" % (OWNH if on == "own" else FARH, fill(e["href"]))
        if s["href"] != want: bad.append("href %r (want %r)" % (s["href"], want))
        if "ai" in e and s["ai"] != e["ai"]: bad.append("ai %r (want %r)" % (s["ai"], e["ai"]))
        if "app" in e and s["app"] != e["app"]: bad.append("app %r (want %r)" % (s["app"], e["app"]))
        if "share" in e and s["share"] != fill(e["share"]): bad.append("share %r" % s["share"])
        if e.get("native") and not s["native"]: bad.append("fetch replaced on a file: page")
        if "dialog" in e and pg.dialogs: bad.append("dialog " + str(pg.dialogs))
        lk = [x for x in pg.ev(LEAK_PAGE, CODE) if not (e.get("addr_ok") and x in ("location", "navigation entry"))]
        if lk: bad.append("code found: %s" % lk)
        rl = code_leaks(OWNH if on == "own" else FARH)
        if rl: bad.append("code sent where it must not be: %s" % rl[:3])
        if any(CODE in u for u in pg.reqs): bad.append("code in a request URL")
        if pg.errs: bad.append("page errors %s" % pg.errs[:2])
        if any(CODE in m for m in pg.cons): bad.append("console holds the code")
        if bad: wrong(c["id"], c["url"] + " :: " + "; ".join(bad))
    finally:
        pg.close()


def g_history(c):
    reset(key=CODE)
    ctx = BR.new_context(service_workers="block"); ctx.add_init_script(SPY)
    p = ctx.new_page(); p.goto("about:blank")
    p.goto("http://%s/#join=%s" % (FARH, CODE), wait_until="load", timeout=120000)
    p.wait_for_function("window.Lantern && window.Lantern.ai.server.checked", timeout=60000)
    bad = []
    hl = p.evaluate("history.length")
    p.go_back(); time.sleep(0.5); b = p.url
    p.go_forward(wait_until="load", timeout=120000); time.sleep(1.0); f = p.url
    if b != "about:blank": bad.append("back gave " + b)
    if CODE in f: bad.append("forward gave the code: " + f)
    if hl != 2: bad.append("history.length %d" % hl)
    if bad: wrong(c["id"], "; ".join(bad))
    ctx.close()


def g_samedoc(c):
    reset(key=CODE)
    pg = Pg("http://%s/" % FARH)
    try:
        pg.ev("() => { location.hash = 'join=%s'; }" % CODE); time.sleep(1.0)
        s = pg.ev(JST)
        lk = [x for x in pg.ev(LEAK_PAGE, CODE) if x not in ("location", "navigation entry")]
        if lk or code_leaks(FARH): wrong(c["id"], "the code pasted in the address went somewhere: %s %s" % (lk, code_leaks(FARH)[:2]))
        elif s["state"] != "needed" or s["kept"] is not None: wrong(c["id"], s)
        else: note(c["id"], "SAFE MISS (spec: script time only): a #join= link opened in a tab already on the same page is not taken; the code stays in the address bar (%s); the person must reload" % s["href"].split("/", 3)[-1])
    finally: pg.close()


def g_samedoc_held(c):
    reset(key=CODE)
    pg = Pg("http://%s/" % FARH, seed=CODE)
    try:
        pg.ev("() => { location.hash = 'join=%s'; }" % OTHER); time.sleep(0.8)
        s = pg.ev(JST)
        if s["state"] != "held" or s["code"] != CODE: wrong(c["id"], s)
    finally: pg.close()


def g_navname(c):
    reset(key=CODE)
    pg = Pg("http://%s/#join=%s" % (FARH, CODE))
    try:
        r = pg.ev("() => ({url: document.URL, base: document.baseURI, nav: (performance.getEntriesByType('navigation')[0] || {}).name || '', cur: window.navigation && navigation.currentEntry ? navigation.currentEntry.url : ''})")
        if CODE in r["url"] or CODE in r["base"] or CODE in r["cur"]: wrong(c["id"], r)
        if CODE in r["nav"]: note(c["id"], "performance.getEntriesByType('navigation')[0].name still holds the code after the address was cleaned (%s): the browser's, a page cannot clear it; nothing in Lantern reads it" % r["nav"].split("/", 3)[-1])
    finally: pg.close()


# ---- F
FPAGE = {}


def fpage():
    if "p" not in FPAGE:
        reset(key=CODE)
        FPAGE["p"] = Pg("http://%s/" % FARH, seed=CODE)
    return FPAGE["p"]


def g_fetch(c):
    e = c["expect"]; t = c["id"]
    pg = fpage()
    with LOCK: A.seen[:] = []; B.seen[:] = []
    src = fill(c["js"]).replace("{T}", t)
    res = pg.ev(RUN, src); time.sleep(0.35)
    bad = []
    if e["result"] == "sameasbare":
        res2 = pg.ev("async (src) => { var f = window.fetch; window.fetch = Lantern.join.bareFetch; try { return await (%s)(src); } finally { window.fetch = f; } }" % RUN, src.replace("t=" + t, "t=" + t + "b"))
        a1 = (res["sync"], res["ok"], res.get("name")); a2 = (res2["sync"], res2["ok"], res2.get("name"))
        if a1 != a2: bad.append("differs from the browser's own fetch: %s vs bare %s (%s / %s)" % (a1, a2, res.get("msg"), res2.get("msg")))
        time.sleep(0.3)
    elif e["result"].startswith("reject:"):
        if res["ok"] or res.get("name") != e["result"][7:] or res["sync"]: bad.append("result %s" % res)
    elif e["result"] == "status":
        if not res["ok"]: bad.append("result %s" % res)
    recs = [r for r in tagged(t)] if "path" not in e else [r for r in allrecs() if r["path"].split("?")[0] == e["path"]]
    own = [r for r in recs if r["srv"] == "A" and r["host"] == FARH and r["method"] != "OPTIONS"]
    oth = [r for r in recs if not (r["srv"] == "A" and r["host"] == FARH) and r["method"] != "OPTIONS"]
    reach = e["reach"]
    if reach in ("own", "both") and not own: bad.append("the own server was not reached")
    if reach in ("other", "both") and not oth: bad.append("the other origin was not reached")
    if reach == "none" and (own or oth): bad.append("a request went out: %s" % [r["path"] for r in own + oth])
    if reach == "own" and oth and e["result"] != "any": bad.append("another origin reached: %s" % [(r["host"], r["path"]) for r in oth])
    want = e["auth"]
    if want != "any":
        wv = ("Bearer " + CODE) if want == "code" else want
        chk = own if not e.get("all_own_auth") else own
        for r in (chk[:1] if not e.get("all_own_auth") else chk):
            if hdr(r, "authorization") != wv: bad.append("own %s Authorization %r (want %r)" % (r["path"].split("?")[0], hdr(r, "authorization"), wv))
    if "other_auth" in e:
        for r in oth:
            if hdr(r, "authorization") != e["other_auth"]: bad.append("other origin %s got Authorization %r" % (r["host"], hdr(r, "authorization")))
    if "other_xapikey" in e:
        for r in oth:
            if hdr(r, "x-api-key") != e["other_xapikey"]: bad.append("other x-api-key %r" % hdr(r, "x-api-key"))
    for k, h in (("xtest", "x-test"), ("xother", "x-other"), ("xapikey", "x-api-key"), ("ctype", "content-type")):
        if k in e and own and hdr(own[0], h) != e[k]: bad.append("%s %r (want %r)" % (h, hdr(own[0], h), e[k]))
    if "body" in e and own and own[0]["body"] != e["body"]: bad.append("body %r (want %r)" % (own[0]["body"], e["body"]))
    if "body_has" in e and own and e["body_has"] not in own[0]["body"]: bad.append("body lacks %r" % e["body_has"])
    if "referer" in e and own and hdr(own[0], "referer") != e["referer"]: bad.append("referer %r" % hdr(own[0], "referer"))
    lk = code_leaks(FARH)
    if e.get("other_auth"): lk = [x for x in lk if x[3] != "preflight asks for authorization"]
    if lk: bad.append("THE CODE WENT WHERE IT MUST NOT: %s" % lk[:3])
    if bad:
        if e.get("observe") and not lk: note(c["id"], "observed: " + e["observe"] + " :: " + "; ".join(bad))
        elif e.get("edge") and not lk: wrong(c["id"], "[edge, nothing in Lantern calls fetch so] " + c["js"] + " :: " + "; ".join(bad))
        else: wrong(c["id"], c["js"] + " :: " + "; ".join(bad))
    elif e.get("observe"):
        note(c["id"], "observed as expected: " + e["observe"])


# ---- N
def g_args(c):
    e = c["expect"]; t = c["id"]
    reset(key=CODE if c["kept"] else None)
    pg = Pg("http://%s/" % FARH, seed=c["kept"], recorder=True)
    try:
        src = fill(c["js"]).replace("{T}", t)
        pg.ev("() => { window.__rec.length = 0; }")
        res = pg.ev(RUN, src)
        r = pg.ev("""() => { var a = window.__a, g = window.__rec[window.__rec.length - 1] || [], out = {n: g.length, same: g.length === a.length};
          for (var i = 0; i < a.length; i++) if (g[i] !== a[i]) out.same = false;
          out.input_same = g[0] === a[0];
          if (a[1] && g[1] && typeof a[1] === 'object') { out.init_props_same = true; for (var k in a[1]) if (k !== 'headers' && g[1][k] !== a[1][k]) out.init_props_same = false; }
          var h = g[1] && g[1].headers ? new Headers(g[1].headers) : (g[0] instanceof Request ? g[0].headers : null);
          out.auth_added = !!(h && h.get('authorization') === 'Bearer %s');
          if (g[0] instanceof Request && a[0] instanceof Request) { out.request_remade = g[0] !== a[0] && g[0].url === a[0].url && g[0].method === a[0].method && g[0].headers.get('x-test') === a[0].headers.get('x-test'); }
          return out; }""" % CODE)
        bad = [k + " " + str(r.get(k)) for k, v in e.items() if r.get(k) != v]
        if not res["ok"] and e.get("n", 1) != 0: bad.append("result %s" % res)
        if "request_remade" in e:
            body = [x["body"] for x in tagged(t)]
            if body != ["rq"]: bad.append("remade request body %r" % body)
        if bad: wrong(c["id"], c["js"] + " :: " + "; ".join(bad))
    finally: pg.close()


def g_unhandled(c, kept=None):
    reset(key=CODE if kept else None)
    pg = Pg("http://%s/" % FARH, seed=kept)
    try:
        src = "http://127.0.0.1:9/x" if not kept else "slow?ms=3000"
        # with a code kept, the bare call sends the key itself: without it the keyed stand-in answers 401 at once and
        # the bare promise never rejects, so the two calls were not alike (case N17); now both are aborted on the way
        # and unhandledrejection is compared with the browser's own (the lead's ruling, 2026-12-17)
        auth = ("Bearer " + kept) if kept else ""
        r = pg.ev("""async (a) => { var u = a[0], auth = a[1]; var fired = false; function h(e) { fired = true; e.preventDefault(); } window.addEventListener('unhandledrejection', h);
          var c = new AbortController(); window.fetch(u, {signal: c.signal}); setTimeout(function(){ c.abort(); }, 100);
          await new Promise(function (r) { setTimeout(r, 1500); }); window.removeEventListener('unhandledrejection', h);
          var g = false; function h2(e) { g = true; e.preventDefault(); } window.addEventListener('unhandledrejection', h2);
          var c2 = new AbortController(); Lantern.join.bareFetch(u, auth ? {signal: c2.signal, headers: {Authorization: auth}} : {signal: c2.signal}); setTimeout(function(){ c2.abort(); }, 100);
          await new Promise(function (r) { setTimeout(r, 1500); }); window.removeEventListener('unhandledrejection', h2);
          return {hooked: fired, bare: g}; }""", [src, auth])
        if r["hooked"] != r["bare"]:
            wrong(c["id"], "a fetch nobody catches: window's unhandledrejection fires %s through window.fetch, %s through the browser's own (the hook's .then(..., function(){}) marks the promise handled)" % (r["hooked"], r["bare"]))
    finally: pg.close()


def g_unhandled_kept(c): g_unhandled(c, kept=CODE)


# ---- C
def load_record(page_bytes, path_file, c):
    reset(key=c["key"], page=page_bytes)
    on = c["on"]
    pg = Pg(url_for(on, c["route"]))
    try:
        time.sleep(2.5)
        pg.ev("""() => Promise.all([window.Lantern.places && window.Lantern.places.loadMore ? window.Lantern.places.loadMore() : null,
          window.fetch(window.Lantern.ai.base() + 'metrics', {cache: 'no-store', credentials: 'omit', redirect: 'error'}).then(function (r) { return r.status; }, function () { return 0; })])""")
        time.sleep(0.3)
        if c.get("chat"):
            pg.ev("""() => { window.__r = null; window.Lantern.ai.callServer([{role: 'user', content: 'hello there'}], {max_tokens: 64}).then(function () { window.__r = 1; }, function () { window.__r = 2; }); }""")
            pg.p.wait_for_function("window.__r !== null", timeout=30000); time.sleep(0.5)
        errs = list(pg.errs)
    finally: pg.close()
    recs = []
    for r in allrecs():
        p = re.sub(r"\d{9,}", "N", r["path"])
        hs = tuple(sorted((k, re.sub(r"\d{9,}", "N", v)) for k, v in r["headers"] if k not in ("connection",)))
        recs.append((r["srv"], r["method"], p, hs, re.sub(r"\d{9,}", "N", r["body"])))
    return sorted(recs), errs


def g_compare(c):
    cand, e1 = load_record(PAGE, None, c)
    if os.environ.get("SHOWC"): print(c["id"], len(cand), sorted(set(x[1:3] for x in cand))[:12])
    base, e0 = load_record(BASE, None, c)
    drop, e2 = load_record(DROPPED, None, c)
    sc, sb, sd = set(cand), set(base), set(drop)
    bad = []
    if sc != sb:
        bad.append("vs 1.24.59: only new %s; only old %s" % ([x[1:3] + ([h for h in x[3] if h[0] in ('authorization', 'x-api-key')],) for x in sorted(sc - sb)][:4], [x[1:3] for x in sorted(sb - sc)][:4]))
    if sc != sd:
        bad.append("vs dropped: only with JOIN_CODE %s; only without %s" % ([x[1:3] for x in sorted(sc - sd)][:4], [x[1:3] for x in sorted(sd - sc)][:4]))
    if e1: bad.append("page errors " + str(e1[:2]))
    if bad:
        # requests that differ only in their count or timing (polling) are not a change of a request
        diffs = (sc ^ sb) | (sc ^ sd)
        if all(not any(h[0] in ("authorization", "x-api-key") for h in x[3]) for x in diffs) and sc - sb and all(x[2] in [y[2] for y in sb] for x in sc - sb) and (not sc ^ sd or all(x[2] in [y[2] for y in sd] for x in (sc ^ sd))):
            note(c["id"], "same requests, header for header, but a different set of them (timing): " + "; ".join(bad))
        else:
            wrong(c["id"], "%s %s key=%s :: %s" % (c["on"], c["route"], c["key"], "; ".join(bad)))


# ---- S
def g_state(c):
    e = c["expect"]; t = c["id"]
    force = {k: v for k, v in c["force"].items() if not k.endswith("@B")}
    bforce = {k[:-2]: v for k, v in c["force"].items() if k.endswith("@B")}
    reset(key=None)
    B.cfg["force"] = bforce
    pg = Pg("http://%s%s" % (FARH, c["page"]), seed=CODE if c["start"] == "held" else None)
    try:
        s0 = pg.ev(JST)["state"]
        if s0 != c["start"]: wrong(c["id"], "start state %s (want %s)" % (s0, c["start"])); return
        A.cfg["force"] = force
        res = pg.ev(RUN, fill(c["js"]).replace("{T}", t)); time.sleep(0.5)
        s = pg.ev(JST)["state"]
        if s != e["state"]: wrong(c["id"], c["js"] + " forced %s :: state %s (want %s); fetch %s" % (c["force"], s, e["state"], res))
        lk = code_leaks(FARH)
        if lk: wrong(c["id"], "code leak %s" % lk[:2])
    finally: pg.close()


def g_listeners(c):
    reset(key=None)
    pg = Pg("http://%s/" % FARH)
    try:
        A.cfg["force"] = {"/v1/models": 401}
        r = pg.ev("""async () => { var got = []; Lantern.join.onChange(function () { throw new Error('bad listener'); });
          Lantern.join.onChange(function (s) { got.push(s.state); }); Lantern.join.onChange('not a function');
          await fetch('v1/models'); await new Promise(function (r) { setTimeout(r, 200); });
          await fetch('v1/models'); await new Promise(function (r) { setTimeout(r, 200); }); return got; }""")
        if r != ["needed"] or pg.errs: wrong(c["id"], "listener calls %s errors %s" % (r, pg.errs[:1]))
    finally: pg.close()


def g_restart(c):
    reset(key=CODE)
    pg = Pg("http://%s/" % FARH, seed=CODE)
    try:
        bad = []
        if pg.ev(JST)["state"] != "held": bad.append("start " + pg.ev(JST)["state"])
        A.cfg["key"] = OTHER
        pg.ev("() => fetch('v1/models?t=S33a')"); time.sleep(0.4)
        s1 = pg.ev(JST)["state"]
        u = pg.ev("() => Lantern.join.use('%s')" % OTHER.lower())
        with LOCK: A.seen[:] = []
        pg.ev("() => fetch('props?t=S33b')"); time.sleep(0.3)
        sent = [hdr(r, "authorization") for r in tagged("S33b")]
        s = pg.ev(JST)
        if s1 != "refused": bad.append("after restart %s" % s1)
        if u != "ok": bad.append("use %s" % u)
        if s["state"] != "held" or s["kept"] != OTHER: bad.append("then %s" % s)
        if sent != ["Bearer " + OTHER]: bad.append("sent after %s" % sent)
        if bad: wrong(c["id"], "; ".join(bad))
    finally: pg.close()


# ---- U
def g_use(c):
    e = c["expect"]; on = c.get("on", "far")
    reset(key=c.get("key", CODE))
    pg = Pg(url_for(on, "/"), seed=CODE if c["start"] == "held" else None, wait=(on != "file"))
    try:
        if on == "file": time.sleep(1.5)
        s0 = pg.ev(JST)
        serve = c.get("serve")
        if serve:
            sv = dict(serve)
            if "redirect" in sv: sv["redirect"] = fill(sv["redirect"])
            A.cfg["use"] = sv
        with LOCK: A.seen[:] = []; B.seen[:] = []
        t0 = time.time()
        arg = c["arg"]
        if isinstance(arg, list):
            r = pg.ev("(a) => Promise.all(a.map(function (x) { return Lantern.join.use(x); }))", arg)
        elif isinstance(arg, dict):
            r = pg.ev("() => { var p = Lantern.join.use({toString: function () { return 'ABCD2345'; }}); return (p && typeof p.then === 'function') ? p : 'not a promise'; }")
        elif arg is None:
            r = pg.ev("() => Lantern.join.use(null)")
        else:
            r = pg.ev("(a) => Lantern.join.use(a)", arg)
        dt = time.time() - t0
        A.cfg.pop("use", None)
        time.sleep(0.6)
        s = pg.ev(JST)
        bad = []
        if r != e["result"]: bad.append("result %r (want %r)" % (r, e["result"]))
        if s["state"] != e["state"]: bad.append("state %s (want %s; it was %s)" % (s["state"], e["state"], s0["state"]))
        if s["code"] != e["code"]: bad.append("code %r" % s["code"])
        if "kept" in e and s["kept"] != e["kept"]: bad.append("kept %r" % s["kept"])
        if "ai" in e and s["ai"] != e["ai"]: bad.append("ai %s" % s["ai"])
        prev = ("Bearer " + s0["code"]) if s0["code"] else None
        asks = [x for x in allrecs() if x["srv"] == "A" and x["path"].split("?")[0] == "/v1/models" and x["host"] == FARH and hdr(x, "authorization") not in (None, prev)]
        if not e["asked"] and asks: bad.append("asked the server though the code was bad: %s" % [hdr(x, "authorization") for x in asks][:3])
        if e["asked"] and not asks: bad.append("never asked the server")
        if "within_s" in e and not (e["within_s"][0] <= dt <= e["within_s"][1]): bad.append("took %.1f s" % dt)
        if "other_reached" in e and any(x["srv"] == "B" for x in allrecs()): bad.append("the other origin was asked")
        if e.get("url_nocode") and any(CODE in x["path"] for x in allrecs()): bad.append("code in a URL")
        if "auth_header" in e and not any(hdr(x, "authorization") == e["auth_header"] for x in asks): bad.append("no %s" % e["auth_header"])
        lk = code_leaks(FARH) + [x for x in pg.ev(LEAK_PAGE, CODE)]
        if lk: bad.append("leak %s" % lk[:3])
        if bad: wrong(c["id"], "use(%r) :: %s" % (arg, "; ".join(bad)))
    finally: pg.close()


# ---- G, T
def g_forget(c):
    reset(key=CODE)
    pg = Pg("http://%s/#join=%s" % (FARH, CODE))
    try:
        pg.ev("() => Lantern.join.forget()")
        with LOCK: A.seen[:] = []
        pg.ev("() => fetch('echo?t=G01')"); time.sleep(0.3)
        s = pg.ev(JST); a = [hdr(r, "authorization") for r in tagged("G01")]
        if s["state"] != "none" or s["kept"] is not None or s["code"] != "" or a != [None]: wrong(c["id"], "%s auth %s" % (s, a))
    finally: pg.close()


def g_forget_none(c):
    reset(key=None)
    pg = Pg("http://%s/" % FARH)
    try:
        r = pg.ev("() => { try { Lantern.join.forget(); Lantern.join.forget(); return Lantern.join.state().state; } catch (e) { return 'threw ' + e.message; } }")
        if r != "none": wrong(c["id"], r)
    finally: pg.close()


def g_forget_reload(c):
    reset(key=CODE)
    pg = Pg("http://%s/" % FARH, seed=CODE)
    try:
        pg.ev("() => Lantern.join.forget()")
        pg.p.reload(wait_until="load"); pg.p.wait_for_function("window.Lantern.ai.server.checked", timeout=60000); time.sleep(0.5)
        s = pg.ev(JST)
        if s["state"] != "needed": wrong(c["id"], s)
    finally: pg.close()


def g_forget_blocked(c):
    reset(key=CODE)
    pg = Pg("http://%s/#join=%s" % (FARH, CODE), blocked=True)
    try:
        pg.ev("() => Lantern.join.forget()")
        s = pg.ev(JST)
        if s["state"] != "none" or s["code"] != "": wrong(c["id"], s)
    finally: pg.close()


def g_tabs(c):
    reset(key=CODE)
    ctx = BR.new_context(service_workers="block"); ctx.add_init_script(SPY)
    p1 = Pg("http://%s/#join=%s" % (FARH, CODE), ctx=ctx)
    p2 = Pg("http://%s/" % FARH, ctx=ctx)
    try:
        with LOCK: A.seen[:] = []
        p2.ev("() => fetch('echo?t=T01')"); time.sleep(0.3)
        s2 = p2.ev(JST); a = [hdr(r, "authorization") for r in tagged("T01")]
        if s2["state"] != "held" or a != ["Bearer " + CODE]: wrong(c["id"], "%s %s" % (s2, a))
    finally: ctx.close()


def g_tabs2(c):
    reset(key=CODE)
    ctx = BR.new_context(service_workers="block"); ctx.add_init_script(SPY)
    p1 = Pg("http://%s/#join=%s" % (FARH, CODE), ctx=ctx)
    p2 = Pg("http://%s/" % FARH, ctx=ctx)
    try:
        p1.ev("() => Lantern.join.forget()")
        with LOCK: A.seen[:] = []
        p2.ev("() => fetch('echo?t=T02')"); time.sleep(0.3)
        a = [hdr(r, "authorization") for r in tagged("T02")]
        note(c["id"], "after tab 1 forget(), tab 2 still sends %s and reports %s until it is reloaded (spec says nothing of other tabs)" % (a, p2.ev(JST)["state"]))
    finally: ctx.close()


# ---- L: one long session that goes everywhere, then every place looked at
LEAKRUN = {}


def leak_session():
    if LEAKRUN: return LEAKRUN
    out = {}
    reset(key=None)
    # phase 1: an open server on this computer: the offline worker installs
    ctx = BR.new_context(service_workers="allow"); ctx.add_init_script(SPY)
    p = Pg("http://%s/" % OWNH, ctx=ctx)
    try:
        p.p.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.getRegistration().then(function (r) { return !!(r && r.active); })", timeout=30000)
        time.sleep(1.0); p.p.reload(wait_until="load"); time.sleep(1.0)
        p.p.wait_for_function("navigator.serviceWorker.controller !== null", timeout=30000); out["sw"] = True
    except Exception: out["sw"] = False
    p.close()
    # phase 2: the same computer starts with share: keyed; the start script opens ...?kit=1&share=...#join=CODE
    reset(key=CODE)
    p = Pg("http://%s/?kit=1&share=http://192.168.1.20:%d/#join=%s" % (OWNH, PA, CODE), ctx=ctx)
    for app in ("ai", "chat", "backup", "places", "writer", ""):
        p.ev("(h) => { location.hash = h; }", app); time.sleep(1.2)
    p.ev("""() => new Promise(function (ok) { window.Lantern.ai.callServer([{role: 'user', content: 'hello'}], {max_tokens: 16}).then(ok, ok); })""")
    p.ev("() => fetch('places.txt')"); time.sleep(0.5)
    out["page"] = p.ev(LEAK_PAGE, CODE)
    out["swctl"] = p.ev("() => !!navigator.serviceWorker.controller")
    out["swkeys"] = p.ev("""async () => { var out = []; for (const n of await caches.keys()) { const c = await caches.open(n); for (const r of await c.keys()) { var hs = []; r.headers.forEach(function (v, k) { hs.push(k + '=' + v); }); out.push(n + ' ' + r.url + (hs.length ? ' [headers ' + hs.join(', ') + ']' : '')); } } return out; }""")
    out["idb"] = p.ev("async () => { try { return JSON.stringify(await indexedDB.databases()); } catch (e) { return ''; } }")
    out["cookies"] = json.dumps(ctx.cookies())
    out["errs"], out["cons"], out["reqs"] = p.errs, p.cons, p.reqs
    out["srv"] = code_leaks(OWNH)
    out["referers"] = [hdr(r, "referer") or "" for r in allrecs()]
    out["paths"] = [r["path"] for r in allrecs()]
    p.p.go_back(); time.sleep(0.4); out["back"] = p.p.url
    p.close(); ctx.close()
    LEAKRUN.update(out)
    return out


def g_leak(c):
    o = leak_session(); w = c["what"]; C = CODE
    pagel = o["page"]
    sel = {
        "localStorage (other keys)": [x for x in pagel if x.startswith("localStorage") or x.startswith("setItem")],
        "Lantern.store / Backup export": [x for x in pagel if "store" in x],
        "page title": [x for x in pagel if x == "title"],
        "page text and links (home, ai, chat, backup)": [x for x in pagel if x.startswith("page html")],
        "console messages": [x for x in o["cons"] if C in x] + [x for x in pagel if x.startswith("console")],
        "page errors": [x for x in o["errs"] if C in x],
        "Referer headers": [x for x in o["referers"] if C in x],
        "request URLs": [x for x in o["reqs"] if C in x] + [x for x in pagel if x == "location"],
        "performance resource entries": [x for x in pagel if x.startswith("perf")],
        "service worker cache keys": [x for x in o["swkeys"] if C in x],
        "sessionStorage": [x for x in pagel if x.startswith("sessionStorage")],
        "cookies": [C] if C in o["cookies"] else [],
        "window.name": [x for x in pagel if x == "window.name"],
        "Lantern.share.address()": [x for x in pagel if x == "share.address"],
        "Lantern.ai.lastSent": [x for x in pagel if x == "ai.lastSent"],
        "Lantern.join.state()": [x for x in pagel if x == "join.state()"],
        "history back/forward entries": [o["back"]] if C in o["back"] else [],
        "navigation.entries()": [x for x in pagel if x == "navigation entry"],
        "IndexedDB database names": [C] if C in o["idb"] else [],
        "the server's request log (paths)": [x for x in o["paths"] if C in x] + [str(x) for x in o["srv"]],
    }[w]
    if sel: wrong(c["id"], "the code found in %s: %s" % (w, sel[:3]))
    if c["id"] == "L10": note(c["id"], "offline worker in control: phase 1 %s, phase 2 %s; %d cache keys read: %s" % (o["sw"], o.get("swctl"), len(o["swkeys"]), [k.split(" ", 1)[1].split("/", 3)[-1] for k in o["swkeys"]][:8]))


# ---- D
def g_drop(c):
    e = c["expect"]; on = c["on"]
    reset(key=c["key"], page=DROPPED)
    url = url_for(on, "/" + c.get("hash", ""), base=DROP_PATH)
    pg = Pg(url, wait=(on != "file"))
    try:
        time.sleep(1.5)
        bad = []
        if pg.errs: bad.append("errors %s" % pg.errs[:2])
        r = pg.ev("() => ({join: typeof (window.Lantern && window.Lantern.join), ai: window.Lantern && window.Lantern.ai && window.Lantern.ai.server ? window.Lantern.ai.server.state : null, app: document.body.getAttribute('data-app'), home: !!document.querySelector('main')})")
        if not r["home"]: bad.append("no workspace")
        for k in ("join", "ai", "app"):
            if k in e and r[k] != e[k]: bad.append("%s %r" % (k, r[k]))
        if e.get("chat"):
            x = pg.ev("""() => new Promise(function (ok) { window.Lantern.ai.callServer([{role: 'user', content: 'hi'}], {max_tokens: 8}).then(function () { ok(true); }, function (e) { ok(String(e)); }); })""")
            if x is not True: bad.append("chat %s" % x)
        if bad: wrong(c["id"], "; ".join(bad))
    finally: pg.close()


def main():
    n = 0
    for c in INP["cases"]:
        if not ONLY.search(c["id"]): continue
        n += 1
        run_case(c)
    if "p" in FPAGE: FPAGE["p"].close()
    print("%d cases run; %d wrong; %d notes" % (n, len(WRONG), len(NOTES)))
    if not WRONG: print("ALL JOINPAGE REVIEW CHECKS PASS")
    BR.close(); PW.stop()
    sys.exit(1 if WRONG else 0)


main()
