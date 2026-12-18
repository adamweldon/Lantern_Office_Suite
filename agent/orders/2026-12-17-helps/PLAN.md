# Helps for the small models, 2026-12-17: the sub-lead's plan

Two orders, each on its own idea, each to its own reviewer. No third (below).

## What was read

CLAUDE.md (all), LANTERN_LEAD.md (step 4, Scale), tools/PLAYBOOK.md section 2, agent/QUEUE.md "Done in 1.24.60",
the 1.24.60 changelog entry, agent/orders/2026-12-16-rows-join/ (bench-plan.json, the 12 row files of 1.24.58 and
1.24.59, taken-out/AI_ENERGY_COST.html), tests/energy_cost_card.js, review_cards_1260.js, review2_cards_1260.js,
tests/fixtures/review3_1260_energy/ (FINDINGS.md, replay.js, inputs.json), AI_CHECKS (times-one), LIBRARY_CATALOG
(route, the shelves, the calibration), SUITE_INDEX (where cards enter the index). The other kept tests (dozen,
supply-days, resistor, sheet) only as far as the queue says. Nothing of set C.

## t1: times-one is quiet for a 1 the question gives

- **Fault, confirmed:** `tests/times_one_given.js` on 1.24.60: "A 300 W blender runs 1 hour a day ..." answered
  `=300*1*30/1000*15` is questioned as a made-up number, and `A.solve` takes two rounds (10 failures, 22 passed).
- **Mend:** a new module, AI_TIMES_ONE_GIVEN (about 800 tokens), wraps the `times-one` entry of the exported
  `Lantern.assistChecks` in place: same id, same place, same reason word for word; quiet only where every 1 a line
  multiplies by is a 1 the question gives as a quantity (a lone digit 1 before a unit word from a closed list, or
  after a currency sign). AI_CHECKS (12,160 tokens) is not edited; dropping the module gives 1.24.60.
- **Bounded:** a division by 1 is questioned always; a line with more 1s beside a `*` than the question gives is
  questioned; "door 1", "step 1:", "1 milk", "1 in 3", 1.5, 1,500, 1/2 and the word "one" are not given 1s.
- **Why surer than last night:** it changes nothing a model wrote and hands no line over: it only stops a question.
  Its worst case is a made-up 1 that happens to stand beside a given 1 going unquestioned (counted, not hidden: the
  reviewer measures both directions). The guard of 388 kept replies: nothing newly questioned, no other check moves.
- Stand-in (scratch only): 32 of 32. given_numbers, review_12455, ai_layer pass with it; the split replay 1021 of 1021.

## e1: the electricity-bill card, read word by word

- **Evidence:** power-bill fails on all six GitHub runs of 1.24.58 and 1.24.59 (the same first reply on both
  versions for each model) and on Adam's 4B; fridge-bill-b on his 4B on two versions. Only total-cost was shown.
- **Rule 7, judged:** last night's card failed because its appliance and currency were free words checked against a
  deny-list. Every one of the third review's harmful kinds (state words, counts, plural with "a", ratings, "units",
  more than 24 hours, "both" for one) was a word or number the shape let through. A closed grammar reads every word
  and every number: a question it accepts has one meaning, the card's line is that meaning's arithmetic, and
  anything else gets 1.24.60's cards. That is surer than a model that fails the row six times in six. I judge it
  can be; if the reviewer finds a listed word or form with two meanings, take that word out, not add an exception.
- **The grammar is fixed in plan.json** (three sentence forms, 32 appliance names, 20 currencies, hours <= 24,
  whole days, no number with four or more decimals, asked currency = price's currency). No free word anywhere;
  "led", motors, speakers and sources of power are left out on purpose. Misses are safe.
- **Shelf:** each card carries `shelf: "2.1"`; LIBRARY_CATALOG's `route()` gets one addition (a card not in its
  recipe table is put on its own named shelf). For every question given the card the route is total-cost's
  (card-one on 2.1, sure, as calibrated); for every other question (2,131 tried) route() is 1.24.60's. Without it,
  the energy question fell to 7.1 by "numbers", unsure, and the shelf line went from the prompt.
- **Rarity:** each card carries `index: false`, which SUITE_INDEX already honours (it is unused until now), so the
  index's entries, the top ten search scores of 354 questions and their sure passages are 1.24.60's to the ninth
  decimal. Last night's cards moved the scores of bench questions and the sure passages of four.
- **Before a reviewer:** `tests/energy_bill_card.js` runs `energy_cost_card.js`, both review_cards replays and the
  third review's replay (base from git 1.24.59), then shelf, rarity, 20 fair questions, 46 traps, 4 with a number
  left over, contracts, droppability. On 1.24.60: 8 failures. On last night's module: 8 failures (253 traps shown,
  scores moved, route unsure). On the sub-lead's stand-in: 16 of 16; catalog_1238, review_library_1238,
  library_timing, tools_fit, lesson_search, ai_layer, bench_run15, bench_set_b pass; the split replay differs in
  exactly the 11 power-bill and fridge-bill-b conversations (the lead records it again).
- LIBRARY_CATALOG is 9,943 tokens: a heavy order, but its change is one line and a header sentence.

## What a reviewer should attack

- **t1** (one reviewer, opus, not the worker): right replies above all. Questions with a given 1 and a right line
  that is still questioned (units missing from the list, "1-hour", "one"); questions where a given 1 is not the 1
  the line uses ("a lamp runs 1 hour a day; how long will the battery last?" answered `=60*1/1000`); the counting
  across lines; `A1*2` and other names (the old timesOne reads `A1*` as a 1); exponent and quoted strings. Report
  both counts: right lines freed, made-up 1s let through. Inputs to tests/fixtures/review_1261_timesone/.
- **e1** (another reviewer, opus): every listed word and form for a second meaning ("iron" as a metal, "light" as an
  adjective, "pounds" as weight, "cooker" as a stove that burns gas, "fridge runs 24 hours" vs its duty cycle,
  "rand"/"yen" spelling); casing, punctuation, spacing, "per day", "for"; the asked currency; numbers at the bounds;
  questions that are right but miss (count them; they are safe); every other card and route against 1.24.60; the
  search index. Inputs to tests/fixtures/review_1261_energy/.
- The two orders share no module and no idea; a failing review of one does not touch the other. They do meet in
  one place, on purpose: e1's fair questions with "1 hour a day" are taken in one round only with t1 in; both
  tests pass either way.

## Left out, and why

- **A third order: none.** Of the rows failing on two versions or two models, the small-and-exact candidates were:
  rice-scale (the 2B writes `=3 cups * 15 people / 6 people` on both versions, both prompts), which needs a reader
  that strips unit words from a formula and is wrong for `=1 kg / 500 g` or `=2 km + 300 m` unless it knows every
  unit's kind: not small, not exact. moon-weight, parallel, battery-hours: different replies on each model, no one
  rule. egg-dozens, water-days, make-electronics, make-sheet-excel: each failed two reviews last night, by the same
  class of reason as the energy card; one idea at a time, the energy card first. Puzzles and makes: not small.
- The dozen, supply-days, resistor and sheet modules stay out; their tests stay out of `npm test`.
- No probe key beyond `times_one` and `energy_card` (both written, both in expect.probeChanges).

## Risks

- e1's grammar is narrow by design: a rewording of power-bill would miss (safe: the 1.24.60 cards). The small
  models' replies with the card are not known until GitHub runs it: "tested with a stand-in", not "works on the 4B".
- t1 frees a made-up 1 beside a given 1. The reviewer's count decides whether that is rarer than the right lines freed.
- energy_bill_card.js needs the git refs lantern-1.24.59 and lantern-1.24.60 (fetched here; add to LANTERN_LEAD step 8).
