# writer_paragraph_tools.py -- order w4 of 2026-12-18 (WRITER_PARA): Justify, line spacing (1, 1.5, 2, Default),
# subscript and superscript on Writer's toolbar, right after Align right, in Chromium. Each is pressed as a person
# presses it; the document is saved and opened again; Undo takes back Justify, subscript and superscript; the Word
# body has the justified paragraph as "both" and the sub- and superscript; the tooltips say truthfully what .docx
# and .pdf keep; the page works with the module cut out; on a phone the spacing panel fits the screen.
# Usage: python3 tests/browser/writer_paragraph_tools.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Checks, ev, Served, source, drop, start, open_doc, press, press_in, save_and_reopen, dropped_page_works, sync_playwright, guide_same_without

C = Checks("WRITER PARAGRAPH TOOLS")
JUST, SPACE, SUB, SUP = "Justify: line up both edges (kept in .docx; Save .pdf sets it left-aligned)", \
    "Line spacing 1, 1.5 or 2 (kept in Lantern, Save .html and Print; not in .docx or .pdf)", \
    "Subscript (H\u2082O); again to undo it", "Superscript (m\u00b2); again to undo it"
text = source(sys.argv)
pages = {"index.html": text}
cut = drop(text, "WRITER_PARA")
if cut:
    pages["dropped.html"] = cut
S = Served(pages)
DOC = "<p>First paragraph of words.</p><p>Second paragraph of words.</p><ul><li>An item</li></ul><p>Water is H2O and area in m2.</p><p>Third paragraph.</p>"
try:
    with sync_playwright() as p:
        b, pg, errs = start(p, S.url("index.html"))
        doc_id = open_doc(pg, DOC)
        titles = ev(pg, "() => __wt.titles()")
        have = [t in titles for t in (JUST, SPACE, SUB, SUP)]
        C.ok("the four buttons are on the toolbar with their titles (Justify, Spacing, x\u2082, x\u00b2)", all(have), have)
        if "Align right" in titles and all(have):
            i = titles.index("Align right")
            C.ok("...right after Align right, in that order", titles[i + 1:i + 5] == [JUST, SPACE, SUB, SUP], titles[i:i + 6])
        else:
            C.ok("...right after Align right, in that order", False, titles)
        labels = ev(pg, "() => __wt.labels()")
        C.ok("their labels are Justify, Spacing, x\u2082, x\u00b2", all(l in labels for l in ("Justify", "Spacing", "x\u2082", "x\u00b2")), labels)

        # Justify, and Undo
        ev(pg, "() => __wt.caret('p', 0, true)")
        pressed = press(pg, JUST)
        al = ev(pg, "() => __wt.page().querySelector('p').style.textAlign")
        C.ok("Justify: the paragraph with the caret is justified", pressed and al == "justify", al)
        press(pg, "Undo")
        al = ev(pg, "() => __wt.page().querySelector('p').style.textAlign")
        C.ok("Undo takes Justify back", pressed and al != "justify", al)
        ev(pg, "() => __wt.caret('p', 0, true)")
        press(pg, JUST)

        # line spacing
        ev(pg, "() => __wt.caret('p', 1, true)")
        opened = press(pg, SPACE)
        panel = ev(pg, "() => !!document.getElementById('wr-spacing')")
        C.ok("Spacing opens the panel #wr-spacing", opened and panel)
        press_in(pg, "wr-spacing", "2")
        lh = ev(pg, "() => __wt.page().querySelectorAll('p')[1].style.lineHeight")
        C.ok("2: the paragraph's line-height is 2.4", lh == "2.4", lh)
        ev(pg, "() => __wt.caret('li', 0, true)")
        press_in(pg, "wr-spacing", "1.5")
        lh = ev(pg, "() => __wt.page().querySelector('li').style.lineHeight")
        C.ok("1.5 on a list item: its line-height is 1.8", lh == "1.8", lh)
        ev(pg, "() => __wt.caret('li', 0, true)")
        press_in(pg, "wr-spacing", "Default")
        lh = ev(pg, "() => __wt.page().querySelector('li').style.lineHeight")
        C.ok("Default takes the line-height off", opened and panel and lh == "", lh)
        # a selection over two paragraphs sets both
        ev(pg, """() => { var ps = __wt.page().querySelectorAll('p'); __wt.page().focus(); var r = document.createRange();
            r.setStart(ps[2].firstChild, 2); r.setEnd(ps[3].firstChild, 3); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }""")
        press_in(pg, "wr-spacing", "1")
        both = ev(pg, "() => { var ps = __wt.page().querySelectorAll('p'); return [ps[2] ? ps[2].style.lineHeight : 'none', ps[3] ? ps[3].style.lineHeight : 'none']; }")
        C.ok("1 over a selection of two paragraphs: both 1.2", both == ["1.2", "1.2"], both)
        ev(pg, "() => { var ps = __wt.page().querySelectorAll('p'); ps[2].style.lineHeight = ''; ps[3].style.lineHeight = ''; }")
        # the panel toggles shut
        press(pg, SPACE)
        C.ok("Spacing pressed again closes the panel", opened and panel and not ev(pg, "() => !!document.getElementById('wr-spacing')"))

        # subscript, superscript, and Undo
        ev(pg, "() => __wt.select('H2O') && (function () { var s = getSelection(), r = s.getRangeAt(0); r.setStart(r.startContainer, r.startOffset + 1); r.setEnd(r.startContainer, r.startOffset + 1); s.removeAllRanges(); s.addRange(r); })()")
        press(pg, SUB)
        h = ev(pg, "() => __wt.html()")
        subbed = C.ok("x\u2082 on the 2 of H2O: H<sub>2</sub>O", "H<sub>2</sub>O" in (h or ""), h)
        press(pg, "Undo")
        h = ev(pg, "() => __wt.html()")
        C.ok("Undo takes the subscript back", subbed and "<sub>" not in h and "H2O" in h, h)
        ev(pg, "() => __wt.select('H2O') && (function () { var s = getSelection(), r = s.getRangeAt(0); r.setStart(r.startContainer, r.startOffset + 1); r.setEnd(r.startContainer, r.startOffset + 1); s.removeAllRanges(); s.addRange(r); })()")
        press(pg, SUB)
        ev(pg, "() => __wt.select('m2') && (function () { var s = getSelection(), r = s.getRangeAt(0); r.setStart(r.startContainer, r.startOffset + 1); s.removeAllRanges(); s.addRange(r); })()")
        press(pg, SUP)
        h = ev(pg, "() => __wt.html()")
        C.ok("x\u00b2 on the 2 of m2: m<sup>2</sup>", "m<sup>2</sup>" in h, h)

        # kept on save and reopen
        stored, again = save_and_reopen(pg, doc_id)
        stored = stored or ""
        C.ok("saved: text-align: justify, line-height: 2.4, <sub>, <sup>", all(k in stored for k in ("text-align: justify", "line-height: 2.4", "<sub>2</sub>", "<sup>2</sup>")), stored)
        C.ok("opened again, the page shows the same", bool(stored) and (again or "") == stored, [again, stored])
        saved = ev(pg, "() => __wt.savedHtml()") or ""
        C.ok("Save .html keeps justify, spacing, <sub> and <sup>", all(k in saved for k in ("text-align: justify", "line-height: 2.4", "<sub>2</sub>", "<sup>2</sup>")), saved[-600:])
        xml = ev(pg, "(h) => __wt.docx(h)", stored) or ""
        C.ok("the Word body: the justified paragraph is w:jc both; sub- and superscript as vertAlign", 'w:jc w:val="both"' in xml and 'w:vertAlign w:val="subscript"' in xml and 'w:vertAlign w:val="superscript"' in xml, xml[:400])
        pdf = ev(pg, "(h) => __wt.pdf(h)", stored) or ""
        C.ok("Save .pdf still makes a PDF of it (the words H2O there)", pdf.startswith("%PDF") and "H2O" in pdf.replace(") Tj (", ""), pdf[:80])
        # (the lead's check-writer, 2026-12-19: no guide section in 1.24.62: it moved the search's rarity; owed)
        if cut:
            same, ginfo = guide_same_without(p, pg, S, "dropped.html")
        else:
            same, ginfo = False, "WRITER_PARA is not in the file"
        C.ok("WRITER_PARA adds no guide section (the Writer guide is the same with it cut out)", same, ginfo)
        C.ok("no page error", not errs, errs)
        b.close()

        # a phone
        b, pg, errs = start(p, S.url("index.html"), phone=True)
        open_doc(pg, DOC)
        ev(pg, "() => __wt.caret('p', 0, true)")
        fits = press(pg, SPACE) and ev(pg, "() => { var e = document.getElementById('wr-spacing'); if (!e) return false; var r = e.getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left >= -1 && !__wt.hscroll(); }")
        C.ok("phone (Pixel 5): the spacing panel fits the screen, no sideways scroll", fits)
        b.close()

        if cut:
            good, info = dropped_page_works(p, "dropped.html", S)
            C.ok("WRITER_PARA cut out: the page loads with no error and Writer works", good, info)
        else:
            C.ok("WRITER_PARA cut out: the page loads with no error and Writer works", False, "WRITER_PARA is not in the file")
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
