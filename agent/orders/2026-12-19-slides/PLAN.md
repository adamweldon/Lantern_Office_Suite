# Slides against PowerPoint and Google Slides, 2026-12-19: the sub-lead's plan

Four orders, each ONE new small module on hooks SLIDES already exports. No order edits SLIDES or any other existing
module. Every tool is **by hand only, owing its door**: Slides has no door (`agent/DOORS.md`), so the AI cannot reach
any of them; each module's header says so. None reads, mends or fills a model's line or a document's text, so none
needs a reviewer by CLAUDE.md's rule (the lead may still want a second hand on the event rules of p3).

## What was read

CLAUDE.md (all), LANTERN_LEAD.md ("The standing work", "Scale"), tools/PLAYBOOK.md section 2 ("The loop", "Write
the plan"), agent/tiles/slides.md (whole, with its Candidates), agent/orders/2026-12-18-writer/ (PLAN.md, plan.json,
probe_lines.txt, run_all_lines.txt), tests/browser/writer_tools_harness.py and writer_symbols.py; in
src/lantern.inner.html the header's hook list (L45-55), SLIDES (L3240-3617, whole), SLIDES_EDIT, SLIDES_THEMES,
SLIDES_TIMER, SLIDES_EXPORT's deck tools, SLIDES_PPTX's, STYLES' `.present`, `.pnav`, `.pclose`, `.guide-overlay`,
`.guide-panel` lines (L491-541), `Lantern.el` (L222), `Lantern.confirmDel` (L771), `Lantern.store` (L621-716);
foreman.probe.js's helpers and its writer_tools section; tests/run_all.js's Slides and Writer lines; the foreman's
contract cards for SLIDES, SLIDES_EDIT, SLIDES_THEMES, SLIDES_TIMER.

## The hooks as they are (1.24.62)

- **`Lantern.slideDeckTools`** (rendered by `editView`, L3510): `{label, title, run(api)}`, a button on the deck
  toolbar in module order (today: Theme, Save .html, Outline .txt, Print handout, Save .pptx). `api` is `toolApi()`
  (L3321): `{doc, index, slide(), body(), go(i), save, renderAll, renderMain, present}`. `doc` is the live deck;
  `index` is a snapshot of the shown slide when the button was pressed; `go(i)` clamps, sets the shown slide and
  calls `renderAll` (strip and editor); `save()` stores at once (`opened = ""; save()`). There is **no undo** of a
  slide move or delete in SLIDES (only the browser's undo inside text; Ctrl+Z outside text is blocked by
  `undoGuard`, L3524, which only prevents the default and lets other listeners run).
- **`Lantern.slidePresentHooks`** (L3453): `fn({el, doc, index, count})` after each `paint()`, each in try/catch.
  `present()` (L3428) makes one `presentEl` a show, fixed, z-index 100; `paint()` empties it and re-adds `.pslide`,
  `.pnav` ("3 / 12 \u00b7 help", bottom right), `.pclose` (top right, z-index 2) before the hooks run. Present's
  keys (L3475): Escape; ArrowRight, Space, PageDown, Enter; ArrowLeft, PageUp, Backspace; others are left alone. A
  click on `presentEl` steps (left third back on touch); a swipe over 50 px steps. `i` is private. No `save` reaches
  a hook.
- What that decides: a present tool redraws itself after every paint and keeps its state in its own closure, keyed
  to the show's element (as SLIDES_TIMER keys its clock); its own elements stop `click`, `touchstart`, `touchend`
  so Present's tap and swipe never see them; it listens for keys Present does not take; and it writes nothing on
  the deck (a hook cannot save it). All four candidates fit without a SLIDES edit: **no swap**.
- Found on the way: `api.go(n); api.present()` from a deck tool starts the show at slide n (present starts at
  `cur`). The sheet's "go to slide N ... needs SLIDES edited" is true only of a jump during the show.

## Shared details

`PRESENT_SPEC.md` fixes everything the three present modules share: the bar `#sp-bar` (top left, z-index 6) with
the two helpers each copies, the buttons in order (Notes 10, Black 20, White 30, Pointer 40, Progress 50), their
ids, titles and keys (S; B or .; W or ,; L; G), the keydown rule (one listener a module a show, after Present's;
no Ctrl/Cmd/Alt, no repeat), what a new show and a change of slide do to each state, the z-order (pointer 1, \u2715
2, progress 3, notes 4, bar 6, blank 7) and what shows when two are on. Module order (the `create` stubs, each a
comment only, `exports: []`): SLIDES_SORTER, SLIDES_PRESENT_NOTES, SLIDES_PRESENT_SCREEN, SLIDES_PRESENT_PROGRESS,
after SLIDES_TIMER and before SLIDES_EXPORT, so the Sorter button stands right after Theme.

## The orders

- **p1 SLIDES_SORTER** (sonnet, ~6,000 chars): the deck tool "Sorter" opens `#sl-sorter` (a `guide-overlay`, as
  Theme's): a card a slide (number and title, picture, the body's first 90 characters, a Notes mark), and on each
  Move earlier, Move later, Duplicate, Delete. Each change stored at once, the strip and the editor following, a
  sentence said. Delete uses `Lantern.confirmDel` (Slides' own confirm) and keeps one slide. Slides has no Undo for
  this, so the sorter keeps its own while it is open (references, not copies: pictures are large), by the button
  and Ctrl+Z. A copy that does not fit in storage is taken back and said. No hide mark (needs SLIDES' Present and
  the handout edited). `tests/browser/slides_sorter.py`: 33 of 38 fail on 1.24.62 (it ran to its end); 38 of 38 on
  the stand-in.
- **p2 SLIDES_PRESENT_NOTES** (sonnet, ~4,000): S and the Notes button show the slide's notes as a strip above the
  number line, as text, "No notes for this slide." where none; off at the start of every show and never stored
  (the honest limit, said in the tooltip: on a shared or mirrored screen the audience sees it).
  `tests/browser/slides_present_notes.py`: 19 of 30 fail; 30 of 30 alone, 32 of 32 with p3 in the page.
- **p3 SLIDES_PRESENT_SCREEN** (sonnet, ~5,700): black and white screen (B, W, and . and , as remote clickers send)
  over everything, back by the same key or a tap without moving, off at a step; a pointer (L) whose red dot follows
  the mouse or a finger while held, with taps and swipes not moving the show while it is on, under the \u2715.
  `tests/browser/slides_present_screen.py`: 31 of 39 fail; 39 of 39.
- **p4 SLIDES_PRESENT_PROGRESS** (sonnet, ~3,800): G and the Progress button; a 4 px bar at the bottom edge in the
  deck's accent, "Slide N of M". **Remembered on the device** (`Lantern.store` key `slides.progress`), not on the
  deck: it is the presenter's choice for a screen and a room, not part of what the deck says; a hook has no save (a
  deck written there would be stored only on leaving and would jump to the top of the library with a new date);
  and nothing prints or exports it. The "3 / 12" the lead named is already Present's own `.pnav`: p4 adds no second
  number. `tests/browser/slides_present_progress.py`: 18 of 26 fail; 26 of 26.

How each failed on the untouched page: run as `python3 tests/browser/<check>.py` (default `src/lantern.inner.html`,
1.24.62); every check of a tool's button, element or effect fails, the "cut out" check fails with "not in the file",
and what passes is what holds today (Present starts, its keys, no page error). The stand-ins were throw-away modules
in the sub-lead's scratch folder, written to the spec to prove the checks can pass; they are given to nobody.

The checks share `tests/browser/slides_tools_harness.py` (built on writer_tools_harness.py: the candidate served
from a folder of its own, a real Chromium, a deck put in the store and opened, real clicks, keys, taps and CDP
touches, the element under a point, z-index, the page with the module cut out, the Slides guide compared, a Pixel
5). Each runs in 10 to 15 seconds.

The probe key `slides_tools` (`probe_lines.txt`): the sorter's button, a move and its Undo read from the store, the
bar's five ids in order, and one fact each of S, B, L and G pressed twice (keys sent to the page), then the right
arrow and Escape; in a deck of its own that it deletes, the device's progress choice and the hash put back. Tried
twice in Chromium on 1.24.62 (7 held failures, the same facts both times) and on the four stand-ins together (no
failure, the same both times; nothing left behind).

## What changes for `npm test`

With the four stand-ins together in a scratch copy: structure, regex_quotes (0), pc_compat, slides_audit (11), pptx
(29), ai_make_docs (90), boot_tour, compose_app (47), compose_isolation (32) and the split replay against
old_1.24.62.json (IDENTICAL) passed. No suite counts deck tools or present hooks (tests/pptx.js finds Save .pptx by
its label). `tests/fixtures/foreman_probe.json` gains the `slides_tools` key and is kept again with
`node tests/foreman_probe.js --keep` when this lands. The five new test files must be `git add`ed (the Lantern.zip
suite compares git's files with the folder's). Not run here: the whole `npm test`, `node tools/foreman.mjs plan` on
this fragment (it writes .foreman/, which is not mine), tests/browser/slides_pptx.py (needs the built site).

## For the lead

- SLIDES_EDIT's Notes dialog says "Notes are private: the audience never sees them when you present." With p2 that
  is true only while the strip is off. A one-sentence edit of SLIDES_EDIT (not owned tonight) would make it "...
  unless you turn on Notes (S) in the show". Yours to order now or later.
- How the bar of five buttons looks on a projector (always shown, top left, wrapping to two rows on a phone) is
  Adam's to judge: list it in the report. A bar that hides after a few seconds without the mouse would be a later,
  small change to all three present modules.
- The keys are from memory of the products, not read (CLAUDE.md, "Right before more", for claims): B, W, ".", ","
  (PowerPoint and remote clickers), L (Google Slides' laser); N and P left alone as PowerPoint's next and previous.

## Left out tonight, and why

- **A hide mark** on a slide: needs SLIDES' `step` and SLIDES_EXPORT's handout edited.
- **Drag to reorder, cut and paste of slides**: the buttons do the same by touch and keyboard; drag in a grid with
  touch is a larger module, and two ways of moving are more to test than one.
- **Go to slide N during the show**: `i` is private to `present()`. Starting the show at slide N is possible
  without an edit (above), a small later deck tool.
- **Presenter view on a second screen**: one window; the strip is the nearest, said honestly.
- **Auto-advance and loop**: fits a module (the sheet's candidate 7); the lead's four came first; next in line.
