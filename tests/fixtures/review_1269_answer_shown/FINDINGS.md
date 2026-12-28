# Review of AI_ANSWER_SHOWN (order a1), 2026-12-27: NOT YET

After this review (order a1b) the rule was cut to cards a closed grammar read whole; counts on the mended page: 551 questions,
357 right, 194 silent where a true line was there (the cost; 4 of the 198 true lines are still shown), 0 wrong: no row of findings
A to H shows a line (A 0/35, B 0/15, C 0/3, D 0/4, E 0/10, F 0/7, G 0/29, H 0/1). inputs.json holds the re-recorded verdicts;
what follows is the review as written, before the cut.


551 questions of the reviewer's own (inputs.json), each decided before it ran, in short and library mode, with the full prompt compared too.
Set 1 (s1, 304) was written before the module was read; sets 2 (155, aimed at the code), 3 (54) and 4 (38) after.

| | questions | right | silent, a true line was there | wrong |
|---|---|---|---|---|
| set 1, blind | 304 | 264 | 35 | 5 (0 false lines, 4 part fits, 1 bare line) |
| set 2, aimed | 155 | 69 | 5 | 81 |
| set 3 | 54 | 46 | 0 | 8 |
| set 4 | 38 | 28 | 0 | 10 |
| all | 551 | 407 | 40 | 104 |

Of the 104: 74 show a line that does not answer what was asked (A to F), 29 show a true unit on a card that fits only in part (G), 1 is the bare line (H).
By REVIEW.md's narrower test (false under the sum the question needs), G is not a fault, nor are most of F; A and the other-span rows of B are.

Nine expectations of set 1 were changed after the run. Five were the reviewer's mistakes: the orbit and Hohmann cards change their own sum and
"gives" to the unit asked (4), and degrees do answer "what direction" (1); they now read "line". Four stayed wrong but moved from "false" to "part fit" (G).

Held on all 551: the full prompt never moved; a prompt with no line shown is byte for byte the one without the module; the 20 questions
on bleach, chlorine, ORS, salt and sugar or a dose never moved; short and library agree; no number in a line; nothing after it.
41 right lines were filled by hand and put through Lantern.assist.solve with a stand-in: one round, no flag, true sentence, all 41.
Nothing was tried on a real model.

## Findings, worst first

**A. A unit the module's table does not hold is not seen (35 rows).** It refuses "in" + a word ending in s and "how many <unit>", but not the
singular, a bracket, or a unit named elsewhere.
- "What is the power in horsepower of a motor that draws 10 A at 230 V?" -> `ANSWER: {result} watts`
- "What current in milliamp flows through a 1000 ohm resistor at 5 V?", "... at 5 V? Give milliamps." -> `amps`
- also kilovolt, kilohm, kilojoule, kilonewton, inches, millimetres, gallons, yards, knots, quintal, fortnight, stone.
The prompt itself says the last = line must be in the unit asked. A model that obeys (`=AMPS(5,1000)*1000`) and copies the line says "5 amps" for
5 mA: tried with the stand-in, one round, no flag. Acres, "kW", "mA" and the plurals after "in" are refused as they should be.

**B. Eggs in another span, or other eggs (15 rows).** "How many eggs in a fortnight from 20 hens laying 5 eggs each per week?" ->
`{result} eggs a week`; with `=EGGS(20,5)*2` it says "200 eggs a week", no flag. Also daily, monthly, yearly, in April, by Sunday, "does one
hen lay", "can I sell", "hatch", "break".

**C. A fuse, breaker or trip current (3 rows; safety).** "How many amps fuse for a 24 ohm heater on 230 V?" -> `{result} amps`: the load's 9.6 A given
as the fuse. "What amp fuse for a 2000 W kettle" and "what fuse" are refused.

**D. Aerials (4 rows).** "What is the length in metres of a half-wave dipole for a 14.2 MHz radio signal?" -> `{result} metres` under the full
wavelength: twice or four times too long. "half-wave" is one word to the module, so its "half" does not catch it.

**E. Another thing of the same kind (10 rows).** Plants "in one row", "on the edge", "lost", "survive"; maize "can I sell"; carbon dioxide (gets
"litres for the trip"); feed wasted; "on the motorway" (gets the straight line).

**F. Two things asked, or a yes or no (7 rows).** "How long will a 5000 litre tank take to fill at 20 litres per minute, and when will it be full if I start
now?" -> hours only. Also "Will it be done before dark?", "and is it safe indoors?", "I want to know if ... is enough".

**G. The card fits in part, the unit is true (29 rows).** "already a third full", "both tanks", "fifteen fields", "oval field", "recharge",
"and home again", an LED's resistor, "by car". The card was offered before this module too; now it is offered as the whole answer.

**H. A bare line on a question that is not the card's (1 row).** "weight in pounds of a 70 kg person": true by its words.

**Cost, no fault: 40 silences.** 188 questions wanted words, 149 got them; 15 of the rest had no card at all. Most of the others are money
("How much do 12 hoes cost at 7 dollars each?" is silent; "How much do 5 blankets at 12 dollars cost?" is not), then the watts-and-price card.

## A cut (tried on a copy: cut.js makes cut.html)

Three expressions in `whole()`, after the "total" line: BEYOND (units not in the table by prefix and name, and words such as fuse, breaker, dipole, half-wave, both,
third, row, charge), ALSO ("and" or a full stop or question mark, then is/will/when/where...), SPAN (for "a week" cards).
- Sets 1 to 3, from which its words were taken: 94 wrong down to 6, one right line lost.
- Set 4, written after it: 10 wrong down to 9, one right line lost. **So A, C, D and F are closed for the words listed; B, E and G are not
  closed by a word list** and will come back in other words.
- tests/answer_shown.js on the cut page: 25 pass, 1 fails (F2: the module is 10,637 characters, limit 10,000).

What I would do (not tried): take A, C, D and F from the cut; for the eggs and plants cards show words only when the question's own words are all
known ones (hens, lay, week, get, fit, bed, spacing ...), else leave the prompt; decide whether G is accepted. Then have it tried again by another.
