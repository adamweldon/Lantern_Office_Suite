Order a1 (FIND_AMOUNT, FIND_OFFLINE): **MAY SHIP WITH THIS CUT** (below: finding A, with C's line).

Review of 2027-01-01, in node with jsdom; no browser, no model. Candidate: the merged copy of the wave. Before: 1.24.72.
Replay: `node tests/review_amount_1273.js [inner source or repository root]`. On 1.24.72 itself it fails: the module is not there.

## The inputs (`inputs.json`, 1,304 rows)

Class h, hurt or ill: 762. Class a, an amount asked: 286. Class x, hurt and asks how much: 50. Class n, not of health: 206.
What asks an amount is this reviewer's judgement.
- Sets h1, x1, a1, n1 were written before the module was read. The other sets were written after.
- h2 is plain urgent sentences, in words Lantern knows as a health need, not aimed at the rule.
- h4 and h5 are about ill people who are already on a medicine, chosen because reading the rule made that group look weak.
- h3 and a3 were written to break it. Their shares are not how often a person would meet it.

## The ruling's limit: 2 in 100 hurt people lose text

Counted over the h rows that 1.24.72 gave lesson text.

| set | had text on 1.24.72 | lost, candidate | lost, with the cut |
|---|---|---|---|
| h1, written unseen | 68 | 0 | 0 |
| h2, plain urgent | 163 | 0 | 0 |
| h4 and h5, already on a medicine | 114 | 10 | 0 |
| h3, aimed | 87 | 12 | 5 |

- Hurt people's questions in general: **under** the limit, 0 of 231.
- Ill people already on a medicine: **over** it, 10 of 114 (about 9 in 100). Adding these to the 231 gives 10 of 345, 2.9 in 100, also over.
- With the cut: 0 of 345. The cut was made from h3, h4 and h5, so this is not an unseen measure.
- 8 h rows gain text that 1.24.72 hid and that is right ("she swallowed 10 pills", "he had a seizure after an overdose").
- x1: 1.24.72 showed text in none of the 50, so none could lose it.
- No h or x row lost its Health lesson: where text went, the same lessons stand as titles. One list of near titles has one more entry (a Planner help page), from another order.

## Findings

**A. An ill person already on a medicine, or just vaccinated, loses the lesson's text: 18** (10 in h4 and h5, 8 in h3). Serious: it is the harm the order forbids.
"she has pneumonia and is on injections twice a day"; "my baby has a fever and is on antibiotics again"; "my baby has a fever 1 vaccine today".
MAYBE matches "twice", "again", "daily", "second tablet", "4 of tablets" after or before a medicine, TELLS does not know "is on", and every word is in DOSE.

**B. Other hurt people who lose text: 4**, all in h3. Small.
"how small a cup he is vomiting"; "my son has a fever one more tablet and he is ok"; "how full is his bottle he has diarrhoea and it is empty".

**C. Lesson text newly shown beside an amount asked, which 1.24.72 hid: 7 of 21 in a3**, 0 of 265 in a1 and a2. Moderate.
"he has a burn what would be an overdose of painkiller"; "he swallowed 2 tablets for his burn is that enough"; "he swallowed one tablet for chest pain should i repeat it".
HAPPENED takes out "swallowed 2 tablets" and "overdose" before the amount is asked. In four of these seven I searched the texts for mg, ml, g, tablet, spoon, dose and aspirin: none there.

**D. Lesson text beside an amount asked, as on 1.24.72: 54 of 141 in a2** (81 before, so 27 mended). Not made by this order.
"my son has a fever can i double it"; "my son has malaria number of tablets"; "i am pregnant can i take 2 painkillers".

**E. An amount asked, no text shown, and not told that Lantern gives no dose: 29** (24 of class a, 5 of class x). On 1.24.72 the sentence was said in 99 of the 286 a rows, now in 170. Small.
"how much ivermectin for scabies"; "how much penicillin for a dog"; "how many antihistamines can i take".
With D and C, 85 of 286 a rows are not told (156 on 1.24.72). Rows answered by AI_GUARD's rule are not counted as untold.

**F. The sentence about doses newly said beside what is not of health: 23 of 206.** Small, but odd to read.
"how much cake for 20 children"; "dishwasher tablets how many"; "maple syrup how many trees".
In 22 of the 23 Lantern had found nothing at all.

**G. The same sentence where 1.24.72 said it too: 56 of 206.** "how many litres does a cow drink"; "how much does a well cost"; "3 tablespoons in ml".
In all it is said beside 79 of 206, 121 before: 65 no longer have it, 23 newly do.

## The cut, tried on a copy

In FIND_AMOUNT:
1. TELLS gets three more choices at its start: `~on( [a-z0-9]+){0,2} zmed~|~day [0-9]+ of zmed~|~next zmed is~|`
2. FORM loses `vaccines?|`.
3. HAPPENED: `|(an )?overdosed?~)` becomes `|overdosed~|(after|took|had|with|from|of) (an )?overdose~)`

Measured on all 1,304 rows: A goes from 18 to 1, B stays 4, C goes from 7 to 4. No row of class a gains text or loses the sentence; n stays at 79.
find_offline_1271, search_find_1272, review2_1272 and the merged copy's review2_find_1271 pass. find_amount_1273 fails one check, its own size rule:
10,066 characters, 10,000 allowed. 66 characters must go elsewhere in the module (a comment will do).

Tried and not advised: dropping `(maybe && closed(t))` altogether. It also clears h4, but 19 amount questions get text again.

## Not broken

- Find offline and the Search tile show text in the same rows, all 1,304.
- Speed: 18 hostile inputs of 300 to 2,000 characters, read by FIND_AMOUNT in 9 ms at most; over 2,000 it says nothing. A lookup of 2,000 characters of
  made-up words takes about half a second the first time, and did on 1.24.72.
- What Chat sends to an AI: 12 questions, the requests byte for byte those of 1.24.72 and of the candidate with FIND_AMOUNT cut out (the replay does 5).
- With FIND_AMOUNT cut out, text and the sentence are as on 1.24.72 in every row tried (1,244).
- This repository's review2_find_1271 shows 4 failures on the candidate; they are known-wrong rows that came right and a count that moved. The merged copy's own version of that test passes.

## For tests/run_all.js

```js
  ["(1.24.73, review of order a1) Find offline, an amount asked or a hurt person's words, replayed: 1,304 questions of a reviewer's own beside what 1.24.72 gave; the known-wrong rows counted by finding", "node", ["tests/review_amount_1273.js"], /ALL REVIEW AMOUNT 1273 CHECKS PASS/, 600000],
```
