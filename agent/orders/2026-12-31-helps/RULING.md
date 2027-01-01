# The helps of 1.24.72: a question Lantern has read whole (sub-lead, 2026-12-31)

For Adam's line of 2026-12-10. Two orders, three new modules, no old module edited. `orders.json` has the contracts;
this file has the reasons. **No model has run on any of it.** The numbers below are from a throwaway prototype, kept in
scratch and not handed on; the worker should not ask for it.

## One correction first

The queue says "the card's line must hold no placeholder a model can copy". RUNS.md section 3 shows the opposite for
`{result}`: the 2B (short) copied it in 7 of 8 replies and **all of those passed**, because Lantern puts its own number there.
What went wrong is the typed number (2B, library). The placeholders that do harm are the recipe's blanks, `{stored}`,
`{people}`: the 0.8B does not fill them (`= 5 days`, `= 1000`, `= 36`). So `{result}` stays and the blanks go.

## What was chosen

**h1: the sum is written out in the prompt** (AI_CARD_READ, AI_CARD_FILLED; short and library prompts). Where one of the four
closed grammars read every word, the model gets the question and two lines to copy: `=2000/(5*40)`, `ANSWER: {result} days`.
Rules 1, 2, 4, 5. It answers:

| row | model, versions | what it wrote |
|---|---|---|
| water-days | 0.8B short and library, 1.24.69 and 1.24.70 | `= 5 days`; `= 1000` |
| egg-dozens | 0.8B, every run of 1.24.58 to 1.24.70 | `= 36` |
| bus-hours | 0.8B short, 1.24.69 and 1.24.70 | `= 3 hours`, after passing on 1.24.68 |
| miles-speed | 2B library, 1.24.69 and 1.24.70 | `ANSWER: 1.6875 hours`, `1.65 hours` typed under the right line (1.05) |
| power-bill | 0.8B, 1.24.58 to 1.24.70 | `=60*5+100*5+...`; its short prompt also offered NEED with nothing missing |

**h2: a wrong sum for such a question goes back once with the same two lines** (AI_CARD_BACK; Assist, the bench and Chat,
every prompt). Ideas 1 and 3 of RUNS.md as one rule. Today `= 36`, `= 1000`, `=2000/40*5` and power-bill's 11.25 are shown to the
person with **nothing said**; `= 5 days` goes back with an offer of NEED. It answers power-bill on the **4B full** (the same line on
1.24.68, 69 and 70; that prompt is not touched by h1), and the rows above if the 0.8B does not copy.

h2 comes after h1 because it uses AI_CARD_READ. If a review takes AI_CARD_FILLED out, AI_CARD_READ and h2 stand without it
(tried; only the row M1 of its test, the place in the file, then needs a word changed). If h2 goes, h1 stands.

## Why a review may pass it

- The two reviewed-and-failed ways (words judged by lists, numbers counted) are not used. The reading is the four parses only.
  Of 2,040 questions of five older reviews that carry an answer, 774 are read and **774 lines give the reviewer's own answer**.
- Rule 6: nine bench questions of 334 (sets A and B) are read, by grammars that read hundreds of others; no module names one.
- Rule 7: h2 speaks only where the grammar read all of it, and is silent for anything near right (rounded, in steps, another unit).

## What it does not do

- **It is narrow.** The grammars read few wordings (186 of 199 fair questions of 1.24.69's second review get nothing). At most five set A rows
  a run can move: about 4 for the 0.8B, 1 for the 4B full, 0 or 1 for the 2B. That is inside the noise between processors: **read the
  rows, not the score.**
- That a small model copies two lines standing last is likely (the 0.8B copies the finished example's ANSWER line), not proven.
- In Chat only h2 works: Chat's prompt does not pass through `aiPrompt.assist`. A reply there that cannot be run is as before.

## What was left, and why

- **Idea 2 (Lantern puts {result} where the model typed a number).** Changes a reply; Chat already mends the sentence
  (AI_RESULT_CHECKS, repair); h1 takes away its one row's cause. See the next run first.
- **A NEED on such a question** answered with the two lines: built in the prototype, it changed what four older tests hold, and
  no NEED is in the rows of 1.24.68 to 1.24.70 read in RUNS.md for these questions. Left.
- **The full prompt.** A filled line there would be right too, but one change at a time: h2 alone shows what the 4B does with it.
- **Cards with no grammar** (battery-hours, moon-weight, parallel, rice-scale): a filled line for them is what 1.24.60 and 1.24.66
  lost. A fifth grammar, read word by word, is the way, one a version; battery-hours has the strongest rows.

## For the reviewers (they get the goal and the candidate, not this file)

**h1.** Right ones first: 30 or more questions of each grammar written before reading it; for each one read, work the sum by hand and
compare. Then: a question whose words read but mean another sum (each, a day for all, a price per dozen); numbers that could be read two ways
(1.200, 05, 0.0000001, 20 digits); a question over two lines, or holding `QUESTION:`, `ANSWER:`, `{result}` or `$&`; the card list empty or
another's; ORS and bleach, which must not move by a byte; the full prompt; the modules cut out one at a time.

**h2.** Right replies above all: 40 or more a grammar, in steps, turned about, rounded, a last step in the head, another unit (weeks,
seconds, cents), two results, a right line with words after it, a table, a check at the end. A right one that is handed the lines and was not
questioned before is a fault. Known and accepted: **silent** for a wrong reply exactly 60 or 100 times off (the hours shown for minutes), or with the
right number in any step; money in thousandths (fils) goes back. Then Chat: a second question in the same chat, passages read before, the note
the person sees; a model that writes the same again; and AI_CARD_LINE's own replies, which must be as on 1.24.71.

## Tests, as they fail today (`src/lantern.inner.html`, 1.24.71)

- `tests/card_filled_1272.js`: 3 passed, 13 failed (no `Lantern.aiCardRead`; on the stubs 9 and 7). Prototype: 16 of 16.
- `tests/card_back_1272.js`: 4 passed, 8 failed (`= 5 days` goes back with NEED, the others not at all; on the stubs 6 and 6). Prototype: 12 of 12.
- What passes today are the "hold" rows.
- `probe-helps.js`, run in jsdom with the probe's own helpers, not in the browser: "not built" on the stubs; no failure on the prototype.

## Records that move (found by running the prototype)

Run with it: about 120 node suites that reach the prompt, the checks or the bench, and the Chat replay (some before the
prototype's last change, the rounding rule in `agrees`; so the whole `npm test` may show one more). Not run: `npm test`, any browser
test, the foreman's probe.

| with | file | what | mend |
|---|---|---|---|
| h1 | `foreman.probe.js`, key `answer_shown` | reads the line under the card, which is no longer shown | the two lines in `probe-helps.js`, part 2, **before `start`** |
| h1 | `tests/answer_shown.js`, `review_answer_shown_1269.js`, `review2_answer_shown_1269.js` | the same | after `var L = ..., L0 = ...`: `if (L.aiCardFilled) L.aiPrompt.assist = L.aiCardFilled.plain; if (L0.aiCardFilled) L0.aiPrompt.assist = L0.aiCardFilled.plain;` (tried) |
| h1 | `tests/given_numbers.js`, "the prompt's numbers line" | those questions' short prompt has no numbers line | the same line for L |
| h2 | `tests/given_numbers.js`, "guard: of 388 kept replies" | wrong replies now questioned by card-differs | leave that id out where `aiCardRead.read(q)` reads |
| h2 | `tests/question_say.js`, water-days with three doubts; `tests/bench_1245_small.js`, "left failing"; `tests/bench_1247.js`, "left for the next version"; `tests/rows9b_convert.js`, egg-dozens | each wrote down that no line to write went back | now it does: expect the two lines |
| h2 | `tests/dozen_grammar.js` G1 and `tests/supply_days_grammar.js` G1 | kept replies to these questions were "read as on 1.24.62" (1.24.61): the wrong ones now go back | cut AI_CARD_BACK out of the page before G1, or hold the new rounds by name |
| h2 | `tests/review2_answer_shown_1269.js`, KNOWN B | 3 known-wrong rows become 1 | the count |
| h2 | the Chat replay (`old_1.24.70.json`) | 19 of 1,021 conversations, all power-bill, water-days, egg-dozens or miles-speed; 7 take one more call; buildSystem and the rest identical | read the 19, record again |
| both | `tests/ai_isolation.js` | three modules more | add the names |

`prompt_order`, `dozen_grammar` and `supply_days_grammar` put back `aiAnswerShown.plain` already, which goes under h1 too: their prompt rows are unmoved.
The two grammar tests need `lantern-1.24.59`, `-1.24.61` and `-1.24.62` fetched; this clone has none of them.
