# Second review: Writer's Table tools (WRITER_TABLE_TOOLS), candidate /tmp/review/inner2.html, 2026-12-19

The reviewer did not write the module, was not shown its author's reasoning and did not read the first reviewer's
files. The expectations come from `gen_cases.py`: a slot-grid model of an HTML table (HTML's rules for colspan
and rowspan; a rowspan stopped at the end of its row group, as Chromium stops it; tfoot drawn last) and the seven
actions on that grid. They were written before the module was read. The cases in groups O (`groups2/`, `nb2/`,
`cells2/`, `rowattrs/`) were added after reading it, aimed at its code.

Replay: `python3 tests/browser/review2_table_1262.py [inner source] [--only <id or regex>] [--record]`
(about 18 minutes for all 947 cases on this machine). `cases.json` holds each case's document, steps, expected
grid at every step, and `class` (what the candidate did). `results.json` has every difference.
`run_1262_candidate.log` is the run's output.

## Counts (candidate as it stands)

947 cases: 822 agree, 87 WRONG, 38 JUDGEMENT. The replay FAILS (87 must-hold cases differ).

Checked in each state: the grid against the model; no holes or overlaps; every original cell once, with the same
inner HTML, attributes and tag; the table's attributes, caption and row groups; the page's HTML outside the
table compared byte for byte (when it differs, the same document gets an ordinary edit, a letter typed and
erased in a cell, and if that changes it too the difference is judgement); the caret in a cell afterwards; Undo
then Redo exact (whole page HTML) after every single action; in the 30 seeded sequences of 10 actions with undo
and redo mixed in, every state against the model, then everything undone back to the document as opened and
redone; save and reopen, the Word body and the PDF on about 150 results.

## WRONG

1. **A rowspan running past its row group** (74 cases, `groups2/rs_past_tbody_tfoot`, `th_rs3_thead2`,
   `rs0_tbody_tfoot`). `grid()` reads all of `table.rows` as one grid and stops a rowspan only at the table's
   last row. Chromium stops it at the end of its thead, tbody or tfoot. So when a th in a 2-row thead says
   rowspan 3, or a tbody cell says rowspan 5 or 0 above a tfoot, the module places every later cell one column
   wrong. The results:
   - every action leaves holes (a row one cell short, a column too many);
   - it writes the rowspan back across the group;
   - **Delete column deletes the wrong cells: 11 cases lose a person's content.** Example:
     `groups2/th_rs3_thead2/t3/Delete_column`, with the caret in the first body cell, deletes the header's
     second column and the body's first, and keeps the header cell that should have gone (got t0 / t0 / t4 /
     t5, the model gives t1 / t2 / t4 / t6).

   Whether a Word import makes such spans is not known. The well-formed group cases (`groups/`: thead with
   spans, tbody, tfoot, caption; and tfoot written before tbody) all agree.
2. **Whitespace between the paragraphs after the table** (5 cases: `nb/ws/both/Row_above`, `Delete_row_last`,
   and `seq/11`, `12`, `14`). The paragraphs after the table are `<p>One</p>\n  <p>Two</p>`. An action
   re-inserts the next node with insertHTML, and Chromium joins it to the paragraph after the white space:
   `<p>OneTwo</p>`. Two of a person's paragraphs become one. No words are lost, but the structure outside the
   table changes. Undo restores it.
3. **A bare picture right after the table** (6 cases, `nb2/bare_img/*`, every action but Delete table). The
   `<img>` sits directly in the page after the table. The re-insert wraps it in a new `<p>`, so the picture
   moves by a paragraph's margin. Misplaces it; nothing is lost.
4. **Delete table with a divider before and after** (2 cases, `nb/hr/both/Delete_table`, `_t1`):
   `<hr><table>..</table><hr>` becomes `<hr>`. The second divider goes with the table. A person loses a
   divider, not words. Delete table alone does this (the native `delete` command); the other actions keep both
   dividers.

## JUDGEMENT (38)

- Malformed sources (20): rows of unequal length, an empty `<tr>`, colspan 1000, cells that overlap, a colspan
  wider than the table. The result keeps the source's holes. No content was lost, nothing outside changed and
  no error was raised. colspan 1000 is not clamped to the table's width: Row below makes a 1000-cell row.
- A table's own `style` (6, `tableattrs/*`): `border-collapse: collapse` is dropped from
  `style="width: 80%; border-collapse: collapse"` because Writer's CSS already gives it (Chromium's insertHTML
  strips style that matches what is already computed). It cannot be seen in Lantern. Any inline style on a
  table or cell that equals Writer's CSS will go the same way.
- Comments (8): a comment after the table is copied (`<!-- c --><!-- c -->`) or dropped by Delete table.
- White space only (8): the space before a nested table in an outer cell (`holds ` becomes `holds`), and
  newlines after a deleted table. None of it is drawn.

## Agree, of note

All of the following agree:
- every merged layout, every cell and every action (Word-like headers, L shapes, a 2x2 block, stairs);
- a rowspan past the table's edge, `"2 "`, colspan 0;
- every neighbour kind before, after and both (p, heading, lists, quote, hr, picture in a p, another table,
  attributes, ids, entities, div, empty line, bare text, br, span, pre, font, a centred h1);
- tables inside a list item, a quote, a div and an outer table's cell (the outer table unchanged);
- the outer table acting when the caret is in its own words;
- two tables with nothing between;
- cells with headers, scope, id, align, width and style (all kept);
- cells holding a picture, a link, a list, a nested table, a contents list, paragraphs, an empty cell or only a
  br, comments, entities, pre, and styled spans and divs;
- row attributes;
- the caret in a caption, or a selection starting outside the table: refused with "Put the cursor in a table
  cell first." and nothing changed;
- a selection across cells (it acts at the start);
- three presses without moving the caret (three rows or columns, in order: the caret goes to the new line);
- Delete row or Delete column twice;
- all 30 sequences, apart from the three with a whitespace neighbour (cause 2);
- Undo and Redo exact after every action;
- save and reopen, the .docx body and the PDF.

New cells are `<br>` only and copy no attributes. Their tag follows the row or the column: th in a thead row,
and td for a row below a row that is all th.

## Timings (Chromium, 2 slow cores, other reviewers running)

These are the time of a press, minus the harness's 120 ms wait. On a 30x30 table: Row above 45 ms, Row below
56, Column left 51, Column right 55, Delete row 38, Delete column 50, Delete table 34. On small tables the mean
is 32 ms and the slowest 89 ms.
