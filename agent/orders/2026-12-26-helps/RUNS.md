# GitHub's runs of 1.24.65, 1.24.66 and 1.24.67, read on 2026-12-26

For Adam's focus line of 2026-12-10. Nothing was built or changed; no `npm test`, no browser. "Short" is the job named
`auto` for the 0.8B and the 2B; "full" is the job named `auto` for the 4B.

## 1. Runs and scores

One "Lantern Bench" run a version, six bench jobs each; all 18 finished, and all 18 logs were fetched and their rows taken out by script. Runs 51034941643
(1.24.65), 51375661186 (1.24.66), 51932496087 (1.24.67, of 2026-12-26). All are set A; no log holds a set C row.
The "Lantern Starter" runs failed on all three versions; their logs were not read.

Passed of 134 scored, minutes, processor:

| model, prompt | 1.24.65 | 1.24.66 | 1.24.67 |
|---|---|---|---|
| 0.8B short | 66, 64 min, Xeon 8573C | 63, 44 min, EPYC 7763 | 68, 29 min, EPYC 9V45 |
| 0.8B library | 50, 38 min, EPYC 9V74 | 52, 61 min, EPYC 7763 | 50, 68 min, EPYC 7763 |
| 2B short | 87, 55 min, EPYC 9V45 | 91, 103 min, Xeon 6975P-C | 94, 109 min, Xeon 6973P-C |
| 2B library | 97, 118 min, EPYC 7763 | 97, 111 min, EPYC 7763 | 94, 103 min, EPYC 7763 |
| 4B full | 125, 156 min, Xeon 6973P-C | 126, 83 min, EPYC 9V45 | 125, 174 min, Xeon 8573C |
| 4B library | 122, 95 min, EPYC 9V74 | 122, 116 min, Xeon 6975P-C | 122, 98 min, EPYC 9V74 |

`compare_runs.py`, gained and lost, and p (* = the same processor):

| model, prompt | 65 -> 66 | 66 -> 67 | 65 -> 67 |
|---|---|---|---|
| 0.8B short | +6 -9, 0.61 | +9 -4, 0.27 | +3 -1, 0.62 |
| 0.8B library | +7 -5, 0.77 | +3 -5, 0.73 * | +6 -6, 1.0 |
| 2B short | +14 -10, 0.54 | +4 -1, 0.38 | +16 -9, 0.23 |
| 2B library | +0 -0, 1.0 * | +2 -5, 0.45 * | +2 -5, 0.45 * |
| 4B full | +6 -5, 1.0 | +3 -4, 1.0 | +3 -3, 1.0 |
| 4B library | +1 -1, 1.0 | +1 -1, 1.0 | +0 -0, 1.0 * |

**No split is a finding**, the 2B short's 87 to 94 included. Two things to know when reading them:

- The 2B library wrote the same 134 replies on 1.24.65 and 1.24.66 (one processor). On 1.24.67, on that processor
  again, 30 differ: 20 chat, 7 made things, 2 sums, 1 puzzle. So something in 1.24.67 may have moved them. The Voice help
  page is now a lesson and moved most search scores (CHANGELOG), which would touch chat; that is a guess, not checked.
- One of the 2B library's five losses is a health row: bleach-jerrycan went from 40 drops (right) to `=40`, `=80`, "80
  drops ... of clear water". Lantern sent back "gives 40 ... write =2*20", the 2B wrote 80 again, and the doubt stands
  beside the answer. One row in one run: not a finding, but to be looked for in the next run.

## 2. The queue's question: does the 2B write what AI_CARD_LINE hands it?

How this was read: a log does not print what Lantern sent back for a row that passed. So all 810 calculation replies were
put again through `Lantern.assist.solve` of this tree. The rounds agree with the log in 809; the other is a 1.24.65 row,
from before the module.

**It handed a line back on one row only: miles-speed, 2B short, 1.24.66 and 1.24.67** (never to the 0.8B or 4B). Sent:

> Reply with these two lines and nothing else: `=CONVERT(26,"mile","km")/40` / `ANSWER: {result} hours`

| | first reply | second reply | value |
|---|---|---|---|
| 1.24.65 (old message) | `=CONVERT(26,"mile","km")/40` / `=6.5` / `ANSWER: 6.5 hours` | the same again | 6.5, fail |
| 1.24.66 and 1.24.67 | `=CONVERT(26,"mile","km")/40` / `=6.5` / `ANSWER: It takes 6.5 hours.` | `=CONVERT(26,"mile","km")/40` / `ANSWER: 6.5 hours` | 1.0461, pass |

**It wrote the first line and dropped the typed one. It did not write the second line: "6.5 hours" stands where
`{result}` was handed to it.** The bench grades the computed 1.0461. A person reads "6.5 hours", then Lantern's
warning that the sentence does not match the computed result.

The other rows:
- **water-days.** Never handed. The 2B short passed on 1.24.66 and 1.24.67 because its first reply was right
  (`=2000/(5*40)`, `=2000/200`, `=10`), on other processors than 1.24.65's. Not the module's doing. The 2B library and
  the 4B copy the line; the 0.8B does not take the card.
- **egg-dozens.** Never handed: the 2B and 4B write `=12*3*12` with nothing typed under it. The 0.8B writes `= 36`.
- **miles-speed, 2B library.** Fails on all three, and the module is silent: the sentence holds 26 and 40 ("to drive 26
  miles at 40 km/h"), and the module speaks only when no other number is there. The old message went out, unmended.
- **feed, miles-km, battery-hours.** The same habit on cards with no closed grammar: the old message, never mended.
- **ors-five-litres (the agreement half).** 2B short: questioned on 1.24.65, accepted at once on 1.24.66 and 1.24.67.
  It works. 2B library: still spoilt on all three (30 teaspoons, right, sent back, then 5). See section 4.

**By the queue's rule: it does not write them, so no further card is given a closed grammar for this, the agreement half
stays and the hand-back goes.** Two cautions before anyone takes it out. It is one row and one reply, seen twice. And
the half that was written is what made the computed number right; without it miles-speed goes back to 6.5. What the 2B
will not do is write `{result}` under a card, and section 4 says where that may come from: I would mend that first, then
read this row again.

## 3. Rows that fail again

112 rows failed at least once in the 18 runs. **93 fail with the same reply, word for word, on two or more versions with
the same model and prompt; 57 fail on two models or more; 96 do one or the other** and are listed. 66 of them fail on the
2B or the 4B, 30 on the 0.8B alone. "2B s3 l2" is the 2B, short prompt 3 runs of 3, library prompt 2 of 3; f is the
full prompt. Where runs differ, the latest reply is given. The last column is my reading of the prompt and the
message; "guide" is the text for that kind of block. No model was run to test it.

**Three rows (8 failed runs) look like the grader's fault, not the model's**, and were read as right: die-four-moves on the
4B library ("5, 4, 1", in the order asked; 3 runs), door-look-sheet on the 2B library ("**Oil** at **4**"; 3 runs),
door-look-sheet-sum on the 2B ("add up to 11"; 2 runs). They are the bench's to mend.

**Sums** (17)

| row | runs failed | what was written, and why it failed | what in Lantern it copied or missed |
|---|---|---|---|
| need-battery | 0.8B s3 l3; 2B s3 l3 | the card unfilled, "ANS: 1000" (2B); `=60/60` (0.8B); no NEED | one number for three blanks; the message says "put the question's numbers in their place", which it has not got |
| rice-scale | 0.8B s3 l3; 2B s3 l3 | 2B: `=3 cups * 15 people / 6 people`, cannot run; 0.8B `= 3/6 * 15 = 7.5` (right, reads as 1) | the prompt's own list "3 cups; 6 people; 15 people", units and all; the error ("Unexpected CUPS") writes out no line |
| battery-hours | 0.8B s3 l3; 2B s3 | 2B: `=({ah}*{v})/{w}`, `=100*12/60`, `=3.33`; 0.8B: `=100/12/60`; wrong value | the card copied unfilled, then filled, then a typed number; no answer line is shown under the card |
| moon-weight | 0.8B l3; 2B s3 l3 | 2B: `=WEIGHT(70,"Moon","newtons")` or `"gravity"`, formula failed; 0.8B: `=SUM(70,PLANET("body","gravity"))` | the card nests PLANET inside WEIGHT; the 2B flattens it. "newtons" stands above the line as "gives" |
| parallel | 0.8B l3; 2B s3 l3 | 2B: `=RSERIES(220,330)` under a card that says RPARALLEL; "132 ohms" typed, which is right; 550 computed. 0.8B: 250 | FUNCTIONS lists RSERIES beside RPARALLEL though the card needs one. The message faults the right sentence, not the wrong line |
| plants | 0.8B s3; 2B s3 l3 | 2B library: `=PLANTS(10,1.2,30)`, right, with "100" typed; sent back; then spacing 0.3. 2B short 66-67: units in quotes | Lantern's message spoilt it: "the ANSWER says 100, but Lantern's lines give 132", with no line to keep written out |
| power-bill | 0.8B s3 l3; 4B f3 | 4B full: `=60*5*30/1000+100*5*30/1000*0.15` (price on one part only); 0.8B: sums of all the numbers | the full prompt's example `=300*5/1000` has that shape (a guess); no check names the missing price |
| rice-kg | 0.8B s3 l3; 2B s1 | 0.8B: `= 18 * 1200 = 21600`, or 1200 + 4800; 2B once x36 | a "kilos and grams" sum with the card not taken; the second = again |
| water-days | 0.8B s3 l3; 2B s1 | 0.8B: `= 5 / (40 * 2000)`, `= 5 + 40 + 2000 = 2045`; 2B (1.24.65): typed 0.5 under the right line | 0.8B did not take the card; 2B: see section 2 |
| field-ha | 2B s2 l3 | 2B: `=120*m*80/m/10000`; unknown name M | the card's slot names `{len_m}`, `{wid_m}` and "120 m; 80 m" in the prompt; the error does not write the filled line |
| water-molar | 0.8B l2; 2B s3 | 2B short: `=CONVERT(18.01528,"g/mol","g/mol")`; 0.8B: `=58.00` | CONVERT stands above MOLARMASS in FUNCTIONS and "g/mol" is the card's "gives" |
| feed | 2B s1 l3 | 2B: `=FEEDKG(20,30,800)`, right (480), then `=12000000` | typed number under the card's line; the card has no closed grammar, so the old message went out |
| miles-speed | 2B s1 l3 | 2B: right line, `=6.5`, "6.5 hours" | section 2 |
| miles-km | 2B s3 | 2B short: right line, then `=88.56` or `=316.48` | the same; unit-convert has no closed grammar |
| need-goats | 0.8B s2; 2B s1 | 0.8B short, and 2B short once: a figure put in for the grams a day | FEEDKG's third blank filled by a guess; the check asks for NEED and the 2B takes it in the later runs |
| ors-five-litres | 2B l3 | 2B library: `=6*5`, `=30`, "30 teaspoons", right; sent back; then `=30/6`, 5 teaspoons | Lantern's message spoilt it, on a health question (section 2) |
| kg-lb | 4B f2 | 4B full: `NEED: What is the conversion factor ...` | the card fits but its units are "mile, kg, liter, C": no pound; a NEED ends the round, and nobody answers with the filled line |

**Puzzles, chat, documents and looking in a tile** (17)

| row | runs failed | what was written, and why it failed | what in Lantern it copied or missed |
|---|---|---|---|
| doors-host-guesses | 0.8B s3 l3; 2B s3 l3; 4B f3 l3 | "switch to door 2" (2B, 4B), "do not switch" or "switch" (0.8B) | no tool fits and nothing is offered; the well-known puzzle is answered in place of this one |
| cups-two-coins | 0.8B s3 l3; 2B s3 l3; 4B l2 | made-up moves (0.8B, 2B short); a wrong order with no TRACK block (4B library) | the 0.8B copies the TRACK guide's "swap contents of Ann and Bo"; the 4B library skips the tool |
| letters-refrigerator | 0.8B s3 l3; 2B s3 l3; 4B f1 | 2B: REMOVE, LEN and COUNTCHARS each on the first word, not on ANS; the rest in the head | the guide shows each function alone, never one line feeding the next |
| cups-four | 0.8B s3 l3; 2B s3 l3 | `swap holder of coin and right of holder of coin` (2B); an answer with no block (0.8B) | the TRACK guide's own wording, for another move |
| die-four-moves | 0.8B s3 l3; 2B s3; 4B l3 | 4B library: "5, 4, 1", **which is right**, failed; 2B short: a runaway list; 0.8B: no block or several | 4B: the grader wants the word "top" beside the 5. 2B: the PUZZLE TOOLS list read out |
| houses-four | 0.8B s3 l3; 2B s3 l3 | the SOLVE guide's example rules in place of the clues (0.8B); clues left out or in words (2B) | the guide's example uses the same names (Ana Ben Cara Dev) |
| race-order | 0.8B s3 l3; 2B s3 l3 | the guide's people and houses (0.8B); "rule Ana before Ben, rule Ben before Ana" over and over (2B) | the guide's example again; no message sent for rules that cannot both hold |
| robot-walk | 0.8B s3 l3; 2B s3 l3 | 2B: the right moves, but headed "cups at 0 0" (short) or answered `<x=1, y=-2, bearing=270>` in the same reply (library) | the answer typed before Lantern's result; `ANSWER: <the answer>` is the guide's own line |
| queue-ball | 0.8B s1 l3; 2B s3 l3 | moves in words, or a wrong move ("move Ben to front") | the guide has `holder of coin`; the 2B names Ben each time instead, after the ball has moved |
| doc-read-another-page | 0.8B s3 l3; 2B s2 l1 | "Not in the document" (0.8B, 2B), no READ | the rules' "only for what no one could know offline ..." is copied after it: the decline is the line in front, READ is not |
| knights-three | 0.8B s3 l3; 2B s1 l2 | the guide's example puzzle, pets and all (0.8B); worked in words with the guide's names (2B) | the SOLVE guide's example |
| doc-oil-change | 0.8B s2 l3; 2B s2 | 0.8B: answer without [n], or QUOTE of a heading; 2B: "500 hours = 0.5 L = 1.8 L" | the quote rule is met in form only; the 0.8B writes the sentence in the wrong slot |
| door-look-sheet-sum | 0.8B s2 l3; 2B s1 l1 | 2B: "2 + 5 + 3 + 1 = 11 ... add up to 11", **which is right**, failed; 0.8B: a bare LOOK | 2B: the grader takes the first number of the list for the total. 0.8B: nothing said after LOOK |
| door-look-sheet | 0.8B l3; 2B l3 | 2B library: "the highest price is **Oil** at **4**", **which is right**, failed; 0.8B: `A2` | 2B: a grader fault by the reason given ("says it of nobody") |
| chat-own-knowledge | 0.8B s2 l1; 2B s1 | passages copied out; "from my own knowledge" missing (0.8B, 2B) | the passage offered (Code Lab help) names the Raspberry Pi but not the clock |
| door-look-pdf | 0.8B l1; 2B l3 | 2B library: `LOOK: find diagram` and nothing after | one LOOK is spent on a word the page may not hold; no page named after it |
| doc-fault-code | 2B s3 | 2B short: the right answer with "; QUOTE [1]: ..." on the same line | the QUOTE is there and is right; Lantern looks for it only at the start of a line |

**Things made** (32)

| row | runs failed | what was written, and why it failed | what in Lantern it copied or missed |
|---|---|---|---|
| code-st-tank-fill | 0.8B s3 l3; 2B s3 l3; 4B f1 l3 | the tested example with no MAKE line (0.8B); its CASE with states not closed or not declared (2B, 4B library) | a longer example than the question needs (fill, settle, drain with timers) |
| make-electronics | 0.8B s3 l3; 2B s2 l3; 4B f2 l3 | 4B: `resistor R1 "100 ohm" Q1`; 2B: a diode or button from the guide; 0.8B: Button and LED | the guide's example. The message to the 4B: "like: resistor R1 "100 ohm" K1", yet Lantern sizes and adds that resistor itself |
| make-road-horizon | 0.8B s3 l3; 2B s3 l3; 4B f1 l3 | triangles that march off the grid (2B); a flat grey triangle (4B library); no road (0.8B) | the guide's examples have hills and a hut, no road; the message names the grid, not the road's line |
| make-sheet-excel | 0.8B s3 l3; 2B s3 l3; 4B f1 l3 | `=SUM([Labour],[Parts],[Travel])` (0.8B, 2B); empty cells in the sum (4B library) | rows named as columns after the example's `=SUM([Litres])`; "not a column" gives no line to write |
| make-music-orchestra | 0.8B s3 l3; 2B s3 l3; 4B l3 | a `part viola` of 143 bars (2B), `part brass` of 14 (4B library); the list of sounds (0.8B) | `arrange orchestra` writes the parts; the message asks for 16 bars in each and does not say to leave the part out |
| make-music-waltz | 0.8B s3 l3; 2B s3 l3; 4B l3 | an F chord under F# in D major (2B); a last note off its chord (4B library) | the message offers "D or Bm" and a chord line, and the 2B does not write it |
| make-power-wheel | 0.8B s3 l3; 2B s3 l3; 4B f1 l1 | 12 parts and more, "The year" or `<part>` (0.8B); no V part, or V=IR twice (2B) | the guide's `<part>` and its example |
| make-house | 0.8B s3 l3; 2B s2; 4B f2 l3 | no roof on the wall, or a hidden one (4B); brown roof (0.8B, 2B short) | the "Hut by a tree" example has a brown roof, copied line for line |
| make-shore-sunset | 0.8B s3 l3; 2B s2; 4B f2 l3 | hills hidden by a later rect (4B); off the grid (2B); blue sky (0.8B) | the "Hills and a tree" example; the message on hidden shapes gives the rule, not the lines |
| make-cards-si-units | 0.8B s3 l3; 2B s3 l3 | Ohm's law cards (0.8B); what is measured but no unit (2B library); lines that begin with a bar (2B short) | the guide's example is Ohm's law; a row `\| Meter \| Length \|` is not read as front and back |
| make-music-original | 0.8B s3 l3; 2B s2 l3; 4B f1 | "Morning walk" with Bb and C7 in G major (0.8B); D7 under a held G (2B) | the guide's own tune; bars of one note |
| make-parallel-ohm | 0.8B s3 l3; 2B s3 l3 | R4, R5 ... R13 and on, all 12 ohm (2B); an LED as in the example (0.8B) | 0.8B: the "LED with resistor" example. 2B: a list that runs away; the message counts the parts and does not say "three resistors" |
| make-pneumatic | 0.8B s3 l3; 2B s3 l3 | `<parts>` and the guide's explanations copied (0.8B, 2B short); "Clamp with slow close" (2B library) | what stands after each line of the guide is copied with it |
| make-sunset-house | 0.8B s3 l3; 2B l3; 4B f2 | the hut example (0.8B); one rect 45 times (2B library); a rect with 6 numbers (4B full) | the hut example; a tri's numbers written as a rect |
| code-accelstepper | 0.8B s3 l3; 2B s3 l1 | `<title>` or the guide line, not 800 steps (0.8B); a program with no block (2B short) | 0.8B: the guide's first line and the tested example, whole; 2B: the program is there with `<title>` round its description and no MAKE CODE line |
| door-sheet-sort | 0.8B s3 l3; 2B s1; 4B l3 | 4B library: `by <C> <largest first>`, then, sent back, `sort C1:C5 by C` (one column alone); 0.8B: the line with its < > | the < > of the lines listed; the message on them repeats `<cells>` and does not say which cells |
| door-video-quiet | 0.8B s3 l3; 2B s1 l3 | `<music>`, `<street_clip>` left in (0.8B); talk, no block (2B library) | the < > of the lines listed |
| code-ladder-start-stop | 0.8B s3 l3; 2B s1 l2 | XIC in JavaScript (0.8B); a rung with no OTE (2B) | the general sentence about checks is copied; the ladder example is not |
| door-video-remove | 0.8B s3 l3; 2B l3 | `remove <clip> 3`, then `remove <clip> 2` on the title line (2B library); clips listed as cuts (0.8B) | the < > of the lines listed |
| make-doc-word-checklist | 0.8B s3 l3; 2B s3 | a list that never ends (0.8B, 2B short) | cut off before END; "write a shorter one" is followed by the same length |
| make-music-ode | 0.8B s3 l3; 2B s3 | a sentence about Lantern's check, or its message, inside the block (2B short); "From my own knowledge:" in it (0.8B) | what Lantern sent back is copied, as the 1.24.5 rows taught |
| make-temperatures | 0.8B s3 l3; 2B s3 | typed 32, 50, 68 ... (2B short; right numbers, no formula); the paint example (0.8B library) | nothing was sent back: Lantern does not question a column of typed results |
| door-sheet-row | 0.8B s3 l3; 2B s2 | "DELETE ROW 4" in words (2B short); an empty block (0.8B) | no MAKE line; the action is right and is not read |
| make-shopping | 0.8B s3 l3; 2B s2 | typed totals 3.00, 0.99, 3.00 (0.8B, 2B short) | as make-temperatures: nothing was sent back |
| door-pdf-keep-turn | 0.8B l3; 2B s1; 4B f3 | 4B full: `keep pages 1 3 4` then `rotate pages 2 right`; 0.8B: the question itself as a line | the 4B leaves out page 2; the message says page 2 "was already taken out" and writes no `keep pages 1-4` |
| door-sheet-cost | 0.8B s3 l3; 2B s1 | `set A1 A1` ... (0.8B); `fill D2:D5 = =B2*C2` (2B once) | 0.8B: cells copied from the sheet shown; 2B: the = of the guide's line and the = of the formula |
| make-hydraulic | 0.8B s3 l3; 2B s1 | the guide's explanations copied as parts (0.8B; 2B once) | what stands after each line of the guide |
| make-parallel-lamps | 0.8B s1 l3; 2B l3 | two batteries (0.8B library); a meter that shorts the battery (2B library) | 2B: an ammeter nobody asked for |
| make-sun-sea | 0.8B s3 l3; 2B s1 | the hut example with a blue rect over the sun (0.8B); a circle with 4 numbers (2B once) | the hut example |
| make-control | 2B l3 | 2B library: two starts, one on a CR1 nobody named; no overload in its rung | sent back, but the first reply had no block at all: this is its first drawing |
| door-video-trim | 0.8B s1; 2B s1 | the question as a line (0.8B once); `trim start 3` with no block (2B once) | the action in words |
| make-doc-oil-change | 2B s2 | 2B short: lists that run on; cut off before END | as make-doc-word-checklist |

**On the 0.8B alone** (30)

| row | runs failed | what was written | what in Lantern it copied or missed |
|---|---|---|---|
| car-fuel | s3 l3 | `150*10/420`, `= 150/10 = 15` | the numbers in the question's order; the proportion check's message mends the 2B and not the 0.8B |
| chat-calc-follow-up | s3 l3 | "ANSWER: 36" or "15", no = line | nothing in the follow-up shows a sum |
| code-python-csv-average | s3 l3 | a table, not a program (0.8B) | "CSV file" and "column" bring the SHEET guide in with the CODE guide |
| door-pdf-find | s3 l3 | an empty block, or LOOKs in a row (0.8B) | the block's frame copied without a line |
| door-sheet-change | s3 l3 | `set B3 C3 0.95` (0.8B) | two cells where the line takes one |
| egg-dozens | s3 l3 | `= 36` | the card not taken |
| escape | s3 l3 | `=PLANET("body","escape")` | the function list's own placeholder "body" copied |
| heater-kwh | s3 l3 | `=2000*3*30`, "They cost {result}." | the example's ANSWER copied word for word, and W for kW under a note that says no change is needed |
| jerrycans | s3 l3 | 20/1000, or 20 + 1000 | the card not taken |
| make-plan-compressor | s3 l3 | "every 3 months" (0.8B) | the guide's own example is "Compressor upkeep"; it is copied with a change |
| make-slides-ladder | s3 l3 | "Lockout in three steps" (0.8B) | the guide's example, copied whole |
| mars-escape | s3 l3 | formula failed | as escape |
| solar-kwh | s3 l3 | `=300/5/1000`, "They cost {result}." | the example's ANSWER again |
| suite-asks-for-lesson | s3 l3 | "Not in my library", or a made-up cause | the decline line copied |
| code-js-ohms-law | s3 l2 | the general sentence, then talk (0.8B short) | the sentence about what Lantern checks |
| pump-ah | s2 l3 | `=5*3`, or `=12*5*3` and the ANSWER repeated | days left out; no card fits and the note is about amp-hours |
| door-pdf-front-number | s1 l3 | `12` alone (short), talk (library) (0.8B) | no line taken up |
| fuel-cost | s1 l3 | `= 65*35 = 2275`, right; read as a comparison, value 1 | Lantern reads the second = as "is it equal?", says nothing and goes with 1 (section 4, note) |
| car-ke | l3 | `=SUM(1200,25)` | SUM, first in the list |
| door-pdf-delete | s3 | an empty block (0.8B short) | the same |
| door-video-order-fade | l3 | LOOK, then talk (0.8B library) | no MAKE line |
| eggs | l3 | `=120`, `=SUM(12,5) = 17` | the card not taken; SUM is the first name in the function list |
| hohmann-geo | l3 | SUM(ROUND(ABS(...))) | the built-in list read out in its order |
| maize-bags | l3 | `=SUM(2000, 50)` | SUM, first in the list |
| ohms-law | l3 | `=470`, `=0.02`, then `=ANS(470,0.02)` over and over | ANS, named in the rules and the list, taken for a function |
| orbit-420 | l3 | `=ORBITT(CONVERT(10571,"km","m"))/60` | the card's 420 + 6371 done in the head, wrongly |
| phone-number | s3 | 0.8B short: "NEED: How many minutes does it take to fill the water tank?" | the prompt's own example of a NEED, copied |
| door-look-video | l2 | 60 seconds, 3 clips | not looked up; one of the two numbers made up |
| hohmann-alt2 | l2 | `=SUM(300,35786)` | SUM, first in the list |
| salt-moles | l2 | `=1.00` | the card not taken |

## 4. What stands out, and three orders for a later night

**`{result}` is written where the prompt shows it filled in, and not where a card is shown.** `P.assist` shows an example
(`ANSWER: They cost {result}.`) only when no card fits. Counted over first replies to the 45 sums (41 with a card, 4 without),
the prompts built from this tree (AI_PROMPT is the same, byte for byte, on all three versions):

| | with the example, no card | with a card, no example |
|---|---|---|
| 0.8B, both prompts, three versions | 21 of 24 wrote `{result}` | 0 of 246 |
| 2B, both prompts, three versions | 24 of 24 | 0 of 246 |
| 4B library | 12 of 12 | 29 of 123 |
| 4B full (its prompt always has examples) | 12 of 12 | 121 of 123 |

What follows from it, on the 2B:
- 7 to 9 of the 45 sums in each run end with a sentence that says another number than Lantern's lines. 5 to 8 of those
  **pass** the bench ("50480" for Mars, 11.25 dollars for 3.6, 6.5 hours for 1.05): the score does not show it.
- "The ANSWER says X, but Lantern's lines give Y: put {result} ..." went to the 2B 45 times in the 6 runs. After it
  the sentence agreed with the lines 0 times.
- In plants that message made a right sum wrong 4 times (2B library three times, 2B short once): `=PLANTS(10,1.2,30)`
  gives 132, the typed 100 was faulted, and the 2B changed the 30 to 0.3.
- The 2B library copies the prompt's next sentence into its answer in 16 of 45 replies of every run ("Lantern works the
  number out and puts it in place of {result}: never type a result yourself."). It stands right after the line to copy,
  as "-> volts" did on 1.24.6. On ors-five-litres (1.24.67) that tail alone keeps the module silent: replayed without it,
  30 teaspoons is accepted in one round. (On 1.24.65 and 1.24.66 the sentence also names the 5 litres.)

Cautions. The 4 questions without a card are not the 41 with one, so the table shows a link and not a cause. The 0.8B
copies the example's sentence whole ("They cost {result}." for a heater's kWh), so what is shown must be this card's own.
And the score may move little: the gain is mostly in what a person reads.

**The orders, first one first:**
1. **AI_PROMPT (`P.assist`): under each card's = line show its own finished answer line, `ANSWER: {result} <what the card gives>`, and move the sentence on what Lantern does with `{result}` above the line to copy.** Rows: the table above; miles-speed, ors-five-litres, plants, power-bill, mars-escape, orbit-420, hohmann-geo, geo-period (2B).
2. **The check on the ANSWER's number ("the ANSWER says X, but Lantern's lines give Y"): when only the sentence is wrong, say that the = line is right and is to stay, and write out both lines, the model's own and `ANSWER: {result}`.** Rows: plants (2B, 4 runs spoilt); the 45 of 45 unmended. To be weighed after order 1: miles-speed shows the 2B may still not write `{result}`.
3. **AI_PROMPT (`P.pick`, the FUNCTIONS list): when one card fits, list only the functions its line uses.** Rows: parallel (RSERIES under a RPARALLEL card, 2B, both prompts, 6 runs), water-molar (CONVERT for MOLARMASS, 2B short, 3 runs). To try first: questions the card fits only in part, which need another function.

Not an order, for the record: `= 65*35 = 2275` (0.8B, fuel-cost, 4 runs) and `= 3/6 * 15 = 7.5` (rice-scale, 2 runs) are
right sums that Lantern reads as "is it equal?" and values at 1; for fuel-cost it says nothing. Reading such a line as
the sum was tried on 1.24.7 and taken out after eight reviews (AI_READ), so it is not to be tried again as it was. Those
notes say such a line is sent back with what is wrong; in the fuel-cost runs it was not.

## 5. What was not done

No model was run. What was sent back is a replay through this tree's source, not a log line. The pictures and tunes were not drawn or played. Of the graders only die-four-moves's was read in the source.
