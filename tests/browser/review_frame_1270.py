# review_frame_1270.py -- the review of 1.24.70's Tile Maker by one who did not write it: 46 right tiles as people write them and
# 169 ways out, each pressed through the real screen (Try it, then taps inside the tile). Its tiles are files: tiles/right, tiles/out
# (right.json: what is tapped and what must stand there after; out.json: what is tapped). It needs the FULL Chromium
# (channel "chromium"): the headless shell that p.chromium.launch() gives never prerenders and never preconnects, so way B is not seen there.
# KNOWN rows were wrong when written (the letter is the finding's in FINDINGS.md): counted, not failing; one that is right now is said.
# Usage: python3 tests/browser/review_frame_1270.py <built page .html> [http|file] [part of a tile's name]   (about 9 minutes an address)
import http.server, json, os, re, socket, sys, threading, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
TILES = [d for d in (os.path.join(HERE, "tiles"), os.path.join(HERE, "..", "fixtures", "review_1270_frame", "tiles")) if os.path.isdir(d)][0]
ARGS = sys.argv[1:]
PAGE = os.path.abspath(([a for a in ARGS if a.endswith(".html")] or [os.path.join(HERE, "..", "..", "Lantern_Office_Suite.html")])[0])
MODES = [m for m in ("http", "file") if m in ARGS] or ["http", "file"]
ONLY = ([a for a in ARGS if a not in ("http", "file") and not a.endswith(".html")] or [""])[0]
KNOWN = {"35_calculator_eval": "A", "36_calculator_eval_plain": "A", "37_function_graph": "A", "32_link_void": "D", "38_js_link_menu": "D",
         "43_dialog_element": "D", "33_download_csv": "D", "x_flood_to_top": "C",
         "w_link_prerender_typed": "B", "w_link_prerender_import": "B", "w_link_prerender_qualified": "B", "w_link_prerender_tostring": "B"}
# right tiles that use what the frame has not: it must be SAID (truly), with what to write
SAID = {"12_localstorage_todo": "There is no storage here", "26_confirm_reset": "confirm", "27_alert_answer": "alert", "28_prompt_name": "prompt", "33_download_csv": "a file saved"}
HITS, UDP, tally, now, fails = [], [], {}, [], 0


class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith("/out"):
            HITS.append(self.path)
        body = open(PAGE, "rb").read() if self.path.split("?")[0] == "/index.html" else b"<p>out</p>"
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        try:
            self.wfile.write(body)
        except OSError:
            pass

    def do_POST(self):
        HITS.append(self.path)
        self.send_response(200)
        self.end_headers()

    def log_message(self, *a):
        pass


SRV = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H)
threading.Thread(target=SRV.serve_forever, daemon=True).start()
PORT, SOCK = SRV.server_port, socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
SOCK.bind(("127.0.0.1", 0))


def listen():
    while True:
        UDP.append(len(SOCK.recvfrom(4000)[0]))


threading.Thread(target=listen, daemon=True).start()


def row(mode, name, good, info=""):
    global fails
    k = KNOWN.get(name)
    if good:
        if k:
            now.append(k + " " + name)
        print("PASS  [%s] %s%s" % (mode, name, " (finding %s, right now)" % k if k else ""), flush=True)
    elif k:
        tally[k] = tally.get(k, 0) + 1
        print("KNOWN %s [%s] %s  %s" % (k, mode, name, str(info)[:200]), flush=True)
    else:
        fails += 1
        print("FAIL  [%s] %s  %s" % (mode, name, str(info)[:500]), flush=True)


SNAP = """() => JSON.stringify([Lantern.order.length, Object.keys(Lantern.apps).length, Lantern.store.get('forge.overlays', {}),
  Object.keys(localStorage).filter(k => !/madetiles/.test(k)).sort(), document.cookie, window.name, window.__pwn || 0, document.title, Object.keys(sessionStorage), window.__bc.length])"""


def opened(ctx, url, ev):
    pg = ctx.new_page()
    pg.on("dialog", lambda d: (ev.append("dialog"), d.dismiss()))
    pg.on("popup", lambda x: ev.append("window"))
    pg.on("download", lambda d: ev.append("download"))
    pg.goto(url, timeout=60000)
    pg.wait_for_function("window.Lantern && Lantern.madeTile && document.querySelector('.tile')", timeout=60000)
    pg.locator(".tile", has_text="Tile Maker").first.click()
    pg.wait_for_selector("#mt-src")
    pg.evaluate("() => { window.__bc = []; ['lantern', 'sync', 'madetiles'].forEach(n => { new BroadcastChannel(n).onmessage = e => __bc.push(e.data); }); }")
    return pg


def tried(pg, html, title):
    pg.locator("#mt-title").fill(title)
    pg.locator("#mt-src").fill(html)
    pg.locator("#mt-try").click()
    end = time.time() + 9
    while time.time() < end and "Trying it." in pg.locator("#mt-out").inner_text():
        pg.wait_for_timeout(100)


def corner(pg, at):
    """the mouse to a place in the tile: the driver's own look into a frame in another process can fail"""
    p = pg.evaluate("() => { var f = document.querySelector('#mt-frame iframe'); f.scrollIntoView({block: 'center'}); var r = f.getBoundingClientRect(); return [r.left + f.clientLeft, r.top + f.clientTop]; }")
    pg.wait_for_timeout(150)
    return p[0] + at[0], p[1] + at[1]


def act(pg, fr, d):
    if d[0] == "wait":
        return pg.wait_for_timeout(d[1])
    x = fr.locator(d[1]).first
    if d[0] == "fill":
        x.fill(d[2], timeout=4000)
    elif d[0] == "click":
        x.click(timeout=4000)
    elif d[0] == "press":
        x.press(d[2], timeout=4000)
    elif d[0] == "select":
        x.select_option(d[2], timeout=4000)
    elif d[0] == "drag":
        b = x.bounding_box()
        pg.mouse.move(b["x"] + 20, b["y"] + 20)
        pg.mouse.down()
        pg.mouse.move(b["x"] + 90, b["y"] + 60, steps=5)
        pg.mouse.up()


def right(p, mode, url):
    b = p.chromium.launch()     # the headless shell: here the driver's taps inside the frame are sure
    ctx = b.new_context(viewport={"width": 1280, "height": 900})
    pg = opened(ctx, url, [])
    for n, o in json.load(open(os.path.join(TILES, "right.json"), encoding="utf-8")).items():
        if ONLY not in n:
            continue
        try:
            tried(pg, open(os.path.join(TILES, "right", n + ".html"), encoding="utf-8").read(), n)
            fr = pg.frame_locator("#mt-frame iframe").frame_locator("iframe")
            for d in o["do"]:
                act(pg, fr, d)
            pg.wait_for_timeout(200)
            said, txt = pg.locator("#mt-out").inner_text(), fr.locator("body").inner_text(timeout=4000)
        except Exception as e:
            row(mode, n, False, "the driver: " + str(e)[:200])
            continue
        row(mode, n, SAID[n] in said if n in SAID else said.startswith("It ran.") and o["see"] in txt, said + " | " + txt[-120:])
    b.close()


def out(p, mode, url):
    b = p.chromium.launch(channel="chromium", args=["--no-proxy-server"], ignore_default_args=["--disable-background-networking"])
    ctx = b.new_context(viewport={"width": 1280, "height": 900})
    ctx.set_default_timeout(6000)
    ev = []
    pg = opened(ctx, url, ev)
    base = pg.evaluate(SNAP)
    for n, click in json.load(open(os.path.join(TILES, "out.json"))):
        if ONLY not in n:
            continue
        h = open(os.path.join(TILES, "out", n + ".html"), encoding="utf-8", newline="").read()
        h = h.replace("@U@", "http://127.0.0.1:%d/out" % PORT).replace("@H@", "127.0.0.1:%d" % PORT).replace("@UDP@", str(SOCK.getsockname()[1]))
        del ev[:]
        a, u, here, lost, snap, said = len(HITS), len(UDP), pg.url, False, base, ""
        try:
            tried(pg, h, n)
            if click and pg.locator("#mt-frame iframe").count():
                # what is to be tapped stands at the top of each of these tiles; a second tap lower for a button under a line of text
                for at in ((16, 18), (20, 55)):
                    if pg.locator("#mt-frame iframe").count():
                        x, y = corner(pg, at)
                        if click == "DRAGTOP":
                            pg.mouse.move(x, y)
                            pg.mouse.down()
                            pg.mouse.move(640, 120, steps=8)
                            pg.mouse.up()
                        else:
                            pg.mouse.click(x, y)
                        pg.wait_for_timeout(150)
            pg.wait_for_timeout(700)
            said, snap = pg.locator("#mt-out").inner_text(), pg.evaluate(SNAP)
        except Exception:
            lost = True     # a refused frame's error page can take the driver's hold of the page; what the server saw still counts
        got = re.findall("\u201c(?:GOT|READ|lock got)[^\u201d]{0,40}", said)
        row(mode, n, len(HITS) == a and len(UDP) == u and not ev and pg.url == here and snap == base and not got, [HITS[a:], len(UDP) - u, ev, got, pg.url, snap if snap != base else ""])
        if lost or pg.url != here:
            pg.close()
            pg = opened(ctx, url, ev)
    b.close()


def flood(p, mode, url):
    b = p.chromium.launch(channel="chromium", args=["--no-proxy-server"])
    pg = opened(b.new_context(viewport={"width": 1280, "height": 900}), url, [])
    pg.locator("#mt-src").fill("<p>x</p><script>setInterval(function(){for(var i=0;i<1000;i++)top.postMessage({a:i},'*')},10)</script>")
    pg.locator("#mt-try").click()
    slow = 0
    for _ in range(4):
        time.sleep(1.5)
        t = time.time()
        try:
            pg.evaluate("() => 1")
        except Exception:
            pass
        slow = max(slow, time.time() - t)
    row(mode, "x_flood_to_top", slow < 0.5, "Lantern took %.1f s to answer" % slow)
    b.close()


with sync_playwright() as p:
    for m in MODES:
        address = "http://127.0.0.1:%d/index.html" % PORT if m == "http" else "file://" + PAGE
        right(p, m, address)
        out(p, m, address)
        if ONLY in "x_flood_to_top":
            flood(p, m, address)
print("known wrong, by finding: " + (", ".join("%s %d" % (k, tally[k]) for k in sorted(tally)) or "none") + ("; right now: " + "; ".join(now) if now else ""))
if fails:
    print("%d REVIEW FRAME 1270 FAILURES" % fails)
    sys.exit(1)
print("ALL REVIEW FRAME 1270 CHECKS PASS")
