# 1.24.73 wiring: eight orders of 2027-01-01 (what is joined, what waits)

Plan: `agent/orders/2027-01-01-eight.json`. Each sub-lead's ruling is in `agent/orders/2027-01-01-<name>/RULING.md`.

## Done at the join

- The five `tests/` folders moved into `tests/` (fixtures and `tests/browser/` too).
- `foreman.probe.js`: new keys `helps_1273`, `photo_1273`, `planner_1273`, `mends_1273`, `amount_1273`; `helps_1272` takes either
  ANSWER line (part 2 of `probe-helps.js`).
- `tests/run_all.js`: the eight new lines. **They fail until their orders are merged**; so does anything `npm test` says before then.
- `tests/review2_restore_1265.js`, WANT: `"PLANNER_DATES", "PLANNER", "PLANNER_DAY"` (k1). A missing module is skipped: passes on the
  untouched page (311 checks).

## Waits until the orders are merged

| what | file and place | order | when |
|---|---|---|---|
| In `tail`: `in it. Lantern works the sum out and puts the number in place of {result}.` becomes `in it, and worked it out.`; `r[4]` becomes `r[4].split("{result}").join(w.Lantern.assist.fmtResult(r[3]))` | `tests/card_filled_1272.js`, lines 48 to 50 | h1 | with h1; fails on 1.24.72 |
| Before that `ok(`: `f = L.assist.fmtResult(g.value);` (declare `f`); in it, `g.say` after `"\nANSWER: " +` becomes `(/^[\d.]+$/.test(f) ? g.say.split("{result}").join(f) : g.say)` | `tests/review_card_filled_1272.js`, line 58, "S the prompt's end" | h1 | with h1; fails on 1.24.72 |
| `9259300` becomes `9259252.5` | `tests/fixtures/review3_1267_voice_chat/replies.json`, line 5, "s4 large number" | m2 | after m2 |
| Chat replay recorded again: exactly 1 of 1,021 moves, conv[266], `1756500 hours` to `1756542 hours`. Say so in the changelog | `old_1.24.70.json` of the split replay (see `tests/run_all.js`, line 216) | m2 | after m2 |
| Add `ANSWER_FIGURES`, `FIND_AMOUNT`; and, for the "every module isolated" count, `PHOTO_PROJECT`, `PHOTO_KEPT`, `PLANNER_DATES`, `PLANNER_DAY`, `PLANNER_JOBS`, `PLANNER_JOBS_VIEW`, `PLANNER_BELL` (244 to 253) | `tests/ai_isolation.js`, `MODS` (ends line 45) | all new | after integrate: it throws `missing <name>` before |
| dose22, dose23, dose24: take `wrong` and `now` out. Urgent line becomes whole 4, titles 45, wrong 10, nothing 1 | `tests/fixtures/review2_1271_find/` inputs; `tests/review2_find_1271.js`, line 35 | a1 | after a1 |
| Count line A 25 to 0, B 56 to 10; marks A and B off the rows listed in amount's RULING.md, "Records that move" | `tests/review_search_1272.js` and its `inputs.json` | a1 | after a1 |
| New keys recorded (`--keep`); any old key that moves looked at first | `tests/fixtures/foreman_probe.json` | all | on the final page |

- `tests/review2_1272.js` passes with a1 and prints more mended (B 37, C 51, E 17): nothing to change.
- The h1 worker's notes say the lead has already put the new text into the two card tests. **It is not in the repository.** Either apply
  the first two rows above before h1 is dispatched (they then fail on 1.24.72, and come out if h1 is held back), or tell the worker.
- Publish k2 only with k1.
- `agent/CAPABILITIES.md` (planner's ruling, "For the lead", 4) is the lead's.
