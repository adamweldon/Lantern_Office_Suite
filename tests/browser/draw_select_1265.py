# draw_select_1265.py -- order d1 of 2026-12-21 (DRAW_SELECT and DRAW_MOVES, on three additions to DRAW's tool api),
# written before it was built: in Draw, Select picks one shape, or several by a frame; they are moved, copied, turned,
# made bigger or smaller, brought to the front or the back and deleted, each one step of Draw's own Undo. On 1.24.64
# nothing drawn can be moved. "hold" rows are right today and must stay so.
# Usage: python3 tests/browser/draw_select_1265.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draw_harness_1265 import *  # noqa: F401,F403

text = source(sys.argv)
C = Checks("DRAW SELECT")
pages, cut = pages_for(text, "DRAW_SELECT")
nomoves = drop(text, "DRAW_MOVES")
if nomoves:
    pages["nomoves.html"] = nomoves
S = Served(pages)
TITLE = "Select, move, copy, turn or resize what is drawn"
IDS = ["dr-sel-copy", "dr-sel-turn", "dr-sel-bigger", "dr-sel-smaller", "dr-sel-front", "dr-sel-back", "dr-sel-del", "dr-sel-all", "dr-sel-done"]
R, O, G = BASE


def say(pg):
    return ev(pg, "() => __dt.text('dr-sel-say')")


def on(pg):
    return bool(ev(pg, "() => __dt.there('dr-sel')"))


def box(pg):
    """the selection's frame in canvas coordinates, or None when it is hidden"""
    return ev(pg, """() => { var f = document.getElementById('dr-sel-box'); if (!f || getComputedStyle(f).display === 'none') return null;
      var c = document.querySelector('canvas.pad'), r = c.getBoundingClientRect(), b = f.getBoundingClientRect(), k = c.width / r.width;
      return [(b.left - r.left) * k, (b.top - r.top) * k, (b.right - r.left) * k, (b.bottom - r.top) * k]; }""")


def fresh(pg, shapes=None):
    put_scene(pg, shapes or BASE)
    return press(pg, title=TITLE)


def moved(o, dx, dy):
    o = json.loads(json.dumps(o))
    if o["t"] == "group":
        o["shapes"] = [moved(s, dx, dy) for s in o["shapes"]]
    for k in ("x", "cx"):
        if k in o:
            o[k] += dx
    for k in ("y", "cy"):
        if k in o:
            o[k] += dy
    if "pts" in o:
        o["pts"] = [[q[0] + dx, q[1] + dy] for q in o["pts"]]
    return o


try:
    with sync_playwright() as p:
        b, pg, errs, dialogs = start(p, S.url("index.html"))
        C.ok("Select is among Draw's buttons, with its title", fresh(pg), ev(pg, "() => __dt.buttons()"))
        C.ok("pressed: the bar #dr-sel with its nine buttons in order", ev(pg, "() => Array.prototype.map.call(document.querySelectorAll('#dr-sel button'), function (b) { return b.id; })") == IDS)
        C.ok("...says what to do, and with nothing selected only Select all and Done can be pressed", say(pg) == "Tap a shape to select it, or drag a frame round several." and
             ev(pg, "() => Array.prototype.filter.call(document.querySelectorAll('#dr-sel button'), function (b) { return !b.disabled; }).map(function (b) { return b.id; })") == IDS[7:])
        lit = "() => { var b = document.querySelectorAll('.dwrap > .row')[0].querySelectorAll('button.primary'); return Array.prototype.map.call(b, function (x) { return x.textContent; }); }"
        C.ok("...no drawing tool is shown as chosen meanwhile, and Draw's hint is Select's", ev(pg, lit) == [] and "Select: drag a shape to move it, or drag a frame round several." in (ev(pg, "() => document.querySelector('.dwrap').textContent") or ""), ev(pg, lit))
        clean = ev(pg, "() => __dt.png()")
        click(pg, 100, 120)
        bx = box(pg)
        C.ok("a click on the box's line selects it: a frame round it, and 1 selected", say(pg) == "1 selected. Drag to move." and bool(bx) and near(bx, [94, 94, 186, 146], 5), [say(pg), bx])
        C.ok("...the frame is not in the picture Save PNG makes, and selecting changes nothing stored", bool(bx) and ev(pg, "() => __dt.png()") == clean and scene(pg) == BASE)
        drag(pg, 100, 120, 150, 180)
        want = [moved(R, 50, 60), O, G]
        s1 = scene(pg)
        C.ok("dragged: it stands 50 right and 60 down, its size, colour and width the same, its place in the order kept; Moved.", near(s1, want, 1.5) and say(pg) == "Moved." and s1[1:] == BASE[1:], [s1[:1], say(pg)])
        C.ok("...nothing was drawn with the pen meanwhile", len(s1) == 3, len(s1))
        press(pg, "Undo")
        C.ok("Draw's own Undo puts it back exactly", s1 != BASE and scene(pg) == BASE, scene(pg)[:1])
        press(pg, "Redo")
        C.ok("...and Redo moves it again", s1 != BASE and scene(pg) == s1)
        pg.keyboard.press("Control+z")
        pg.wait_for_timeout(100)
        C.ok("...and Ctrl+Z puts it back", s1 != BASE and scene(pg) == BASE)

        fresh(pg)
        drag(pg, 300, 120, 340, 120)
        C.ok("press and drag in one go, inside a filled circle: it moves 40 right, still half see-through", near(scene(pg), [R, moved(O, 40, 0), G], 1.5), scene(pg)[1:2])
        fresh(pg)
        drag(pg, 420, 100, 420, 160)
        s = scene(pg)
        C.ok("a symbol (a group) moves as one, its small words the same size", near(s, [R, O, moved(G, 0, 60)], 1.5) and s[2]["shapes"][1]["fs"] == 8, s[2:])

        fresh(pg)
        drag(pg, 60, 60, 350, 170)
        C.ok("a frame dragged round the box and the circle selects the two", say(pg) == "2 selected. Drag to move.", say(pg))
        drag(pg, 300, 120, 300, 220)
        C.ok("...and both move together, the third not", near(scene(pg), [moved(R, 0, 100), moved(O, 0, 100), G], 1.5), scene(pg))
        press(pg, "Undo")
        C.ok("...one Undo puts both back", on(pg) and scene(pg) == BASE)
        fresh(pg)
        drag(pg, 60, 60, 300, 170)
        C.ok("a frame that only half covers the circle leaves it out", say(pg) == "1 selected. Drag to move.", say(pg))
        q = pg.evaluate("() => __dt.at(420, 100)")
        pg.keyboard.down("Shift"); pg.mouse.click(q[0], q[1]); pg.keyboard.up("Shift"); pg.wait_for_timeout(80)
        C.ok("Shift and a click adds one more", say(pg) == "2 selected. Drag to move.", say(pg))
        click(pg, 600, 300)
        C.ok("a click on empty paper selects nothing, and draws nothing", say(pg) == "Nothing selected. Tap a shape, or drag a frame round several." and box(pg) is None and scene(pg) == BASE, say(pg))

        fresh(pg)
        click(pg, 300, 120)
        press(pg, id="dr-sel-copy")
        s = scene(pg)
        C.ok("Copy: a fourth shape on top, 20 right and 20 down, itself selected", len(s) == 4 and s[:3] == BASE and near(s[3], moved(O, 20, 20), 0.01) and say(pg) == "Copied. Drag the copy where you want it.", [s[3:], say(pg)])
        press(pg, id="dr-sel-del")
        C.ok("Delete takes the copy away and says how to get it back", len(s) == 4 and scene(pg) == BASE and say(pg) == "Deleted 1. Undo brings it back.", say(pg))
        press(pg, "Undo")
        C.ok("...Undo brings it back", len(s) == 4 and scene(pg) == s)

        fresh(pg)
        click(pg, 100, 120)
        press(pg, id="dr-sel-turn")
        s = scene(pg)
        C.ok("Turn: the 80 by 40 box is 40 by 80 about the same middle", near(s[0], dict(R, x=120, y=80, rw=40, rh=80), 0.01) and say(pg) == "Turned a quarter turn.", [s[0], say(pg)])
        for _ in range(3):
            press(pg, id="dr-sel-turn")
        C.ok("...four turns bring it back", s != BASE and near(scene(pg), BASE, 0.01), scene(pg)[:1])
        press(pg, id="dr-sel-bigger")
        s = scene(pg)
        C.ok("Bigger: a quarter bigger about its middle, the line as thick as it was", near(s[0], dict(R, x=90, y=95, rw=100, rh=50), 0.02) and s[0]["w"] == 4 and say(pg) == "Bigger.", [s[0], say(pg)])
        press(pg, id="dr-sel-smaller")
        C.ok("Smaller: back to the size it had, and the same thickness", s != BASE and near(scene(pg), BASE, 0.02) and say(pg) == "Smaller.", scene(pg)[:1])
        for _ in range(16):
            press(pg, id="dr-sel-smaller")
        r = scene(pg)[0]
        C.ok("Smaller stops while there is still something to see", say(pg) == "That is as small as it goes." and max(r["rw"], r["rh"]) >= 5, [say(pg), r])
        for _ in range(30):
            press(pg, id="dr-sel-bigger")
        r = scene(pg)[0]
        C.ok("...and Bigger stops", say(pg) == "That is as big as it goes." and max(r["rw"], r["rh"]) <= 2 * max(ev(pg, "() => __dt.size()")), [say(pg), r])
        fresh(pg)
        click(pg, 420, 100)
        press(pg, id="dr-sel-bigger")
        g = scene(pg)[2]
        C.ok("a symbol made bigger keeps its words in step (8 px words are 10)", g["shapes"][1]["fs"] == 10, g)

        fresh(pg)
        click(pg, 100, 120)
        press(pg, id="dr-sel-front")
        C.ok("To front: the first shape is drawn last", scene(pg) == [O, G, R] and say(pg) == "In front.", say(pg))
        press(pg, id="dr-sel-front")
        C.ok("...again: Already in front., and no empty step for Undo", say(pg) == "Already in front.", say(pg))
        press(pg, "Undo")
        C.ok("...one Undo puts the order back", say(pg) is not None and scene(pg) == BASE)
        click(pg, 420, 100)
        press(pg, id="dr-sel-back")
        C.ok("To back: the last shape is drawn first", scene(pg) == [G, R, O] and say(pg) == "At the back.", say(pg))

        fresh(pg)
        click(pg, 100, 120)
        pg.keyboard.press("ArrowRight"); pg.keyboard.press("ArrowDown"); pg.keyboard.press("Shift+ArrowLeft"); pg.wait_for_timeout(80)
        C.ok("arrow keys nudge it 1 px, with Shift 10", near(scene(pg)[0], moved(R, -9, 1), 0.01), scene(pg)[:1])
        pg.keyboard.press("Delete"); pg.wait_for_timeout(80)
        C.ok("the Delete key deletes it", scene(pg) == BASE[1:], len(scene(pg)))
        pg.keyboard.press("Escape"); pg.wait_for_timeout(50)
        C.ok("Escape with nothing selected ends Select", say(pg) is None and not on(pg) and scene(pg) == BASE[1:])

        fresh(pg)
        press(pg, id="dr-sel-all")
        C.ok("Select all: 3 selected", say(pg) == "3 selected. Drag to move.", say(pg))
        drag(pg, 478, 100, -100, 100)
        s = scene(pg)
        ex = ev(pg, "(s) => { var m = -1e9; s.forEach(function (o) { m = Math.max(m, Lantern.drawShapes.bbox(o)[2]); }); return m; }", s)
        C.ok("dragged far off the paper, 10 px of it stay in sight to take hold of", s != BASE and ex is not None and 9.5 <= ex <= 12, ex)

        fresh(pg)
        click(pg, 300, 120)
        click(pg, 300, 120, button="right")
        C.ok("a right-click still deletes a shape, and the selection lets go of it", on(pg) and scene(pg) == [R, G] and box(pg) is None, [scene(pg), box(pg)])
        click(pg, 100, 120)
        press(pg, "Undo")
        C.ok("Undo of it with another shape selected: that one stays selected", on(pg) and scene(pg) == BASE and box(pg) is not None)

        fresh(pg)
        click(pg, 300, 120)
        was = on(pg)
        press(pg, "Line")
        C.ok("another tool chosen ends Select, frame and all", was and not on(pg) and box(pg) is None)
        drag(pg, 280, 120, 330, 150)
        C.ok("...and that tool draws again", was and len(scene(pg)) == 4 and scene(pg)[:3] == BASE)
        fresh(pg)
        was = on(pg)
        press(pg, title=TITLE)
        C.ok("Select pressed again ends it", was and not on(pg))
        fresh(pg)
        press(pg, id="dr-sel-done")
        drag(pg, 500, 200, 520, 220)
        C.ok("Done ends it: the Pen is chosen, and draws", was and not on(pg) and len(scene(pg)) == 4 and ev(pg, lit) == ["Pen"], ev(pg, lit))
        put_scene(pg, BASE)
        mode(pg, "Mechanical")
        press(pg, title=TITLE)
        was = on(pg)
        ev(pg, "() => { Array.prototype.filter.call(document.querySelectorAll('.dwrap button'), function (b) { return /^Turn .* 0/.test(b.textContent); })[0].click(); return true; }")
        off1 = not on(pg)
        press(pg, title=TITLE)
        was2 = on(pg)
        mode(pg, "Freehand")
        drag(pg, 500, 200, 520, 220)
        C.ok("the strip's Turn, and another mode, end it too, and the pen draws after", was and off1 and was2 and not on(pg) and len(scene(pg)) == 4 and ev(pg, "() => document.querySelector('.dwrap select').selectedOptions[0].textContent") == "Freehand", [was, off1, was2, on(pg), len(scene(pg))])

        # a curve being drawn is finished, not lost, when Select is pressed
        put_scene(pg, BASE)
        press(pg, "Curve")
        for q in ([500, 200], [540, 240], [600, 210]):
            click(pg, *q)
        press(pg, title=TITLE)
        C.ok("a curve still being placed is finished when Select is pressed", on(pg) and len(scene(pg)) == 4 and scene(pg)[3]["t"] == "curve", len(scene(pg)))

        # schematic modes: moves and turns keep a symbol's ends on the grid
        put_scene(pg, [])
        mode(pg, "Electrical")
        press(pg, "Resistor")
        click(pg, 200, 200)
        press(pg, title=TITLE)
        drag(pg, 200, 200, 233, 249)
        res = scene(pg)
        ends = lambda o: [o["shapes"][0]["pts"][0], o["shapes"][2]["pts"][1]]
        C.ok("on the 20 px grid a move goes by whole squares: the resistor's ends stay on it", len(res) == 1 and near(ends(res[0]), [[200, 240], [280, 240]], 0.01), res and ends(res[0]))
        press(pg, id="dr-sel-turn")
        res = scene(pg)
        C.ok("...and a turn too", len(res) == 1 and near(ends(res[0]), [[240, 200], [240, 280]], 0.01), res and ends(res[0]))
        was = on(pg)
        press(pg, "Capacitor")
        click(pg, 400, 200)
        C.ok("a symbol picked from the strip ends Select and is placed", was and not on(pg) and len(scene(pg)) == 2)

        # DRAW's additions, by a mode of the check's own
        ev(pg, """() => { var D = Lantern.drawSymbols; Lantern.drawModes.push({ id: 'chk', name: 'Check', grid: 20, symbols: [
          { label: 'Up', upright: true, make: function (x, y, c) { return D.rect(c, 3, x - 40, y - 20, 80, 40); } },
          { label: 'Any', make: function (x, y, c) { return D.rect(c, 3, x - 40, y - 20, 80, 40); } }] }); return true; }""")
        put_scene(pg, [])
        mode(pg, "Check")
        ev(pg, "() => { Array.prototype.filter.call(document.querySelectorAll('.dwrap button'), function (b) { return /^Turn /.test(b.textContent); })[0].click(); return true; }")
        press(pg, "Up"); click(pg, 200, 200)
        hint_up = ev(pg, "() => document.querySelector('.dwrap').textContent.indexOf('(turned 90') >= 0")
        press(pg, "Any"); click(pg, 400, 200)
        s = scene(pg)
        C.ok("a symbol marked upright is not turned by Turn, and the hint does not say so", len(s) == 2 and s[0]["rw"] == 80 and hint_up is False, [s, hint_up])
        C.ok("hold: any other symbol is turned as before", len(s) == 2 and s[1]["rw"] == 40, s)
        C.ok("no page error", not errs, errs)
        hold_rows(C, p, S, cut, "DRAW_SELECT", pg)
        b.close()

        if nomoves and cut:
            b, pg, errs, _ = start(p, S.url("nomoves.html"))
            C.ok("DRAW_MOVES cut out: no Select button, and Draw works", TITLE not in str(ev(pg, "() => Array.prototype.map.call(document.querySelectorAll('.dwrap button'), function (b) { return b.title; })")) and not works_as_before(pg) and not errs, errs)
            b.close()
        else:
            C.ok("DRAW_MOVES cut out: no Select button, and Draw works", False, "not in the file")

        b, pg, errs, _ = start(p, S.url("index.html"), phone=True)
        small = [{"t": "rect", "c": "#1b2430", "w": 4, "f": True, "o": 1, "x": 60, "y": 60, "rw": 60, "rh": 40}]
        put_scene(pg, small)
        press(pg, title=TITLE, tap=True)
        C.ok("phone: Select by a tap; its bar fits, each button at least 36 px high", on(pg) and not ev(pg, "() => __dt.hscroll()") and
             ev(pg, "() => Array.prototype.every.call(document.querySelectorAll('#dr-sel button'), function (b) { var r = b.getBoundingClientRect(); return r.height >= 36 && r.right <= innerWidth; })"))
        top = "() => document.querySelector('canvas.pad').getBoundingClientRect().top + scrollY"
        t0 = ev(pg, top)
        finger(pg, 90, 80, 90, 80)
        t1 = ev(pg, top)
        C.ok("phone: the canvas does not jump under the finger when the words above it change", on(pg) and say(pg) == "1 selected. Drag to move." and t0 == t1, [t0, t1, say(pg)])
        finger(pg, 90, 80, 150, 180)
        s = scene(pg)
        C.ok("phone: a finger drags the shape", len(s) == 1 and near(s[0], moved(small[0], 60, 100), 3), s)
        C.ok("phone: no page error", not errs, errs)
        b.close()
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
