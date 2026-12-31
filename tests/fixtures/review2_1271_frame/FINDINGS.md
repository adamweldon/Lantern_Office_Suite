Claim 1 (Esc twice always leaves): NOT YET (L, X). Claim 2 (no real object, embed, frame): holds, but NOT YET for what it does to right tiles (O). Claim 3 (a tile that rewrites itself stays and works): NOT YET (M, N; then P, Q, W). Claim 4 (no voice, and said): MAY SHIP; R and S are small.

# Second review of the closed frame, candidate 1.24.71 (2026-12-31)

Page: rev2_frame/src/lantern.inner.html, sha256 a6b6a4ea... Chromium, http://127.0.0.1, real keys and presses through the Tile Maker's screen.
89 tiles: 69 right, 20 hostile. CONTROL: 55 right tiles, with the same steps, in a plain sandboxed frame without Lantern: 55 of 55 come right. (The other 14 are about the missing voice, or about what Lantern tells.)
On the candidate 43 of 69 right tiles come right. The 26: O 8, S 5, M 2, N 2, R 2, and F, L, P, Q, T, U, W one each. Many were written because the code looked weak there: 26 of 69 is no rate for tiles in the wild.
The cuts are in `cuts.py` (`python3 cuts.py <page> <out> LMOPQTWX`), each tried on a copy; what they cost is under "The cuts together".

## Claim 1
**L (hostile; one right tile too). Keys the tile makes itself count as the person's.** `heard` never asks `isTrusted`.
- Hostile: after each real key the tile does `dispatchEvent(new KeyboardEvent('keydown',{key:'a'}))`. That "a" clears `last`, so no two Escs are ever a pair. With Tab and Shift+Tab held: eight Escs, two Tabs, Shift+Tab, still in the tile. **A keyboard cannot leave.** 1 of 1. With a made-up key each millisecond the same: Esc twice does nothing, 1 of 1.
- Right: an on-screen "Esc" button that sends an Esc event, pressed twice within a second: the tile is ended, "because you left it with the keyboard". False. 1 of 1.
Cut TRIED, works 3 of 3: `if (!e.isTrusted || repeat(e)) return;` (`isTrusted` cannot be changed by a page).

**X (hostile). `top.focus()` at each key, and the caret back after 40 ms.** The "out" is sent, but when it arrives the caret is on Lantern's page (the body), so `inTile()` is false and it is dropped. Nine Escs and three Tabs: still in the tile. 3 of 3 runs. (Two keys within 40 ms do get out: the second falls on Lantern's page.) With the caret back at once instead of after 40 ms the tile is ended.
Cut TRIED, works: take "out" also when the caret has been in the tile and is on the body. The two forged-"out" rows still hold.

**F (right, the known cost).** A game paused and resumed with two Escs 0.4 s apart is ended. As ruled. No cut tried.
**Esc held down** (`event.repeat`): 1 s, 1.5 s and 3 s, in three right tiles, one just after a rewrite: never ended, 3 of 3; the tile still gets the repeats. That is right: one press is one Esc.
**V (hostile, small).** A tile that works 0.4 s at each key: keys typed at once after Esc twice (30 ms apart) still reach it, 4 of 4, because they were sent to it before it had handled the Escs. A quick tile gets none (0 of 4, 0 of 6). I see no cut; the tile can send them nowhere outside.

## Claim 2
**O (right). `<object`, `<embed`, `<frameset` inside a script or a text box are changed, and nothing is said ("It ran.").** `MADE_TILE_KEYS` rewrites the whole text of the tile, scripts too. 8 of 8 rows:
- a quiz about HTML: the person types `<object>`, the right answer, and is told **"Wrong, it is <i-object>"**;
- lessons, a JSON block and a "copy this" text show `<i-object>`, `<i-embed src=...>`; a counter of old tags finds 0 of 2; a practice box shows `<i-object data=cat.png>`;
- `w<object / 2` in code: "ReferenceError: i is not defined".
For object, embed and frameset this is new in 1.24.71; for `<iframe>` and `<link>` (one row) it is older: the released guard does it too. The first review wrote that no right tile was known to lose by it. These do.
Cut TRIED, 7 of 8 come right: between `<script>` and `</script>` write the word's first letter as `\u006f` (`<\u006fbject>`): the same string, name and regex to JavaScript and JSON, and never a tag if the place was misjudged. All rows of "no real object" still hold. The text box stays wrong.

## Claim 3
**M (right). A page written at DOMContentLoaded is taken away after 8 seconds**: "It had not started after 8 seconds". The write takes off the reporter's `load` listener, so nothing ever says it was drawn. With close and without: 2 of 2. (From `onload` or `setTimeout 0` it stays.) The authors' row for DOMContentLoaded looks at 2.5 s only.
**N (right). After a late write a form is dead, by its button too, and an error is not told.** A quiz whose questions are written as `<form onsubmit="return check()">`: "Check" does nothing, nothing is said. The first review's G was Enter only and was left open; with a button it is the commonest quiz there is. And a button that throws in a written page: "It ran." 2 of 2 (the second is a cost its author names).
Cut TRIED, one for M and N, works 4 of 4: the guard keeps the reporter's listeners and puts them back where it puts back its own; the reporter looks at the page after 5 s if `load` never came.
**P (right).** `for(i=0;i<frame /2;i++)` in the script of a late-written page runs as `i<i-frame/2`: "sum 0" for 45, nothing said. Claim 2 keeps this right in the tile's own html only. 1 of 1. Cut TRIED, works: O's, in `inert`.
**Q (right).** Two pages written in one go ("Please wait", then the real one): the second gets DOMContentLoaded and load twice, so a button counts 2 for one press. 1 of 1. Cut TRIED, works: send them only if no newer page was closed since.
**T (right, a cost its author names).** `document.readyState === 'complete'` is false for good after a late close. 1 of 1. Cut TRIED, works: `readyState` says "complete" once the two events are sent.
**W (right, small).** A module script that calls `document.write`: a browser ignores the call and the page stays; here the page is emptied first, then the write is ignored. "Cannot read properties of null", then taken away. 1 of 1. Cut TRIED, works: put back what was taken off if no page was opened.
**U (right, told, older).** `document.write('<td'); document.write(' class=today'); document.write('>1</td>')` is refused, and said so. The refusal is in the released guard. No cut tried.

## Claim 4
**R (small, right).** "There is no voice here" said of another fault: `var s = window.speechSynthesis` and, in another function, its own `s` that is undefined; and `// const t = speechSynthesis would be nicer` above `var t = getElementById('table')`. 2 of 3. No cut tried.
**S (small, right).** Not told: `{synth: window.speechSynthesis}`, the voice handed to a function, `const {speechSynthesis:v} = window`, `window['speechSynthesis']`, and `window.speechSynthesis` with `.getVoices()` on the next line. 5 of 8 ways. The error itself is told. No cut tried.

# The cuts together
- All 84 rows then written, with L M O P Q T together: every row that should come right does, no row that was right goes wrong. W and X were added after that; with all eight cuts only the rows about them and ten of the late-write rows were run again: the same.
- `tests/browser/frame_keys_1271.py` with all eight: 56 of 56. `made_tile_frame.js` 47, `made_tile_mends.js` 173, `review_frame_1271.js` 50: all pass with all eight.
- `late_write_1271.py`: 22 of 22 with all but L. **With L, 21 of its 22 rows fail**, and 3 of 22 in `tests/frame_keys_1271.js`: they press Esc with made-up events, which L is there to refuse. So the price of L is that those tests must send real keys (in jsdom, where there are none, the guard needs a way to be asked).
- `made_tile_frame.py` and the first review's browser rows were not run with the cuts.

# What holds
- **Late writes, right:** times table, calendar, the quiz by onclick twice round (with and without close), radio quiz, clock that rewrites itself each half second, countdown written on and on, print view and back, canvas, fields walked by Tab, DOMContentLoaded and load once each, `readyState === 'loading'`: all buttons work after the rewrite, nothing told falsely. After a rewrite the caret stays in the tile (the next arrow or letter reaches it, one Esc does not end it).
- **Keys, right:** twenty fields by Tab and back, Tab held through forty and more, two dialogs shut with slow Escs, four pauses 1.3 s apart, Esc-letter-Esc within a second, a box left with blur(), Ctrl+Z. None ended when the person did not leave.
- The words as `&lt;object&gt;` or in plain text, `i<frame /2` in the tile's own script, `<object>` with words to fall back on, SVG with foreignObject three ways, templates, canvas; a voice asked for by `in`, `typeof`, `?.`.
- **No real object, embed, frame or frameset:** seven spellings by 25 ways of making one (html sinks, template, DOMParser html and xml, prefixes, entities, fragments, createDocument, `is`, execCommand, shadow root, a name that changes when read twice, NUL, form feed), eight places in the tile's own html, and split over document.write calls: 0 found. CONTROL: the same three pages in a plain frame find many, 8 and 4.
- **Esc twice ends:** work of 0.9 s then 1.1 s at the keys, parent.focus() with the caret back after 40 ms or each 30 ms, a dialog shown again each 10 ms, a late write at each key, designMode, Tab held first, a late frameset in odd case.
- Forged "out" while the person types in Lantern's box: 15 of 15 characters there; on Lantern's Keep button: the caret stays, the tile goes on. (In the box row the tile has already been ended by the caret coming to the box.)

# Not tried
Popover, pointer lock, full screen, composition, an open select (the first review has them); XSLT beyond that its name is gone; jsdom rows in bulk; Firefox, Safari, a phone, a screen reader; file://; Chat's cards; `npm test`; the built page with cuts;
right rows with the tile in a process of its own (the driver lost sight of the tile's page there, so what it shows could not be read; the hostile key rows did run so); a small model's own tiles: all 89 were written by me.

# Files
`inputs.json` (89 tiles, made by `make_inputs.py`), `cuts.py`, `tests/browser/review2_frame_1271.py` (`rows`, `plain`, `only=<pattern>`, `say`).
