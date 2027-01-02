p1 (PHOTO_PROJECT, PHOTO_FILES, PHOTO_MENUS): MAY SHIP WITH THIS CUT (B, D). C is one line and worth taking too.
p2 (PHOTO_KEPT, PHOTO_DOC, PHOTO_TILE): MAY SHIP WITH THIS CUT (A).

Review of 1.24.73's Photo, on the merged candidate's site/index.html against 1.24.72's, in Chromium with real keys, mouse, file
box and downloads. The reviewer read the modules before writing the inputs (the orders' rulings, and the workers' own inputs, were
not read). Replay: `python3 tests/browser/review_photo_1273.py [page or repository root] [round files saved kept menu]`. It needs the
new hooks: on 1.24.72 it cannot run, so what is said of 1.24.72 below was tried by the same hand uses, one by one.

## What holds

- **Round trips: 45 of 45 made pictures and 95 of 95 fixture files** (.psd, .psb, .tif, .jpg of the four earlier reviews; two TIFF
  kinds Lantern never opened are left out) come back with every pixel of every layer, mask, channel, selection and pattern equal,
  every property equal, and the picture as it looks equal; a second save gives the same parts. Among them: all 27 blends, every
  adjustment twice, every style, shape and gradient, nested groups, 1 by 1, 20000 by 1, 120 layers, 15 million pixels in strips.
- **Broken and hostile files: 228 of 229 behave** (refused in plain words with the picture open left alone, or opened and drawn).
  Nothing ran from a name or text, nothing reached storage or the network, no error was thrown. 16 of 16 harmless changes open
  (packed again by another program, PNGs saved again, renamed .zip, parts in another order).
- **"Saved"** follows the saved step through Undo, Redo, another branch, a step fallen off the History, and a change made while
  the file is being written. No other format (7) counts as saved. A project counted as saved in all 31.
- **Kept pictures** come back the same, three at most, the fourth said, through leaving the tile, a stroke, a box or a Free
  Transform under way, and a save still being written.
- **By hand as before:** photo_tile_e2e.py 80 of 80 on both pages; review_photo_1242.py on the candidate: 1451 checks, no failure
  that is not one of its kept ones; on 1.24.72 the same 1451, the same 28 kept rows.
- The File menu is inside the window at 360 and 1280 wide, no row cut, and Back to and Save project run by Tab and Enter alone.

Worse than 1.24.72: 1 use (D).

## Findings

**A. Words still being typed are lost from their picture, and it is called saved: 3 of 3 uses. Bad.** With the Type tool's box open:
- "words" typed on p_red, then File > New (or another picture opened): the words land on the NEW picture when a tool is next
  chosen or the picture clicked; p_red, if it had no other change, is not kept and nothing is said.
- File > Save project: "Saved p_red.lphoto", no star; the words are in neither the file nor the picture.
- File > Save (.psd): "Saved p_red.psd", the same.
1.24.72 does all three that it can (it has no project). It is the one case left where work goes without a word, which is what p2 is for.
Cut, tried on a copy (all three come right; the workers' two tests and photo_tile_e2e.py still pass):
- PHOTO_TILE, beside notSaved: `function settle() { var t = T.byId[S.tool]; if (S.view && t && t.id === "type" && t.leave) t.leave(api); } api.settle = settle;`
- first line of openDoc: `if (S.d && S.d !== d) settle();`
- PHOTO_MENUS, first in save(): `if (api.settle) api.settle();`

**B. A .psd that lost something is still called saved, with no note: 7 of 18 kinds of loss tried. Middling.** The other 11 (words,
shape, fill, style, adjustment, channel, guide, path ...) are told truly; 1.24.72 called all 18 saved. The 7:
- "Lock" ticked in the Layers panel: gone when the .psd is opened. Also a layer locked whole (no button sets it).
- fill opacity 50%: comes back as opacity 50%, fill 100% (it looks the same; no button sets it).
- a selection, soft or not: gone. A pattern defined: gone.
- Levels with a gamma of 1.234: 1.23. 72.27 ppi: 72. (Rounding; not worth a word.)
Cut, tried (the first five come right): in save() of PHOTO_MENUS, after `|| !!d.path`:
`|| !!d.sel || !!d.pattern || d.layers.some(function (l) { return l.locked || l.lockAlpha || l.fill !== 1; })`.
Whether a selection left standing should keep a .psd from counting as saved is a choice; without `!!d.sel` the rest still holds.

**C. A file can stop the page: 1 of 229. Small (only a forged file).** A polygon with "sides": 1000000000 draws for ever; with
30000000 the tab ran out of memory and closed, and what was kept went with it. The tool's own limit is 100 sides. Cut, tried, in check() of PHOTO_PROJECT:
`need(k !== "shape" || !(l.shape.sides > 1000), of + " has too many sides");`
Not replayed: a project said to be 20000 by 12000 closed the tab on this 8 GB computer, which others were using. New and .psd
allow such a size too; whether 1.24.72 closes the same way was not tried.

**D. "finish the stroke first, then save", and there is no stroke: 1 of 1. Small, new.** Ctrl+U, move a slider, leave Photo with the
box open, come back: the box is gone, its preview stays, and File > Save project is refused with that line until something else is
done. 1.24.72 and the candidate both save a .psd there and leave the star. Cut, tried: in mount() of PHOTO_TILE, before build():
`if (S.d && S.d.open) D.cancel(S.d);`

**E. The star does not come after a stroke: 1 of 1. Small, older.** "p_red - 200 x 150" stays without its " *" until the next command.
The star is the only sign a person has of "not saved". Cut, tried: the line that writes S.title, as a function called by after() and by the listener in openDoc.

**F. Nothing says a kept picture goes when the page is closed.** A reload asks in the browser's own words (also when only a kept
picture is unsaved); afterwards the kept ones are gone, as ordered. "brings it back" alone may be read as for good. Words for the
director: "... brings it back, until this page is closed".

## What a project does not keep

The History and what could be undone; the camera's details (File Info says "No camera details in this file" of a project made from
a photo that had them); what Reselect would bring back; the Ruler's line; Quick Mask being on; zoom and tool. Words are kept
as words, not as pixels: on a computer without their font they are drawn in another (picture.png shows them as they were).

## As ordered, and worth knowing

- A picture that comes back has its first step and its last three: six strokes, and Undo goes from the third last to the opening.
- Two opens, a good file and then a broken one: neither opens, and only the broken one is spoken of (1.24.72 opened the good one).
- A .lphoto that is not a zip at all is said to be "cut short".
- Four pictures of 12 million pixels, two layers each, three of them kept: the tab grew from 262 to 1480 MB.

For the director's eye: file_menu_360.png, file_menu_1280.png, status_line_360.png, status_line_1280.png (a long name),
status_psd_lost_360.png, status_psd_lost_1280.png.

## For tests/run_all.js

  ["The review of Photo's project file, of what counts as saved and of the pictures kept (1.24.73): round trips value for value, broken and hostile files, real keys; rows known wrong are marked by letter", "python3", ["tests/browser/review_photo_1273.py"], /ALL PHOTO REVIEW 1\.24\.73 CHECKS PASS/, 1800000],
