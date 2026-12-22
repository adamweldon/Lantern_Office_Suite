# review_select_1265.py -- a reviewer's inputs for order d1 of 1.24.65 (Draw's Select: DRAW_SELECT, DRAW_MOVES and three
# additions to DRAW), made without the writer's reasoning (2026-12-21). The inputs are data in
# tests/fixtures/review_1265_select/ (inputs.json; untouched_1.24.64.json: what 1.24.64 stored after each step of the
# runs in which Select is never touched); what was found is in FINDINGS.md there.
# Every row says what should be; a row the candidate fails stays failing until the module is mended.
# Usage: python3 tests/browser/review_select_1265.py [candidate inner source]          (about 2 minutes in Chromium)
#        python3 tests/browser/review_select_1265.py <1.24.64's inner source> --record  (writes untouched_1.24.64.json)
#        --only <word>: only the parts whose name holds the word
import sys, os, json, time, hashlib, copy
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from draw_harness_1265 import start, Served, source, sync_playwright, near, HELPERS  # noqa: E402

FX = os.environ.get("REVIEW_FX") or os.path.join(os.path.dirname(HERE), "fixtures", "review_1265_select")
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
ONLY = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else ""
if ONLY:
    ARGS.remove(ONLY)
RECORD = "--record" in sys.argv
text = source([sys.argv[0]] + ARGS[:1])
I = json.load(open(os.path.join(FX, "inputs.json"), encoding="utf-8"))
OLD = os.path.join(FX, "untouched_1.24.64.json")
TITLE = "Select, move, copy, turn or resize what is drawn"
right, wrong, T0 = 0, 0, time.time()


def ok(name, cond, info=""):
    global right, wrong
    if cond:
        right += 1
    else:
        wrong += 1
        print("FAIL  %s  %s" % (name, str(info)[:600]))
    return bool(cond)


JS = r"""() => { var S = Lantern.drawShapes; window.__rv = {
  raw: function () { return localStorage.getItem('lantern.draw.scene') || '[]'; },
  // a point of the canvas on this shape and, when it can be, on no shape above it
  on: function (i, free) { var l = __dt.scene(), o = l[i], z = __dt.size(), b = S.bbox(o), x, y, j, any = null;
    var x0 = Math.max(2, b[0]), x1 = Math.min(z[0] - 2, b[2]), y0 = Math.max(2, b[1]), y1 = Math.min(z[1] - 2, b[3]);
    for (y = y0; y <= y1; y += 2) for (x = x0; x <= x1; x += 2) if (S.hit(o, x, y, 1)) {
      any = any || [x, y];
      for (j = l.length - 1; j > i && !S.hit(l[j], x, y, 14); j--) {}
      if (j === i) return [x, y]; }
    return free ? null : any; },
  bb: function (l) { var b = null; l.forEach(function (o) { var x = S.bbox(o); b = b ? [Math.min(b[0], x[0]), Math.min(b[1], x[1]), Math.max(b[2], x[2]), Math.max(b[3], x[3])] : x; }); return b; },
  btn: function (t) { var b = Array.prototype.filter.call(document.querySelectorAll('.dwrap button'), function (x) { return x.title === t || x.textContent === t; })[0]; if (!b || b.disabled) return false; b.click(); return true; },
  id: function (i) { var b = document.getElementById(i); if (!b || b.disabled) return false; b.click(); return true; },
  sym: function (n) { document.querySelectorAll('.dwrap > .row')[1].querySelectorAll('button')[n].click(); return true; },
  turn: function () { var b = document.querySelectorAll('.dwrap > .row')[1].querySelectorAll('button'); b[b.length - 1].click(); return true; },
  colour: function (c) { document.querySelector('.dwrap [aria-label="Color ' + c + '"]').click(); return true; },
  width: function (n) { var e = document.querySelector('.dwrap .wnum'); e.value = n; e.dispatchEvent(new Event('input', { bubbles: true })); return true; },
  over: function (words) { words.forEach(function (w) { Array.prototype.filter.call(document.querySelectorAll('.guide-overlay button'), function (b) { return b.textContent === w; })[0].click(); }); return true; },
  frame: function () { var f = document.getElementById('dr-sel-box'); if (!f || getComputedStyle(f).display === 'none') return null;
    var c = document.querySelector('canvas.pad'), r = c.getBoundingClientRect(), b = f.getBoundingClientRect(), k = c.width / r.width, m = c.height / r.height;
    return [(b.left - r.left) * k, (b.top - r.top) * m, (b.right - r.left) * k, (b.bottom - r.top) * m]; },
  lit: function () { return Array.prototype.map.call(document.querySelectorAll('.dwrap > .row')[0].querySelectorAll('button.primary'), function (x) { return x.textContent; }).join(); }
}; return true; }"""


class Yes(list):
    """every prompt is answered P1 and every question yes, unless something else was put in front"""
    def __init__(self):
        super().__init__()
        self.next = []

    def __bool__(self):
        return True

    def pop(self, i=0):
        return self.next.pop(0) if self.next else "P1"


class Draw:
    def __init__(self, p, url, phone=False):
        self.b, self.pg, self.errs, self.dialogs = start(p, url, phone=phone)
        self.dialogs["answers"] = Yes()
        self.pg.evaluate(JS)

    def ev(self, js, a=None):
        return self.pg.evaluate(js, a)

    def raw(self):
        return self.ev("() => __rv.raw()")

    def scene(self):
        return json.loads(self.raw())

    def open(self, shapes=None, mode=None):
        """Draw opened afresh on these shapes, with no history"""
        self.ev("(s) => { location.hash = ''; }")
        self.pg.wait_for_function("!document.querySelector('canvas.pad')")
        self.ev("(s) => { Lantern.store.remove('draw.scene.prev'); if (s) Lantern.store.set('draw.scene', s); else Lantern.store.remove('draw.scene'); location.hash = 'draw'; }", shapes or [])
        self.pg.wait_for_function("document.querySelector('canvas.pad')")
        self.ev("() => document.querySelector('canvas.pad').scrollIntoView({ block: 'nearest' })")
        if mode:
            self.mode(mode)

    def reopen(self):
        self.ev("() => { location.hash = ''; }")
        self.pg.wait_for_function("!document.querySelector('canvas.pad')")
        self.ev("() => { location.hash = 'draw'; }")
        self.pg.wait_for_function("document.querySelector('canvas.pad')")

    def mode(self, name):
        self.pg.select_option(".dwrap select", label=name)

    def at(self, x, y):
        return self.ev("(p) => __dt.at(p[0], p[1])", [x, y])

    def click(self, x, y, **kw):
        q = self.at(x, y)
        self.pg.mouse.click(q[0], q[1], **kw)

    def stroke(self, pts, up=True):
        for i, q in enumerate(pts):
            a = self.at(*q)
            self.pg.mouse.move(a[0], a[1])
            if not i:
                self.pg.mouse.down()
        if up:
            self.pg.mouse.up()

    def drag(self, x0, y0, x1, y1, up=True):
        self.stroke([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]], up)

    def btn(self, t):
        return self.ev("(t) => __rv.btn(t)", t)

    def id(self, i):
        return self.ev("(t) => __rv.id(t)", i)

    def say(self):
        return self.ev("() => __dt.text('dr-sel-say')")

    def on(self):
        return self.ev("() => __dt.there('dr-sel')")

    def select(self):
        return self.on() or self.btn(TITLE)

    def key(self, k):
        self.pg.keyboard.press(k)

    def png(self):
        return self.ev("() => __dt.png()")

    def touch(self, kind, pts):
        """one CDP touch event: pts is a list of [id, x, y] in canvas coordinates (the fingers now down)"""
        self.cdp = getattr(self, "cdp", None) or self.pg.context.new_cdp_session(self.pg)
        out = []
        for i, x, y in pts:
            a = self.at(x, y)
            out.append({"x": a[0], "y": a[1], "id": i})
        self.cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": out})

    def step(self, s):
        k, a = s[0], s[1:]
        n = lambda f: min(len(self.scene()) - 1, int(f * len(self.scene())))
        if k == "mode": self.mode(a[0])
        elif k == "sym": self.ev("(n) => __rv.sym(n)", a[0])
        elif k == "turn": self.ev("() => __rv.turn()")
        elif k == "btn": self.btn(a[0])
        elif k == "id": self.id(a[0])
        elif k == "click": self.click(*a)
        elif k == "rclick": self.click(a[0], a[1], button="right")
        elif k == "drag": self.drag(*a)
        elif k == "frame": self.drag(*a)
        elif k == "stroke": self.stroke(a[0])
        elif k == "key": self.key(a[0])
        elif k == "color": self.ev("(c) => __rv.colour(c)", a[0])
        elif k == "width": self.ev("(c) => __rv.width(c)", a[0])
        elif k == "palette": self.btn("Palette"); self.ev("(w) => __rv.over(w)", a[0] + ["Done"])
        elif k == "reopen": self.reopen()
        elif k == "open": self.ev("() => Lantern.drawDocs.open([{t:'rect',c:'#16803c',w:3,x:300,y:200,rw:90,rh:70,f:false},{t:'text',c:'#16803c',x:345,y:235,s:'Barn',fs:16}], 'Barn')")
        elif k == "select": self.select()
        elif k in ("pick", "spick", "rshape", "haul"):
            i = n(a[0])
            q = self.ev("(i) => __rv.on(i)", i) if i >= 0 else None
            if not q: return
            if k == "pick": self.click(*q)
            elif k == "rshape": self.click(q[0], q[1], button="right")
            elif k == "haul": self.drag(q[0], q[1], q[0] + a[1], q[1] + a[2])
            else:
                self.pg.keyboard.down("Shift"); self.click(*q); self.pg.keyboard.up("Shift")
        else: raise ValueError(k)


# --- the reviewer's own arithmetic: what a move, a quarter turn and a new size make of a shape ---
def each(o, pt, size=lambda v: v, box=None):
    o = copy.deepcopy(o)
    if o["t"] == "group":
        o["shapes"] = [each(s, pt, size, box) for s in o["shapes"]]
    if "pts" in o:
        o["pts"] = [pt(*q) for q in o["pts"]]
    if o["t"] == "rect":
        a, b = pt(o["x"], o["y"]), pt(o["x"] + o["rw"], o["y"] + o["rh"])
        o.update(x=min(a[0], b[0]), y=min(a[1], b[1]), rw=abs(a[0] - b[0]), rh=abs(a[1] - b[1]))
    if o["t"] == "circle":
        o["cx"], o["cy"] = pt(o["cx"], o["cy"])
        o["r"] = size(o["r"])
    if o["t"] == "text":
        o["x"], o["y"] = pt(o["x"], o["y"])
        if size(100) != 100:
            o["fs"] = size(o.get("fs", 16))
    return o


def shifted(l, dx, dy): return [each(o, lambda x, y: [x + dx, y + dy]) for o in l]
def turned(l, cx, cy): return [each(o, lambda x, y: [cx - (y - cy), cy + (x - cx)]) for o in l]
def sized(l, k, cx, cy): return [each(o, lambda x, y: [cx + (x - cx) * k, cy + (y - cy) * k], lambda v: v * k) for o in l]


def first(o):
    while o["t"] == "group": o = o["shapes"][0]
    return o["pts"][0] if "pts" in o else [o.get("x", o.get("cx")), o.get("y", o.get("cy"))]


CORNER = [{"t": "rect", "c": "#1b2430", "w": 2, "f": False, "o": 1, "x": 860, "y": 10, "rw": 30, "rh": 12}, {"t": "circle", "c": "#2563eb", "w": 2, "f": True, "o": 1, "cx": 880, "cy": 440, "r": 9}]


def sweep(D, name, shapes, mode=None):
    """one thing (a shape, a symbol, a whole drawing) through every act of Select, then all of it undone and redone.
    One row a thing: its first wrong act is what the row says."""
    whole = len(shapes) > 1
    A, C = CORNER
    st = [A] + shapes + [C]
    D.open(st, mode)
    bad, before, n = [], D.png(), len(shapes)
    trail = [D.raw()]
    grid = 20 if mode else 0

    def must(what, cond, info=""):
        if not cond: bad.append("%s: %s" % (what, str(info)[:260]))

    def mark(what, want=True):
        r = D.raw()
        if want: must(what + " changed what is stored", r != trail[-1])
        if r != trail[-1]: trail.append(r)
        return json.loads(r)
    D.select()
    if whole:
        D.id("dr-sel-all")
        D.pg.keyboard.down("Shift")
        for i in (0, n + 1):
            D.click(*D.ev("(i) => __rv.on(i)", i))
        D.pg.keyboard.up("Shift")
        q = D.ev("(n) => { for (var i = n; i > 0; i--) { var q = __rv.on(i, true); if (q) return q; } return null; }", n)
    else:
        q = D.ev("(i) => __rv.on(i)", 1)
        D.click(*q)
    must("selected", D.say() == "%d selected. Drag to move." % n, D.say())
    bb = D.ev("(l) => __rv.bb(l)", shapes)
    W, H = D.ev("() => __dt.size()")
    want = [max(0, bb[0] - 4), max(0, bb[1] - 4), min(W, bb[2] + 4), min(H, bb[3] + 4)]
    must("the frame hugs it", D.ev("() => __rv.frame()") and near(D.ev("() => __rv.frame()"), want, 2.5), [D.ev("() => __rv.frame()"), want])
    must("selecting stores nothing and draws nothing", D.raw() == trail[0] and D.png() == before)
    mid = lambda s: s[1:1 + n]
    # moved
    D.drag(q[0], q[1], q[0] + 33, q[1] + 49)
    s = mark("moved")
    a, b = first(shapes[0]), first(mid(s)[0])
    d = [b[0] - a[0], b[1] - a[1]]
    must("moved by the drag, all of it alike", near(mid(s), shifted(shapes, *d), .011) and near(d, [40, 40] if grid else [33, 49], 1.1) and s[0] == A and s[-1] == C, d)
    now = mid(s)
    # turned four times
    for i in range(4):
        D.id("dr-sel-turn"); s = mark("turned", False)
        if i == 0:
            b = D.ev("(l) => __rv.bb(l)", now); g = grid or 1
            ok1 = any(near(mid(s), turned(now, cx, cy), .03) for cx in [round((b[0] + b[2]) / 2 / g + e) * g for e in (-.01, .01)] for cy in [round((b[1] + b[3]) / 2 / g + e) * g for e in (-.01, .01)])
            # (the lead, 2026-12-21) a Diagram box that holds words is not turned, and a turn that changes nothing is said:
            # an unchanged shape is also right when Select's words begin "Not turned:" or "Nothing changed". Was: ok1 alone.
            must("one turn is a quarter turn about its middle", ok1 or (mid(s) == now and D.say().startswith(("Not turned:", "Nothing changed"))), mid(s)[0])
    must("four turns bring it back", near(mid(s), now, .03), mid(s)[0])
    now = mid(s)
    # bigger, smaller
    said = []
    for bid, k in (("bigger", 1.25), ("smaller", .8)):
        D.id("dr-sel-" + bid); s = mark(bid, False); said.append(D.say())
        if said[-1] not in ("Bigger.", "Smaller."): continue
        b = [b0 for b0 in (D.ev("(l) => { return (function thin(l) { return __rv.bb(l.map(function f(o) { o = JSON.parse(JSON.stringify(o)); (function w(o) { o.w = 0; (o.shapes || []).forEach(w); })(o); return o; })); })(l); }", now), D.ev("(l) => __rv.bb(l)", now))]
        must(bid, any(near(mid(s), sized(now, k, (c[0] + c[2]) / 2, (c[1] + c[3]) / 2), .05) for c in b), mid(s)[0])
        now = mid(s)
    # copied, and the copy deleted
    D.id("dr-sel-copy"); s = mark("copied")
    must("the copy 20 right and 20 down, on top", len(s) == 2 * n + 2 and s[:n + 2] == [A] + now + [C] and near(s[n + 2:], shifted(now, 20, 20), .011), s[n + 2:][:1])
    D.key("Delete"); s = mark("the copy deleted")
    must("...only the copy went", s == [A] + now + [C], len(s))
    # order
    D.id("dr-sel-all")
    D.pg.keyboard.down("Shift")
    for i in (0, n + 1):
        z = D.ev("(i) => __rv.on(i, true)", i)
        if z: D.click(*z)
    D.pg.keyboard.up("Shift")
    if D.say() == "%d selected. Drag to move." % n:
        D.id("dr-sel-front"); s = mark("to front")
        must("in front, their own order kept", s == [A, C] + now, "")
        D.id("dr-sel-back"); s = mark("to back")
        must("at the back, their own order kept", s == now + [A, C], "")
        D.id("dr-sel-del"); s = mark("deleted")
        must("deleted", s == [A, C], len(s))
    # all undone, all done again, with Draw's own buttons
    for i in range(len(trail) - 2, -1, -1):
        D.btn("Undo")
        if D.raw() != trail[i]: bad.append("Undo %d of %d is not the drawing as it was" % (len(trail) - 1 - i, len(trail) - 1)); break
    else:
        must("all undone, the picture is the same", D.png() == before)
    must("no step more than the acts made", (D.btn("Undo"), D.raw() == trail[0])[1])
    for i in range(1, len(trail)):
        D.btn("Redo")
        if D.raw() != trail[i]: bad.append("Redo %d is not the drawing as it was" % i); break
    ok(name, not bad, " | ".join(bad))


def untouched(D, record):
    was = {} if record else json.load(open(OLD, encoding="utf-8"))
    out = {}
    for run in I["untouched"]:
        D.open([])
        got = []
        for st in run["steps"]:
            D.step(st)
            got.append(hashlib.sha256(D.raw().encode()).hexdigest()[:12])
        out[run["name"]] = {"after": got, "stored": D.raw()}
        if not record:
            w = was[run["name"]]
            i = next((i for i, (a, b) in enumerate(zip(got, w["after"])) if a != b), None)
            ok("untouched, " + run["name"], got == w["after"] and D.raw() == w["stored"], "" if i is None else "first other at step %d %s" % (i, run["steps"][i]))
    if record:
        json.dump(out, open(OLD, "w", encoding="utf-8"), ensure_ascii=True, separators=(",", ":"))
        print("recorded", len(out))


def mixed(D):
    for run in I["mixed"]:
        D.open([])
        hist, at, bad = [D.raw()], 0, ""
        first_png = D.png()
        for n, st in enumerate(run["steps"]):
            D.step(st)
            r = D.raw()
            if st == ["btn", "Undo"]:
                at = max(0, at - 1)
                if r != hist[at]: bad = "step %d: Undo gives another drawing than there was" % n
            elif st == ["btn", "Redo"]:
                at = min(len(hist) - 1, at + 1)
                if r != hist[at]: bad = "step %d: Redo gives another drawing than there was" % n
            elif r != hist[at]:
                hist = hist[:at + 1] + [r]; at += 1
            if bad: break
        if not bad:
            for i in range(at - 1, -1, -1):
                D.btn("Undo")
                if D.raw() != hist[i]: bad = "undoing all: state %d of %d is another" % (i, len(hist)); break
        if not bad:
            if D.mode and D.ev("() => document.querySelector('.dwrap select').value") == "-1" and D.png() != first_png: bad = "all undone, the paper is not empty"
            for i in range(1, len(hist)):
                D.btn("Redo")
                if D.raw() != hist[i]: bad = "redoing all: state %d of %d is another" % (i, len(hist)); break
        ok(run["name"] + " (%d changes), all undone and redone" % (len(hist) - 1), not bad and len(hist) > 8, bad)


R = {"t": "rect", "c": "#1b2430", "w": 4, "f": False, "o": 1, "x": 100, "y": 100, "rw": 80, "rh": 40}
O = {"t": "circle", "c": "#2563eb", "w": 4, "f": True, "o": .5, "cx": 300, "cy": 120, "r": 30}
G = {"t": "group", "shapes": [{"t": "path", "c": "#16803c", "w": 3, "pts": [[400, 100], [480, 100]]}, {"t": "text", "c": "#16803c", "x": 440, "y": 80, "s": "R1", "fs": 8}]}
BASE = [R, O, G]


def sight(D, l):
    """how much of l stands within the paper, across and down"""
    b, z = D.ev("(l) => __rv.bb(l)", l), D.ev("() => __dt.size()")
    return [min(b[2], z[0]) - max(b[0], 0), min(b[3], z[1]) - max(b[1], 0)]


def situations(D):
    pg = D.pg

    def fresh(shapes=None, mode=None, all_=False):
        D.open(BASE if shapes is None else shapes, mode); D.select()
        if all_: D.id("dr-sel-all")

    # what stands beside a drag
    fresh(); D.drag(300, 120, 340, 160, up=False); D.click(100, 120, button="right"); q = D.at(360, 170); pg.mouse.move(*q); pg.mouse.up(); s = D.scene()
    ok("a right-click on another shape in the middle of a drag deletes that one, and the drag goes on", near(s, shifted([O], 60, 50) + [G], 1), s)
    D.btn("Undo"); D.btn("Undo")
    ok("...and undone, all is as it was", D.scene() == BASE, D.scene())
    fresh(); D.drag(300, 120, 340, 160, up=False); q = D.at(300, 120); pg.mouse.move(*q); pg.mouse.down(button="right"); pg.mouse.up(button="right"); pg.mouse.move(q[0] + 60, q[1]); pg.mouse.up()
    ok("a right-click on the shape being dragged deletes it once, and nothing else", D.scene() == [R, G], D.scene()); D.btn("Undo")
    ok("...one Undo brings it back", D.scene() == BASE, D.scene())
    fresh(); D.drag(300, 120, 340, 160, up=False); D.key("Escape"); q = D.at(500, 300); pg.mouse.move(*q); pg.mouse.up()
    ok("Escape in the middle of a drag puts it back, and nothing is drawn after", D.scene() == BASE and D.on(), D.scene())
    fresh(); D.click(100, 120); D.key("ArrowRight"); D.drag(300, 120, 340, 160, up=False); D.key("Control+z"); q = D.at(350, 170); pg.mouse.move(*q); pg.mouse.up()
    ok("Ctrl+Z in the middle of a drag: the nudge before is undone and the drag goes on", near(D.scene(), [R] + shifted([O], 50, 50) + [G], 1), D.scene())
    fresh(); D.drag(300, 120, 302, 121)
    ok("a hand that shakes 2 px while clicking moves nothing", D.scene() == BASE and D.say() == "1 selected. Drag to move.", D.say())
    fresh(); D.click(300, 120, click_count=2)
    ok("a double click selects, no more", D.scene() == BASE and D.say() == "1 selected. Drag to move.", D.say())
    fresh(); D.drag(300, 120, 340, 160, up=False); D.ev("() => { location.hash = ''; }"); pg.wait_for_function("!document.querySelector('canvas.pad')"); pg.mouse.up()
    D.ev("() => { location.hash = 'draw'; }"); pg.wait_for_function("document.querySelector('canvas.pad')")
    ok("Draw left in the middle of a drag, and opened again: the drawing as it was, Select off, the Pen chosen", D.scene() == BASE and not D.on() and D.ev("() => __rv.lit()") == "Pen", D.scene())
    D.drag(500, 200, 560, 240); D.select(); D.drag(300, 120, 340, 160)
    ok("...then the pen draws one stroke and Select moves one shape", len(D.scene()) == 4 and near(D.scene()[1], shifted([O], 40, 40)[0], 1), D.scene())
    fresh(all_=True); D.ev("() => Lantern.drawDocs.open([{t:'rect',c:'#16803c',w:3,x:300,y:200,rw:90,rh:70,f:true}], 'Barn')"); D.key("Delete"); s = D.scene(); D.select(); D.drag(340, 230, 360, 230)
    ok("the AI's drawing opened while Select stands: a key pressed does nothing to it, and Select begins anew", len(s) == 1 and near(D.scene(), shifted(s, 20, 0), .5), [s, D.scene()])
    D.btn("Restore previous drawing")
    ok("...Restore previous drawing brings the first one back, with nothing selected", D.scene() == BASE and D.ev("() => __rv.frame()") is None, D.say())
    D.btn("Undo"); D.btn("Undo")
    ok("...and two Undos go back through it", D.scene() == s, D.scene())

    fresh(all_=True); D.ev("() => { location.hash = 'calc'; }"); pg.wait_for_function("!document.querySelector('canvas.pad')")
    free = D.ev("() => ['Delete', 'ArrowLeft', 'Escape'].map(function (k) { return document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: false, cancelable: true })); })")
    ok("Draw left for the calculator with all selected: the keys pressed there are the calculator's, and the drawing stands", free == [True] * 3 and D.scene() == BASE, free)

    # frames
    fresh(); D.drag(560, 200, 60, 40)
    ok("a frame drawn from the lower right to the upper left selects the same", D.say() == "3 selected. Drag to move.", D.say())
    fresh(); a, z = D.at(60, 60), pg.locator(".dwrap button", has_text="Line").first.bounding_box(); a = D.at(560, 200)
    pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move(a[0] - 50, a[1] - 50); pg.mouse.move(z["x"] + 5, z["y"] + 5); pg.mouse.up()
    ok("a frame let go over the Line button chooses no tool", D.on() and D.scene() == BASE, D.on())

    # by keyboard alone
    D.open(BASE); pg.evaluate("(t) => { var b = Array.prototype.filter.call(document.querySelectorAll('.dwrap button'), function (x) { return x.title === t; })[0]; b.focus(); }", TITLE)
    D.key("Enter"); got = D.on()
    for _ in range(60):
        D.key("Tab")
        if D.ev("() => document.activeElement.id") == "dr-sel-all": break
    D.key("Enter"); D.key("ArrowDown"); D.key("Shift+ArrowDown"); s = D.scene()
    ok("by keyboard alone: Select, Select all, moved 11 down", got and near(s, shifted(BASE, 0, 11), .01), s[:1])
    D.key("Backspace"); e = D.scene(); [D.key("Control+z") for _ in range(3)]
    ok("...Backspace deletes, and Ctrl+Z three times brings all back as it was", e == [] and D.scene() == BASE, D.scene())
    D.key("Escape"); D.key("Escape")
    ok("...Escape leaves Select", not D.on())
    for name, how in (("the ? guide", lambda: D.ev("() => Lantern.guide.open('draw')")), ("the Palette", lambda: D.btn("Palette")), ("My drawings", lambda: D.btn("My drawings"))):
        fresh(all_=True); how(); D.key("Delete"); D.key("ArrowLeft"); D.key("Escape")
        ok("Delete, an arrow and Escape with %s open do nothing to the drawing; the selection stands after" % name, D.scene() == BASE and D.say() == "3 selected. Drag to move." and D.ev("() => !document.querySelector('.guide-overlay')"), [len(D.scene()), D.say()])

    # Save PNG, the style, and what comes after
    fresh([R, O, G], "Electrical"); clean = D.png()
    with pg.expect_download() as d0: D.btn("Save PNG")
    D.id("dr-sel-all")
    with pg.expect_download() as d1: D.btn("Save PNG")
    ok("Save PNG while a selection stands is the same file as without one", open(d0.value.path(), "rb").read() == open(d1.value.path(), "rb").read() and D.png() == clean)
    for how in ("dr-sel-done", "Line", "Escape", "again"):
        rows = []
        for with_ in (False, True):
            D.open(BASE); D.ev("() => __rv.colour('#b91c1c')"); D.ev("() => __rv.width(12)"); D.btn("Palette"); D.ev("() => __rv.over(['50%', 'Filled', 'Done'])")
            if with_:
                D.select(); D.id("dr-sel-all"); D.id("dr-sel-front")
                if how.startswith("dr"): D.id(how)
                elif how == "again": D.btn(TITLE)
                elif how == "Escape": D.key("Escape"); D.key("Escape")
                else: D.btn(how)
            for t, a in (("Pen", (500, 200, 540, 240)), ("Line", (500, 260, 600, 270)), ("Rect", (600, 200, 660, 230)), ("Circle", (700, 200, 720, 210)), ("Triangle", (740, 200, 800, 260))):
                D.btn(t); D.drag(*a)
            D.btn("Eraser"); D.drag(620, 180, 620, 215); D.btn("Undo"); D.click(520, 220, button="right"); D.mode("Hydraulics"); D.ev("() => __rv.sym(2)"); D.click(203, 303); D.ev("() => __rv.turn()"); D.click(303, 303); D.key("r"); D.click(403, 303); D.btn("Line"); D.drag(100, 380, 300, 391)
            rows.append(D.raw())
        ok("Select left by %s: colour, width, fill and opacity stand, and every tool after draws to the byte what it draws without" % how, rows[0] == rows[1], [r[-300:] for r in rows])
    fresh(all_=True); D.ev("() => __rv.colour('#b91c1c')"); D.ev("() => __rv.width(30)")
    ok("a colour or a width picked while something is selected leaves the drawing and the selection", D.scene() == BASE and D.say() == "3 selected. Drag to move." and near(D.ev("() => __rv.frame()"), D.ev("(l) => { var b = __rv.bb(l); return [b[0] - 4, b[1] - 4, b[2] + 4, b[3] + 4]; }", BASE), 2.5), D.say())

    # Clear
    fresh(all_=True); D.dialogs["answers"].next = [False]; D.btn("Clear")
    ok("Clear refused: all stands, still selected", D.scene() == BASE and D.say() == "3 selected. Drag to move.", D.say())
    D.btn("Clear"); e = (D.scene(), D.ev("() => __rv.frame()")); D.btn("Undo")
    ok("Clear lets go of the selection; Undo brings all back", e == ([], None) and D.scene() == BASE, e)
    fresh([]); D.id("dr-sel-all"); D.key("Delete"); D.drag(50, 50, 200, 200); D.click(90, 90)
    ok("Select on empty paper: nothing to select, nothing drawn, no error", D.scene() == [] and str(D.say()).startswith("Nothing selected."), D.say())

    # one over another
    big, small = dict(R, x=80, y=60, rw=300, rh=200), dict(O, cx=200, cy=150, o=1)
    fresh([small, big]); D.drag(200, 150, 230, 150)
    ok("a filled shape inside a hollow one drawn after it is the one taken", near(D.scene(), shifted([small], 30, 0) + [big], 1), D.scene())
    fresh([dict(big, f=True), small, dict(small, cx=205)]); D.drag(200, 150, 200, 190); s = D.scene()
    ok("of three one over another, the topmost moves", near(s, [dict(big, f=True), small, dict(small, cx=205, cy=190)], 1), s)

    # off the paper and back
    for corner, dx, dy in (("lower right", 2000, 2000), ("upper left", -2000, -2000)):
        for m in (None, "Electrical"):
            fresh([dict(R, f=True)], m); D.click(120, 120); q = D.at(120, 120)
            pg.mouse.move(*q); pg.mouse.down(); pg.mouse.move(q[0] + dx / 200, q[1] + dy / 200); pg.mouse.move(q[0] + dx, q[1] + dy); pg.mouse.up()
            s = D.scene(); v = sight(D, s)
            ok("dragged far past the %s corner%s: 10 of it stay in sight each way" % (corner, " on the grid" if m else ""), min(v) >= 9.99 and (not m or all(abs((s[0][k] - 100) % 20) < .01 for k in "xy")), [v, s])
    beam = dict(R, x=250, y=200, rw=400, rh=30, f=True)
    for act in ("turn", "smaller"):
        fresh([beam]); D.click(300, 210);
        q = D.at(300, 210); pg.mouse.move(*q); pg.mouse.down(); pg.mouse.move(q[0] + 10, q[1]); pg.mouse.move(q[0] + 640, q[1]); pg.mouse.up()
        s0 = sight(D, D.scene())
        for _ in range(1 if act == "turn" else 3): D.id("dr-sel-" + act)
        v = sight(D, D.scene())
        ok("a long beam pushed over the edge, some of it in sight, then %s: some of it is still in sight" % act, min(s0) > 0 and min(v) > 0, ["in sight before", s0, "after", v, D.say()])

    # history
    fresh([R]); D.btn("Rect") ; D.drag(500, 300, 560, 330); two = D.scene(); D.select(); D.click(100, 120)
    q = D.ev("() => { for (var i = 0; i < 320; i++) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', repeat: i > 0, bubbles: true, cancelable: true })); document.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight', bubbles: true })); return true; }")
    moved = D.scene()[0]["x"]
    for _ in range(330): D.btn("Undo")
    ok("an arrow key held down for ten seconds (320 repeats), then Undo pressed until nothing is left to undo: what was drawn before can still be undone", moved == 420 and D.scene() == [R], ["moved to", moved, "after every Undo", D.scene()])
    fresh(BASE[:1]); D.ev("() => Lantern.drawDocs.open([{t:'rect',c:'#16803c',w:3,x:300,y:200,rw:90,rh:70,f:true}], 'Barn')")
    h = [D.raw()]
    D.btn("Restore previous drawing"); h.append(D.raw())
    D.btn("Line"); D.drag(500, 300, 600, 300); h.append(D.raw())
    D.select(); D.drag(550, 300, 550, 340); h.append(D.raw())
    bad = []
    for i in (2, 1, 0): D.btn("Undo"); bad += [] if D.raw() == h[i] else ["Undo to %d" % i]
    for i in (1, 2, 3): D.btn("Redo"); bad += [] if D.raw() == h[i] else ["Redo to %d: %d shapes, not %d" % (i, len(D.scene()), len(json.loads(h[i])))]
    ok("Restore previous drawing, a line, the line moved; three Undos and three Redos give each drawing again", not bad, bad)

    # many, and too many
    many = [{"t": "path", "c": "#1b2430", "w": 2, "o": 1, "pts": [[20 + (i * 37) % 800, 20 + (i * 53) % 380], [40 + (i * 37) % 800, 30 + (i * 53) % 380]]} for i in range(2000)]
    fresh(many, all_=True); t = time.time(); D.drag(*(many[-1]["pts"][0] + [many[-1]["pts"][0][0] + 30, many[-1]["pts"][0][1] + 20])); t = time.time() - t
    ok("2,000 strokes moved together, in under 3 seconds", near(D.scene()[:50], shifted(many[:50], 30, 20), .6) and t < 3, "%.1f s" % t)
    D.btn("Undo"); ok("...and put back", D.scene() == many)
    big_ = [dict(many[i % 2000], pts=[[round(20 + (i * 37 + j * 7.3) % 800, 1), round(20 + (j * 5.1) % 380, 1)] for j in range(60)]) for i in range(700)]
    D.open([]); D.ev("(s) => Lantern.drawDocs.open(s, 'big')", big_ + [dict(R, x=850, y=420, rw=40, rh=30, f=True)]); D.select(); D.drag(870, 430, 850, 400)
    warned = D.ev("() => /too big for Lantern to keep/.test(document.querySelector('.dwrap').innerText)")
    ok("a drawing too big to keep: Draw says so, and the frame stands where the shape is", warned and near(D.ev("() => __rv.frame()"), [824, 384, 876, 426], 3), [warned, D.ev("() => __rv.frame()")])
    D.id("dr-sel-all"); D.id("dr-sel-del")
    ok("...deleted, it is kept again and the warning goes", D.scene() == [] and not D.ev("() => /too big for Lantern to keep/.test(document.querySelector('.dwrap').innerText)"))

    # the window narrowed
    fresh(all_=True); pg.set_viewport_size({"width": 560, "height": 900}); pg.wait_for_timeout(150)
    D.ev("() => document.querySelector('canvas.pad').scrollIntoView({ block: 'nearest' })")
    ok("the window narrowed: the frame still hugs the selection", near(D.ev("() => __rv.frame()"), D.ev("(l) => { var b = __rv.bb(l), k = document.querySelector('canvas.pad'); k = k.width / k.getBoundingClientRect().width * 4; return [b[0] - k, b[1] - 4, b[2] + k, b[3] + 4]; }", BASE), 9), D.ev("() => __rv.frame()"))
    D.drag(300, 120, 400, 160)
    ok("...and a drag still follows the pointer", near(D.scene(), shifted(BASE, 100, 40), 1.6), D.scene()[:1])
    pg.set_viewport_size({"width": 1366, "height": 900}); pg.wait_for_timeout(100)

    # a pen (stylus), seen by the page as a pointer of kind pen
    fresh(); D.cdp = pg.context.new_cdp_session(pg); a, b = D.at(300, 120), D.at(350, 150)
    for ty, x in (("mousePressed", a), ("mouseMoved", [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), ("mouseMoved", b), ("mouseReleased", b)):
        D.cdp.send("Input.dispatchMouseEvent", {"type": ty, "x": x[0], "y": x[1], "button": "left", "buttons": 0 if ty == "mouseReleased" else 1, "clickCount": 1, "pointerType": "pen", "force": .5})
    pg.wait_for_timeout(50)
    ok("a pen drags a shape", near(D.scene(), [R] + shifted([O], 50, 30) + [G], 1), D.scene()[1:2])

    # a kept drawing
    fresh(all_=True); D.drag(300, 120, 340, 180); s = D.scene()
    if D.btn("My drawings"):
        D.ev("() => { document.getElementById('dr-keep-name').value = 'Moved'; document.getElementById('dr-keep-add').click(); document.getElementById('dr-keep-done').click(); }")
        D.btn("Undo"); D.btn("My drawings"); D.ev("() => { document.querySelector('[aria-label=\"Open Moved\"]').click(); }")
        ok("a drawing kept while Select stands opens as it was kept, and Select has ended", D.scene() == s and not D.on(), D.scene()[:1])
        D.btn("Restore previous drawing"); ok("...and the one on the canvas comes back", D.scene() == BASE)

    # the arithmetic, by many numbers
    bad = D.ev("""() => { var M = Lantern.drawMoves, bad = [], i, r = 7; function rnd(n) { r = (r * 16807) % 2147483647; return r % n; }
      for (i = 0; i < 20000 && bad.length < 3; i++) { var a = rnd(900) - 20, w = 1 + rnd(500), g = [0, 20][rnd(2)], d = rnd(4000) - 2000, z = [391, 920, 468][rnd(3)];
        a = Math.min(a, z - 30); if (a + w < 30) continue;
        var e = M.clamp(d, a, a + w, z, g), see = Math.min(z, a + w + e) - Math.max(0, a + e);
        if (see < Math.min(10, w) - 1e-6 || (g && e % g) || Math.abs(e) > Math.abs(d) + (g || 0)) bad.push([d, a, w, z, g, e]); } return bad; }""")
    ok("20,000 moves of the reviewer's own: some always in sight, whole squares on the grid, never further than asked", not bad, bad)


def phone(D):
    small = [{"t": "rect", "c": "#1b2430", "w": 4, "f": True, "o": 1, "x": 60, "y": 60, "rw": 60, "rh": 40}, {"t": "rect", "c": "#b91c1c", "w": 4, "f": True, "o": 1, "x": 200, "y": 200, "rw": 60, "rh": 40}]

    def fresh():
        D.open(small); D.select(); D.ev("() => document.querySelector('canvas.pad').scrollIntoView({ block: 'nearest' })")
    want = [shifted(small[:1], 60, 80)[0], small[1]]
    fresh(); D.touch("touchStart", [[1, 90, 80]]); D.touch("touchMove", [[1, 110, 100]]); D.touch("touchStart", [[1, 110, 100], [2, 230, 220]]); D.touch("touchMove", [[1, 150, 160], [2, 300, 330]]); D.touch("touchEnd", [[1, 150, 160]]); D.touch("touchEnd", [])
    ok("phone: a second finger put on another shape during a drag: the first finger's shape moves, the other not", near(D.scene(), want, 2.5), D.scene())
    D.btn("Undo"); ok("phone: ...one Undo puts it back", D.scene() == small, D.scene())
    fresh(); D.touch("touchStart", [[1, 90, 80]]); D.touch("touchStart", [[1, 90, 80], [2, 330, 330]]); D.touch("touchMove", [[1, 150, 160], [2, 330, 330]]); D.touch("touchEnd", [[2, 330, 330]]); D.touch("touchMove", [[2, 200, 100]]); D.touch("touchEnd", [])
    ok("phone: the first finger lifted while the second stays: moved once, nothing drawn by the second", near(D.scene(), want, 2.5), D.scene())
    fresh(); D.touch("touchStart", [[1, 90, 80]]); D.touch("touchMove", [[1, 150, 160]]); D.touch("touchCancel", [])
    ok("phone: a touch the phone takes away (touchcancel) puts the shape back", D.scene() == small and D.on(), D.scene())
    D.touch("touchStart", [[1, 90, 80]]); D.touch("touchMove", [[1, 120, 120]]); D.touch("touchMove", [[1, 150, 160]]); D.touch("touchEnd", [])
    ok("phone: ...and the next drag works", near(D.scene(), want, 2.5), D.scene())
    fresh(); D.touch("touchStart", [[1, 30, 30]]); D.touch("touchMove", [[1, 150, 150]]); D.touch("touchMove", [[1, 300, 300]]); D.touch("touchEnd", [])
    ok("phone: a frame by finger selects two", D.say() == "2 selected. Drag to move.", D.say())
    D.touch("touchStart", [[1, 340, 20]]); D.touch("touchEnd", []); D.btn("Pen"); D.touch("touchStart", [[1, 20, 300]]); D.touch("touchMove", [[1, 60, 320]]); D.touch("touchMove", [[1, 100, 300]]); D.touch("touchEnd", [])
    ok("phone: then the Pen draws with the finger again", len(D.scene()) == 3 and D.scene()[2]["t"] == "path", D.scene()[2:])


def symbols(D):
    for mode, names in I["symbols"].items():
        if mode not in D.ev("() => __dt.modes()"): continue
        got = []
        for i, n in enumerate(names):           # placed by hand, each third one turned
            D.open([], mode); D.ev("(n) => __rv.sym(n)", i)
            for _ in range(i % 4 if i % 3 == 0 else 0): D.key("r")
            D.click(303, 198); got.append(D.scene())
        for i, (n, s) in enumerate(zip(names, got)):
            sweep(D, "symbol %s: %s" % (mode, n), s, mode if i % 2 else None)


def drawings(D):
    for n, t in I["drawings"]:
        s = D.ev("(t) => { var r = Lantern.aiAct.build(t, ''); return r && r.shapes || null; }", t)
        if not ok("the AI's %s is built" % n, s): continue
        D.open([]); D.ev("(a) => Lantern.drawDocs.open(a[0], a[1])", [s, n]); s = D.scene()
        # moved up and left first where it fills the paper, so that every act has room
        sweep(D, "the AI's drawing: " + n, s)


S = Served({"index.html": text})
PARTS = [("untouched", lambda D: untouched(D, False)), ("shapes", lambda D: [sweep(D, "shape: %s%s" % (n, " (grid)" if m else ""), [o], m) for n, o in I["shapes"] for m in (None, "Mechanical")]),
         ("symbols", symbols), ("drawings", drawings), ("mixed", mixed), ("situations", situations), ("phone", phone)]
try:
    with sync_playwright() as p:
        if RECORD:
            D = Draw(p, S.url("index.html")); untouched(D, True); D.b.close(); sys.exit(0)
        for name, part in PARTS:
            if ONLY and ONLY not in name: continue
            t = time.time()
            D = Draw(p, S.url("index.html"), phone=name == "phone")
            try:
                part(D)
            except Exception as e:
                import traceback
                ok("%s ran to its end" % name, False, traceback.format_exc()[-900:])
            ok("%s: no page error" % name, not D.errs, D.errs)
            D.b.close()
            print("(%s: %.0f s)" % (name, time.time() - t))
finally:
    S.close()
if wrong:
    print("%d REVIEW SELECT 1265 FAILURES (%d right)" % (wrong, right))
    sys.exit(1)
print("ALL REVIEW SELECT 1265 CHECKS PASS (%d)" % right)
