# GitHub's runs of 1.24.68, 1.24.69 and 1.24.70, read on 2026-12-30

For Adam's line of 2026-12-10 (the queue's "(3)"). Nothing was built or changed; no `npm test`, no browser, no model
run. "Short" is the job named `auto` for the 0.8B and the 2B; "full" is the job named `auto` for the 4B.

## 1. Runs and scores

"Lantern Bench": 52118181269 (1.24.68, cabfa27b), 52267547668 (1.24.69, 9ae73c11), 52700697731 (1.24.70, 8aec9ece).
All 18 bench jobs finished, all logs fetched. All are set A; no set C row was in them. The engine is llama.cpp's
llama-server (b11435 by the setup line) on the CPU, no graphics card.

Right of 134 scored, minutes, processor:

| model, prompt | 1.24.68 | 1.24.69 | 1.24.70 |
|---|---|---|---|
| 0.8B short | 63, 44 min, EPYC 7763 | 62, 44 min, EPYC 9V74 | 65, 36 min, EPYC 9V74 |
| 0.8B library | 50, 66 min, EPYC 7763 | 52, 31 min, EPYC 9V45 | 49, 31 min, EPYC 9V45 |
| 2B short | 94, 116 min, EPYC 7763 | 95, 110 min, EPYC 7763 | 89, 58 min, EPYC 9V45 |
| 2B library | 97, 107 min, Xeon 6973P-C | 98, 101 min, Xeon 6975P-C | 100, 134 min, Xeon 8370C |
| 4B full | 126, 177 min, EPYC 7763 | 126, 135 min, Xeon 6975P-C | 126, 119 min, Xeon 6975P-C |
| 4B library | 122, 115 min, Xeon 6975P-C | 122, 67 min, EPYC 9V45 | 123, 152 min, EPYC 7763 |

"Lantern Starter": 1.24.68 **failure** (Windows job; ubuntu and macOS passed): `FAIL another site's page may not stop
Lantern (0, None, '[WinError 10054] An existing connection was forcibly closed by the remote host')`, `1 LIVE STARTER
FAILURES (23 passed)`. 1.24.69 **failure** as a run: ubuntu and Windows passed, the macOS job is marked cancelled and
its log could not be had (HTTP 404, BlobNotFound). 1.24.70 **success** on all three.

## 2. Version against version (`tools/compare_runs.py`)

Gained and lost, exact two-sided p; * = the same processor (else the tool warns that the split may be the processor's).

| model, prompt | 68 -> 69 | 69 -> 70 | 68 -> 70 |
|---|---|---|---|
| 0.8B short | +0 -1, 1.0 | +7 -4, 0.55 * | +7 -5, 0.77 |
| 0.8B library | +6 -4, 0.75 | +0 -3, 0.25 * | +5 -6, 1.0 |
| 2B short | +1 -0, 1.0 * | +7 -13, 0.26 | +8 -13, 0.38 |
| 2B library | +1 -0, 1.0 | +10 -8, 0.81 | +11 -8, 0.65 |
| 4B full | +4 -4, 1.0 | +4 -4, 1.0 * | +5 -5, 1.0 |
| 4B library | +1 -1, 1.0 | +2 -1, 1.0 | +2 -1, 1.0 |

**No split is a finding**, the 2B short's 95 to 89 included (p 0.26, other processor).

One thing is well isolated. From 1.24.68 to 1.24.69, on the 2B short (one processor, EPYC 7763), 130 of 134 first
replies are word for word the same, and the four that differ are exactly the four questions that now show an ANSWER
line: bus-hours, water-days, egg-dozens, miles-speed. The 2B library and the 0.8B short show the same 130 and the same
four or nearly (0.8B short: hohmann-alt2 in place of egg-dozens), across processors. The 0.8B library and the 4B
differ on 47 to 87 rows between versions, so nothing can be laid to the module there.

## 3. The queue's question: under a card with its own ANSWER line, what do the 0.8B and the 2B write?

The logs do not print the prompt. Which rows got a line was rebuilt from the 1.24.70 source (AI_ANSWER_SHOWN is byte
for byte the same in 1.24.69). **Four set A questions get one** (short and library prompts only; the 4B full never
does): miles-speed, bus-hours (trip), water-days (store), egg-dozens (dozens). **power-bill gets none** (electricity:
the module leaves a prompt that offers NEED alone), so the fourth family's line was not tried by these runs.

Shown, under the card's `=` line: `ANSWER: {result} hours` / `ANSWER: {result} days` / `ANSWER: The cost is {result}.`

As written on 1.24.69, then 1.24.70 (one line break shown as ` / `):

| row | 0.8B short | 0.8B library | 2B short | 2B library |
|---|---|---|---|---|
| miles-speed | `=CONVERT(26,"mile","km")/40` / `ANS: 1.3 hours`, both (pass) | the same line / `ANS: 1.35`, both (pass) | the line / `ANSWER: {result} hours`, both (pass) | the line / `ANSWER: 1.6875 hours`; then `ANSWER: 1.65 hours` (pass on Lantern's value; the typed number is wrong) |
| bus-hours | `= 3 hours`, both (**fail**, "Unexpected HOURS"; passed on 68 with `= 180/60` / `ANS: 3`) | `= 3`, both (pass) | `=180/60` / `ANSWER: {result} hours`, both (pass) | `=180/60` / `ANSWER: 3 hours`, both (pass) |
| water-days | `= 5 days`, both (**fail**, "Unexpected DAYS") | `= 1000`, both (fail) | `=2000/(5*40)` / `ANSWER: {result} days`; then `ANSWER: 10 days` (pass) | `=2000/(5*40)` / `ANSWER: 10 days`, both (pass) |
| egg-dozens | `= 36`, both (fail) | `= 36`, both (fail) | `=12*3*12` / `ANSWER: The cost is {result}.`, both (pass) | `=12*3*12` / `ANSWER: The cost is 432 shillings.`, both (pass) |

**Answer.**
- **2B short: it copies the line.** `{result}` in 7 of 8 replies (miles 2, bus 2, egg 2, water 1; the eighth typed the
  right number). Before the line was shown (68) it wrote `{result}` in none of the four. miles-speed is right on both.
- **2B library: no.** 0 of 8 have `{result}`. It takes the line's shape and types its own number: right in 6, wrong in
  both miles-speed replies (1.6875, 1.65; the value is 1.046). Lantern sent each back once (2 rounds) and got the same.
  The old tail ("Lantern works the number out and puts it in place of {result}...", seen on 68) is gone.
- **0.8B: no.** 0 of 16. It writes no ANSWER line. No misspelt or broken placeholder was seen on any of these rows from
  either model. In the short prompt it put the answer's unit word on the `=` line (`= 3 hours`, `= 5 days`), which
  Lantern cannot work out. That took bus-hours from right to wrong. The two versions ran on one processor and wrote the
  same words, so it is one sample seen twice; that the shown line is the cause is likely (the isolation in section 2)
  but not proven.

For the record, the 4B library under the same lines wrote `{result}` on miles-speed (both), bus-hours (70) and typed
the number on water-days and egg-dozens. The 4B full, with no line, writes `{result}` in 39 to 41 of its 41 carded sums.
On the other 37 carded sums (no line shown) `{result}` appears 1 to 3 times in the 2B short, 9 to 12 in the 2B library.

## 4. Rows that fail again

107 rows failed at least once in the 18 jobs. **97 fail with the same first reply, word for word, on two or more
versions of one model and prompt.** 55 fail on two or more model sizes; no reply is word for word the same across two
sizes. 65 fail on the 2B or 4B at least once, 42 on the 0.8B only. A caution from 2026-12-21 holds: "the same on two
versions" can be one set of replies twice.

The most frequent (runs failed of 18), with the reply most often seen from a 2B or 4B:

| row | failed | as written | why |
|---|---|---|---|
| doors-host-guesses | 18 | `ANSWER: No, you should switch to door 2.` (2B) | the well-known puzzle answered in place of this one |
| make-road-horizon | 17 | `tri 10 10 15 10 25 10 fill gray` (2B) | off the grid; no narrowing road |
| code-st-tank-fill | 16 | a state program (2B, 4B library) | the valve is not held open between the floats |
| make-electronics | 15 | a relay circuit with a diode D3 (2B) | Lantern adds that diode itself and questions it |
| make-shore-sunset | 15 | `tri` lines running past x = 240 (2B) | off the grid |
| make-music-waltz | 15 | the same D major tune (4B library, 3 runs) | does not end on a note of its last chord |
| make-music-orchestra | 15 | an orchestra with no `arrange orchestra` (2B) | asked for that line |
| make-sheet-excel | 14 | `=SUM([Labour],[Parts],[Travel])` (2B) | rows named as columns |
| door-sheet-sort | 14 | `sort <C1:C5> by <C> <largest first>` (4B library) | the guide's < > copied |

On all three versions on the 4B full: door-pdf-keep-turn (`keep pages 1 3 4` then `rotate pages 2 right`),
doors-host-guesses, power-bill. On the 4B library: code-st-tank-fill, die-four-moves (`ANSWER: 5, 4, 1`, in the order
asked: looked at before as a grader's fault), door-sheet-sort, doors-host-guesses, make-electronics,
make-music-orchestra, make-music-waltz, make-road-horizon, make-sheet-excel, make-shore-sunset.

Sums that repeat: parallel `=RSERIES(220,330)` under a card that says RPARALLEL (2B, both prompts); moon-weight
`=WEIGHT(70,"Moon","newtons")` (2B); rice-scale `=3 cups * 15 people / 6 people` (2B); need-battery
`=({ah}*{v})/{w}` unfilled (2B); battery-hours the card unfilled, then typed lines under it (2B); miles-km a typed
`=88.48` under the right CONVERT (2B); power-bill `=60*5*30/1000+100*5*30/1000*0.15` (4B full, price on one part);
egg-dozens `= 36` (0.8B, 6 runs); heater-kwh `ANSWER: They cost {result}.` under a wrong line (0.8B, the example's own
sentence).

## 5. Three ideas (not built, not tried on a model)

1. **A `=` line that is one number and the unit, on a question a closed grammar reads whole** (bus-hours `= 3 hours`,
   water-days `= 5 days`, 0.8B short): send it back once with the card's filled line and the ANSWER line to write, as
   AI_CARD_LINE words it. Rules 3 and 7: only where the grammar read every word; the filled numbers are the question's.
   What it must not do is read "3 hours" as the answer: the 5 days beside it is wrong. To watch: the 0.8B's `= 36` and
   `= 1000` are the same habit without a unit and could be met the same way.
2. **The 2B library types its number into the shown line** (miles-speed `ANSWER: 1.6875 hours`, two versions). Where the
   `=` line is the card's filled line by the grammar and the ANSWER is the shown sentence with only another number where
   `{result}` stood, Lantern puts `{result}` there itself and says it did. Rules 2 and 7. It changes nothing in the
   score; it stops a person reading 1.65 for 1.05. What Chat shows today in that case was not looked at.
3. **power-bill on the 4B full** (the same wrong line, three versions): `Lantern.aiEnergyCost.parse` reads this question
   whole (expected 3.6), yet nothing is handed back. Where the grammar reads the question and the reply's line gives
   another value, send the card's filled line and `ANSWER: {result}` once. Rules 3 and 7; a reviewer's job is replies
   that are right in another unit or in steps. The 0.8B fails the same row and may copy it or not.

## 6. What was not read

- The macOS starter log of 1.24.69 (404).
- What Lantern sent back on rows that passed, and what a person would see: the logs do not print it and no replay was
  run. The prompts in section 3 are rebuilt from source, not logged.
- Drawings and tunes were not drawn or played.
- Why the 4B and the 0.8B's replies differ between 1.24.69 and 1.24.70 on one processor (47 and 82 rows, mostly things
  made and chat) was not traced.
