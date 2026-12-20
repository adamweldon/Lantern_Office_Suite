# slides_present_screen.py -- order p3 of 2026-12-19 (SLIDES_PRESENT_SCREEN): black and white screen and a pointer dot
# in Present, in Chromium, with real keys, mouse and touch. B (or .) and W (or ,) blank the screen with black or white
# over everything; the same key, a click or a tap brings the slide back without moving it; a key of Present moves the
# slide and takes the blank off; the Black, White and Pointer buttons in the shared bar, in their order; the pointer
# (L) draws a red dot under the mouse or finger while held, hides it on release, and a tap or swipe while it is on
# never moves the show; Escape still ends it; a new show starts plain; z-order as in
# agent/orders/2026-12-19-slides/PRESENT_SPEC.md; a phone with real touches; the page with the module cut out; no
# guide section.
# Usage: python3 tests/browser/slides_present_screen.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slides_tools_harness import (Checks, ev, Served, source, start, open_deck, mark_click, present, shown, key, end_show,
                                  click_at, dropped_page_works, guide_same_without, pages_for, sync_playwright)

C = Checks("SLIDES PRESENT SCREEN")
TB = "Black screen (B): tap the screen or press B to come back"
TW = "White screen (W): tap the screen or press W to come back"
TP = "Pointer (L): hold the mouse button or a finger on the slide to show a red dot; while it is on, a tap does not change the slide"
DECK = [{"h": "One", "body": "<ul><li>a</li></ul>"}, {"h": "Two", "body": "<ul><li>b</li></ul>"},
        {"h": "Three", "body": "<ul><li>c</li></ul>"}, {"h": "Four", "body": "<ul><li>d</li></ul>"}]
text = source(sys.argv)
pages, cut = pages_for(text, "SLIDES_PRESENT_SCREEN")
S = Served(pages)


def blank(pg):
    return ev(pg, "() => { var e = document.getElementById('sp-blank'); return e ? e.getAttribute('data-sp-blank') + ' ' + getComputedStyle(e).backgroundColor : null; }")


def title(pg):
    return (shown(pg) or {}).get("title")


def dot(pg):
    return ev(pg, "() => { var d = document.getElementById('sp-pointer-dot'); if (!d || getComputedStyle(d).display === 'none') return null; var r = d.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, bg: getComputedStyle(d).backgroundColor }; }")


def near(d, x, y):
    return bool(d) and abs(d["x"] - x) <= 3 and abs(d["y"] - y) <= 3


try:
    with sync_playwright() as p:
        b, pg, errs, _ = start(p, S.url("index.html"))
        open_deck(pg, DECK, "Screen deck")
        present(pg)
        C.ok("the bar has Black, White, Pointer (#sp-black-btn, #sp-white-btn, #sp-pointer-btn), orders 20, 30, 40, with their titles", ev(pg, "() => { var ids = ['sp-black-btn', 'sp-white-btn', 'sp-pointer-btn'], t = ['Black', 'White', 'Pointer'], o = ['20', '30', '40']; for (var i = 0; i < 3; i++) { var b = document.getElementById(ids[i]); if (!b || b.parentNode.id !== 'sp-bar' || b.textContent !== t[i] || b.getAttribute('data-sp-order') !== o[i] || b.getAttribute('aria-pressed') !== 'false') return false; } return true; }") and [ev(pg, "() => __st.attr('#sp-black-btn', 'title')"), ev(pg, "() => __st.attr('#sp-white-btn', 'title')"), ev(pg, "() => __st.attr('#sp-pointer-btn', 'title')")] == [TB, TW, TP], [ev(pg, "() => __st.bar()")])
        bar = ev(pg, "() => __st.bar()") or []
        C.ok("...in the bar's order (by data-sp-order, whatever else is there)", [x for x in bar if x in ("sp-black-btn", "sp-white-btn", "sp-pointer-btn")] == ["sp-black-btn", "sp-white-btn", "sp-pointer-btn"] and ev(pg, "() => { var o = Array.prototype.map.call(document.querySelectorAll('#sp-bar > button'), function (b) { return Number(b.getAttribute('data-sp-order')); }); for (var i = 1; i < o.length; i++) if (o[i] < o[i - 1]) return false; return true; }"), bar)
        key(pg, "b")
        C.ok("B: black (#sp-blank, data-sp-blank black, rgb(0, 0, 0)), Black pressed", blank(pg) == "black rgb(0, 0, 0)" and ev(pg, "() => __st.attr('#sp-black-btn', 'aria-pressed')") == "true", blank(pg))
        C.ok("...z-index 7, over the whole screen", ev(pg, "() => __st.z('#sp-blank')") == "7" and ev(pg, "() => { var r = __st.centre('#sp-blank'); return r.left <= 0 && r.top <= 0 && r.right >= innerWidth && r.bottom >= innerHeight; }"))
        cover = ev(pg, "() => { var out = []; ['.present .pslide .st', '.present .pnav', '.present .pclose', '.present .ptime', '#sp-bar', '#sp-notes', '#sp-progress'].forEach(function (c) { var r = __st.centre(c); if (r && r.w > 0) { var x = Math.min(Math.max(r.x, 1), innerWidth - 1), y = Math.min(Math.max(r.y, 1), innerHeight - 1); out.push(c + ' ' + __st.at(x, y)); } }); return out; }") or []
        C.ok("...over the title, the number, the \u2715, the timer, the bar and whatever else of the show is there", len(cover) >= 4 and all(x.endswith(" #sp-blank") for x in cover), cover)
        key(pg, "b")
        C.ok("B again: the slide back, not moved", blank(pg) is None and title(pg) == "One", [blank(pg), title(pg)])
        key(pg, "w")
        C.ok("W: white (rgb(255, 255, 255))", blank(pg) == "white rgb(255, 255, 255)", blank(pg))
        key(pg, "b")
        C.ok("B while white: black", blank(pg) == "black rgb(0, 0, 0)", blank(pg))
        key(pg, "w")
        C.ok("W while black: white", blank(pg) == "white rgb(255, 255, 255)", blank(pg))
        key(pg, "w")
        C.ok("W again: the slide", blank(pg) is None and title(pg) == "One")
        key(pg, ".")
        k1 = blank(pg)
        key(pg, ".")
        key(pg, ",")
        k2 = blank(pg)
        key(pg, ",")
        C.ok(". is B and , is W (as remote clickers send)", k1 == "black rgb(0, 0, 0)" and k2 == "white rgb(255, 255, 255)" and blank(pg) is None, [k1, k2, blank(pg)])
        key(pg, "B")
        click_at(pg, 683, 450)
        C.ok("a click on the black screen: the slide back, not moved", blank(pg) is None and title(pg) == "One", [blank(pg), title(pg)])
        key(pg, "b")
        key(pg, "ArrowRight")
        C.ok("black, then \u2192: slide 2, the blank gone", title(pg) == "Two" and blank(pg) is None, [title(pg), blank(pg)])
        key(pg, "w")
        key(pg, "ArrowLeft")
        C.ok("white, then \u2190: slide 1, the blank gone", title(pg) == "One" and blank(pg) is None)
        mark_click(pg, "document.getElementById('sp-black-btn')")
        C.ok("the Black button: black, the show not moved", blank(pg) == "black rgb(0, 0, 0)" and title(pg) == "One")
        click_at(pg, 683, 450)
        mark_click(pg, "document.getElementById('sp-white-btn')")
        C.ok("the White button: white", blank(pg) == "white rgb(255, 255, 255)" and title(pg) == "One")
        click_at(pg, 683, 450)
        key(pg, "Control+b")
        C.ok("Ctrl+B is not B", blank(pg) is None)

        key(pg, "l")
        C.ok("L: the pointer layer #sp-pointer, z-index 1, Pointer pressed; no dot until held", ev(pg, "() => !!document.getElementById('sp-pointer')") and ev(pg, "() => __st.z('#sp-pointer')") == "1" and ev(pg, "() => __st.attr('#sp-pointer-btn', 'aria-pressed')") == "true" and dot(pg) is None, [ev(pg, "() => __st.z('#sp-pointer')"), dot(pg)])
        pg.mouse.move(500, 400)
        pg.mouse.down()
        pg.mouse.move(560, 430, steps=4)
        pg.mouse.move(600, 450, steps=4)
        pg.wait_for_timeout(80)
        d = dot(pg)
        C.ok("held and moved: a red dot (20 px) where the mouse is", near(d, 600, 450) and d["w"] == 20 and d["bg"] == "rgb(239, 68, 68)", d)
        pg.mouse.up()
        pg.wait_for_timeout(150)
        C.ok("released: the dot hides, and the show has not moved (the click did not step)", dot(pg) is None and title(pg) == "One", [dot(pg), title(pg)])
        pg.mouse.move(700, 300)
        pg.wait_for_timeout(80)
        C.ok("moving the mouse without holding draws no dot", dot(pg) is None)
        click_at(pg, 683, 450)
        C.ok("a click with the pointer on does not move the show", title(pg) == "One")
        key(pg, "ArrowRight")
        C.ok("\u2192 still moves it, and the pointer stays on", title(pg) == "Two" and ev(pg, "() => !!document.getElementById('sp-pointer')"))
        c = ev(pg, "() => __st.centre('.present .pclose')")
        C.ok("the \u2715 can still be reached over the pointer (it is the element at its centre)", c and ev(pg, "(c) => __st.at(c.x, c.y)", c) == ".pclose", c and ev(pg, "(c) => __st.at(c.x, c.y)", c))
        key(pg, "b")
        click_at(pg, 683, 450)
        C.ok("black over the pointer, a click: the slide back, the pointer still on", blank(pg) is None and title(pg) == "Two" and ev(pg, "() => !!document.getElementById('sp-pointer')"))
        mark_click(pg, "document.getElementById('sp-pointer-btn')")
        C.ok("the Pointer button: off", not ev(pg, "() => !!document.getElementById('sp-pointer')") and ev(pg, "() => __st.attr('#sp-pointer-btn', 'aria-pressed')") == "false")
        click_at(pg, 683, 450)
        C.ok("...and a click moves the show again (slide 3)", title(pg) == "Three", title(pg))
        key(pg, "l")
        key(pg, "b")
        C.ok("Escape ends the show with black and the pointer on", end_show(pg))
        present(pg)
        C.ok("a new show: no blank, no pointer, the buttons not pressed", blank(pg) is None and not ev(pg, "() => !!document.getElementById('sp-pointer')") and ev(pg, "() => __st.attr('#sp-black-btn', 'aria-pressed') === 'false' && __st.attr('#sp-pointer-btn', 'aria-pressed') === 'false'"))
        end_show(pg)
        if cut:
            same, ginfo = guide_same_without(p, pg, S)
        else:
            same, ginfo = False, "SLIDES_PRESENT_SCREEN is not in the file"
        C.ok("SLIDES_PRESENT_SCREEN adds no guide section (the Slides guide is the same with it cut out)", same, ginfo)
        C.ok("no page error", not errs, errs)
        b.close()

        b, pg, errs, _ = start(p, S.url("index.html"), phone=True)
        open_deck(pg, DECK, "Phone deck")
        present(pg, tap=True)
        mark_click(pg, "document.getElementById('sp-black-btn')", tap=True)
        C.ok("phone (Pixel 5): the Black button by a tap: black, the show not moved", blank(pg) == "black rgb(0, 0, 0)" and title(pg) == "One", [blank(pg), title(pg)])
        pg.touchscreen.tap(300, 400)
        pg.wait_for_timeout(200)
        C.ok("phone: a tap on the black screen (right side): the slide back, not moved", blank(pg) is None and title(pg) == "One", [blank(pg), title(pg)])
        mark_click(pg, "document.getElementById('sp-pointer-btn')", tap=True)
        cdp = pg.context.new_cdp_session(pg)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 120, "y": 400}]})
        pg.wait_for_timeout(50)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 180, "y": 420}]})
        pg.wait_for_timeout(50)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 260, "y": 430}]})
        pg.wait_for_timeout(80)
        d = dot(pg)
        C.ok("phone: a finger held and moved draws the dot under it", near(d, 260, 430), d)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        pg.wait_for_timeout(200)
        C.ok("phone: lifted, the dot hides, and that 140 px swipe did not move the show", dot(pg) is None and title(pg) == "One", [dot(pg), title(pg)])
        pg.touchscreen.tap(330, 400)
        pg.wait_for_timeout(200)
        C.ok("phone: a tap with the pointer on does not move the show", title(pg) == "One", title(pg))
        C.ok("phone: the bar fits, no sideways scroll, every bar button at least 40 px high", ev(pg, "() => { var b = __st.centre('#sp-bar'); return !!b && b.right <= innerWidth && b.left >= 0 && !__st.hscroll() && Array.prototype.every.call(document.querySelectorAll('#sp-bar button'), function (x) { return x.getBoundingClientRect().height >= 40; }); }"))
        C.ok("phone: no page error", not errs, errs)
        b.close()
        if cut:
            good, info = dropped_page_works(p, S)
            C.ok("SLIDES_PRESENT_SCREEN cut out: the page loads with no error and Present works", good, info)
        else:
            C.ok("SLIDES_PRESENT_SCREEN cut out: the page loads with no error and Present works", False, "SLIDES_PRESENT_SCREEN is not in the file")
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
