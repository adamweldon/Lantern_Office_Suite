# Review of Lantern.fmtNum, 1.24.64 (2026-12-20)

Reviewer who did not write the change. Old = `git show 4cacfe6:src/lantern.inner.html` (1.24.63), new = the
working tree on 05bc017 (`Number(v.toFixed(10))` in place of `Math.round(v * 1e10) / 1e10`).

## What was run
- 144,000 numbers (gen.js, seed 20261220): whole numbers 1 to 1e21, amounts with 1-4 decimals, float sums of
  2-10 cent amounts, (0.1+0.2)*10^k style sums, 1e-12..1e-7, near 1e-6 and 1e15, values near a half at the 10th
  place, dyadic halves m/2048 (exact ties at the 11th place), 11-17 significant digits, ratios a/b; half of each
  negated. Specials: NaN, +-Infinity, -0, "abc", "-0", "", null, undefined, booleans, objects.
- Reference (ref.py, Python decimal, apart from Lantern): the exact decimal of the double rounded half away from
  zero to 10 places, then the shortest text of the nearest double in JavaScript's form (the 12-digit path above
  1e15 / below 1e-6 likewise, half away from zero).
- 200,000 (scratch) and 20,000 (replay, seed 7) sums of two cent amounts below 1e6, expected worked in whole cents.

## Results
- 5,606 of 144,000 texts differ old/new. Against the 10-place reference: every one of the 5,606 new texts is the
  reference; old was wrong on all 5,606 (991722405 shown 991722404.9999999; -0.00048828125 shown -0.0004882812,
  Math.round's half toward +infinity). New wrong vs the 10-place reference anywhere: 0. Specials and -0: same text
  as before ("0" for -0; strings given back). Exponent forms: unchanged (only on the unchanged 12-digit path).
- FAULT (a regression for a person): the 10-place rule is not enough to trim float dust above about 524,288, where
  one step of a double is more than half of 1e-10. Of 200,000 sums of two cent amounts below 1e6 each: 7,196 that
  1.24.63 showed as the cents now show dust, 2,067 the other way, 30,034 show dust on both. Examples (exactly
  reproducible): 74518.09 + 912940.7 shows 987458.7899999999 (old 987458.79); 818517.98 + 5699.94 shows
  824217.9199999999; 477704.94 + 525645.74 shows 1003350.6799999999. A Ledger balance near a million shows these.
  Sure because: the amounts are cents; the sum in whole cents is 98745879.
- A mend that was tried here (not applied): `String(Number(Number(v.toPrecision(15)).toFixed(10)))` (15 significant
  digits, as Excel shows, then 10 places) showed all 200,000 sums as the cents and every acceptance value of
  tests/calc_display_1264.js the same; it does cut a number of 16-17 exact significant digits to 15
  (481907065.04974514 shows 481907065.049745). Which of the two is wanted is a direction choice.
- Speed: 1e6 calls 215-240 ms old, 360-450 ms new (about 1.7 times; 0.4 microseconds a call).

## The replay
tests/review_display_1264.js: the 3,046 differing inputs whose reference has at most 15 significant digits (the
others, and the float sums, are kept in differing_inputs.json with sure=false: both rules above would differ on
them), the specials, 20,018 cent sums (fault: 3,680 fail today), 5,000 sums below 1e5 (guard).
