# draw_svg_1265.py -- order d4 of 2026-12-21 (DRAW_SVG), written before it was built: Draw prints the drawing on one
# page without the grid, and saves it as an .svg file that looks as the canvas does. On 1.24.64 the only way out is a
# PNG of the canvas, grid and all. "hold" rows are right today and must stay so.
# Usage: python3 tests/browser/draw_svg_1265.py [candidate inner source]
import sys, os
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draw_harness_1265 import *  # noqa: F401,F403

C = Checks("DRAW SVG")
pages, cut = pages_for(source(sys.argv), "DRAW_SVG")
S = Served(pages)
PRINT = "Print the drawing on one page, without the grid"
SVG = "Save the drawing as an .svg file: sharp at any size, and other drawing programs open it"
NS = "{http://www.w3.org/2000/svg}"
ALL = [
    {"t": "rect", "c": "#facc15", "w": 4, "f": True, "o": 0.5, "x": 60, "y": 60, "rw": 200, "rh": 90},
    {"t": "rect", "c": "#1b2430", "w": 6, "f": False, "o": 1, "x": 100, "y": 100, "rw": 200, "rh": 90},
    {"t": "circle", "c": "#2563eb", "w": 9, "f": False, "o": 1, "cx": 380, "cy": 120, "r": 40},
    {"t": "circle", "c": "#b91c1c", "w": 9, "f": True, "o": 0.25, "cx": 400, "cy": 150, "r": 40},
    {"t": "tri", "c": "#16803c", "w": 5, "f": False, "o": 1, "pts": [[520, 60], [580, 150], [460, 150]]},
    {"t": "tri", "c": "#16803c", "w": 5, "f": True, "pts": [[520, 180], [580, 230], [460, 230]]},
    {"t": "path", "c": "#1b2430", "w": 12, "o": 0.75, "pts": [[60, 230], [160, 260], [200, 220.5]]},
    {"t": "path", "c": "#1b2430", "w": 20, "o": 1, "pts": [[240, 250]]},
    {"t": "path", "c": "#64748b", "w": 2, "d": [6, 4], "pts": [[60, 300], [400, 300]]},
    {"t": "curve", "c": "#db2777", "w": 5, "o": 1, "pts": [[260, 230], [320, 270], [380, 215], [430, 280]]},
    {"t": "group", "shapes": [{"t": "text", "c": "#1b2430", "x": 200, "y": 145, "s": "Pump & <tank> \"A\" \u00b0", "fs": 18}, {"t": "text", "c": "#ffffff", "x": 120, "y": 80, "s": "M"},
                              {"t": "group", "shapes": [{"t": "path", "c": "#ea580c", "w": 3, "pts": [[420, 300], [560, 300], [560, 260]]}]}]},
]
# the .svg drawn by the browser at its own size, against the canvas drawn by Draw's own shapes on white at the same
# place: how many pixels differ by more than 60 in any colour, and how many are inked at all
COMPARE = r"""(a) => new Promise(function (done) { var im = new Image(); im.onerror = function () { done('the picture does not load'); };
  im.onload = function () { var v = a[2], w = v[2], h = v[3], c1 = document.createElement('canvas'), c2 = document.createElement('canvas');
    c1.width = c2.width = w; c1.height = c2.height = h; var x1 = c1.getContext('2d'), x2 = c2.getContext('2d');
    x1.drawImage(im, 0, 0, w, h); x2.fillStyle = '#fff'; x2.fillRect(0, 0, w, h); x2.translate(-v[0], -v[1]); a[1].forEach(function (o) { Lantern.drawShapes.render(x2, o); });
    var p = x1.getImageData(0, 0, w, h).data, q = x2.getImageData(0, 0, w, h).data, bad = 0, ink = 0;
    for (var i = 0; i < p.length; i += 4) { if (Math.abs(p[i] - q[i]) > 60 || Math.abs(p[i + 1] - q[i + 1]) > 60 || Math.abs(p[i + 2] - q[i + 2]) > 60 || p[i + 3] !== 255) bad++; if (q[i] + q[i + 1] + q[i + 2] < 700) ink++; }
    done({ bad: bad, ink: ink }); };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(a[0]); })"""


def saved(pg):
    """the .svg file Save SVG makes: (name, text), or (None, "")"""
    if SVG not in (ev(pg, "() => Array.prototype.map.call(document.querySelectorAll('.dwrap button'), function (b) { return b.title; })") or []):
        return None, ""
    try:
        with pg.expect_download(timeout=5000) as d:
            press(pg, title=SVG)
        with open(d.value.path(), encoding="utf-8") as f:
            return d.value.suggested_filename, f.read()
    except Exception:
        return None, ""


def tree(t):
    try:
        return ET.fromstring(t.encode("utf-8"))
    except Exception:
        return None


def printed(pg):
    """Print pressed, with window.print put aside: what stood on the page to be printed, or None"""
    ev(pg, """() => { window.__p = null; window.print = function () { var a = document.querySelectorAll('.print-area'), s = a[0] && a[0].querySelector('svg');
      window.__p = { n: a.length, svg: s ? s.getAttribute('viewBox') : null, texts: s ? Array.prototype.map.call(s.querySelectorAll('text'), function (t) { return t.textContent; }) : [], lines: s ? s.querySelectorAll('path').length : 0 }; }; return true; }""")
    press(pg, title=PRINT)
    r = ev(pg, "() => window.__p")
    pg.wait_for_timeout(800)
    return r


try:
    with sync_playwright() as p:
        b, pg, errs, dialogs = start(p, S.url("index.html"))
        put_scene(pg, ALL)
        names = ev(pg, "() => Array.prototype.map.call(document.querySelectorAll('.dwrap button'), function (b) { return b.textContent; })")
        C.ok("Print and Save SVG are among Draw's buttons", "Print" in names and "Save SVG" in names, names)
        fn, t = saved(pg)
        r = tree(t)
        C.ok("Save SVG downloads drawing.svg, a well-formed file that starts as XML does", fn == "drawing.svg" and t.startswith("<?xml version=\"1.0\" encoding=\"UTF-8\"?>") and r is not None and r.tag == NS + "svg", [fn, t[:120]])
        vb = [float(v) for v in r.get("viewBox").split()] if r is not None and r.get("viewBox") else None
        C.ok("its frame is the drawing with a small margin (words measured generously), not the whole canvas", bool(vb) and 0 <= vb[0] <= 52 and 40 <= vb[1] <= 52 and 535 <= vb[2] <= 600 and 255 <= vb[3] <= 275, vb)
        cmp = ev(pg, COMPARE, [t, ALL, vb]) if vb else None
        C.ok("drawn by the browser it looks as the canvas does: every kind of shape, filled, faint, dashed, words", isinstance(cmp, dict) and cmp["ink"] > 5000 and cmp["bad"] < 0.02 * cmp["ink"], cmp)
        C.ok("words stay words, with & < > and quotes", r is not None and [e.text for e in r.iter(NS + "text")] == ["Pump & <tank> \"A\" \u00b0", "M"], r is not None and [e.text for e in r.iter(NS + "text")])
        C.ok("no dominant-baseline in the file (other programs do not read it: the words would stand too high)", r is not None and "dominant-baseline" not in t)
        C.ok("the drawing itself is not changed by it", fn is not None and scene(pg) == ALL)
        put_scene(pg, [{"t": "text", "c": "\"/><script>alert(1)</script>", "x": 100, "y": 100, "s": "\u0001a\u0008b</text><script>alert(2)</script>", "fs": 16}, {"t": "rect", "c": "#000", "w": 2, "x": None, "y": 5, "rw": 5, "rh": 5}, {"t": "star", "c": "#000"}, ALL[1]])
        fn, t = saved(pg)
        r = tree(t)
        C.ok("a drawing with odd words, a colour that is not one, a shape without a place and one of an unknown kind: a well-formed file with no script in it, and nothing said NaN", r is not None and not list(r.iter(NS + "script")) and "NaN" not in t and "Infinity" not in t and "null" not in t, t[:300])
        put_scene(pg, [{"t": "text", "c": "#1b2430", "x": 200, "y": 100, "s": "WWWWWWWWWWWW", "fs": 24}])
        fn, t = saved(pg)
        r = tree(t)
        wide = ev(pg, "() => { var c = document.createElement('canvas').getContext('2d'); c.font = 'bold 24px system-ui, sans-serif'; return c.measureText('WWWWWWWWWWWW').width; }")
        C.ok("wide words are not cut at the edge", r is not None and float(r.get("viewBox").split()[2]) >= wide, [wide, r is not None and r.get("viewBox")])

        put_scene(pg, [])
        mode(pg, "Electrical")
        press(pg, "Resistor"); click(pg, 200, 200)
        got = printed(pg)
        C.ok("Print: one print area with the drawing alone in it (a resistor's three lines, no grid)", bool(got) and got["n"] == 1 and bool(got["svg"]) and got["lines"] == 3 and got["texts"] == [], got)
        C.ok("...taken off the page again afterwards", bool(got) and ev(pg, "() => document.querySelectorAll('.print-area').length") == 0)
        C.ok("...and the drawing and its mode are as they were", bool(got) and len(scene(pg)) == 1 and ev(pg, "() => document.querySelector('.dwrap select').selectedOptions[0].textContent") == "Electrical")
        ev(pg, "() => { window.print = function () { throw new Error('no printer'); }; return true; }")
        had = press(pg, title=PRINT)
        pg.wait_for_timeout(800)
        C.ok("a browser that cannot print leaves nothing behind", had and ev(pg, "() => document.querySelectorAll('.print-area').length") == 0 and not errs, errs)
        # on real paper: a drawing much taller than it is wide, and a wide one, are one page each
        for name, shape in (("tall", {"t": "rect", "c": "#1b2430", "w": 4, "x": 20, "y": 10, "rw": 60, "rh": 440}), ("wide", {"t": "rect", "c": "#1b2430", "w": 4, "x": 10, "y": 20, "rw": 890, "rh": 60})):
            put_scene(pg, [shape])
            ev(pg, "() => { window.__p = 0; window.print = function () { window.__p = 1; var a = document.querySelector('.print-area'); window.__keep = a ? a.cloneNode(true) : null; }; return true; }")
            press(pg, title=PRINT)
            pg.wait_for_timeout(700)
            put_back = ev(pg, "() => { if (!window.__keep) return false; document.body.appendChild(window.__keep); return true; }")
            n = 0
            if put_back:
                raw = pg.pdf(format="A4")
                n = len(__import__("re").findall(rb"/Type\s*/Page\b(?!s)", raw))
                ev(pg, "() => { window.__keep.parentNode.removeChild(window.__keep); return true; }")
            C.ok("on A4 a %s drawing is one page" % name, put_back and n == 1, n)
        put_scene(pg, [])
        dialogs["seen"] = []
        press(pg, title=PRINT); press(pg, title=SVG)
        C.ok("nothing drawn: both say Nothing is drawn yet. and do nothing", dialogs["seen"] == ["Nothing is drawn yet."] * 2, dialogs["seen"])
        C.ok("Lantern.drawSvg(shapes) gives the picture as text, and nothing for nothing", ev(pg, "(s) => [/^<svg [\\s\\S]*<\\/svg>$/.test(Lantern.drawSvg(s)), Lantern.drawSvg([])]", ALL) == [True, ""])
        C.ok("no page error", not errs, errs)
        hold_rows(C, p, S, cut, "DRAW_SVG", pg)
        b.close()
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
