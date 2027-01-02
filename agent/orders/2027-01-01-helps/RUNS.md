# GitHub's runs of 1.24.71 and 1.24.72, read on 2027-01-01

For Adam's line of 2026-12-10 (the queue's (3)): does a small model copy the two lines of 1.24.72, the sum written out
and its ANSWER line? "Short" is the job named `auto` for the 0.8B and the 2B; "full" is the job named `auto` for the 4B.

**Answer: the sum, yes; the ANSWER line, no.** In the short and library prompts the sum was copied in 24 of 25 first
replies (the other wrote `=3`, its right value), and all 25 rows pass. `{result}` was copied in none of the 25. The
models typed a number of their own in its place, and it was wrong in 13. The bench does not see that, for it grades the
sum; a person reads the sentence.

## 1. Runs and scores

"Lantern Bench": 53052477522 (1.24.71, 66546c77), 53159164226 (1.24.72, ed32cb7b). All 12 bench jobs finished and all
logs were read. Set A only; no set C row was met. Right of 134 scored, the run's minutes, processor:

| model, prompt | 1.24.71 | 1.24.72 | gained, lost, p |
|---|---|---|---|
| 0.8B short | 65, 35 min, EPYC 9V74 | 69, 35 min, EPYC 9V74 | +4 -0, 0.12, same processor |
| 0.8B library | 49, 40 min, EPYC 9V74 | 51, 40 min, EPYC 9V74 | +3 -1, 0.62, same processor |
| 2B short | 89, 60 min, EPYC 9V45 | 89, 69 min, EPYC 9V74 | +0 -0 |
| 2B library | 99, 99 min, EPYC 7763 | 99, 62 min, EPYC 9V45 | +11 -11, 1.0 |
| 4B full | 126, 115 min, Xeon 6975P-C | 126, 79 min, EPYC 9V45 | +5 -5, 1.0 |
| 4B library | 122, 70 min, EPYC 9V45 | 122, 95 min, EPYC 9V74 | +0 -0 |

By `tools/compare_runs.py` no change of score is a finding. The rows are better evidence than the score here, for the
change is well isolated: first replies that differ between the two versions number 6 of 134 (0.8B short), 6 (0.8B
library), 5 (2B short) and 3 of 136 (4B library). On the 2B short they are exactly the five questions whose prompt
changed; on the two 0.8B jobs those five and one more (need-goats; geo-period); on the 4B library three of the five.
The 2B library (103 differ) and the 4B full (56) moved with the processor, and nothing there is laid to the version.

## 2. The five questions a closed grammar reads whole (first reply; ` / ` is a line break)

Right values: miles-speed 1.0461 hours, bus-hours 3 hours, water-days 10 days, egg-dozens 432, power-bill 3.6.

**1.24.72, the two lines shown.** The sum was copied as shown in every cell but one. What stood after ANSWER:

| row (family) | 0.8B short | 0.8B library | 2B short | 2B library | 4B library |
|---|---|---|---|---|---|
| miles-speed (trip) | **0.65 hours** | **0.65 hours** | **1.66666666666667 hours** | **1.98 hours** | **1.59 hours** |
| bus-hours (trip) | 3 hours | 3 hours | 3 hours | 3 hours, under `=3` | 3 hours |
| water-days (store) | **50 days** | **5 days** | **80 days** | 10 days | 10 days |
| egg-dozens (dozens) | The cost is 432. | The cost is 432. | The cost is 432. | The cost is 432. | The cost is 432 shillings. |
| power-bill (electricity) | **1.5** | **$1.50** | **The cost is 13.50.** | **The cost is 13.50.** | **The cost is 4.5.** |

Bold is wrong: 13 of 25. miles-speed and power-bill are wrong on all five jobs; the sums a model can do in its head are
right. Lantern sent 12 of the 13 back once ("put {result} ..."). The thirteenth, `5 days`, went back with nothing said:
5 is a number in the question, and the check passes over those. After the second reply **12 of 25 sentences were still
wrong**; only the 0.8B library mended one (1.0461). The 0.8B short wrote `ANSWER: 1.5 / ANSWER: 3.6` for power-bill, and
Lantern reads the first.

**1.24.71, the card with blanks (and, but for power-bill, its ANSWER line):**

| row | 0.8B short | 0.8B library | 2B short | 2B library | 4B library |
|---|---|---|---|---|---|
| miles-speed | right sum / `ANS: 1.3 hours` | right sum / `ANS: 1.35` | right sum / `{result} hours` | right sum / `1.6875 hours` | right sum / `{result} hours` |
| bus-hours | `= 3 hours` FAIL | `= 3` | right sum / `{result} hours` | right sum / `3 hours` | right sum / `3 hours` |
| water-days | `= 5 days` FAIL | `= 1000` FAIL | right sum / `10 days` | right sum / `10 days` | right sum / `10 days` |
| egg-dozens | `= 36` FAIL | `= 36` FAIL | right sum / `The cost is {result}.` | right sum / `... 432 shillings.` | right sum / `The cost is 432.` |
| power-bill | `=60*5+100*5+0.15*30*30*1000` FAIL | `=60*5+100*5*30/1000*0.15` FAIL | right sum / `11.25` | right sum / `11.25`, twice | right sum / `$4.50` |

**The 4B full** (its prompt did not move): `{result}` in all five on both versions. power-bill wrong on both with the same
line, `=60*5*30/1000+100*5*30/1000*0.15` (11.25), as on 1.24.68 to 1.24.70: five versions. Only h2, which waits for
Adam, speaks to it.

Time for the five questions together, 1.24.71 then 1.24.72: 0.8B short 12.4 and 9.2 s; 0.8B library 12.8 and 9.4; 2B short
21.6 and 20.3; the others changed processor.

## 3. What is a finding

- **The written-out sum is copied** by all three sizes, in both prompts. The 0.8B's seven failures on these questions on
  1.24.71 (four short, three library) all pass, on the same processor.
- **{result} in the filled prompt is not copied: 0 of 25, on three models.** They replace it. That it is the prompt's doing
  is likely: on 1.24.71 the 2B short copied it in three of these five and the 4B library in one, and no other first
  replies of theirs changed. The new text says "Lantern works the sum out and puts the number in place of {result}", and the
  rule "never type a result yourself" left with the recipe; which of the two did it was not tried.
- **For the sentence a person reads, 1.24.72 is a step back on two jobs:** right on 4 of the 5 questions on the 2B short on
  1.24.71 and on 2 now; on the 4B library 4 and now 3. On the 0.8B, where the sum itself was wrong before, it is a gain.

## 4. What is not

- The scores, every one of them, the 0.8B short's 65 to 69 included (p 0.12).
- geo-period, lost on the 0.8B library and the 2B library: two different faults (the unit inside ORBITT; a typed
  `=15.999999999999998` under the right sum). The second is the 2B's old habit of typing a number as one more = line (the 2B
  short does it on both versions, `=1589.3333333333333`). Worth a reading of its own one day.
- The 11 gained and 11 lost on the 2B library, the 5 and 5 on the 4B full: the processor changed.

Rows that fail on both versions in five or six of the six jobs, the work that is left: doors-host-guesses (6);
make-road-horizon, make-sheet-excel, cups-two-coins, code-st-tank-fill, make-music-orchestra (5). On the 4B full on both:
power-bill, doors-host-guesses, door-pdf-keep-turn.

## 5. How it was read

The prompts are not in the logs; what was shown is taken from the source of each version. What a person sees was not logged:
the 1.24.72 replies were put through that version's own `Lantern.assist.solve` and `finalAnswer` in jsdom with a stand-in
that answers with them. Starter runs, drawings and tunes were not read. The 25 rows are in
`tests/fixtures/bench_run_1.24.72_card_rows.json`, in this folder, in the shape of `bench_run_1.24.62_card_rows.json`.
