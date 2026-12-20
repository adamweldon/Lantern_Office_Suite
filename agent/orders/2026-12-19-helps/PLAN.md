# Helps for the small models, 2026-12-19: the sub-lead's plan

One order (h1), to one reviewer before anything else is built on it. The decision: the days card's line was copied
by every model but the 0.8B, and water-days passed on three of six runs, two of them for the first time. So the card
way works where a model copies. The next help built that way is the dozens card (egg-dozens). The AI_PROMPT arrow
mend is not chosen: the 4B with the full prompt copied the days line with the arrow printed beside it.

## What was read

- CLAUDE.md (all), LANTERN_LEAD.md, tools/PLAYBOOK.md section 2, agent/orders/2026-12-18-helps/ (all), the 1.24.62
  changelog entry, agent/QUEUE.md "Done in 1.24.62" and "Done in 1.24.61", agent/FOCUS.md.
- GitHub's logs of lantern-1.24.62 (run 50474047828) and lantern-1.24.61 (run 50300290209), six jobs each, read with
  scripts and `tools/compare_runs.py`.
- AI_ENERGY_COST, AI_SUPPLY_DAYS and the total-cost card (AI_RECIPES). LIBRARY_CATALOG's route lines.
- The taken-out AI_CARD_DOZEN, tests/dozen_card.js, and the dozen sections of both reviews' FINDINGS.md (1.24.60).
- Nothing of set C.

## Evidence: GitHub's runs, 1.24.61 then 1.24.62

| model | mode (prompt) | 1.24.61 score, min, processor | 1.24.62 score, min, processor | compare_runs | water-days 1.24.61 -> 1.24.62 | days card's line copied | power-bill | egg-dozens (both versions) |
|---|---|---|---|---|---|---|---|---|
| 4B | auto (full) | 119, 176, EPYC 7763 | 120, 178, EPYC 7763 (same) | +1 -0, p 1.0 | NEED -> PASS `=2000/(5*40)` | yes | fail, same first reply both | pass |
| 4B | library | 122, 71, EPYC 9V45 | 122, 153, Xeon 8573C | +0 -0 | pass -> PASS `=2000/(5*40)` | yes | pass both | pass |
| 2B | auto (short) | 87, 52, EPYC 9V45 | 86, 67, EPYC 9V74 | +0 -1 (water-days), p 1.0 | pass -> FAIL: `=2000/(5*40)` then `=100/200`, `=0.5` | yes, then two lines of its own | pass both | fail, `=12*12` both |
| 2B | library | 96, 140, Xeon 8573C | 97, 138, Xeon 8573C (same) | +1 -0, p 1.0 | `=2000/40*5` -> PASS `=2000/(5*40)`, `=2000/200`, `=10` | yes | pass both | pass |
| 0.8B | auto (short) | 66, 30, EPYC 9V45 | 66, 29, EPYC 9V45 (same) | +0 -0 | fail -> fail `= 5 / (40 * 2000)` | no | fail | fail, `= 36` both |
| 0.8B | library | 53, 68, Xeon 6975P-C | 50, 43, EPYC 9V74 | +5 -8, p 0.58 | fail -> fail `= 5 + 40 + 2000` | no | fail | fail, `= 36` both |

Scores are of 134 scored questions.

- **water-days.** The card's line was copied in 4 of 6 runs (4B both prompts, 2B both prompts), and in 0 of 2 by the
  0.8B. It passed in 3 of 6 (1.24.61: 2 of 6).
  - Gained: the 4B with the full prompt, on the same processor as 1.24.61. Before, it wrote `=5*40`, `=2000/800`, then
    NEED; this is the first time on GitHub. Also gained: the 2B library, which had failed with `=2000/40*5` on four
    versions.
  - Lost: the 2B short. It copied the card's right line and then typed `=100/200` and `=0.5` itself. Lantern
    questioned the unused line, the second reply was the same, and the kept value is 0.5. That is the 2B's known habit
    of typing a result by hand after a right sum. The card did not cause it.
  - No row the card's prompt did not touch moved because of it. The two same-processor pairs moved +1 -0 and
    +0 -0. The 0.8B library's +5 -8 (p 0.58) is between processors, on rows the card does not touch.
- **power-bill** is as on 1.24.61: 3 of 6 pass, the same three (2B both, 4B library). The 4B full wrote the same
  first reply word for word on the same processor. That row is about the question, not the version.
- **The arrow after a card's line in the full prompt** (AI_PROMPT, the queue's suspect). The full prompt prints
  `={stored}/({people}*{each})   -> the days it lasts`. The 4B copied the line and not the arrow. So the arrow is not
  what keeps the 4B from copying the energy line. Mending a heavy shared module for it is not the better help.
- **egg-dozens**, the next by rows:
  - Fails on every 0.8B run of 1.24.58 to 1.24.62 (10 runs) with `= 36`. That is the one card it is shown,
    total-cost `={price}*{qty}`, filled with 12 and 3: CLAUDE.md's "a recipe card that nearly fits is copied as it
    stands".
  - Fails on the 2B short on all five versions with the same reply, `=12*12`.
  - Fails on Adam's 9B (the 1.24.60 notes).
  - The 4B (both prompts) and the 2B library pass it.
  - It is one of two bench questions of the kind: b:loaf-dozens-b is the other.
- The rows are kept as the custom is:
  - the failed rows of the six 1.24.62 runs in `rows/rows_1.24.62_{4b,2b,08b}_{auto,lib}.jsonl`;
  - egg-dozens, water-days and power-bill of all twelve runs (1.24.61 and 1.24.62), passed and failed, with each
    run's processor, score, minutes and job, in `tests/fixtures/bench_run_1.24.62_card_rows.json`, which
    `tests/dozen_grammar.js` (G) replays.

## The decision: the dozens card (AI_DOZENS, order h1)

**Why this one.**

- Its rows are the strongest of what is still out: two models, ten and five runs, the same reply each time.
- Its fault is the card it is shown. Lantern hands a line that nearly fits, which rule 7 makes Lantern's doing.
- The shape is the one the two cards proved: a line whose blanks are the question's numbers, which the 2B copied to
  the character on both versions.
- The resistor message and the sheet line are not cards of a question (queue).

**What changes.**

- Where the whole question reads as the closed grammar in plan.json, the model is shown `dozen-cost`
  (`={price}*{dozens}*12`, "A dozen is twelve") in place of total-cost.
- Everywhere else nothing changes.
- Two decisions differ from the supply card. Both are bounded and checked.
  1. **total-cost is not offered where the grammar reads.** Its `when` is wrapped in place, exactly as AI_ENERGY_COST
     already wraps it. If both cards were shown, the model would have the nearly-fitting line beside the right one;
     the 0.8B's `= 36` is that line. The queue's phrase "touching no other card" is kept in every other respect:
     total-cost's fields are 1.24.62's (B4), and it moves only where parse is not null (F2, I1).
  2. **The card has shelf `2.1`, total-cost's own shelf** in the catalog's recipe table. With no shelf, route() would
     lose the money shelf for egg-dozens. With 2.1, a question read gets exactly the route 1.24.62 gives egg-dozens
     (money, one card, sure). LIBRARY_CATALOG is not touched and there is no recalibration (C1, C2).
- C1 records one more change. Of the reviews' 87 inputs the grammar reads, 86 had total-cost on 1.24.62 and keep
  its route. One had no card ("Rolls sell for 0.75 cedis each. How much for 3 dozen?") and now routes to the money
  shelf as sure, by the card.

**Why it is surer than the model (rule 7).** The grammar is plan.json's: two price forms, fifteen ask forms, 31
items, 27 currency words (17 currencies), a closed "of" list. Every number is one of the two blanks, and nothing is left over. Each
finding of the two reviews of 1.24.60's dozen line is outside it:

| What the reviews found | Why the new grammar refuses it |
|---|---|
| a coin asked in another coin ("50 cents ... in dollars", "how many dollars") | the asked currency must be the price's; "how many" is not a form |
| a pair, a box or a pack priced | not an item |
| "Mangoes are 200 grams each" | "are" is not a price verb; grams is not a currency |
| a weight asked ("weigh") | not a form |
| nails asked for an egg price | the asked item must be the priced one |
| two orders, a share, "plus" a loaf, a negation, a cost to ship, a deposit, an overpay | words left over |
| a price per dozen, half a dozen, a baker's dozen, dozens and some, decimal dozens, words for the number | no form, or the number refused |
| thousands marks (1,600 and 1.600) | the number refused |

The stand-in found two more of its own, and the grammar now leaves both out:

- **"1 dozen"**: AI_CHECKS questions a times one (`=11*1*12` was flagged), so the dozens run from 2.
- **pounds and pence**: unit-convert reads pounds as a mass and is shown beside the card, as it is beside the
  energy card. Pound and pence are out of the currency list.

A miss is safe: the prompt is 1.24.62's.

**What is bounded.**

- Out of the search index (`index: false`).
- No check, hint or reader of a reply is added. The card changes nothing in how a reply is read: G1 replays 36
  replies and they give the same rounds, kind, value and NEED as on 1.24.62.
- On the bench it moves a:egg-dozens and b:loaf-dozens-b alone (E1). Both are read because they are of the kind,
  not by their wording. F1 holds 22 other wordings (rule 6).
- The card divides nothing and invents nothing: a dozen is twelve.

## The acceptance checks (written before any worker)

**`tests/dozen_grammar.js`** (new) has sections A to I, 26 checks.

- On the untouched 1.24.62 (`node tests/dozen_grammar.js` from the repository root): **15 DOZEN GRAMMAR FAILURES
  (11 passed)**. Failing: A1, A2, A4, B1, B2, B3, C1, D2, E1, F1, G2, G3, H1, H2, H4. Passing: the checks that hold
  1.24.62 still (A3, B4, C2, D1, D3, E2, F2, G1, H3, H5, I1).
- On the sub-lead's stand-in: **ALL DOZEN GRAMMAR CHECKS PASS (26)**. The stand-in is 4,555 characters, made in
  scratch only and thrown away.
- Counts on the stand-in:

| Check | Inputs | Right | Wrong | Safe misses | Rightly quiet |
|---|---|---|---|---|---|
| A1, first review | 278 | 43 | 0 | 67 | 168 |
| A2, second review | 396 | 44 | 0 | 46 | 306 |
| A4, tests/dozen_card.js | 26 | 6 | 0 | 6 | 14 |

- Also on the stand-in: F1 22 fair; F2 57 traps; the reviews' other 1,836 inputs (energy, supply) with 1.24.62's
  cards and none read (A3).
- Two cases change only their route, by the card: 105 questions read routed as egg-dozens, and route() of 2,949
  questions otherwise 1.24.62's (C1).

**`agent/orders/2026-12-19-helps/guard_mends.diff`.** Eight older tests hold egg-dozens and loaf-dozens-b to
total-cost, or the 1.24.60 reviews' dozen inputs to 1.24.59's cards. The diff mends them the way the lead mended
them for water-days last night. It is a diff, not applied. Each test with it, on the stand-in:

| Test | Result |
|---|---|
| cards_orbit (via cards_boot) | 20 |
| cards_travel | 64 |
| prompt_order | ALL PASS |
| review_cards_1260 | 225 shown and right, 0 wrong, 0 other moves |
| review2_cards_1260 | ALL PASS |
| energy_cost_card | 62 |
| supply_days_card | 57 |
| supply_days_grammar | 22 |
| energy_bill_card | 16, passing twice when run alone (see Risks) |

- Unchanged and passing on the stand-in: bench_1245_small (80), bench_run9 (37), rows9b_convert, small_models (59),
  review_supply_1262, review_energy_1261, catalog_1238, ai_layer, tools_fit, lesson_search, bench_run15,
  bench_set_b, given_numbers, review2_energy_1261.
- **The split replay** (old_1.24.62.json) differs in exactly 9 conversations, all egg-dozens (6) or loaf-dozens-b
  (3), and in `after` (the new key aiDozens). buildSystem, kindOf, trimHistory, budget, parse and tools are the same.
  The lead records it again (run_all_lines.txt).

**Probe.** The key is `dozen_card` (probe_lines.txt). It fails on the untouched page and passes on the stand-in.

## What a reviewer should attack (one, opus, not the worker)

Right questions above all, then every listed word for a second meaning:

- Items: "roll" (of cloth or tape), "pen" (for animals), "tile", "chick", "nail", "bottle of oil" (a size?), "ticket".
- Currencies: "cents" with a dollar sign elsewhere, "rand", "yen", "franc" (which franc), "dinar", "birr", with
  singular and plural.
- Prices: "each" against "apiece".
- Asks: "how much do I pay for", "what would I pay for" (who is I: a buyer always?).
- Numbers at the bounds: 2 dozen, 10000 dozen, 0.01, 999.99, 1.5.
- Form: casing, spacing, a missing question mark, and "a" or "an" with the wrong item.
- Things that change the sum: a discount, a deposit or VAT said elsewhere in the same sentence, a second item named
  only by "of", an item with an irregular plural.
- Count the safe misses; they are no harm.
- Then every other question against 1.24.62: cards, route, prompt, search index.

Inputs go to tests/fixtures/review_1263_dozen/ with a replay.

## Left out, and why

- **A second order: none.** One idea at a time, this one to its reviewer first.
- **The 2B's typed lines after a right line** (water-days on the 2B short, 1.24.62; and the typed ANSWER number of
  power-bill on 1.24.61). This is the likeliest next help after this one: the row moved from pass to fail on a
  copied, right card. Mending it means knowing that a later line of bare numbers is the model's own arithmetic and
  not a step. That is rule 7 and near LAB L6 (c), and it needs its own sub-lead.
- **The AI_PROMPT arrow.** Not shown to stop copying (above). It stays as found.
- **The 0.8B** copied no card on any version. Nothing here is planned for it, and egg-dozens on the 0.8B may well
  still fail.
- **The supply card's widening** ("a family of four", commas, weeks). That is the queue's, one alternative at a time.
- tests/dozen_card.js stays out of npm test. Its own checks are of the 1.24.60 contract (total-cost's line changed in
  place). Its questions are judged under the new contract by dozen_grammar.js A4.

## Risks

- "Tested with a stand-in", not "works on the 2B": GitHub's run of the version is the test. Expected, at best:
  egg-dozens passes on the 2B short (it copied both earlier cards there). The 0.8B is unlikely to change. The 4B and
  the 2B library pass already, and the card must not lose them: G1 holds their replies as read.
- The 2B short may copy `=12*3*12` and then type lines of its own, as it did for water-days.
- The probe key must be in the baseline: write it before `init`, or `init` again (the lesson of 1.24.61 and 1.24.62).
- energy_bill_card's A3 (its review2_cards_1260 child) failed twice on the stand-in, in runs made while other suites
  and another agent's browser tests shared the machine. Its output ended at a safe-miss line with no WRONG line. Run
  alone it passed twice (16 of 16, 27 s), and review2_cards_1260 alone passes. The cause was not found. Watch it in
  the whole `npm test`, and do not read a failure there as h1's without running it alone.
