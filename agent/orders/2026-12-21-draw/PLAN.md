# Draw against Visio and draw.io, 2026-12-21: the sub-lead's plan (for 1.24.65)

Four orders, five new small modules. One existing module, DRAW (22,850 characters), is edited, by d1 only and only by
adding. No two orders own the same module, and none owns one of the restore job's (STORAGE, BACKUP, DELETE_UNDO,
RESTORE_CORE). The sheet is `agent/tiles/draw.md`. Every tool is by hand only and owes the Draw door.

## What Draw offers (1.24.64)

- `Lantern.drawTools`: `{label, title, run(api)}`, a button after Redo. api: `getStyle, setStyle, add(shape), scene()`
  (the live list), `persist, render, canvas`.
- `Lantern.drawModes`: `{id, name, grid, hint, symbols}`; a symbol's `make(x, y, colour, size)` returns one shape, or
  null for none; `ask: true` means no faint preview. Each placed symbol is one step of Undo.
- `Lantern.drawDocs.open(shapes, title)`: the drawing on the canvas goes to `draw.scene.prev`.
- Undo knows only what went through `add`, the Eraser, Clear and Restore. **Nothing a tool does to a shape already
  drawn can be undone.** So Select needs DRAW edited. The other way was a second Undo in the module; pressed after
  Select had ended, Draw's Undo would then have taken away the last shape drawn and not the move. Refused.

## Shared details

- **DRAW's three additions (d1)**: `api.replace(list)`, `api.grid()`, `api.tool(name, words)`; and a symbol's
  `upright: true` (not turned by Turn). Only DRAW_SELECT uses the first three; only DRAW_DIAGRAM the last.
- d2 can land without d1: a box placed while Turn is at 90 then has its lines side by side. If d1 is taken out, take
  d2 out or say so in the changelog. Its own check does not test this; d1's does, with a symbol of its own, and the
  probe does with both.
- Button order: Palette, Select, My drawings, Print, Save SVG. The mode is last in the pulldown.
- Ids: `dr-sel*` (d1), `dr-keep*` (d3). Store key: `draw.kept` (d3). On `Lantern`: `drawMoves` (d1), `drawSvg` (d4).
- The foreman refuses a stub whose `exports` names a dotted name (`Lantern.drawMoves`: "does not define it at the top
  level"), so every `create` entry here has `exports: []` and names what it adds in its `boundary`.

## The orders

The goals in full are in `plan.json` (every sentence, id and limit). In short:

- **d1** (opus) DRAW, DRAW_MOVES, DRAW_SELECT. `tests/browser/draw_select_1265.py`.
- **d2** (sonnet) DRAW_DIAGRAM. `tests/browser/draw_diagram_1265.py`.
- **d3** (sonnet) DRAW_KEEP. `tests/browser/draw_keep_1265.py`.
- **d4** (sonnet) DRAW_SVG. `tests/browser/draw_svg_1265.py`.

## The checks, and what was run

| Check | On 1.24.64 | On the stand-in |
|---|---|---|
| draw_select_1265.py | 54 fail, 5 pass | 60 of 60 |
| draw_diagram_1265.py | 53 fail, 3 pass | 57 of 57 |
| draw_keep_1265.py | 27 fail, 3 pass | 31 of 31 |
| draw_svg_1265.py | 18 fail, 2 pass | 21 of 21 |

What passes on 1.24.64 is what holds today: the hold row (a drawing opened unchanged, Line, Undo, Redo, the Eraser,
Ctrl+Z, a right-click, reopening, Save PNG), no page error, and in d1's two rows more (another symbol still turned;
"...and Redo moves it again", which passes there only because nothing had moved). Every other row fails because the
button, the mode or the function is not there. (A check stops counting rows it cannot reach, so the totals differ.)

The stand-ins were throw-away modules in the sub-lead's scratch folder, to prove the checks can pass; nobody is given
them. On all four together: the four checks, structure, regex_quotes (0), pc_compat, draw_symbols (33), hydraulic (30),
pneumatic (75), control (41), ai_actions (105), boot_tour, compose_app (47), compose_isolation (32) and the split replay
against old_1.24.63.json (IDENTICAL; its note lists the two new names) passed. boot_tour, compose_app and the split
replay ran before the last change to d1's stand-in (`api.tool` in place of a plain pen); the rest after it. In a scratch
copy the foreman accepted this plan (`plan`, `start`: the page with the stubs behaves as before) and `check` d1 to d4
passed with the stand-ins; `integrate` was not run. d1's and d3's checks also
passed on top of the restore job's own stand-in. The probe section `draw_tools` ran twice on 1.24.64 (every fact
empty) and twice on the four together (the facts it expects), the same each time, and left the stored drawing as it was.

Not run: the whole `npm test`; any browser but Chromium; any phone in the hand.

Things the checks found in the stand-ins, which a worker may meet too: words above the canvas that wrap to a second
line move the canvas under the finger (hence the fixed two lines); a drag past the canvas's edge is lost unless mousemove
is heard on window; `dominant-baseline` puts words a pixel off and other programs ignore it.

## What a reviewer should try to break

d1 changes what a person drew, so it wants a reviewer (opus) before it lands; d2 and d3 by the same hand if there is time.

- **d1**: long mixed runs of draw, move, Undo, Redo, erase, Clear, Restore previous drawing, move again: after undoing
  everything the drawing must be the first one, shape for shape. A drawing the AI made, opened and moved. Shapes one
  over another, a hollow one round a filled one, a shape of no width, a drawing of 2,000 strokes. A second finger on the
  canvas. A right-click in the middle of a drag. Leaving Draw with Select on, and coming back. The window narrowed with
  something selected. Save PNG during Select. A symbol with ends off the middle (Ground, Cylinder) turned four times on the grid.
- **d2**: 200 letters without a space (does it end, how tall is it), Arabic and Hebrew, emoji, a box at the canvas's
  edge, the white colour chosen, Turn then a box with d1 cut out.
- **d3**: names that differ only by accents, `__proto__` as a name, two pages open at once, a store already full, a kept
  drawing larger than the canvas it is opened on (DRAW's `fit` makes it smaller, and keeping it again keeps the smaller
  one: known), the dialog left open while the browser's Back button is pressed.
- **d4**: half a surrogate pair in a Label, a drawing partly off the canvas, 5,000 strokes, opacity 0, printing from
  Firefox, the file opened in Inkscape or draw.io.

## Known, and left

- Turn on a finished box of several lines turns the places of its lines but keeps the words upright (DRAW_SHAPES.turn),
  so they run together: Undo. DRAW_SHAPES was not opened tonight.
- `drawDocs.open` says "Made for you: NAME" of a drawing the person kept: DRAW's own words, left.
- The Draw guide does not name the new tools; a guide section moves the AI's search. Owed.

## For Adam to look at

The toolbar has four more buttons (two rows on a laptop); the Select bar; how a flow chart looks on paper; whether Select
should come before the Pen.
