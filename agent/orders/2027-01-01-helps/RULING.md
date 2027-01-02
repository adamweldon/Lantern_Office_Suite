# The help of 1.24.73: the number goes into the line (sub-lead "helps", 2027-01-01)

For Adam's line of 2026-12-10. One order, h1, one old module (AI_CARD_FILLED, 1,934 characters), no new one. What the runs
say is in `RUNS.md`. **No model has run on the change.**

## What was seen

On GitHub's run of 1.24.72 the small models copied the written-out sum in 24 of 25 replies, and `{result}` in none. They typed
a number there: wrong in 13 of 25, and still wrong in 12 after Lantern had asked once. All 25 pass the bench, which grades the
sum. In Assist the person reads "1.98 hours" with a red line, "The AI's sentence does not match Lantern's computed result
below. Trust the computed number." The ruling of 2026-12-31 kept `{result}` because the 2B had copied it under the older card. Under
the new text it does not.

## What was chosen

**h1: the ANSWER line given to copy holds Lantern's own number** (`=2000/(5*40)`, `ANSWER: 10 days`). Lantern has worked the sum
out before it writes the prompt; it only did not say so. Rules 1 (what the model is likeliest to write comes out right), 2
and 4. It changes what is shown, not what the model wrote, so a model that types something else is questioned as today.

- The number is written by `Lantern.assist.fmtResult`, as in the sentence today: a person sees the same words as where
  `{result}` was copied. A number that would be written with an exponent (1.1111e-7) keeps the text of 1.24.72.
- It helps every question the four grammars read, not the bench's five: of the last review's 670 questions, 370 are read, and on
  a throwaway prototype (scratch, not handed on) 369 lines hold the reviewer's own number; the one left is an exponent.
- "review": true, for it fills. Sonnet: one small module, the text given word for word, the check written.

**What this does to the bench, said plainly.** For these questions (five of set A, four of set B) the model now only has to
copy. Their rows say that the copying works and no longer say anything of the model's arithmetic. That was true of the sum
from 1.24.72. The score will hardly move, for these rows pass already; what moves is the sentence. To read on the next run:
the ANSWER line of the five rows, `first` above all, and the rounds (11 or 12 second askings should go).

**A risk to watch:** with the answer standing there a model may write the ANSWER line alone and leave out the sum. Then nothing
is computed and the row fails. In 1.24.72's rows no reply left the sum out.

## What was left, and why

- **Lantern puts its number over the one the model typed** (idea 2 of 2026-12-30). It changes a reply, and would need a
  reader of sentences; h1 takes the cause away. If the next run still shows wrong numbers, this is the next step, for replies
  whose = line is the written one.
- **The check passes over a wrong number that is also in the question** (`5 days`, a family of 5). In AI_RESULT_CHECKS, not
  mine, and the number may well be the question's ("5 people"). h1 removes the case for these questions only.
- **`{result}` kept, with "never type a result yourself" put back.** The older text with that sentence was copied by the 2B short
  in three of five, by the 0.8B never. A number needs no obedience.
- **The full prompt:** the 4B writes `{result}` there every time. Not touched.
- **power-bill on the 4B full,** the same wrong line on five versions: only h2 speaks to it, and it waits for Adam (0x, 3).
- **A large cost to five figures** (103656 as 103660), **no currency,** "1 hours": older, in `fmtResult` and the grammars'
  words; the queue's (6). h1 writes what is shown today, no worse. When `fmtResult` is mended, h1 follows by itself.

## Asked of Adam

Nothing new. (h2, 0x (3), has one more version's evidence.)

## For the reviewer (who gets the goal and the candidate, not this file)

Right ones first: 30 or more questions of each grammar, each worked by hand, and the number in the line compared. Then values
that round oddly (2/3, 0.05, 99999.5, 100000.5, 1e6, 0.0000012, 1e15); a question holding `{result}`, `$&`, `ANSWER:` or
a second line; `fmtResult` or `fmtNum` changed or gone; the two lines copied and copied badly (a wrong number, the ANSWER line
alone, the number without its unit); the full prompt and every other question, which may not move by a byte; the module cut out.

## Tests

- `tests/card_said_1273.js` with `tests/fixtures/bench_run_1.24.72_card_rows.json`. On the untouched 1.24.72: 9 passed, 3
  failed, for the right reason (P1, P2, N1: the prompt says `{result}` where the number should be). On the prototype: 12 of 12. Rows
  marked "hold" and "record" pass today and must go on passing.
- `probe-helps.js`, run in jsdom with stand-ins for the probe's own helpers, not in a browser: "not built" on 1.24.72, no
  failure on the prototype.

## Records that move (found by running the prototype)

The lead's to change, when h1 is in; the two test mends were tried in scratch and both files pass whole on the prototype.

| file | what | mend |
|---|---|---|
| `tests/card_filled_1272.js`, P1 | the prompt's text | in `tail`: `in it. Lantern works the sum out and puts the number in place of {result}.` becomes `in it, and worked it out.`; `r[4]` becomes `r[4].split("{result}").join(w.Lantern.assist.fmtResult(r[3]))` |
| `tests/review_card_filled_1272.js`, "S the prompt's end" (369 rows) | the last line | before that `ok(`: `f = L.assist.fmtResult(g.value);` (declare `f`); in it `g.say` after `"\nANSWER: " +` becomes `(/^[\d.]+$/.test(f) ? g.say.split("{result}").join(f) : g.say)` |
| `foreman.probe.js`, key `helps_1272` | its `prompt.short` and `prompt.library` | part 2 of `probe-helps.js`, **before `start`** |

**The order of the two test mends matters:** they fail on 1.24.72, so put them in with h1 and take them out if h1 is held back.
Same result on both pages: answer_shown, review_answer_shown_1269, review2_answer_shown_1269, given_numbers, card_line_1266,
prompt_order, review2_1272, ai_layer, library, small_models, tools_fit, chat_routing, bench_1245_small.

Not run: `npm test`; any browser test; the foreman's probe; the Chat replay (Chat does not use this function);
`catalog_1238.js` (from scratch it stops on both pages, given the inner source); `supply_days_grammar.js` and
`dozen_grammar.js` (they need older branches that this clone lacks).
