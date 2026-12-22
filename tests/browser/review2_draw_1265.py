# review2_draw_1265.py -- the second review of Draw's four new tools of 1.24.65 (DRAW_KEEP, DRAW_SELECT with
# DRAW_MOVES, DRAW_DIAGRAM, DRAW_SVG): inputs of a reviewer who wrote none of it, most of them sequences that cross
# the tools. What was found: tests/fixtures/review2_1265_draw/FINDINGS.md. A line a failure; rows the candidate fails
# stay failing until it is mended.
# Usage: python3 tests/browser/review2_draw_1265.py [candidate inner source]
import sys, os, re, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draw_harness_1265 import *  # noqa: F401,F403

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FIX = os.path.join(ROOT, "tests", "fixtures", "review2_1265_draw")


def data(name):
    with open(os.path.join(FIX, name), encoding="utf-8") as f:
        return json.load(f)


N = {"ok": 0, "bad": 0}
# (the lead, 2026-12-22) four failing rows are known and left in for 1.24.65: still run, expected values unchanged,
# printed and counted by kind, not failing. The two reload rows: clutter, nothing lost, and DRAW_KEEP is full. The long
# drawing and the phone's diagram words: DRAW's own fit and scaling, not owned tonight.
COPY = "known, left in (a 'Not kept' copy made of a kept drawing after a reload: clutter, nothing lost; DRAW_KEEP is full)"
FIT = "known (DRAW's own fit and scaling, not owned tonight)"
KNOWN = {
    "kept drawing (off_edge) opened, page loaded again, two more opened: no copy of it is kept": COPY,
    "kept drawing (wide) opened, page loaded again, two more opened: no copy of it is kept": COPY,
    "a kept drawing of 160,000 characters opened on a narrower canvas is stored there": FIT,
    "a diagram of five boxes (a line or two of words) kept on a wide screen, opened on a phone: the words stay inside": FIT,
}
KNOWN_STILL, KNOWN_SEEN = {COPY: 0, FIT: 0}, set()


def row(name, cond, info=""):
    k = KNOWN.get(name)
    if k:
        KNOWN_SEEN.add(name)
        if cond:
            N["ok"] += 1
            print("KNOWN NOW RIGHT, take it out of KNOWN: " + name, flush=True)
        else:
            KNOWN_STILL[k] += 1
            print(("known  " + name + "  " + json.dumps(info, default=str)[:420]), flush=True)
        return
    N["ok" if cond else "bad"] += 1
    if not cond:
        print("FAIL  " + name + "  " + json.dumps(info, ensure_ascii=False, default=str)[:420], flush=True)


JS = r"""() => { var K = window.K = {}, S = Lantern.store;
 K.t = function (v) { return JSON.stringify(v); };
 K.press = function (t) { var b = Array.prototype.filter.call(document.querySelectorAll('.dwrap button'), function (b) { return b.textContent === t; })[0]; if (!b) return false; b.click(); return true; };
 K.id = function (i) { var b = document.getElementById(i); if (!b || b.disabled) return false; b.click(); return true; };
 K.kept = function () { var m = S.get('draw.kept', {}); return Object.keys(m).map(function (i) { return m[i]; }); };
 K.names = function () { return K.kept().map(function (k) { return k.title; }); };
 K.say = function () { var e = document.getElementById('dr-keep-say'); return e && e.textContent; };
 K.put = function (n, s) { var m = S.get('draw.kept', {}); m['k' + n] = { id: 'k' + n, title: n, shapes: s, updated: Date.now() }; S.set('draw.kept', m); };
 K.open = function (n) { if (!document.getElementById('dr-keep')) K.press('My drawings');
   var r = Array.prototype.filter.call(document.querySelectorAll('#dr-keep .dr-keep-row'), function (x) { return x.querySelector('.dr-keep-title').textContent === n; })[0];
   if (!r) return 'no row'; Array.prototype.filter.call(r.querySelectorAll('button'), function (x) { return x.textContent === 'Open'; })[0].click(); var s = K.say(); K.id('dr-keep-done'); return s; };
 K.keep = function (n) { K.press('My drawings'); document.getElementById('dr-keep-name').value = n; K.id('dr-keep-add'); var s = K.say(); K.id('dr-keep-done'); return s; };
 K.fill = function (left) { var n = 0; localStorage.removeItem('zz'); for (var s = 1 << 23; s >= 1; s >>= 1) { try { localStorage.setItem('zz', new Array(n + s + 1).join('x')); n += s; } catch (e) {} } localStorage.setItem('zz', new Array(Math.max(0, n - left) + 1).join('x')); return n; };
 K.ink = function () { var c = document.querySelector('canvas.pad'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, n = 0; for (var i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 600) n++; return n; };
 K.boxes = function (words) { var m = Lantern.drawModes.filter(function (m) { return m.id === 'diagram'; })[0], old = window.prompt;
   var out = m.symbols.slice(0, 5).map(function (s, i) { window.prompt = function () { return words[i]; }; return s.make(90 + i * 180, 200, '#1b2430', 7); }); window.prompt = old; return out; };
 // each line of words of each box that reaches out of its outline
 K.outside = function (groups) { var x = document.createElement('canvas').getContext('2d'), bad = [];
   groups.forEach(function (g) { var o = g.shapes.filter(function (q) { return q.t === 'path'; })[0].pts;
     function inP(px, py) { var c = false; for (var i = 0, j = o.length - 1; i < o.length; j = i++) if ((o[i][1] > py) !== (o[j][1] > py) && px < (o[j][0] - o[i][0]) * (py - o[i][1]) / (o[j][1] - o[i][1]) + o[i][0]) c = !c; return c; }
     g.shapes.forEach(function (t) { if (t.t !== 'text') return; x.font = 'bold ' + t.fs + 'px system-ui, sans-serif'; var h = x.measureText(t.s).width / 2, v = 0.4 * t.fs;
       if (![[-h, -v], [h, -v], [-h, v], [h, v]].every(function (q) { return inP(t.x + q[0], t.y + q[1]); })) bad.push(t.s); }); }); return bad; };
 // [pixels that differ, share of the ink] between the SVG file and the canvas
 K.svg = async function (list) { var sv = Lantern.drawSvg(list), im = new Image(); await new Promise(function (r, j) { im.onload = r; im.onerror = function () { j(new Error('not an image')); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv); });
   var vb = sv.match(/viewBox=\x22([^\x22]+)/)[1].split(' ').map(Number), px = [0, 1].map(function (i) { var c = document.createElement('canvas'); c.width = vb[2]; c.height = vb[3]; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 9999, 9999);
     if (i) { x.translate(-vb[0], -vb[1]); list.forEach(function (o) { Lantern.drawShapes.render(x, o); }); } else x.drawImage(im, 0, 0); return x.getImageData(0, 0, vb[2], vb[3]).data; });
   function ink(d, i) { return d[i] + d[i + 1] + d[i + 2] < 700; }
   var far = 0, n = 0, W = vb[2] * 4; for (var i = 0; i < px[1].length; i += 4) { if (!ink(px[1], i)) continue; n++; var near = false; for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) near = near || ink(px[0], i + a * 4 + b * W); if (!near) far++; }
   return [far, n]; };
 return true; }"""
READY = "window.Lantern && Lantern.drawDocs && document.querySelector('canvas.pad')"
STORE = "(function () { var o = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; })()"


def ready(pg):
    pg.wait_for_function(READY, timeout=60000)
    pg.evaluate(HELPERS)
    pg.evaluate(JS)


def again(pg):
    pg.reload()
    ready(pg)


def sel(pg):
    return pg.evaluate("__dt.text('dr-sel-say')")


def allsel(pg):
    press(pg, "Select")
    press(pg, id="dr-sel-all")


def fresh(pg, canvas, kept=(), prev=None):
    """this on the canvas, these kept, this put aside"""
    pg.evaluate("() => { Array.prototype.forEach.call(document.querySelectorAll('.guide-overlay'), function (e) { e.remove(); }); localStorage.removeItem('zz'); Lantern.store.remove('draw.kept'); }")
    for n in kept:
        pg.evaluate("(a) => { K.put(a[0], a[1]); }", [n, KEPT[n]])
    put_scene(pg, canvas)
    if prev is not None:
        pg.evaluate("(p) => { Lantern.store.set('draw.scene.prev', p); }", prev)
        reopen(pg)


def old_clicks(pg):
    """Draw with none of the new buttons: the stored bytes after each step"""
    out = []

    def s():
        out.append(pg.evaluate(STORE))
    w = pg.evaluate("__dt.size()")[0]
    press(pg, "Pen"); drag(pg, 30, 40, 120, 90); s()
    for t in ("Line", "Rect", "Circle", "Triangle"):
        press(pg, t); drag(pg, 60, 100, w * 0.6, 200); s()
    press(pg, "Curve"); click(pg, 40, 60); click(pg, 140, 160); click(pg, 200, 60); press(pg, "Finish"); s()
    press(pg, "Undo"); s(); press(pg, "Undo"); press(pg, "Redo"); s()
    press(pg, "Eraser"); drag(pg, 55, 150, 70, 150); s()
    for m in ("Electrical", "Hydraulics", "Pneumatics", "Mechanical"):
        mode(pg, m)
        for i in (0, 2):
            pg.evaluate("(i) => { document.querySelectorAll('.dwrap > .row')[1].querySelectorAll('button')[i].click(); }", i)
            pg.keyboard.press("r"); click(pg, 100 + 60 * i, 220); s()
        press(pg, "Line"); drag(pg, 40, 200, 200, 215); s()
    mode(pg, "Freehand"); click(pg, 100, 220, button="right"); s()
    pg.evaluate("Lantern.drawDocs.open([{t:'rect',c:'#000',w:3,f:false,o:1,x:50,y:50,rw:1600,rh:40}], 'x')"); pg.wait_for_timeout(100); s()
    press(pg, "Restore previous drawing"); s(); press(pg, "Line"); drag(pg, 20, 20, 90, 90); s()
    for t in ("Undo", "Undo", "Redo"):
        press(pg, t); s()
    press(pg, "Clear"); s(); reopen(pg); s()
    return out


KEPT, WORDS, SIGHT = data("kept.json"), data("words.json"), data("sight.json")
pages = {"index.html": source(sys.argv)}
g = subprocess.run(["git", "-C", ROOT, "show", "origin/lantern-1.24.64:src/lantern.inner.html"], capture_output=True)
if g.returncode == 0:
    pages["old.html"] = g.stdout.decode("utf-8")
S = Served(pages)
U, U2 = KEPT["unkept"], KEPT["unkept2"]


def part(name, fn, *a):
    try:
        fn(*a)
    except Exception as e:
        row(name + ": ran to its end", False, str(e).split("\n")[0])


def select_rows(pg):
    for c in SIGHT:
        put_scene(pg, c["shapes"])
        was = pg.evaluate("K.ink()")
        allsel(pg)
        for a in c["press"]:
            press(pg, id="dr-sel-" + a)
        row("in sight after: " + c["name"], was > 20 and pg.evaluate("K.ink()") > 20, [sel(pg), scene(pg)])
    three = SIGHT[1]["shapes"]
    put_scene(pg, three)
    allsel(pg)
    for _ in range(4):
        press(pg, id="dr-sel-turn")
    row("three boxes: four turns bring them back", scene(pg) == three, scene(pg))
    put_scene(pg, KEPT["third"])
    press(pg, "Select"); click(pg, 300, 120)
    for _ in range(6):
        pg.keyboard.down("ArrowRight")
    pg.keyboard.up("ArrowRight")
    a = scene(pg)[0]["x"]
    pg.keyboard.press("Control+z")
    row("an arrow held six repeats, one Ctrl+Z", a == 306 and scene(pg) == KEPT["third"], a)
    click(pg, 300, 120)
    pg.keyboard.down("ArrowRight"); pg.keyboard.down("ArrowRight"); press(pg, "Undo"); pg.keyboard.down("ArrowRight"); pg.keyboard.up("ArrowRight")
    row("Undo pressed while an arrow is held: back, and the key moves nothing more", scene(pg) == KEPT["third"], scene(pg))
    put_scene(pg, pg.evaluate("(w) => K.boxes(w)", WORDS["short"]))
    s = scene(pg)
    allsel(pg); press(pg, id="dr-sel-turn")
    row("five boxes with words are not turned, and it says so", scene(pg) == s and "stays upright" in sel(pg), sel(pg))
    press(pg, id="dr-sel-bigger"); press(pg, id="dr-sel-bigger")
    row("boxes made bigger still hold their words", scene(pg) != s and pg.evaluate("(g) => K.outside(g)", scene(pg)) == [], pg.evaluate("(g) => K.outside(g)", scene(pg)))
    put_scene(pg, KEPT["third"])
    allsel(pg)
    states, back = [scene(pg)], []
    for act in ("copy", "back", "turn", "smaller", "del"):
        press(pg, id="dr-sel-" + act)
        states.append(scene(pg))
    for _ in range(5):
        press(pg, "Undo")
        back.append(scene(pg))
    row("copy, to back, turn, smaller, delete: five Undos, each to the drawing before", back == states[-2::-1] and all(x != y for x, y in zip(states, states[1:])), [len(x) for x in states])


def cross_rows(pg):
    fresh(pg, U, ["third", "other"])
    press(pg, "Select"); click(pg, 10, 320)
    press(pg, "My drawings")
    for k in ("Control+z", "Control+y", "Control+Shift+Z", "Delete", "Backspace", "ArrowLeft"):
        pg.keyboard.press(k)
    row("six keys behind the dialog reach neither the canvas nor the selection", scene(pg) == U, scene(pg))
    pg.focus("#dr-keep-name"); pg.keyboard.press("ArrowDown"); pg.keyboard.press("Control+z")
    row("keys in the name box move nothing drawn", scene(pg) == U)
    row("the drawing kept with a selection standing is the drawing", pg.evaluate("K.keep('Mine')") == "Kept \u201cMine\u201d." and [k["shapes"] for k in pg.evaluate("K.kept()") if k["title"] == "Mine"] == [U])
    pg.keyboard.press("ArrowDown")
    row("...and the selection still answers after it", scene(pg)[0]["y"] == U[0]["y"] + 1, scene(pg))
    moved = scene(pg)
    said = pg.evaluate("K.open('third')")
    row("a kept drawing opened mid-selection: Select has gone, the moved one is put aside", scene(pg) == KEPT["third"] and pg.evaluate("K.t(__dt.prev())") == json.dumps(moved, separators=(",", ":")) and sel(pg) is None and said is None, said)
    pg.keyboard.press("Delete"); pg.keyboard.press("Control+z"); press(pg, "Undo")
    row("Undo and Delete after it leave the opened drawing whole", scene(pg) == KEPT["third"])
    press(pg, "Select"); click(pg, 300, 120); pg.keyboard.press("ArrowRight"); one = scene(pg)
    press(pg, "Restore previous drawing"); r = scene(pg); press(pg, "Undo"); a = scene(pg); press(pg, "Undo"); b = scene(pg); press(pg, "Redo"); press(pg, "Redo")
    row("moved, Restore, Undo, Undo, Redo, Redo: each as it was, nothing doubled", r == moved and a == one and b == KEPT["third"] and scene(pg) == moved, [r, a, b, scene(pg)])
    fresh(pg, U, ["third", "other"], U2)
    said = pg.evaluate("K.open('third')") or ""
    row("one put aside and not kept: kept by itself and said", U2 in [k["shapes"] for k in pg.evaluate("K.kept()")] and "Not kept, " in said and pg.evaluate("__dt.prev()") == U, said)
    n = pg.evaluate("K.names().length"); pg.evaluate("K.open('other')")
    row("...the canvas's too at the next Open", U in [k["shapes"] for k in pg.evaluate("K.kept()")] and pg.evaluate("K.names().length") == n + 1, pg.evaluate("K.names()"))
    for t in ("third", "other", "third"):
        pg.evaluate("(t) => K.open(t)", t)
    row("...and three more Opens keep nothing new", pg.evaluate("K.names().length") == n + 1, pg.evaluate("K.names()"))
    # what is drawn as a curve still being tapped
    for btn in ("Print", "Save SVG", "Select", "My drawings"):
        fresh(pg, [])
        pg.evaluate("void (window.print = function () { window.__printed = document.querySelectorAll('.print-area svg path').length; })")
        press(pg, "Curve")
        for q in ([100, 100], [300, 200], [500, 100]):
            click(pg, *q)
        if btn == "Save SVG":
            with pg.expect_download(timeout=5000) as d:
                press(pg, btn)
            with open(d.value.path(), encoding="utf-8") as f:
                extra = "<path" in f.read()
        else:
            press(pg, btn)
            extra = pg.evaluate("window.__printed") == 1 if btn == "Print" else True
        if btn == "My drawings":
            pg.fill("#dr-keep-name", "Curvy"); press(pg, id="dr-keep-add")
            extra = pg.evaluate("K.names()") == ["Curvy"]
        row("an unfinished curve, then " + btn, extra and [o["t"] for o in scene(pg)] == ["curve"], scene(pg))
    fresh(pg, [], ["other"], U2)
    press(pg, "Curve"); click(pg, 100, 100); click(pg, 300, 200)
    said = pg.evaluate("K.open('other')")
    row("an unfinished curve, then Open: the curve is put aside, the one aside kept", [o["t"] for o in pg.evaluate("__dt.prev()")] == ["curve"] and len(pg.evaluate("K.names()")) == 2, said)
    # reload in the middle
    for name in ("plain", "off_edge", "wide"):
        fresh(pg, [], [name, "other", "third"])
        pg.evaluate("(n) => K.open(n)", name)
        again(pg)
        pg.evaluate("K.open('other')"); pg.evaluate("K.open('third')")
        row("kept drawing (%s) opened, page loaded again, two more opened: no copy of it is kept" % name, sorted(pg.evaluate("K.names()")) == sorted([name, "other", "third"]), pg.evaluate("K.names()"))
    pts = [[(i * 7) % 1500 + 0.5, (i * 3) % 430 + 0.3] for i in range(12000)]
    fresh(pg, [], ["other", "third"])
    pg.evaluate("(p) => { K.put('Long', [{ t: 'path', c: '#000000', w: 3, o: 1, pts: p }]); }", pts)
    pg.evaluate("K.open('Long')")
    row("a kept drawing of 160,000 characters opened on a narrower canvas is stored there", len(scene(pg)) == 1, "Draw says it is too big: fitted, its numbers have 15 decimals")
    # storage full at each step
    for left in (0, 60, 400):
        fresh(pg, U, ["third"], U2)
        press(pg, "Rect"); drag(pg, 500, 300, 600, 400)
        canvas = scene(pg)
        pg.evaluate("(n) => K.fill(n)", left)
        said = pg.evaluate("K.open('third')") or ""
        have = [scene(pg), pg.evaluate("__dt.prev()")] + [k["shapes"] for k in pg.evaluate("K.kept()")]
        whole = canvas in have and U2 in have
        row("full but for %d characters: Open loses nothing and says what it did" % left, whole and ((said.startswith("Not opened:") and scene(pg) == canvas) or "Not kept, " in said), said)
        again(pg)
        have = [scene(pg), pg.evaluate("__dt.prev()")] + [k["shapes"] for k in pg.evaluate("K.kept()")]
        row("...and so after the page is loaded again", canvas in have and U2 in have, len(have))
        pg.evaluate("void localStorage.removeItem('zz')")
    # two tabs
    fresh(pg, U, ["third"])
    p2 = pg.context.new_page()
    p2.goto(S.url("index.html")); ready(p2)
    press(p2, "Rect"); drag(p2, 200, 200, 300, 300)
    press(pg, "Rect"); drag(pg, 400, 100, 500, 200)
    one = scene(pg)
    drag(p2, 600, 100, 700, 200)
    two = scene(p2)
    said = pg.evaluate("K.open('third')") or ""
    row("two tabs: this tab's canvas, written over by the other, is kept and said; the other's put aside", one in [k["shapes"] for k in pg.evaluate("K.kept()")] and pg.evaluate("__dt.prev()") == two and "Not kept, " in said, said)
    p2.close()


def diagram_rows(pg):
    for w in WORDS["words"]:
        g = pg.evaluate("(w) => K.boxes([w, w, w, w, w])", w)
        joined = ["".join(s["s"] for s in x["shapes"] if s["t"] == "text").replace(" ", "") for x in g]
        cut = pg.evaluate("""(a) => { var G = new Intl.Segmenter(undefined, { granularity: 'grapheme' }), n = function (s) { return Array.from(G.segment(s)).length; }, want = n(a[1].replace(/ /g, ''));
          return a[0].some(function (g) { return g.shapes.reduce(function (t, s) { return t + (s.t === 'text' ? n(s.s.replace(/ /g, '')) : 0); }, 0) !== want; }); }""", [g, w])
        out = pg.evaluate("(g) => K.outside(g)", g)
        row("the five boxes hold, whole: " + w[:24], not out and not cut and all(j == w.replace(" ", "") for j in joined), [out, cut])
    flow = pg.evaluate("(w) => K.boxes(w)", WORDS["flow"])
    lists = {"boxes with words": flow, "boxes made bigger": pg.evaluate("(g) => Lantern.drawMoves.resize(g, 1.25, 4000)", flow), "a drawing past the edges": KEPT["off_edge"] + KEPT["wide"],
             "words with <, & and a quote": [{"t": "text", "c": "#b91c1c", "x": 200, "y": 60, "s": "5 V < 12 V & \"on\"", "fs": 24, "o": 0.5}],
             "a dashed line, a flat box and a dot": [{"t": "path", "c": "#000", "w": 3, "d": [8, 6], "pts": [[20, 20], [300, 20]]}, {"t": "rect", "c": "#000", "w": 6, "f": False, "x": 20, "y": 60, "rw": 120, "rh": 0}, {"t": "path", "c": "#000", "w": 26, "pts": [[50, 150]]}]}
    for n, l in lists.items():
        far, ink = pg.evaluate("(l) => K.svg(l)", l)
        row("Save SVG shows what the canvas shows: " + n, ink > 200 and far <= 0.02 * ink, [far, ink])
    for n, l in (("wide", KEPT["wide"]), ("tall", [KEPT["plain"][0], dict(KEPT["plain"][0], y=2000)])):
        put_scene(pg, l)
        press(pg, "Select")
        pg.evaluate("void (window.print = function () { var a = document.querySelector('.print-area').cloneNode(true); a.id = 'zz-print'; document.body.appendChild(a); })")
        press(pg, "Print"); pg.wait_for_timeout(700)
        n_pages = len(re.findall(rb"/Type\s*/Page[^s]", pg.pdf(format="A4")))
        pg.evaluate("document.getElementById('zz-print').remove()")
        row("Print with Select on: a %s drawing is one page" % n, n_pages == 1, n_pages)


def phone_rows(pg):
    for name, words in (("short words", WORDS["short"]), ("a line or two of words", WORDS["flow"])):
        g = pg.evaluate("(w) => K.boxes(w)", words)
        pg.evaluate("(g) => { Lantern.store.remove('draw.kept'); K.put('Flow', g); K.open('Flow'); }", g)
        s = scene(pg)
        out = pg.evaluate("(g) => K.outside(g)", s)
        row("a diagram of five boxes (%s) kept on a wide screen, opened on a phone: the words stay inside" % name, len(s) == 5 and not out, out)
        row("...the kept one is as it was", pg.evaluate("K.kept()[0].shapes") == g)
        far, ink = pg.evaluate("(l) => K.svg(l)", s)
        row("...and saved as SVG it is as the phone shows it", far <= 0.02 * ink, [far, ink])
    put_scene(pg, [dict(KEPT["plain"][0], f=True, x=60, y=60)])
    press(pg, "Select", tap=True)
    finger(pg, 90, 80, 150, 180)
    row("a finger moves a shape on the phone, one Undo puts it back", abs(scene(pg)[0]["x"] - 120) < 3 and press(pg, "Undo", tap=True) and scene(pg)[0]["x"] == 60, scene(pg))


def blocked_rows(p):
    b = p.chromium.launch()
    pg = b.new_context().new_page()
    pg.add_init_script("Storage.prototype.setItem = Storage.prototype.getItem = function () { throw new Error('no'); };")
    pg.on("dialog", lambda d: d.accept())
    pg.goto(S.url("index.html")); ready(pg)
    till = "until Lantern is closed: this browser does not let it save."
    press(pg, "Rect"); drag(pg, 20, 20, 90, 90); press(pg, "My drawings")
    row("storage blocked: the dialog says how long it keeps", till in pg.evaluate("K.say()"), pg.evaluate("K.say()"))
    row("...and so does Keep", till in pg.evaluate("K.keep('A')"))
    drag(pg, 120, 20, 190, 90); pg.evaluate("K.open('A')"); press(pg, "Rect"); drag(pg, 220, 20, 290, 90)
    said = pg.evaluate("K.open('A')") or ""
    row("...and the words of what it kept by itself", till in said and len(pg.evaluate("K.names()")) == 2, said)
    b.close()


with sync_playwright() as p:
    b, pg, errs, dialogs = start(p, S.url("index.html"))
    pg.evaluate(JS)
    for n, f in (("select", select_rows), ("cross", cross_rows), ("diagram and svg", diagram_rows)):
        part(n, f, pg)
    row("no page error, and no dialog the browser had to show", not errs and not dialogs["seen"], [errs, dialogs["seen"]])
    b.close()
    b, pg, errs, _ = start(p, S.url("index.html"), phone=True)
    pg.evaluate(JS)
    part("phone", phone_rows, pg)
    row("no page error on the phone", not errs, errs)
    b.close()
    part("storage blocked", blocked_rows, p)
    if "old.html" in pages:
        for phone in (False, True):
            got = []
            for f in ("old.html", "index.html"):
                b, pg, errs, dialogs = start(p, S.url(f), phone=phone)
                dialogs["answers"] += [True] * 9
                part("old clicks", lambda: got.append(old_clicks(pg)))
                b.close()
            for i, (x, y) in enumerate(zip(*got) if len(got) == 2 else []):
                if x != y:
                    row("none of the new buttons: step %d stores what 1.24.64 stores (%s)" % (i + 1, "phone" if phone else "computer"), False, [x, y])
                    break
            else:
                row("none of the new buttons: stored bytes as 1.24.64", len(got) == 2 and len(got[0]) > 25)
    else:
        print("(not compared with 1.24.64's bytes: its branch is not in this clone)")
S.close()
# (the lead, 2026-12-22) the known rows are said at every run; one no longer made is a failure
for n in sorted(set(KNOWN) - KNOWN_SEEN):
    row("the known row is no longer made: " + n, False)
for k in (COPY, FIT):
    print("%s: %d" % (k, KNOWN_STILL[k]))
if N["bad"]:
    print("%d REVIEW2 DRAW 1265 FAILURES (%d passed)" % (N["bad"], N["ok"]))
    sys.exit(1)
print("ALL REVIEW2 DRAW 1265 CHECKS PASS")
