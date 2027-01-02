# Photo: the Photo half of 1.25.0's order `media`, ruled (for 1.24.73)

Sub-lead's ruling, 2027-01-01, on 1.24.72. `agent/drafts/lantern-1.25.0/` is data; nothing is copied from it. Two orders, one wave, no shared
module (`orders.json`, accepted by `foreman plan`; checks in `tests/browser/*_1273.py`, `probe-photo.js`, `run_all-lines.txt`).

| order | title | owns (characters today) | model |
|---|---|---|---|
| p1 | A picture kept as a project: File > Save project (.lphoto) | PHOTO_PROJECT (new), PHOTO_FILES (17,222), PHOTO_MENUS (27,921) | opus, review |
| p2 | A picture with changes never lost by opening another | PHOTO_KEPT (new), PHOTO_DOC (10,724), PHOTO_TILE (24,862) | opus, review |

Both are heavy only for what must be read: a handful of lines changes in each old module, the rest is in the new ones. Each can be dropped: without p2
a project is opened by dropping it on the start page, not through the file picker; without p1 what is kept is said, but the File menu has no way back to it
(so do not ship p2 alone).

## What 1.24.72 does (run in Chromium)

- Words, shapes, fills and layer styles can be changed again only until the page is closed: the one layered file Photo saves, a .psd, makes them pixels
  and leaves some adjustments out. It says so after saving, and then counts the picture as saved all the same.
- **Open, New, Merge Exposures, or a picture from another tile: the one being worked on is gone, without a word.**
- A change undone leaves the picture "not saved"; after a save, Undo leaves it "saved".
- Undo of Image Size leaves the new resolution. A slow file asked for first takes the place of the quick one asked for last.
- A paste that cannot be read is an unhandled error; a .psd save that fails half way can leave a layer without its mask.

## Why 1.25.0's page stopped the Photo suites

It asked "Discard unsaved changes?" in a window (`window.confirm`) each time a picture was opened over a changed one. The suites open picture after
picture over changed ones, and a test browser answers Cancel: the next picture never came, and each section waited until its time ran out. Ctrl+S and groups
were not at fault. Tried here: its five Photo modules put into today's page, `photo_tile_e2e.py` times out; with that one question answered Yes, all 80 checks
pass. A person would meet the same question at every second picture, and one wrong tap loses the work. So p2 asks nothing and keeps the picture.

## The table

| # | 1.25.0's change | ruling | why |
|---|---|---|---|
| 1 | PHOTO_PROJECT: a project file that keeps every layer editable | IN MENDED (p1) | The thing a person would miss most. The file is another: see 2. |
| 2 | Its format: an own signature, JSON, raw uncompressed pixels | OUT, replaced (p1) | A plain zip with PNGs in it: any program, in any year, gets the pictures out. 12 megapixels in four layers was 67 MB (raw: 192). PNG gives back every colour at every alpha exactly (Chromium, all 256 alphas). |
| 3 | Limits: 25 megapixels an image, 64 in all | OUT | It refuses to save what Photo can hold: a 12-megapixel photo with six layers. Lantern's zip reader opens no part over 64 MB, so a big layer goes in as strips. |
| 4 | A damaged file refused before the open picture is replaced | IN MENDED (p1) | In words that name the layer. A newer version is said to be newer. |
| 5 | EXIF, History and caches left out | IN (p1) | "Nothing you save carries the camera's details" stays true. |
| 6 | fileKind, save and open wired into PHOTO_FILES | IN MENDED (p1) | As a hook (`fileKinds`) any module can use. |
| 7 | The menu item, Ctrl+Shift+S | IN MENDED (p1) | By a hook (`menuMore`). PHOTO_MENUS is the biggest of the family. |
| 8 | A .psd never counts as saved | IN MENDED (p1) | It does when it kept everything; when it did not, the line says Save project. |
| 9 | "Check Downloads for ..." in place of "Saved ..." | OUT | Said the same everywhere else in Lantern. |
| 10 | The download's address kept 30 s, not 0.4 s | IN (p1) | A slow stick. |
| 11 | Export box's note reworded | OUT | The line after saving says it, when it is so. |
| 12 | The mask put back if drawing fails while saving | IN (p1) | |
| 13 | Saved or not by the History step (`markSaved`) | IN MENDED (p2) | And the step the save was made from, not the last one. |
| 14 | "Discard unsaved changes?" before another picture | OUT, replaced (p2) | Above. The picture is kept: File > Back to "N" (not saved). Three, made light, until the page is closed. |
| 15 | Undo brings the resolution back | IN (p2) | |
| 16 | Define Pattern a step of History; undone by Undo | OUT | It changes no pixel (nor is it a step today). The pattern is in the project. |
| 17 | The picture asked for last is the one that opens | IN MENDED (p2) | Its rule also dropped the first of two pictures placed quickly. |
| 18 | A picture read while a box is open is dropped | LATER | It was dropped without a word. Rare; today the box then acts on the new picture. |
| 19 | Merged and pasted pictures count as not saved | IN (p2) | They are nowhere else. |
| 20 | Closing asks also in a stroke, and for 19 | IN (p2) | And while a picture is kept. |
| 21 | A paste that cannot be read says so; not put into another picture | IN (p2) | |
| 22 | If the screen cannot be built, the old picture comes back | OUT | Nothing found that makes it fail; a project is drawn once before it is shown. |
| 23 | The picker takes .lphoto | IN MENDED (p2) | From the hook. |
| 24 | "Open a picture or project", the drop text | OUT | How the start page reads is Adam's. The picker takes both. |
| 25 | Menu CSS without `gap` | OUT | For a very old browser; the rest of the tile uses `gap` too. |
| 26 | The menu bar's listener on the page taken off | LATER | One small listener stays for each picture opened. No harm seen. |
| 27 | GUIDE_PHOTO: "Keep editing later"; Open and save reworded | LATER | Help pages are in the index the AI reads: with the other help pages (rows 18 and 19 of `2026-12-31-discovery`). Today's text stays true. |

15 rows are in, whole or mended; 2 out and replaced by another way to the same end (2, 14); 7 out; 3 later. PDF_VIEW and GUIDE_PDF are the next job.

## Ask Adam (nothing blocks)

1. **Ctrl+S in Photo:** it saves the .psd, as now. Should it save the project instead? (Recommended: leave it; the line tells a person when the .psd lost something.)
2. **To look at,** on the laptop and a phone: the File menu with "Save project (.lphoto: all stays editable)" and "Back to ... (not saved)", and the line under the picture.
3. **To try:** save a project on one device and open it on another. Words are drawn with the fonts of the device that opens them.

## Doors

The AI has no Photo door yet, neither to look nor to change (`agent/DOORS.md`, the Photo row), so none is built for these two. Owed, when that door is
made: `LOOK: photo` should also say that a picture is kept aside or not saved. Saving and bringing back stay with the person's hands.

## For the reviewers (who have not seen the code)

- **p1.** Make pictures a person makes, with every menu of the tile, save, open: is one pixel or one setting other? Right ones above all: a poster with words in
  three alphabets; 40 layers; nested groups, clipped and masked; a layer bigger than the canvas; every adjustment and every style; 30 megapixels. Then projects spoiled by hand in ways the twenty do
  not have: does one open wrong, hang, or show an error in the browser's own words? Save a .psd of each: is "saved" ever said of a picture that lost something the line does not say?
- **p2.** Work as people do, quickly and in any order: open, edit, open, New, merge, paste, Undo, Save, Back to, another tile and back, a box open, a Free
  Transform, Quick Mask, a stroke. Is a change ever lost without being said? Does the star or the closing question ever say the wrong thing? On a phone: does three times 12 megapixels hold?

## Records

- Both tests were run on the untouched 1.24.72: project FAILS 41 of 45 (no item, no format, no hook); kept FAILS 20 of 23, 1 more skipped (pictures lost,
  nothing kept). The six that pass are the four "hold" rows and two that the new code must not break.
- A throwaway build of the two in scratch (not kept, not for the workers) passes both tests and the probe, `photo_tile_e2e.py` (80 checks) and the whole
  `review_photo_1242.py` (1,451 checks, PHOTO REVIEWS PASS; on the build before big layers went in as strips, the one thing changed after).
  `npm test` was not run, nor the throwaway build on a phone.
- Of the same build: 12 megapixels in four layers, 67 MB, 4.6 s to save and 3 s to open, on this machine with other work going on.
- **The tests are Python and in `tests/browser/`, not `tests/*.js`:** jsdom has no canvas.
- **Move:** `tests/fixtures/foreman_probe.json` (one new key, `photo_1273`, 4 parts). **Do not move:** the index, LESSONS, TILES, the prompts, the Chat replay. No help page, lesson or line for the AI is touched.
- A trap met: Lantern.zip is defined later in the page than Photo. A module that looks for it at load registers nothing.

## Photo modules over 10,000 characters

21 of the 52, with GUIDE_PHOTO: MENUS 27,921; TILE 24,862; PANELS 21,434; TOOLS_MAKE 18,200; ADJ_UI 18,179; PSD_READ 17,241; FILES 17,222; TOOLS_RETOUCH 14,251; OPS_LAYER 13,831; TOOLS_SEL
13,178; TIFF 13,061; OPS_IMAGE 12,604; BRUSH 12,538; COMPOSITE 12,426; GUIDE_PHOTO 12,245; GROUPS 12,130; DOC 10,724; TRANSFORM_UI 10,691; FX 10,298; ADJ_COLOR 10,177; DIALOGS 10,151.
(The two hooks let the next thing for a Photo menu or file be a module of its own.)
