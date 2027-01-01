# 1.24.72 wiring: tests and records (search and helps)

Candidate: scratchpad `cand/w2.html` (md5 773d2c1b...; its header still says 1.24.71; h2 / AI_CARD_BACK not in it). Run in a scratch
copy (`/tmp/wire/repo`, site and bundle rebuilt there). No module, src or `foreman.probe.js` edited; nothing committed; `npm test` not run.

## Records moved, with the difference seen
1. `tests/ai_isolation.js`: + SEARCH_FIND, DIALOG_KEYS, AI_CARD_READ, AI_CARD_FILLED. 240 -> 244 modules, all isolated.
2. `tests/answer_shown.js`, `review_answer_shown_1269.js`, `review2_answer_shown_1269.js`: the ruling's two lines (`assist =
   aiCardFilled.plain`, both pages), so each still holds AI_ANSWER_SHOWN. After: 30 of 30, pass, 1581 inputs 0 wrong (B 3, D 4 as before).
3. `tests/given_numbers.js`: the same for its one page. Before, 1 of 230 failed: the short prompt of a question a grammar reads
   (the bus, the eggs, ...) had no "The question gives these numbers" line. After: 230 of 230.
4. `tests/fixtures/review2_1271_find/inputs.json`: `wrong: "N"` and `now` taken off dose23 ("how long between paracetamol for my
   child with fever") and dose44 ("iodine on a wound on my hand how strong"). Both are now read as amounts: same two lessons as
   titles, no text. Their `want` was already "notext", which they now meet. After: 478 of 478.

## Must move, left for the lead
`tests/fixtures/foreman_probe.json`: 23 facts "kept undefined", all under `helps_1272` (9) and `discovery_1272` (14). No other key
differs (`foreman_probe.js` reports exactly these 23).

## Suites
206 node and gate steps of run_all.js picked as able to notice (plus `lantern_zip.py`); about 240 others not run and not listed.
202 passed first time. Failed before / after: given_numbers, review2_find_1271 (above); foreman_probe (record, above);
energy_bill_card: fail once, pass alone (17 of 17). Its child `review2_cards_1260.js` lost its last output line with two processes
running (it ends by `process.exit` on a pipe); not the candidate. It may do so again in `npm test` on a busy machine.
Passing with nothing moved: ai_layer, chat_find_1271, find_offline_1271 (24), review_find_1271 (444), lesson_search, the lesson
suites, prompt_order, card_line, the energy, supply and dozen suites, the Chat replay (1,021 conversations, IDENTICAL against
`old_1.24.70.json`), search_list, search_find, dialog_keys, learn_about, card_filled, structure.py, regex_quotes, pc_compat,
boot_tour, lantern_zip.py.

## Faults in the candidate
None found.

## For the lead, on the final page
- Foreman probe: record the two new sections.
- Browser suites, none run here: `review_keys_1272.py`, `review_voice_tiles_1267.py` (types into Search), `made_tile_frame.py`,
  `review_frame_1271.py`, `health_e2e.py`, `food_e2e.py`, `farming_e2e.py`, `repair_e2e.py` (lesson open, Tab or Esc),
  `review_select_1265.py`, and any `review*_1272.py` of the other reviewers.
- Slow: the whole `npm test`.
- Not in the five `run_all.js` lines: `review_card_filled_1272.js`, `review_search_1272.js`, `review2_1272.js` (reviewers', not run
  here). `card_back_1272.js` tests the held-back h2: do not add it to run_all.
- `git add`: `tests/{search_list,search_find,dialog_keys,learn_about,card_filled}_1272.js` (run_all names them); the reviewers'
  `tests/review*_1272*.js`, `tests/browser/review*_1272.py`, `tests/fixtures/review*_1272*/`; `agent/orders/2026-12-31-*`.
  Look before adding: `orders.json` at the root (looks stray), `agent/drafts/card-back/` and `tests/card_back_1272.js` (h2).

## Second pass, on the built page

Real repository, built 1.24.72. Edited only tests/ and this file. Nothing committed; `npm test` not run.

### Reviewers' node replays, marks moved
- `review_search_1272.js`: 8 failed before, 3,820 pass after. Seven rows now right and held (`known` became `mended` in inputs.json):
  F 6 -> 0, G 1 -> 0. Counts held by the last row: D 128 -> 0, E 353 -> 0 (346 "E mended"). A 25, B 56, C 55 (4 sure), H 2 unmoved.
- `review2_1272.js`: 18 failed before, 918 pass after. Every lookup in find.json equals `base`. Still wrong, by letter:
  A 33 -> 0 (right again); B 47 -> 52 (+5 unmarked rows); C 19 -> 88 (+13 unmarked, +56 that were marked D and now lack the
  sentence); D 71 -> 0 (15 class b right, 56 to C); DE 12 -> 0; E 37 -> 32 (5 right). G 7, H 16, I 37 unmoved.
  In find.json `cand` is now `withdrawn`, beside `final`; `was` holds a changed row's first letter.
- Both FINDINGS.md have "After the review (the lead's note, 2027-01-01)".

### run_all.js
Lines for `review_card_filled_1272.js` (10 s, 4,969 checks), `review_search_1272.js` (16 s), `review2_1272.js` (11 s), limit 600000
each; the two browser replays named in "Not in npm test". `node --check` passes.

### Foreman probe
Failed on 23 facts only, all "kept undefined", under the two new keys `helps_1272` and `discovery_1272`. Moved with `--keep`;
no other key added, removed or changed. Passes on a plain run after (458 facts).

### Browser suites, one at a time, all exit 0
- review_keys_1272: ALL REVIEW KEYS CHECKS PASS (42)
- review2_keys_1272: ALL REVIEW2 KEYS CHECKS PASS (231)
- frame_keys_1271: ALL FRAME KEYS 1271 (BROWSER) CHECKS PASS (64)
- review_voice_tiles_1267: ALL REVIEW VOICE TILES 1267 BROWSER CHECKS PASS
- made_tile_frame: ALL MADE TILE FRAME (BROWSER) CHECKS PASS (486)
- review_frame_1271: ALL REVIEW FRAME 1271 CHECKS PASS (148)
- health_e2e: ALL HEALTH BROWSER TESTS PASS
- food_e2e: ALL FOOD BROWSER TESTS PASS
- farming_e2e: ALL FARMING BROWSER CHECKS PASS
- repair_e2e: ALL REPAIR BROWSER CHECKS PASS
- review_select_1265: ALL REVIEW SELECT 1265 CHECKS PASS (220)

No mark was moved in the browser replays: a KNOWN row that comes right does not fail them, it prints "mended: make this row a
check". Printed so, left for the lead: first keys review A, B, G; second keys review C (two rows) and F.
