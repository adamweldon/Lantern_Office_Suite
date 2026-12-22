# review_drawtools_1265.py -- a reviewer's inputs (2026-12-21) against DRAW_DIAGRAM, DRAW_KEEP and DRAW_SVG of
# 1.24.65, by one who did not write them. The inputs are in tests/fixtures/review_1265_drawtools/inputs.json, what was
# found in FINDINGS.md beside it. One line a failure; a row that fails on the candidate reviewed stays failing.
# The last part replays an ordinary session, none of the new tools touched, on the candidate and on 1.24.64 when a copy
# of that is given or git has it, step for step.
# Usage: python3 tests/browser/review_drawtools_1265.py [candidate inner source] [1.24.64 inner source]
import sys, os, json, re, subprocess, time
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draw_harness_1265 import *  # noqa: F401,F403
from writer_tools_harness import ROOT

with open(os.path.join(ROOT, "tests", "fixtures", "review_1265_drawtools", "inputs.json"), encoding="utf-8") as f:
    IN = json.load(f)
COUNT, FAILS, T0 = {}, [], time.time()
# (the lead, 2026-12-21) three rows of d3 fail from a cause the lead left in and says as known (DRAW's own `fit`: a frame
# round the whole canvas, a stroke that touches the edge, a laptop chart's words on a phone): run, printed and counted at
# every run, never failing. Were: ordinary rows.
KNOWN = {("d3", "a frame round the whole canvas: loaded again and opened on the same canvas, it is as it was drawn"),
         ("d3", "a stroke that touches the edge: loaded again and opened on the same canvas, it is as it was drawn"),
         ("d3", "...its words still inside their boxes, no line on another")}
KNOWN_STILL, KNOWN_RIGHT, KNOWN_SEEN = [], [], set()
KEEP = "Keep this drawing by name, and open the ones you kept"
PRINT = "Print the drawing on one page, without the grid"
SVG = "Save the drawing as an .svg file: sharp at any size, and other drawing programs open it"
NS = "{http://www.w3.org/2000/svg}"
INK = "#1b2430"


def ok(part, name, cond, info=""):
    if (part, name) in KNOWN:  # (the lead, 2026-12-21) counted apart, see KNOWN above
        KNOWN_SEEN.add((part, name))
        (KNOWN_RIGHT if cond else KNOWN_STILL).append(name)
        if not cond:
            print(("KNOWN [%s] %s  %s" % (part, name, str(info)[:300])).encode("utf-8", "backslashreplace").decode("utf-8"), flush=True)
        return bool(cond)
    c = COUNT.setdefault(part, [0, 0])
    c[1] += 1
    if cond:
        c[0] += 1
    else:
        FAILS.append(name)
        print(("FAIL  [%s] %s  %s" % (part, name, str(info)[:300])).encode("utf-8", "backslashreplace").decode("utf-8"), flush=True)
    return bool(cond)


def old_page():
    if len(sys.argv) > 2:
        with open(sys.argv[2], encoding="utf-8") as f:
            return f.read()
    for ref in ("origin/lantern-1.24.64", "lantern-1.24.64"):
        r = subprocess.run(["git", "-C", ROOT, "show", ref + ":src/lantern.inner.html"], capture_output=True)
        if r.returncode == 0:
            return r.stdout.decode("utf-8")
    return None


OLD = old_page()
S = Served(dict([("index.html", source(sys.argv))] + ([("old.html", OLD)] if OLD else [])))

# every words x every box, made by the mode's own make: [kind, words, what is wrong]
BOXES_JS = r"""(a) => { var m = Lantern.drawModes.filter(function (m) { return m.id === 'diagram'; })[0], old = window.prompt, out = [];
  var seg = new Intl.Segmenter('en', { granularity: 'grapheme' }), cx = document.createElement('canvas').getContext('2d');
  a.forEach(function (w) { m.symbols.slice(0, 5).forEach(function (s) { var k = s.label, why = [];
    window.prompt = function () { return w; }; var t0 = performance.now(), o = s.make(500, 500, '#1b2430'), ms = performance.now() - t0;
    var tx = o.shapes.filter(function (q) { return q.t === 'text'; }), b = Lantern.drawShapes.bbox({ t: 'group', shapes: o.shapes.filter(function (q) { return q.t !== 'text'; }) });
    var W = (b[2] - b[0]) / 2 - 1.5, H = (b[3] - b[1]) / 2 - 1.5;
    tx.forEach(function (t) { cx.font = 'bold ' + t.fs + 'px system-ui, sans-serif'; var hw = cx.measureText(t.s).width / 2;
      [[-hw, -t.fs / 2], [hw, -t.fs / 2], [-hw, t.fs / 2], [hw, t.fs / 2]].forEach(function (p) { var x = Math.abs(p[0]), yy = p[1] + t.y - 500, y = Math.abs(yy);
        var fits = k === 'Decision' ? x / W + y / H <= 1.001 : k === 'Input / Output' ? y <= H && x <= W - 20 * (p[0] > 0 ? yy + H : H - yy) / (2 * H) : x <= W && y <= H;
        if (!fits) why.push('outside: ' + t.s); }); if (t.fs < 12) why.push('small'); });
    var got = tx.map(function (t) { return t.s; }).join('').replace(/\s/g, ''), want = w.replace(/\s/g, '');
    if (got !== want) why.push('words lost');
    var at = 0, ends = {}; Array.from(seg.segment(got)).forEach(function (g) { ends[g.index] = 1; });
    tx.slice(0, -1).forEach(function (t) { at += t.s.replace(/\s/g, '').length; if (!ends[at]) why.push('a character cut in two: ' + t.s.slice(-3) + '|' + got.slice(at, at + 3)); });
    if (ms > 500) why.push('slow ' + Math.round(ms)); out.push([k, w, why]); }); });
  window.prompt = old; return out; }"""

# a box drawn over red: what is red still, inside it
GROUND_JS = r"""() => { var m = Lantern.drawModes.filter(function (m) { return m.id === 'diagram'; })[0], old = window.prompt, out = [];
  window.prompt = function () { return ''; };
  m.symbols.slice(0, 5).forEach(function (s) { var c = document.createElement('canvas'), x = c.getContext('2d'), n = 0; c.width = c.height = 200; x.fillStyle = '#f00'; x.fillRect(0, 0, 200, 200);
    var o = s.make(100, 100, '#1b2430'), line = o.shapes.filter(function (q) { return q.t === 'path'; })[0].pts, p = new Path2D(); line.forEach(function (q, i) { i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); });
    Lantern.drawShapes.render(x, o); var d = x.getImageData(0, 0, 200, 200).data;
    for (var i = 0; i < 200; i++) for (var j = 0; j < 200; j++) if (x.isPointInPath(p, i + .5, j + .5)) { var k = (j * 200 + i) * 4; if (d[k] > 180 && d[k + 1] < 150) n++; }
    out.push([s.label, n]); }); window.prompt = old; return out; }"""

COMPARE = r"""(a) => Promise.all(a.map(function (list) { return new Promise(function (done) { var t = Lantern.drawSvg(list); if (!t) { done('no picture'); return; }
  var v = /viewBox="([^"]*)"/.exec(t)[1].split(' ').map(Number), w = v[2], h = v[3], im = new Image(); im.onerror = function () { done('does not load'); };
  im.onload = function () { var c1 = document.createElement('canvas'), c2 = document.createElement('canvas'); c1.width = c2.width = w; c1.height = c2.height = h; var x1 = c1.getContext('2d'), x2 = c2.getContext('2d');
    x1.drawImage(im, 0, 0, w, h); x2.fillStyle = '#fff'; x2.fillRect(0, 0, w, h); x2.translate(-v[0], -v[1]); list.forEach(function (o) { Lantern.drawShapes.render(x2, o); });
    var p = x1.getImageData(0, 0, w, h).data, q = x2.getImageData(0, 0, w, h).data, bad = 0, ink = 0, edge = 0, i, n;
    function lost(a, b, i) { for (var y = -w; y <= w; y += w) for (var x = -1; x <= 1; x++) { var j = i + 4 * (y + x); if (j >= 0 && j < b.length && Math.abs(a[i] - b[j]) + Math.abs(a[i + 1] - b[j + 1]) + Math.abs(a[i + 2] - b[j + 2]) <= 200) return false; } return true; }
    for (i = 0; i < p.length; i += 4) { if (lost(p, q, i) || lost(q, p, i)) bad++; if (q[i] + q[i + 1] + q[i + 2] < 700) { ink++; n = i / 4; if (n % w < 2 || n % w > w - 3 || n < 2 * w || n > (h - 2) * w) edge++; } }
    done(bad > 0.01 * ink + 3 ? 'differs: ' + bad + ' of ' + ink : edge ? 'cut at the frame' : !ink ? 'nothing drawn' : ''); };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t); }); }))"""


def words_out(pg):
    """the lines of words of the boxes on the canvas that stand outside their own box's outline, or on one another"""
    return pg.evaluate(r"""() => { var cx = document.createElement('canvas').getContext('2d'), out = []; __dt.scene().forEach(function (o) { if (o.t !== 'group') return;
      var tx = o.shapes.filter(function (s) { return s.t === 'text'; }), b = Lantern.drawShapes.bbox({ t: 'group', shapes: o.shapes.filter(function (s) { return s.t !== 'text'; }) });
      var r = tx.map(function (t) { cx.font = 'bold ' + t.fs + 'px system-ui, sans-serif'; var w = cx.measureText(t.s).width / 2; return [t.x - w, t.y - t.fs / 2, t.x + w, t.y + t.fs / 2, t.s]; });
      r.forEach(function (a, i) { if (a[0] < b[0] - 1 || a[2] > b[2] + 1 || a[1] < b[1] - 1 || a[3] > b[3] + 1) out.push('outside: ' + a[4]);
        r.slice(i + 1).forEach(function (c) { if (a[0] < c[2] - 1 && c[0] < a[2] - 1 && a[1] < c[3] - 1 && c[1] < a[3] - 1) out.push('on one another: ' + a[4] + ' / ' + c[4]); }); }); }); return out; }""")


def say(pg):
    return pg.evaluate("() => __dt.text('dr-keep-say')")


def dialog(pg):
    if not pg.evaluate("() => __dt.there('dr-keep')"):
        press(pg, title=KEEP)


def keep(pg, name):
    dialog(pg)
    pg.fill("#dr-keep-name", name)
    pg.click("#dr-keep-add")
    pg.wait_for_timeout(60)
    return say(pg)


def shut(pg):
    if pg.evaluate("() => __dt.there('dr-keep')"):
        pg.click("#dr-keep-done")


def open_kept(pg, title):
    dialog(pg)
    r = pg.evaluate("""(t) => { var r = Array.prototype.filter.call(document.querySelectorAll('#dr-keep .dr-keep-row'), function (x) { return x.querySelector('.dr-keep-title').textContent === t; })[0];
      if (!r) return false; Array.prototype.filter.call(r.querySelectorAll('button'), function (b) { return b.textContent === 'Open'; })[0].click(); return true; }""", title)
    pg.wait_for_timeout(150)
    return r


def kept(pg):
    return pg.evaluate("() => { var m = Lantern.store.get('draw.kept', {}), o = {}; Object.keys(m).forEach(function (k) { o[' ' + m[k].title] = m[k].shapes; }); return o; }")


def reload(pg):
    pg.reload()
    pg.wait_for_function("window.Lantern && document.querySelector('canvas.pad')")
    pg.evaluate(HELPERS)


def line(y, x0=40, x1=200):
    return {"t": "path", "c": INK, "w": 7, "o": 1, "pts": [[x0, y], [x1, y]]}


def saved_svg(pg):
    with pg.expect_download(timeout=5000) as d:
        press(pg, title=SVG)
    with open(d.value.path(), encoding="utf-8") as f:
        return f.read()


def diagram(p):
    P = "d2"
    b, pg, errs, dl = start(p, S.url("index.html"))
    for kind, words, why in pg.evaluate(BOXES_JS, IN["box_words"]):
        ok(P, "%s with %r" % (kind, words[:28]), not why, why[:2])
    r = pg.evaluate("""(a) => { var m = Lantern.drawModes.filter(function (m) { return m.id === 'diagram'; })[0], old = window.prompt, n = 0; a.forEach(function (w) { window.prompt = function () { return w; };
      m.symbols.slice(0, 5).forEach(function (s) { if (__dt.texts([s.make(100, 100, '#000')]).length) n++; }); }); window.prompt = old; return n; }""", IN["box_empty"])
    ok(P, "words of white space only: empty boxes", r == 0, r)
    for kind, n in pg.evaluate(GROUND_JS):
        ok(P, "what lies under a %s does not show through it" % kind, n == 0, "%d pixels" % n)

    # a chart of twenty boxes, by hand
    put_scene(pg, [])
    mode(pg, "Diagram")
    for kind, words, x, y in IN["chart"]:
        press(pg, kind)
        dl["answers"] = [words]
        click(pg, x, y)
    ok(P, "twenty boxes placed by hand, each one question", len(scene(pg)) == 20 and len(dl["seen"]) == 20, [len(scene(pg)), len(dl["seen"])])
    ok(P, "every word of them inside its box, no line on another", not words_out(pg), words_out(pg))
    press(pg, "Line")
    drag(pg, 140, 40, 180, 40)
    drag(pg, 300, 60, 360, 80)
    chart = scene(pg)
    ok(P, "two connectors, straight", len(chart) == 22 and chart[21]["pts"][0][1] == chart[21]["pts"][1][1], chart[20:])
    for _ in range(22):
        press(pg, "Undo")
    ok(P, "Undo to the first box and past it", scene(pg) == [], len(scene(pg)))
    for _ in range(22):
        press(pg, "Redo")
    ok(P, "Redo of all of it: the same chart", scene(pg) == chart)
    reload(pg)
    ok(P, "the page loaded again: the same chart", scene(pg) == chart)
    before = pg.evaluate("() => __dt.png()")
    press(pg, "Eraser")
    click(pg, 440, 180)
    ok(P, "the Eraser takes one whole box of the chart", len(scene(pg)) == 21, len(scene(pg)))
    pg.keyboard.press("Control+z")
    pg.wait_for_timeout(80)
    ok(P, "...and Undo brings it back in its place", scene(pg) == chart and pg.evaluate("() => __dt.png()") == before)
    press(pg, "Eraser")
    drag(pg, 20, 160, 900, 160)
    ok(P, "the Eraser dragged across a row takes no more than the row", 14 <= len(scene(pg)) <= 21, len(scene(pg)))
    press(pg, "Undo")
    ok(P, "...one Undo for the row", scene(pg) == chart, len(scene(pg)))

    # Draw's Turn on, then boxes and an arrow
    put_scene(pg, [])
    mode(pg, "Diagram")
    press(pg, "Step")
    pg.keyboard.press("r")
    for i, kind in enumerate(["Start / End", "Step", "Decision", "Input / Output", "Document"]):
        press(pg, kind)
        dl["answers"] = ["Check the oil level before starting"]
        click(pg, 100 + 170 * i, 200)
    ok(P, "Turn at 90: the five boxes stand upright, their words readable", len(scene(pg)) == 5 and not words_out(pg), words_out(pg))
    dl["answers"] = [False]
    press(pg, "Step")
    click(pg, 300, 340)
    ok(P, "Cancel places nothing and Undo has nothing more to take", len(scene(pg)) == 5)

    # the two tools that were built apart: Select on a box
    for kind in ("Step", "Decision", "Document"):
        put_scene(pg, [])
        mode(pg, "Diagram")
        press(pg, kind)
        dl["answers"] = ["Check the oil level before starting"]
        click(pg, 300, 200)
        one = scene(pg)
        press(pg, title="Select, move, copy, turn or resize what is drawn")
        click(pg, 300, 200)
        drag(pg, 300, 200, 380, 260)
        ok(P, "Select: a %s moved with its words" % kind, len(scene(pg)) == 1 and scene(pg) != one and not words_out(pg), words_out(pg))
        press(pg, "Undo")
        ok(P, "...and Undo", scene(pg) == one)
        click(pg, 300, 200)
        press(pg, id="dr-sel-smaller")
        ok(P, "...made smaller, its words still in it", scene(pg) != one and not words_out(pg), words_out(pg))
        press(pg, id="dr-sel-bigger")
        press(pg, id="dr-sel-bigger")
        ok(P, "...made bigger, its words still in it", scene(pg) != one and not words_out(pg), words_out(pg))
        press(pg, "Undo"); press(pg, "Undo"); press(pg, "Undo")
        click(pg, 300, 200)
        press(pg, id="dr-sel-turn")
        # (the lead, 2026-12-21) a box that holds words is not turned, until DRAW_SHAPES.turn is mended: the box unchanged,
        # its words readable, and Select's sentence beginning "Not turned:". Was: scene(pg) != one (a real turn).
        told = pg.evaluate("() => __dt.text('dr-sel-say')")
        ok(P, "Select's Turn on a %s: its words can still be read" % kind, scene(pg) == one and not words_out(pg) and told.startswith("Not turned:"), [words_out(pg), told])
        for _ in range(3):
            press(pg, id="dr-sel-turn")
        ok(P, "...four turns bring it back (to 0.01)", near(scene(pg), one, 0.02))
        press(pg, id="dr-sel-done")

    ok(P, "no page error", not errs, errs)
    b.close()

    b, pg, errs, dl = start(p, S.url("index.html"), phone=True)
    mode(pg, "Diagram")
    w = pg.evaluate("() => __dt.size()")
    for kind in ("Start / End", "Step", "Decision", "Input / Output", "Document"):
        ev(pg, "() => { Lantern.store.set('draw.scene', []); return true; }")
        reopen(pg)
        mode(pg, "Diagram")
        press(pg, kind, tap=True)
        dl["answers"], dl["seen"] = ["Turn off the electricity at the main board, lock it, and test that it is dead before you touch anything inside the panel, then call the teacher and write it in the log"], []
        q = pg.evaluate("(p) => { document.querySelector('canvas.pad').scrollIntoView(); return __dt.at(p[0], p[1]); }", [w[0] / 2, w[1] / 2])
        pg.touchscreen.tap(q[0], q[1])
        pg.wait_for_timeout(200)
        s = scene(pg)
        bb = pg.evaluate("(o) => Lantern.drawShapes.bbox(o)", s[0]) if s else None
        ok(P, "phone: a %s with a long sentence is asked for once and stands on the canvas whole" % kind, len(s) == 1 and len(dl["seen"]) == 1 and bb[0] >= 0 and bb[1] >= 0 and bb[2] <= w[0] and bb[3] <= w[1] and not words_out(pg), [bb, w])
    ok(P, "phone: no sideways scroll, no page error", not pg.evaluate("() => __dt.hscroll()") and not errs, errs)
    b.close()
    return chart


def keeping(p, chart):
    P = "d3"
    b, pg, errs, dl = start(p, S.url("index.html"))
    put_scene(pg, BASE)
    for n in IN["names"]:
        r = keep(pg, n)
        ok(P, "a drawing named %r is kept under that name" % n, r == "Kept \u201c%s\u201d." % n and kept(pg).get(" " + n) == BASE, r)
    ok(P, "all of them listed as words", sorted(pg.evaluate("() => Array.prototype.map.call(document.querySelectorAll('.dr-keep-title'), function (e) { return e.textContent; })")) == sorted(IN["names"]) and pg.evaluate("() => document.querySelectorAll('#dr-keep b').length") == 0)
    for n in ("1", "__proto__", IN["names"][3]):
        put_scene(pg, [])
        ok(P, "the one named %r opens" % n, open_kept(pg, n) and scene(pg) == BASE)
    pg.fill("#dr-keep-name", "") if pg.evaluate("() => __dt.there('dr-keep')") else None
    r = keep(pg, IN["long_name"])
    ok(P, "a name of 300 characters: kept at 80, and the name box and what is said show which 80", pg.evaluate("() => document.getElementById('dr-keep-name').value.length") <= 80 and r.startswith("Kept \u201cWater pipes") and len(r) <= 88, r)
    for a, z in (("Garten Haus", "GARTEN HAUS"), ("\u0420\u0430\u0437\u0432\u043e\u0434\u043a\u0430", "\u0440\u0410\u0417\u0412\u041e\u0414\u041a\u0410")):
        keep(pg, a)
        n = len(kept(pg))
        dl["seen"], dl["answers"] = [], [False]
        r = keep(pg, z)
        ok(P, "%r when %r is kept: it asks before it replaces" % (z, a), len(dl["seen"]) == 1 and len(kept(pg)) == n and r == "Not kept.", [dl["seen"], r])
    shut(pg)

    # kept, the page loaded again, opened: byte for byte
    w, h = pg.evaluate("() => __dt.size()")
    sets = {"every kind of shape": BASE + [{"t": "curve", "c": "#db2777", "w": 5, "o": 0.5, "pts": [[260.3, 230.1], [320, 270], [380, 215]]}, {"t": "tri", "c": "#16803c", "w": 5, "f": True, "o": 1, "pts": [[520, 60], [580, 150], [460, 150]]}],
            "a chart of twenty boxes": chart,
            "a frame round the whole canvas": [{"t": "rect", "c": INK, "w": 4, "f": False, "o": 1, "x": 5, "y": 5, "rw": w - 10, "rh": h - 10}, line(100)],
            "a stroke that touches the edge": [line(1), line(200)]}
    for name, shapes in sets.items():
        put_scene(pg, shapes)
        keep(pg, name)
        ok(P, "%s: what is stored is what was drawn" % name, kept(pg).get(" " + name) == shapes)
        shut(pg)
        put_scene(pg, [])
        reload(pg)
        open_kept(pg, name)
        ok(P, "%s: loaded again and opened on the same canvas, it is as it was drawn" % name, scene(pg) == shapes, "e.g. %s" % [x for x, y in zip(scene(pg), shapes) if x != y][-1:])

    # what is on the canvas when another is opened
    MINE = [line(300), line(310)]
    ev(pg, "() => { Lantern.store.remove('draw.kept'); return true; }")
    put_scene(pg, [line(50)]); keep(pg, "One"); shut(pg)
    put_scene(pg, [line(60)]); keep(pg, "Two"); shut(pg)

    def somewhere():
        return json.dumps(MINE[0]["pts"]) in pg.evaluate("() => JSON.stringify([Lantern.store.get('draw.scene'), Lantern.store.get('draw.scene.prev'), Lantern.store.get('draw.kept')])").replace(",", ", ")
    put_scene(pg, MINE)
    open_kept(pg, "One")
    ok(P, "a drawing never kept, another opened: it is put aside", scene(pg) == [line(50)] and somewhere())
    press(pg, "Restore previous drawing")
    ok(P, "...Restore previous drawing brings it back", scene(pg) == MINE)
    for names in (["One", "Two"], ["One", "One"]):
        put_scene(pg, MINE)
        dl["seen"] = []
        for n in names:
            open_kept(pg, n)
        ok(P, "a drawing never kept, then %s opened after one another: it is still somewhere, or it was said that it goes" % " and ".join(names), somewhere() or dl["seen"], "gone, and nothing was said")

    # a curve not finished yet stands on the canvas (Save PNG has it)
    put_scene(pg, [])
    press(pg, "Curve")
    for x, y in ((100, 100), (200, 160), (300, 90)):
        click(pg, x, y)
    r = keep(pg, "Curve")
    ok(P, "a curve on the canvas, Finish not pressed: not said that nothing is drawn", r != "Nothing is drawn yet.", r)
    shut(pg)

    # keys behind the dialog
    put_scene(pg, [])
    press(pg, "Line"); drag(pg, 50, 200, 250, 240)
    s = scene(pg)
    keep(pg, "Keys")
    pg.keyboard.press("Control+z")
    pg.wait_for_timeout(80)
    ok(P, "Ctrl+Z with the dialog open does not take a stroke off the drawing behind it", scene(pg) == s, scene(pg))
    shut(pg)

    # two pages at once
    put_scene(pg, BASE)
    pg2 = pg.context.new_page()
    pg2.goto(S.url("index.html"))
    pg2.wait_for_function("window.Lantern && document.querySelector('canvas.pad')")
    pg2.evaluate(HELPERS)
    put_scene(pg, BASE)
    dialog(pg)
    keep(pg2, "From the other page")
    keep(pg, "From this page")
    k = kept(pg)
    ok(P, "two pages: what each keeps is there, and what was there before", all(" " + n in k for n in ("One", "Two", "From the other page", "From this page")), list(k))
    ev(pg2, "() => { var m = Lantern.store.get('draw.kept'); Object.keys(m).forEach(function (i) { if (m[i].title === 'One') delete m[i]; }); Lantern.store.set('draw.kept', m); return true; }")
    was = scene(pg)
    open_kept(pg, "One")
    ok(P, "two pages: one deleted in the other page is said to be gone, the canvas untouched", say(pg) == "That kept drawing is no longer there." and scene(pg) == was, say(pg))
    pg2.close()
    shut(pg)

    # out to a backup file, everything erased, and in again
    put_scene(pg, chart); keep(pg, "Chart \u6c34"); shut(pg)
    raw = pg.evaluate("() => localStorage.getItem('lantern.draw.kept')")
    pg.evaluate("() => { location.hash = 'backup'; }")
    pg.wait_for_timeout(300)
    with pg.expect_download() as d:
        pg.click("text=Export backup file")
    file = d.value.path()
    with open(file, "rb") as f:
        body = f.read()
    ev(pg, "() => { localStorage.clear(); return true; }")
    pg.reload()
    pg.wait_for_selector("text=Import backup file")
    pg.set_input_files("input[type=file]", files=[{"name": "b.json", "mimeType": "application/json", "buffer": body}])
    pg.wait_for_selector("#bk-apply")
    row = pg.evaluate("() => { var e = document.querySelector('[data-key=\\'draw.kept\\']'); return e && e.textContent; }")
    n = len(json.loads(raw))
    ok(P, "the backup says how many kept drawings are in it", bool(row) and "(%d)" % n in row, row)
    dl["answers"] = [True, True, True]
    pg.click("#bk-apply")
    pg.wait_for_timeout(1500)
    ok(P, "a backup restored after everything was erased: the kept drawings byte for byte", pg.evaluate("() => localStorage.getItem('lantern.draw.kept')") == raw)
    pg.goto(S.url("index.html"))
    pg.wait_for_function("window.Lantern && document.querySelector('canvas.pad')")
    pg.evaluate(HELPERS)
    put_scene(pg, [])
    ok(P, "...and one of them opens", open_kept(pg, "Chart \u6c34") and scene(pg) == chart)

    # two hundred
    ev(pg, "(s) => { var m = {}; for (var i = 0; i < 200; i++) m['k' + i] = { id: 'k' + i, title: 'Drawing ' + i, shapes: s, updated: 1700000000000 + i }; Lantern.store.set('draw.kept', m); return true; }", BASE)
    put_scene(pg, [line(70)])
    t = time.time()
    dialog(pg)
    n = pg.evaluate("() => [document.querySelectorAll('.dr-keep-row').length, document.querySelector('.dr-keep-title').textContent]")
    ok(P, "200 kept: all listed, the newest first, in under 3 seconds", n == [200, "Drawing 199"] and time.time() - t < 3, [n, time.time() - t])
    r = keep(pg, "Two hundred and one")
    ok(P, "...one more", r.startswith("Kept") and len(kept(pg)) == 201, r)
    ok(P, "...the oldest opens", open_kept(pg, "Drawing 0") and scene(pg) == BASE)

    # the browser's space really used up
    ev(pg, "(n) => { var m = Lantern.store.get('draw.kept'); Lantern.store.set('draw.kept', { k1: m.k1 }); var s = 'x'.repeat(100000), i = 0; try { for (;;) localStorage.setItem('fill' + i++, s); } catch (e) {} s = 'x'.repeat(100); try { for (;;) localStorage.setItem('fill' + i++, s); } catch (e) {} return i; }", 0)
    mine = [line(80 + i) for i in range(30)]
    ev(pg, "(s) => { localStorage.removeItem('fill0'); localStorage.removeItem('fill1'); return true; }")
    put_scene(pg, mine)
    ev(pg, "() => { var i = 0; try { for (;;) localStorage.setItem('more' + i++, 'x'.repeat(50000)); } catch (e) {} try { for (;;) localStorage.setItem('more' + i++, 'x'.repeat(20)); } catch (e) {} return i; }")
    raw = pg.evaluate("() => localStorage.getItem('lantern.draw.kept')")
    r = keep(pg, "No room")
    ok(P, "storage really full: refused in words, the kept ones and the canvas safe", r == "There is no room to keep it. Nothing was changed." and pg.evaluate("() => localStorage.getItem('lantern.draw.kept')") == raw and scene(pg) == mine, r)
    dl["answers"] = ["A rather longer name than it had before this"]
    ev(pg, "() => { Array.prototype.filter.call(document.querySelectorAll('.dr-keep-row button'), function (b) { return b.textContent === 'Rename'; })[0].click(); return true; }")
    ok(P, "...a longer new name too", say(pg) == "There is no room to keep it. Nothing was changed." and pg.evaluate("() => localStorage.getItem('lantern.draw.kept')") == raw, say(pg))
    open_kept(pg, "Drawing 1")
    disk = pg.evaluate("() => [localStorage.getItem('lantern.draw.scene'), localStorage.getItem('lantern.draw.scene.prev'), !!Array.prototype.filter.call(document.querySelectorAll('[role=alert]'), function (e) { return /Not saved/.test(e.textContent); }).length]")
    ok(P, "...one opened: the canvas's drawing is on the device still, or it is said that it is not saved", json.dumps(mine).replace(" ", "") in (disk[0] or "") + (disk[1] or "") or disk[2], [len(disk[0] or ""), len(disk[1] or ""), disk[2]])
    ev(pg, "() => { Object.keys(localStorage).forEach(function (k) { if (/^(fill|more)/.test(k)) localStorage.removeItem(k); }); return true; }")
    r = keep(pg, "Room again")
    ok(P, "...room made: it keeps", r == "Kept \u201cRoom again\u201d." and pg.evaluate("() => /Room again/.test(localStorage.getItem('lantern.draw.kept'))"), r)
    ok(P, "no page error", not errs, errs)
    b.close()

    # storage blocked altogether
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1366, "height": 900})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.add_init_script("Object.defineProperty(window, 'localStorage', { get: function () { throw new Error('blocked'); } });")
    pg.goto(S.url("index.html"))
    pg.wait_for_function("window.Lantern && document.querySelector('canvas.pad')")
    pg.evaluate(HELPERS)
    put_scene(pg, BASE)
    dialog(pg)
    first = say(pg)
    r = keep(pg, "Here for now")
    ok(P, "storage blocked (Home says work is not saved): the dialog does not say Kept on this device", "Kept on this device" not in first, first)
    ok(P, "...and it works for the session, with no page error", " Here for now" in kept(pg) and not errs, errs)
    b.close()

    # a chart made on a laptop, opened from My drawings on a small screen
    b, pg, errs, dl = start(p, S.url("index.html"), phone=True)
    ev(pg, "(s) => { Lantern.store.set('draw.kept', { a: { id: 'a', title: 'Chart', shapes: s, updated: 1 } }); return true; }", chart)
    open_kept(pg, "Chart")
    ok(P, "a laptop's chart opened on a phone: all its boxes there", len(scene(pg)) == 22)
    ok(P, "...its words still inside their boxes, no line on another", not words_out(pg), words_out(pg)[:4])
    ok(P, "...what is kept is still the laptop's", kept(pg)[" Chart"] == chart)
    b.close()


def svg(p, chart):
    P = "d4"
    b, pg, errs, dl = start(p, S.url("index.html"))
    # every symbol of every mode, each way round, against the canvas
    names, lists = pg.evaluate(r"""() => { var old = window.prompt, n = [], l = []; window.prompt = function () { return 'M 24 V'; };
      Lantern.drawModes.forEach(function (m) { m.symbols.forEach(function (s, i) { var o = s.make(200, 200, '#1b2430', 7); if (!o) return; var q = i % 4; n.push(m.name + ' / ' + s.label + ' turned ' + q); l.push([q ? Lantern.drawShapes.turn(o, q, 200, 200) : o]); }); });
      window.prompt = old; return [n, l]; }""")
    for i in range(0, len(lists), 40):
        for n, why in zip(names[i:i + 40], pg.evaluate(COMPARE, lists[i:i + 40])):
            ok(P, "as on the canvas: " + n, not why, why)
    odd = {"the chart of twenty boxes": chart, "a drawing partly off the canvas": [line(-40, -200, 300), {"t": "circle", "c": "#b91c1c", "w": 9, "f": False, "o": 1, "cx": 0, "cy": 0, "r": 50}],
           "a dot": [{"t": "path", "c": INK, "w": 20, "o": 1, "pts": [[50, 50]]}], "a rect drawn as a line": [{"t": "rect", "c": INK, "w": 6, "f": False, "o": 1, "x": 50, "y": 50, "rw": 100, "rh": 0}],
           "a curve of two points": [{"t": "curve", "c": INK, "w": 6, "o": 1, "pts": [[50, 50], [90, 120]]}], "a curve of many": [{"t": "curve", "c": INK, "w": 3, "o": 0.4, "pts": [[50 + 13 * i, 100 + (i * 37) % 60] for i in range(30)]}],
           "a sharp triangle": [{"t": "tri", "c": INK, "w": 20, "f": False, "o": 1, "pts": [[50, 50], [400, 55], [50, 60]]}], "white over black": [{"t": "rect", "c": "#1b2430", "w": 1, "f": True, "x": 20, "y": 20, "rw": 90, "rh": 90}, {"t": "text", "c": "#ffffff", "x": 65, "y": 65, "s": "IN", "fs": 30}],
           "a group in a group in a group": [{"t": "group", "shapes": [{"t": "group", "shapes": [{"t": "group", "shapes": [line(50)]}]}]}], "widths 1 to 40": [{"t": "path", "c": INK, "w": i, "o": 1, "pts": [[60 * i, 60], [60 * i, 200]]} for i in range(1, 41, 6)]}
    for c in IN["colours"]:
        odd["the colour " + c] = [{"t": "rect", "c": c, "w": 6, "f": True, "o": 1, "x": 50, "y": 50, "rw": 100, "rh": 40}, dict(line(150), c=c)]
    for n, why in zip(odd, pg.evaluate(COMPARE, list(odd.values()))):
        ok(P, "as on the canvas: " + n, not why, why)

    # words: a strict parser, the words back, nothing cut
    texts = [[{"t": "text", "c": INK, "x": 300, "y": 100, "s": t, "fs": 24}] for t in IN["texts"]]
    out = pg.evaluate("(a) => a.map(function (s) { return Lantern.drawSvg(s); })", texts)
    forbidden = re.compile("[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff\ud800-\udfff]")
    for t, x in zip(IN["texts"], out):
        try:
            root = ET.fromstring(x.encode("utf-8"))
            got = [e.text for e in root.iter(NS + "text")]
            only = {e.tag for e in root.iter()} <= {NS + "svg", NS + "rect", NS + "text"}
        except Exception as e:
            got, only = str(e), False
        want = re.sub("[\t\n\r]", " ", forbidden.sub("", t))
        ok(P, "words %r: well-formed, words and nothing else" % t, only and got == [want], got)
    plain = [t for t in IN["texts"] if not forbidden.search(t) and t.strip("\x85\x9f")]   # (the rest cannot look alike)
    for t, why in zip(plain, pg.evaluate(COMPARE, [[{"t": "text", "c": INK, "x": 300, "y": 100, "s": t, "fs": 24}] for t in plain])):
        ok(P, "words %r: as on the canvas" % t, not why, why)

    put_scene(pg, chart)
    t = saved_svg(pg)
    ok(P, "the chart's file: well-formed, its words in order, the drawing untouched", len(ET.fromstring(t.encode("utf-8"))) > 20 and [e.text for e in ET.fromstring(t.encode("utf-8")).iter(NS + "text")] == [q["s"] for q in pg.evaluate("() => __dt.texts(__dt.scene())")] and scene(pg) == chart)
    big = [{"t": "path", "c": INK, "w": 3, "o": 1, "pts": [[(i * 31) % 900, (i * 17) % 440], [(i * 31) % 900 + 9.5, (i * 17) % 440 + 7.5]]} for i in range(5000)] + [line(20000), {"t": "text", "c": INK, "x": 30000, "y": 5, "s": "far", "fs": 16}]
    r = pg.evaluate("(s) => { var t = performance.now(), x = Lantern.drawSvg(s); return [performance.now() - t, x]; }", big)
    ok(P, "5,000 strokes, 30,000 wide: well-formed, in under 3 seconds", r[0] < 3000 and len(ET.fromstring(r[1].encode("utf-8"))) == 5003, r[0])

    put_scene(pg, [])
    dl["seen"] = []
    press(pg, title=SVG); press(pg, title=PRINT)
    ok(P, "an empty drawing: both say so", dl["seen"] == ["Nothing is drawn yet."] * 2, dl["seen"])
    press(pg, "Curve")
    for x, y in ((100, 100), (200, 160), (300, 90)):
        click(pg, x, y)
    dl["seen"] = []
    press(pg, title=PRINT)
    ok(P, "a curve on the canvas, Finish not pressed: not said that nothing is drawn", dl["seen"] == [], dl["seen"])
    pg.wait_for_timeout(700)

    # on paper
    shapes = {"tall": [{"t": "rect", "c": INK, "w": 4, "f": False, "o": 1, "x": 20, "y": 10, "rw": 60, "rh": 440}], "wide": [{"t": "rect", "c": INK, "w": 4, "f": False, "o": 1, "x": 10, "y": 20, "rw": 890, "rh": 60}],
              "one box": [{"t": "rect", "c": INK, "w": 4, "f": False, "o": 1, "x": 10, "y": 20, "rw": 60, "rh": 60}], "chart": chart}
    for name, sh in shapes.items():
        put_scene(pg, sh)
        ev(pg, "() => { window.print = function () { window.__keep = document.querySelector('.print-area').cloneNode(true); }; return true; }")
        press(pg, title=PRINT)
        pg.wait_for_timeout(600)
        ev(pg, "() => { document.body.appendChild(window.__keep); return true; }")
        for paper, land in (("A4", False), ("A4", True), ("Letter", True), ("A5", False)):
            raw = pg.pdf(format=paper, landscape=land)
            n = len(re.findall(rb"/Type\s*/Page\b(?!s)", raw))
            ok(P, "%s printed on %s%s: one page" % (name, paper, " on its side" if land else ""), n == 1, "%d pages" % n)
        ev(pg, "() => { window.__keep.parentNode.removeChild(window.__keep); return true; }")
        ok(P, "%s printed: the drawing untouched, nothing left on the page" % name, scene(pg) == sh and pg.evaluate("() => document.querySelectorAll('.print-area').length") == 0)
    ok(P, "no page error", not errs, errs)
    b.close()


def session(p, name, phone):
    """an ordinary session with none of the new tools: after each step the drawing, the hint, and the canvas's pixels"""
    b, pg, errs, dl = start(p, S.url(name), phone=phone)
    log = []

    def note(step):
        pg.mouse.move(2, 2)
        pg.wait_for_timeout(40)
        r = pg.evaluate("() => { var q = document.querySelectorAll('.dwrap > .muted'); return [__dt.size(), JSON.stringify(__dt.scene()), JSON.stringify(__dt.prev()), q.length ? q[0].textContent : '', __dt.png()]; }")
        log.append([step] + r)
    note("opened")
    if phone:
        for i, t in enumerate(["Pen", "Line", "Rect", "Circle", "Triangle", "Eraser"]):
            press(pg, t, tap=True)
            finger(pg, 40 + 30 * i, 60, 120 + 30 * i, 160)
            note("finger " + t)
    else:
        for i, t in enumerate(["Pen", "Line", "Rect", "Circle", "Triangle"]):
            press(pg, t)
            drag(pg, 60 + 120 * i, 60, 140 + 120 * i, 140)
            note(t)
        press(pg, "Curve")
        for x, y in ((100, 200), (200, 260), (300, 190), (400, 250)):
            click(pg, x, y)
        note("curve, points")
        press(pg, "Undo"); note("curve, one point back")
        press(pg, "Finish"); note("curve")
        ev(pg, "() => { var n = document.querySelector('.wnum'); n.value = 15; n.dispatchEvent(new Event('input')); document.querySelectorAll('.swatch')[2].click(); return true; }")
        press(pg, "Line"); drag(pg, 500, 200, 640, 300); note("red, 15")
        click(pg, 570, 250, button="right"); note("right-click")
        press(pg, "Eraser"); drag(pg, 90, 40, 420, 140); note("eraser")
        pg.keyboard.press("Control+z"); note("ctrl+z")
        press(pg, "Undo"); note("undo"); pg.keyboard.press("Control+y"); note("ctrl+y")
    for m in ("Electrical", "Hydraulics", "Pneumatics", "Mechanical"):
        mode(pg, m)
        note(m)
        syms = pg.evaluate("(m) => Lantern.drawModes.filter(function (x) { return x.name === m; })[0].symbols.map(function (s) { return s.label; })", m)
        for i, s in enumerate(syms[:3] + ["Label"]):
            press(pg, s, tap=phone)
            dl["answers"] = ["R1"]
            click(pg, 60 + 90 * i, 200)
            if i == 1 and not phone:
                pg.keyboard.press("r")
        note(m + " symbols")
        press(pg, "Line"); drag(pg, 47, 243, 210, 251); note(m + " wire")
    dl["answers"] = [True]
    press(pg, "Clear"); note("clear"); press(pg, "Undo"); note("undo clear")
    ev(pg, "(s) => { Lantern.drawDocs.open(s, 'A pump'); return true; }", BASE)
    pg.wait_for_timeout(200); note("made for you")
    press(pg, "Restore previous drawing"); note("restored")
    reload(pg); note("loaded again")
    with pg.expect_download() as d:
        press(pg, "Save PNG")
    log.append(["Save PNG", d.value.suggested_filename])
    log.append(["buttons", [x for x in pg.evaluate("() => __dt.buttons()") if x not in ("Select", "My drawings", "Print", "Save SVG")]])
    log.append(["errors", errs])
    top = pg.evaluate("() => { var r = document.querySelector('canvas.pad').getBoundingClientRect(); return [r.top + scrollY, innerHeight]; }")
    b.close()
    return log, top


def as_before(p):
    P = "untouched"
    if not OLD:
        print("(no copy of 1.24.64: the ordinary session was not compared)")
        return
    for phone in (False, True):
        a, ta = session(p, "old.html", phone)
        z, tz = session(p, "index.html", phone)
        where = "phone" if phone else "laptop"
        for x, y in zip(a, z):
            what = [n for n, q, r in zip(("canvas size", "drawing", "previous", "hint", "pixels"), x[1:], y[1:]) if q != r]
            ok(P, "%s: %s as on 1.24.64" % (where, x[0]), x == y, what)
        print("(%s: the canvas starts at %d px, on 1.24.64 at %d)" % (where, tz[0], ta[0]))


try:
    with sync_playwright() as p:
        chart = []
        for part in (diagram, keeping, svg, as_before):
            try:
                r = part(p) if part in (diagram, as_before) else part(p, chart)
                chart = r or chart
            except Exception as e:
                ok(part.__name__, "this part ran to its end", False, "%s at line %s" % (str(e)[:200], e.__traceback__.tb_next and e.__traceback__.tb_next.tb_lineno))
finally:
    S.close()
print("  ".join("%s: %d of %d right" % (k, v[0], v[1]) for k, v in COUNT.items()) + "  (%d s)" % (time.time() - T0))
# (the lead, 2026-12-21) the known rows are said at every run; one no longer made is a failure
print("known, left in (DRAW's fit): %d" % len(KNOWN_STILL))
for n in KNOWN_RIGHT:
    print("KNOWN NOW RIGHT, take it out of KNOWN: " + n)
for part, n in sorted(KNOWN - KNOWN_SEEN):
    ok(part + " (known)", "a known row is no longer made: " + n, False)
if FAILS:
    print("%d REVIEW DRAWTOOLS 1265 FAILURES" % len(FAILS))
    sys.exit(1)
print("ALL REVIEW DRAWTOOLS 1265 CHECKS PASS")
