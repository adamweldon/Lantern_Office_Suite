# 1.24.71 wiring: tests and records (frame and find), 2026-12-31

Candidate: scratchpad `merged2.inner.html` of 00:29 (still says 1.24.70). Run in a scratch copy (`scratchpad/wire`).
No module code edited, nothing committed, `npm test` not run.

## Changed, with the difference seen
1. `tests/ai_isolation.js`: + MADE_TILE_KEYS (after MADE_TILE_FRAME), + FIND_OFFLINE, CHAT_FIND (end). 237 -> 240 modules.
2. `tests/browser/made_tile_frame.py`, row "Shift and Tab out of the tile to a box": press held (`delay=120`, else Playwright hangs when
   the tile goes under it); asks for "because you left it with the keyboard" (the tile now ends at the first button on the way).
3. `tests/fixtures/review_1271_frame/make_inputs.py`: letter and why taken off the 12 mended rows (A 1, B 1, C 4, D 1, E 5).
   Run to a temp folder, its inputs.json is byte for byte the kept one.
4. `tests/run_all.js`: two lines after c3's, `review_frame_1271.js` and `review_find_1271.js` (both read `src/lantern.inner.html` with no argument).
5. `agent/tiles/tile-maker.md`: the keyboard's way is in from 1.24.71 (caret's return ends the tile; Esc twice); new row, a tile has no voice.

No record moved: the Chat replay says IDENTICAL against `old_1.24.70.json`; no other record needed recording again.

## Results
- `made_tile_frame.py` caret part, http and file: 96 of 96.
- 146 node steps of run_all.js picked as able to notice the page: 140 passed first time.
  - `energy_bill_card`, `supply_days_grammar`, `dozen_grammar`: the scratch copy has no `.git`; with `GIT_DIR` they pass (17, 23, 27).
  - `review2_dozens_1263`: one "slow" row (54, then 86 ms, limit 50) while a browser ran; passes on a quiet machine (6).
  - **`find_offline_1271` and `review_find_1271` FAIL on merged2** (they ask for the change still to come):
    - `FAIL ...the same with the curly apostrophe a phone types: the CPR lesson first, whole (4)  [["he isn’t breathing",["matches",false,[...]]],["she can’t breathe",["matches",false,[...]]]]`
    - `FAIL health69 (known wrong, E; it changed) I can’t sleep since my mother died  ["health! The newborn baby*","none"]`
    - With FIND_OFFLINE taken from `scratchpad/c1/m.html` (00:31) in place of merged2's (`scratchpad/wire_cand.inner.html`):
      21 of 21 and 444 of 444.
- `ai_isolation.js`: ALL 240 AI MODULES ISOLATED. `structure.py`, `node --check run_all.js`, `regex_quotes`, `pc_compat`: pass.

## Not run
`npm test`; `foreman_probe.js`; the Kit and zip suites; other browser tests; node steps not picked. The final merged page (with the
apostrophe change) was not yet there: after it is merged, run `find_offline_1271`, `review_find_1271`, `chat_find_1271` and the Chat replay again.
