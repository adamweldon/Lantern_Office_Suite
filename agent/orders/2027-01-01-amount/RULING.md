# Find offline when an amount is asked (for 1.24.73)

Sub-lead's ruling, 2027-01-01, on 1.24.72. One order, a1 (Opus, reviewed): a new module FIND_AMOUNT and one call of it in
FIND_OFFLINE. HEALTH_CHAT is not touched, so Chat's AI is given what it was given. No lesson text, dose, time or temperature changes.

## Why this is not the widening again

The withdrawn plan added words to one list; each word also met hurt people ("too much", "Max", "a teaspoon of bleach"). Here that
list stays as it is, and a second reading may only speak where the words can be nothing else:

1. **Graver things first.** With fever, diarrhoea, cough and the like taken out, is a health need still said (HEALTH_CHAT's own
   answer, and a few words more)? Then no text is ever taken away.
2. **Words that only ask an amount** ("how mch", "5cc", "what volume of") take the text away.
3. **Words that may ask one** ("can he have two", "calpol every 4 hours") do so only when every word of the question is one a dose
   question is made of. One other word, and it is as in 1.24.72.
4. **What happened is not what is asked.** "He swallowed 10 pills" gets the Poisoning lesson's text back.
5. **The sentence on doses** is said where nothing was found too, when the question is of health; and not beside a tyre or a brick.

No list of medicines: AI_GUARD is asked whether it knows the name.

## The counts (a throwaway build, not kept)

| | 1.24.72 | the design |
|---|---|---|
| (i) lesson text beside an amount: first review of 1.24.72, of 107 | 25 | 0 |
| the same, second review, of 228 | 52 | 15 |
| the same, the reviews of 1.24.71, medicine questions, of 92 and 54 | 4 and 25 | 4 and 22 |
| not told that Lantern gives no dose, of 107 and 228 | 56 and 140 | 10 and 52 |
| (ii) hurt or ill people who LOSE the text they had: of 141 (second review) | - | **0** |
| the same, of 52 (first review) and 142 (the reviews of 1.24.71) | - | **0** and **0** |
| hurt people shown the text, second review | 141 | 150 |
| the sentence on doses beside a question not of health, of 74 | 32 | 15 |
| methods with text, of 26 | 22 | 22 |

The second review wrote 47 of 228 for its candidate; 52 is the built 1.24.72 (the wiring file says so too). The withdrawn widening lost 33 of the 141, its reviewer's cut 16.

Our own 209 questions (`tests/fixtures/find_amount_1273.json`): 135 ill or hurt people with numbers and medicines in their
words, 0 of the 127 shown text lose it; 44 amounts, text beside 14 before and 1 after.
**Said plainly:** these sets shaped the rule. Set 2, written to break the second draft, broke it (8 of 30 lost their text) and the closed list of
step 3 came of it. Set 3 was written after that and run once: 1 of 30 lost ("what strength does he need to walk to the clinic"); that was
mended too. So 0 is the count on inputs the rule has seen, and a reviewer's new ones will find some. A text lost leaves the title, one tap from the lesson.

## What is left as it was

- 15 of 228: "my son has a fever do i fill the syringe to the top", "is the whole bottle ok", "do i put 6 or 8 sugars in", "2.5 or 5", and "how do i dilute bleach for drinking water".
- Medicines AI_GUARD does not know, named with no amount ("coartem for my son with malaria"): N of 1.24.71. AI_GUARD's list is the place.
- Chemicals ("how much lye for soap", "drops of iodine per litre"): not told, for it is no medicine. Right, we think, though the reviewers count them.
- "How many breaths for a baby not breathing" still gives titles and the sentence (45 of 60 such). Not touched: the second review of 1.24.71 advised it.
- **The wrong lesson first, or none, for a hurt person** (C and H; E, F, O and T of 1.24.71): HEALTH_CHAT's words and ranking. Out of this order: it feeds Chat's AI, moves the replay, and wants
  a job and a reviewer of its own. HEALTH_CHAT is 18,983 characters, so a split comes first. Which kept conversations it would move was not measured, for nothing in it is changed.
- "My brother took an overdose" still finds nothing. The sentence on doses is not said there, for it is beside the point.

## Sizes

FIND_OFFLINE 7,930 characters, about 8,560 after. FIND_AMOUNT about 7,300 (near 2,500 tokens, dense with patterns). CHAT_FIND 5,091, SEARCH_FIND 5,399, LESSON_WORDS 3,662, not touched.

## Records that move (seen with the throwaway; for the wiring)

- `tests/ai_isolation.js`: FIND_AMOUNT may be added (+1). `tests/fixtures/foreman_probe.json`: the key `amount_1273`.
- `tests/review2_find_1271.js`: dose22, dose23, dose24 come right (take `wrong` and `now` out). Its urgent line becomes whole 4, titles 45, wrong 10, nothing 1: "she took an overdose and she is
  unconscious" and "she has overdosed and is not breathing" have their text again.
- `tests/review_search_1272.js`: A 25 to 0 and B 56 to 10 in its count line. The letter A comes off r519 520 524 525 526 528 529 530 536 537 538 539 540 548 554 555 556 557 558 559 561 562 563 564 568; B off
  the same and r407 408 411 415 416 417 419 420 421 430 436 437 442 443 444 446 447 497 498 531 545.
- `tests/review2_1272.js` passes and prints more mended (B 37, C 51, E 17).
- Passing, nothing moved: find_offline_1271, search_find_1272, search_list_1272, chat_find_1271, review_find_1271.
- The Chat replay was not run. Nothing Chat sends reads FIND_OFFLINE, so it should be identical: the lead's run is the proof.

## The test

`tests/find_amount_1273.js` (with its fixture) runs every question on the page and on the same page with FIND_AMOUNT cut, which must be 1.24.72. Nobody may lose text: no allowance. The other counts have ceilings a little above
the throwaway's. On the untouched 1.24.72 it fails 16 of 25: the module is not there, and each ceiling stands at the old count. On the throwaway it passes, 25 of 25.

## For the reviewer (who has not seen the rule)

1. Above all, 150 ill or hurt people in their own words, with numbers, ages, weights, medicines had, lost, finished, refused, far away. Who loses text that the page without FIND_AMOUNT shows? **If more than 2 of 100 do, and no cut
   mends it, cut step 3 out (sure words only), and if still so, leave the order out.** No third mend.
2. Text given back (step 4): can a question that does ask an amount get it? "He swallowed 5 ml of calpol, ..."
3. 80 amounts, misspelt and with brands: text beside any? The sentence said?
4. The sentence on doses: beside what is it foolish, or wrong, for somebody in danger?

## Asked of Adam

Nothing that blocks.
