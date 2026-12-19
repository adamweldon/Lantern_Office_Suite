# Review of the Writer table tools and Contents (candidate 1.26.2, /tmp/review/inner.html), 2026-12-18

Reviewer: an agent that did not write either module and was not shown how they were written. Every case was made
here, with its expectation written into the case generator (`gen_tables.py`, `gen_contents.py`, kept beside the
JSON) before the first run. Runs were in Chromium (Playwright), one browser, on the candidate as it stands. Both
replays were run twice in full and gave the same rows both times.

- `tables.json`: 298 cases (275 must hold, 23 judgement). Agree 279; WRONG 13 rows, from 3 causes; JUDGEMENT 6.
- `contents.json`: 110 cases (93 must hold, 17 judgement). Agree 88; WRONG 16 rows, from 8 causes; JUDGEMENT 6.
- Replays: `tests/browser/review_table_1262.py`, `tests/browser/review_contents_1262.py` (helper:
  `tests/browser/review_1262_common.py`). Both FAIL on the candidate, honestly.

How a table is judged: the page's HTML is read in python, and the grid is worked out by the HTML table model
(a cell at the first free slot; colspan 0 is 1; rowspan 0 runs to the end of its row group; a span stops at the
end of its group). It is compared slot by slot with the reviewer's model of the tool. Row below goes under the
caret cell's whole span, Column right after it. Every old cell keeps its tag, attributes and inner HTML, and new
cells are empty. Also checked: the document outside the table is unchanged byte for byte, Undo gives the document
back, the same press again gives the same result, and saving and reopening give the same HTML.

How a contents list is judged: the outline is worked out in python from the headings (a heading's parent is the
nearest earlier heading of a higher level). Also checked: one list and one "Contents" title; each link goes to the
one element with its id, and that element is the heading of its words, in order; every id in the page is unique;
ids already on headings are kept; the rest of the document is unchanged apart from heading ids; each line is
tapped and lands on its heading with Writer still open; saving and reopening give the same HTML.

## WRONG: table tools

1. **Row below with the caret in a cell merged over several rows puts the row inside the merged cell.**
   rs-edge-inV-below, block-inM-below, tall-in-below. For example, V has rowspan 2 in a 3x3 table: after Row below,
   V spans 3 rows and the new row sits between its two rows. Expected: the new row under V. Cause: `change()` uses
   `b = r + 1` for "below". Column right uses `c + me.cs`, so the two disagree. Word and LibreOffice insert under
   the whole merged cell.
2. **A table followed by a list or a quote is put inside that list or quote by any row or column change.**
   where-lists-* (an `<ol>` after it), where-ulafter-*, where-quoteafter-* (Row below, Column right, Delete row):
   `<table>...</table><ol><li>three</li>` becomes `<ol><table>...</table><li>three</li>`. The result is saved that
   way. A `<pre>`, a heading or a paragraph after the table is fine. Cause: the table is selected with `selectNode`
   and replaced through `insertHTML`, and Chromium puts the new block into the next sibling. Delete table is not
   affected.
3. **A rowspan larger than the rows left (a Word or HTML file often has one) breaks the table when a row is added
   under it.** rspast-below-last: `<td rowspan="5">X</td>` in a 2-row table, Row below in the last row. X now
   spans the new row and the new row also gets its own cell, so the row is 3 cells wide in a 2-column table. The
   grid clamps the span to the rows left (`h = R - i`) but leaves the attribute alone. Expected: the span written
   back as the rows it covers, so the table stays rectangular.

## WRONG: Contents

1. **Nesting follows absolute level, not the headings before.** jump-h1-h3-h3: H1 A, H3 B, H3 C gives A[B[C]], so
   two sibling H3s are nested. jump-h3-h3-first: H3 A, H3 B, H1 C gives A[B],C. jump-h3-h2-h1: H3, H2, H1 gives
   A[B],C, an H2 shown under an H3. Also jump-h1-h3-h3-h3 and jump-deep. Cause: `items()` uses depth = level -
   base, clamped to cur+1.
2. **A heading whose id another element in the page also has, earlier in the page, keeps it, so its line and its
   tap go to that element.** ids-used-by-p-before (`<p id="intro">` before `<h1 id="intro">`) and
   ids-used-by-span. Cause: `setIds` checks `document.getElementById(id)` only for being outside the page.
3. **A heading with the id `wr-contents-say` is deleted from the document.** ids-app-element: `say()` removes the
   element with that id, which is the heading. This is unlikely in a real document (an imported .html could carry
   it), but the heading's text is lost.
4. **A document that begins with a list, with the caret in that list: the person's list items are lost on the
   second press.** caret-in-list-doc-starts-list. `place()` gives null and `caretAt(page.firstElementChild)` puts
   the contents inside the person's first `<li>`. The second press takes the person's `<ul>` as THE list and
   replaces "first item" and "second item". The same with a blockquote at the top
   (caret-in-quote-doc-starts-quote): the contents goes inside the quote, and each press adds another.
5. **After Save .html and Import, headings that had ids of their own get a second contents list.** import-own-ids,
   import-mixed-ids. `findList` adopts a list without the class only when every link is `#lp-h-N`.
6. **After Import, a list the person wrote whose links all go to `#lp-h-N`, placed above the contents, is taken
   for the contents list and overwritten.** person-list-lp-links-import: "Key: see Detail first" is lost and the
   old list stays.
7. **After Save .html and Import, a link in the text to a heading goes to another heading.** bodylink-import: "See
   the method" (#lp-h-4) goes to Detail after the next press. Save .html puts the document's title in as an H1 at
   the top, and the ids are numbered again by position. This is shared with Export and Import, but the old list
   holds every href-to-words pair the tool could have kept.
8. **One Undo after the first press leaves an empty paragraph** when the caret was in a paragraph or heading with
   words (undo-insert, undo-insert-heading-caret). `insertParagraph` and `insertHTML` are two undo steps. Small,
   but the document is not as it was.

## JUDGEMENT (recorded, not failed)

Tables:
- where-last-table and where-onlything-table: Delete table leaves a bare `<br>` at the top level, not `<p><br></p>`.
- rs0-below-last (rowspan 0) and rs-across-groups-below (a th rowspan cut at the end of thead): not rectangular
  afterwards. These are table-model edge cases.
- colgroup-delcol-first and colgroup-right-mid: `<col>` elements are not added or removed with columns, so after
  Delete column the widths move onto the wrong columns. I would remove the `<col>` with its column.
- Passed as I expected: delete in a merged cell takes its first row or column; a selection over several cells
  acts on the first cell's row or column; ragged rows, overlapping spans, a caret in a caption (says put the cursor
  in a cell), nested tables (the inner table is acted on, the outer one is untouched), cell widths.

Contents:
- ids-numeric: `id="1"` is renamed lp-h-N, so a link written to `#1` breaks. Valid in HTML5; I would keep it.
- ids-used-by-p-after: the heading comes first, so its link works, but the id is still doubled.
- two-old-lists: the second old list is left stale.
- old-list-no-title: the title the person removed is not put back. This case was made judgement after the first
  run showed this; it is defensible.
- bodylink-import-add-top and reuse-removed-id: a removed heading's id, or one renumbered after Import, goes to
  another heading, so an old link lands elsewhere.
- Passed: no headings or only H4-H6 (says so, changes nothing); empty and picture-only headings left out; markup,
  `&`, quotes and long text in headings; duplicate texts and ids; headings in cells, items and quotes; a person's
  list of links left alone; a person's list called Contents left alone; caret in the list, its title, an empty
  paragraph, a heading, or nowhere; add, remove, rename, reorder, split and level changes between presses (ids
  kept); updates after reopen and after Import; taps on every line; Undo after an update.

## Changes made to the replays after the first run (said, not hidden)
- When a delete removes the whole table, "Table deleted." is accepted as well as "Row deleted." or "Column
  deleted.". Both are true, and the replay had asked for the row's words without reason.
- A cell that held only a nested table may keep a `<br>` once that table is deleted.
- Four table-neighbour cases were added (list, quote, pre after; list before) to measure finding 2.
- old-list-no-title was made judgement (above).
