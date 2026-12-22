# restore_undo_1265.py -- orders r1 and r2 of 2026-12-21 in Chromium, with the browser's own space for a page (about
# 5 million characters), real clicks, a real file chosen, and the page really loaded again after each step: what is on
# the device then is what a person has. r1: a change refused for want of room is saved once something is deleted
# elsewhere; a document deleted from a list comes back with Undo and is there after a reload. r2: a restore that
# does not fit leaves everything as it was; export, erase and restore bring everything back; the review on a phone.
# Written before the orders were built; on 1.24.64 its failures are the faults. "hold" rows are right there too.
# Usage: python3 tests/browser/restore_undo_1265.py [candidate inner source] [r1|r2] (default: src, both parts)
import sys, os, json, tempfile, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Checks, source, Served as _Served, ev, sync_playwright


class Served(_Served):
    def url(self, name):
        return "http://127.0.0.1:%d/%s" % (self.srv.server_port, name)


C = Checks("RESTORE AND UNDO")
part = sys.argv[2] if len(sys.argv) > 2 else "all"
S = Served({"index.html": source(sys.argv)})
tmp = tempfile.mkdtemp(prefix="restore_undo_")
RAW = "() => { var o = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('lantern.') === 0) o[k] = localStorage.getItem(k); } return o; }"


def fresh(p, phone=False, seed=None):
    b = p.chromium.launch()
    ctx = b.new_context(accept_downloads=True, **(dict(p.devices["Pixel 5"]) if phone else {"viewport": {"width": 1366, "height": 900}}))
    pg = ctx.new_page()
    pg.errs, pg.said = [], []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    pg.on("dialog", lambda d: (pg.said.append(d.message), d.accept()))
    ready(pg, "")
    if seed:
        ev(pg, "(s) => { Object.keys(s).forEach(function (k) { localStorage.setItem('lantern.' + k, JSON.stringify(s[k])); }); return true; }", seed)
    return b, pg


def ready(pg, app):
    """the page loaded anew (a reload, not a change of #), at this tile"""
    pg.goto("about:blank")
    pg.goto(S.url("index.html") + ("#" + app if app else ""))
    pg.wait_for_function("window.Lantern && document.querySelector('main') && document.querySelector('main').children.length > 0", timeout=60000)
    pg.wait_for_timeout(200)


def press(pg, text, inside="body"):
    loc = pg.locator(inside).get_by_role("button", name=text, exact=True).first
    if not loc.count():
        return False
    loc.click()
    pg.wait_for_timeout(250)
    return True


def item_delete(pg, title):
    pg.locator("main > .list .item", has_text=title).first.get_by_role("button", name="Delete", exact=True).click()
    pg.wait_for_timeout(250)


def choose(pg, data):
    f = os.path.join(tmp, "backup.json")
    if not isinstance(data, str):
        data = json.dumps(dict({"__lantern__": "1.24.64"}, **data))
    with open(f, "w", encoding="utf-8") as h:
        h.write(data)
    pg.locator("input[type=file]").first.set_input_files(f)
    pg.wait_for_timeout(600)


def deck(n):
    return {"s1": {"id": "s1", "title": "Big deck", "slides": [{"h": "One", "body": "x" * n}], "updated": 5}}


def letter(n, words="my letter"):
    return {"w1": {"id": "w1", "title": "Letter", "html": "<p>" + words + "</p>" + "<p>" + "y" * n + "</p>", "words": 2, "updated": 6}}


try:
    with sync_playwright() as p:
        if part in ("all", "r1"):
            # the space nearly full with a deck; a sentence typed in Writer is refused; the deck is deleted in Slides
            b, pg = fresh(p, seed={"slides.docs": deck(4200000), "writer.docs": letter(1000)})
            ev(pg, "() => { var n = 200000; while (n > 20) { try { localStorage.setItem('filler' + n + Math.random(), new Array(n).join('z')); } catch (e) { n = Math.floor(n / 2); } } return true; }")
            ready(pg, "writer")
            pg.locator("main > .list .item .grow").first.click()
            pg.wait_for_timeout(300)
            pg.locator(".page[contenteditable] p").first.click()
            pg.keyboard.type("A sentence typed when there was no room, long enough to be refused by the browser today. " * 3)
            pg.wait_for_timeout(900)
            C.ok("hold: no room: Writer says NOT saved and the bar explains", "NOT saved" in (ev(pg, "() => document.body.textContent") or "") and ev(pg, "() => !!document.querySelector('[role=alert]')"))
            ev(pg, "() => { location.hash = 'slides'; return true; }")
            pg.wait_for_timeout(400)
            item_delete(pg, "Big deck")
            C.ok("the deck deleted in Slides, the bar that said Not saved is gone", not ev(pg, "() => Array.prototype.some.call(document.querySelectorAll('[role=alert]'), function (x) { return x.textContent.indexOf('Not saved') === 0; })"))
            ready(pg, "writer")
            C.ok("Lantern closed and opened: the sentence typed in Writer is there (IT IS LOST ON 1.24.64)", "typed when there was no room" in (ev(pg, "() => localStorage.getItem('lantern.writer.docs')") or ""))
            C.ok("hold: no page error", not pg.errs, pg.errs)
            b.close()

            for phone in (False, True):
                name = "phone" if phone else "computer"
                b, pg = fresh(p, phone, seed={"writer.docs": {"a": {"id": "a", "title": "Rent letter", "html": "<p>Dear Sir</p>", "words": 2, "updated": 1000}, "b": {"id": "b", "title": "Other", "html": "<p>o</p>", "words": 1, "updated": 2000}}})
                was = ev(pg, "() => JSON.stringify(JSON.parse(localStorage.getItem('lantern.writer.docs')).a)")
                ready(pg, "writer")
                item_delete(pg, "Rent letter")
                box = ev(pg, "() => { var b = document.getElementById('del-undo-btn'); if (!b) return null; var r = b.getBoundingClientRect(); return { h: r.height, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, hit: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === b, focus: document.activeElement === b, wide: document.documentElement.scrollWidth > innerWidth + 1 }; }")
                C.ok(name + ": deleted, Undo delete is on the screen, 40 px high or more, uncovered, focused, nothing off the side", bool(box and box["h"] >= 40 and box["inside"] and box["hit"] and box["focus"] and not box["wide"]), box)
                if box:
                    pg.keyboard.press("Enter") if not phone else pg.locator("#del-undo-btn").tap()
                    pg.wait_for_timeout(300)
                ready(pg, "writer")
                C.ok(name + ": undone (" + ("a tap" if phone else "Enter") + ") and Lantern closed and opened: the letter is there as it was (GONE ON 1.24.64)", ev(pg, "() => JSON.stringify(JSON.parse(localStorage.getItem('lantern.writer.docs')).a)") == was)
                b.close()

        if part in ("all", "r2"):
            # a restore that does not fit
            b, pg = fresh(p, seed={"ledger.entries": [{"id": "e", "d": "2026-12-01", "note": "mine", "amt": 1}], "slides.docs": deck(2000000), "writer.docs": letter(10)})
            was = ev(pg, RAW)
            ready(pg, "backup")
            choose(pg, {"ledger.entries": [], "slides.docs": deck(3000000), "writer.docs": letter(3000000, "from the file")})
            ev(pg, "() => { Array.prototype.forEach.call(document.querySelectorAll('#bk-review .bk-group input'), function (c) { c.checked = true; }); return true; }")
            if pg.locator("#bk-apply").count():
                pg.locator("#bk-apply").click()
            pg.wait_for_timeout(800)
            C.ok("a restore bigger than the browser's space: it never says restored (IT DOES ON 1.24.64)", not any("restored" in m.lower() and "not restored" not in m.lower() for m in pg.said), pg.said)
            ready(pg, "")
            now = ev(pg, RAW)
            C.ok("...and Lantern closed and opened, every group is as it was (THE LEDGER IS EMPTY ON 1.24.64)", now == was, [k for k in was if now.get(k) != was[k]])
            C.ok("hold: no page error", not pg.errs, pg.errs)
            b.close()

            # out to a file, erased, back from the file
            b, pg = fresh(p, seed={"writer.docs": letter(300000, "caf\u00e9 \u4e2d\u6587"), "ledger.entries": [{"d": "x", "amt": 2.5}], "calc.deg": False, "timer.mins": 7})
            ready(pg, "backup")
            was = ev(pg, RAW)
            with pg.expect_download() as dl:
                press(pg, "Export backup file")
            f = os.path.join(tmp, "out.json")
            dl.value.save_as(f)
            press(pg, "Erase all my data")
            pg.wait_for_timeout(1500)
            C.ok("hold: erased", not any(k in ev(pg, RAW) for k in was), list(ev(pg, RAW)))
            ready(pg, "backup")
            with open(f, encoding="utf-8") as h:
                body = h.read()
            choose(pg, body)
            if pg.locator("#bk-apply").count():
                pg.locator("#bk-apply").click()
            pg.wait_for_timeout(1500)
            ready(pg, "")
            now = ev(pg, RAW)
            C.ok("hold: exported, erased and restored: every group is back byte for byte", all(now.get(k) == v for k, v in was.items()), [k for k in was if now.get(k) != was[k]])
            b.close()

            # the review on a phone
            b, pg = fresh(p, True, seed={"writer.docs": letter(10), "a.setting.with.a.very.long.name.that.does.not.break.by.itself.anywhere": 1})
            ready(pg, "backup")
            choose(pg, {"writer.docs": {}, "a.setting.with.a.very.long.name.that.does.not.break.by.itself.anywhere": 2, "forge.overlays": {}, "timer.mins": 3})
            r = ev(pg, "() => { var a = document.getElementById('bk-apply'); if (!a) return null; var ls = document.querySelectorAll('#bk-review .bk-group'); return { rows: ls.length, wide: document.documentElement.scrollWidth > innerWidth + 1, h: a.getBoundingClientRect().height, small: Array.prototype.filter.call(ls, function (l) { return l.getBoundingClientRect().height < 40; }).length }; }")
            C.ok("phone: four rows, each 40 px high or more to tap, nothing off the side", bool(r and r["rows"] == 4 and not r["wide"] and r["h"] >= 40 and r["small"] == 0), r)
            C.ok("hold: no page error", not pg.errs, pg.errs)
            b.close()
finally:
    S.close()
    shutil.rmtree(tmp, ignore_errors=True)
C.end()
