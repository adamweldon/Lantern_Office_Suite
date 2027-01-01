- **DIALOG_KEYS: MAY SHIP.** Nothing a person was found to do is worse than on 1.24.71. C and D are leaks in mend A; the cut for C is one call and should go in with it.
- **About (tile Help, module HELP): NOT YET.** E and F: two sentences are short of what is so, and a person who trusts them can lose work, or send out a document they did not attach.

# Second review of 1.24.72: DIALOG_KEYS after mends A and B, and About

Used with real key presses in the Chromium installed here, candidate w2 against Lantern 1.24.71, both as file:// pages. The uses were planned before the first review was read. Not tried: Firefox, Safari, a phone, a screen reader, a running AI (a stand-in answered), a real graphics-card card (a stand-in with its class and place).

## Counted

| | Uses | Differ from 1.24.71 | Wrong on the candidate |
|---|---|---|---|
| All uses (2,055 key presses) | 233 | 96 | 12 (8 keys, 4 About) |
| Right on 1.24.71 and wrong now | | | 0 |
| Wrong on both, but another way | | | 2 (C in Code Lab, D) |

Of the other 94 that differ, 93 are right now and were not, and one is only noted (the opener gone: the caret is on nothing, where 1.24.71 had it on a button of the page behind).

Held: typing after a dialog closed in 10 boxes (Writer, Sheets' cell line, Chat, Code Lab, Search, Planner, Turtle, Tile Maker, Voice, Flashcards) and in Sheets' grid, the Calculator and a lesson's Notes, with each key down before the last was up: no first space, letter or Enter lost or doubled. Held Space and Enter repeat in the boxes. Notes, Print, Keep, Close, a word and the Learn Math tick: once, twice quickly, and held (1, 3 and 9 repeats where a dialog opens). The first Space after a word opened by Space works. Deckplate, Video, Photo and Flashcards take the first Space after their help is shut, by Esc, Enter or a press. Writer's Stats and History, Slides' Theme, Sorter and Notes, a show, Sheets' menu, the Library reader, Video's dialog, Backup's review and a browser question, with a lesson or help page over or under: right. Three deep, two quick Escs, an opener gone: right.

tests/browser/frame_keys_1271.py with the candidate: ALL FRAME KEYS 1271 (BROWSER) CHECKS PASS (64). tests/browser/review_keys_1272.py: ALL REVIEW KEYS CHECKS PASS (42). No error on the page or in the console (Chat's own refused request to itself and to an absent AI is left out, as on 1.24.71).

## Findings: DIALOG_KEYS

**A. Space on the help page's Close does not close it in Deckplate, Video and Photo.** 3 of 3. The same on 1.24.71; the first review's D, and two more tiles.
Steps: the tile's help open, the caret on Close (where it now always is), press Space. Candidate and base: the music or the film plays behind (Photo: its hand tool), the help stays. Right: it closes. Enter and Esc do close it.
Cut (tried, mends all 3): in onKey's Enter/Space branch, when the target is a button inside the dialog on top and that dialog is ours, `e.stopImmediatePropagation(); return;`. The browser still presses the button.

**B. Esc in the middle of an input method's word shuts the lesson.** 2 of 2 (a composition made by the browser's own protocol). The same on 1.24.71.
Steps: a lesson, Notes, a half-written word (Chinese, Japanese), Esc to drop it. Candidate and base: the lesson shuts; with a help page under it, one of the two is left. Right: only the word is dropped. What was typed in the note is saved.
Cut (tried): when `e.isComposing || c === 229`, the key is Esc and the dialog on top is ours: `e.stopImmediatePropagation(); return;`, without preventDefault.

**C. Mend A stops the browser's work for a held Enter, not a tile's own.** 2 of 2.
It calls preventDefault only, so a tile that hears Enter itself still acts on each repeat.
- Code Lab: the caret in the code, a help page opened from there, Enter held on Close (4 repeats). Candidate: a new line in the program for each repeat. Base: none (the caret was lost). Right: none. No way for a person to open a help page from that box was found: it was opened by a call. So it is a trap for later, not a fault met today.
- Calculator: 7+1, "?" pressed, Enter held on Close. Candidate and base: the sum is worked. Right: nothing.
Cut (tried, mends both): in the `spent` branch, `e.stopImmediatePropagation();` beside preventDefault.

**D. Shift tapped while Enter is held.** 1 of 1. Rare.
Steps: Enter held on "?", Shift tapped, Enter still repeating. Candidate: the page opens and shuts again. Base: 2 pages. Right: one, open. Whether a keyboard goes on repeating after Shift depends on the system.
Cut (tried): do not set `held` and `spent` for Shift, Control, Alt, AltGraph, Meta and CapsLock.

All four cuts together, in a copy of the candidate: every check still passes, and A to D say "mended".

## Findings: About

**E. The list of what is not kept reads as the whole list, and it is not.**
"Some do not: a picture open in Photo, changes to a PDF, what Text Reader has read and what is in Tile Maker's box are not kept when the page closes."
The four named are true. Also gone when the page was opened again, 3 of 3 tried:
- Chat's conversation (no code stores it);
- what is typed in Voice, the text and the script of a scene;
- a Turtle program changed and not run: `function save() { Lantern.store.set("code.last", ta.value); }` is called only by `runNow`.
Cut: "Some do not: ... what is in Tile Maker's box, a conversation in Chat, what is typed in Voice and a Turtle program you have not run are not kept when the page closes."

**F. An AI on another computer is sent more than "what you ask it, and what you attach".** 1 of 1, with a stand-in for an AI at http://192.168.1.50:8080.
A sheet was open in Sheets with "secretword 4711" in a cell. In Chat: "What is in my sheet?". Nothing was attached. The request held the cell. AI_DOORS does this (`seenFor`: "what is there goes with it"), for what is open in Sheets, Video and PDF. Right for a local AI, but About must say it.
Cut: "... is sent what you ask it, what you attach, and, when you ask about it, what is open in Sheets, PDF or Video."

**G. Not tried, a question for the author: reading aloud.** VOICE_STANDIN uses the device's voices when there are any (`return all.length ? "device" : ...`), and looks nowhere at a voice's `localService`. Some browsers list voices that work over the internet; they would be sent the text read aloud. About does not name it. None was here to try.

Checked and true: the version; what loses the work; the Backup link and its button's name; what the backup leaves out (Deckplate's own database; Video's media; files saved by the person); a made tile can send out what is typed (its own help says how); a Forge module reaches everything; the copy has no documents; "Most apps have a ? button" (45 of 50); Save .html, Save .txt, Export CSV, Print / PDF are the names on the buttons.

## The test

`python3 tests/browser/review2_keys_1272.py <page>` (about 2 minutes; `json=<file>` writes each use's result, to compare two pages). On the candidate: ALL REVIEW2 KEYS CHECKS PASS (231). A to F are its KNOWN rows, printed and not failed. Until 1.24.72 is built into Lantern_Office_Suite.html the default page is 1.24.71, and the rows for what is new fail on it.
