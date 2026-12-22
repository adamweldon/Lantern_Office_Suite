# draw_diagram_1265.py -- order d2 of 2026-12-21 (DRAW_DIAGRAM), written before it was built: Draw's pulldown has a
# Diagram mode, for flow charts and box charts: Start / End, Step, Decision, Input / Output and Document boxes that
# ask for their words and hold them inside, and an arrow. On 1.24.64 there is no box with words. "hold" rows are right
# today and must stay so. Usage: python3 tests/browser/draw_diagram_1265.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draw_harness_1265 import *  # noqa: F401,F403

C = Checks("DRAW DIAGRAM")
pages, cut = pages_for(source(sys.argv), "DRAW_DIAGRAM")
S = Served(pages)
BOXES = {"Start / End": (60, 20), "Step": (60, 40), "Decision": (80, 60), "Input / Output": (80, 40), "Document": (60, 40)}
ASK = "Words in it (leave empty for none)"

# where the words may stand: inside the box's own outline (the widest the browser really draws them, line by line)
INSIDE = r"""(a) => { var o = a[0], kind = a[1], x = a[2], y = a[3], cx = document.createElement('canvas').getContext('2d'), bad = [];
  var b = Lantern.drawShapes.bbox({ t: 'group', shapes: o.shapes.filter(function (s) { return s.t !== 'text'; }) }), w = (b[2] - b[0]) / 2, h = (b[3] - b[1]) / 2;
  __dt.texts([o]).forEach(function (t) { cx.font = 'bold ' + t.fs + 'px system-ui, sans-serif'; var tw = cx.measureText(t.s).width / 2, y0 = t.y - t.fs / 2, y1 = t.y + t.fs / 2;
    [[t.x - tw, y0], [t.x + tw, y0], [t.x - tw, y1], [t.x + tw, y1]].forEach(function (p) { var dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y);
      var ok = kind === 'Decision' ? dx / w + dy / h <= 1.001 : dx <= w - (kind === 'Input / Output' ? 20 * (p[0] > x ? (p[1] - y + h) : (y + h - p[1])) / (2 * h) : 0) && dy <= h;
      if (!ok) bad.push([t.s, p]); }); });
  return { bad: bad, w: w, h: h }; }"""


def put(pg, dialogs, kind, words, x=300, y=200):
    """one box of this kind with these words on an empty canvas; the shape stored, or None"""
    ev(pg, "() => { Lantern.store.set('draw.scene', []); return true; }")
    reopen(pg)
    if not mode(pg, "Diagram"):
        return None
    press(pg, kind)
    dialogs["seen"], dialogs["answers"] = [], [words]
    click(pg, x, y)
    s = scene(pg)
    return s[0] if len(s) == 1 else None


try:
    with sync_playwright() as p:
        b, pg, errs, dialogs = start(p, S.url("index.html"))
        modes = ev(pg, "() => __dt.modes()")
        C.ok("Diagram is the last mode in the pulldown", bool(modes) and modes[-1] == "Diagram", modes)
        C.ok("hold: the modes before it as they were", modes[:5] == ["Freehand", "Electrical", "Hydraulics", "Pneumatics", "Mechanical"], modes)
        chosen = mode(pg, "Diagram")
        labels = ev(pg, "() => Array.prototype.map.call(document.querySelectorAll('.dwrap > .row')[1].querySelectorAll('button'), function (b) { return b.textContent; })")
        C.ok("its symbols: the five boxes, Arrow, Label and Turn", labels == list(BOXES) + ["Arrow \u2192", "Label", "Turn \u21bb 0\u00b0"], labels)
        C.ok("its hint says how", chosen and ev(pg, "() => Lantern.drawModes.filter(function (m) { return m.id === 'diagram'; })[0].hint") ==
             "Diagram: pick a box, tap to place it and type its words. Line draws straight connectors; Arrow points the way (Turn or the R key turns it).")
        C.ok("its grid is 20 px, and the five boxes are marked ask and upright", ev(pg, "() => { var m = Lantern.drawModes.filter(function (m) { return m.id === 'diagram'; })[0]; return [m.grid, m.symbols.filter(function (s) { return s.ask && s.upright; }).length]; }") == [20, 5])

        for kind, (hw, hh) in BOXES.items():
            o = put(pg, dialogs, kind, "Oil ok?")
            t = ev(pg, "(o) => __dt.texts([o])", o) if o else []
            C.ok("%s asks for its words once, and stands as one piece with them in its middle" % kind, o is not None and o["t"] == "group" and dialogs["seen"] == [ASK] and
                 [q["s"] for q in t] == ["Oil ok?"] and t[0]["x"] == 300 and abs(t[0]["y"] - 200) <= 1, [dialogs["seen"], t])
            r = ev(pg, INSIDE, [o, kind, 300, 200]) if o else None
            C.ok("...its half width and height %d and %d, so that its edges are on the grid" % (hw, hh), bool(r) and abs(r["w"] - hw) <= 2 and abs(r["h"] - hh) <= 2, r)
            for words in ("Check the oil level before starting the pump", "Turn off the electricity supply at the main distribution board, lock it, and test that it is dead before touching anything inside the panel",
                          "Uninterruptiblepowersupplymaintenance", "WWWW MMMM WWWW MMMM", "\u6bcf\u5929\u65e9\u4e0a\u68c0\u67e5\u6c34\u6cf5\u7684\u6cb9\u4f4d\u548c\u538b\u529b"):
                o = put(pg, dialogs, kind, words)
                r = ev(pg, INSIDE, [o, kind, 300, 200]) if o else None
                got = "".join(q["s"] for q in ev(pg, "(o) => __dt.texts([o])", o) or []).replace(" ", "") if o else None
                fs = [q["fs"] for q in ev(pg, "(o) => __dt.texts([o])", o) or []] if o else []
                C.ok("...\u201c%s\u201d: every word there, inside the outline, 12 px or more" % (words[:24] + ("..." if len(words) > 24 else "")), bool(r) and not r["bad"] and got == words.replace(" ", "") and min(fs) >= 12, [r, got, fs])

        o = put(pg, dialogs, "Step", "Check the electricity")
        C.ok("a word is not split where a smaller size keeps it whole", bool(o) and [q["s"] for q in ev(pg, "(o) => __dt.texts([o])", o)] == ["Check the", "electricity"], o and ev(pg, "(o) => __dt.texts([o])", o))
        o = put(pg, dialogs, "Step", False)
        C.ok("Cancel places nothing", dialogs["seen"] == [ASK] and scene(pg) == [], [dialogs["seen"], scene(pg)])
        o = put(pg, dialogs, "Step", "   ")
        C.ok("no words: an empty box", bool(o) and ev(pg, "(o) => __dt.texts([o])", o) == [], o)
        o = put(pg, dialogs, "Step", "a" * 30 + " " + "word " * 80)
        got = "".join(q["s"] for q in ev(pg, "(o) => __dt.texts([o])", o) or []) if o else ""
        C.ok("words past 200 characters are cut, and an ellipsis shows it", bool(o) and got.endswith("\u2026") and len(got) <= 200, len(got))
        o = put(pg, dialogs, "Step", "<b>5 & 6</b>")
        C.ok("words are words, never markup", bool(o) and "".join(q["s"] for q in ev(pg, "(o) => __dt.texts([o])", o)).replace(" ", "") == "<b>5&6</b>")

        # a small chart by hand: Start, an arrow down, a Step; every end meets
        ev(pg, "() => { Lantern.store.set('draw.scene', []); return true; }")
        reopen(pg)
        there = mode(pg, "Diagram")
        dialogs["answers"], dialogs["seen"] = ["Start", "Fill the tank"], []
        press(pg, "Start / End"); click(pg, 303, 58)
        press(pg, "Step"); click(pg, 298, 161)
        press(pg, "Arrow \u2192")
        ev(pg, "() => { Array.prototype.filter.call(document.querySelectorAll('.dwrap button'), function (b) { return /^Turn /.test(b.textContent); })[0].click(); return true; }")
        click(pg, 300, 100)
        s = scene(pg)
        ar = ev(pg, "(o) => Lantern.drawShapes.bbox(o)", s[2]) if len(s) == 3 else None
        C.ok("Start at 60, a Step at 160 and an arrow turned down between them: it runs from the one to the other", bool(ar) and abs(ar[1] - 80) <= 3 and abs(ar[3] - 120) <= 3 and (ar[0] + ar[2]) / 2 == 300, ar)
        click(pg, 340, 140)
        press(pg, "Undo")
        C.ok("Undo takes back one piece at a time", there and len(scene(pg)) == 3)
        press(pg, "Undo")
        C.ok("...and the next", there and len(scene(pg)) == 2, len(scene(pg)))
        press(pg, "Line")
        drag(pg, 360, 160, 443, 168)
        s = scene(pg)
        C.ok("Line draws a straight connector on the grid", there and len(s) == 3 and s[2]["pts"] == [[360, 160], [440, 160]], s[2:])
        press(pg, "Eraser")
        click(pg, 270, 150)
        C.ok("the Eraser takes a whole box, from anywhere inside it", there and len(scene(pg)) == 2, len(scene(pg)))
        s = scene(pg)
        reopen(pg)
        C.ok("closed and opened again, the chart is the same", there and scene(pg) == s and len(s) == 2)
        C.ok("no page error", not errs, errs)
        hold_rows(C, p, S, cut, "DRAW_DIAGRAM", pg)
        b.close()

        b, pg, errs, dialogs = start(p, S.url("index.html"), phone=True)
        there = mode(pg, "Diagram")
        press(pg, "Step", tap=True)
        dialogs["answers"] = ["Boil water"]
        q = pg.evaluate("() => { document.querySelector('canvas.pad').scrollIntoView(); return __dt.at(160, 100); }")
        pg.touchscreen.tap(q[0], q[1])
        pg.wait_for_timeout(200)
        s = scene(pg)
        C.ok("phone: a tap places one Step with its words", there and len(s) == 1 and s[0]["t"] == "group" and dialogs["seen"] == [ASK], [s, dialogs["seen"]])
        C.ok("phone: no sideways scroll, no page error", there and not ev(pg, "() => __dt.hscroll()") and not errs, errs)
        b.close()
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
