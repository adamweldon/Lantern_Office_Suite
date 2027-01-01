# Review of 1.24.72: DIALOG_KEYS, MATHLEARN, HELP (used with real keys in Chromium)

- **DIALOG_KEYS: NOT YET.** It takes no key from any tile (0 of 246 compared uses differ, nor any of the sweep below). Mend A and B: both are small, and both cuts below were tried.
- **MATHLEARN: MAY SHIP** once A is mended (A is in DIALOG_KEYS, and a held Enter on a title shows it).
- **HELP: NOT YET.** F and G: two sentences a person would rely on say less, or more, than is so.

Candidate: inner source sha256 06b9ba9e3b9b..., against Lantern 1.24.71, both as file:// pages in the Chromium installed here. Not tried: Firefox, Safari, a phone, a screen reader, a running AI or library.

## What was counted

| What | Uses | Differing from 1.24.71 | Wrong |
|---|---|---|---|
| A tile's own keys after its help was closed (24 scenes, 20 tiles; uses_1_24_71.json) | 246 | 0 | 0 |
| Sweep: 50 tiles, up to 9 fields each, 11 keys a field | 1,507 compared | 59 | 0 |
| Dialogs that are not ours, found by pressing the tiles' buttons (Calculator's History, Constants, f(x); Draw's Palette; Turtle's My programs; Photo's New) | 48 (6 x 8) | 0 | 0 |
| The graphics-card card over an open lesson | 4 | 3 | 3 (B) |
| Help pages: Tab and Shift+Tab | 630 in 45 pages | intended | 0 left the page |
| Lessons and help pages, 1100 and 360 wide | 8,920 in 235 openings | intended | 0 left, 0 not given back |
| Learn Math, 13 levels at 2 widths | 208 | intended | 0 |
| Bad stored values for Learn Math | 36 | | 0 |

The 59 of the sweep, each looked at: a word that opens a lesson is now a Tab stop (intended); a held or second press on "?" no longer stacks help pages (better); Code Lab's file id is random; Chat's address filled itself in later or sooner; Staves is a type-ahead list and follows the clock (1.24.71 differs from itself); where the browser's own stop falls after the last control (on 1.24.71 it moves when Tab is pressed in an open help page; without that the two are the same). Search has other fields in this version; it was not under review.

tests/browser/frame_keys_1271.py was run with the candidate as its argument: ALL FRAME KEYS 1271 (BROWSER) CHECKS PASS (64).

No new error on the page or in the console in any run. (RF Bench gives 16 "reading 'G'" errors in the sweep, the same 16 on 1.24.71: not this work's.)

## Findings

**A. Enter held a little too long opens a lesson and shuts it again.** (DIALOG_KEYS)
Steps: open a lesson with a word in it, Tab to the word, hold Enter until the key repeats. Came: the lesson opens, and the first repeat presses Close, where the caret now is. The same on a title in Learn Math and on "?": open, shut, open, shut until the key is let go (7 repeats seen: 1,0,1,0,1,0,1). Held Space on a word: open while held, shut on letting go. 8 of 8 held Enters, 1 of 1 held Space on a word. 1.24.71: the word and the title could not be opened by a key; "?" held opened 7 help pages on top of each other. Right: one press, one lesson, open. People with a slow or shaking hand hold keys.
Cut (tried, mends all of these): in onKey, first in the branch for Enter and Space: if e.repeat, and the target is a BUTTON inside the dialog on top, and that dialog is ours, preventDefault and return.

**B. Tab is taken from a card that stands over a lesson.** (DIALOG_KEYS)
Steps: with a lesson open, the card "Set the AI aside while I use this" (RESOURCE_PROMPT) comes up; it takes the caret; press Tab. 1.24.71: "Keep both running", then "Open the AI tile". Came: the caret goes to Print in the lesson below, and no Tab returns to the card until the lesson is closed. 3 of 3 tries (the conflict was made with a stand-in for Lantern.resources; no graphics card here). Rare, but it is a key that did its work and now does not.
From reading, not tried: the loading screen (.lw-veil) and "Lantern on this computer" (.ls-veil) are also dialogs over the page that are not .guide-overlay. The Library reader over a lesson was tried: the same as 1.24.71.
Cut (tried): in tab(), when the caret is outside the dialog on top, return if it is inside a [role=dialog] that is not a .guide-overlay.

**C. The caret is lost when the list behind was drawn again.** (DIALOG_KEYS; the same on 1.24.71, so not worse)
Steps: Flashcards, Saved lessons, open a lesson from the list by Enter, change its note, Esc. Came: the caret is on nothing (BODY); the next Tab starts at the top of the page. 1 of 1, and 1 of 1 with an opener taken out by hand. Right: somewhere near. Cut: when the opener has gone and nothing has the caret, put it on the page's main. Where exactly is a choice; it need not hold the version.

**D. In Photo, with a picture open, the help page is not used by the keys.** (Photo's own key handler; the same on 1.24.71)
With the help open: the arrows and Space do not scroll it (End and Page Up do), Space on Close does not close it (Enter and Esc do), and "b" changes the tool of the picture behind. Since the caret now goes onto Close, Space there is the first thing a person tries. Cut: Photo's keydown returns when a .guide-overlay is open, as Draw's does. That is another module: an order of its own.

**E. The Calculator's "?" does not open by Enter or Space.** (CALC; the same on 1.24.71)
The Calculator takes Enter for "=" and Space for the sum wherever the caret is, so none of its buttons answers them. With "?" pressed by the pointer its help page is right. An order of its own.

**F. About, not true as written:** "A tile made in Tile Maker, or a module made active in Forge, can send out what is typed into it."
True of a made tile (a closed frame; its help says what is typed can go out when online). Of a Forge module it says far too little: it runs inside Lantern, and Forge itself warns that it "can reach everything Lantern can: your documents, and the network". Cut: "A tile made in Tile Maker can send out what is typed into it. A module made active in Forge can reach all your documents and send them out."

**G. About, overclaimed:** "Your work saves automatically in this browser, on this device." and "So keep a copy: in Backup choose Export backup file".
- Photo: a new picture, page opened again: gone. It must be saved as a file by hand.
- Tile Maker: what was written in its box, page opened again: gone.
- Deckplate's music is kept, but is not in the backup file (its own help says so). Video keeps the project, not the media (its own help says so).
A person who trusts the two sentences loses these. Cut: after "Export backup file ...", add "Save pictures from Photo, tiles from Tile Maker and videos as files yourself: the backup does not hold them, nor the music in Deckplate."

**H. About, one tip not true (there before):** "Every app has a ? button in the top bar". Five of 50 have none: Learn Math, Astronomy, Geography, Civics, Weather. Cut: "Most apps have".

Not judged: a device voice that works over the internet (some browsers offer them) would be sent the text it reads aloud. About does not name it. None was here to try; a question for the author.

## Held, in the browser

- Three lessons deep by Enter and by Space: Esc closes one each time, and the caret is on the word that opened it, then on the first opener. On 1.24.71 one Esc closed all three.
- Chemistry's element card, and the lesson from it. A lesson over the Calculator's function list.
- Notes (Enter and Space write in its box; Esc closes the lesson, as before) and Print by Enter and Space. Scrolling by arrows, Space, Page Down, End, Home. Ctrl+A and Ctrl+C.
- Writer: a word with data-lesson in a person's own text stays text. What is stored is the same as 1.24.71's, when written, when opened again, and when a lesson is copied into it. (The clipboard does carry tabindex and role from a lesson; Writer's paste drops them.)
- Learn Math: no sideways scroll at 360.
- About, true: the version; where work is; what can lose it; an AI or library on another computer; the copy of the file without documents.

## The test

`python3 tests/browser/review_keys_1272.py <page>` (about 2 minutes). A to G are its KNOWN rows, printed and not failed. On the candidate: ALL REVIEW KEYS CHECKS PASS (42). With the cuts of A and B in a copy: the same, and those two rows say "mended". Until 1.24.72 is built into Lantern_Office_Suite.html, the default page is 1.24.71, and the rows for what is new fail on it.
