# Helps for the small models, 2026-12-18: the sub-lead's plan

One order (s1), to one reviewer before anything else is built on it. Decision (A): the electricity-bill card did
no harm and its line was copied; the next help built its way is the days-a-store-lasts card (water-days).

## What was read

CLAUDE.md (all), LANTERN_LEAD.md (step 4, Scale), tools/PLAYBOOK.md section 2, agent/QUEUE.md "Done in 1.24.61" and
"Done in 1.24.60", agent/orders/2026-12-17-helps/ (PLAN.md, plan.json, run_all_lines.txt), the 1.24.61 and 1.24.60
changelog entries, agent/LAB.md L6 and L8 and "From the lead" (2026-12-16). GitHub's logs of lantern-1.24.61 (run
50300290209, six jobs) and lantern-1.24.60 (run 50087151338, six jobs), read with scripts. The rows of 1.24.58 and
1.24.59 in agent/orders/2026-12-16-rows-join/rows/. AI_ENERGY_COST, ASSIST_CORE (solve, finalAnswer), AI_BENCH (rows),
LIBRARY_CATALOG (header, route), the taken-out AI_SUPPLY_DAYS, tests/supply_days_card.js, review_cards_1260.js,
review2_cards_1260.js and both reviews' FINDINGS.md. Nothing of set C.

## Evidence: GitHub's runs, 1.24.60 then 1.24.61

| model | mode (prompt) | 1.24.60 score, min, processor | 1.24.61 score, min, processor | compare_runs | power-bill 1.24.60 -> 1.24.61 | card's line copied |
|---|---|---|---|---|---|---|
| 4B | auto (full) | 126/134, 116, EPYC 9V74 | 119/134, 176, EPYC 7763 | +1 -8, p 0.04, processors differ | fail -> fail `=60*5*30/1000+100*5*30/1000*0.15` (11.25) | no |
| 4B | library | 122/134, 142, EPYC 9V74 | 122/134, 71, EPYC 9V45 | +2 -2, p 1.0 | fail -> PASS `= (60*5 + 100*5)*30/1000*0.15` | yes |
| 2B | auto (short) | 94/134, 111, EPYC 7763 | 87/134, 52, EPYC 9V45 | +7 -14, p 0.19 | fail -> PASS `=(60*5+100*5)*30/1000*0.15` | yes, exactly |
| 2B | library | 95/134, 170, Xeon 8370C | 96/134, 140, Xeon 8573C | +1 -0, p 1.0 | fail -> PASS `=(60*5+100*5)*30/1000*0.15` | yes, exactly |
| 0.8B | auto (short) | 66/134, 37, EPYC 9V74 | 66/134, 30, EPYC 9V45 | +0 -0 | fail -> fail `=60*5+100*5+0.15*30*30*1000` | no |
| 0.8B | library | 52/134, 62, EPYC 7763 | 53/134, 68, Xeon 6975P-C | +10 -9, p 1.0 | fail -> fail `=60+100+5*5+0.15*30*30` | no |

- **power-bill** passed 0 of 18 GitHub runs on 1.24.58 to 1.24.60 and 3 of 6 on 1.24.61: exactly the three runs
  where the model copied the card's line. Every mode showed the card (replayed here: the card is the one recipe in
  the short, full and library prompts). Not copied: the 4B with the full prompt (7,575 characters, every function,
  and the card's line followed by "-> the cost, in the currency of the price", which the rows of 1.24.6 said is
  copied) wrote its own line with a precedence slip; the 0.8B, both prompts, wrote sums of the numbers as on every
  version before.
- In all three passes the model also typed a number in the ANSWER (11.25, $4.50, 11.25 dollars) in place of
  {result}. Lantern questioned it once ("the ANSWER says 11.25, but Lantern's lines give 3.6: put {result}"), the
  second reply did not mend it, and the kept reply is the right sum with Lantern's warning under the sentence ("Trust
  the computed number"). The person sees 3.6 and the warning. This is the 2B's known habit (queue, 1.24.60: a result
  typed by hand after a right sum), not the card's doing; left out below.
- **fridge-bill-b** is in set B, which GitHub does not run: no row on either version. Adam's runs are the only place
  it can be read.
- **Did the card spoil a right answer (rule 7)?** No. The page's source differs from 1.24.60's only in the header,
  `version:`, one line of LIBRARY_CATALOG and the new module. A.solve's prompt (short, full, library) differs from
  1.24.60's for power-bill alone of the 167 set A questions, and the grammar reads 2 of 408 bench texts (power-bill,
  fridge-bill-b). Every question 1.24.61 lost is elsewhere (makes, doors, chat, puzzles) and on another processor;
  the 4B auto run (p 0.04) moved to the EPYC 7763, the processor whose 4B replies repeat old ones word for word
  (CLAUDE.md, "A run's replies follow the processor it gets"), and took 176 minutes. Not the card's.
- **The helps still out, by their rows** (GitHub runs of 1.24.58 to 1.24.61, 24 runs; and Adam's):
  - water-days: the 0.8B on all 8 runs (`=5*40/2000`, `=5+40+2000`); the 2B library on all 4 versions with the same
    reply (`=2000/40*5`); the 4B full prompt on 1.24.61 (`=5*40`, `=2000/800`, then NEED, the reply Adam's 4B wrote
    on 1.24.56 and 1.24.57). Three models, the same reply on four versions. No card is shown to any of them.
  - egg-dozens: the 0.8B on all 8 (`= 36`); the 2B short on all 4 (`=12*12`); Adam's 9B. Two models on GitHub.
  - make-electronics, the base-resistor message: 2B library (2), 4B library (2), 4B full (1). A message, not a card;
    its second review found 141 wrong of 564 by reasons a closed grammar of a question does not reach.
  - make-sheet-excel, the total line: 5 rows of the `SUM([Labour],...)` kind; the rest are other faults. Its second
    review found 15 wrong lines and 42 that let another cell through: needs a sheet's cells compared, not a grammar.
- Rows kept as the custom is (agent/orders/2026-12-16-rows-join/rows/): the failed rows of the six 1.24.61 runs in
  `rows/rows_1.24.61_{4b,2b,08b}_{auto,lib}.jsonl`; and power-bill and water-days of all twelve runs, passed and
  failed, with each run's processor, score and minutes, in `tests/fixtures/bench_run_1.24.61_card_rows.json`, which
  `tests/supply_days_grammar.js` (G) replays.

## The decision: (A), and the help is water-days (AI_SUPPLY_DAYS)

The card did no harm and its line was copied where it passed; the 2B copied it to the character in both prompts. The
strongest of the four still out is water-days: it fails on all three models, with one reply repeated on four
versions, and its card is the one shape the energy card proved (a recipe whose blanks are the question's numbers).
egg-dozens is next by rows; the resistor message and the sheet line are not this idea.

**Why it is surer than the model (rule 7).** The model writes `=2000/40*5` (1000 days) or `=5*40/2000` (0.1) for a
question whose only reading is 2000/(5*40). The card is offered only where the WHOLE question reads as the grammar in
plan.json: every word is from a closed list, every number is one of the three blanks with its unit, the store's unit is
the use's unit, the member the amount is "per" is the group's own member, and nothing is left over. 1.24.60's card was
taken out for its free words (`[a-z]+` for the store's noun and the member: "per household", "200 litres each", "6
hundred", "rice eaten, maize stored"); every one of those is outside the new grammar, and each has a trap in the test.
Words with two meanings are left out, not excepted: feed, fodder and hay (feed-total's words: a sentence with them
already gets another card), herd, flock, village (a group with no member named), "each day", "full", any number in
words. A miss is safe: the prompt is 1.24.61's.

**What is bounded.** The card has no shelf of its own (route() and SURETY stay 1.24.61's: no recalibration, and
LIBRARY_CATALOG is not touched); it is out of the search index (`index: false`); no check, hint or reader of a reply is
added; it changes nothing in how a reply is read (G1: 24 bench replies give the same rounds, kind and value as on
1.24.61). On the bench it moves water-days alone (E1). The days are the plain quotient (11.1 for 2000/(6*30)); the
sentence is the model's. It gives no figure of how much water a person needs (no invented quantity).

**Stand-in (scratch only, thrown away).** About 970 tokens. `tests/supply_days_grammar.js` 22 of 22;
supply_days_card 57; review_cards_1260 0 wrong; the second review's 402 supply inputs 0 wrong (50 right, 60 safe
misses); catalog_1238, review_library_1238, ai_layer, small_models, tools_fit, lesson_search, bench_run15, bench_set_b,
given_numbers, review_energy_1261, review2_energy_1261 pass unchanged. Four older guards hold water-days to its old
card list (cards_orbit, cards_travel through tests/cards_boot.js; prompt_order; energy_bill_card E2 and E3; and
review2_cards_1260's ruling that supply inputs are as on 1.24.59): `guard_mends.diff` here mends them the way the lead
mended them for power-bill last night (all pass with it). The split replay differs in exactly 7 conversations, all
water-days (bench_run_1244_08b, _1244_2b, _1245_08b, _1245_4b, _1246_08b, _1247_4b, _1266_4b).

## What a reviewer should attack (one, opus, not the worker)

Right questions above all, and every listed word for a second meaning: "camp", "team", "crew" (of what?), "need",
"grain" and "corn" (two meanings in two countries, the same unit both sides), "l" beside a number (1 or l), "g",
"gallon", "sheep" (singular and plural), "the" store, "how long, in days", numbers at the bounds (1 person, 100000,
0.12, 1.50), a whole-days reading of "how many days" (is 11.1 right for 2000/(6*30)?), a store named with stuff the
use does not name, plural and singular verbs, casing and spacing. Count the safe misses (they are no harm). Then every
other question against 1.24.61: cards, route, prompt, search index. Inputs to tests/fixtures/review_1262_supply/ with a
replay.

## Left out, and why

- **A second order: none.** egg-dozens is the next by rows and wants the same way; one idea at a time, this one to
  its reviewer first.
- **The typed ANSWER number** (all three power-bill passes): Lantern questions it and shows the person the right
  number with a warning. Replacing the model's number needs to know which number in the sentence is the result
  ("over 30 days is $4.50" holds two): rule 7, and near LAB L6 (c). Not tonight.
- **The full prompt's arrow after every card's line** (AI_PROMPT, owned by no order): the 4B with the full prompt is
  the one run of the three bigger ones that did not copy the card. One row; read it again on 1.24.62.
- **The 0.8B** copied no card on any version. Nothing here is planned for it.
- The dozen, resistor and sheet modules stay out; their tests stay out of `npm test`.

## Risks

- The 2B library run water-days could still fail by the typed-number habit (the sum right, the sentence wrong): the
  bench grades the sum, so it would pass, with Lantern's warning shown to a person.
- "Tested with a stand-in", not "works on the 2B": GitHub's run of the version is the test.
- The probe key `supply_card` is written after `init`: write it into foreman.probe.js and run `init` again before
  `plan` (last night's lesson), or it is not in the baseline.
