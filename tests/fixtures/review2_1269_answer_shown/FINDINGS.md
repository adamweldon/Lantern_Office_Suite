# AI_ANSWER_SHOWN, second review, 2026-12-27: MAY SHIP

No false line found. Everything here ran in jsdom with scripted replies: no real model was asked.

| input | n | lines shown | false |
|---|---|---|---|
| written before reading the code (blind.txt) | 347 | 13 | 0 |
| aimed after reading (aimed.txt) | 118 | 64 | 0 |
| mutants of the 77 readable ones: a word added, dropped, swapped (fuzz.js) | 52,164 | 101 | 0 (each read by hand) |
| the grammars' own words crossed (pairs.js) | 2,815 | 2,719 | 0 |

- Moved and should not: 0 (full mode, other families, health; short and library agree on all 465). Of 334 bench questions (sets a, b) 8 move, in short and library.
- True lines missed: 186 of 199 blind, 1 of 65 aimed. Blind by family: trip 67 of 80, store 51 of 51, dozens and electricity 68 of 68. The gain is as narrow as the closed grammars.
- Right reply copied (77, asked for 30): the value is right in 77 (48 trips checked by separate arithmetic; the other 29 against the grammar's own expected value), the final words true in 77, 73 not questioned. The 4 others are finding D.

## Findings, worst first
**A. The new rule puts words to copy right behind "ANSWER line".** "- Finish with that recipe's ANSWER line, {result} left as it is." Copied, it gives "ANSWER: 3 hours, 3 left as it is.", accepted in silence. Not seen from a model with this wording, but kept replies show the habit with the old rule: water-days (run_1.24.62_card_rows) and miles-speed (run_1.24.38_2b_library) both end "Lantern works the number out and puts it in place of {result}: ...".
Small sure cut: `- Leave {result} as it is, and finish with that recipe's ANSWER line.` Tried on a copy (cut_a.html): every other row the same. RULE_NEW in tests/answer_shown.js must change with it. Not tried on a model.

**B. The shown unit under another sum.** Two cards stand together only for miles with km/h (the trip card and unit-convert; the line is under the right one). `=CONVERT(26,"mile","km")` then `ANSWER: {result} hours` says 41.843 hours, unquestioned. The same for a needless `=ANS*60` under an hours card (180 hours) when the question says "how long". The reply reader did this before the module too, and the 2B already wrote "hours" under that conversion in 17 kept rows. No sure cut in this module.

**C. The cost loses its currency.** Eggs at 30 cents, 4 dozen: "The cost is 1440." True, but no word says cents; kept replies without the line wrote "432 shillings". The grammars know the currency and do not hand it on. A later order, not a stop.

**D. Not this module's: the card's right line is questioned when a number is 1.** "9 workers and each needs 1 gallon ... 45 gallon barrel": =45/(9*1) is sent back as "multiplies or divides by 1" and offered NEED. 4 of 77, the same without the module.

## Files
inputs.json (1,581 rows), review2_answer_shown_1269.js (exit 0 on the candidate; to keep it: tests/, with inputs.json in tests/fixtures/review2_1269_answer_shown/). If cut A is taken, set KNOWN.A to 0.
