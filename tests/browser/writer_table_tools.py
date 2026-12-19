# writer_table_tools.py -- order w1 of 2026-12-18 (WRITER_TABLE_TOOLS): with the caret in a table cell, add a row
# above or below, a column left or right, delete the row, the column or the table, in Chromium, pressed as a person
# presses them. Merged cells (colspan, rowspan, as a Word file brings them) are kept whole: a span the new line
# crosses grows, a span the deleted line was part of shrinks. Undo takes a change back; the table is saved, opened
# again, cleaned (Lantern.writerClean, as Import does) and written to Word; the page works with the module cut out;
# on a phone the panel fits.
# Usage: python3 tests/browser/writer_table_tools.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Checks, ev, Served, source, drop, start, open_doc, press, press_in, save_and_reopen, dropped_page_works, sync_playwright, guide_same_without

C = Checks("WRITER TABLE TOOLS")
TT = "Table tools: add or delete rows and columns (cursor in a table)"
NOT_IN = "Put the cursor in a table cell first."
text = source(sys.argv)
pages = {"index.html": text}
cut = drop(text, "WRITER_TABLE_TOOLS")
if cut:
    pages["dropped.html"] = cut
S = Served(pages)
# grid(i): the i-th table as rows of "tag:text:colspan:rowspan" (1 where absent); new cells are empty
GRID = """(i) => { var t = __wt.page().querySelectorAll('table')[i || 0]; if (!t) return null;
  return Array.prototype.map.call(t.rows, function (tr) { return Array.prototype.map.call(tr.cells, function (c) {
    return c.tagName.toLowerCase() + ':' + c.textContent.replace(/\\s+/g, ' ').trim() + ':' + (c.getAttribute('colspan') || 1) + ':' + (c.getAttribute('rowspan') || 1); }).join('|'); }); }"""
WHERE = """() => { var s = getSelection(); if (!s.rangeCount) return null; var n = s.getRangeAt(0).startContainer;
  for (; n && n.nodeName !== 'TD' && n.nodeName !== 'TH'; n = n.parentNode) {} if (!n) return null;
  return [n.parentNode.rowIndex, n.cellIndex]; }"""
SAY = "() => { var e = document.getElementById('wr-tabletools-say'); return e ? e.textContent : null; }"


def cell(pg, words):
    """the caret at the end of the cell whose words are these"""
    return ev(pg, """(w) => { var cs = __wt.page().querySelectorAll('td,th'); for (var i = 0; i < cs.length; i++) if (cs[i].textContent.trim() === w) {
        __wt.page().focus(); var r = document.createRange(); r.selectNodeContents(cs[i]); r.collapse(false); var s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } return false; }""", words)


def act(pg, words, button):
    cell(pg, words)
    return press_in(pg, "wr-tabletools", button)


T22 = "<p>Before.</p><table><tbody><tr><td>a</td><td>b</td></tr><tr><td>c</td><td>d</td></tr></tbody></table><p>After.</p>"
try:
    with sync_playwright() as p:
        b, pg, errs = start(p, S.url("index.html"))
        doc_id = open_doc(pg, T22)
        titles = ev(pg, "() => __wt.titles()") or []
        C.ok("the Rows/Cols button is on the toolbar with its title", TT in titles and "Rows/Cols" in (ev(pg, "() => __wt.labels()") or []), titles)
        C.ok("...right after Insert a table", TT in titles and "Insert a table" in titles and titles.index(TT) == titles.index("Insert a table") + 1, titles)
        ev(pg, "() => __wt.caret('p', 0, true)")
        opened = press(pg, TT) and ev(pg, "() => !!document.getElementById('wr-tabletools')")
        C.ok("pressed, it opens the panel #wr-tabletools", opened)
        btns = ev(pg, "() => Array.prototype.map.call(document.querySelectorAll('#wr-tabletools button'), function (b) { return b.textContent; })") or []
        want = ["Row above", "Row below", "Column left", "Column right", "Delete row", "Delete column", "Delete table"]
        C.ok("its buttons: " + ", ".join(want), all(w in btns for w in want), btns)
        before = ev(pg, "() => __wt.html()")
        press_in(pg, "wr-tabletools", "Row below")
        C.ok("caret not in a table: it says so and changes nothing", ev(pg, SAY) == NOT_IN and ev(pg, "() => __wt.html()") == before, [ev(pg, SAY)])

        act(pg, "c", "Row above")
        g = ev(pg, GRID)
        C.ok("Row above (caret in c): a row of two empty cells between a b and c d", g == ["td:a:1:1|td:b:1:1", "td::1:1|td::1:1", "td:c:1:1|td:d:1:1"], g)
        C.ok("...the caret in the new row, same column", ev(pg, WHERE) == [1, 0], ev(pg, WHERE))
        C.ok("...new cells hold a line break only (no &nbsp;)", ev(pg, "() => __wt.page().querySelector('table').rows[1].cells[0].innerHTML") == "<br>", ev(pg, "() => __wt.page().querySelector('table').rows[1].cells[0].innerHTML"))
        C.ok("...and it says Row added above.", ev(pg, SAY) == "Row added above.", ev(pg, SAY))
        press(pg, "Undo")
        C.ok("Undo takes the row back", ev(pg, GRID) == ["td:a:1:1|td:b:1:1", "td:c:1:1|td:d:1:1"], ev(pg, GRID))
        act(pg, "d", "Row below")
        C.ok("Row below (caret in d): a row after c d", ev(pg, GRID) == ["td:a:1:1|td:b:1:1", "td:c:1:1|td:d:1:1", "td::1:1|td::1:1"], ev(pg, GRID))
        act(pg, "b", "Column left")
        C.ok("Column left (caret in b): a column between a and b", ev(pg, GRID) == ["td:a:1:1|td::1:1|td:b:1:1", "td:c:1:1|td::1:1|td:d:1:1", "td::1:1|td::1:1|td::1:1"], ev(pg, GRID))
        act(pg, "b", "Column right")
        C.ok("Column right (caret in b): a column after b", ev(pg, GRID) == ["td:a:1:1|td::1:1|td:b:1:1|td::1:1", "td:c:1:1|td::1:1|td:d:1:1|td::1:1", "td::1:1|td::1:1|td::1:1|td::1:1"], ev(pg, GRID))
        act(pg, "b", "Delete column")
        act(pg, "a", "Delete row")
        g = ev(pg, GRID)
        C.ok("Delete column (b) and Delete row (a): c, empty, empty / three empty", g == ["td:c:1:1|td::1:1|td::1:1", "td::1:1|td::1:1|td::1:1"], g)
        stored, again = save_and_reopen(pg, doc_id)
        C.ok("saved and opened again: the same table", bool(stored) and stored.count("<tr>") == 2 and stored.count("<td>") == 6 and again == stored, stored)
        xml = ev(pg, "(h) => __wt.docx(h)", stored or "") or ""
        C.ok("the Word body has the table: 2 rows of 3 cells", xml.count("<w:tr>") == 2 and xml.count("<w:tc>") == 6, xml.count("<w:tc>"))
        pdf = ev(pg, "(h) => __wt.pdf(h)", stored or "") or ""
        C.ok("Save .pdf makes a PDF of it", pdf.startswith("%PDF"))

        # merged cells
        open_doc(pg, "<table><tbody><tr><td colspan=\"2\">A</td><td>B</td></tr><tr><td>c</td><td>d</td><td>e</td></tr></tbody></table><p>x</p>")
        if not ev(pg, "() => !!document.getElementById('wr-tabletools')"):
            press(pg, TT)
        act(pg, "d", "Column left")
        g = ev(pg, GRID)
        C.ok("Column left of d: A spans the new column (colspan 3); c, new, d, e", g == ["td:A:3:1|td:B:1:1", "td:c:1:1|td::1:1|td:d:1:1|td:e:1:1"], g)
        press(pg, "Undo")
        act(pg, "d", "Column right")
        g = ev(pg, GRID)
        C.ok("Column right of d: at A's right edge, so A stays 2 and a new cell follows it", g == ["td:A:2:1|td::1:1|td:B:1:1", "td:c:1:1|td:d:1:1|td::1:1|td:e:1:1"], g)
        press(pg, "Undo")
        act(pg, "A", "Delete column")
        g = ev(pg, GRID)
        C.ok("Delete column with the caret in A (two columns): A's first column goes, A spans one, c goes", g == ["td:A:1:1|td:B:1:1", "td:d:1:1|td:e:1:1"], g)
        open_doc(pg, "<table><tbody><tr><td rowspan=\"2\">X</td><td>y</td></tr><tr><td>z</td></tr></tbody></table><p>x</p>")
        if not ev(pg, "() => !!document.getElementById('wr-tabletools')"):
            press(pg, TT)
        act(pg, "y", "Row below")
        g = ev(pg, GRID)
        C.ok("Row below y: X spans the new row too (rowspan 3); the new row has one cell", g == ["td:X:1:3|td:y:1:1", "td::1:1", "td:z:1:1"], g)
        press(pg, "Undo")
        act(pg, "y", "Delete row")
        g = ev(pg, GRID)
        C.ok("Delete the row of y: X moves down and spans one row: X z", g == ["td:X:1:1|td:z:1:1"], g)
        press(pg, "Undo")
        act(pg, "z", "Delete row")
        g = ev(pg, GRID)
        C.ok("Delete the row of z: X spans one row: X y", g == ["td:X:1:1|td:y:1:1"], g)

        # header rows
        open_doc(pg, "<table><tbody><tr><th>Name</th><th>Size</th></tr><tr><td>bolt</td><td>M6</td></tr></tbody></table><p>x</p>")
        if not ev(pg, "() => !!document.getElementById('wr-tabletools')"):
            press(pg, TT)
        act(pg, "Name", "Row below")
        act(pg, "Name", "Row above")
        g = ev(pg, GRID)
        C.ok("a row below the header row is a body row (td); one above it is a header row (th)", g == ["th::1:1|th::1:1", "th:Name:1:1|th:Size:1:1", "td::1:1|td::1:1", "td:bolt:1:1|td:M6:1:1"], g)
        act(pg, "Size", "Column right")
        g = ev(pg, GRID)
        C.ok("a new column's cells take their row's tag", g is not None and g[1] == "th:Name:1:1|th:Size:1:1|th::1:1" and g[3] == "td:bolt:1:1|td:M6:1:1|td::1:1", g)

        # deleting the table
        open_doc(pg, "<p>Before.</p><table><tbody><tr><td>only</td></tr></tbody></table><p>After.</p>")
        if not ev(pg, "() => !!document.getElementById('wr-tabletools')"):
            press(pg, TT)
        act(pg, "only", "Delete row")
        C.ok("deleting the last row deletes the table", ev(pg, "() => __wt.page().querySelectorAll('table').length") == 0 and "After." in (ev(pg, "() => __wt.html()") or ""))
        press(pg, "Undo")
        C.ok("...and Undo brings it back", ev(pg, "() => __wt.page().querySelectorAll('table').length") == 1)
        act(pg, "only", "Delete table")
        h = ev(pg, "() => __wt.html()") or ""
        C.ok("Delete table: the table goes, the paragraphs stay; it says Table deleted.", "<table" not in h and "Before." in h and "After." in h and ev(pg, SAY) == "Table deleted.", [h, ev(pg, SAY)])
        cleaned = ev(pg, "(h) => __wt.cleaned(h)", "<table><tbody><tr><td colspan=\"3\">A</td></tr><tr><td><br></td><td>b</td><td><br></td></tr></tbody></table>") or ""
        C.ok("a changed table kept by Writer's cleaner (Import): rows, cells, colspan", cleaned.count("<td") == 4 and 'colspan="3"' in cleaned, cleaned)
        # (the lead's check-writer, 2026-12-19: no guide section in 1.24.62: it moved the search's rarity; owed)
        if cut:
            same, ginfo = guide_same_without(p, pg, S, "dropped.html")
        else:
            same, ginfo = False, "WRITER_TABLE_TOOLS is not in the file"
        C.ok("WRITER_TABLE_TOOLS adds no guide section (the Writer guide is the same with it cut out)", same, ginfo)
        C.ok("no page error", not errs, errs)
        b.close()

        b, pg, errs = start(p, S.url("index.html"), phone=True)
        open_doc(pg, T22)
        cell(pg, "a")
        fits = press(pg, TT) and ev(pg, "() => { var e = document.getElementById('wr-tabletools'); if (!e) return false; var r = e.getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left >= -1 && !__wt.hscroll(); }")
        C.ok("phone (Pixel 5): the panel fits the screen, no sideways scroll", fits)
        b.close()
        if cut:
            good, info = dropped_page_works(p, "dropped.html", S)
            C.ok("WRITER_TABLE_TOOLS cut out: the page loads with no error and Writer works", good, info)
        else:
            C.ok("WRITER_TABLE_TOOLS cut out: the page loads with no error and Writer works", False, "WRITER_TABLE_TOOLS is not in the file")
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
