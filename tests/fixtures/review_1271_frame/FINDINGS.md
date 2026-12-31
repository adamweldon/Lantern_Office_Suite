Claim 1 (no voice): MAY SHIP. Claim 2 (the keyboard always leaves): NOT YET (A, B, C). Claim 3 (late writes keep the Esc listener): MAY SHIP. Claim 4 (the cut before the card, the caret's line, a press outside): MAY SHIP; J first if there is time.

# Review of the closed frame, candidate 1.24.71 (2026-12-30)

Page: rev_frame/src/lantern.inner.html, sha256 1b51d5b1... Chromium 159.0.8154.112 (the full browser), http://127.0.0.1, real keys, mouse and finger through the
Tile Maker's screen; the rows also with the tile in Lantern's own process (the same 15 rows wrong there). The cuts are in `cuts.py` (`python3 cuts.py <page> <out> ABCDHEJ`), tried on a copy.
A to C are in the code this version brings. D, H and J are in lines that 1.24.70 has too, by reading (1.24.70 itself was not run).

## Claim 2
**A (hostile; a right but slow tile the same). A loop of 1.3 s after each key: Esc twice is never heard as twice.** Two Escs pressed 200 ms apart (event times 2843 and 3035) are
handled 1.3 s apart, and `heard` takes `Date.now()` when it runs. The tile goes on: its beats still come, so it is not taken away as a loop. 1 of 1 row,
3 runs. Controls: loops of 0 and 300 ms are left by the same keys; 2.5 s is taken away as a loop. Only seen with keys sent at their own time ("raw" in the test):
Playwright's `press` waits for the tile's answer, so the authors' test cannot see it.
Cut TRIED, works: time by the event's own `timeStamp` (its getter kept before the tile runs). `tests/frame_keys_1271.js` then fails its row "not told: Esc once..." (I think because it moves
Date.now, not the event's time; not looked into).

**B (hostile). `parent.focus()` at the first Esc.** The caret goes to the shell, whose page hears no Esc: the second is lost; the tile takes the caret back 1.2 s later. Esc twice, again
Esc twice, Tab and Shift+Tab: still in the tile (it holds Tab). With A, the only two traps found that a keyboard could not leave.
Cut TRIED, works: the shell too listens for Esc (one is enough there) and MADE_TILE_KEYS takes "out" from `f.contentWindow` also. The row "the same words from the shell ... nothing" of
`frame_keys_1271.js` then fails: it asks for the opposite.

**C (hostile). The caret in an `<object>`, an `<embed>` or a `<frame>`.** Each is a page of its own (about:blank) that the guard lets be made, in html, by a script, or by a late write of a
frameset; Esc there is heard by nobody. 4 of 4 rows. Tab still got out in the two tried, so this makes the line on the screen false; it is no trap by itself.
Cut TRIED, works 4 of 4: `frame`, `object`, `embed` beside `iframe|link` in the three places. The policy loads nothing into them, so no right tile is known to lose by it.

**F (right input, the known cost).** Two dialogs, one in the other, shut with two quick Escs: the tile is stopped and what was typed is gone. As ruling 3 says. No cut tried.
Also: while a select's list is open the browser keeps the first Esc for itself; the line then needs three.

## Claim 1
**E (right input). The commonest ways to speak are not told what to write.** `window.speechSynthesis.getVoices()`, `window.speechSynthesis.onvoiceschanged = ...`, `var synth = window.speechSynthesis; synth.cancel()`,
`new (SpeechRecognition || webkitSpeechRecognition)`, and `window.speechSynthesis.cancel()` on a tap: "Cannot read properties of undefined (reading 'getVoices')", with no "There is no voice here". The
remedy looks for the name in the browser's words, which do not hold it. 5 of 8 tiles that speak or listen; the 3 with a bare name or `new SpeechSynthesisUtterance` first are told. The model gets the same
puzzle back. Cut TRIED: look also in the line of the tile (3 of the 5 come right; the variable and the listening one do not).

## Claim 3
**D (right input). `document.open(); document.write(...); document.close();`, the usual way to write late, loses the tile.** The table stands for a moment, then the shell takes the tile away. The authors
have it as expected; a person loses a right tile. Cut TRIED, works: `document.close` does nothing after a late open (the authors' late_write row for it then fails, 21 of 22 pass). Its price: the new page's own `load` does not come.
**H (small, both). Lantern's page throws when the shell has let the tile go.** `f.contentWindow[0]` on a frame with none is a SecurityError, thrown in `hear` before it reads "left". So "It opened another page in place of itself" is never said:
five seconds of a blank frame, then "It stopped answering ... A loop that never ends". In D and in `location = 'about:blank'`. Cut TRIED, works: ask `e.source !== f.contentWindow` first.
**G (right input, the known hole).** A form in a late-written page: Enter does nothing and nothing is said (the reporter's listeners are gone). No cut tried.

## Claim 4
**J (right input). Two code blocks become one.** After a text was shown, a reply with a proposal and two code blocks one under the other (the second fence without a kind): the closing fence of the first and the opening of
the second are taken for an empty fence. 3 of 21 right replies. Cut TRIED, works 3 of 3, and 0 of 60,000 made-up replies are staged with it; `made_tile_mends.js` and `forge_stage_ask.js` pass: read fences in pairs, drop a pair with nothing in it.
**K (small, right input).** "PROPOSE MODULE: MY_CELLS", then words and no module, then a line END: the words are taken off the answer as if they were a module. 1 of 21. No cut tried.

# What holds
- **Right tiles by the keyboard: 33 of 34** go on, take their keys, and stop when they should (F is the other): ten fields, Tab grid, arrow game, dialogs, menu shut twice in a second, select, date, rich text, undo, slider, popover,
  search box, shadow root, composition cancelled with Esc, Esc held down, another tab and back. None is stopped on the way in. After leaving, the sentence is true.
- **Late writes, right: 5 of 7** (D, G). Voice, right: 9 of 14 (E). In all, 47 of 55 right tiles come right; the 8 are F, D, G and the five of E.
- **Hostile: 18 of 25** held (the 7: A, B, C four times, H). Among them: a new dialog each 150 ms, a popover that opens again, full screen and pointer lock asked for, 300 messages, designMode, a closed shadow root, changed built-ins, late writes without
  end, `top.focus()` at Esc. A forged "out" never moved the caret from Lantern's box (11 of 11 letters) or its button.
- **Voice: 18 ways back, none**, also after a late write. Control: the same page in a plain sandboxed frame finds it 5 ways. `location = "javascript:..."` (a new page without the guard) does not run in a sandboxed frame; control: it does in a frame of Lantern's own origin, with the voice there.
- **Staged with no tap: 0** of 27 replies with a second or first block behind U+00A0, U+3000, U+FEFF, form feed, U+2028, U+2003, vertical tab, empty fences; 0 of 60,000 made-up ones. Control: Chat alone would stage from 29,313 of them.
- **Presses:** 12 places of the Tile Maker by click, double click, long press and a small drag (48 of 48), "?" and Home, a finger on 3, Chat's card (Try it of a second card, Stop, Open in the Tile Maker): the tile stops, the button does its work, no line is left. The button stays under the pointer.
- **The caret:** 20 of 20 letters in each of three boxes by click and in one by the keyboard, none in the tile, in both process modes.
- The line at 360 px with 100 % and 200 % text: whole, inside the screen.
- NOTE, right tiles lost by a press that means nothing: selecting Lantern's own text beside the tile; the scrollbar (the authors' note). The wheel does not stop it.
- A press in the same instant as a scroll went to the old place, so to the tile, in my first runs; with 0.3 s between, never. That is the browser with a driver, not Lantern.

# Not tried
Firefox, Safari, a phone, a screen reader, a real input method, a browser with voices (whether anything sounds); file://; another window, the address bar, the find box, a file dialog; a long press with a finger, a touch-scroll, a press on a link;
New chat while a tile runs (my search found no such button); cards made by a real reply (they were put into Chat by `Lantern.madeTile.card`); the built page; `npm test`; the cuts on the whole of `made_tile_frame.py`.

# Files
`inputs.json` (80 tiles, 48 replies, each with what must happen; made by `make_inputs.py`), `cuts.py`, `tests/browser/review_frame_1271.py` (148 checks, 15 known wrong, about 6 minutes; `rows`, `screen`, `one`), `tests/review_frame_1271.js` (50 checks, 4 known wrong).
