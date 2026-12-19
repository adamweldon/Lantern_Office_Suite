# writer_symbols.py -- order w6 of 2026-12-18 (WRITER_SYMBOLS): a panel of characters people cannot type (science
# and maths, arrows, money, marks, accented letters by base letter, with a Capitals switch), each inserted at the caret
# as typed text, in Chromium. The panel holds exactly the plan's characters; each button's tooltip says truthfully
# what Save .pdf does with it, tried against Lantern.pdf.fromHtml itself; the caret stays in the page; Undo takes a
# character back; saved, opened again and written to Word; the page works with the module cut out; on a phone the
# panel fits.
# Usage: python3 tests/browser/writer_symbols.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Checks, ev, Served, source, drop, start, open_doc, press, save_and_reopen, dropped_page_works, sync_playwright, guide_same_without

C = Checks("WRITER SYMBOLS")
TS = "Symbols: degree, micro, ohm, plus-minus, fractions, arrows, money, accented letters"
# the plan's characters (agent/orders/2026-12-18-writer/PLAN.md, w6), in order, written as escapes
GROUPS = [
    ("Science and maths", "\u00b0 \u00b5 \u03a9 \u00b1 \u00d7 \u00f7 \u2212 \u2248 \u2260 \u2264 \u2265 \u221a \u221e \u2030 \u00b2 \u00b3 \u00bd \u00bc \u00be \u2153 \u2154 \u03c0 \u0394 \u03a3 \u03b1 \u03b2 \u03b3 \u03b8 \u03bb \u03c3"),
    ("Arrows", "\u2192 \u2190 \u2191 \u2193 \u2194 \u21d2"),
    ("Money", "\u20ac \u00a3 \u00a5 \u00a2 \u20b9 \u20a6 \u20b1 \u20a9 \u20bd \u20ba \u20aa \u20ab \u20b4 \u20b5"),
    ("Marks", "\u00a9 \u00ae \u2122 \u00a7 \u00b6 \u2022 \u2026 \u2013 \u2014 \u00ab \u00bb \u00bf \u00a1 \u2713 \u2717 \u2020"),
    ("Accented letters", "\u00e0 \u00e1 \u00e2 \u00e3 \u00e4 \u00e5 \u00e6 \u0101 \u00e7 \u010d \u0107 \u00e8 \u00e9 \u00ea \u00eb \u0113 \u0119 \u011b \u011f \u00ec \u00ed \u00ee \u00ef \u012b \u0131 \u0142 \u00f1 \u0144 \u0148 \u00f2 \u00f3 \u00f4 \u00f5 \u00f6 \u00f8 \u0153 \u014d \u0151 \u0159 \u00df \u0161 \u015b \u015f \u00f9 \u00fa \u00fb \u00fc \u016b \u016f \u0171 \u00fd \u00ff \u017e \u017a \u017c"),
]
ALL = " ".join(g[1] for g in GROUPS).split(" ")
LETTERS = GROUPS[4][1].split(" ")
CAPS = [c.upper() for c in LETTERS if len(c.upper()) == 1 and c.upper() != c and ord(c.upper()) > 127]
text = source(sys.argv)
pages = {"index.html": text}
cut = drop(text, "WRITER_SYMBOLS")
if cut:
    pages["dropped.html"] = cut
S = Served(pages)
CHARS = "() => Array.prototype.map.call(document.querySelectorAll('#wr-symbols button[data-ch]'), function (b) { return b.getAttribute('data-ch'); })"


def sym(pg, ch):
    """a real click on the symbol's button"""
    if not ev(pg, """(c) => { var bs = document.querySelectorAll('#wr-symbols button[data-ch]'); for (var i = 0; i < bs.length; i++) if (bs[i].getAttribute('data-ch') === c) { bs[i].setAttribute('data-wt-sym', '1'); return true; } return false; }""", ch):
        return False
    pg.locator("[data-wt-sym]").first.click()
    ev(pg, "() => { var b = document.querySelector('[data-wt-sym]'); if (b) b.removeAttribute('data-wt-sym'); return true; }")
    pg.wait_for_timeout(80)
    return True


try:
    with sync_playwright() as p:
        b, pg, errs = start(p, S.url("index.html"))
        doc_id = open_doc(pg, "<p>Set the oven to 180 deg and the load to 4.7 k.</p>")
        titles = ev(pg, "() => __wt.titles()") or []
        C.ok("the \u03a9 button is on the toolbar with its title", TS in titles and "\u03a9" in (ev(pg, "() => __wt.labels()") or []), titles)
        if TS in titles and "Insert a table" in titles:
            i, j = titles.index("Insert a table"), titles.index(TS)
            between = titles[i + 1:j]
            C.ok("...after Insert a table, with only Rows/Cols and Picture (where they are there) between", j > i and all(t.startswith("Table tools:") or t.startswith("Insert a picture") for t in between), between)
        else:
            C.ok("...after Insert a table, with only Rows/Cols and Picture (where they are there) between", False, titles)
        ev(pg, "() => __wt.caret('p', 0, true)")
        opened = press(pg, TS) and ev(pg, "() => !!document.getElementById('wr-symbols')")
        C.ok("pressed, it opens the panel #wr-symbols", opened)
        got = ev(pg, CHARS) or []
        C.ok("the panel holds exactly the plan's %d characters, in its order" % len(ALL), got == ALL, [len(got), [c for c in ALL if c not in got][:12], [c for c in got if c not in ALL][:12]])
        heads = ev(pg, "() => Array.prototype.map.call(document.querySelectorAll('#wr-symbols .wr-sym-head'), function (h) { return h.textContent; })") or []
        C.ok("its five group headings (class wr-sym-head)", heads == [g[0] for g in GROUPS], heads)

        # each tooltip against what Lantern's own PDF does with the character
        verdicts = ev(pg, """async (all) => { var out = [];
            for (var i = 0; i < all.length; i++) { var ch = all[i], b = null, bs = document.querySelectorAll('#wr-symbols button[data-ch]');
              for (var k = 0; k < bs.length; k++) if (bs[k].getAttribute('data-ch') === ch) b = bs[k];
              var pdf = await __wt.pdf('<p>Z' + ch + 'Z</p>'), m = /\\(Z(.*?)Z\\)/.exec(pdf || ''), seg = m ? m[1] : null, t = b ? b.title : '';
              var says = /\\(Save \\.pdf cannot print it: it shows \\?\\)$/.test(t) ? '?' : (/\\(Save \\.pdf writes it as ([^)]+)\\)$/.exec(t) || [])[1] || (/Save \\.pdf/.test(t) ? 'odd' : 'prints');
              var does = seg === '?' ? '?' : seg !== null && /^[\\x20-\\x7e]+$/.test(seg) && seg.indexOf('\\\\') < 0 ? seg : 'prints';
              if (says !== does || !t || /^\\(/.test(t)) out.push(ch + ' tooltip "' + t + '" but the PDF has (' + seg + ')'); }
            return out; }""", ALL)
        C.ok("every tooltip names the character and says truly what Save .pdf makes of it (prints, writes it as Ohm, or shows ?)", verdicts == [], verdicts)

        # inserting
        sym(pg, "\u00b0")
        sym(pg, "\u00b5")
        h = ev(pg, "() => __wt.html()") or ""
        C.ok("\u00b0 then \u00b5 at the caret: typed in that order at the end of the paragraph", "4.7 k.\u00b0\u00b5</p>" in h, h)
        C.ok("...and the caret is still in the page", ev(pg, "() => document.activeElement === __wt.page() && getSelection().rangeCount > 0 && __wt.page().contains(getSelection().getRangeAt(0).startContainer)"))
        press(pg, "Undo")
        h2 = ev(pg, "() => __wt.html()") or ""
        C.ok("Undo takes the characters back (the browser may take two typed together as one step, as with typing)", "4.7 k.</p>" in h2 and "\u00b5" not in h2, h2)
        ev(pg, "() => __wt.select(' deg')")
        sym(pg, "\u00b0")
        h = ev(pg, "() => __wt.html()") or ""
        C.ok("over selected words ( deg) the character takes their place: 180\u00b0", "180\u00b0 and" in h, h)
        ev(pg, "() => __wt.select(' k.')")
        sym(pg, "\u03a9")
        h = ev(pg, "() => __wt.html()") or ""
        C.ok("4.7 k. selected, \u03a9: 4.7\u03a9", "4.7\u03a9" in h, h)

        # capitals
        caps = ev(pg, "() => { var b = document.getElementById('wr-symbols-caps'); if (!b) return null; b.setAttribute('data-wt-caps', '1'); return b.textContent; }")
        if caps:
            pg.locator("[data-wt-caps]").first.click()
            pg.wait_for_timeout(80)
        got2 = ev(pg, CHARS) or []
        n = len(ALL) - len(LETTERS)
        C.ok("Capitals (#wr-symbols-caps): the letters as capitals, \u00df and \u0131 left out, the rest unchanged", caps == "Capitals" and got2 == ALL[:n] + CAPS, [caps, got2[n:n + 8]])
        ev(pg, "() => __wt.caret('p', 0, true)")
        sym(pg, "\u00c9")
        C.ok("\u00c9 inserted", "\u00c9" in (ev(pg, "() => __wt.html()") or ""))

        stored, again = save_and_reopen(pg, doc_id)
        stored = stored or ""
        C.ok("saved and opened again with the characters", "180\u00b0" in stored and "4.7\u03a9" in stored and "\u00c9" in stored and again == stored, stored)
        xml = ev(pg, "(h) => __wt.docx(h)", stored) or ""
        C.ok("the Word body has them as they are", "180\u00b0" in xml and "\u03a9" in xml and "\u00c9" in xml, xml[:200])
        reopened = press(pg, TS) and ev(pg, "() => !!document.getElementById('wr-symbols')")
        press(pg, TS)
        C.ok("pressed while open, the panel closes", bool(reopened) and not ev(pg, "() => !!document.getElementById('wr-symbols')"))
        # (the lead's check-writer, 2026-12-19: no guide section in 1.24.62: it moved the search's rarity; owed)
        if cut:
            same, ginfo = guide_same_without(p, pg, S, "dropped.html")
        else:
            same, ginfo = False, "WRITER_SYMBOLS is not in the file"
        C.ok("WRITER_SYMBOLS adds no guide section (the Writer guide is the same with it cut out)", same, ginfo)
        C.ok("no page error", not errs, errs)
        b.close()

        b, pg, errs = start(p, S.url("index.html"), phone=True)
        open_doc(pg, "<p>x</p>")
        ev(pg, "() => __wt.caret('p', 0, true)")
        fits = press(pg, TS) and ev(pg, "() => { var e = document.getElementById('wr-symbols'); if (!e) return false; var r = e.getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left >= -1 && !__wt.hscroll(); }")
        C.ok("phone (Pixel 5): the panel fits the screen, no sideways scroll", fits)
        b.close()
        if cut:
            good, info = dropped_page_works(p, "dropped.html", S)
            C.ok("WRITER_SYMBOLS cut out: the page loads with no error and Writer works", good, info)
        else:
            C.ok("WRITER_SYMBOLS cut out: the page loads with no error and Writer works", False, "WRITER_SYMBOLS is not in the file")
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
