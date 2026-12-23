# turtle_keep_1266.py -- order k2 of 2026-12-22 (TURTLE_KEEP), written before it was built: Turtle Code keeps programs by
# name (My programs), and saves the drawing as a picture (Save picture). On 1.24.65 it has one program and no picture.
# Order k1 builds the row the two buttons stand in; without k1 the harness lays one (code_harness_1266.py, ROWS).
# Usage: python3 tests/browser/turtle_keep_1266.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from code_harness_1266 import *  # noqa: F401,F403

C = Checks("TURTLE KEEP")
pages, cut = pages_for(source(sys.argv), "TURTLE_KEEP")
S = Served(pages)
BOXCSS = BOX["code"]
KEPT = "() => { var m = Lantern.store.get('code.kept', {}), o = {}; Object.keys(m).forEach(function (k) { o[m[k].title] = m[k].text; }); return o; }"
ONE, TWO = "REPEAT 4 [ FD 80 RT 90 ]", "; a line\nFD 100"


def box(pg):
    return ev(pg, "(c) => document.querySelector(c).value", BOXCSS)


def write(pg, t):
    pg.fill(BOXCSS, t)
    press(pg, css="button[aria-label='Run program']")


def say(pg):
    return text(pg, "#tc-keep-say")


def is_open(pg):
    return there(pg, "#tc-keep")


def rows(pg):
    return ev(pg, "() => Array.prototype.map.call(document.querySelectorAll('#tc-keep .tc-keep-title'), function (t) { return t.textContent; })")


def keep(pg, name):
    if not is_open(pg):
        press(pg, "My programs")
    if not is_open(pg):
        return False
    pg.fill("#tc-keep-name", name)
    pg.click("#tc-keep-add")
    pg.wait_for_timeout(80)
    return True


def row(pg, title, words):
    """a real click on this button of the kept program with this name"""
    if not is_open(pg):
        press(pg, "My programs")
    ok = ev(pg, """(a) => { var r = Array.prototype.filter.call(document.querySelectorAll('#tc-keep .tc-keep-row'), function (x) { return x.querySelector('.tc-keep-title').textContent === a[0]; })[0];
        var b = r && Array.prototype.filter.call(r.querySelectorAll('button'), function (x) { return x.textContent === a[1]; })[0]; if (!b) return false; b.setAttribute('data-kt', '1'); return true; }""", [title, words])
    if not ok:
        return False
    pg.locator("[data-kt]").first.click()
    ev(pg, "() => { var e = document.querySelector('[data-kt]'); if (e) e.removeAttribute('data-kt'); return true; }")
    pg.wait_for_timeout(120)
    return True


try:
    with sync_playwright() as p:
        b, pg, errs, dialogs = start(p, S.url("index.html"), "code")
        write(pg, "  \n ")
        C.ok("My programs opens a dialog that says where they are kept, and that there are none", press(pg, "My programs") and is_open(pg) and say(pg) == "Kept on this device, and in Backup." and "No programs kept yet." in (text(pg, "#tc-keep") or ""), say(pg))
        keep(pg, "Empty")
        C.ok("nothing written: nothing to keep", say(pg) == "There is no program to keep yet." and ev(pg, KEPT) == {}, say(pg))
        was = is_open(pg)
        pg.keyboard.press("Escape"); pg.wait_for_timeout(80)
        C.ok("Escape closes it", was and not is_open(pg))
        write(pg, ONE)
        keep(pg, "  ")
        C.ok("no name: asked for", say(pg) == "Type a name for it first." and ev(pg, KEPT) == {}, say(pg))
        keep(pg, "  My   square ")
        C.ok("kept under its name, spaces tidied, the text as it was", ev(pg, KEPT) == {"My square": ONE} and rows(pg) == ["My square"] and say(pg) == "Kept \u201cMy square\u201d." and box(pg) == ONE, [ev(pg, KEPT), say(pg)])
        press(pg, css="#tc-keep-done")
        write(pg, TWO)
        keep(pg, "Line")
        C.ok("a second one: the newest first", rows(pg) == ["Line", "My square"], rows(pg))
        dialogs["seen"] = []
        row(pg, "My square", "Open")
        C.ok("Open: the dialog closes and the program is in the box, with no question (the other is kept)", box(pg) == ONE and not is_open(pg) and dialogs["seen"] == [], [box(pg), dialogs["seen"]])
        write(pg, "FD 7")
        row(pg, "Line", "Open")
        C.ok("a program not kept is not lost unasked: refused, it stays", dialogs["seen"] == ["The program in the box is not kept. Open \u201cLine\u201d in its place?"] and box(pg) == "FD 7" and say(pg) == "Not opened.", [dialogs["seen"], box(pg), say(pg)])
        dialogs["answers"] = [True]
        row(pg, "Line", "Open")
        C.ok("...accepted, it opens", box(pg) == TWO, box(pg))
        write(pg, "FD 9")
        dialogs["seen"] = []
        press(pg, "My programs")
        C.ok("the name box holds the name last opened", ev(pg, "() => (document.getElementById('tc-keep-name') || {}).value") == "Line")
        keep(pg, "line")
        C.ok("the same name (small or capital letters): it asks first; refused, nothing changes", dialogs["seen"] == ["Replace the kept program \u201cLine\u201d with the one in the box?"] and say(pg) == "Not kept." and ev(pg, KEPT) == {"My square": ONE, "Line": TWO}, [dialogs["seen"], say(pg)])
        dialogs["answers"] = [True]
        keep(pg, "Line")
        C.ok("...accepted, replaced, still one of that name", ev(pg, KEPT) == {"My square": ONE, "Line": "FD 9"}, ev(pg, KEPT))
        dialogs["answers"], dialogs["seen"] = ["Long line"], []
        row(pg, "Line", "Rename")
        C.ok("Rename asks and changes only the name", dialogs["seen"] == ["New name"] and ev(pg, KEPT) == {"My square": ONE, "Long line": "FD 9"} and say(pg) == "Renamed \u201cLong line\u201d.", say(pg))
        dialogs["answers"] = ["MY square"]
        row(pg, "Long line", "Rename")
        C.ok("...a name another has is refused", say(pg) == "Another kept program has that name.", say(pg))
        dialogs["answers"] = [" "]
        row(pg, "Long line", "Rename")
        C.ok("...and an empty one", say(pg) == "A program needs a name.", say(pg))
        dialogs["answers"], dialogs["seen"] = [False, True], []
        row(pg, "My square", "Delete")
        kept = ev(pg, KEPT)
        row(pg, "My square", "Delete")
        C.ok("Delete asks; refused nothing goes; accepted only that one goes", len(dialogs["seen"]) == 2 and "the kept program \u201cMy square\u201d" in dialogs["seen"][0] and len(kept) == 2 and ev(pg, KEPT) == {"Long line": "FD 9"} and say(pg) == "Deleted \u201cMy square\u201d." and box(pg) == "FD 9", [dialogs["seen"], say(pg)])
        keep(pg, "<img src=x onerror=alert(1)>")
        C.ok("a name is words, never markup", "<img src=x onerror=alert(1)>" in (rows(pg) or []) and ev(pg, "() => document.querySelectorAll('#tc-keep img').length") == 0, rows(pg))
        before = ev(pg, "() => localStorage.getItem('lantern.code.kept')")
        ev(pg, """() => { var set = Storage.prototype.setItem; window.__set = set; Storage.prototype.setItem = function (k, v) {
          if (k === 'lantern.code.kept' && v.length > localStorage.getItem(k).length) throw new Error('full'); return set.call(this, k, v); }; return true; }""")
        keep(pg, "No room")
        C.ok("no room: said, nothing changed", say(pg) == "There is no room to keep it. Nothing was changed." and before is not None and ev(pg, "() => localStorage.getItem('lantern.code.kept')") == before, say(pg))
        ev(pg, "() => { Storage.prototype.setItem = window.__set; return true; }")
        if is_open(pg):
            pg.evaluate("() => { location.hash = ''; }"); pg.wait_for_timeout(120)
            C.ok("the browser's Back leaves no dialog behind", not is_open(pg))
            go(pg, "code")
        else:
            C.ok("the browser's Back leaves no dialog behind", False)
        write(pg, "FD 100")
        got = None
        try:
            with pg.expect_download(timeout=4000) as d:
                press(pg, "Save picture")
            got = d.value
        except Exception:
            pass
        C.ok("Save picture: turtle.png", got is not None and got.suggested_filename == "turtle.png")
        if got:
            import base64
            data = base64.b64encode(open(got.path(), "rb").read()).decode()
            px = pg.evaluate("""(d) => new Promise(function (ok) { var i = new Image(); i.onload = function () { var c = document.createElement('canvas'); c.width = i.width; c.height = i.height; var x = c.getContext('2d'); x.drawImage(i, 0, 0);
              ok([i.width, i.height, Array.prototype.slice.call(x.getImageData(3, 3, 1, 1).data), Array.prototype.slice.call(x.getImageData(240, 130, 1, 1).data)]); }; i.src = 'data:image/png;base64,' + d; })""", data)
            C.ok("...the whole drawing, on white and not see-through", px == [480, 360, [255, 255, 255, 255], [29, 78, 216, 255]], px)
        else:
            C.ok("...the whole drawing, on white and not see-through", False)
        C.ok("Backup calls them by name, not by their key", ev(pg, "() => Lantern.backupRestore.label('code.kept')") == "Turtle Code programs kept by name", ev(pg, "() => Lantern.backupRestore.label('code.kept')"))
        pg.evaluate("() => { Lantern.store.set('code.kept', { a: { id: 'a' }, b: { id: 'b', title: 5, text: {} }, c: { id: 'c', title: 'Good', text: 'FD 5', updated: 1 } }); }")
        press(pg, "My programs")
        C.ok("a damaged entry (from a backup) is left out of the list, and the good one is there", is_open(pg) and rows(pg) == ["Good"], rows(pg))
        press(pg, css="#tc-keep-done")
        g = guide(pg, "code")
        C.ok("no page error", not errs, errs)
        b.close()
        if cut:
            b, pg, errs, _ = start(p, S.url("no_TURTLE_KEEP.html"), "code")
            write(pg, "FD 50")
            C.ok("cut out: Turtle Code runs, no button of it, the guide the same", not errs and ev(pg, "() => !Array.prototype.some.call(document.querySelectorAll('button'), function (b) { return b.textContent === 'My programs'; })") and guide(pg, "code") == g, errs)
            b.close()
        else:
            C.ok("the page with TURTLE_KEEP cut out", False, "not in the file")
        b, pg, errs, _ = start(p, S.url("index.html"), "code", phone=True)
        done = keep(pg, "A long name for the drawing of a windmill with eight")
        C.ok("phone: one kept, all of it fits across and can be touched", bool(done) and len(rows(pg)) == 1 and fits(pg) and not errs and
             ev(pg, "() => Array.prototype.every.call(document.querySelectorAll('#tc-keep button, #tc-keep input'), function (b) { var r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.height >= 36; })"), errs)
        b.close()
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
