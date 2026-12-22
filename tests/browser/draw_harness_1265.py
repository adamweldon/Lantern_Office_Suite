# draw_harness_1265.py -- what the four Draw checks of 2026-12-21 share (tests/browser/draw_select_1265.py,
# draw_diagram_1265.py, draw_keep_1265.py, draw_svg_1265.py): the candidate page served from a folder of its own and
# opened in Chromium (Playwright) at #draw, a drawing put in the store and Draw opened on it, a button of Draw pressed
# by its title or its words, the canvas clicked, dragged and tapped at canvas coordinates, the stored drawing read
# back, and the page loaded again with a module cut out. Not a test by itself.
# The shared details are in agent/orders/2026-12-21-draw/PLAN.md.
# Usage of a check: python3 tests/browser/<check>.py [candidate inner source] (default src/lantern.inner.html)
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Checks, source, drop, Served as _Served, ev, sync_playwright  # noqa: F401


class Served(_Served):
    def url(self, name):
        return "http://127.0.0.1:%d/%s#draw" % (self.srv.server_port, name)


HELPERS = r"""() => { window.__dt = {
  scene: function () { return Lantern.store.get('draw.scene', []); },
  prev: function () { return Lantern.store.get('draw.scene.prev', []); },
  buttons: function () { return Array.prototype.map.call(document.querySelectorAll('.dwrap button'), function (b) { return b.textContent; }); },
  modes: function () { return Array.prototype.map.call(document.querySelectorAll('.dwrap select option'), function (o) { return o.textContent; }); },
  text: function (id) { var e = document.getElementById(id); return e ? e.textContent : null; },
  there: function (id) { return !!document.getElementById(id); },
  // canvas coordinates to the page's
  at: function (x, y) { var c = document.querySelector('canvas.pad'), r = c.getBoundingClientRect(); return [r.left + x * r.width / c.width, r.top + y * r.height / c.height]; },
  size: function () { var c = document.querySelector('canvas.pad'); return [c.width, c.height]; },
  png: function () { return document.querySelector('canvas.pad').toDataURL('image/png'); },
  // every text of a drawing, with where it stands
  texts: function (list) { var out = []; (function walk(l) { l.forEach(function (o) { if (o.t === 'group') walk(o.shapes); else if (o.t === 'text') out.push(o); }); })(list); return out; },
  hscroll: function () { return document.documentElement.scrollWidth > innerWidth + 1; }
}; return true; }"""


def start(p, url, phone=False):
    """(browser, page, errors, dialogs) on Draw in a fresh browser. dialogs['answers'] is a list used up in order, one
    a dialog: True accepts a confirm, a string answers a prompt, False (or none left) dismisses; dialogs['seen'] lists
    each message."""
    b = p.chromium.launch()
    ctx = b.new_context(**(dict(p.devices["Pixel 5"]) if phone else {"viewport": {"width": 1366, "height": 900}}))
    pg = ctx.new_page()
    errs, dialogs = [], {"answers": [], "seen": []}
    pg.on("pageerror", lambda e: errs.append(str(e)))

    def on_dialog(d):
        dialogs["seen"].append(d.message)
        a = dialogs["answers"].pop(0) if dialogs["answers"] else False
        if a is False or a is None:
            d.dismiss()
        elif a is True:
            d.accept()
        else:
            d.accept(a)
    pg.on("dialog", on_dialog)
    pg.goto(url)
    pg.wait_for_function("window.Lantern && Lantern.drawDocs && document.querySelector('canvas.pad')", timeout=60000)
    pg.evaluate(HELPERS)
    return b, pg, errs, dialogs


def reopen(pg):
    """Home and back to Draw, so that Draw reads what is stored."""
    pg.evaluate("() => { location.hash = ''; }")
    pg.wait_for_timeout(150)
    pg.evaluate("() => { location.hash = 'draw'; }")
    pg.wait_for_function("document.querySelector('canvas.pad')")
    pg.wait_for_timeout(150)


def put_scene(pg, shapes):
    """These shapes are the drawing, and Draw is opened on them with an empty history."""
    pg.evaluate("(s) => { location.hash = ''; }", 0)
    pg.wait_for_timeout(120)
    pg.evaluate("(s) => { Lantern.store.remove('draw.scene.prev'); Lantern.store.set('draw.scene', s); }", shapes)
    reopen(pg)


def scene(pg):
    return ev(pg, "() => __dt.scene()") or []


def press(pg, words=None, title=None, id=None, tap=False):
    """A real click (or tap) on Draw's button with these words, or this title, or the element with this id."""
    js = """(a) => { var e = null; if (a[2]) e = document.getElementById(a[2]);
      else e = Array.prototype.filter.call(document.querySelectorAll('.dwrap button'), function (b) { return a[1] ? b.title === a[1] : b.textContent === a[0]; })[0];
      if (!e || e.disabled) return false; e.setAttribute('data-dt', '1'); return true; }"""
    if not ev(pg, js, [words, title, id]):
        return False
    loc = pg.locator("[data-dt]").first
    try:
        loc.tap(timeout=3000) if tap else loc.click(timeout=3000)
    except Exception as e:
        print("  (could not press %s: %s)" % (words or title or id, str(e).split("\n")[0][:120]))
    ev(pg, "() => { var e = document.querySelector('[data-dt]'); if (e) e.removeAttribute('data-dt'); return true; }")
    pg.wait_for_timeout(100)
    return True


def mode(pg, name):
    """Choose a drawing mode by its name in the pulldown; False when it is not there."""
    if name not in (ev(pg, "() => __dt.modes()") or []):
        return False
    pg.select_option(".dwrap select", label=name)
    pg.wait_for_timeout(80)
    return True


def click(pg, x, y, **kw):
    pg.locator("canvas.pad").scroll_into_view_if_needed()
    q = pg.evaluate("(p) => __dt.at(p[0], p[1])", [x, y])
    pg.mouse.click(q[0], q[1], **kw)
    pg.wait_for_timeout(80)


def drag(pg, x0, y0, x1, y1, hold=False):
    pg.locator("canvas.pad").scroll_into_view_if_needed()
    a = pg.evaluate("(p) => __dt.at(p[0], p[1])", [x0, y0])
    b = pg.evaluate("(p) => __dt.at(p[0], p[1])", [x1, y1])
    pg.mouse.move(a[0], a[1])
    pg.mouse.down()
    pg.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    pg.mouse.move(b[0], b[1])
    if not hold:
        pg.mouse.up()
    pg.wait_for_timeout(80)


def finger(pg, x0, y0, x1, y1):
    """One real finger pressed at one place, moved to another and lifted (CDP touch events)."""
    pg.locator("canvas.pad").scroll_into_view_if_needed()
    a = pg.evaluate("(p) => __dt.at(p[0], p[1])", [x0, y0])
    b = pg.evaluate("(p) => __dt.at(p[0], p[1])", [x1, y1])
    c = pg.context.new_cdp_session(pg)
    c.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": a[0], "y": a[1]}]})
    for k in (0.5, 1):
        c.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": a[0] + (b[0] - a[0]) * k, "y": a[1] + (b[1] - a[1]) * k}]})
    c.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    pg.wait_for_timeout(150)


def near(a, b, tol=1.0):
    """The same shapes, every number within tol."""
    if isinstance(a, bool) or isinstance(b, bool):
        return a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(a - b) <= tol
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(near(x, y, tol) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return set(a) == set(b) and all(near(a[k], b[k], tol) for k in a)
    return a == b


BASE = [
    {"t": "rect", "c": "#1b2430", "w": 4, "f": False, "o": 1, "x": 100, "y": 100, "rw": 80, "rh": 40},
    {"t": "circle", "c": "#2563eb", "w": 4, "f": True, "o": 0.5, "cx": 300, "cy": 120, "r": 30},
    {"t": "group", "shapes": [{"t": "path", "c": "#16803c", "w": 3, "pts": [[400, 100], [480, 100]]},
                              {"t": "text", "c": "#16803c", "x": 440, "y": 80, "s": "R1", "fs": 8}]},
]


def works_as_before(pg):
    """What Draw does rightly on 1.24.64, tried by hand: returns [] or the names of what no longer works."""
    bad = []
    put_scene(pg, BASE)
    if scene(pg) != BASE:
        bad.append("a drawing opened is unchanged")
    press(pg, "Line")
    drag(pg, 50, 200, 250, 240)
    s = scene(pg)
    if len(s) != 4 or s[3]["t"] != "path" or not near(s[3]["pts"], [[50, 200], [250, 240]], 1.5) or s[:3] != BASE:
        bad.append("a line drawn")
    press(pg, "Undo")
    if scene(pg) != BASE:
        bad.append("Undo of the line")
    press(pg, "Redo")
    if scene(pg) != s:
        bad.append("Redo of the line")
    press(pg, "Eraser")
    drag(pg, 150, 190, 150, 250)
    if scene(pg) != BASE:
        bad.append("the Eraser")
    pg.keyboard.press("Control+z")
    pg.wait_for_timeout(80)
    if scene(pg) != s:
        bad.append("Ctrl+Z of the Eraser")
    click(pg, 300, 120, button="right")
    if len(scene(pg)) != 3:
        bad.append("a right-click deletes")
    press(pg, "Undo")
    if scene(pg) != s:
        bad.append("Undo of the right-click")
    reopen(pg)
    if scene(pg) != s:
        bad.append("closed and opened again")
    with pg.expect_download(timeout=5000) as d:
        press(pg, "Save PNG")
    if d.value.suggested_filename != "drawing.png":
        bad.append("Save PNG")
    return bad


GUIDE_JS = "() => JSON.stringify((Lantern.guide && Lantern.guide.get('draw')) || null)"


def hold_rows(C, p, S, cut, name, pg):
    """The rows every check ends with: the Draw guide the same with the module cut out; what Draw did before, with it
    in the page and with it cut out."""
    bad = works_as_before(pg)
    C.ok("hold: line, Undo, Redo, Eraser, Ctrl+Z, right-click, reopen and Save PNG work as on 1.24.64", not bad, bad)
    if not cut:
        C.ok("%s cut out: the page loads and Draw works" % name, False, "%s is not in the file" % name)
        return
    b, pg2, errs, _ = start(p, S.url("dropped.html"))
    try:
        bad = works_as_before(pg2)
        C.ok("%s cut out: the page loads and Draw works" % name, not bad and not errs, [bad, errs])
        C.ok("%s adds no guide section" % name, pg.evaluate(GUIDE_JS) == pg2.evaluate(GUIDE_JS))
    finally:
        b.close()


def pages_for(text, name):
    pages, cut = {"index.html": text}, drop(text, name)
    if cut:
        pages["dropped.html"] = cut
    return pages, bool(cut)
