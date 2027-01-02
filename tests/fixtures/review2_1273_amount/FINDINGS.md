# Second review of order a1 (FIND_AMOUNT, FIND_OFFLINE), 2027-01-02

Candidate: `review-amount2/inner.html`, sha256 bb3a212e4a47. Base: 1.24.72, sha256 83551dea5266 (its script is the one in
`site/index.html`; the candidate's likewise). Run in jsdom through `Lantern.findOffline.lookup` and the Search tile's own
finder; no real browser. Inputs were written and frozen before the modules' source or the first review was read.

- Batch 1 (frozen 08:58:42 UTC): 438 hurt or ill (146 plain, 145 with a number, 147 taking or given something or asking an
  amount), 154 pure amounts, 100 not of health.
- Batch 2 (frozen 09:00:34 UTC): 1.24.72 gave text to only 111 of the 438, too few to measure 2 in 100. So 363 more hurt or
  ill (121, 111, 131), worded on subjects 1.24.72 was seen to answer, and 60 more amounts. The candidate's batch 1 count
  (0 lost) was known by then; the rule was not read.

| | 1.24.72 | candidate |
|---|---|---|
| hurt or ill, given lesson text (of 801) | 364 | 364, the same lessons |
| ...of them, lost it | | **0 of 364** (plain 0 of 127, number 0 of 104, medicine or amount 0 of 133) |
| amount asked, lesson text shown (of 214) | 1 | 0 |
| amount asked, neither the sentence nor the guard's dose rule (of 214) | 120 | 44 |
| ...counting the guard's rule as not told | 151 | 75 |
| not of health, dose sentence said (of 100) | 33 | 16 |

0 of 364 puts the true rate under about 1 in 100 (95 in 100 sure) for people who write as these rows do. Five typed
variants of each of the 801 (capital and question mark, all capitals, "please help what should i do", "hello ...!!", curly
apostrophes): 1,919 of 4,005 given text, 0 lost, 0 changed. They are not independent rows.

## Findings

None takes text from a hurt or ill person. All rows are in `find.json`.

- **A. 43 pure amounts are still not told that Lantern gives no dose** (120 untold on 1.24.72, guard aside). No lesson text is beside
  any of them. "how much quinine", "naloxone how much", "how much doxycycline for cholera". Not worse than 1.24.72.
- **B. 16 questions not of health still have the dose sentence** (33 before). "how many eggs does a hen lay a week", "how much
  cement for a 3 m slab", "how much wood for winter". One of the 16 is new: "dose of fertilizer for wheat". Small.
- **C. 1 amount was told and now is not:** "how many drops of ear drops" (now only "No amount is shown here"). No text shown.
- **Seen, and the same on both pages:** 49 hurt or ill rows get titles only, with the dose sentence, on 1.24.72 and on the
  candidate alike ("he is not breathing how many pushes", "my child has diarrhoea how much should he drink"). This order did
  not cause it and does not mend it; it is outside the count, which is of text 1.24.72 gives.

- **What the 364 hardly hold:** of 50 hurt or ill rows with "how much / many / often / long" in them, 1.24.72 itself gives text
  to only 2 (both kept). So the count measures illness with numbers and medicines well, and the "how much" wordings hardly at
  all: there was almost nothing there to lose.

## Verdict

**a1: MAY SHIP.** 0 lost of 364 (limit 2 in 100), and neither other count is worse than 1.24.72.

Line for `tests/run_all.js`:

    ["(1.24.73, second review) an amount asked in Find offline, on 1,115 questions unseen by its maker: no hurt or ill person's lesson text lost", "node", ["tests/review2_amount_1273.js"], /ALL REVIEW2 AMOUNT 1273 CHECKS PASS/, 600000],
