# Review "figures" of the wave of 2027-01-01: m2 (ANSWER_FIGURES) and h1 (AI_CARD_FILLED)

On the merged candidate's `src/lantern.inner.html` against 1.24.72's, in node with jsdom. No browser, no model: what the small models
will write for the new prompt is not known from here. Answers were worked in Python with fractions, apart from Lantern.
Set 1 of the questions was written before the grammars were read, set 2 after, to fit them and then to miss them by one edit.

Replay: `node tests/review_figures_1273.js [inner source or repository root]` (about 40 s; on 1.24.72 itself it fails).

## The inputs

- `numbers.json`: 3,520 numbers, each with what 1.24.72 showed. `physical.json`: 42 card lines, no cost, whose shown figure moves.
- `questions.json`: 1,405 questions with answers; 1,061 are read by a grammar (366 trips, 254 stores, 213 dozens, 228 bills).
- `near.json`: 605 near misses (two legs, a stop, people who leave, a price a dozen, a fee, weeks, kW, ...).
- `others.json`: 389 of other kinds. The replay adds the bench's questions of sets A and B, and the kept replies. Set C was not touched.

## Worse than 1.24.72: none found

| | tried | worse |
|---|---|---|
| m2: a number farther from the value, other sign, exponent form | 3,520 (1,530 shown otherwise, all nearer) | 0 |
| m2: text, NaN, null, infinities | 13 | 0 moved |
| m2: bench verdict, flags, rounds, mismatch or unit mark moved (fixtures and train/runs) | 1,259 distinct replies, 319 of them passed | 0 |
| m2: a typed number beside or under a right line, taken or questioned otherwise | 3,286 replies | 0 |
| m2: sums of prices in cents not shown to the cent | 19,998 | 0 |
| h1: number, unit or sentence wrong on the ANSWER line, beyond five-figure rounding | 1,061 | 0 |
| h1: the two lines copied, then questioned or sent back | 1,061 | 0 |
| h1: a line for a near miss | 605 | 0 |
| h1: full prompt moved; short or library moved outside the four grammars | 711 questions, 3 modes | 0 |
| Chat's instructions (`CHAT.buildSystem`) moved | 879 questions, 4 modes | 0 |

In the 1,259 replies two sentences change: 1756500 to 1756542 hours, 113180 to 113183 minutes (both replies are wrong either way).
In 106 of the 3,286 the card line's message names the fuller number ("it gives 2011.68", was 2011.7); nothing else in it moves.
`finalAnswer` and the bench's grader compare a typed number with the value itself, never with fmtResult's text, so no comparison can move.
1234.5, 1234.56, 3525 and 11186.0437 (11186) are shown as they should be. A cost of 103656 is 103656.

## Findings

**A. A cost that does not end at two decimals still loses its cents between 1,000 and 99,999. 95 of 441 costs are off by a cent or more
(77 under 100,000, the rest above it, to the whole unit); on 1.24.72 it was 290, and none of the 95 is new.** Not a fault of the order, which says so, but its
reason ("money wants all its figures") is met only when the cost ends there. h1 now puts the same number in the prompt.
- "A 1152 W radio and a 245 W lamp each run 6 hours a day. Electricity costs 6 pesos per kWh. What does that cost over 31 days?": `The cost is 1559.1.` (1559.052)
- "A 515 W fridge and a 230 W lamp each run 22 hours a day. ... 0.65 shillings per kWh ... 358 days?": `The cost is 3814.` (3813.953)
- "A 274 W freezer runs 14 hours a day and a 163 W lamp runs 11 hours a day. ... 37 rupees per kWh ... 283 days?": `The cost is 58941.` (58941.259)
- How bad: small. At most half a unit in 10,000 or more, 5 hundredths under it; the whole number stands in the worked line.
- No cut in m2: it sees the number alone, and two decimals for every number there would show 11186.0437 as 11186.04. It would take an
  order of its own, where the card says it is a cost.

**B. A measured result that happens to end within two decimals is shown with more figures than its inputs have: 12 of 42 moved lines,
of 1,807 card lines filled with two-figure values (costs left out).** The other 30 are whole numbers.
- `=WEIGHT(3600)`: 35304 before, 35303.94 newtons now. `=KE(4300,9.5)`: 194040, now 194037.5 joules. `=FEEDKG(480,4.1,870)`: 1712.2, now 1712.16 kg.
- How bad: cosmetic. Nearer the worked value, the same as the line under it, never a wrong figure. It is what the order asks.

**C. The ANSWER line copied alone, with no sum: 354 of 354 tried.** Lantern says "computed nothing here", the bench fails it ("no formula", "unchecked").
So it is no false pass. The number the person reads is right, and is marked as the AI's own, which is the cautious side. On 1.24.72 the same
reply showed "?". Nothing to change.

## What a pass now means (h1)

With both lines copied the bench passes, as it did, on the value of the `=` line alone. What is new is that the sentence is right too.
Lantern has read the question and worked the sum: the model only copies. The pass is true only because Lantern's number is right, which held in
1,061 of 1,061 here, and it says nothing of the model's arithmetic or reading. A changed sum beside the copied number is caught: 354 of 354
(`=.../6*60*2` beside 2011.68) were sent back and marked as not matching.

With no writer, a writer that throws, or one that gives an exponent, a sign, a comma or nothing, the line keeps `{result}` and nothing is thrown.

## Verdicts

- **m2 ANSWER_FIGURES: MAY SHIP.**
- **h1 AI_CARD_FILLED: MAY SHIP.**

The line for `tests/run_all.js`:

```js
  ["(1.24.73, review of orders m2 and h1) An answer's number and the ANSWER line a small model copies, replayed: 3,520 numbers, 1,405 questions with answers worked without Lantern, 605 near misses that get no line, the kept bench replies with no verdict moved; the known-wrong rows counted by finding", "node", ["tests/review_figures_1273.js"], /ALL REVIEW FIGURES CHECKS PASS/, 600000],
```
