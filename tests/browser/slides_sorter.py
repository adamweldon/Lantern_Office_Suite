# slides_sorter.py -- order p1 of 2026-12-19 (SLIDES_SORTER): a slide sorter on the deck toolbar, in Chromium. Every
# slide in a grid in the deck's order; Move earlier, Move later, Duplicate and Delete on each card, by real clicks;
# each change stored at once, the side strip and the editor following; Delete asks Slides' own confirm and does
# nothing when it is refused, and a deck keeps one slide; Undo (the button, Ctrl+Z) takes back the sorter's changes
# one by one while it is open; no room for a copy is said and nothing is added; a tap on a card opens that slide;
# Escape and Done close it; on a phone the grid fits and taps work; the page works with the module cut out, and
# the Slides guide is the same without it. Shared details: agent/orders/2026-12-19-slides/PLAN.md (order p1).
# Usage: python3 tests/browser/slides_sorter.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slides_tools_harness import (Checks, ev, Served, source, start, open_deck, mark_click, press_deck, key,
                                  dropped_page_works, guide_same_without, pages_for, sync_playwright)

C = Checks("SLIDES SORTER")
TS = "Slide sorter: every slide in a grid, to move, duplicate or delete"
PIC = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
DECK = [
    {"h": "One", "body": "<ul><li>First point of the first slide</li></ul>"},
    {"h": "Two", "body": "<ul><li>Second</li></ul>", "img": PIC, "notes": "Say two"},
    {"h": "Three", "body": "<p>" + "Long words " * 20 + "</p>"},
    {"h": "Four", "body": "<ul><li>Last</li></ul>"},
]
text = source(sys.argv)
pages, cut = pages_for(text, "SLIDES_SORTER")
S = Served(pages)
CARDS = "() => Array.prototype.map.call(document.querySelectorAll('#sl-sorter .sl-card'), function (c) { var t = c.querySelector('.sl-card-title'); return t ? t.textContent : null; })"


def card_btn(pg, i, title, tap=False):
    """a real click on the button with this title in card i (from 0)"""
    return mark_click(pg, "(function () { var c = document.querySelectorAll('#sl-sorter .sl-card')[%d]; if (!c) return null; return Array.prototype.filter.call(c.querySelectorAll('button'), function (b) { return b.title === %r; })[0]; })()" % (i, title), tap)


def say(pg):
    return ev(pg, "() => { var s = document.getElementById('sl-sorter-say'); return s ? s.textContent : null; }")


def is_open(pg):
    return bool(ev(pg, "() => !!document.getElementById('sl-sorter')"))


try:
    with sync_playwright() as p:
        b, pg, errs, dialogs = start(p, S.url("index.html"))
        deck = open_deck(pg, DECK, "Sorter deck")
        titles = ev(pg, "() => __st.deckTitles()") or []
        C.ok("the Sorter button is on the deck toolbar with its title", TS in titles and "Sorter" in (ev(pg, "() => Array.prototype.map.call(document.querySelectorAll('.toolbar button'), function (b) { return b.textContent; })") or []), titles)
        th = "Colors used when presenting"
        C.ok("...right after Theme (where Theme is there), before Save .html", TS in titles and (th not in titles or titles.index(TS) == titles.index(th) + 1) and ("Export as a standalone web slideshow" not in titles or titles.index(TS) < titles.index("Export as a standalone web slideshow")), titles)
        opened = press_deck(pg, TS) and is_open(pg)
        C.ok("pressed, it opens #sl-sorter (role dialog)", opened and ev(pg, "() => document.getElementById('sl-sorter').getAttribute('role')") == "dialog")
        C.ok("its heading names the deck", "Sorter deck" in (ev(pg, "() => { var h = document.querySelector('#sl-sorter h2'); return h ? h.textContent : ''; }") or ""))
        C.ok("a card a slide, in the deck's order, titled N. title", ev(pg, CARDS) == ["1. One", "2. Two", "3. Three", "4. Four"], ev(pg, CARDS))
        C.ok("the slide with a picture shows it (img.sl-card-img), and its notes are marked (.sl-card-notes)", ev(pg, "() => { var c = document.querySelectorAll('#sl-sorter .sl-card')[1], o = document.querySelectorAll('#sl-sorter .sl-card')[0]; return !!(c && c.querySelector('img.sl-card-img') && c.querySelector('.sl-card-notes') && !o.querySelector('img.sl-card-img') && !o.querySelector('.sl-card-notes')); }"))
        txt = ev(pg, "() => { var c = document.querySelectorAll('#sl-sorter .sl-card')[2]; var t = c && c.querySelector('.sl-card-text'); return t ? t.textContent : null; }") or ""
        C.ok("a card's words are the body's plain text, at most 90 characters and an ellipsis", txt.startswith("Long words") and len(txt) <= 91 and txt.endswith("\u2026"), txt)
        C.ok("the status line (#sl-sorter-say) says how to use it", say(pg) == "Tap a slide to open it. Undo works while the sorter is open.", say(pg))
        C.ok("Move earlier is off on the first card, Move later on the last", ev(pg, "() => { var cs = document.querySelectorAll('#sl-sorter .sl-card'); function b(c, t) { return Array.prototype.filter.call(c.querySelectorAll('button'), function (x) { return x.title === t; })[0]; } var a = b(cs[0], 'Move earlier'), z = b(cs[cs.length - 1], 'Move later'); return !!(a && z && a.disabled && z.disabled && !b(cs[1], 'Move earlier').disabled); }"))
        C.ok("the Undo button (#sl-sorter-undo) is off with nothing done", ev(pg, "() => { var u = document.getElementById('sl-sorter-undo'); return !!(u && u.disabled); }"))

        card_btn(pg, 0, "Move later")
        C.ok("Move later on card 1: Two, One, Three, Four in the grid", ev(pg, CARDS) == ["1. Two", "2. One", "3. Three", "4. Four"], ev(pg, CARDS))
        C.ok("...stored at once", ev(pg, "(id) => __st.titles(id)", deck) == ["Two", "One", "Three", "Four"], ev(pg, "(id) => __st.titles(id)", deck))
        C.ok("...the side strip follows, and the editor shows the slide moved", (ev(pg, "() => __st.side()") or [""])[1].endswith("One") and ev(pg, "() => __st.editing()") == "One", [ev(pg, "() => __st.side()"), ev(pg, "() => __st.editing()")])
        C.ok("...and says: Slide 1 moved to 2.", say(pg) == "Slide 1 moved to 2.", say(pg))
        card_btn(pg, 3, "Move earlier")
        C.ok("Move earlier on card 4: Two, One, Four, Three; Slide 4 moved to 3.", ev(pg, "(id) => __st.titles(id)", deck) == ["Two", "One", "Four", "Three"] and say(pg) == "Slide 4 moved to 3.", [ev(pg, "(id) => __st.titles(id)", deck), say(pg)])
        card_btn(pg, 0, "Duplicate this slide")
        st = ev(pg, "(id) => __st.stored(id)", deck) or {"slides": []}
        sl = st["slides"]
        C.ok("Duplicate on card 1 (Two): a copy after it with its words, picture and notes; Slide 1 duplicated as 2.", [s["h"] for s in sl] == ["Two", "Two", "One", "Four", "Three"] and sl[1].get("img") == PIC and sl[1].get("notes") == "Say two" and sl[1]["body"] == sl[0]["body"] and say(pg) == "Slide 1 duplicated as 2.", [[s["h"] for s in sl], say(pg)])
        C.ok("...the editor shows the copy (slide 2)", ev(pg, "() => document.querySelector('.sside .sthumb.sel') && document.querySelector('.sside .sthumb.sel').textContent.indexOf('2.') === 0"))
        dialogs["seen"] = []
        card_btn(pg, 4, "Delete this slide")
        C.ok("Delete on card 5 asks Slides' own confirm (Delete slide 5? ...); refused, nothing changes", any("slide 5" in m for m in dialogs["seen"]) and len((ev(pg, "(id) => __st.titles(id)", deck) or [])) == 5 and len(ev(pg, CARDS) or []) == 5, [dialogs["seen"], ev(pg, "(id) => __st.titles(id)", deck)])
        dialogs["accept"] = True
        card_btn(pg, 4, "Delete this slide")
        C.ok("...accepted: the slide is gone and stored so; Slide 5 deleted.", ev(pg, "(id) => __st.titles(id)", deck) == ["Two", "Two", "One", "Four"] and say(pg) == "Slide 5 deleted.", [ev(pg, "(id) => __st.titles(id)", deck), say(pg)])
        C.ok("...the editor shows a slide that is there (the new last)", ev(pg, "() => __st.editing()") == "Four", ev(pg, "() => __st.editing()"))
        mark_click(pg, "document.getElementById('sl-sorter-undo')")
        C.ok("Undo: the deleted slide is back in its place, stored; Undone.", ev(pg, "(id) => __st.titles(id)", deck) == ["Two", "Two", "One", "Four", "Three"] and say(pg) == "Undone.", [ev(pg, "(id) => __st.titles(id)", deck), say(pg)])
        mark_click(pg, "document.getElementById('sl-sorter-say')")
        pg.keyboard.press("Control+z")
        pg.wait_for_timeout(150)
        C.ok("Ctrl+Z while the sorter is open: the copy is taken back", ev(pg, "(id) => __st.titles(id)", deck) == ["Two", "One", "Four", "Three"], ev(pg, "(id) => __st.titles(id)", deck))
        mark_click(pg, "document.getElementById('sl-sorter-undo')")
        mark_click(pg, "document.getElementById('sl-sorter-undo')")
        C.ok("Undo twice more: the deck as it was, and Undo is off again", ev(pg, "(id) => __st.titles(id)", deck) == ["One", "Two", "Three", "Four"] and ev(pg, "() => document.getElementById('sl-sorter-undo').disabled") is True and ev(pg, CARDS) == ["1. One", "2. Two", "3. Three", "4. Four"], ev(pg, "(id) => __st.titles(id)", deck))

        ev(pg, "() => { window.__okWas = Lantern.store.ok; Lantern.store.ok = function () { return false; }; return true; }")
        card_btn(pg, 1, "Duplicate this slide")
        ev(pg, "() => { Lantern.store.ok = window.__okWas; return true; }")
        C.ok("no room in storage for the copy: nothing added, and said", ev(pg, "(id) => __st.titles(id)", deck) == ["One", "Two", "Three", "Four"] and len(ev(pg, CARDS) or []) == 4 and say(pg) == "There is no room to store a copy of this slide. Nothing was added.", [ev(pg, "(id) => __st.titles(id)", deck), say(pg)])

        mark_click(pg, "document.querySelectorAll('#sl-sorter .sl-card .sl-card-title')[2]")
        C.ok("a tap on card 3 closes the sorter and opens slide 3 in the editor", not is_open(pg) and ev(pg, "() => __st.editing()") == "Three", ev(pg, "() => __st.editing()"))
        press_deck(pg, TS)
        C.ok("opened again: Undo is off (it holds only this opening's changes)", is_open(pg) and ev(pg, "() => document.getElementById('sl-sorter-undo').disabled") is True)
        key(pg, "Escape")
        C.ok("Escape closes it, nothing changed", not is_open(pg) and ev(pg, "(id) => __st.titles(id)", deck) == ["One", "Two", "Three", "Four"])
        press_deck(pg, TS)
        ev(pg, "() => { var c = document.querySelector('#sl-sorter .sl-card-open'); if (c) c.focus(); return !!c; }")
        key(pg, "Enter")
        C.ok("keyboard: Enter on a focused card (.sl-card-open, tabindex 0) opens that slide", not is_open(pg) and ev(pg, "() => __st.editing()") == "One", ev(pg, "() => __st.editing()"))
        press_deck(pg, TS)
        mark_click(pg, "document.getElementById('sl-sorter-done')")
        C.ok("Done (#sl-sorter-done) closes it", not is_open(pg))

        one = open_deck(pg, [{"h": "Only", "body": "<p>x</p>"}], "One slide")
        press_deck(pg, TS)
        dialogs["seen"] = []
        card_btn(pg, 0, "Delete this slide")
        C.ok("a deck of one slide: Delete asks nothing and says A deck needs at least one slide.", not dialogs["seen"] and ev(pg, "(id) => __st.titles(id)", one) == ["Only"] and say(pg) == "A deck needs at least one slide.", [dialogs["seen"], say(pg)])
        key(pg, "Escape")
        if cut:
            same, ginfo = guide_same_without(p, pg, S)
        else:
            same, ginfo = False, "SLIDES_SORTER is not in the file"
        C.ok("SLIDES_SORTER adds no guide section (the Slides guide is the same with it cut out)", same, ginfo)
        C.ok("no page error", not errs, errs)
        b.close()

        b, pg, errs, dialogs = start(p, S.url("index.html"), phone=True)
        deck = open_deck(pg, DECK, "Phone deck")
        opened = press_deck(pg, TS, tap=True) and is_open(pg)
        fits = opened and ev(pg, "() => { var g = document.getElementById('sl-sorter'), cs = document.querySelectorAll('#sl-sorter .sl-card'); if (!g || !cs.length) return false; for (var i = 0; i < cs.length; i++) { var r = cs[i].getBoundingClientRect(); if (r.left < -1 || r.right > innerWidth + 1) return false; } return !__st.hscroll(); }")
        C.ok("phone (Pixel 5): the sorter opens by a tap and every card fits, no sideways scroll", fits)
        C.ok("phone: two cards side by side", opened and ev(pg, "() => { var cs = document.querySelectorAll('#sl-sorter .sl-card'); return cs.length > 1 && Math.abs(cs[0].getBoundingClientRect().top - cs[1].getBoundingClientRect().top) < 2; }"))
        C.ok("phone: each card button at least 40 px high", opened and ev(pg, "() => Array.prototype.every.call(document.querySelectorAll('#sl-sorter .sl-card button'), function (b) { return b.getBoundingClientRect().height >= 40; })"))
        card_btn(pg, 0, "Move later", tap=True)
        C.ok("phone: Move later by a tap", ev(pg, "(id) => __st.titles(id)", deck) == ["Two", "One", "Three", "Four"], ev(pg, "(id) => __st.titles(id)", deck))
        C.ok("phone: no page error", not errs, errs)
        b.close()
        if cut:
            good, info = dropped_page_works(p, S)
            C.ok("SLIDES_SORTER cut out: the page loads with no error and Slides and Present work", good, info)
        else:
            C.ok("SLIDES_SORTER cut out: the page loads with no error and Slides and Present work", False, "SLIDES_SORTER is not in the file")
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
