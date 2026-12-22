# draw_keep_1265.py -- order d3 of 2026-12-21 (DRAW_KEEP), written before it was built: Draw keeps drawings by name,
# lists them with a small picture, opens, renames and deletes them. On 1.24.64 Draw has one drawing and the one before
# it. "hold" rows are right today and must stay so.
# Usage: python3 tests/browser/draw_keep_1265.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draw_harness_1265 import *  # noqa: F401,F403

C = Checks("DRAW KEEP")
pages, cut = pages_for(source(sys.argv), "DRAW_KEEP")
S = Served(pages)
TITLE = "Keep this drawing by name, and open the ones you kept"
KEPT = "() => { var m = Lantern.store.get('draw.kept', {}), o = {}; Object.keys(m).forEach(function (k) { o[m[k].title] = m[k].shapes; }); return o; }"
TWO = [{"t": "path", "c": "#b91c1c", "w": 7, "o": 1, "pts": [[20, 20], [60.5, 80], [120, 40]]}]


def say(pg):
    return ev(pg, "() => __dt.text('dr-keep-say')")


def is_open(pg):
    return bool(ev(pg, "() => __dt.there('dr-keep')"))


def rows(pg):
    return ev(pg, "() => Array.prototype.map.call(document.querySelectorAll('#dr-keep .dr-keep-title'), function (t) { return t.textContent; })")


def keep(pg, name):
    if not is_open(pg):
        press(pg, title=TITLE)
    if not is_open(pg):
        return False
    pg.fill("#dr-keep-name", name)
    pg.click("#dr-keep-add")
    pg.wait_for_timeout(80)
    return True


def row(pg, title, words):
    """a real click on this button of the kept drawing with this name"""
    if not ev(pg, """(a) => { var r = Array.prototype.filter.call(document.querySelectorAll('#dr-keep .dr-keep-row'), function (x) { return x.querySelector('.dr-keep-title').textContent === a[0]; })[0];
        var b = r && Array.prototype.filter.call(r.querySelectorAll('button'), function (x) { return x.textContent === a[1]; })[0]; if (!b) return false; b.setAttribute('data-dt', '1'); return true; }""", [title, words]):
        return False
    pg.locator("[data-dt]").first.click()
    ev(pg, "() => { var e = document.querySelector('[data-dt]'); if (e) e.removeAttribute('data-dt'); return true; }")
    pg.wait_for_timeout(200)
    return True


try:
    with sync_playwright() as p:
        b, pg, errs, dialogs = start(p, S.url("index.html"))
        put_scene(pg, [])
        C.ok("My drawings is among Draw's buttons, with its title", press(pg, title=TITLE), ev(pg, "() => __dt.buttons()"))
        C.ok("pressed: a dialog with a name box, the button Keep this drawing, and No drawings kept yet.", is_open(pg) and "No drawings kept yet." in (ev(pg, "() => __dt.text('dr-keep')") or ""))
        C.ok("...it says where they are kept", say(pg) == "Kept on this device, and in Backup. Opening one puts the drawing on the canvas aside: Restore previous drawing brings it back.", say(pg))
        keep(pg, "Empty")
        C.ok("with nothing drawn there is nothing to keep, and it says so", say(pg) == "Nothing is drawn yet." and ev(pg, KEPT) == {}, say(pg))
        pg.keyboard.press("Escape"); pg.wait_for_timeout(80)
        put_scene(pg, BASE)
        keep(pg, "   ")
        C.ok("no name: it asks for one and keeps nothing", say(pg) == "Type a name for it first." and ev(pg, KEPT) == {}, say(pg))
        keep(pg, "  Pump   house ")
        C.ok("kept under its name, spaces tidied, every shape as it was; the canvas untouched", ev(pg, KEPT) == {"Pump house": BASE} and rows(pg) == ["Pump house"] and say(pg) == "Kept \u201cPump house\u201d." and scene(pg) == BASE, [ev(pg, KEPT), say(pg)])
        ink = "() => { var c = document.querySelector('#dr-keep .dr-keep-row canvas'); if (!c) return 0; var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, n = 0; for (var i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 700) n++; return n; }"
        C.ok("its row shows a small picture of it, not a blank one", (ev(pg, ink) or 0) > 20, ev(pg, ink))
        was = is_open(pg)
        pg.keyboard.press("Escape"); pg.wait_for_timeout(80)
        C.ok("Escape closes it", was and not is_open(pg))

        put_scene(pg, TWO)
        keep(pg, "Roof")
        C.ok("a second one: the newest first", rows(pg) == ["Roof", "Pump house"], rows(pg))
        C.ok("Open on the first: the dialog closes and the drawing is on the canvas as it was kept", row(pg, "Pump house", "Open") and not is_open(pg) and scene(pg) == BASE, scene(pg))
        C.ok("...the one that was there is put aside: Restore previous drawing brings it back", press(pg, "Restore previous drawing") and ev(pg, "() => Lantern.store.get('draw.kept', null) !== null") and scene(pg) == TWO, scene(pg))
        press(pg, title=TITLE)
        row(pg, "Pump house", "Open")
        press(pg, "Clear")   # (the confirm is dismissed)
        press(pg, "Line")
        drag(pg, 50, 200, 250, 240)
        now = scene(pg)
        C.ok("drawing on after opening does not change the one kept", len(now) == 4 and (ev(pg, KEPT) or {}).get("Pump house") == BASE)
        press(pg, title=TITLE)
        C.ok("opened again the name box holds the name last opened", is_open(pg) and ev(pg, "() => document.getElementById('dr-keep-name').value") == "Pump house")
        dialogs["seen"] = []
        keep(pg, "pump HOUSE")
        C.ok("the same name (small or capital letters): it asks before replacing; refused, nothing changes", dialogs["seen"] == ["Replace the kept drawing \u201cPump house\u201d with the one on the canvas?"] and say(pg) == "Not kept." and ev(pg, KEPT) == {"Pump house": BASE, "Roof": TWO}, [dialogs["seen"], say(pg)])
        dialogs["answers"] = [True]
        keep(pg, "Pump house")
        C.ok("...accepted, the one kept is the new one, and there is still one of that name", ev(pg, KEPT) == {"Pump house": now, "Roof": TWO} and rows(pg) == ["Pump house", "Roof"], rows(pg))

        dialogs["answers"], dialogs["seen"] = ["Well house"], []
        row(pg, "Pump house", "Rename")
        C.ok("Rename asks for the new name and changes only that", dialogs["seen"] == ["New name"] and ev(pg, KEPT) == {"Well house": now, "Roof": TWO} and say(pg) == "Renamed \u201cWell house\u201d.", say(pg))
        dialogs["answers"] = ["roof"]
        row(pg, "Well house", "Rename")
        C.ok("...a name another has is refused", say(pg) == "Another kept drawing has that name." and ev(pg, KEPT) == {"Well house": now, "Roof": TWO}, say(pg))
        dialogs["answers"] = [" "]
        row(pg, "Well house", "Rename")
        C.ok("...and an empty one", say(pg) == "A drawing needs a name.", say(pg))
        dialogs["answers"], dialogs["seen"] = [False], []
        row(pg, "Roof", "Delete")
        C.ok("Delete asks; refused, nothing goes", len(dialogs["seen"]) == 1 and "the kept drawing \u201cRoof\u201d" in dialogs["seen"][0] and ev(pg, KEPT) == {"Well house": now, "Roof": TWO}, dialogs["seen"])
        dialogs["answers"] = [True]
        row(pg, "Roof", "Delete")
        C.ok("...accepted, it goes, and only it; the canvas untouched", ev(pg, KEPT) == {"Well house": now} and say(pg) == "Deleted \u201cRoof\u201d." and scene(pg) == now, say(pg))

        keep(pg, "<img src=x onerror=alert(1)> & \u2019")
        C.ok("a name is words, never markup", (rows(pg) or [None])[0] == "<img src=x onerror=alert(1)> & \u2019" and ev(pg, "() => document.querySelectorAll('#dr-keep img').length") == 0, rows(pg))
        before = ev(pg, "() => localStorage.getItem('lantern.draw.kept')")
        ev(pg, """() => { var set = Storage.prototype.setItem; window.__set = set; Storage.prototype.setItem = function (k, v) {
          if (k === 'lantern.draw.kept' && v.length > localStorage.getItem(k).length) throw new Error('full'); return set.call(this, k, v); }; return true; }""")
        keep(pg, "No room")
        C.ok("no room in the browser: said, nothing changed, and the ones kept are safe", say(pg) == "There is no room to keep it. Nothing was changed." and before is not None and ev(pg, "() => localStorage.getItem('lantern.draw.kept')") == before and "No room" not in rows(pg), say(pg))
        ev(pg, "() => { Storage.prototype.setItem = window.__set; return true; }")

        big = [{"t": "path", "c": "#1b2430", "w": 3, "o": 1, "pts": [[(i * 7) % 900 + 0.1, (i * 3) % 400 + 0.1] for i in range(30000)]}]
        ev(pg, "(s) => { Lantern.drawDocs.open(s, 'big'); var o = document.getElementById('dr-keep'); if (o) o.parentNode.removeChild(o); return true; }", big)
        pg.wait_for_timeout(300)
        keep(pg, "Too big")
        C.ok("a drawing too big for the browser is refused, in words", say(pg) == "This drawing is too big to keep here. Save PNG keeps its picture.", say(pg))
        was = is_open(pg)
        if was:
            pg.click("#dr-keep-done"); pg.wait_for_timeout(80)
        C.ok("Done closes it", was and not is_open(pg))
        kept = ev(pg, KEPT)
        pg.reload()
        pg.wait_for_function("window.Lantern && document.querySelector('canvas.pad')")
        pg.evaluate(HELPERS)
        C.ok("the page loaded again: they are still there, and Backup's keys hold them", bool(kept) and ev(pg, KEPT) == kept and "draw.kept" in ev(pg, "() => Lantern.store.keys()"))
        C.ok("no page error", not errs, errs)
        hold_rows(C, p, S, cut, "DRAW_KEEP", pg)
        b.close()

        b, pg, errs, _ = start(p, S.url("index.html"), phone=True)
        put_scene(pg, [{"t": "circle", "c": "#2563eb", "w": 4, "f": False, "o": 1, "cx": 100, "cy": 90, "r": 40}])
        press(pg, title=TITLE, tap=True)
        done = is_open(pg) and keep(pg, "A long name for a drawing of the water pipes behind the school kitchen")
        C.ok("phone: opened by a tap, one kept, and all of it fits across", bool(done) and len(rows(pg)) == 1 and not ev(pg, "() => __dt.hscroll()") and
             ev(pg, "() => Array.prototype.every.call(document.querySelectorAll('#dr-keep button, #dr-keep input'), function (b) { var r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.height >= 36; })"))
        C.ok("phone: no page error", not errs, errs)
        b.close()
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
