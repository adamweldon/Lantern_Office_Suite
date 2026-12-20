# slides_present_notes.py -- order p2 of 2026-12-19 (SLIDES_PRESENT_NOTES): the speaker's notes as a strip in Present,
# turned on and off by the key S and by the Notes button of the shared bar, in Chromium, with real keys, clicks and
# taps. Off at the start of every show; the strip follows the slide; notes are shown as text, never as HTML; a slide
# with none says so; a click or tap on the strip or the bar never moves the show; a tap on the slide still does;
# Present's own keys (arrows, Space, Escape) work with the strip on; z-order and places as in
# agent/orders/2026-12-19-slides/PRESENT_SPEC.md; a phone; the page with the module cut out; no guide section.
# Usage: python3 tests/browser/slides_present_notes.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slides_tools_harness import (Checks, ev, Served, source, start, open_deck, mark_click, present, shown, key, end_show,
                                  click_at, dropped_page_works, guide_same_without, pages_for, has_module, sync_playwright)

C = Checks("SLIDES PRESENT NOTES")
TN = "Speaker notes (S): shown on this screen, so on a shared or mirrored screen the audience sees them too"
DECK = [
    {"h": "One", "body": "<ul><li>a</li></ul>", "notes": "Say hello\nthen the plan"},
    {"h": "Two", "body": "<ul><li>b</li></ul>"},
    {"h": "Three", "body": "<ul><li>c</li></ul>", "notes": "Thank them <b>all</b>"},
    {"h": "Four", "body": "<ul><li>d</li></ul>", "notes": "   "},
]
text = source(sys.argv)
pages, cut = pages_for(text, "SLIDES_PRESENT_NOTES")
S = Served(pages)
STRIP = "() => { var e = document.getElementById('sp-notes'); if (!e) return null; var h = e.querySelector('.sp-notes-head'), t = document.getElementById('sp-notes-text'); return { head: h ? h.textContent : null, text: t ? t.textContent : null, tags: t ? t.getElementsByTagName('*').length : -1 }; }"


def strip(pg):
    return ev(pg, STRIP)


def pressed(pg):
    return ev(pg, "() => __st.attr('#sp-notes-btn', 'aria-pressed')")


try:
    with sync_playwright() as p:
        b, pg, errs, _ = start(p, S.url("index.html"))
        open_deck(pg, DECK, "Notes deck")
        on = present(pg)
        C.ok("Present starts on slide 1", on and (shown(pg) or {}).get("title") == "One", shown(pg))
        C.ok("the bar #sp-bar has the Notes button #sp-notes-btn, its title, aria-pressed false", ev(pg, "() => { var b = document.getElementById('sp-notes-btn'); return !!(b && b.parentNode && b.parentNode.id === 'sp-bar' && b.textContent === 'Notes' && b.getAttribute('data-sp-order') === '10'); }") and ev(pg, "() => __st.attr('#sp-notes-btn', 'title')") == TN and pressed(pg) == "false", ev(pg, "() => __st.attr('#sp-notes-btn', 'title')"))
        C.ok("off at the start: no #sp-notes", strip(pg) is None, strip(pg))
        key(pg, "s")
        st = strip(pg) or {}
        C.ok("S: the strip, Notes \u2014 slide 1, the notes as stored (the line break kept)", st.get("head") == "Notes \u2014 slide 1" and st.get("text") == "Say hello\nthen the plan" and pressed(pg) == "true", st)
        C.ok("...white-space pre-wrap, so the line break shows", ev(pg, "() => __st.css('#sp-notes-text', 'whiteSpace')") == "pre-wrap")
        C.ok("...z-index 4; #sp-bar z-index 6", ev(pg, "() => __st.z('#sp-notes')") == "4" and ev(pg, "() => __st.z('#sp-bar')") == "6", [ev(pg, "() => __st.z('#sp-notes')"), ev(pg, "() => __st.z('#sp-bar')")])
        r = ev(pg, "() => [__st.centre('#sp-notes'), __st.centre('.present .pnav'), __st.centre('.present .pclose'), __st.centre('#sp-bar'), innerHeight]") or [None] * 5
        C.ok("...above the number and the timer line (bottom 34 px), clear of the \u2715 and the bar", bool(r[0]) and r[0]["bottom"] <= r[4] - 30 and r[1] and r[0]["bottom"] <= r[1]["top"] + 1 and r[2] and r[3] and r[3]["right"] <= r[2]["left"] and r[0]["top"] >= r[3]["bottom"], r)
        C.ok("...on top where it stands (the element at its centre is the strip)", r[0] and ev(pg, "(c) => { var e = document.elementFromPoint(c.x, c.y); return !!(e && e.closest('#sp-notes')); }", r[0]))
        key(pg, "ArrowRight")
        st = strip(pg) or {}
        C.ok("\u2192: slide 2, the strip still on, No notes for this slide.", (shown(pg) or {}).get("title") == "Two" and st.get("head") == "Notes \u2014 slide 2" and st.get("text") == "No notes for this slide.", [shown(pg), st])
        key(pg, " ")
        st = strip(pg) or {}
        C.ok("Space: slide 3, its notes as text, not HTML (the <b> shows as typed)", (shown(pg) or {}).get("title") == "Three" and st.get("text") == "Thank them <b>all</b>" and st.get("tags") == 0, st)
        key(pg, "ArrowRight")
        C.ok("notes of only spaces count as none", (strip(pg) or {}).get("text") == "No notes for this slide.", strip(pg))
        key(pg, "ArrowLeft")
        C.ok("\u2190: back to slide 3, its notes", (shown(pg) or {}).get("title") == "Three" and (strip(pg) or {}).get("head") == "Notes \u2014 slide 3")
        c = ev(pg, "() => __st.centre('#sp-notes')")
        if c:
            click_at(pg, c["x"], c["y"])
        C.ok("a click on the strip does not move the show", (shown(pg) or {}).get("title") == "Three", shown(pg))
        t = ev(pg, "() => __st.centre('.present .pslide .st')")
        if t:
            click_at(pg, t["x"], t["y"])
        C.ok("a click on the slide still goes on (slide 4), the strip with it", (shown(pg) or {}).get("title") == "Four" and (strip(pg) or {}).get("head") == "Notes \u2014 slide 4", [shown(pg), strip(pg)])
        key(pg, "ArrowLeft")
        key(pg, "S")
        C.ok("Shift+S (S) turns it off", strip(pg) is None and pressed(pg) == "false", strip(pg))
        mark_click(pg, "document.getElementById('sp-notes-btn')")
        C.ok("the Notes button turns it on, and the show does not move", (strip(pg) or {}).get("head") == "Notes \u2014 slide 3" and (shown(pg) or {}).get("title") == "Three" and pressed(pg) == "true", [strip(pg), shown(pg)])
        C.ok("...and the button gives the focus back (Space then means next, not the button)", ev(pg, "() => document.activeElement !== document.getElementById('sp-notes-btn')"))
        key(pg, " ")
        C.ok("...Space after it: slide 4, the strip still on", (shown(pg) or {}).get("title") == "Four" and strip(pg) is not None, [shown(pg), strip(pg)])
        mark_click(pg, "document.getElementById('sp-notes-btn')")
        C.ok("pressed again: off, still slide 4", strip(pg) is None and (shown(pg) or {}).get("title") == "Four")
        key(pg, "Control+s")
        C.ok("Ctrl+S is not S (no strip)", strip(pg) is None)
        key(pg, "s")
        if has_module(text, "SLIDES_PRESENT_SCREEN"):
            key(pg, "b")
            c = ev(pg, "() => __st.centre('#sp-notes')")
            C.ok("with SLIDES_PRESENT_SCREEN: black covers the strip (the element at its centre is #sp-blank)", c and ev(pg, "(c) => __st.at(c.x, c.y)", c) == "#sp-blank", c and ev(pg, "(c) => __st.at(c.x, c.y)", c))
            key(pg, "b")
            C.ok("...B again: the strip is back", ev(pg, "() => __st.visible('#sp-notes')"))
        else:
            print("SKIP  (SLIDES_PRESENT_SCREEN is not in this page: black over the strip is checked where it is)")
        C.ok("Escape ends the show with the strip on", end_show(pg))
        on = present(pg)
        C.ok("a new show: the strip is off again", on and strip(pg) is None and pressed(pg) == "false", strip(pg))
        key(pg, "ArrowRight")
        key(pg, "ArrowRight")
        key(pg, "ArrowRight")
        key(pg, "ArrowRight")
        C.ok("\u2192 past the last slide still ends the show", not ev(pg, "() => !!document.querySelector('.present')"))
        if cut:
            same, ginfo = guide_same_without(p, pg, S)
        else:
            same, ginfo = False, "SLIDES_PRESENT_NOTES is not in the file"
        C.ok("SLIDES_PRESENT_NOTES adds no guide section (the Slides guide is the same with it cut out)", same, ginfo)
        C.ok("no page error", not errs, errs)
        b.close()

        b, pg, errs, _ = start(p, S.url("index.html"), phone=True)
        open_deck(pg, DECK, "Phone deck")
        on = present(pg, tap=True)
        tapped = on and mark_click(pg, "document.getElementById('sp-notes-btn')", tap=True)
        C.ok("phone (Pixel 5): Present by a tap; the Notes button by a tap shows the strip, the show not moved", bool(tapped) and (strip(pg) or {}).get("head") == "Notes \u2014 slide 1" and (shown(pg) or {}).get("title") == "One", [strip(pg), shown(pg)])
        C.ok("phone: the strip and the bar fit the screen, no sideways scroll; the button at least 40 px high", ev(pg, "() => { var a = __st.centre('#sp-notes'), b = __st.centre('#sp-bar'), n = __st.centre('#sp-notes-btn'); return !!(a && b && n && a.left >= 0 && a.right <= innerWidth && b.right <= innerWidth && n.h >= 40 && !__st.hscroll()); }"))
        mark_click(pg, "document.getElementById('sp-notes')", tap=True)
        C.ok("phone: a tap on the strip does not move the show", (shown(pg) or {}).get("title") == "One", shown(pg))
        C.ok("phone: no page error", not errs, errs)
        b.close()
        if cut:
            good, info = dropped_page_works(p, S)
            C.ok("SLIDES_PRESENT_NOTES cut out: the page loads with no error and Present works", good, info)
        else:
            C.ok("SLIDES_PRESENT_NOTES cut out: the page loads with no error and Present works", False, "SLIDES_PRESENT_NOTES is not in the file")
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
