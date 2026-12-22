# Review of DRAW_DIAGRAM, DRAW_KEEP and DRAW_SVG (1.24.65 in the making), 2026-12-21

By a reviewer who wrote none of it. Candidate: `src/lantern.inner.html`, sha256 `caa72f51...`. In Chromium only
(Playwright), at 1366 by 900 and as a Pixel 5. Inputs: `inputs.json`. Replay:
`python3 tests/browser/review_drawtools_1265.py` (130 s).

| Part | Right | Rows |
|---|---|---|
| d2 DRAW_DIAGRAM | 237 | 248 |
| d3 DRAW_KEEP | 43 | 51 |
| d4 DRAW_SVG | 184 | 185 |
| Draw, none of them touched, against 1.24.64 | 62 | 62 |

## New harm (worse than 1.24.64)

None in what Draw does: in the same session on both versions (each hand tool, curve, Undo, Redo, Eraser, right-click,
four modes with Turn, Clear, Restore, a drawing made for the person, reload, Save PNG; mouse and finger) the drawing,
the hint and the canvas's pixels were the same after every step.
One thing to look at: on the phone the canvas starts 46 px lower (476 against 430; a row more of buttons, all four new
tools together). On the laptop it starts where it did.

## Faults inside the new tools

### d3-1. Opening two kept drawings loses the one that was never kept. The one that matters
Draw something and do not keep it. My drawings, Open "One". My drawings, Open "Two" (or "One" again).
Happened: the drawing is in no store (`draw.scene`, `draw.scene.prev`, `draw.kept`), and Undo starts empty. The dialog
says "Opening one puts the drawing on the canvas aside: Restore previous drawing brings it back"; that is true of the
last one only. Looking through kept drawings is what the list is for, so this is ordinary use.
Should: ask before what is put aside is written over, or not write over it with a drawing that is itself kept as it
stands. (Lantern.drawDocs.open has always kept one; 1.24.64 had no list that invites it.)

### d3-2. A drawing that comes near the canvas's edge is not opened as it was kept, on the same canvas
Keep a frame 5 px inside the canvas, or a stroke along the top edge; open it.
Happened: scaled or moved by DRAW's `fit` (wider than the canvas less 20 px, or any line's thickness past the edge),
numbers off the grid, line widths and words rounded. The kept copy is whole, but keeping again stores the changed one.
Should: a drawing that was on this canvas opens as it was. The plan names this for a smaller canvas only. The cause is in
DRAW, not in DRAW_KEEP.

### d3-3. A laptop's chart opened on a phone: words outside their boxes
Two of the boxes looked at have words past the outline, one has lines on one another: DRAW_SHAPES.transform holds words
at 9 px or more while the box goes on shrinking. The kept copy is untouched.

### d3-4. "Nothing is drawn yet." with a curve on the canvas (d4 too)
Curve, three taps, no Finish; then Keep, Print or Save SVG. All three say nothing is drawn (with other shapes there, the
curve is left out without a word). Save PNG has it.
Should: finish the curve, or say "Press Finish first".

### d3-5. Ctrl+Z with the dialog open undoes on the canvas behind it
Keep, then Ctrl+Z (the button has the focus): a stroke goes, unseen. Redo brings it back.

### d3-6. Storage blocked: "Kept on this device, and in Backup."
Home says that work will not be saved after closing; the dialog says the opposite. Should not be said when
`Lantern.store.persistent` is false.

### d2-1. Select's Turn on a box makes its words unreadable
Step, "Check the oil level before starting the pump", Select, tap it, Turn: the box stands on its end and its four lines
lie on one another, past the outline. Step, Decision, Document alike. Four turns, or Undo, bring it back. In the plan's
"Known, and left"; it is still what a person sees who presses Turn on a chart, and a chart cannot be turned at all.
Should: a group's lines of words keep their places under one another, or an upright box is not turned, and it is said.
The cause is in DRAW_SHAPES.turn and DRAW_MOVES.turn. (Draw's own Turn on: the boxes stand upright, right.)

### d2-2. Characters cut in two when a word is split: Thai, Hindi, flags
`JOINS` holds the marks of Latin, Hebrew and Arabic only. Thai is written with no spaces, so a sentence is one word and
is always split: "Close the water valve before starting work" broke before the vowel of a syllable in Step and Document
(3 of 15 rows with real sentences). A long Hindi compound broke before its vowel sign, which then shows a dotted circle
(4 of 5 boxes). A row of flags broke between a flag's two halves.
Should: `JOINS` with the marks of the Indic, Thai, Lao, Khmer and Burmese blocks (U+0900 to U+0DFF signs, U+0E31, U+0E33
to U+0E3A, U+0E47 to U+0E4E, ...), or `Intl.Segmenter` where there is one; flags in pairs.

## Seen, and not counted
- Chinese, Japanese and Thai sentences are always set at 12 px, as one "word" longer than the box, where 16 px in more
  lines has room. As the order says; small for a reader.
- White chosen as the colour: words and outline are white on the white ground, as every white shape is.
- A hairline a quarter strong shows through a Document at the height of its wave, over something dark.
- "Café" typed in two ways (one character or two) makes two drawings of the same name. Nothing is lost.
- A new name past 80 characters in Rename is cut; what is said shows the cut name.

## What held
Words in German, Russian, Arabic, Hebrew, Chinese, Japanese, Hindi; 200 letters without a space; emoji of several parts;
white space and new lines. Twenty boxes by hand, all of it undone and redone, loaded again, erased. Select's move,
Smaller, Bigger. A long sentence in each box on the phone. Names with markup, `__proto__`, right to left, 300 characters,
other capitals. 200 kept; two pages; a really full browser and room made again; blocked storage for the session; a backup
out, everything erased and in again, byte for byte. SVG: every symbol of all five modes, 28 texts through a strict
parser, six ways to write a colour, 5,000 strokes, 30,000 px wide. Paper: tall, wide, one box and a chart, on A4 upright
and on its side, Letter on its side and A5: one page each.

## Not tried
Any browser but Chromium; a real printer; the .svg in Inkscape or draw.io; Print on Android, where `window.print()`
returns at once and the picture is taken off after 500 ms.

## Verdicts
- **d2 DRAW_DIAGRAM: mend first**: d2-2 (its own `JOINS`), and d2-1 (in the turning, not in this module), or Select says
  that a box of words is not turned.
- **d3 DRAW_KEEP: mend first**: d3-1. Then d3-4 and d3-6, a line each. d3-2, d3-3 and d3-5 are DRAW's own and may wait if
  the changelog says so.
- **d4 DRAW_SVG: in as it is.** (d3-4 is the same fault here, and is best mended once, in what DRAW gives a tool.)
