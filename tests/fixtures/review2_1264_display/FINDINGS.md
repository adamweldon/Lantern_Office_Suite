# Second review of Lantern.fmtNum, 1.25.0 (2026-12-20)

Reviewer who did not write the change and did not see the first review at work (its FINDINGS.md read only after
these inputs were made). Old = `git show 4cacfe6:src/lantern.inner.html` (1.24.63); new = the working tree on 1a80bc3.

## How

- `gen.py` (seed 20261220): 308,498 doubles made the way a person's sums make them, with the decimal meant where it
  is known exactly: whole numbers to 1e15, amounts in cents, sums of two and three amounts, price x quantity,
  percentages (x1.2, x0.07, x1.07 ...), n + 0.1k, running sums (2 to 3,000 additions of 0.1, 19.99 ...), divisions
  (1/3, 2/3, 1e6/7, a/b), literals with a 5 at the 11th place, random doubles 1e-8..1e16, and 601 adjacent doubles and
  601 decimal steps across each seam (1e-6, 1e5, 524288, 1e13, 1e14, 1e15, 99999.995, 100000.005,
  99999.99999999999, 999999999999999.9, 2^53/1000), both signs. All negative forms included.
- `ref.py`: the reference, apart from Lantern. A whole double below 1e15: its digits. Else the decimal meant (else
  Python's repr) rounded half away from zero to 10 places, between 1e5 and 1e14 to 15 significant digits; below
  1e-6 and from 1e15 compared with 1.24.63 only (unchanged: no input differed).
- `run.js`: both sources' text for every input. `build_cases.py`: `cases.json` (every fault kind, up to 400 a kind;
  400 guards a kind; 61 rows round each seam; 301 rows a seam group for monotonicity).

## Counts (all 308,498)

Wrong now 9,357: 4,546 wrong on 1.24.63 too ("owed": noise from hundreds of additions or a cancelling sum, past
any 10-place rule), 323 the accepted cost (16-17 digits between 1e5 and 1e14 cut to 15, or 16 digits typed below 1e5),
4,488 faults. Worse than 1.24.63: 4,811. Better than 1.24.63: 50,620 (whole numbers, cents above ~900,000).
No input broke monotonicity (12,370 adjacent pairs); no "-0"; no exponent between 1e-6 and 1e21; NaN, Infinity,
strings and null as before.

## The fault (one kind)

**A half at the 11th decimal place, as the person reads the number, now rounds toward zero when the double lies just
below it.** `toFixed(10)` rounds the binary value; 1.24.63's `Math.round(v * 1e10)` rounded the product, which landed
on the half and went up.
- smallest typed: `0.10000000005` shows `0.1` (1.24.63 `0.1000000001`); `32.79239575125` shows `32.7923957512`.
- the one that matters, money noise: 338 additions of 19.99 make 6756.61999999995; it shows `6756.6199999999`
  (1.24.63 `6756.62`). End to end: the Ledger with 338 sales of 19.99 shows `Balance: 6756.6199999999`.
  884 x 19.99 shows `17671.1599999999`; 2.35 added 1,065 times shows `2502.7499999999`.
- sure because: the shortest decimal of each double (repr, what JavaScript's String gives) ends in 5 at the 11th
  place, and 1.24.63 showed the rounded-up text.
- A mend that the replay was tried with (in the scratchpad, not in src): round String(|v|)'s own digits half away at
  the same number of places (10, or 15 significant from 1e5 to 1e14). It passes all 520 kept faults and changes none of
  the 7,912 guards; it does not mend the owed rows.

## Callers that read the text back

- Calc `back()` (Backspace after =) edits `fmtNum(ans)`'s text: with 15 digits from 1e5 it continues from at most 15.
- SHEET_CSV writes `fmtNum(v)` into the exported CSV: a re-import gets 15 significant digits between 1e5 and 1e14
  (1.24.63: 10 places, so 16-17 digits there). Whole numbers from 1e15 are exported to 12 digits, as before (owed).
- Sheets' grid, Ledger, Invoice, Chat's tool lines (`-> value`), COMPOSE_MERGE show the text only. The AI's ANSWER
  check uses `fmtResult` (5 significant digits first): unaffected.

## Verdict

In as it is for the 1e5-1e15 and whole-number work; mend the half-at-the-11th-place rounding (a regression a ledger of
a few hundred lines can show) before it is published, or accept it in words.
