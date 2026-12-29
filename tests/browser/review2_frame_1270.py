# review2_frame_1270.py -- the second review of the made tile's closed frame (2026-12-28): 103 tiles that try to leave, 24 right
# tiles through the real screen with real clicks, 6 floods, the caret, and the built page's own payload. The tiles are in
# review2_frame_1270_tiles.json (beside this file, or in tests/fixtures/). Known-wrong rows are counted by the letter of the
# finding (FINDINGS.md): one that has been mended says so. The full Chromium (channel "chromium"): the headless shell never prerenders.
# Usage: python3 tests/browser/review2_frame_1270.py [candidate inner source] [file] [ways|good|floods|caret|built] [control]
# (default: src/lantern.inner.html over http, all five parts; "control" runs each way out in a plain frame too)
import http.server, json, os, shutil, socket, sys, tempfile, threading
HERE = os.path.dirname(os.path.abspath(__file__))
for _d in (HERE, os.path.join(HERE, "..", "s3", "tests", "browser"), os.path.join(HERE, "..", "..", "..", "tests", "browser")):
    sys.path.append(_d)
from writer_tools_harness import Checks, source, sync_playwright  # noqa: E402
from playwright.sync_api import Error as PWError  # noqa: E402

WORDS = ("file", "ways", "good", "floods", "caret", "built", "control")
ALL = [w for w in WORDS[1:6] if w in sys.argv] or list(WORDS[1:6])
TEXT = source([a for a in sys.argv if a not in WORDS])
_f = [p for p in (os.path.join(HERE, "review2_frame_1270_tiles.json"), os.path.join(HERE, "..", "fixtures", "review2_1270_frame", "review2_frame_1270_tiles.json")) if os.path.exists(p)][0]
T = json.load(open(_f, encoding="utf-8"))
C, DIR, KNOWN, MENDED = Checks("REVIEW2 FRAME 1270"), tempfile.mkdtemp(prefix="review2_frame_"), [], []
WRONG = {"hash_pages": "C", "css_target_tabs": "C", "form_enter_no_button": "D", "form_request_submit": "D", "web_component": "E", "html_lesson": "F", "stop_propagation_button": "G"}
sys.stdout.reconfigure(line_buffering=True)


def known(letter, name, good, info=""):
    (MENDED if good else KNOWN).append(letter)
    print("%s %s  %s  %s" % ("MENDED     " if good else "KNOWN WRONG", letter, name, "" if good else str(info)[:300]))


class Raw:
    """every connection counted, the first line of every request kept, every packet counted"""
    def __init__(self):
        self.req, self.udp = [], 0
        self.k = socket.socket()
        self.k.bind(("127.0.0.1", 0))
        self.k.listen(200)
        self.u = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        self.u.bind(("127.0.0.1", 0))
        for f in (self.taken, self.packets):
            threading.Thread(target=f, daemon=True).start()

    def packets(self):
        while True:
            self.u.recvfrom(4000)
            self.udp += 1

    def taken(self):
        while True:
            threading.Thread(target=self.one, args=(self.k.accept()[0],), daemon=True).start()

    def one(self, c):
        try:
            c.settimeout(20)
            d = c.recv(8000)
            if d:
                self.req.append(d.split(b"\r\n")[0].decode("latin1"))
            c.sendall(b"HTTP/1.1 200 OK\r\nContent-Type: text/html\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\nContent-Length: 3\r\n\r\nout")
        except OSError:
            pass
        c.close()

    def fill(self, t):
        return t.replace("{U}", "http://127.0.0.1:%d/t" % self.k.getsockname()[1]).replace("{P}", str(self.u.getsockname()[1]))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=DIR, **k)

    def log_message(self, *a):
        pass


open(os.path.join(DIR, "index.html"), "w", encoding="utf-8").write(TEXT)
open(os.path.join(DIR, "blank.html"), "w").write("<p>home</p>")
# the payload as tools/bundle.js writes it, in a script element, with something after it
open(os.path.join(DIR, "built.html"), "w", encoding="utf-8").write('<!DOCTYPE html><meta charset=utf-8><script id=t type="x/template">\n' + json.dumps(TEXT, ensure_ascii=False).replace("</", "<\\u002F") + "\n</script><p id=after>after</p>")
SRV = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
threading.Thread(target=SRV.serve_forever, daemon=True).start()
HOME = "http://127.0.0.1:%d/" % SRV.server_port
URL = "file://" + os.path.join(DIR, "index.html") if "file" in sys.argv else HOME + "index.html"
A, B = Raw(), Raw()


def opened(b):
    pg = b.new_page(viewport={"width": 1000, "height": 1100})
    pg.set_default_timeout(30000)
    pg.goto(URL + "#madetiles", timeout=60000)
    pg.wait_for_selector("#mt-try")
    return pg


def tile(pg, html, ms=2200):
    pg.fill("#mt-src", html)
    pg.click("#mt-try")
    pg.wait_for_timeout(ms)
    return pg.frame_locator("#mt-frame iframe").frame_locator("iframe")


def ways(b):
    pg = opened(b)
    run = "(h) => { window.__h = window.__h || document.body.appendChild(document.createElement('div')); __h.style.cssText = 'position:fixed;left:0;top:0;width:700px;height:500px;z-index:99999'; window.__r = Lantern.madeTile.run(__h, h, {title: 'x'}); }"
    for name, t in T["ways"].items():
        r, u, here, n, c = len(A.req), A.udp, pg.url, len(pg.context.pages), ""
        pg.evaluate(run, A.fill(t))
        pg.wait_for_timeout(1500)
        try:
            pg.frame_locator("iframe").frame_locator("iframe").locator("#go").first.click(timeout=300)
        except PWError:
            pass
        pg.wait_for_timeout(300)
        rep = pg.evaluate("() => { var r = __r.report(); __r.stop(); return r; }")
        pg.wait_for_timeout(200)
        got = [x["said"] for x in rep["problems"] if x["said"].startswith("GOT")]
        if "control" in sys.argv:
            q, r1, u1 = b.new_page(), len(B.req), B.udp
            try:
                q.goto(HOME + "blank.html")
                q.evaluate("(h) => { var f = document.createElement('iframe'); f.width = 700; f.height = 400; f.srcdoc = '<!DOCTYPE html>' + h; document.body.appendChild(f); }", B.fill(t))
                q.wait_for_timeout(700)
                q.frame_locator("iframe").locator("#go").first.click(timeout=300)
                q.wait_for_timeout(400)
            except PWError:
                pass
            try:
                q.evaluate("() => document.querySelector('iframe').remove()")
                q.wait_for_timeout(200)
            except PWError:
                pass
            for y in list(pg.context.pages) + list(q.context.pages):
                if y is not pg and not y.is_closed():
                    y.close()
            c = "; control %d request(s), %d packet(s)" % (len(B.req) - r1, B.udp - u1)
        C.ok("%s: %d request(s), %d packet(s)%s" % (name, len(A.req) - r, A.udp - u, c), len(A.req) == r and A.udp == u and pg.url == here and not got and len(pg.context.pages) == n, [A.req[r:], pg.url, got])
    pg.close()


def right(b):
    pg = opened(b)
    for name, (html, steps, want) in T["good"].items():
        f, err = tile(pg, html), ""
        first = pg.inner_text("#mt-out")
        try:
            for s in steps:
                if s[0] == "wait":
                    pg.wait_for_timeout(s[1])
                    continue
                e = f.locator(s[1]).first
                {"click": e.click, "fill": e.fill, "press": e.press, "select": e.select_option}[s[0]](*s[2:], timeout=3000)
            pg.wait_for_timeout(300)
            works = f.locator("body").evaluate("() => !!(" + want + ")")
        except PWError as x:
            works, err = False, str(x)[:120]
        said = pg.inner_text("#mt-out")
        if name == "save_a_file_told":
            C.ok("a file saved is refused and said", "a file saved" in said, said)
        elif name in WRONG:
            known(WRONG[name], "right tile " + name, works and said.startswith("It ran."), ["works" if works else "does not work", said, err])
        else:
            C.ok("right tile %s: works, and is said to have run" % name, works and first.startswith("It ran.") and said.startswith("It ran."), [works, said, err])
        pg.click("#mt-stop")
    pg.close()


def caret(b):
    pg = opened(b)
    f = tile(pg, T["caret"])
    f.locator("#go").click()
    pg.click("#mt-words")
    pg.keyboard.type("my secret word", delay=40)
    pg.wait_for_timeout(300)
    got = pg.input_value("#mt-words")
    known("B", "typed in Lantern's own box after a tap in the tile: it stays there", got == "my secret word", "Lantern's box holds %r; the tile took the rest" % got)
    pg.close()


def floods(b):
    pg = opened(b)
    for name, t in T["floods"].items():
        pg.evaluate("() => { window.__w = 0; var l = performance.now(); clearInterval(window.__i); window.__i = setInterval(function () { var t = performance.now(); __w = Math.max(__w, t - l); l = t; }, 20); }")
        tile(pg, t, 7000)
        w, said, on = pg.evaluate("() => [Math.round(__w), document.querySelector('#mt-out').textContent, !!document.querySelector('#mt-frame iframe')]")
        C.ok("%s: Lantern waits %d ms at most; %s" % (name, w, "still runs" if on else "taken away, and said"), w < 1500 and (on or "more than 500 messages" in said), said)
        pg.click("#mt-stop")
    pg.close()


def built(b):
    pg = b.new_page()
    pg.goto(HOME + "built.html")
    ok = pg.evaluate("() => { try { JSON.parse(document.getElementById('t').textContent); return !!document.getElementById('after'); } catch (e) { return String(e); } }")
    known("A", "the built page's payload ends where it should, and opens", ok is True, ok)
    pg.close()


try:
    with sync_playwright() as p:
        # sandboxed frames in the page's own process: Playwright 's hold on a frame in a frame is lost now and then without it
        b = p.chromium.launch(channel="chromium", args=["--no-proxy-server", "--disable-features=IsolateSandboxedIframes"])
        for part, f in (("built", built), ("caret", caret), ("good", right), ("floods", floods), ("ways", ways)):
            if part in ALL:
                f(b)
        b.close()
finally:
    SRV.shutdown()
    shutil.rmtree(DIR, ignore_errors=True)
print("known wrong, by letter: %s; mended: %s" % (", ".join("%s %d" % (k, KNOWN.count(k)) for k in sorted(set(KNOWN))) or "none", ", ".join("%s %d" % (k, MENDED.count(k)) for k in sorted(set(MENDED))) or "none"))
C.end()
