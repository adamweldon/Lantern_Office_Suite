#!/usr/bin/env python3
"""review2_share_1258.py -- second review of SHARE_ADDRESS (a1/a2), SHARE_CARD (c1/c2) and AI_QUEUE_VIEW (r1/r2),
agent/orders/2026-12-14-remote/spec.md. Written by a reviewer who did not write the modules nor saw their first review.
Every check holds what is RIGHT by the order; a check that fails today is a finding.

Stand-ins (Python, threads), opened by headless Chromium through Playwright; --host-resolver-rules gives them names:
  host    the kit's llama-server on this computer: the page, /props, /health, /v1/models, /metrics, /v1/chat/completions
  box     a computer at a .local address on the Wi-Fi (lantern-box.local): /v1/models, configurable
  gone    a host that serves the page and is then stopped (a refused connection)

  P. SHARE_CARD's confirmation: slow, wrong, odd, redirected, CORS-less answers; each order of the three answers;
     render twice; the section taken away; a hidden page; 20 renders; what is sent to an address given by a stranger.
  A. SHARE_ADDRESS: 200+ values run through the module's own text with a fake window.location, 15 also in the page.
  Q. AI_QUEUE_VIEW: overlapping calls that succeed and fail in each order; how Chromium words each network failure;
     a reply cut in the middle; a host that is stopped; counts written in odd ways; screenshots of the line.
Usage: python3 review2_share_1258.py   (LANTERN_PAGE=<html> for another page; REVIEW_SHOTS=<dir> for the pictures)
"""
import base64, itertools, json, os, re, sys, threading, time, urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get("LANTERN_ROOT") or (os.path.dirname(HERE) if os.path.exists(os.path.join(os.path.dirname(HERE), "src", "lantern.inner.html"))
                                           else "/home/claude/lantern_office_suite")
PAGE = open(os.environ.get("LANTERN_PAGE") or os.path.join(ROOT, "site", "index.html"), "rb").read()
SHOTS = os.environ.get("REVIEW_SHOTS") or "/tmp/rev2-p"
os.makedirs(SHOTS, exist_ok=True)
FAILS = []
NOTES = []
T0 = time.time()
MODEL = "Qwen3.5-4B-Q4_K_M.gguf"


def check(name, ok, detail=""):
    print(("ok   " if ok else "FAIL ") + name + ("" if ok or detail == "" else " -- got: " + str(detail)[:600]), flush=True)
    if not ok:
        FAILS.append(name)


def note(t):
    print("note " + t, flush=True)


def metrics_text(p, d, nl="\n", pv=None, dv=None):
    return ("# HELP llamacpp:prompt_tokens_total Number of prompt tokens processed.%s# TYPE llamacpp:prompt_tokens_total counter%sllamacpp:prompt_tokens_total 4711%s"
            "# HELP llamacpp:requests_processing Number of requests processing.%s# TYPE llamacpp:requests_processing gauge%sllamacpp:requests_processing %s%s"
            "# HELP llamacpp:requests_deferred Number of requests deferred.%s# TYPE llamacpp:requests_deferred gauge%sllamacpp:requests_deferred %s%s"
            % (nl, nl, nl, nl, nl, pv if pv is not None else p, nl, nl, nl, dv if dv is not None else d, nl))


class Stand(object):
    """One stand-in computer. cfg[path] = {status, body, delay, cors, location, ctype, cut}; POST bodies carry their own orders."""

    def __init__(self, page=None, close_all=False):
        self.cfg, self.log, self.lock, self.page, self.close_all = {}, [], threading.Lock(), page, close_all
        self.reset()
        st = self

        class H(BaseHTTPRequestHandler):
            protocol_version = "HTTP/1.1"

            def log_message(self, *a):
                pass

            def out(self, code, body, ctype="application/json", cors=True, extra=None, cut=None):
                b = body if isinstance(body, bytes) else body.encode("utf-8")
                self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(b)))
                self.send_header("Cache-Control", "no-store")
                if cors is True: self.send_header("Access-Control-Allow-Origin", "*")
                elif cors: self.send_header("Access-Control-Allow-Origin", cors)
                for k, v in (extra or {}).items(): self.send_header(k, v)
                if st.close_all: self.send_header("Connection", "close"); self.close_connection = True
                self.end_headers()
                if cut is not None:
                    self.wfile.write(b[:cut]); self.wfile.flush()
                    try: self.connection.shutdown(2)
                    except Exception: pass
                    self.close_connection = True
                    return
                self.wfile.write(b)

            def note(self, method):
                with st.lock:
                    st.log.append({"t": time.time(), "m": method, "path": self.path, "host": self.headers.get("Host"), "origin": self.headers.get("Origin"),
                                   "cookie": self.headers.get("Cookie"), "referer": self.headers.get("Referer"), "auth": self.headers.get("Authorization")})

            def do_GET(self):
                self.note("GET")
                p = self.path.split("?")[0]
                if p in ("/", "/index.html") and st.page is not None: return self.out(200, st.page, "text/html; charset=utf-8")
                c = st.cfg.get(p)
                if c is None:
                    if p == "/drop":
                        time.sleep(0.3)
                        try: self.connection.shutdown(2)
                        except Exception: pass
                        self.close_connection = True; return
                    if p == "/half": return self.out(200, '{"a": "' + "x" * 400 + '"}', cut=20)
                    if p == "/nocors": return self.out(200, "{}", cors=False)
                    return self.out(404, "{}")
                if c.get("delay"): time.sleep(c["delay"])
                if c.get("location"): return self.out(c.get("status", 302), "", "text/plain", extra={"Location": c["location"]})
                return self.out(c.get("status", 200), c.get("body", ""), c.get("ctype", "application/json"), cors=c.get("cors", True))

            def do_POST(self):
                self.note("POST")
                n = int(self.headers.get("Content-Length") or 0); raw = self.rfile.read(n).decode("utf-8", "replace")
                m = re.search(r"DO=(\w+) WAIT=([0-9.]+)", raw)
                do, wait = (m.group(1), float(m.group(2))) if m else ("ok", 0.0)
                time.sleep(wait)
                if do == "drop":
                    try: self.connection.shutdown(2)
                    except Exception: pass
                    self.close_connection = True; return
                if do == "e500": return self.out(500, '{"error":{"code":500,"message":"stand-in failure","type":"server_error"}}')
                if do == "e503": return self.out(503, '{"error":{"code":503,"message":"Loading model","type":"unavailable_error"}}')
                body = json.dumps({"choices": [{"message": {"role": "assistant", "content": "Stand-in reply."}, "finish_reason": "stop"}], "usage": {"prompt_tokens": 5, "completion_tokens": 3}})
                if do == "cut": return self.out(200, body, cut=25)
                return self.out(200, body)

        class S(ThreadingHTTPServer):
            def handle_error(self, request, client_address):
                pass
        self.srv = S(("127.0.0.1", 0), H); self.srv.daemon_threads = True
        self.port = self.srv.server_address[1]
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()

    def reset(self, models=MODEL, metrics=(0, 0)):
        self.cfg = {"/props": {"body": json.dumps({"modalities": {"vision": False, "audio": False}})}, "/health": {"body": '{"status":"ok"}'}}
        if models is not None: self.cfg["/v1/models"] = {"body": json.dumps({"object": "list", "data": [{"id": models, "object": "model"}]})}
        if metrics is not None: self.cfg["/metrics"] = {"body": metrics_text(*metrics), "ctype": "text/plain; version=0.0.4"}
        with self.lock: self.log = []

    def got(self, path=None):
        with self.lock: return [e for e in self.log if path is None or e["path"].split("?")[0] == path]

    def stop(self):
        self.srv.shutdown(); self.srv.server_close()


HOST = Stand(page=PAGE)
BOX = Stand()
GONE = Stand(page=PAGE, close_all=True)
OWN = "http://127.0.0.1:%d/" % HOST.port
FAR = "http://lantern-host.test:%d/" % HOST.port
BOXA = "http://lantern-box.local:%d/" % BOX.port
SELFA = "http://lantern-self.local:%d/" % HOST.port      # the sharing computer under its own .local name
NOT = "Lantern could not confirm the sharing address from this page, so it is not shown. Use the address in Lantern’s start window."
CHECKING = "Checking the address..."
S_GONE = "The shared computer does not answer. It may be asleep, switched off, or on another network. Ask whoever runs it, then send your question again."
S_DARK = "Your question was not answered: the screen went off or the page was put away while it waited. Send it again."


def say(P, D):
    q = "1 question" if P == 1 else "%d questions" % P
    if D >= 1: return "The shared computer is answering %s now, and %s. Yours may be one of those waiting." % (q, "1 more is waiting its turn" if D == 1 else "%d more are waiting their turn" % D)
    if P >= 2: return "The shared computer is answering %d questions at once, so each comes more slowly." % P
    return ""


RENDER = """(k) => { var p = (window.Lantern.aiPanels || []).filter(function (x) { return x && x.id === 'share'; })[0]; if (!p) return false;
  var d = document.createElement('div'); d.id = 'rv-' + k; document.body.appendChild(d); d.__t0 = Date.now(); window['__t0' + k] = Date.now(); p.render(d); return true; }"""
READ = """(k) => { var d = document.getElementById('rv-' + k); if (!d) return null; var c = d.querySelector('canvas[data-share-qr]'); var big = d.querySelector('p[style]');
  return {text: d.textContent.replace(/\\s+/g, ' ').trim(), big: big ? big.textContent : null, png: c ? c.toDataURL('image/png') : null, w: c ? c.width : 0, h: c ? c.height : 0,
    canvases: d.querySelectorAll('canvas').length, ps: d.querySelectorAll('p').length, ms: Date.now() - window['__t0' + k]}; }"""


def qr_read(png):
    try:
        import cv2, numpy as np
    except ImportError:
        return "NO-OPENCV"
    img = cv2.imdecode(np.frombuffer(base64.b64decode(png.split(",", 1)[1]), np.uint8), cv2.IMREAD_GRAYSCALE)
    img = cv2.resize(img, None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST)
    return cv2.QRCodeDetector().detectAndDecode(img)[0]


# ------------------------------------------------------------------ A. the address rule, as the order states it
def rule_address(page_proto, page_host, search):
    if page_proto != "http:" or page_host not in ("127.0.0.1", "localhost", "[::1]"): return ""
    v = None
    for part in search.lstrip("?").split("&"):
        if part.startswith("share="): v = part[6:]; break
    if v is None: return ""
    try: v = urllib.parse.unquote(v, errors="strict")
    except Exception: return ""
    m = re.fullmatch(r"http://([^/:@?#\s]+)(?::([0-9]+))?/?", v)
    if not m: return ""
    host, port = m.group(1), m.group(2)
    if port is not None and (not re.fullmatch(r"[1-9][0-9]*", port) or int(port) > 65535): return ""
    labels = host.split(".")
    if all(re.fullmatch(r"[0-9]+", x) for x in labels):
        if len(labels) != 4 or any(not re.fullmatch(r"0|[1-9][0-9]*", x) or int(x) > 255 for x in labels): return ""
        a, b = int(labels[0]), int(labels[1])
        if not (a == 10 or (a == 172 and 16 <= b <= 31) or (a == 192 and b == 168) or (a == 169 and b == 254)): return ""
    else:
        if len(host) > 253 or len(labels) < 2 or labels[-1].lower() != "local": return ""
        if any(not re.fullmatch(r"[A-Za-z0-9-]{1,63}", x) for x in labels): return ""
    return "http://" + host + (":" + port if port else "") + "/"


def address_values():
    V = []
    for n in range(2, 9):
        V.append("http://" + ".".join(["h%d" % i for i in range(n - 1)]) + ".local:8080/")
    for h in ["123.local", "1.local", "0.local", "1.2.local", "1.2.3.local", "1.2.3.4.local", "10.0.0.1.local", "192.168.1.1.local", "8.8.8.8.local",
              "a1.2b.local", "1a.local", "007.local", "1-2.local", "-a.local", "a-.local", "a.-b.local", "--.local", "xn--bcher-kva.local", "xn--.local",
              "MY-MAC.LOCAL", "My-Mac.Local", "local", "LOCAL", ".local", "a..local", "a.local.", "a.local..", "a.localx", "a.xlocal", "a.local.com",
              "a_b.local", "a b.local", "a%20b.local", "bücher.local", "a.local:", "[::1]", "[fe80::1]", "fe80::1", "a.b.c.d.e.f.g.local"]:
        V.append("http://" + h + "/")
        V.append("http://" + h + ":8080/")
    V += ["http://" + "a" * 63 + ".local/", "http://" + "a" * 64 + ".local/", "http://b." + "a" * 63 + ".local/"]
    lab = "abcdefghij" * 6 + "abc"   # 63
    for total in (247, 248, 249, 250, 251, 252, 253, 254, 255):
        body = total - len(".local")
        parts, left = [], body
        while left > 0:
            take = min(63, left if not parts else left - 1)
            if parts: left -= 1
            if take <= 0: break
            parts.append(lab[:take]); left -= take
        h = ".".join(parts) + ".local"
        V.append("http://" + h + "/")
    for h in ["1.2.3", "10.0.0", "192.168.1", "10.0.0.1.2", "192.168.1.1.1", "10.0.0.01", "010.0.0.1", "10.00.0.1", "10.0.0.256", "10.0.0.255", "10.0.0.0",
              "10.255.255.255", "9.255.255.255", "11.0.0.0", "172.15.255.255", "172.16.0.0", "172.31.255.255", "172.32.0.0", "192.167.255.255", "192.168.0.0",
              "192.168.255.255", "192.169.0.0", "169.254.0.0", "169.254.255.255", "169.253.255.255", "169.255.0.0", "127.0.0.1", "127.1.2.3", "0.0.0.0",
              "255.255.255.255", "100.64.0.1", "224.0.0.251", "1.2.3.4", "8.8.8.8", "10.1", "10", "4294967295", "0x0a.0.0.1", "10.0.0.1e0", "1e1.0.0.1"]:
        V.append("http://" + h + "/")
    for p in ["0", "00", "01", "1", "80", "8080", "08080", "65535", "65536", "99999", "100000", "", "-1", "+80", "8080a", " 8080", "8080 "]:
        V.append("http://192.168.1.20:" + p + "/")
        V.append("http://box.local:" + p)
    V += ["http://192.168.1.20//", "http://192.168.1.20/ ", " http://192.168.1.20/", "HTTP://192.168.1.20/", "http:/192.168.1.20/", "http://192.168.1.20/?",
          "http://192.168.1.20/#", "http://u@192.168.1.20/", "http://192.168.1.20%2F", "http%3A%2F%2Fbox.local%3A8080%2F", "http%253A%252F%252Fbox.local%2F",
          "http://box.local:8080/%", "%E0%A4%A", "http://box.local\\", "http://box.local/\n", "http://box.local/\t"]
    return V


# ------------------------------------------------------------------ the browser
def main():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        br = pw.chromium.launch(args=["--host-resolver-rules=MAP lantern-host.test 127.0.0.1, MAP lantern-box.local 127.0.0.1, MAP lantern-self.local 127.0.0.1, "
                                      "MAP gone-host.test 127.0.0.1, MAP no-such-host.test ~NOTFOUND"])
        ctx = br.new_context(viewport={"width": 1100, "height": 800})
        ctx.add_cookies([{"name": "secret", "value": "s1", "domain": "lantern-box.local", "path": "/"}, {"name": "own", "value": "o1", "domain": "127.0.0.1", "path": "/"}])
        errs = []

        def open_page(url, vp=None, wait_server=True):
            pg = ctx.new_page()
            if vp: pg.set_viewport_size({"width": vp[0], "height": vp[1]})
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.goto(url, wait_until="load", timeout=120000)
            if wait_server:
                pg.wait_for_function("window.Lantern && window.Lantern.ai && window.Lantern.ai.server && window.Lantern.ai.server.checked", timeout=120000)
            return pg

        k = [0]

        def card(pg, settle=3.4, before=None):
            k[0] += 1; key = str(k[0])
            pg.evaluate(RENDER, key)
            if before: before(key)
            end = time.time() + settle
            first_done = None
            while time.time() < end:
                r = pg.evaluate(READ, key)
                if r and r["text"] != CHECKING and first_done is None: first_done = r["ms"]
                time.sleep(0.1)
            r = pg.evaluate(READ, key) or {}
            r["done_ms"] = first_done
            return r

        def shown_ok(r, addr):
            return r.get("big") == addr and r.get("png") is not None and NOT not in r.get("text", "")

        def refused_ok(r):
            return r.get("text") == NOT and r.get("png") is None and "http://" not in r.get("text", "")

        # ============================================================ P. SHARE_CARD
        HOST.reset(); BOX.reset()
        pg = open_page(OWN + "?share=" + urllib.parse.quote(BOXA, safe=""))
        check("P0. the page takes the address of the box (a .local name with a port)", pg.evaluate("window.Lantern.share.address()") == BOXA)
        HOST.reset(); BOX.reset()
        r = card(pg)
        check("P1. right setup (own /metrics 200, both v1/models the same id): the address is shown, within 1 s (%s ms)" % r.get("done_ms"),
              shown_ok(r, BOXA) and r.get("done_ms") is not None and r["done_ms"] < 1000, r.get("text"))
        dec = qr_read(r["png"]) if r.get("png") else None
        check("P2. ...its QR code reads back as exactly the text shown (%r)" % dec, dec == r.get("big") == BOXA and r.get("w") >= 150 and r.get("w") == r.get("h"), [dec, r.get("big"), r.get("w")])
        check("P3. ...one canvas, the address once, the three sentences", r.get("canvases") == 1 and r.get("text", "").count(BOXA) == 1 and
              "Other phones, tablets and computers on this Wi-Fi" in r["text"] and "do not type names or medical details" in r["text"] and "Keep this computer awake" in r["text"], r.get("text"))
        mine = HOST.got(); theirs = BOX.got()
        check("P4. one render asks exactly three things: own /metrics, own /v1/models, the address's /v1/models (all GET)",
              sorted(e["path"] for e in mine if e["path"] in ("/metrics", "/v1/models")) == ["/metrics", "/v1/models"] and [e["path"] for e in theirs] == ["/v1/models"]
              and all(e["m"] == "GET" for e in theirs), [[e["path"] for e in mine], [e["path"] for e in theirs]])
        check("P5. what the address is sent: no cookie, no Authorization, no query of this page in a Referer",
              all(not e["cookie"] and not e["auth"] and (not e["referer"] or "share" not in e["referer"]) for e in theirs), theirs)
        note("the address's /v1/models came with Origin %r and Referer %r" % (theirs[0]["origin"] if theirs else None, theirs[0]["referer"] if theirs else None))

        def case(name, box=None, host=None, want="refused", settle=3.4):
            HOST.reset(); BOX.reset()
            for p, c in (box or {}).items(): BOX.cfg[p] = c
            for p, c in (host or {}).items(): HOST.cfg[p] = c
            r = card(pg, settle)
            okk = shown_ok(r, BOXA) if want == "shown" else refused_ok(r)
            check(name + (" -> address shown" if want == "shown" else " -> not shown, the fixed sentence"), okk, [r.get("text"), r.get("done_ms")])
            return r

        J = lambda o: {"body": json.dumps(o)}
        case("P6. the address answers in 2.0 s", box={"/v1/models": dict(J({"data": [{"id": MODEL}]}), delay=2.0)}, want="shown")
        case("P7. the address answers in 2.3 s (inside the 2.5 s limit)", box={"/v1/models": dict(J({"data": [{"id": MODEL}]}), delay=2.3)}, want="shown")
        case("P8. the address answers in 2.7 s (past the limit)", box={"/v1/models": dict(J({"data": [{"id": MODEL}]}), delay=2.7)})
        r = case("P9. the address never answers (30 s)", box={"/v1/models": dict(J({"data": [{"id": MODEL}]}), delay=30)})
        check("P9b. ...and that is said by 3 s (%s ms)" % r.get("done_ms"), r.get("done_ms") is not None and r["done_ms"] <= 3000, r.get("done_ms"))
        for i, (what, body) in enumerate([("not JSON", "<html>hello</html>"), ("an empty list", '{"data": []}'), ("data[0].id empty", '{"data": [{"id": ""}]}'),
                                          ("data[0].id a number", '{"data": [{"id": 5}]}'), ("data[0].id an object", '{"data": [{"id": {"a": 1}}]}'),
                                          ("no data", '{}'), ("data an object", '{"data": {"id": "%s"}}' % MODEL), ("null", "null"),
                                          ("the id in other capitals", '{"data": [{"id": "%s"}]}' % MODEL.lower()),
                                          ("the id with a space after", '{"data": [{"id": "%s "}]}' % MODEL), ("a 200 with no body", "")]):
            case("P10.%d the address answers 200 with %s" % (i + 1, what), box={"/v1/models": {"body": body}})
        case("P11. the address redirects to the sharing computer's own /v1/models", box={"/v1/models": {"location": OWN + "v1/models"}})
        case("P12. the address redirects elsewhere (a 301 to another host)", box={"/v1/models": {"status": 301, "location": "http://no-such-host.test/v1/models"}})
        case("P13. the address answers with no CORS header (a real llama-server sends one)", box={"/v1/models": dict(J({"data": [{"id": MODEL}]}), cors=False)})
        case("P14. the address allows another origin only", box={"/v1/models": dict(J({"data": [{"id": MODEL}]}), cors="http://example.test")})
        case("P15. the address answers 500", box={"/v1/models": {"status": 500, "body": "{}"}})
        case("P16. own /metrics 200 with an empty body (it answered 200)", host={"/metrics": {"body": "", "ctype": "text/plain"}}, want="shown")
        for code in (404, 501, 500, 503):
            case("P17. own /metrics answers %d" % code, host={"/metrics": {"status": code, "body": "{}"}})
        case("P18. own /metrics answers in 2.7 s", host={"/metrics": dict(body=metrics_text(0, 0), delay=2.7)})
        case("P19. own /metrics answers in 2.0 s", host={"/metrics": dict(body=metrics_text(0, 0), delay=2.0)}, want="shown")
        case("P20. own /v1/models answers 500", host={"/v1/models": {"status": 500, "body": "{}"}})
        case("P21. own and the address both give the id \"\"", host={"/v1/models": {"body": '{"data":[{"id":""}]}'}}, box={"/v1/models": {"body": '{"data":[{"id":""}]}'}})
        case("P22. the address gives another model", box={"/v1/models": {"body": '{"data":[{"id":"Some-Other.gguf"}]}'}})
        for perm in itertools.permutations([0.2, 0.9, 1.6]):
            dm, db, dh = perm
            case("P23. the three answers in the order of delays metrics %.1f, address %.1f, own models %.1f" % perm,
                 host={"/metrics": dict(body=metrics_text(0, 0), delay=dm), "/v1/models": dict(J({"data": [{"id": MODEL}]}), delay=dh)},
                 box={"/v1/models": dict(J({"data": [{"id": MODEL}]}), delay=db)}, want="shown")
        # render twice into the same element at once, and again while the first waits
        HOST.reset(); BOX.reset(); BOX.cfg["/v1/models"] = dict(J({"data": [{"id": MODEL}]}), delay=1.0)
        r = card(pg, 2.6, before=lambda key: (time.sleep(0.3), pg.evaluate("(k) => { var p = window.Lantern.aiPanels.filter(function (x) { return x.id === 'share'; })[0]; p.render(document.getElementById('rv-' + k)); p.render(document.getElementById('rv-' + k)); }", key)))
        check("P24. render() three times into one element while the first waits: one address, one code, no 'Checking' left", shown_ok(r, BOXA) and r.get("canvases") == 1 and r["text"].count(BOXA) == 1 and CHECKING not in r["text"], r.get("text"))
        HOST.reset(); BOX.reset(); BOX.cfg["/v1/models"] = dict(J({"data": [{"id": MODEL}]}), delay=1.0)
        r = card(pg, 2.4, before=lambda key: (time.sleep(0.2), pg.evaluate("(k) => { var d = document.getElementById('rv-' + k); d.remove(); window.__gone = d; }", key)))
        txt = pg.evaluate("() => window.__gone.textContent")
        check("P25. the section's element taken away before the answers: nothing written into it after", txt == CHECKING, txt)
        # a newer state in the same element: first render waits on a slow right answer, then the address stops answering rightly and render is called again
        HOST.reset(); BOX.reset(); BOX.cfg["/v1/models"] = dict(J({"data": [{"id": MODEL}]}), delay=1.6)

        def flip(key):
            time.sleep(0.3)
            BOX.cfg["/v1/models"] = {"body": '{"data":[{"id":"Some-Other.gguf"}]}'}
            pg.evaluate("(k) => { var p = window.Lantern.aiPanels.filter(function (x) { return x.id === 'share'; })[0], d = document.getElementById('rv-' + k); d.textContent = ''; p.render(d); }", key)
        r = card(pg, 3.0, before=flip)
        note("render again into the same element while the first waits, the newer answer refused and the older right: the element ends %s (AI_APP always gives a fresh element, so this is not reachable there)"
             % ("SHOWING the address (the older answer painted last)" if shown_ok(r, BOXA) else "refused" if refused_ok(r) else repr(r.get("text"))[:80]))
        # a hidden page
        HOST.reset(); BOX.reset()
        pg.evaluate("() => { Object.defineProperty(document, 'hidden', {get: function () { return true; }, configurable: true}); Object.defineProperty(document, 'visibilityState', {get: function () { return 'hidden'; }, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); }")
        r = card(pg)
        check("P26. a hidden page (as Chromium reports one) still confirms and shows the address", shown_ok(r, BOXA), r.get("text"))
        pg.evaluate("() => { delete document.hidden; delete document.visibilityState; }")
        # 20 renders
        HOST.reset(); BOX.reset()
        for i in range(20): pg.evaluate(RENDER, "x%d" % i)
        time.sleep(1.5)
        nb, nh = len(BOX.got("/v1/models")), len(HOST.got("/v1/models")) + len(HOST.got("/metrics"))
        check("P27. 20 renders ask the address 20 times and this computer 40 (three each, no more): %d and %d" % (nb, nh), nb == 20 and nh == 40, [nb, nh])
        pg.close()
        # the sharing computer under its own .local name, and the same box without a port (port 80 if this machine lets us bind it)
        HOST.reset()
        pg = open_page(OWN + "?share=" + SELFA)
        r = card(pg)
        dec = qr_read(r["png"]) if r.get("png") else None
        check("P28. the sharing computer under its own .local name: shown, and the code reads back as it (%r)" % dec, shown_ok(r, SELFA) and dec == SELFA, [r.get("text"), dec])
        pg.close()
        HOST.reset()
        pg = open_page(OWN + "?share=" + urllib.parse.quote("http://lantern-box.local/", safe=""))
        r = card(pg, 3.2)
        check("P29. an address with no port where nothing answers on port 80: not shown", refused_ok(r), r.get("text"))
        pg.close()
        # the stranger's link: what does merely opening the section send, and to whom
        HOST.reset(); BOX.reset(); BOX.cfg["/v1/models"] = {"body": '{"data":[{"id":"Some-Other.gguf"}]}'}
        pg = open_page(OWN + "?share=" + urllib.parse.quote(BOXA, safe=""))
        before = len(BOX.got())
        time.sleep(1.0)
        check("P30. a link with share= sends nothing to that address until the AI tile's section is drawn", len(BOX.got()) == before == 0, BOX.got())
        pg.evaluate("() => { if (window.Lantern.open) window.Lantern.open('ai'); else location.hash = '#ai'; }")
        time.sleep(3.2)
        sent = BOX.got()
        txt = pg.evaluate("() => { var h = Array.prototype.filter.call(document.querySelectorAll('h3'), function (x) { return /Share this computer/.test(x.textContent); })[0]; return h ? h.parentNode.textContent : null; }")
        check("P31. opening the AI tile with a stranger's share= (another computer): one GET of /v1/models to it, no cookie, and the tile shows the fixed sentence, not the address",
              len(sent) == 1 and sent[0]["path"] == "/v1/models" and not sent[0]["cookie"] and txt is not None and NOT in txt and BOXA not in txt, [len(sent), txt and txt[:200]])
        pg.close()
        # what a stranger on the Wi-Fi needs: a server at a private address that copies this computer's model id, with CORS
        HOST.reset(); BOX.reset()
        pg = open_page(OWN + "?share=" + urllib.parse.quote(BOXA, safe=""))
        r = card(pg)
        note("ANOTHER computer that copies this computer's model id (readable by anyone on the Wi-Fi at <host>/v1/models) and sends CORS is %s"
             % ("SHOWN as this computer's address" if shown_ok(r, BOXA) else "refused"))
        pg.close()

        # ============================================================ A. SHARE_ADDRESS
        src = PAGE.decode("utf-8")
        a, b = src.index("// MODULE: SHARE_ADDRESS - START"), src.index("// MODULE: SHARE_ADDRESS - END")
        mod = src[a:b]
        pg = open_page("about:blank", wait_server=False)
        vals = address_values()
        forms = []
        for v in vals:
            forms.append(("?share=" + v.replace("&", "%26").replace("#", "%23"), v))
            if all(ch not in v for ch in "%\n\t "): forms.append(("?share=" + urllib.parse.quote(v, safe=""), v))
        forms += [("?share=http://192.168.1.20/&share=http://10.0.0.1/", ""), ("?share=http://8.8.8.8/&share=http://10.0.0.1/", ""), ("?x=1&share=http://10.0.0.1/", ""),
                  ("?xshare=http://10.0.0.1/", ""), ("?share", ""), ("?share=", ""), ("?SHARE=http://10.0.0.1/", "")]
        pages = [("http:", "127.0.0.1"), ("http:", "localhost"), ("http:", "[::1]"), ("https:", "127.0.0.1"), ("http:", "192.168.1.20"), ("file:", "")]
        runs = []
        for s, _v in forms: runs.append(("http:", "127.0.0.1", s))
        for pr, h in pages: runs.append((pr, h, "?share=http://10.0.0.1:8080/"))
        got = pg.evaluate("""([mod, runs]) => runs.map(function (r) { var w = {Lantern: {}, location: {protocol: r[0], hostname: r[1], search: r[2], href: r[0] + '//' + r[1] + '/' + r[2]}};
            try { (new Function('window', mod))(w); return w.Lantern.share ? w.Lantern.share.address() : 'NO-EXPORT'; } catch (e) { return 'THROW ' + e.message; } })""", [mod, runs])
        bad = []
        for (pr, h, s), g in zip(runs, got):
            want = rule_address(pr, h, s)
            if g != want: bad.append((pr, h, s[:90], "want", want[:60], "got", g[:60]))
        check("A1. %d values of share= (%d distinct) on 6 kinds of page: the module gives what the order says for each" % (len(runs), len(set(vals))), not bad, bad[:8])
        if bad: print("     all %d differences:\n" % len(bad) + "\n".join("       " + repr(x) for x in bad), flush=True)
        pg.close()
        worst = ["http://1.2.3.4.local/", "http://10.0.0.1.local:8080/", "http://a.b.c.d.e.f.g.local/", "http://MY-MAC.LOCAL:8080/", "http://-a.local/",
                 "http://" + "a" * 63 + ".local/", "http://" + "a" * 64 + ".local/", "http://a.local./", "http://10.0.0.01/", "http://10.0.0/", "http://10.0.0.1.2/",
                 "http://192.168.1.20:08080/", "http://192.168.1.20:0/", "http://172.32.0.0/", "http://0x0a.0.0.1/"]
        pg = open_page("about:blank", wait_server=False)
        bad = []
        for w in worst:
            pg.goto(OWN + "?share=" + urllib.parse.quote(w, safe=""), wait_until="load", timeout=120000)
            g = pg.evaluate("window.Lantern.share.address()")
            want = rule_address("http:", "127.0.0.1", "?share=" + urllib.parse.quote(w, safe=""))
            if g != want: bad.append((w, want, g))
        check("A2. 15 of the hardest values again in the real page: the same as the order", not bad, bad)
        pg.close()

        # ============================================================ Q. AI_QUEUE_VIEW
        HOST.reset(metrics=(2, 3))
        pg = open_page(FAR)
        pg.evaluate("""() => { window.__tl = []; window.__res = {}; var t0 = Date.now();
            var obs = new MutationObserver(function () { var el = document.getElementById('lantern-ai-queue'); var on = el && el.style.display !== 'none' ? el.textContent : '';
              var last = window.__tl.length ? window.__tl[window.__tl.length - 1][1] : null; if (on !== last) window.__tl.push([Date.now(), on]); });
            obs.observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true}); }""")
        CALL = """([id, how, wait, abortAt]) => { var ac = abortAt ? new AbortController() : null; window.__res[id] = {t0: Date.now()};
            if (ac) setTimeout(function () { ac.abort(); }, abortAt);
            window.Lantern.ai.callServer([{role: 'user', content: 'Q ' + id + ' DO=' + how + ' WAIT=' + wait}], {max_tokens: 32, signal: ac ? ac.signal : undefined}).then(
              function () { window.__res[id].ok = true; window.__res[id].t1 = Date.now(); },
              function (e) { var r = window.__res[id]; r.ok = false; r.t1 = Date.now(); r.name = e && e.name; r.msg = String(e && e.message); r.te = e instanceof TypeError; }); }"""

        def line_now():
            return pg.evaluate("() => { var el = document.getElementById('lantern-ai-queue'); return el && el.style.display !== 'none' ? el.textContent : ''; }")

        def scenario(name, calls, want_end, gap=0.15):
            pg.evaluate("() => { window.__tl = []; }")
            for cid, how, wait in calls:
                pg.evaluate(CALL, [cid, how, wait, 0]); time.sleep(gap)
            pg.wait_for_function("(ids) => ids.every(function (i) { return window.__res[i] && window.__res[i].t1; })", arg=[c[0] for c in calls], timeout=40000)
            time.sleep(0.4)
            res = pg.evaluate("(ids) => ids.map(function (i) { var r = window.__res[i]; return [i, r.ok, r.name, (r.t1 - r.t0)]; })", [c[0] for c in calls])
            order = [x[0] + ("+" if x[1] else "x") for x in sorted(res, key=lambda x: pg.evaluate("(i) => window.__res[i].t1", x[0]))]
            got = line_now()
            check("%s (settled in the order %s): the line ends %s" % (name, " ".join(order), repr(want_end[:40]) if want_end else "empty"), got == want_end, [got[:90], res])
            return order

        scenario("Q1. A dropped by the host, then B answered", [("a1", "drop", 0.6), ("b1", "ok", 5.0)], "")
        scenario("Q2. A answered, then B dropped by the host", [("a2", "ok", 1.0), ("b2", "drop", 3.0)], S_GONE)
        scenario("Q3. A dropped, then B refused by the host with 500 (the host DID answer last: 'does not answer' is untrue)", [("a3", "drop", 0.6), ("b3", "e500", 5.0)], "")
        scenario("Q4. A dropped, then B told 503 'loading' by the host (it answered: 'does not answer' is untrue)", [("a4", "drop", 0.6), ("b4", "e503", 5.0)], "")
        scenario("Q5. A 500, then B dropped", [("a5", "e500", 0.6), ("b5", "drop", 4.0)], S_GONE)
        scenario("Q6. three: A dropped, B answered, C dropped", [("a6", "drop", 0.4), ("b6", "ok", 2.5), ("c6", "drop", 5.0)], S_GONE)
        scenario("Q7. three: A answered, B dropped, C answered", [("a7", "ok", 0.6), ("b7", "drop", 1.5), ("c7", "ok", 6.0)], "")
        scenario("Q8. a reply cut in the middle of its body (the host went away while sending)", [("a8", "cut", 1.0)], S_GONE)
        pg.evaluate("() => { window.__tl = []; }")
        pg.evaluate(CALL, ["ab", "ok", 6.0, 1800])
        pg.wait_for_function("() => window.__res.ab && window.__res.ab.t1", timeout=20000)
        time.sleep(0.3)
        rab = pg.evaluate("() => window.__res.ab")
        check("Q9. a call Lantern aborts at 1.8 s (%s): nothing said after it" % rab.get("name"), rab.get("ok") is False and line_now() == "", [rab, line_now()])
        # how Chromium words each failure (fetch made by the page itself)
        words = pg.evaluate("""([closed, box]) => { function f(u, o) { return fetch(u, o).then(function (r) { return r.text().then(function () { return 'ok'; }); })
              .then(function (x) { return {ok: x}; }, function (e) { return {name: e && e.name, msg: String(e && e.message), te: e instanceof TypeError}; }); }
            var ac = new AbortController(); setTimeout(function () { ac.abort(); }, 300);
            return Promise.all([f(closed), f('http://no-such-host.test/'), f(location.origin + '/drop'), f(location.origin + '/half'), f(location.origin + '/drop', {signal: ac.signal}), f(box + 'nocors')]); }""",
                            ["http://127.0.0.1:9/", BOXA])
        kinds = ["refused connection", "DNS failure", "dropped connection", "dropped mid-body", "aborted fetch", "CORS failure"]

        def net(w):
            m = w.get("msg") or ""
            return bool(w.get("te")) and (m in ("Failed to fetch", "NetworkError when attempting to fetch resource.", "Load failed") or re.search("network", m, re.I) is not None)
        for kd, w in zip(kinds, words): note("Chromium, %s: %s %r -> the module's test says %s" % (kd, w.get("name"), w.get("msg"), "network failure" if net(w) else "not network"))
        check("Q10. each way the host can be gone (refused, DNS, dropped, cut mid-body) is a network failure by the order's test; Lantern's own abort is not",
              all(net(w) for w in words[:4]) and not net(words[4]), words)
        # counts written in odd ways
        W23 = say(2, 3)
        forms_c = [("'2' and '3'", metrics_text(2, 3), W23), ("'02' and '03' (whole numbers of digits)", metrics_text(0, 0, pv="02", dv="03"), W23),
                   ("'2 ' and '3 '", metrics_text(0, 0, pv="2 ", dv="3 "), W23), ("CRLF lines", metrics_text(2, 3, nl="\r\n"), W23),
                   ("'+2'", metrics_text(0, 0, pv="+2", dv="3"), ""), ("a timestamp after the value (Prometheus allows it)", metrics_text(0, 0, pv="2 1700000000000", dv="3 1700000000000"), W23),
                   ("'2.0'", metrics_text(0, 0, pv="2.0", dv="3"), ""), ("labels {slot=\"0 1\"}", metrics_text(0, 0).replace("llamacpp:requests_processing 0", "llamacpp:requests_processing{slot=\"0 1\"} 2").replace("llamacpp:requests_deferred 0", "llamacpp:requests_deferred 3"), W23),
                   ("tabs between name and value", metrics_text(0, 0, pv="", dv="").replace("requests_processing \n", "requests_processing\t2\n").replace("requests_deferred \n", "requests_deferred\t3\n"), W23)]
        for i, (what, body, want) in enumerate(forms_c):
            HOST.cfg["/metrics"] = {"body": body, "ctype": "text/plain"}
            pg.evaluate(CALL, ["m%d" % i, "ok", 2.4, 0])
            time.sleep(2.0)
            mid = line_now()
            pg.wait_for_function("(i) => window.__res[i] && window.__res[i].t1", arg="m%d" % i, timeout=20000)
            check("Q11.%d counts written as %s: the line says %s" % (i + 1, what, repr(want[:50]) if want else "nothing"), mid == want, mid)
        HOST.cfg["/metrics"] = {"body": metrics_text(2, 3) + "llamacpp:requests_processing 7\nllamacpp:requests_deferred 9\n", "ctype": "text/plain"}
        pg.evaluate(CALL, ["dup", "ok", 2.4, 0]); time.sleep(2.0); mid = line_now()
        pg.wait_for_function("() => window.__res.dup && window.__res.dup.t1", timeout=20000)
        note("two lines of each name (2,3 then 7,9; Prometheus calls that invalid): the line said %r" % mid)
        # screenshots: home and Chat, phone and desktop
        HOST.cfg["/metrics"] = {"body": metrics_text(2, 3), "ctype": "text/plain"}
        pg.close()
        for vp in ((360, 640), (1100, 800)):
            for where in ("", "#chat"):
                p2 = open_page(FAR + where, vp=vp)
                p2.evaluate("() => { window.Lantern.ai.callServer([{role: 'user', content: 'Q shot DO=ok WAIT=5'}], {max_tokens: 16}); }")
                time.sleep(2.3)
                info = p2.evaluate("""() => { var el = document.getElementById('lantern-ai-queue'); if (!el || el.style.display === 'none') return null; var r = el.getBoundingClientRect();
                    var under = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).filter(function (x) { return x !== el; })[0];
                    var hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                    return {rect: [r.left, r.top, r.right, r.bottom], pe: getComputedStyle(el).pointerEvents, hit_is_line: hit === el,
                      under: under ? (under.tagName + '.' + (under.className || '') + ' ' + (under.textContent || '').trim().slice(0, 40)) : null, w: innerWidth}; }""")
                fn = os.path.join(SHOTS, "queue_%dx%d_%s.png" % (vp[0], vp[1], "chat" if where else "home"))
                p2.screenshot(path=fn)
                check("Q12. %dx%d %s: the line shows, within the width, and taps pass through it (under it: %s)" % (vp[0], vp[1], "Chat" if where else "home", info and info["under"]),
                      info is not None and info["pe"] == "none" and not info["hit_is_line"] and info["rect"][0] >= 0 and info["rect"][2] <= info["w"], info)
                if vp[0] == 360:
                    wd = info and (info["rect"][2] - info["rect"][0])
                    check("Q12b. 360x640 %s: the line may use the screen's width (its own max-width is 92vw), not half of it: %s px of %d, %s px tall" % ("Chat" if where else "home", wd and round(wd), vp[0], info and round(info["rect"][3] - info["rect"][1])),
                          info is not None and wd >= 0.8 * vp[0], info)
                time.sleep(3.2); p2.close()
        # the host stops: the page's own server refuses
        pg = open_page("http://gone-host.test:%d/" % GONE.port)
        GONE.stop()
        pg.evaluate("() => { window.__r = null; window.Lantern.ai.callServer([{role: 'user', content: 'Q gone'}], {max_tokens: 16}).then(function () { window.__r = {ok: true}; }, function (e) { window.__r = {ok: false, name: e.name, msg: String(e.message)}; }); }")
        pg.wait_for_function("() => window.__r", timeout=20000)
        time.sleep(0.3)
        rr = pg.evaluate("() => window.__r")
        check("Q13. the computer that served the page is switched off (refused): the call fails (%s) and the line says it does not answer" % rr.get("msg"), rr.get("ok") is False and line_now_of(pg) == S_GONE, [rr, line_now_of(pg)])
        pg.close()
        check("no page error in any page", not errs, errs[:3])
        br.close()


def line_now_of(pg):
    return pg.evaluate("() => { var el = document.getElementById('lantern-ai-queue'); return el && el.style.display !== 'none' ? el.textContent : ''; }")


main()
for s in (HOST, BOX):
    try: s.stop()
    except Exception: pass
print("(%.0f s)" % (time.time() - T0))
print("SHARE REVIEW 2 CHECKS FAILED: %d" % len(FAILS) if FAILS else "ALL SHARE REVIEW 2 CHECKS PASS")
sys.exit(1 if FAILS else 0)
