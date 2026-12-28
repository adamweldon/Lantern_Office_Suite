# A card shows its own ANSWER line (plan, 2026-12-27, sub-lead)

For Adam's focus line of 2026-12-10; `agent/orders/2026-12-26-helps/RUNS.md`, section 4, order 1. One order, `a1`, with a
reviewer. It can go in tonight. No module code is written here. The numbers below come from throwaway prototypes held in
memory and injected into the source as the tests read it; nothing in the tree was changed.

## 1. What is there

- **AI_PROMPT** (12,300 characters, over the limit). `P.assist` builds the short prompt, for the modes `short` and `library`. The full
  prompt is built in ASSIST_CORE.buildPrompt and does not pass through it.
- **AI_PROMPT must not be edited.** `tests/supply_days_grammar.js` (H3) and `tests/dozen_grammar.js` (H3) hold AI_PROMPT, ASSIST_CARDS, ASSIST_CORE and
  AI_RECIPES to 1.24.61 and 1.24.62 byte for byte. So no edit, no hook line in AI_PROMPT, no split, and no new field on the cards.
- **It need not be.** `Lantern.assistPromptFor` calls `P.assist` as a property of `Lantern.aiPrompt`. A later module can wrap that property,
  as AI_CARD_LINE wraps the checks.
- **Cards.** 62 in `Lantern.assistCards`, in five modules or more. What a card gives is its `out`; `assistCardFits` may hand over a copy with another
  `out` and line (an orbit asked in hours), so the text is made from the card passed in, never from a table by id.
  Each card has one = line. Not every `out` can stand after a number:

| `out` | cards | line shown |
|---|---|---|
| begins with a unit or a counted thing (hours, m/s, kg, plants, eggs a week, km above the surface, litres for the trip ...) | 51 | `ANSWER: {result} <out, whole>` |
| "total, same currency" | total-cost | `ANSWER: The total is {result}.` |
| "the cost, in the currency of the price" | energy-cost, energy-cost-two, dozen-cost | `ANSWER: The cost is {result}.` |
| "the days it lasts" | supply-days | `ANSWER: {result} days` |
| "converted value", "same unit as the recipe", "bags (rounded up)" | unit-convert, scale-recipe, count-bags | `ANSWER: {result}` (the unit is the question's; "bags" may be cans) |
| "level teaspoons of sugar (and ...)" and the salt one | ors-sugar, ors-salt | `ANSWER: {result}` and `out` up to " (" |
| bleach | water-bleach | none: that prompt stays as it is |
| any `out` not known | a later card | `ANSWER: {result}` |

- **After the model writes**: parseReply takes the ANSWER line, finalAnswer puts the number in for `{result}`; AI_CARD_LINE already hands
  back `ANSWER: {result} hours`, the same shape, and reads "# level teaspoons of sugar". Tried: the bench's own sum for each of the 75
  sums of sets A and B that have a card (bleach left out), with the line above under it, through `Lantern.assist.solve`: 75 of 75 taken in
  one round, no flag, passed.

## 2. The shape

In the short and library prompts, only when a shown card **fits the question whole**; otherwise the prompt is 1.24.68's byte for byte.

The last rule but one, now (174 characters):

    - Finish with one line: ANSWER: <sentence with {result} where the number goes>. Lantern works the
      number out and puts it in place of {result}: never type a result yourself.

becomes (159):

    - Lantern works the number out and puts it in place of {result}: never type a result yourself.
    - Finish with that recipe's ANSWER line, {result} left as it is.

and each card shown gets one line directly under its = line, indented the same:

      gives: volts
      =VOLTS({amps},{ohms})
      ANSWER: {result} volts

So the only "ANSWER:" in the prompt is the card's own, and the sentence the 2B copied stands far above it. "{result} left as it is" is there
because the rule above says to put a value in place of each {name}.

**Fits whole** (rule 7: surer than the model). All of:
- as many numbers in the question as the card has number blanks (an extra number means another step or a card that does not fit:
  "A 5 kg bag costs 1200. How much do 18 kg cost?" is given `={price}*{qty}`);
- no other unit or amount asked than the card's own ("in km/s", "how many nights", "in tonnes", "what fraction", "in what year": the
  place-bearing card is shown for "In what year did Mandela become president of South Africa?");
- total-cost: only "How much do(es)/will/would <a number> ... cost?", not change, each, one, how many;
- ORS: exactly one of sugar and salt is named, and it is the card's; not cups, grams, tablespoons.
Left alone too: a prompt that offers NEED, and any prompt that shows the bleach card.
With two cards shown, one that fits is enough: the other gets the bare `ANSWER: {result}`.

**Size** (152 formula questions of sets A and B, prototype): 66 prompts move in short and the same 66 in library, by +4 to +48 characters,
12.5 on average (about 3 tokens on 1,440 characters). The full prompt: 0 move. (121 of 123 there write `{result}` already.)
The prompt cache: the full prompt's fixed start is untouched; in the library prompt the shared prefix is untouched, and the changed rule
stands after a line that already differs between questions with a card and without.

## 3. The tests

Found by grep for whatever can reach `P.assist` (`buildPrompt`, `aiPrompt`, `.solve(`, a stand-in 2B or 0.8B, `setMode`), then **run**, one at a
time, with a cruder prototype injected in memory after AI_CARD_LINE (words under every card but bleach, so it moved more prompts than the order will).

**Will fail, and the lead mends (three files, one line each):**

| file | what it holds | why it moves |
|---|---|---|
| `tests/prompt_order.js` (d) | the short prompt of 152 questions is 1.24.56's by hash | run: (d) failed, the other 17 passed |
| `tests/dozen_grammar.js` E2, H1 | every bench prompt (short, full, library), and the short one with AI_DOZENS cut, is 1.24.62's | read, not run: needs git lantern-1.24.62 |
| `tests/supply_days_grammar.js` E2, H1 | the same against 1.24.61 | read, not run: needs git lantern-1.24.61 |

The mend: the module keeps the function it wrapped as `Lantern.aiAnswerShown.plain`. The test puts it back before it compares, so it goes on
holding everything else about the prompt:

    // (1.24.69) the card's own ANSWER line (AI_ANSWER_SHOWN) is meant, and held by tests/answer_shown_1269.js: compared here without it
    if (L.aiAnswerShown) L.aiPrompt.assist = L.aiAnswerShown.plain;

In prompt_order.js: after `var L = w.Lantern, A = L.assist;`. In the two grammar tests: just before "---- E. the prompts", for `L` and for `LD`
(the page with the card's module cut out). Do **not** record prompt_order's baseline again. H3 in both stays green because no module is edited.

**To add to:** `tests/ai_isolation.js` (AI_ANSWER_SHOWN in MODS); `tests/run_all.js` (the new test and the review's replay; the title of
prompt_order says "the short prompt untouched": add "but for a card's ANSWER line"); `foreman.probe.js` (key `answer_shown`), then
`node tests/foreman_probe.js --keep` and see that only that key moved.

**Hold prompt text and passed with the prototype:** small_models (its feed regex allows the new line; under 1,700 characters),
bench_1245_small, bench_1246_small, given_numbers (its baseline holds the numbers line, not the prompt), tools_fit, catalog_1238 and the two
library reviews (they compare library with short in one page), ai_layer, card_line_1266, review_card_line_1266, review2_card_line_1266,
review2_electronics_1237 and review_notes_ans_1237, review_12456, and the Chat replay of 1,021 conversations (IDENTICAL: Chat does not use `P.assist`).
**No recording of the Chat replay is needed.**

**Reach it and passed:** cards_travel, cards_orbit, energy_cost_card, supply_days_card, question_say, rows9b_amps, _convert, _parallel, _element,
bench_1244_4b, 1247, 1248, 1258, 1260, 1262, 1263, 1266, 1267, 1284, 1285, bench_run9, 11, 14, 15, puzzles, chat_routing, library, health,
jul20_assist_astro, review_12455, review_12457, open_modules, lantern_setup, seams_t3_reader_line_1268, ai_doors, ai_actions,
ai_make_docs, other_body_gm, one_engine_review (1, 2), one_starter, review_rows9b (1 to 3), library_local, library_files, library_panel,
control, electronics, givens_1236, station, sheet_names, door_rows_header.

**Failed, but not in `npm test`:** dozen_card.js and times_one_given.js. They test modules since taken out (no `Lantern.aiCardDozen` or
`aiTimesOne` in the page) and fail on the untouched source too (45 and 10 failures).

**Not run:** energy_bill_card.js (needs git lantern-1.24.59 and 1.24.60; it does not build prompts by grep), ai_isolation, the foreman probe,
every browser test, and the suites that do not reach the prompt by grep. `tests/browser/bench_headless_e2e.py` and `food_e2e.py` use a stand-in small
model that answers by the question, not by the prompt's words (read).
Before the whole run: `git fetch origin` the old versions LANTERN_LEAD.md names; this clone has only 1.24.68.

## 4. Order 2 waits

"The = line is right, write both lines" (AI_RESULT_CHECKS, another module) would not collide. It waits because (1) the next bench run could
not tell which of the two moved a row; (2) that the = line is right is known only for a card with a closed grammar, and AI_CARD_LINE's two
reviews show what saying it more widely costs (753 wrong of 8,267); (3) if `{result}` is written, the message is hardly sent.

## 5. Seen on the way, not in this order

- **power-bill is offered NEED with nothing missing.** energy-cost-two has 6 blanks and the question 5 numbers (both run 5 hours), so the
  short prompt says it may be asked for. The card has a closed grammar that reads the question whole: that could decide. Its prompt stays as it is here.
- The place-bearing card is shown for the Mandela question; hohmann-time (radii) for "a 200 km orbit" (hohmann-moon-b).

## 6. After the run

Read GitHub's next run for: first replies with a card that hold `{result}` (0 of 246 for the 0.8B and for the 2B, 29 of 123 for the 4B
library); the sentence "never type a result yourself" copied into the answer (16 of 45, 2B library); `{result}` filled or
dropped; miles-speed, ors-five-litres, plants. The score may move little. That the example causes it is a link, not proven.
