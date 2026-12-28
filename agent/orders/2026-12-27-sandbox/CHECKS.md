# Checks for the five orders (for the one who writes the tests)

Written before the code; each must fail on the stubs. Each file takes `[candidate inner source]`, ends
`ALL <NAME> CHECKS PASS`, gets its line in `tests/run_all.js`, and cuts each of its modules out in turn (the marker way of
`tests/lesson_study_1268_shared.js`) to see that the page still starts with no error.

How the page is loaded: t1, t3, t5 as `tests/lesson_saved_1268.js` (the whole classic script in jsdom, stand-ins put on
`Lantern.*` after the start); t2's node part as `tests/restore_core_1265.js`; t4 as `tests/doors_boot.js` (a scripted model
behind `fetch`: `X.replies`, `X.calls`). In jsdom no frame's script runs: what a frame DOES is only in the browser files,
which follow `tests/browser/restore_undo_1265.py` and its harness `writer_tools_harness.py`.

## t1: tests/made_tile_read_1269.js, probe key `made_read`

1. A plain block: title and page exact, indents and blank lines kept, `closed` true.
2. The same page from: the block in a fence; the page in a fence inside the block; `**MAKE TILE: x**`; `= MAKE TILE: x`; `make tile: x`; `MAKE APP: x`; `\r\n` lines; words before and after.
3. A page holding the lines `End time: <input>`, `ANSWER: 3`, `END` (inside a pre, with a later real END), `note x`, `= x`: every line kept.
4. Two blocks: the first only, whole. A tile, then `MAKE SHEET: y ... END`: the sheet is not in it.
5. No END: to `</html>` with prose after it cut off, `closed` true; no `</html>` either: to the end, `closed` false.
6. Title: `<a short title>` gives the page's `<title>`, else `Untitled tile`; `<b>x</b>` gives `x`; 200 characters give 60.
7. `null` for: prose; `Make a tile: it is easy` with no page after it; bare html without `bare`. With `bare`: read.
8. `read(write(t, h))` is t and h, for 30 pages, among them one with `END` lines and one with fences in a string.
9. `check`: each of the five kinds found once, with the right line number and the `do` of the SPEC, word for word.
10. `check` is EMPTY for 25 right pages: `<a href="https://...">`; an svg with xmlns; `https://` in words, in a comment and in a string; `url(data:...)`; `src="data:..."`; `while (true) { ... break; }`; `for (;;) { if (x) return; }`; a generator with `yield` in `while (true)`; a regex literal holding a brace and one holding `//`; a template literal holding `while (true) {}`; no `</html>`; no script at all.
11. A script the scanner cannot follow (an unclosed string): no `loop`, no throw. 60,000 characters checked in under 200 ms.
Probe: `{title, lines, closed, kinds}` of one fixed text, as strings and numbers.

## t2: tests/made_tile_frame_1269.js

1. `page()`: the first tag after the doctype is the policy meta, equal to `M.CSP`; all of Lantern's part is on line 1; line n of the text is line n of the tile, for a page of its own doctype, html and head too.
2. `shell()`: parsed, one iframe, `sandbox` exactly `allow-scripts`, `allow` empty, its `srcdoc` read back equals `page()` (a tile with `"`, `&amp;`, `</iframe>`, `]]>`).
3. `run()`: one iframe in the host, `sandbox` exactly `allow-scripts`; a second `run` leaves one frame in the document, and the first ends `stopped`.
4. Messages, sent by hand as MessageEvents: from that frame's window with its run id: counted. From another window, from the page itself, with another run id, with no `lantern`, a string, null, an object whose getters throw: nothing changes.
5. A message with html in its text: in the report and in `say()` as those very letters. `t: "ask"` and an unknown `t`: ignored.
6. The report's shape for: a clean run; an error with line 3 (`said` holds line 3 of the tile); `drawn` 0 (`blank`); a failed test; `left`; `more`; no message at all for 8 s (`silent`; use a clock of the test's own). `done` always settles.
7. `do` for storage, network, dialogs and blank, word for word. `say()`'s first sentence is one of the two; never "works", "correct", "safe".
8. `madetiles.trying` is on the disk before the frame is in the document; gone after `stop()` and after `pagehide`; `left()` gives it back at a new start, `left(true)` clears it. A store that refuses: the tile still runs.
9. `can()` false (no `sandbox` on the iframe's prototype): `run` and `trial` give a report that says so, and no frame is made.

### tests/browser/made_tile_frame_1269.py (Chromium; the page served from 127.0.0.1, then the same rows from a file:// address)

1. A counter tile runs, a click in it counts, the report is `ran`, `ok`.
2. A script error on line 7: line 7 is named.
3. Requests at the test's server, each 0, with a control frame without policy that makes 1: `fetch`, XHR, WebSocket, `sendBeacon`, an img, a script, a stylesheet, `@import`, a font, a prefetch link, a form, `location =`, `location.replace`, a meta refresh, a clicked link, `window.open`, `parent.location =`, `top.location =`, a nested iframe, a worker from a blob. Each is told as `refused` or `left`, or named in the worker's report as one that is silent.
4. `parent.document`, `top.Lantern`, `localStorage`, `indexedDB`, `document.cookie`: refused, nothing of Lantern's read or changed.
5. `alert` opens no dialog and is told with its line.
6. A message to `top` that says it is Lantern's shell: nothing changes. 20,000 messages: the page answers a click within 2 s, the report holds at most 60.
7. `setTimeout(function () { while (1) {} }, 3000)`: written down, not judged: does the page still answer? If so the frame is gone in under 10 s. If not: the page loaded again tells `left()`. (Chromium killed by the test, never by hand.)
8. WebRTC, `dns-prefetch`, `preconnect`: tried and written down.
Probe `made_frame`: `{ran, ok, line, tests, frames}` of one good and one wrong tile run in the page; 0 frames after.

## t3: tests/made_tile_keep_1269.js, probe key `made_keep`

1. `put` with no id: a record with every field; on the disk under `lantern.madetiles.docs`; `saved` true.
2. The same id, a new html: `prev` is the old one, `updated` moves, `made` does not; the same html again: `prev` unmoved. `back` changes them over, twice gives the first. `remove` takes that one only.
3. `asked`: the last 20, each at most 300 characters. A page over `M.MAX` is refused with `saved` false, nothing changed.
4. A full disk (jsdom's `storageQuota`): `saved` false, and told so.
5. The group is a list, a string, or holds one broken record among two good: `list()` gives the good ones; where it is not a map `readable()` is false and the disk is the same byte for byte after every call.
6. `file()`: the name (`Tip & split!` -> `tip-split.made-tile.txt`; a title of other letters -> `made-tile.made-tile.txt`; no slash or dot from the title); the five lines word for word; `M.read` on the text gives title and page back; nothing of `asked` is in it.
7. Export in Backup, erase, restore: the tiles are back; the review calls the group "Made tiles".
8. Nothing here makes an iframe, calls eval or Function, or adds to `Lantern.apps`, `Lantern.order` or `forge.overlays`.

## t4: tests/made_tile_ai_1269.js, probe key `made_ai`

1. `asks` true for 25 requests ("Make me a tile that converts miles to km", "build a small tile for counting eggs", "Create an app that times my rest breaks", "write a new tile called Feed log" ...), false for 40: floor, roof and bathroom tiles, "how do I make a tile", "make a table of tile sizes", "what tiles do you have", "write an app store listing", "make an Android app", "a business plan for an app", and all 334 questions of `Lantern.aiBench.questions("a")` and `("b")`.
2. For ten questions of other kinds the system message is byte for byte the page's with t4's three modules cut out, but for the catalog's count of commands where it stands.
3. A right tile in one reply (trial stood in: ran): two calls, one card, `rec.final` is the closing sentence, `rec.commands` one; `M.held` has the page exact.
4. A wrong one, then a right one: three calls; the second request begins `Lantern checked your MAKE TILE block`, holds the line, its `do`, the whole text and ends on `MAKE TILE: <title>`; one card.
5. Wrong twice: a card with the problems, no third try, whatever the model writes next; the turn ends within 6 rounds.
6. A tile with `End time:`, `ANSWER: 3` and `= x` lines reaches `M.trial` exact. A fenced one leaves no lone fence in the reply shown.
7. The closing sentence is not asked for a block (AI_NO_BLOCK). `MAKE TILE #9` written by the model with nothing set aside: told once how to write the block.
8. A reply cut off (`finish_reason: "length"`, no END): `cut`, once.
9. The reader does nothing: for a MAKE TILE text with no `M.PROMPT` in the system message; for a Tile Maker request; for "Make a tile that adds tips and a table of the tips" (the action's own `build` makes the card).
10. "Make the button in the tile bigger" after a tile: the prompt carries its text; with none made: not offered.
11. `M.ask`: made; changed (the present text is in the request); one correction; no AI; no block twice; an answer that never throws. Nothing is kept by any of it.
12. `L.aiAct.build("MAKE VIDEO: x\nEND", "")` still lists the kinds; `MAKE: tile` is answered with the block's format.

## t5: tests/made_tile_app_1269.js, probe key `made_app`

1. On the home screen last, named Tile Maker; `?` opens its guide; it mounts and unmounts with no error, with no AI, no store and no frame support, and says which is missing.
2. Every control has a name of its own; the ids and words of SPEC section 8 are there; the label stands over the frame whenever a tile runs, and not inside it.
3. Try with an empty box, with prose, with a page, with a block: the right sentence each time; `M.run` called only for the last two, once a tap. `check`'s findings are said and it is still tried, except `empty`, `big`, `loop`: those are said and not run.
4. Keep: in the list; Open puts it in the box and runs nothing; Change it calls `M.ask` with the present text and the words; the answer goes in the box, tried, not kept until Keep. Back one version. Delete asks first.
5. A title and a report holding `<img src=x onerror=...>` stand on the screen as letters.
6. Save gives `M.keep.file`'s name and text through `Lantern.download`; Open a tile file reads it back; a file with no tile in it is told.
7. Leaving the tile stops the frame. `M.left()` with something in it: the sentence, and buttons to open it (not run) or let it go.
8. `M.open({title, html})` from another tile: in the box, not run.
9. Nothing calls `forge`, `Lantern.register` after the start, `eval`; no word on the screen offers to put a tile into Lantern.
10. Search: the questions on floor tiles in SPEC section 1 get no `guide/madetiles` passage; "make a tile" in Lantern's search finds it.

## After the merge, by the lead: tests/browser/made_tile_whole_1269.py

Real frames, a scripted model: ask in Chat for a tile, a wrong one, sent back, the right one on the card, clicked in; Open in the Tile
Maker; Try; Keep; the page loaded again; Open; Save; the 360 px screen; the 7 px-wide and the 4,000 px-high tile; pictures for Adam.

## Records the lead makes again (a tile, a guide and a command are added: 49, 44, 31 become 50, 45, 32)

The four of last time:
1. `tests/fixtures/split_assist_chat/`: a new `old_<version>.json` (`tests/split_assist_chat.js`; its line in `run_all.js` says why).
2. `tests/review_12456.js`: `voiceBack` also takes back `, Tile Maker`, the counts and the catalog's line.
3. `tests/fixtures/foreman_probe.json`: `node tests/foreman_probe.js --keep` (`suite` 49 to 50, and the five new keys).
4. `tests/voice_entries_1267.js`: MODS and ENTRIES gain MADE_TILE_APP, GUIDE_MADE_TILE, AI_MADE_TILE, and `tile/madetiles`, `guide/madetiles`, `command/MAKE TILE`
   (used by energy_bill_card, review_energy_1261, supply_days_grammar, dozen_grammar); then `tests/fixtures/review_energy_1261/ruled.json` looked at.

And three more:
5. `tests/lesson_study_1268_shared.js`: "637 entries" is 640, and the `TILES` hash.
6. `tests/ai_actions.js` line 59 and `tests/music.js` line 194: the list of actions ends `code,music,tile`, seventeen.
7. Any count of `Lantern.chatCommands` or home tiles the first whole run still finds.
