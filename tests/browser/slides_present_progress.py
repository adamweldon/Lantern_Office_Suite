# slides_present_progress.py -- order p4 of 2026-12-19 (SLIDES_PRESENT_PROGRESS): a thin progress bar at the bottom
# edge of Present, turned on and off by the key G and the Progress button of the shared bar, in Chromium, with real
# keys, clicks and taps. Off on a device that never chose it; its width and its "Slide N of M" follow the show; in
# the deck's theme accent (the title's colour); the choice remembered on the device (Lantern.store key
# slides.progress), through a new show and a reload, and never written on the deck; the button never moves the show;
# Present's keys and Escape work with it on; places and z-order as in agent/orders/2026-12-19-slides/PRESENT_SPEC.md;
# a phone; the page with the module cut out; no guide section.
# Usage: python3 tests/browser/slides_present_progress.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slides_tools_harness import (Checks, ev, Served, source, start, open_deck, mark_click, present, shown, key, end_show,
                                  dropped_page_works, guide_same_without, pages_for, HELPERS, sync_playwright)

C = Checks("SLIDES PRESENT PROGRESS")
TG = "Progress bar (G): how far through the deck; remembered on this device"
DECK = [{"h": "One", "body": "<ul><li>a</li></ul>"}, {"h": "Two", "body": "<ul><li>b</li></ul>"},
        {"h": "Three", "body": "<ul><li>c</li></ul>"}, {"h": "Four", "body": "<ul><li>d</li></ul>"}]
OCEAN = {"name": "Ocean", "bg": "#082f49", "fg": "#e0f2fe", "accent": "#38bdf8"}
text = source(sys.argv)
pages, cut = pages_for(text, "SLIDES_PRESENT_PROGRESS")
S = Served(pages)
BAR = "() => { var e = document.getElementById('sp-progress'), f = document.getElementById('sp-progress-fill'); if (!e || !f) return null; var r = e.getBoundingClientRect(), q = f.getBoundingClientRect(); return { role: e.getAttribute('role'), now: e.getAttribute('aria-valuenow'), min: e.getAttribute('aria-valuemin'), max: e.getAttribute('aria-valuemax'), label: e.getAttribute('aria-label'), frac: Math.round(1000 * q.width / innerWidth) / 1000, bottom: Math.round(r.bottom - innerHeight), h: r.height, left: r.left, w: Math.round(r.width - innerWidth), z: getComputedStyle(e).zIndex, pe: getComputedStyle(e).pointerEvents, fill: getComputedStyle(f).backgroundColor }; }"


def bar(pg):
    return ev(pg, BAR)


def remembered(pg):
    return ev(pg, "() => Lantern.store.get('slides.progress', 'unset')")


def title(pg):
    return (shown(pg) or {}).get("title")


try:
    with sync_playwright() as p:
        b, pg, errs, _ = start(p, S.url("index.html"))
        deck = open_deck(pg, DECK, "Progress deck")
        before = ev(pg, "(id) => JSON.stringify(__st.stored(id))", deck)
        present(pg)
        C.ok("the bar has the Progress button #sp-progress-btn (order 50) with its title, not pressed", ev(pg, "() => { var b = document.getElementById('sp-progress-btn'); return !!(b && b.parentNode.id === 'sp-bar' && b.textContent === 'Progress' && b.getAttribute('data-sp-order') === '50' && b.getAttribute('aria-pressed') === 'false'); }") and ev(pg, "() => __st.attr('#sp-progress-btn', 'title')") == TG, ev(pg, "() => __st.attr('#sp-progress-btn', 'title')"))
        C.ok("a device that never chose: no bar", bar(pg) is None, bar(pg))
        key(pg, "g")
        r = bar(pg) or {}
        C.ok("G: #sp-progress, role progressbar, 1 of 4, Slide 1 of 4", r.get("role") == "progressbar" and r.get("now") == "1" and r.get("min") == "1" and r.get("max") == "4" and r.get("label") == "Slide 1 of 4", r)
        C.ok("...a quarter of the width filled", abs((r.get("frac") or 0) - 0.25) <= 0.005, r)
        C.ok("...at the bottom edge, the whole width, 3 to 6 px high, z-index 3, takes no taps", r.get("bottom") == 0 and r.get("left") == 0 and r.get("w") == 0 and 3 <= (r.get("h") or 0) <= 6 and r.get("z") == "3" and r.get("pe") == "none", r)
        C.ok("...below the number and the timer (it covers neither)", ev(pg, "() => { var p = __st.centre('#sp-progress'), n = __st.centre('.present .pnav'), t = __st.centre('.present .ptime'); return !!p && (!n || n.bottom <= p.top + 0.5) && (!t || t.bottom <= p.top + 0.5); }"))
        C.ok("...the fill in the title's colour (no theme: the app's accent)", r.get("fill") and r.get("fill") == ev(pg, "() => __st.css('.present .pslide .st', 'color')"), [r.get("fill"), ev(pg, "() => __st.css('.present .pslide .st', 'color')")])
        C.ok("...remembered on the device: Lantern.store slides.progress is true", remembered(pg) is True, remembered(pg))
        key(pg, "ArrowRight")
        r = bar(pg) or {}
        C.ok("\u2192: half, Slide 2 of 4", r.get("now") == "2" and r.get("label") == "Slide 2 of 4" and abs((r.get("frac") or 0) - 0.5) <= 0.005, r)
        key(pg, "ArrowRight")
        key(pg, "ArrowRight")
        r = bar(pg) or {}
        C.ok("the last slide: all of it, Slide 4 of 4", r.get("now") == "4" and abs((r.get("frac") or 0) - 1) <= 0.005, r)
        key(pg, "ArrowLeft")
        C.ok("\u2190: three quarters", abs(((bar(pg) or {}).get("frac") or 0) - 0.75) <= 0.005)
        C.ok("Escape ends the show with it on", end_show(pg))
        present(pg)
        C.ok("a new show: on from the start, as remembered, Progress pressed", ((bar(pg) or {}).get("now")) == "1" and ev(pg, "() => __st.attr('#sp-progress-btn', 'aria-pressed')") == "true", bar(pg))
        end_show(pg)
        C.ok("the deck is not written by the choice (stored the same, date and all)", ev(pg, "(id) => JSON.stringify(__st.stored(id))", deck) == before)
        pg.reload()
        pg.wait_for_function("window.Lantern && Lantern.slideDocs && document.body.getAttribute('data-app') === 'slides'", timeout=60000)
        pg.evaluate(HELPERS)
        ev(pg, "(id) => { Lantern.slideDocs.open(id); return true; }", deck)
        pg.wait_for_timeout(250)
        present(pg)
        C.ok("after a reload: still on", (bar(pg) or {}).get("now") == "1", bar(pg))
        mark_click(pg, "document.getElementById('sp-progress-btn')")
        C.ok("the Progress button: off, the show not moved, remembered false", bar(pg) is None and title(pg) == "One" and remembered(pg) is False, [bar(pg), title(pg), remembered(pg)])
        key(pg, " ")
        C.ok("...Space after it goes on (the button gave the focus back), still off", title(pg) == "Two" and bar(pg) is None, [title(pg), bar(pg)])
        key(pg, "Control+g")
        C.ok("Ctrl+G is not G", bar(pg) is None)
        end_show(pg)
        present(pg)
        C.ok("a new show after off: off", bar(pg) is None)
        end_show(pg)
        open_deck(pg, DECK, "Ocean deck", OCEAN)
        present(pg)
        key(pg, "g")
        C.ok("a deck in the Ocean theme: the fill in its accent, rgb(56, 189, 248)", (bar(pg) or {}).get("fill") == "rgb(56, 189, 248)", bar(pg))
        end_show(pg)
        if cut:
            same, ginfo = guide_same_without(p, pg, S)
        else:
            same, ginfo = False, "SLIDES_PRESENT_PROGRESS is not in the file"
        C.ok("SLIDES_PRESENT_PROGRESS adds no guide section (the Slides guide is the same with it cut out)", same, ginfo)
        C.ok("no page error", not errs, errs)
        b.close()

        b, pg, errs, _ = start(p, S.url("index.html"), phone=True)
        open_deck(pg, DECK, "Phone deck")
        present(pg, tap=True)
        mark_click(pg, "document.getElementById('sp-progress-btn')", tap=True)
        r = bar(pg) or {}
        C.ok("phone (Pixel 5): the Progress button by a tap: the bar, the whole width, the show not moved", r.get("now") == "1" and r.get("w") == 0 and title(pg) == "One", [r, title(pg)])
        C.ok("phone: no sideways scroll; the button at least 40 px high", ev(pg, "() => !__st.hscroll() && __st.centre('#sp-progress-btn').h >= 40"))
        C.ok("phone: no page error", not errs, errs)
        b.close()
        if cut:
            good, info = dropped_page_works(p, S)
            C.ok("SLIDES_PRESENT_PROGRESS cut out: the page loads with no error and Present works", good, info)
        else:
            C.ok("SLIDES_PRESENT_PROGRESS cut out: the page loads with no error and Present works", False, "SLIDES_PRESENT_PROGRESS is not in the file")
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
