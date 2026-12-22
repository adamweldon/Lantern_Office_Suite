# Second review of Draw's new tools, 1.24.65 (2026-12-22)

By a reviewer who wrote none of it and had not read the first review. Candidate: `src/lantern.inner.html`,
sha256 79e649bc... Replayed by `python3 tests/browser/review2_draw_1265.py`: 77 rows, 70 right, 7 wrong
(about 90 seconds). Inputs: `sight.json`, `words.json`, `kept.json`, and the sequences in the script.

## Wrong

None is new harm to a drawing made without the new tools. All are inside a new tool.

1. **Select, Turn: the paper goes blank** (DRAW_MOVES `sight`). Two boxes at the two sides of the paper (x 60 and
   780), Select all, Turn: they stand at y -180 and 540 on a paper 468 high. Nothing is to be seen, and the words are
   "Turned a quarter turn." `sight` measures the box round the whole selection, which still crosses the paper. With
   three boxes in a row, only the middle one is left. Undo, or three more turns, brings them back.
2. **Smaller and Turn at a corner** (the same function, one shape). A circle whose arc crosses the corner, made
   smaller three times; a slanted line over the corner, turned: 10 px of the box are in sight, none of the ink. A
   circle dragged far into a corner goes the same way (`held`; seen by hand, not a row).
   Mend: measure what is drawn, or bring the selection wholly on the paper when it fits.
3. **A kept drawing is kept again after the page is loaded again** (DRAW_KEEP `fitted`; two rows). Draw moves or scales a
   drawing that is past the edges or wider than the paper. What it was before is remembered only until the page is
   loaded again. Then two Opens keep a "Not kept, ..." copy of a drawing that is kept. On a phone that is each
   drawing made on a wide screen. Clutter, no loss.
4. **A long kept drawing is not stored when opened on a narrower paper** (DRAW `fit`, reached by DRAW_KEEP). Some
   160,000 characters, well under the 400,000 that may be kept: scaled, its numbers have 15 decimals, it passes 400,000, and
   Draw says it is too big. What is then added is not saved (Draw says so), and it is kept again at the next Open.
   Mend: round in `fit`, as DRAW_MOVES `map` does.
5. **A diagram's words run out of their boxes on a phone** (DRAW_SHAPES `transform`: never under 9 px; unchanged
   since 1.24.64). Five boxes in a row from a wide screen: "Check the oil", "Read the gauge" and "Write it in the"
   cross the outline, on the paper and in the SVG. The kept drawing itself is unharmed.
   Mend: let the words shrink with their box in a group that has a filled ground.

## Older than this version, not a row

Restore previous drawing, then Undo: the restored drawing is then only in Redo, in neither stored place (the same on
1.24.64, tried). An Open after that drops it and says nothing, for it is no longer on the canvas or put aside.

## Tried, and right

- Opening: 6 runs of 150 random acts and 7 runs of 80 to 300 acts with storage nearly full (draw, curve, erase all, Restore, Undo,
  Redo, Select, keep, delete, open): no unkept drawing dropped or unsaid. Four of the storage-full runs were also read
  back from the disk. One drawing was only in memory after an Open; it had been so before it.
- Select: 6 runs of 160 random acts in every mode: each Undo and Redo gave exactly the drawing before or after.
- In the rows: Open mid-selection, keys behind the dialog, keep with a selection standing, an unfinished curve at Print,
  Save SVG, Select, My drawings and Open, two tabs, storage blocked, storage full, twelve texts (long words, joined emoji, Hindi, Arabic, Japanese)
  in five boxes, SVG against canvas, one printed page.
- None of the new buttons touched: the stored bytes after each of some 30 steps are those of 1.24.64, on a computer and a phone.

Not tried: Safari and Firefox, a real phone, a real printer, Intl.Segmenter absent.

## Verdicts

- DRAW_KEEP: **mend first**: 3 (and 4, in DRAW `fit`). Its main rule, that no unkept drawing is dropped unsaid, held.
- DRAW_SELECT with DRAW_MOVES: **mend first**: 1 and 2, both in DRAW_MOVES. DRAW_SELECT itself in as it is.
- DRAW_DIAGRAM: **in as it is**; 5 is Draw's own scaling and needs a mend there.
- DRAW_SVG: **in as it is**.
