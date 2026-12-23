# Helps for the small models, 2026-12-22: the sub-lead's plan

One order, h1: a new module, AI_CARD_LINE. It is section 6 of `agent/orders/2026-12-21-helps/RUNS.md`, made exact. No
existing module is edited. `plan.json` has the rule; this file has the reasons.

## What is wrong today

The 2B copies a recipe's line rightly and types a number of its own under it. Lantern takes the last line, faults the
right one ("worked out but never used"), does not say which is wrong, gives no line to write and offers NEED. None of
the 24 failed replies in RUNS.md was mended by that. And `=6*5`, `=30` for the sugar in 5 litres of ORS, which is right,
is questioned; the 2B with the library prompt then answered 5 teaspoons. That one is Lantern's doing, on a health question.

## The way in

`Lantern.assist.solve` and Chat both gather doubts from `Lantern.assistChecks` and ask `Lantern.aiQuestionSay` for the
words. The checks are given the question and the lines; the words hook is given only the doubts. So the module wraps, in
place, the two checks that speak here (`unused-step`, `number-not-in-question`) and the words hook. Wrapping in place
is what AI_NEED_RECIPE does to `aiNeedAnswer` and AI_ENERGY_COST to a card's `when`. "A card was offered" is
`Lantern.assist.match(question)`, the call the prompt itself is built from.

What follows from that way in:

- **No round is ever added.** The module speaks only where one of the two old checks already had a reason.
- Lantern puts no number in the model's place. The reply kept is the model's. If it writes the same again, the person
  sees "Lantern still questions this answer" with the recipe's line and what it gives.
- With the module cut out the page is 1.24.65.

## The decisions, and why

1. **When is the card's line the whole sum? Only when the question is accounted for, word by word and number by number.**
   This is what 1.24.60's reviews asked for. Either the card has a closed grammar of its own, or every word is the
   card's own or on a short closed list, and every number has a blank. "There and back", "a quarter off", "lead-acid",
   "whole", "minutes" (on an hours card), "after 3 days" are then not accounted for, with no list of refusals.
2. **The placing of the numbers must not matter.** They are put in the blanks by unit, every way that fits, and must
   give one value. So 3 cups, 6 people, 15 people is left alone, and `=40/(5*2000)` is not the card's line.
3. **Exactly one card may read the question.** ORS sugar and ORS salt are offered together; only the one the question
   names reads it.
4. **A number that could be a last step in the head is left as today,** even where the question is read whole: rounded up
   or down, a unit's step (60, 24, 1000 ...), twice, half, a step of 5% (a battery used to 80%), or a number of the
   question used once more or once less ("800 grams a day" for all the goats, or for each).
5. **Health cards agree but are never handed back.** `ors-*` and `water-*`: a right number is no longer questioned; a
   different one is treated as today. A miss there is safer than a line in Lantern's name.
6. **Gallons and ounces are left out:** two sizes of one, two kinds of the other. The model may be right for its country.
7. **The words do not repeat the typed number,** because a small model copies what it is sent. The two lines to write
   stand last, with nothing after them.
8. **A rounding of four figures or more is left to Lantern's older rule** (AI_RESULT_CHECKS), which puts Lantern's own
   result in and says so.

Left out, and safe: geo-period (2 of the 24), whose "equator" no list has. Adding a word because a bench question needs it
is rule 6. miles-speed as some older runs have it (`=CONVERT(26,"mile","km")`, then `=13.125`) is not the card's whole
line, and is left as today.

## The checks

`tests/card_line_1266.js`, 21 checks.

| | on 1.24.65 | on the sub-lead's stand-in |
|---|---|---|
| A1-A6 the kept rows (12 replies, 5 questions) and 5 other questions | fail | pass |
| B1 agreement | fails | passes |
| C1, C2 55 replies where the line must not win | pass | pass |
| D1-D3 355 kept calculation replies; 601 replies of the 1.24.7 reviews | pass | pass |
| D4 3,832 questions of seven reviews, cards filled every way round | passes (nothing is named) | passes: 11,920 lines named right, 0 wrong |
| E1, E2, E6, E7 the words, the shape | fail | pass |
| E3-E5 | pass | pass |
| total | 11 fail, 10 pass | 21 pass |

- The repository keeps the rows of 1.24.62 and before, not the replies of 1.24.63 and 1.24.64. The test finds them itself.
- The stand-in was made in scratch only, about 8,700 characters, and is thrown away. It is not handed on.
- The guard suites named in `plan.json` were run on it: all pass but `given_numbers.js`, which holds the old doubts word
  for word. `guard_mends.diff` mends that; the mended test passes on 1.24.65 too. The Chat replay differs in 8 of 1,021
  conversations (named in `plan.json`; known by their row, not each read).
- **D3 is weak evidence:** the module reads none of those 601 replies, so it shows only that it keeps quiet there.
- **No model ran.** The "obeying" replies are a stand-in's.

## What could go wrong

- **The 2B may not write the two lines.** Every message so far failed. Then nothing is gained but the agreement half, and
  nothing is lost: same rounds, same value.
- **At most** about 6 rows a run for the 2B's short prompt and 3 for the library one; nothing for the 4B, next to nothing for
  the 0.8B. The scores moved by more than that between processors: read the rows, not the score.
- **The must-not-win cases, the word lists and the stand-in are one hand's.** That is how 1.24.60's helps passed their own
  tests. The reviewer matters more than this test. Ask first for questions made ONLY of a card's own words that mean
  another sum, and for right last steps that no ratio in decision 4 covers.
- **If the first review finds more than a stray wrong line handed back:** do not add refusals. Keep decision "agrees" alone (the
  ORS fix), take the message out, and run a second review of that.
