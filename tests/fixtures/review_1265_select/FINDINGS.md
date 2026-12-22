# Review of order d1 (Draw's Select), 1.24.65 in the making, 2026-12-21

By a reviewer who did not write it and was not shown its writer's reasoning. The candidate is `src/lantern.inner.html`
with sha256 `caa72f51...`; the version before is `origin/lantern-1.24.64`. Chromium only (Playwright), mouse, CDP touch
and keyboard; no phone, tablet or stylus in the hand; no other browser.

- `inputs.json`: the inputs. `untouched_1.24.64.json`: what 1.24.64 itself stored after each step of the runs in which
  Select is never touched.
- `python3 tests/browser/review_select_1265.py` replays them (about 100 seconds): 220 rows, 216 right, 4 wrong.

## What was tried, and held

- **Select never touched**: 344 steps (every symbol of the four older modes with Turn and R, every tool, colours,
  widths, Palette, Eraser, right-click, Curve finished and cancelled, Clear, a drawing made for you, Restore, reopening).
  The store is the same to the byte after every step. By hand, on both versions side by side, so were the picture
  (every pixel), the hint and the lit tool.
- **34 rows of hand shapes (17, off and on the grid), 93 symbols, 8 drawings from MAKE lines**: each selected, dragged,
  turned four times, made bigger and smaller, copied, put in front and behind, deleted, then all undone and redone. Held
  against arithmetic of the reviewer's own.
- **6 long mixed runs** (36 more by hand): everything undone and redone, each state the same to the byte.
- **Beside a drag**: a right-click, Escape, Ctrl+Z, leaving the tile, a second finger, touchcancel, a pen.
- The keyboard alone; dialogs open over Draw; Save PNG with a selection (the same file); Clear and Clear refused;
  Restore; 2,000 strokes; a drawing too big to keep; a narrowed window; tools after Select drawing to the byte what they
  draw without it.
- **By hand**: 17 shapes saved by 1.24.64 opened in the candidate and 17 changed and saved by the candidate opened in
  1.24.64: the same store and the same picture both ways.

## Findings (each is a failing row)

1. **Turn and Smaller can take a shape out of sight** (new). A filled beam, 400 by 30, is dragged over the right edge
   until 29 px of it show. Turn: the nearest part is 156 px off the paper. Or Smaller three times: 68 px off. The words
   are "Turned a quarter turn." and "Smaller.", and nothing is to be seen. A drag never does this (10 px stay). It
   should end with some of it in sight. Undo, or an arrow key while it is still selected, brings it back. Tried in
   scratch: the result put through `drawMoves.clamp` with a move of 0 in both directions; both rows then pass.
2. **An arrow key held down uses up Undo** (new). Each repeat is one step, and Draw keeps 300. A rectangle is drawn, a
   shape is selected, the arrow is held for 320 repeats (about ten seconds): after every Undo the shape stands 20 px
   from where it was and the rectangle can no longer be undone. A hold of two seconds already takes some sixty Undos.
   One hold should be one step (or few). The order's own words ask for one step a change, so this is the order's to
   settle too. No mend was tried.
3. **Redo after Restore previous drawing** (the same fault is in 1.24.64; Select is a new way to it). Restore previous
   drawing, draw a line, move the line with Select, Undo three times, Redo three times: after the first Redo the line
   is already there, and after the second it is there twice, one over the other, and so stored. On 1.24.64 the same
   with Clear in place of the move. DRAW's Restore keeps the live list as the step's `after`: `scene = prev` should be
   `scene = prev.slice()`. Tried in scratch: the row then passes.

(Finding 1 is two rows.)

## Seen, and not made rows (the order does not say, or it is small)

- Turn on a label or a single dot changes nothing and still says "Turned a quarter turn."; Bigger on a dot says "That
  is as big as it goes."
- A circle whose middle is on a half pixel shifts by 1 px at each Turn when it is chosen anew each time (8 px after
  eight); turned four times in a row it comes back.
- Copy of a shape already pushed as far as it goes into the lower right corner lies exactly on the first one.
- Shift with a frame begins a new selection, where most programs add to it; Shift and a click on empty paper lets all go.
- On a phone the buttons above the canvas take 46 px more than in 1.24.64 (all of 1.24.65's new buttons together, not
  Select alone); the Select bar takes a further 222 px while it is open. On a 1366 px window nothing moves until Select
  is pressed.

## Verdict

**Mend first**: 1 (in DRAW_SELECT), 2 (in DRAW_SELECT, or the order says it stays), 3 (one word in DRAW). They are
small. None of them spoils a drawing by an ordinary act, and nothing a person does without Select has changed. If there
is no time for the mends, that is an argument for "in, with the three said in the changelog", not for "take out".
