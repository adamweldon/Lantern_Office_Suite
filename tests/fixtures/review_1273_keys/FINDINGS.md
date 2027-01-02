- **m1 (DIALOG_KEYS): MAY SHIP WITH THIS CUT**, one condition on one line, for E: `walked = (k === "Tab" || c === 9) && !e.altKey;`. E is the only use found that was right on 1.24.72 and is wrong now, and only where the page is told of Alt+Tab. A is the same as before; its cut is one line and would go well with it.

# Review of 1.24.73, order m1: DIALOG_KEYS

Used with real key presses in the Chromium installed here. Candidate: the merged page (site/index.html, sha256 4f98a498a60c...), against Lantern 1.24.72 (90615ea1e37c...). To know whose a difference was, scenes that differed were also played on 1.24.72 with only the new DIALOG_KEYS put in. The uses and what is right were written first, but the module had been read before them, and the rows for E and for the margin were added after. Not tried: Firefox, Safari, a phone, a screen reader, a real input method (Chromium's own composition commands were used), a real graphics-card card (a stand-in with its class and place), a lesson opened by an answer of the AI (words were put in Chat's page by hand).

## Counted

| | Uses | Differ from 1.24.72 | Right now, wrong before | Right before, wrong now |
|---|---|---|---|---|
| Tiles' own keys, no lesson or help page open (55 scenes in 39 tiles; 45 keys by lot in each of 49 tiles; a made tile in its frame) | 3,080 | 10 by this module, 5 by PLANNER (not this order's) | 10 | 0 |
| 45 kinds of key on 16 places in a lesson and a help page, over 14 tiles | 3,458 | 211 | 175 | 0 |
| The mends (held, modifiers, input method, stacked, Search, Chat, card, redrawn, windows, reading by keys) | 436 | 111 | 106 | 1 (E) |
| **All** | **6,974** | **337** | **291** | **1** |

- The 10: ? by Tab in Deckplate (6; Space played music, now it opens the help), and Enter held with Shift tapped in it on a lesson's button in Farming and Geography (4; it opened and shut, now it is open).
- Two rows of the second line looked worse (Photo, Alt+Left in a lesson moves the layer). They are not: on 1.24.72 a key leaked before it had changed the tool. With the Move tool on both pages it is the same, and belongs to B.
- Of the 211, the other 34 are wrong on both pages, or right on both with only the scroll of the page behind different.
- The Planner's differences are not there with the new DIALOG_KEYS alone. Its keys by lot matched in one run and differed in one key in another.
- What is compared for a tile's own keys: the caret, the text and place in its field, what is open, whether the key was taken, and whether the tile's text, fields and chosen buttons changed. New words that other orders put into a tile are not counted.
- Of the 436, 30 (a plain Esc after the input method's) could not be done on 1.24.72: the lesson was gone.
- tests/browser/frame_keys_1271.py, part keys, on the candidate: ALL CHECKS PASS (56).
- No error on the page in any run.

## Findings

**A. With the caret on nothing, plain keys still reach the tile behind.** (the same on 1.24.72) 3 of 3 tries that could show it.
The goal's words are "pressed in our dialog". After a press on the dialog's heading or its margin the caret is on nothing, and the box hears no key.
- "video: the lesson's heading pressed, then b, Space, s": the tool changes and Snap goes off behind the lesson.
- "deckplate: the lesson's heading pressed, then b, Space, s": the music plays.
- "video: the card gone, caret on nothing, b and s": the same, after the graphics-card card was answered.
How bad: middling. It is the fault this order is about, by one more road. A press on the lesson's text, its scrollbar, Notes or Print keeps the caret in the dialog and is right.
Cut (tried on a copy: all three come right, nothing else of pointer, stacked, card, opened, ime changes), in onKey, before `if (k === "Tab" ...`:
`if (PLAIN.test(k) && !caret() && ours(dialogs().slice(-1)[0])) { e.stopImmediatePropagation(); return; }`
With E's it makes the module 9,949 characters, 49 over its limit: a comment must be shortened.

**B. Keys with Ctrl act on the tile behind and are swallowed.** (the same on 1.24.72, and the goal lets them through) 58 of the uses inside in Photo and Video; 4 more each in Draw and Slides (Ctrl+Z only).
- "video: Ctrl+C of the lesson's text": nothing is copied; Video says "select clips in the Timeline first".
- "photo: Ctrl+P": Photo takes it. In Video Ctrl+R is taken.
- "photo: Ctrl+Z": an edit is undone in the picture behind, unseen.
How bad: middling for Ctrl+C and Ctrl+Z. Ctrl+F, F5 and F12 are free everywhere, and in the other tiles Ctrl+C, P, R and A too. An order of its own.

**C. In the Calculator the caret does not come back to ? after Esc.** (CALC's own Esc; not this module's) 5 rows.
"? by Tab: calc, Enter": the help opens, which is the mend; Esc shuts it, and the caret is on the Calculator. In the 44 other tiles with a ? it is on ?. How bad: small.

**D. The caret put near a redrawn list does not outlive a change of window.** 1 of 1, with a real window (Xvfb).
Its tabindex is taken off at blur, and leaving the window is a blur: coming back, the caret is on nothing. The next Tab still goes to the first tile of that list. How bad: very small, and better than 1.24.72. Not in the replay test (it needs a screen). Cut, if wanted (not tried): at blur, leave it while `D.activeElement === n`.

**E. Alt+Tab counts as walking by Tab.** 1 of 1. RIGHT BEFORE, WRONG NOW.
"calc: ? pressed, help shut by pointer, Alt+Tab heard by the page, Enter is =": Enter opens the help page in place of the sum. Most systems keep Alt+Tab from the page, so few will meet it; here the key was sent to the page. How bad: small. Cut: at the top. Tried with A's.

**F. Space on a button of the graphics-card card is taken by Video and Deckplate.** (those tiles' own; the same on 1.24.72) 2 of 4 tiles. Enter works. How bad: small.

**G. In a tick box, slider, choice or editable text put into a lesson, Video and Photo take keys.** (the same on 1.24.72, and the goal lets them through) 22 uses.
"video, tick box, Space": it is not ticked, the video is played or stopped. How bad: nothing today, for none of the 311 lessons and no help page holds such a thing (counted). It waits for the first that does. Notes is a textarea, and is right.

## Held

- Notes: letters, Space, Enter, arrows, Home, End, Backspace, Ctrl+A, over all 14 tiles.
- One press, one dialog: all six modifiers tapped in a held Enter and a held Space, on ?, a word, a lesson's button and Close: 48 of 48 (1.24.72: see mends.json).
- ? by Tab and by Shift+Tab, pressed and held, Enter and Space: opens one page in 45 of 45 tiles. Pressed by the pointer or by touch, the keys after it are the tile's: Enter is =, Space plays.
- Esc in an unfinished word: 30 of 30 leave the lesson, 1 and 2 deep, in 5 tiles; a plain Esc after it shuts one. An Esc named Process (Windows) too.
- Three open at once over Video, Photo and Deckplate: nothing behind is touched, and the tile has its keys again after.
- The caret near a redrawn list: 16 tiles, Search, and Flashcards' Saved lessons; never main, never Writer's page; no tabindex left.
- Another tab and back, Enter held while the window is left: right.

## Files and the test

uses_1_24_72.json (each scene's keys, and what 1.24.72 did; "mended:" rows are 1.24.73's), inside.json (where the two pages differ inside a dialog), mends.json (each use, what is right, what came).
`python3 tests/browser/review_keys_1273.py <page or root>` (about 20 minutes here with others at work; parts can be named). On the candidate A to C and E to G are KNOWN rows, and it passes. The Planner's keys by lot are left out of the replay, for another order changes that tile.
The line for tests/run_all.js:
`["(1.24.73) A review of a lesson's and a help page's keys, in Chromium with real keys: 3,035 uses of the tiles' own keys as on 1.24.72, each kind of key on each kind of place inside a dialog, and the mends", "python3", ["tests/browser/review_keys_1273.py"], /ALL REVIEW KEYS 1273 CHECKS PASS/, 3600000],`
