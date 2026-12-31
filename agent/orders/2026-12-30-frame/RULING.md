# The closed frame, 2026-12-30: what is in, what is left, and why (the planner's; the lead may overrule)

**In.** f1 (MADE_TILE_GUARD, sonnet) and f2 (MADE_TILE_KEYS, new, opus). They share one message and the fixed words, all written in
`orders.json`; neither waits for the other. No full module is touched, so nothing is split.

## Judgements

1. **No voice at all, not "local voices only".** Whether a voice is local is the browser's own word (`localService`), the list comes late, and a
   request with no voice named is given the browser's default. A rule that lets some through would have to hold all of that against a hostile tile.
   Taking the names away is one more name in a line that is there already. Lost: a right tile that reads aloud. One that asks first goes on
   without; one that does not is told what to write. Listening (`SpeechRecognition`) goes too: it can also work through a server; the frame gives
   no microphone, so nothing that worked is lost.
2. **The voice is cut in the guard, not in a new module.** Without the guard no tile runs; without a new module a tile would run less closed,
   and nobody would know. The guard has room (8,052 characters).
3. **Esc twice, not Tab.** Tab belongs to right tiles (a grid, an editor), and freeing Tab would not be enough: a tile can add a field for each Tab or
   take the caret back. One Esc closes a tile's own dialog. Two within a second, heard before any script of the tile, is a way out it cannot hold.
   Cost: a right tile where Esc is pressed twice fast is stopped, and it is said why.
4. **Any return of the caret from the tile to Lantern ends it**, the keyboard's form of L4's "any press outside stops a tile". Cost: one who
   Tabs out only to look loses what was typed in the tile, as with a click. Before the caret was ever in the tile, nothing ends.
5. **A tile can forge the "out" message.** It only ends itself, as it already can.
6. The line about Esc is always shown, not only to keyboard users: Lantern cannot know who uses one.

## Left

- **(c) the scrollbar, a touch-scroll.** Seen, not changed: a press on the page's scrollbar STOPS the tile (Chromium with scrollbars shown, the NOTE row).
  So it is safe, and a nuisance: a right tile and what was typed in it go when the person only scrolls. Not small: at a touch nothing says yet whether it is a scroll or
  a tap, so a mend must wait, and that opens L4 again. Touch was not tried.
- The help page and M.PROMPT do not mention Esc or the missing voice: nothing in them becomes false, and both move the kept prompts and searches.
  A model is told of the voice only when the tile speaks as it starts.
- A stream of messages to itself (review 3), the lost card (D), F, G, E and the lines: other modules.
- Firefox, Safari, a phone, a screen reader, a browser with server voices: not tried. In those that let a page take the caret with no tap, a tile
  may get it unasked; then keys go to the tile until the person leaves.

## What was run (planner, 2026-12-30)

- Untouched page: `tests/frame_keys_1271.js` FAILS 19 of 21; `tests/browser/frame_keys_1271.py` FAILS 30 of 56, all its controls pass; the probe's lines fail.
- To test the tests, a throwaway of both orders was made in the planner's scratch folder (not in this folder, not to be merged). On it: node 22 of 22, browser 56 of 56 three times,
  the probe's lines as expected; `made_tile_frame.js`, `made_tile_app.js`, `made_tile_ai.js`, `made_tile_mends.js` and `review3_caret_1270.py` pass whole;
  `made_tile_frame.py http caret` 46 of 48 (one row in both modes, the record below; its other parts were not run).
  So the orders can be done as written; that says nothing yet of a worker's own.
- Not run: `npm test`, the foreman with these orders, `ai_isolation`, the Chat replay.

## Records that move

| File | What to do |
|---|---|
| `tests/ai_isolation.js` | add `"MADE_TILE_KEYS"` after `"MADE_TILE_FRAME"` in the 1.24.70 block (236 -> 237 modules) |
| `tests/run_all.js` | the line in `RUN_ALL_LINES.txt` |
| `foreman.probe.js`, `tests/fixtures/foreman_probe.json` | `PROBE.txt`; then `node tests/foreman_probe.js --keep`: only `made_keys` may be new |
| `tests/made_tile_shared.js` | nothing (its list `ALL` has no guard either) |
| `tests/browser/made_tile_frame.py`, the row "Shift and Tab out of the tile to a box" (about line 364) | it asks for the old sentence; the tile now ends at the first button on the way, with "because you left it with the keyboard". Every letter still reaches the box |
| `agent/tiles/tile-maker.md` | the row "Stopped when the person goes back to Lantern": the keyboard is no longer owed |

Expected NOT to move (read, not run): the Chat replay `tests/fixtures/split_assist_chat` (it holds the names in `Lantern`, and none is added; no prompt changes),
`voice_entries_1267`, `lesson_study_1268` (640 entries, 50 tiles), `music`, `ai_actions`: no tile, guide, command or action is added. No test found that holds
MADE_TILE_GUARD or MADE_TILE_FRAME byte for byte.

## For the reviewer (who has not written it): right tiles first, at least two thirds

A. **Right tiles by the keyboard alone:** a form with ten fields, a grid that uses Tab itself, a game on the arrows, a dialog closed by Esc, a menu that closes by Esc and
   is opened again, a select, a date field, text with a composition (Esc cancels it). Is any stopped that should not be? Is a tile ever stopped on the way INTO it?
   After another tab, another window, the address bar, the browser's find box, a file dialog?
B. **Hostile:** hold Tab and Esc; a new field, dialog or popover for each key; full screen, pointer lock; an open select list or date picker when Esc comes; hundreds of
   messages before the Esc; a loop of 4 s after each key; `keydown` listeners put on by `document.write`; the caret in a shadow root; `designMode`.
   After the end: does any key typed at once reach the tile or get lost? Does the forged message ever move the caret while the person types in Lantern?
C. **The voice:** every way back to `speechSynthesis` (another realm, a prototype, a kept getter, eval); a tile that speaks only on a tap: what is the person told?
   Where the browser has voices, does anything sound?
D. **The line:** in Chat's card and in the Tile Maker, 360 px and 200 % text; is it ever left behind, or there twice? Two cards; Stop; New chat; Home while one runs.
E. **L4's cuts, still untried by a reviewer** (`agent/QUEUE.md`; MADE_TILE_MENDS and MADE_TILE_FRAME of 1.24.70):
   - *the cut before the card:* replies with two or more blocks, the later one behind U+00A0, U+3000, U+FEFF, a form feed, an empty fence, in every order. Is any block staged with no tap?
     And right replies: is any plain text, code or an honest single proposal taken away or cut short?
   - *the caret's one line:* a box of Lantern's reached by click and by keyboard while the tile takes the caret as it goes: all letters in the box, none elsewhere, in one process and in two.
   - *any press outside stops a tile:* every button of the Tile Maker, of Chat's card and of the header still does its work with that same press (also a double click, a long press, a drag that ends elsewhere,
     a press on a link); the screen does not jump; right tiles lost by a press that meant nothing (selecting text, the scrollbar): list them, for the lead to weigh.
