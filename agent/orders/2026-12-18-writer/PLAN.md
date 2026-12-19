# Writer against Word and Google Docs, 2026-12-18: the sub-lead's plan

Six orders, each a module of its own on Writer's hooks; one of them (w5) is the edit of a small existing module.
No order edits WRITER, WRITER_FORMAT, WRITER_PAGES, DOCX_WRITE, PDF_DOC or any heavy module. Every tool is
**by hand only, owing its door**: the Writer door (`agent/DOORS.md`, order 1) is not built, so the AI cannot reach
any of them yet; each module's header says so.

## What was read

CLAUDE.md (all), LANTERN_LEAD.md ("A job, start to finish" step 4, "The standing work", "Scale"),
tools/PLAYBOOK.md section 2 and "When one lead is not enough", agent/tiles/writer.md (its product claims are from
memory, not read; nothing here rests on them), agent/orders/2026-12-17-helps/plan.json (the shape), the header
rules 1 to 11 of src/lantern.inner.html, and the code of WRITER (whole), WRITER_FORMAT, WRITER_FIND,
WRITER_OUTLINE, WRITER_HISTORY, GUIDE (append), GUIDE_WRITER_PRO (start), WRITER_PAGES (its gaps and serialize
filters), WRITER_DOCX (how Save .docx gets the page), DOCX_WRITE (pictures, links, bookmarks, alignment, spans,
sub/superscript), PDF_DOC and PDF_DOC_LAYOUT (blocks, runs, codes), PDF_WRITE's codes(), the STYLES lines for
`.page`, tests/run_all.js, tests/writer_audit.js, tests/browser/writer_lists.py, tests/structure.py,
tests/foreman_probe.js and foreman.probe.js (style, `held`, `notBuilt`).

What the code says, which decides what survives:

- **Lantern's own save keeps everything.** `save()` stores `page.innerHTML` through the `writerSerialize` filters
  (WRITER_PAGES strips its gaps and its gap colour only), not through `writerClean`. So style attributes
  (text-align, line-height), ids, classes, `<img width alt style>`, `<sub>`, `<sup>`, colspan and rowspan all survive
  save, reopen and History (which copies `doc.html`). Save .html writes the same HTML.
- **`writerClean` (paste and Import) keeps** P, headings, lists, tables with colspan (not rowspan), B/I/U/S,
  SUB/SUP, links to http, mailto and `#`, and IMG with a `data:image/` src and alt. It drops every style, id,
  class, width and rowspan.
- **Undo is the browser's** (`execCommand('undo')`). A change through `api.exec` is undone; a change made to
  the nodes directly is not. Tried in Chromium: replacing a whole table selected with `selectNode` by
  `insertHTML` undoes and redoes exactly; inserting a block (a list) next to a heading or over a whole list pulls
  the next block into it, while inserting into an empty paragraph, or replacing a list's contents, does not.
- **Save .docx** (DOCX_WRITE): `text-align:justify` -> `w:jc both`; SUB/SUP -> vertAlign; pictures PNG, JPEG,
  GIF, BMP only (others left out, with a note), at their `width` attribute in pixels, capped at 624 px (9360
  twips / 15), alt as `descr`; `#` links -> `w:hyperlink w:anchor`, but bookmarks come only from `<a id>` or
  `<a name>`, never from a heading's id; no line spacing (`w:spacing`) is written; colspan and rowspan are.
- **Save .pdf** (PDF_DOC_LAYOUT): pictures left out (`img` skipped); alignment and line spacing not read; SUB/SUP
  as plain text on the line; links as words; colspan not read (a merged cell is drawn as one cell); characters
  outside WinAnsi print as `?`, except ten written as words (`Ohm`, `->`, `<-`, `<=`, `>=`, `~`, `!=`, `sqrt`,
  `v`, `-`).
- **The page has no `.page img` rule**: a picture with no width (a Word file's, an imported one) runs off the
  page. Rule 5 forbids a `<style>` element, so w2 sets a style attribute on such pictures when a document opens.

## Shared details (fixed; workers copy them)

- A `Lantern.writerTools` entry may carry `id` (new; WRITER ignores it). Ids: `table-tools`, `picture`,
  `contents`, `justify`, `spacing`, `subscript`, `superscript`, `symbols`. Each module splices its entries in at
  its place, found by another entry's title or id, else pushes.
- The toolbar after this job (tried with the stand-ins): `... Left | Center | Right | Justify | Spacing | x\u2082 |
  x\u00b2 | \u21e5 | \u21e4 | \u2014 | Link | Table | Rows/Cols | Picture | \u03a9 | Clear | \u21b6 | \u21b7 | Find |
  Stats | Outline | Contents | History | ...` (43 buttons, 35 today; on a phone the row scrolls inside itself, the
  page does not: how it looks is Adam's to judge).
- Module order (the `create` stubs): WRITER_PARA, WRITER_TABLE_TOOLS, WRITER_PICTURE, WRITER_SYMBOLS after
  WRITER_FORMAT, in that order, before WRITER_FIND; WRITER_CONTENTS after WRITER_OUTLINE. Each stub is a comment
  only, `exports: []` (each module only adds to Lantern's arrays).
- Panels: `div.wtoolpanel` through `api.panel`: `#wr-tabletools` (status `#wr-tabletools-say`), `#wr-picture`
  (`#wr-picture-file`, `#wr-picture-alt`, `#wr-picture-apply`, size buttons with `data-width`, status
  `#wr-picture-say`), `#wr-spacing`, `#wr-symbols` (`#wr-symbols-caps`, headings `.wr-sym-head`, buttons with
  `data-ch`), `#wr-contents-say` (status only), and in the find bar `#wr-find-case`, `#wr-find-word`,
  `#wr-find-say`. Classes in the document: `p.lp-toc-title`, `ul.lp-toc`; heading ids `lp-h-N`.
- Titles, labels, button words and status sentences: exactly as in each order's goal (the checks read them).
- Guide sections (`Lantern.guide.append('writer', ...)`): "Table rows and columns", "Pictures", "Contents list",
  "Justify, line spacing, subscript, superscript", "Find: match case and whole word", "Symbols". They enter the
  AI's search index: the split replay (1,021 kept conversations) must stay identical, as it did with the
  stand-ins' one-line sections.
- w6's characters, to copy as they stand (escapes):

```
Science and maths: \u00b0 \u00b5 \u03a9 \u00b1 \u00d7 \u00f7 \u2212 \u2248 \u2260 \u2264 \u2265 \u221a \u221e \u2030 \u00b2 \u00b3 \u00bd \u00bc \u00be \u2153 \u2154 \u03c0 \u0394 \u03a3 \u03b1 \u03b2 \u03b3 \u03b8 \u03bb \u03c3
Arrows: \u2192 \u2190 \u2191 \u2193 \u2194 \u21d2
Money: \u20ac \u00a3 \u00a5 \u00a2 \u20b9 \u20a6 \u20b1 \u20a9 \u20bd \u20ba \u20aa \u20ab \u20b4 \u20b5
Marks: \u00a9 \u00ae \u2122 \u00a7 \u00b6 \u2022 \u2026 \u2013 \u2014 \u00ab \u00bb \u00bf \u00a1 \u2713 \u2717 \u2020
Accented letters: \u00e0 \u00e1 \u00e2 \u00e3 \u00e4 \u00e5 \u00e6 \u0101 | \u00e7 \u010d \u0107 | \u00e8 \u00e9 \u00ea \u00eb \u0113 \u0119 \u011b | \u011f | \u00ec \u00ed \u00ee \u00ef \u012b \u0131 | \u0142 | \u00f1 \u0144 \u0148 | \u00f2 \u00f3 \u00f4 \u00f5 \u00f6 \u00f8 \u0153 \u014d \u0151 | \u0159 | \u00df \u0161 \u015b \u015f | \u00f9 \u00fa \u00fb \u00fc \u016b \u016f \u0171 | \u00fd \u00ff | \u017e \u017a \u017c
```

## What survives where

| | Lantern's save, reopen, History | Undo | Save .html, Print | .docx | Save .pdf | Import of Lantern's own .html |
|---|---|---|---|---|---|---|
| w1 rows, columns, spans | yes | yes | yes | yes, spans too | yes; a merged cell drawn as one cell (as today) | yes; rowspan lost (as today) |
| w2 picture | yes (and each History snapshot copies it: storage) | insert, size, description: yes | yes | yes, at its width (up to 624 px), description as `descr`; WebP turned to PNG/JPEG first | **left out** (tooltip says so) | the picture and description; its width lost (kept inside the page by w2's open hook) |
| w3 contents | yes, with ids and class | the list yes; the ids no (they show nothing) | yes, the links jump | the list, its lines **do not jump** (no bookmarks on headings without editing DOCX_WRITE) | plain lines, no links | the list and its `#` links; ids and class lost: the next press finds the list by its links and makes the ids again |
| w4 justify | yes | yes | yes | yes (`both`) | **left-aligned** | lost |
| w4 line spacing | yes | **no** (Default puts it back; the guide says so) | yes | **lost** | **lost** | lost |
| w4 sub/superscript | yes | yes | yes | yes | written on the line (H2O) | yes |
| w5 find options | (nothing stored) | replace as today: not undone | | | | |
| w6 symbols | yes | yes | yes | yes | prints, or as letters (Ohm, ->), or `?`: each button's tooltip says which, tested against the PDF itself | yes |

No page numbers in the contents (Writer has none in the document). The .docx losses are written into the tooltips
(w2, w4) and guide sections (w3, w4, w6), so a person is told before they find out.

## The orders

- **w1 WRITER_TABLE_TOOLS** (opus, ~7,000 chars): add or delete rows and columns, delete the table; merged cells
  grow and shrink by a fixed grid rule; whole-table replace through `insertHTML` for Undo. Check
  `tests/browser/writer_table_tools.py`: 27 failures of 33 on 1.24.61, 33 of 33 on the stand-in.
- **w2 WRITER_PICTURE** (sonnet, ~6,500): file chooser, the size rule (long side 1024, JPEG 0.8, small PNG/GIF kept,
  others to PNG or JPEG), four widths, description, resize and Apply through `insertHTML`, the open hook.
  `tests/browser/writer_picture.py`: 25 of 29 fail on 1.24.61; 29 of 29 on the stand-in.
- **w3 WRITER_CONTENTS** (opus, ~5,500): the list, the ids, the one-list rule, update in place, where it goes,
  the tap. `tests/browser/writer_contents.py`: 25 of 27 fail; 27 of 27.
- **w4 WRITER_PARA** (sonnet, ~3,000): Justify, Spacing (1.2 / 1.8 / 2.4 / Default), x\u2082, x\u00b2.
  `tests/browser/writer_paragraph_tools.py`: 20 of 23 fail; 23 of 23.
- **w5 WRITER_FIND** (opus, edit, 4,519 -> about 6,500): Match case, Whole word (the word-character rule for
  every script, the apostrophe, folding that keeps positions), no match across paragraphs, one reader for count,
  Next, Replace and Replace all (which now agree over words in two formats). It could not be a new module: the
  find lives in one closure with no hook, and a second Find would duplicate 4,500 characters.
  `tests/browser/writer_find_options.py`: 24 of 26 fail; 26 of 26.
- **w6 WRITER_SYMBOLS** (sonnet, ~4,500 plus names): 121 characters in five groups, Capitals, each tooltip held
  to what Save .pdf does. `tests/browser/writer_symbols.py`: 17 of 20 fail; 20 of 20.

The checks share `tests/browser/writer_tools_harness.py` (the candidate served from a folder of its own, a real
Chromium, real clicks, save and reopen, Undo, `Lantern.docx.body`, `Lantern.pdf.fromHtml`, the page with the
module cut out, a Pixel 5). They are Playwright suites, not jsdom: jsdom has no `execCommand`, so neither the tools
nor Undo can be tried there. Each runs in 10 to 20 seconds. The stand-ins were throw-away modules in the
sub-lead's scratch folder; they are given to nobody.

The probe key `writer_tools` (`probe_lines.txt`): which of the eight ids are on the toolbar, and one fact each
(find: `0 matches`; para: `justify`; symbols: true; table: `2x2`; contents: `1 list, 2 links`; picture:
`{long: 1024, type: image/png, width: 320}`), made in a document of its own that it deletes, the hash put back.
Tried twice in Chromium on 1.24.61 and on the stand-ins: the same facts both times, nothing left behind.

## Left out tonight, and why

- **Merge and split cells, cell shading** (w1): Save .pdf does not read colspan, so a merged cell would print
  wrong, and DOCX_WRITE's shading of a cell was not read; both are for a later order with PDF_DOC_LAYOUT.
- **Paragraph spacing before/after, first-line indent**: no field for them in DOCX_WRITE; with line spacing
  already lost in .docx, adding more styles Word will not get was not worth it before DOCX_WRITE carries
  `w:spacing` (a small later edit to a heavy module, its own order).
- **Word's bookmarks on headings** (so w3's lines jump in Word): one line in DOCX_WRITE's heading branch;
  a heavy module, its own order.
- **Pictures in Save .pdf**: PDF_DOC draws none; an image XObject is a larger change to PDF_DOC.
- **A pattern (regular expression) in Find**: the lead's choice, not tonight.
- As the lead said: fonts, size, colour, headers, footers, page numbers, comments, footnotes, .odt/.rtf, the
  Writer door.

## What changes for `npm test`

With the six stand-ins together in a scratch copy: structure, pc_compat, writer_audit (12), writer_lists (45),
docx (60), ai_make_docs (90), compose_app (47), compose_isolation (32), boot_tour, lesson_search (20),
catalog_1238 (39), bench_run11 (30), bench_set_b (47), bench_1257 (37), jul20_deckplate_suite, and the split
replay against old_1.24.61.json (IDENTICAL) all passed; regex_quotes caught the one quote the stand-in had in a
regex, as it should. No suite counts modules, tools or toolbar buttons, so no guard needs mending. What does
change: `tests/fixtures/foreman_probe.json` (the kept probe facts) gains the `writer_tools` key, and is kept again
with `node tests/foreman_probe.js --keep` when this lands, as every version's is. The six new test files and the
harness must be `git add`ed (the Lantern.zip suite compares git's files with the folder's).
Not run here: the whole `npm test`, tests/browser/writer_lists.py and docx_real.py (they need the built site).
