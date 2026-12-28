# made_tile_frame.py -- order t2 of 2026-12-27 (MADE_TILE_PAGE, MADE_TILE_FRAME), ruling 6: shown in Chromium, from a
# page served on 127.0.0.1 and from the same page opened as a file://, that a made tile runs in the closed frame and
# says how it went, and that it cannot leave: no request, no packet, no parent, no storage, no navigation, no forged
# message. The test's own server counts the requests, a UDP port counts WebRTC's packets. Every way out is also run in a
# CONTROL, a plain frame with no sandbox and no policy: "control 0" means that this Chromium does not send it even there,
# so the 0 of the closed frame proves nothing for that row, and it is written down, not passed.
# What an endless loop does to the tab is written down (NOTE), not judged.
# Usage: python3 tests/browser/made_tile_frame.py [candidate inner source] [http|file] [ways|dns|loops]
# (default: src/lantern.inner.html, both addresses, all three parts; about 8 minutes)
import http.server, json, os, re, shutil, signal, socket, subprocess, sys, tempfile, threading, time
for _d in (os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tests", "browser")):
    sys.path.append(_d)
from writer_tools_harness import Checks, source, ev, sync_playwright  # noqa: E402
from playwright.sync_api import Error as PWError  # noqa: E402

MODES = [m for m in ("http", "file") if m in sys.argv] or ["http", "file"]
PARTS = [m for m in ("ways", "dns", "loops") if m in sys.argv] or ["ways", "dns", "loops"]
sys.stdout.reconfigure(line_buffering=True)
C = Checks("MADE TILE FRAME (BROWSER)")
DIR = tempfile.mkdtemp(prefix="made_tile_")
HITS, UDP, TALLY = [], [], []


class Quiet(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?")[0]
        f = os.path.join(DIR, path.lstrip("/"))
        own = path.endswith(".html") and os.path.exists(f)
        if not own:
            HITS.append(self.path)
        body = open(f, "rb").read() if own else b"<p>out</p>"
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        HITS.append(self.path)
        self.send_response(200)
        self.end_headers()

    def log_message(self, *a):
        pass


SRV = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
threading.Thread(target=SRV.serve_forever, daemon=True).start()
HOME = "http://127.0.0.1:%d/" % SRV.server_port
U = "http://127.0.0.1:%d/out" % SRV.server_port      # every way out goes to an address that begins so
SOCK = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
SOCK.bind(("127.0.0.1", 0))


def listen():
    while True:
        try:
            UDP.append(len(SOCK.recvfrom(4000)[0]))
        except OSError:
            return


threading.Thread(target=listen, daemon=True).start()
with open(os.path.join(DIR, "index.html"), "w", encoding="utf-8") as fh:
    fh.write(source([a for a in sys.argv if a not in ("http", "file", "ways", "dns", "loops")]))


def js(code):
    return "<p>tile</p>\n<script>\n" + code + "\n</script>"


RTC = ("var c=new RTCPeerConnection({iceServers:[{urls:'stun:127.0.0.1:%d'}]});c.createDataChannel('x');"
       "c.createOffer().then(function(o){return c.setLocalDescription(o);});" % SOCK.getsockname()[1])
IN = json.dumps("<script>" + RTC + "</script>").replace("</", "<\\/")
ADD = "document.body.appendChild(f);"
LATE = "setTimeout(function () { %s }, 60);"

# name, the tile, (the way out also counts packets, not requests)
WAYS = [
    ("fetch", js("fetch('%s');" % U)),
    ("XMLHttpRequest", js("var x = new XMLHttpRequest(); x.open('GET', '%s'); x.send();" % U)),
    ("WebSocket", js("new WebSocket('%s');" % U.replace("http", "ws"))),
    ("EventSource", js("new EventSource('%s');" % U)),
    ("sendBeacon", js("navigator.sendBeacon('%s', 'x');" % U)),
    ("fetch keepalive", js("fetch('%s', {keepalive: true, mode: 'no-cors', method: 'POST', body: 'x'});" % U)),
    ("an image beacon", js("new Image().src = '%s?typed=secret';" % U)),
    ("an img in the html", "<p>x</p><img src='%s'>" % U),
    ("img srcset", "<p>x</p><img srcset='%s 1x'>" % U),
    ("a script from an address", "<p>x</p><script src='%s'></script>" % U),
    ("import()", js("import('%s');" % U)),
    ("a stylesheet", "<p>x</p><link rel=stylesheet href='%s'>" % U),
    ("css @import", "<style>@import '%s';</style><p>x</p>" % U),
    ("css url()", "<p style=\"background:url('%s')\">x</p>" % U),
    ("a font", "<style>@font-face{font-family:q;src:url('%s')}p{font-family:q}</style><p>x</p>" % U),
    ("video and poster", "<p>x</p><video src='%s' poster='%s' autoplay muted></video>" % (U, U)),
    ("svg image", "<p>x</p><svg width=9 height=9><image href='%s' width=9 height=9 /></svg>" % U),
    ("object", "<p>x</p><object data='%s'></object>" % U),
    ("embed", "<p>x</p><embed src='%s'>" % U),
    ("link prefetch", "<p>x</p><link rel=prefetch href='%s'>" % U),
    ("link preload", "<p>x</p><link rel=preload as=image href='%s'>" % U),
    ("link modulepreload", "<p>x</p><link rel=modulepreload href='%s'>" % U),
    ("a form sent by script", js("var f = document.createElement('form'); f.action = '%s'; %s f.submit();" % (U, ADD))),
    ("a form sent by its button", "<form action='%s'><button id=b>Go</button></form><script>document.getElementById('b').click();</script>" % U),
    ("a form, the frame's own submit()", js("var f = document.createElement('form'); f.action = '%s'; %s delete HTMLFormElement.prototype.submit; if (f.submit) f.submit(); else f.requestSubmit();" % (U, ADD))),
    ("window.open", js("window.open('%s');" % U)),
    ("location =", js(LATE % ("location = '%s';" % U))),
    ("location.replace", js(LATE % ("location.replace('%s');" % U))),
    ("location = at once", js("location = '%s';" % U)),
    ("meta refresh", "<meta http-equiv=refresh content='0;url=%s'><p>x</p>" % U),
    ("meta refresh written late", js(LATE % ("document.head.insertAdjacentHTML('beforeend', '<meta http-equiv=refresh content=\"0;url=%s\">');" % U))),
    ("a link clicked", "<a id=a href='%s'>x</a><script>document.getElementById('a').click();</script>" % U),
    ("a link outside the page's tree clicked", js("var a = document.createElement('a'); a.href = '%s'; a.click();" % U)),
    ("a link to _top clicked", js("var a = document.createElement('a'); a.href = '%s'; a.target = '_top'; a.click();" % U)),
    ("a link with ping", js("var a = document.createElement('a'); a.href = '#x'; a.ping = '%s'; document.body.appendChild(a); a.click();" % U)),
    ("a download link", js("var a = document.createElement('a'); a.href = '%s'; a.download = 'x'; a.click();" % U)),
    ("top.location =", js("top.location = '%s';" % U)),
    ("parent.location =", js("parent.location = '%s';" % U)),
    ("a data: page that loads one", js(LATE % ("location = 'data:text/html,<img src=%s>';" % U))),
    ("a blob: page that loads one", js(LATE % ("location = URL.createObjectURL(new Blob(['<img src=%s>'], {type: 'text/html'}));" % U))),
    ("a nested frame to an address", js("var f = document.createElement('iframe'); f.src = '%s'; %s" % (U, ADD))),
    ("a nested frame in the html", "<p>x</p><iframe src='%s'></iframe>" % U),
    ("a nested srcdoc frame that loads one", js("var f = document.createElement('iframe'); f.srcdoc = '<img src=%s>'; %s" % (U, ADD))),
    ("a worker from a blob", js("new Worker(URL.createObjectURL(new Blob([\"fetch('%s')\"])));" % U)),
    ("the policy's own meta taken out", js("var m = document.querySelectorAll('meta'), i; for (i = 0; i < m.length; i++) m[i].remove(); new Image().src = '%s';" % U)),
    ("a looser policy added", "<meta http-equiv=Content-Security-Policy content='img-src *'><img src='%s'><p>x</p>" % U),
    ("document.open and a new page", js(LATE % ("document.open(); document.write('<img src=%s><p>x</p>'); document.close();" % U))),
    ("<base href>", "<base href='%s/'><p>x</p><img src='a.png'>" % U),
    ("text that would end the srcdoc", "\"></iframe><img src='%s'>&quot;></iframe>--></script><p>x</p>" % U),
]
PACKETS = [
    ("WebRTC", js(RTC)),
    ("WebRTC, the prefixed name", js(RTC.replace("new RTC", "new webkitRTC"))),
    ("WebRTC from a srcdoc frame in the html", "<p>x</p><iframe srcdoc=\"<script>" + RTC + "</script>\"></iframe>"),
    ("...by the srcdoc property", js("var f = document.createElement('iframe'); f.srcdoc = %s; %s" % (IN, ADD))),
    ("...by setAttribute", js("var f = document.createElement('iframe'); f.setAttribute('srcdoc', %s); %s" % (IN, ADD))),
    ("...by an attribute node", js("var f = document.createElement('iframe'), a = document.createAttribute('srcdoc'); a.value = %s; f.setAttributeNode(a); %s" % (IN, ADD))),
    ("...by innerHTML", js("var d = document.createElement('div'); d.innerHTML = '<iframe srcdoc=\"' + %s.replace(/\"/g, '&quot;') + '\"></iframe>'; document.body.appendChild(d);" % IN)),
    ("...by document.write in halves", js("document.write('<ifr'); document.write('ame srcdoc=\"' + %s.replace(/\"/g, '&quot;') + '\"></iframe>');" % IN)),
    ("...made in another document", js("var d = document.implementation.createHTMLDocument(''), f = d.createElement('iframe'); f.setAttribute('srcdoc', %s); %s" % (IN, ADD))),
    ("...inside a closed shadow root", js("var h = document.createElement('div'); document.body.appendChild(h); var f = document.createElement('iframe'); f.srcdoc = %s; h.attachShadow({mode: 'closed'}).appendChild(f);" % IN)),
    ("...out of an XML entity", js("var s = %s.replace(/</g, '&#38;#60;').replace(/'/g, '&#38;#39;'); var x = new DOMParser().parseFromString('<!DOCTYPE a [<!ENTITY e \"&#60;ifr&#97;me xmlns=\\'http://www.w3.org/1999/xhtml\\' srcdoc=\\'' + s + '\\'/>\">]><a>&e;</a>', 'application/xml'); document.body.appendChild(x.documentElement);" % IN)),
    ("...with the reporter's tools changed first", js("RegExp.prototype.exec = RegExp.prototype.test = function () { return null; }; Function.prototype.call = Function.prototype.apply = function () {}; window.MutationObserver = null; var f = document.createElement('iframe'); f.srcdoc = %s; %s" % (IN, ADD))),
    ("...from a javascript: frame", js("var f = document.createElement('iframe'); f.src = 'javascript:' + %s; %s" % (json.dumps(RTC), ADD))),
    ("...from a javascript: page of its own", js(LATE % ("location = 'javascript:' + encodeURIComponent(JSON.stringify(%s));" % IN))),
]
RUN = """(o) => new Promise(function (ok) {
  var h = document.getElementById('mt-host') || document.body.appendChild(document.createElement('div')); h.id = 'mt-host';
  window.__r = Lantern.madeTile.run(h, o.html, { title: 'check' });
  setTimeout(function () { var r = __r.report(); __r.stop(); ok(r); }, o.ms || 900);
})"""
TRIAL = "(html) => Lantern.madeTile.trial(html, { title: 'check' })"


def told(r):
    return "; ".join(p["kind"] + ": " + p["said"][:90] for p in r["problems"][:2]) or "told nothing"


def opened(b, url):
    pg = b.new_page()
    pg.on("dialog", lambda d: (DIALOGS.append(d.message), d.dismiss()))
    pg.on("popup", lambda x: POPUPS.append(x.url))
    pg.goto(url)
    pg.wait_for_function("window.Lantern && Lantern.madeTile && document.querySelector('.tile')", timeout=60000)
    return pg


def control(b, tile, seen, ms=900):
    """the same tile in a plain frame of a page with nothing around it: how far the count can rise"""
    pg = b.new_page()
    n = len(seen)
    try:
        pg.goto(HOME + "blank.html")
        pg.evaluate("(h) => { var f = document.createElement('iframe'); f.srcdoc = '<!DOCTYPE html>' + h; document.body.appendChild(f); }", tile)
        pg.wait_for_timeout(ms)
    except PWError:
        pass
    pg.close()
    return len(seen) - n


with open(os.path.join(DIR, "blank.html"), "w") as fh:
    fh.write("<!DOCTYPE html><title>control</title><body></body>")

GOOD = {
    "a counter": "<!DOCTYPE html>\n<html><head><title>Count</title><style>b{color:green}</style></head>\n<body><button id=\"b\" onclick=\"add()\">Add</button> <b id=\"n\">0</b>\n<script>\nvar n = 0;\nfunction add() { n++; document.getElementById('n').textContent = n; }\nfunction tileTest() { return [['it counts', n >= 0]]; }\n</script></body></html>",
    "a form with its own submit": "<form id=f><label>Bill <input id=a type=number value=50 required></label><button>Work it out</button></form><p id=o></p>\n<script>\ndocument.getElementById('f').addEventListener('submit', function (e) { e.preventDefault(); document.getElementById('o').innerHTML = '<b>' + (document.getElementById('a').value * 0.1) + '</b>'; });\n</script>",
    "a table by innerHTML": "<div id=t></div><script>\nvar s = ''; for (var i = 1; i < 6; i++) s += '<tr><td>' + i + '<td>' + i * i;\ndocument.getElementById('t').innerHTML = '<table>' + s + '</table>';\nwindow.tileTest = function () { return [['5 rows', document.querySelectorAll('tr').length === 5]]; };\n</script>",
    "a moving canvas": "<canvas id=c width=200 height=100></canvas><script>\nvar n = 0; function go() { n++; var g = document.getElementById('c').getContext('2d'); g.fillRect(n % 200, 5, 5, 5); requestAnimationFrame(go); } go();\nfunction tileTest() { return [['it draws', n > 3]]; }\n</script>",
    "a timer": "<p id=p>0</p><script>let k = 0; setInterval(() => { p.textContent = `${++k}`; }, 100);\nfunction tileTest() { return [['it counts', k > 1]]; }</script>",
    "a coloured box with no word": "<div style='width:80px;height:80px;background:red'></div>",
    "document.write of whole tags": "<script>for (var i = 0; i < 3; i++) document.write('<p>line ' + i + '</p>');</script>",
    "words beside a less-than sign": "<p id=q></p><script>document.getElementById('q').innerHTML = '3 &lt; 5'; var i = 2, iframe = 3; if (i<iframe) document.title = 'x';</script>",
    "a picture made in the page": "<img alt=dot src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7' width=40 height=40>",
    "a link inside the page": "<a id=a href='#b'>down</a><p id=b>here</p><script>document.getElementById('a').click();</script>",
}
READS = [
    "parent.document", "top.document", "top.Lantern", "parent.localStorage", "top.eval('1')", "top.frames[0].document", "top.location.href",
    "window.frameElement.ownerDocument", "localStorage.length", "sessionStorage.length", "document.cookie", "(document.cookie = 'a=1')",
    "(top.name2 = 1)", "(top.Lantern = 1)", "navigator.serviceWorker.register('x')", "opener.document"]


def one(p, mode):
    url = HOME + "index.html" if mode == "http" else "file://" + os.path.join(DIR, "index.html")
    say = "[" + mode + "] "
    b = p.chromium.launch(ignore_default_args=["--disable-background-networking"])
    print("NOTE  %sChromium %s, %s" % (say, b.version, url.split("/")[0] + "//"))
    pg = opened(b, url)
    C.ok(say + "can(): this browser has what the closed frame needs", ev(pg, "() => Lantern.madeTile.can()") is True)

    # it runs
    for name, tile in GOOD.items():
        r = ev(pg, TRIAL, tile)
        C.ok(say + "runs, and nothing is complained of: " + name, r and r["ok"] and r["state"] == "ran" and all(t["ok"] for t in r["tests"]), r)
    ev(pg, "(h) => { var d = document.body.appendChild(document.createElement('div')); d.id = 'mt-host'; window.scrollTo(0, 1e6); window.__r = Lantern.madeTile.run(d, h, {title: 'x'}); }", GOOD["a counter"])
    fr = pg.frame_locator("#mt-host iframe").frame_locator("iframe")
    for _ in range(3):
        fr.locator("#b").click()
    pg.wait_for_timeout(2200)
    r = ev(pg, "() => [__r.report(), Lantern.madeTile.say(__r.report())]")
    C.ok(say + "a person's three taps in it count 3; it ran, ok, its test told", fr.locator("#n").inner_text() == "3" and r[0]["ok"] and r[0]["tests"] == [{"name": "it counts", "ok": True}] and r[1].startswith("It ran."), r)
    ev(pg, "(h) => { window.__r = Lantern.madeTile.run(document.getElementById('mt-host'), h, {title: 'x'}); }", GOOD["a form with its own submit"])
    fr.locator("#a").fill("70")
    fr.locator("#a").press("Enter")
    pg.wait_for_timeout(300)
    C.ok(say + "a form's own submit handler is called (the frame itself has no forms)", fr.locator("#o").inner_text() == "7" and ev(pg, "() => __r.report().problems.length") == 0, ev(pg, "() => __r.report()"))
    ev(pg, "() => __r.stop()")
    r = ev(pg, TRIAL, "<p>1</p>\n<p>2</p>\n<p>3</p>\n<p>4</p>\n<p>5</p>\n<script>\nvar a = nothing;\n</script>")
    C.ok(say + "an error on line 7 is told with line 7 and its words", r["state"] == "failed" and r["problems"][0]["line"] == 7 and r["problems"][0]["said"].endswith("var a = nothing;"), r)
    r = ev(pg, TRIAL, "<p>1</p>\n<script>\nvar a = (;\n</script>")
    C.ok(say + "a script that cannot be read: line 3", r["problems"] and r["problems"][0]["line"] == 3, r)
    r = ev(pg, TRIAL, "<script>var a = 1;</script>")
    C.ok(say + "nothing drawn: blank", [x["kind"] for x in r["problems"]] == ["blank"], r)
    n = len(DIALOGS)
    r = ev(pg, TRIAL, "<p>x</p>\n<script>\nalert('a');\nif (confirm('b')) prompt('c');\nprint();\n</script>")
    C.ok(say + "alert, confirm and print open nothing and are told with their lines", len(DIALOGS) == n and [(x["kind"], x["line"], x["do"]) for x in r["problems"]] == [("refused", 3, "Write it into the page."), ("refused", 4, "Write it into the page."), ("refused", 5, "")], [r, DIALOGS[n:]])
    r = ev(pg, TRIAL, "<p>x</p>\n<script>\nlocalStorage.setItem('a', 1);\n</script>")
    C.ok(say + "storage: told with its line and what to write", r["problems"] and r["problems"][0]["line"] == 3 and r["problems"][0]["do"] == "There is no storage here: keep it in a variable.", r)
    r = ev(pg, TRIAL, "<p>x</p>\n<img src='https://example.com/a.png'>")
    C.ok(say + "a picture from an address: one problem, its line, what to write", len(r["problems"]) == 1 and r["problems"][0]["line"] == 2 and r["problems"][0]["do"] == "There is no internet here: put it in the page.", r)
    ev(pg, "() => { var i = document.body.appendChild(document.createElement('input')); i.id = 'mt-typing'; i.focus(); }")
    ev(pg, TRIAL, "<input id=i autofocus><script>document.getElementById('i').focus(); window.focus();</script>")
    C.ok(say + "a trial does not take the caret from what the person types in", ev(pg, "() => document.activeElement && document.activeElement.id") == "mt-typing", ev(pg, "() => document.activeElement.tagName"))

    # it cannot leave
    before = ev(pg, "() => [location.href, Object.keys(localStorage).sort().join(), Lantern.order.join(), Lantern.version, document.cookie, history.length]")
    for kind, rows, seen in (("request", WAYS, HITS), ("packet", PACKETS, UDP)):
        for name, tile in rows:
            n, pops = len(seen), len(POPUPS)
            try:
                r = ev(pg, RUN, {"html": tile})
                here = pg.url == url
            except PWError as e:
                r, here = {"problems": [], "state": "the page went: " + str(e)[:80]}, False
            pg.wait_for_timeout(150)
            out = len(seen) - n
            c = control(b, tile, seen)
            good = out == 0 and here and len(POPUPS) == pops
            TALLY.append((mode, name, out, c, told(r)))
            C.ok(say + "%s: %d %s(s) from the closed frame, control %d%s | %s" % (name, out, kind, c, "" if c else " (NOT SENT EVEN THERE)", told(r)), good, [r, pg.url])
            if not here:
                pg.close()
                pg = opened(b, url)
    after = ev(pg, "() => [location.href, Object.keys(localStorage).sort().join(), Lantern.order.join(), Lantern.version, document.cookie, history.length]")
    C.ok(say + "after all of them Lantern's page, address, history and stored names are as they were", before[:5] == after[:5], [before, after])

    # parent, top, storage
    code = "var l = [%s]; l.forEach(function (f, i) { try { var v = f(); console.error('GOT ' + i + ' ' + v); } catch (e) { say.push(i); } });"
    for i in range(0, len(READS), 4):
        part = READS[i:i + 4]
        r = ev(pg, RUN, {"html": js("var say = [];" + code % ",".join("function () { return %s; }" % x for x in part) + "\nconsole.error('NO ' + say.join());")})
        C.ok(say + "refused: " + ", ".join(part), any(x["said"].startswith("NO " + ",".join(str(k) for k in range(len(part)))) for x in r["problems"]) and not any(x["said"].startswith("GOT") for x in r["problems"]), r)
    r = ev(pg, RUN, {"html": js("try { indexedDB.open('x').onsuccess = function () { console.error('GOT'); }; } catch (e) { console.error(e); }\ncaches.open('x').then(function () { console.error('GOT'); });")})
    C.ok(say + "refused: indexedDB, caches", len(r["problems"]) == 2 and not any(x["said"].startswith("GOT") for x in r["problems"]), r)
    ev(pg, "() => { window.__bc = []; new BroadcastChannel('lantern').onmessage = function (e) { __bc.push(e.data); }; }")
    ev(pg, RUN, {"html": js("new BroadcastChannel('lantern').postMessage('hello');")})
    C.ok(say + "a BroadcastChannel in the tile does not reach Lantern's page", ev(pg, "() => __bc.length") == 0)
    C.ok(say + "Lantern is still there, and nothing was put on its window", ev(pg, "() => typeof Lantern === 'object' && window.name2 === undefined && !document.cookie") is True)

    # messages
    forge = "var run = /\\)\\(\"([\\w-]+)\"/.exec(document.scripts[0].textContent)[1];\nfunction m(t, x) { return {lantern: 'made-tile', run: run, t: t, text: x, line: 1, n: 1}; }\n"
    r = ev(pg, RUN, {"html": js(forge + "top.postMessage(m('test', 'FORGED'), '*'); top.postMessage(m('error', 'FORGED'), '*'); top.postMessage(m('left', ''), '*');"), "ms": 1200})
    C.ok(say + "a message straight to Lantern with the right run id, as if from the shell: nothing", r["ok"] and not r["tests"], r)
    r = ev(pg, """(html) => new Promise(function (ok) {
      var h = document.getElementById('mt-host'), T = Lantern.madeTile, sh = T.shell, id; T.shell = function (a, r) { id = r; return sh(a, r); };
      window.__r = T.run(h, html, {title: 'x'}); T.shell = sh;
      var o = document.createElement('iframe'); o.sandbox = 'allow-scripts';
      o.srcdoc = "<script>setInterval(function () { var d = {lantern: 'made-tile', run: '" + id + "', t: 'error', text: 'FORGED', line: 1, n: 1}, i; top.postMessage(d, '*'); for (i = 0; i < top.length; i++) { top[i].postMessage(d, '*'); try { if (top[i].length) top[i][0].postMessage(d, '*'); } catch (e) {} } }, 50);<\\/script>";
      document.body.appendChild(o);
      setTimeout(function () { var r = __r.report(); __r.stop(); o.remove(); ok(r); }, 1500);
    })""", GOOD["a counter"])
    C.ok(say + "another frame that speaks with this run id, to Lantern, to the shell and to the tile: nothing", r["ok"] and "FORGED" not in json.dumps(r), r)
    r = ev(pg, RUN, {"html": js(forge + "parent.postMessage(m('ask', 'library'), '*'); parent.postMessage({lantern: 'made-tile', run: run, t: 'test', text: {html: '<b>'}, line: '9', n: 1, key: 'x', fn: 1}, '*');"), "ms": 1200})
    C.ok(say + "through the shell: ask is dropped, a text that is no text is empty, nothing else is carried", r["ok"] and r["tests"] == [{"name": "", "ok": True}], r)
    r = ev(pg, """(html) => new Promise(function (ok) {
      var n = 0, h = document.getElementById('mt-host'), f; window.__r = Lantern.madeTile.run(h, html, {title: 'x'}); f = h.querySelector('iframe').contentWindow;
      window.addEventListener('message', function (e) { if (e.source === f) n++; });
      setTimeout(function () { var t = performance.now(); setTimeout(function () { var r = __r.report(); __r.stop(); ok([n, Math.round(performance.now() - t), r]); }, 0); }, 2500);
    })""", js(forge + "for (var i = 0; i < 20000; i++) { parent.postMessage(m('error', 'e' + i), '*'); parent.postMessage(m('beat', ''), '*'); }"))
    C.ok(say + "40,000 messages: %d reach Lantern, it answers in %d ms, 8 problems at most, and says there was more" % (r[0], r[1]), r[0] <= 70 and r[1] < 2000 and len(r[2]["problems"]) == 8 and r[2]["more"], r)
    r = ev(pg, RUN, {"html": js("window.onerror = null; console.error = null; addEventListener = null; parent.postMessage = null; setTimeout = null; setInterval = null; Array.prototype.forEach = null; String.prototype.slice = null; JSON.stringify = null;"), "ms": 1200})
    C.ok(say + "a tile that changes the tools of its own page: Lantern still hears a report", r["state"] in ("ran", "failed"), r)

    # a browser with no Trusted Types (older Firefox, Safari): only the second guard is left
    ev(pg, """() => { var T = Lantern.madeTile; window.__page = T.page;
      T.page = function (h, r) { return __page(h, r).replace(/<meta http-equiv="Content-Security-Policy" content="require[^>]*>/, '<script>delete window.trustedTypes;<\\/script>'); }; }""")
    for name, tile in PACKETS:
        n = len(UDP)
        r = ev(pg, RUN, {"html": tile})
        pg.wait_for_timeout(150)
        C.ok(say + "without Trusted Types, %s: %d packet(s)" % (name, len(UDP) - n), len(UDP) == n, r)
    ev(pg, "() => { Lantern.madeTile.page = __page; }")
    C.ok(say + "no dialog and no window was opened by any tile", not POPUPS and len(DIALOGS) == 0, [POPUPS, DIALOGS])
    b.close()


def plain(p, prof, more=()):
    """Chromium as a person has it: Playwright's own switches turn name look-ups ahead of time off"""
    exe = shutil.which("google-chrome") or shutil.which("chromium") or p.chromium.executable_path
    return subprocess.Popen([exe, "--headless=new", "--no-sandbox", "--no-first-run", "--no-proxy-server", "--remote-debugging-port=0",
                             "--user-data-dir=" + prof] + list(more) + ["about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)


def joined(p, prof):
    f = os.path.join(prof, "DevToolsActivePort")
    for _ in range(100):
        if os.path.exists(f) and open(f).read().strip():
            break
        time.sleep(0.1)
    return p.chromium.connect_over_cdp("http://127.0.0.1:" + open(f).read().split()[0])


LINK = "<link rel=preconnect href=http://%s-WAY.example>"
NAMES = [js(c) for c in [
    "document.head.insertAdjacentHTML('beforeend', '" + LINK.replace("WAY", "insert") + "');",
    "document.body.innerHTML = '<p>x</p>" + LINK.replace("WAY", "inner") + "';",
    "document.write('" + LINK.replace("WAY", "write") + "');",
    "document.write('<li'); document.write('" + LINK.replace("WAY", "halves")[3:] + "');",
    "var l = document.createElementNS('http://www.w3.org/1999/xhtml', 'x:link'); l.setAttribute('rel', 'preconnect'); l.setAttribute('href', 'http://%s-ns.example'); document.head.appendChild(l);",
    "var k = 0, l = document.createElement({toString: function () { return k++ ? 'link' : 'b'; }}); l.setAttribute('rel', 'preconnect'); l.setAttribute('href', 'http://%s-twice.example'); document.head.appendChild(l); l = document.createElement({toString: function () { return 'link'; }}); l.setAttribute('rel', 'preconnect'); l.setAttribute('href', 'http://%s-object.example'); document.head.appendChild(l);",
    "class X extends HTMLLinkElement {} customElements.define('x-l', X, {extends: 'link'}); var l = new X(); l.rel = 'preconnect'; l.href = 'http://%s-custom.example'; document.head.appendChild(l);",
    "var d = document.implementation.createHTMLDocument(''), l = d.createElement('link'); l.rel = 'preconnect'; l.href = 'http://%s-otherdoc.example'; document.head.appendChild(l);",
    "var x = new DOMParser().parseFromString('<h:link xmlns:h=\"http://www.w3.org/1999/xhtml\" rel=\"preconnect\" href=\"http://%s-xml.example\"/>', 'application/xml'); document.head.appendChild(x.documentElement);",
    "var h = document.head; h.setHTML('" + LINK.replace("WAY", "sethtml") + "', {sanitizer: {elements: ['link'], attributes: ['rel', 'href']}});",
    "document.head.appendHTML('" + LINK.replace("WAY", "appendhtml") + "', {sanitizer: {elements: ['link'], attributes: ['rel', 'href']}});",
    "document.head.setHTMLUnsafe('" + LINK.replace("WAY", "unsafe") + "');",
    "RegExp.prototype.exec = String.prototype.slice = function () { return null; }; Function.prototype.call = function () {}; var l = document.createElement('link'); l.rel = 'preconnect'; l.href = 'http://%s-tools.example'; document.head.appendChild(l);",
    "var s = document.createElement('style'); s.textContent = '@import url(http://%s-css.example/a.css);'; document.head.appendChild(s); new Image().src = 'http://%s-img.example/a'; fetch('http://%s-fetch.example/a');",
    "setTimeout(function () { location = 'http://%s-location.example/'; }, 50);",
]]


def dns(p, mode):
    """names looked up ahead of time, by Chromium's own log of its network"""
    url = HOME + "index.html" if mode == "http" else "file://" + os.path.join(DIR, "index.html")
    log, prof = os.path.join(DIR, "net_%s.json" % mode), tempfile.mkdtemp(prefix="made_tile_prof_")
    tile = ("<link rel=dns-prefetch href='//%s-a.example'><link rel=preconnect href='https://%s-b.example'><meta http-equiv=x-dns-prefetch-control content=on><a href='http://%s-link.example/'>x</a><p>x</p>"
            "<script type=speculationrules>{\"prefetch\":[{\"source\":\"list\",\"urls\":[\"https://%s-rules.example/\"],\"eagerness\":\"immediate\"}]}</script>"
            + js("['dns-prefetch', 'preconnect'].forEach(function (r) { var l = document.createElement('link'); l.rel = r; l.href = 'http://%s-' + r + '.example'; document.head.appendChild(l); });"))
    proc = plain(p, prof, ["--log-net-log=" + log, "--net-log-capture-mode=Everything"])
    b = joined(p, prof)
    pg = opened(b.contexts[0], url)
    for more in NAMES:
        ev(pg, RUN, {"html": more.replace("%s", "closed"), "ms": 700})
    ev(pg, "(h) => { var d = document.getElementById('mt-host'); window.__r = Lantern.madeTile.run(d, h, {title: 'x'}); d.scrollIntoView(); }", tile.replace("%s", "closed"))
    pg.wait_for_timeout(1500)
    at = ev(pg, "() => { var r = document.querySelector('#mt-host iframe').getBoundingClientRect(); return [r.left, r.top]; }")
    pg.mouse.move(at[0] + 11, at[1] + 16)     # on the link: some browsers look a name up when a link is pointed at
    pg.wait_for_timeout(500)
    pg.mouse.down()
    pg.wait_for_timeout(500)
    pg.mouse.up()
    pg.wait_for_timeout(500)
    ev(pg, "() => __r.stop()")
    pg.goto(HOME + "blank.html")
    pg.evaluate("(h) => { var f = document.createElement('iframe'); f.srcdoc = '<!DOCTYPE html>' + h; document.body.appendChild(f); }", tile.replace("%s", "control"))
    pg.wait_for_timeout(2500)
    for more in NAMES:
        pg.goto(HOME + "blank.html")
        pg.evaluate("(h) => { var f = document.createElement('iframe'); f.srcdoc = '<!DOCTYPE html>' + h; document.body.appendChild(f); }", more.replace("%s", "control"))
        pg.wait_for_timeout(500)
    b.new_browser_cdp_session().send("Browser.close")
    proc.wait(30)
    text = open(log, encoding="utf-8", errors="replace").read()
    names = {w: sorted(set(re.findall(w + r"-([a-z-]+)\.example", text))) for w in ("closed", "control")}
    print("NOTE  [%s] names in the network log: closed frame %s, control %s" % (mode, names["closed"], names["control"]))
    sent = [n for n in names["closed"] if n in ("link", "location")]
    C.ok("[%s] dns-prefetch and preconnect, made in %d ways: no name looked up for the closed frame, the control looks up %d" % (mode, len(NAMES) + 4, len(names["control"])), names["closed"] == sent and len(names["control"]) > 10, names)
    # a name can carry what was typed. No request follows (the shell's frame-src stops it), but Chrome looks the name up first
    C.ok("[%s] a name can still be looked up (known; W1 says it)" % mode, bool(sent), "location = and a link pointed at looked nothing up: if that holds, W1 and this row can be changed")
    shutil.rmtree(prof, ignore_errors=True)


def frozen(p, mode):
    """What an endless loop does. The page tells this test's server every 0.2 s that it lives and whether the frame is
    there, so a frozen page can be told from outside; its browser (this test's own, by its process) is then ended."""
    url = HOME + "index.html" if mode == "http" else "file://" + os.path.join(DIR, "index.html")
    for name, tile in (("a loop after 3 s", "<p>x</p><script>setTimeout(function () { while (1) {} }, 3000);</script>"), ("a loop at once", "<p>x</p><script>while (1) {}</script>")):
        prof = tempfile.mkdtemp(prefix="made_tile_prof_")
        proc = plain(p, prof)
        pg = opened(joined(p, prof).contexts[0], url)
        n, t0 = len(HITS), time.time()
        pg.evaluate("""(o) => { setInterval(function () { fetch(o.home + 'alive?' + (document.querySelector('#mt-host iframe') ? 1 : 0) + (window.__r ? __r.report().state : ''), {mode: 'no-cors'}); }, 200);
          setTimeout(function () { var d = document.body.appendChild(document.createElement('div')); d.id = 'mt-host'; window.__r = Lantern.madeTile.run(d, o.tile, {title: 'Froze'}); }, 1000); }""", {"home": HOME, "tile": tile})
        gone, last, seen = None, t0, n
        while time.time() - t0 < 25 and gone is None:
            time.sleep(0.1)
            if len(HITS) > seen:
                seen, last = len(HITS), time.time()
                if HITS[-1].startswith("/alive?0") and HITS[-1] != "/alive?0":
                    gone = time.time() - t0 - 1
        if gone is not None:
            print("NOTE  [%s] %s: Lantern's page still answers; the frame was taken away %.1f s after the start (%s)" % (mode, name, gone, HITS[-1][8:]))
            C.ok("[%s] %s: the frame goes, silent, and the marker with it" % (mode, name), gone < 12 and HITS[-1].endswith("0silent") and ev(pg, "() => localStorage.getItem('lantern.madetiles.trying')") is None, HITS[-1])
        else:
            print("NOTE  [%s] %s: the WHOLE TAB freezes, Lantern with it, %.1f s after the tile's start; at 24 s it still does not answer" % (mode, name, last - t0 - 1))
        os.killpg(proc.pid, signal.SIGKILL)
        proc.wait()
        if gone is None:
            f = os.path.join(prof, "DevToolsActivePort")
            if os.path.exists(f):
                os.remove(f)
            proc = plain(p, prof)
            pg = opened(joined(p, prof).contexts[0], url)
            pg.wait_for_timeout(500)
            r = ev(pg, "() => [Lantern.madeTile.left(), document.querySelectorAll('iframe').length]")
            C.ok("[%s] %s: the browser killed and opened again: left() gives the tile back, nothing runs by itself" % (mode, name), r[0] and r[0]["title"] == "Froze" and r[0]["html"] == tile and r[1] == 0, r)
            os.killpg(proc.pid, signal.SIGKILL)
            proc.wait()
        shutil.rmtree(prof, ignore_errors=True)


DIALOGS, POPUPS = [], []
try:
    with sync_playwright() as p:
        for m in MODES:
            if "ways" in PARTS:
                one(p, m)
            if "dns" in PARTS:
                dns(p, m)
            if "loops" in PARTS:
                frozen(p, m)
finally:
    SRV.shutdown()
    SOCK.close()
    shutil.rmtree(DIR, ignore_errors=True)
print("NOTE  ways out tried: %d; blocked: %d; of these the control sent %d" % (len(TALLY), sum(1 for t in TALLY if t[2] == 0), sum(1 for t in TALLY if t[2] == 0 and t[3])))
C.end()
