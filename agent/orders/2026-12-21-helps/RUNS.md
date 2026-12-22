# GitHub's runs of 1.24.62, 1.24.63 and 1.24.64, read on 2026-12-21

Read for Adam's focus line of 2026-12-10, before another card is built. No code, test or prompt was changed.
"Short" is the job named `auto` for the 0.8B and the 2B; "full" is the job named `auto` for the 4B.

## 1. Which runs exist

One "Lantern Bench" run a version, six bench jobs each. All 18 jobs finished, and all 18 logs were fetched and read.
Nothing is still running and nothing is absent.

- 1.24.62: run 50474047828 (2026-12-19)
- 1.24.63: run 50646850199 (2026-12-20)
- 1.24.64: run 50808022653 (2026-12-21, finished 15:58 UTC)

Each was a full run of set A. No set B or set C row is in any of these logs, so **`loaf-dozens-b` (a set B row) was not
asked in any of them** and these runs say nothing about it. The "Lantern Starter" runs were not read.

## 2. Scores (of 134 scored questions)

| model, prompt | 1.24.62 | 1.24.63 | 1.24.64 |
|---|---|---|---|
| 0.8B short | 66, 29 min, EPYC 9V45 | 66, 50 min, Xeon 6975P-C | 63, 45 min, EPYC 7763 |
| 0.8B library | 50, 43 min, EPYC 9V74 | 52, 61 min, EPYC 7763 | 53, 71 min, Xeon 6975P-C |
| 2B short | 86, 67 min, EPYC 9V74 | 87, 60 min, EPYC 9V45 | 90, 109 min, Xeon 8573C |
| 2B library | 97, 138 min, Xeon 8573C | 97, 79 min, EPYC 9V74 | 97, 137 min, Xeon 8573C |
| 4B full | 120, 178 min, EPYC 7763 | 126, 80 min, EPYC 9V45 | 126, 166 min, Xeon 8573C |
| 4B library | 122, 153 min, Xeon 8573C | 122, 95 min, EPYC 9V74 | 122, 96 min, EPYC 9V74 |

### The four rows

| model, prompt | power-bill 62 / 63 / 64 | water-days 62 / 63 / 64 | egg-dozens 62 / 63 / 64 |
|---|---|---|---|
| 0.8B short | fail / fail / fail | fail / pass / fail | fail / fail / fail |
| 0.8B library | fail / fail / fail | fail / fail / fail | fail / fail / fail |
| 2B short | pass / pass / pass | fail / fail / pass | fail / pass / pass |
| 2B library | pass / pass / pass | pass / pass / pass | pass / pass / pass |
| 4B full | fail / fail / fail | pass / pass / pass | pass / pass / pass |
| 4B library | pass / pass / pass | pass / pass / pass | pass / pass / pass |

`loaf-dozens-b`: not asked. The dozens card came in with 1.24.63, so the 1.24.62 column of egg-dozens is without it.

**power-bill** (the card's line, filled: `=(60*5+100*5)*30/1000*0.15`, 3.6 dollars)
- Copied by the 2B on all six runs and by the 4B library on all three (`= (60*5 + 100*5)*30/1000*0.15`).
- Not copied by the 4B full. It wrote the same line on all three versions, on three processors:
  `=60*5*30/1000+100*5*30/1000*0.15`. The price is on the second appliance only, so the person is told 11.25 dollars.
  The card is in its prompt (rebuilt from the 1.24.64 source). So is the full prompt's own example, `=300*5/1000`, which
  has the same "watts, hours, /1000" shape for each appliance. That the example is the cause is a guess.
- Not copied by the 0.8B: `=60*5+100*5+0.15*30*30*30` and the like.
- **The pass is of the sum, not of the sentence.** The 2B typed "ANSWER: 11.25" and the 4B library "$4.50" under the
  right sum. Lantern sent it back once, saying to put {result}, and got the same sentence again. The bench grades
  Lantern's 3.6. `finalAnswer` marks the sentence as a mismatch; what Chat then shows was not looked at.

**water-days** (the card's line, filled: `=2000/(5*40)`)
- Copied by the 2B and the 4B on all twelve runs, and once by the 0.8B (short, 1.24.63: `= 2000 / (5 * 40)`). So "the 0.8B
  never copies a card" is not quite so: once in the 16 replies of its that had one of these three cards.
- The 2B short copied it on all three. On 1.24.62 and 1.24.63 it then typed `=100/200` and `=0.5` and failed; on 1.24.64
  it typed `=2000/200` and `=10` and passed.

**egg-dozens** (the card's line, filled: `=12*3*12`)
- The 2B short wrote `=12*12` on 1.24.62 (and, by the plan of 2026-12-19, on the four versions before it) and
  `=12*3*12` on 1.24.63 and 1.24.64, on two processors. That is the card's doing.
- The 2B library and the 4B wrote `=12*3*12` on 1.24.62 too, before there was a card: no gain can be claimed there.
- The 0.8B wrote `= 36` on all six runs, with and without the card.

## 3. compare_runs.py

| model, prompt | 1.24.62 -> 1.24.63 | 1.24.63 -> 1.24.64 |
|---|---|---|
| 0.8B short | +10 -10, p 1.0, processors differ | +7 -10, p 0.63, processors differ |
| 0.8B library | +7 -5, p 0.77, processors differ | +10 -9, p 1.0, processors differ |
| 2B short | +1 -0 (egg-dozens), p 1.0, processors differ | +13 -10, p 0.68, processors differ |
| 2B library | +0 -0, p 1.0, processors differ | +0 -0, p 1.0, processors differ |
| 4B full | +7 -1, p 0.07, processors differ | +0 -0, p 1.0, processors differ |
| 4B library | +0 -0, p 1.0, processors differ | +0 -0, p 1.0, same processor (EPYC 9V74) |

**No split is a finding.** The calculation changes of 1.24.64 moved no row that can be laid to them:

- On the 2B library, the 4B full and the 4B library no row moved from 1.24.63 to 1.24.64, and the replies in the logs are
  the same word for word (134 of 134, 136 of 136, 136 of 136).
- On the 2B short only 38 of 134 replies are the same. The calculation prompts are not the reason: built from both sources for all
  167 questions of set A in each of the three prompts, the first calculation prompt is identical (501 of 501). The
  processor is the likely reason, not a proven one. (Chat's and MAKE's prompts were not compared.)
- So the 2B short's 87 to 90, with water-days, feed and geo-period gained, is not 1.24.64's.

**Read "seen on three versions" with care.** The 2B library's three runs are one set of replies three times (133 and 134 of
134 the same), and so are the 2B short's first two (133 of 134) and the 4B library's three (135 and 136 of 136). A row
that fails on both prompts, on two models, or with another reply on another processor is stronger evidence than one
that fails "on three versions".

## 4. The 2B's habit: a line of its own under the sum

Counted: first replies to the 45 calculation questions of a run (`tool`, `multi`, `need`) with an `=` line holding only
typed numbers under an earlier `=` line.

| | 1.24.62 | 1.24.63 | 1.24.64 |
|---|---|---|---|
| 2B short | 9 (7 rows failed) | 9 (7) | 6 (4) |
| 2B library | 5 (3) | 5 (3) | 5 (3) |

- **39 of 270 replies (27 on a failed row).** The 4B: 0 of 270. The 0.8B: 1 of 270.
- In **31 of the 39 the line above was already right** (not so in rice-scale, field-ha and need-goats). 24 of those 31 failed
  and 7 passed, the 7 where the typed number was right.
- The rows of the 24: battery-hours 6, miles-speed 6, miles-km 3, ors-five-litres 3, water-days 2, feed 2, geo-period 2.
  battery-hours and miles-speed do it with both prompts.

As written (first replies):

1. miles-speed, 2B short, 1.24.63: `=CONVERT(26,"mile","km")/40` then `=6.5` then `ANSWER: 6.5 hours` (it is 1.05)
2. miles-km, 2B short, 1.24.64: `=CONVERT(26,"mile","km")` then `=88.56` then `ANSWER: 88.56` (it is 41.84)
3. water-days, 2B short, 1.24.62: `=2000/(5*40)` then `=100/200` then `=0.5` then `ANSWER: 0.5 days` (it is 10)

**What Lantern showed just before** (AI_PROMPT, `P.assist`, the short and the library prompt alike). Every one of these rows
had a fitting recipe card. The rules above it say:

> - A recipe below fits: copy its = line and put the question's value in place of each {name}.
> - A second = line may use ANS, the result of the line before. The LAST = line must give the number in the unit the
>   question asks for.
> - ... never type a result yourself.

So the prompt speaks of a second line and a LAST line even when the recipe is one line and that line is the whole sum. The
4B library reads the same rules and does not do it.

**What Lantern sent back** (each reply replayed through `Lantern.assist.solve` of this tree). For miles-speed:

> Lantern questioned that: =CONVERT(26,"mile","km")/40 (1.046074) is worked out but never used afterwards (ANS is only the
> line just before; ANS1, ANS2 name earlier lines); check the arithmetic; the formula uses 6.5, which is not in the
> question; if the person did not give it, ask with NEED.

It faults the right line, does not say the last line is the wrong one, gives no line to write, and offers NEED. **None of
the 24 was mended by it:**
- 18 ended in a typed number again, most of them word for word;
- 3 (miles-speed, library) became `NEED: 40 km/h`, which the question gives;
- 3 (ors-five-litres, library) were **right and were made wrong.** `=6*5`, `=30`, "You need 30 level teaspoons" was
  sent back as "the formula uses 30, which is not in the question. How do we know it is right?", and the 2B then answered 5
  teaspoons of sugar for 5 litres. 30 is what the line above gives. That is Lantern's doing (rule 7), on a health
  question. (With the short prompt the same right reply was questioned on all three versions too; there the 2B kept its 30.)

**Already tried, and not to be tried again as it was:** leaving the typed line out in silence (AI_READ, reader 8, 1.24.7).
Three reviews wrote right replies whose last step was done in the head (`=80*25/100` then `=60` for a coat at 25% off), and it came out.

## 5. Rows that fail on two or more versions on the same model

Most frequent first, of 18 runs. "What Lantern gave" is from the source or from the reason the log gives, where I read it.

| row | runs failed | what the models wrote | what Lantern gave |
|---|---|---|---|
| make-road-horizon | 18, all models | no road that narrows; shapes off the grid (2B library, 4B library, 0.8B library); a run of `rect 2 8 1 2` (4B full) | the drawing guide, whose example is "Hut by a tree" (no road); sent back as "off the grid" |
| doors-host-guesses | 18, all models | "switch to door 2", 2/3 (4B); "No, switch to door 2" (2B library) | not looked up |
| make-house | 16: 0.8B, 4B, 2B library | the hut example's own lines, brown roof and all (0.8B); no roof on the wall, or a hidden one (4B); a column of rects off the grid (2B library) | the hut example has a brown roof, and the question asks for a red one |
| code-st-tank-fill | 16: 0.8B, 2B, 4B library | the example itself, with no MAKE block (0.8B); `AT %I` mixed with plain variables (2B); `State` declared outside VAR (4B library) | a tested example of a longer kind (fill, settle, drain with timers) |
| make-sheet-excel | 15: 0.8B, 2B, 4B library | `=SUM([Labour],[Parts],[Travel])`, rows named as columns (2B library three times, 2B short once, 0.8B twice); typed totals (0.8B) | the example ends `Total ... =SUM([Litres])`; sent back as "not a column" |
| cups-two-coins | 15: 0.8B, 2B, 4B library | a wrong order; made-up moves (2B) | the TRACK guide; the 0.8B copied its list of moves |
| make-music-waltz | 15: 0.8B, 2B, 4B library | F# held over an F chord in D major (2B, all six runs); last note not in the last chord (4B library) | sent back once with the chord to write; the 2B kept an F |
| make-music-orchestra | 15: 0.8B, 2B, 4B library | a `part viola` or `part brass` of its own, of the wrong length (2B short, 4B library) | the tune, and `arrange orchestra`, which writes the parts itself |
| make-electronics | 14: 0.8B, 2B library, 4B library | a resistor R1 with no part named (2B and 4B library); the button and LED example (0.8B) | sent back as "like: resistor R1 "100 ohm" K1"; the 4B left the part out again |
| make-shore-sunset | 14: 0.8B, 2B library, 4B library | a blue sky (0.8B short); one `tri` 31 times (2B library); hills hidden by a tan rect (4B library) | the drawing guide and its example |
| make-power-wheel | 13: 0.8B, 2B | 12 or more parts, `<part>` copied (0.8B); `I = sqrt(P * V)` (2B short); `V=IR` twice (2B library) | the wheel guide, with `<part>` in it |
| battery-hours | 12: 0.8B, 2B | the habit of section 4 (2B, all six); `=100/12/60` (0.8B, all six) | the card `=({ah}*{v})/{w}`; the 2B first writes it unfilled, then filled |
| rice-scale | 12: 0.8B, 2B | `=3 cups * 15 people / 6 people` (2B, all six); `= 15` (0.8B) | the card `={amount}/{serves}*{people}` |
| need-battery | 12: 0.8B, 2B | the card unfilled, `=({ah}*{v})/{w}`, then "ANS: 1000" (2B); `=60/60` (0.8B) | the card, and the rule to write NEED |
| letters-refrigerator | 12: 0.8B, 2B | wrong letters | not looked up |

Also at 12, so no less frequent than the last four: cups-four, die-four-moves, houses-four, robot-walk, race-order,
make-cards-si-units, doc-read-another-page. (door-sheet-cost failed 12 too, one of them on the 4B.)
Lower down but the same reply every time: parallel, `=RSERIES(220,330)` under a card that says RPARALLEL (2B, all six);
moon-weight, `=WEIGHT(70,"Moon",...)` (2B, all six); kg-lb, a NEED for the factor (4B full, all three).

## 6. One idea

**When a recipe card's own line, filled from the question, is in the reply and gives a number, a bare typed line under it
must not be allowed to unseat it, nor be questioned when it agrees with it.**

What must be true:
1. It acts only where Lantern is sure the line is the whole sum: a card was offered for this question, and the
   line above gives what the card gives with this question's own numbers in it. Anywhere else, all is as today.
2. If the typed line agrees with the line above (to its own rounding), nothing goes back. (ors-five-litres.)
3. If it differs, the reply goes back once, as it does today, with a message that says which line is right and what it
   gives, that the typed line under it is to go, and the two lines to write: the model's own filled line, and
   `ANSWER:` with {result}. No NEED is offered and the right line is not faulted.
4. Lantern changes nothing in silence and never puts its number in the model's place unsaid (1.24.7's lesson).

Why this one: 24 failed replies on three versions (many the same reply again, section 3), seven questions, both of the
2B's prompts, two of the questions on both. It
belongs to no question: it is about any card.

What is not known: whether the 2B writes the two lines when handed them. Every message it has had so far failed 24 of 24 times.
Replayed with a stand-in that obeys, miles-speed comes out at 1.046 with nothing questioned; that shows the way
through exists, not that the 2B takes it. At most it is 6 rows a run on the short prompt and 3 on the library
one. It does nothing for the 4B, and next to nothing for the 0.8B.

What a reviewer should try to break:
- right replies whose last step was done in the head under a card's line: a fraction off, a round trip, half for a
  lead-acid battery, "how many whole days", hours asked in minutes, boxes rounded up. The card's line must not win there;
- a question with one number more than the card has blanks; two cards offered, and the line of the wrong one (ORS salt
  for ORS sugar);
- the card's line filled with the numbers in the wrong places: `=40/(5*2000)` is not the card's line;
- a typed line that agrees only by rounding (`=0.33` under 0.3333), and one that agrees with a wrong line;
- a typed line that is a number of the question; an ANS line, which is not a typed one;
- the reviews' 44 and 16 right replies kept from 1.24.7 (`tests/fixtures/review4_1247.json` to `review6_1247.json`), first.

## 7. What was not done

- What Chat shows a person for a right sum with a wrong typed sentence was not looked at.
- The pictures and tunes were not drawn or played.
- The logs were searched for a few phrases that read like orders to a reader; none was found. Some replies repeat
  Lantern's own instructions back, and were read as data.
