# Second review of FORMULA's chain rule and rounding (1.24.64 wip, commit 1a80bc3), 2026-12-20

Reviewer: an agent that did not write the change and had not seen the first review (read after its own inputs were made).
Excel is from memory everywhere here and is never counted; every expected value is exact arithmetic on the decimals as typed.

## How the cases were made
- `gen_cases.py` (seed 20261220) writes 55,904 cases: money (totals minus 1-11 parts, running sums), measurements of 1-6
  places (some closed to 0, some to one unit of the last place), magnitudes 1e-9..1e15 cancelling in shuffled order,
  whole numbers, small terms beside large ones (`d+x-x`, `x+d-x`), 4-12 terms of 15 digits whose answer is one unit of
  the 15th digit, brackets, `*` and `/`, unary minus, percent, chains in ROUND/ABS/IF, comparisons, 1,600 groups of one
  sum written several ways, sheet chains by reference, SUM, a running balance down a column (`C2 = C1 - B2`), and 596
  ROUND/FLOOR/CEILING/MROUND inputs.
- `eval_cases.js` evaluates them on one source and gives each its IEEE value in order (`js`). `classify.py raw old new
  cases.json` sorts them and writes `cases.json` (7,730: every kind, at most 200 of each family per pair of verdicts).
- A true nonzero answer made 0 counts as a fault only when it can be proved from the doubles: the exact sum of the
  stored terms is larger than half a unit in the last place of every term that is not whole. Below that it is "limit".

## Counts (55,615 chain cases judged; 79 beyond 15 digits and 510 where IEEE also gives 0 are counted apart)
| | 1.24.63 | now |
|---|---|---|
| (i) true 0, nonzero given | 750 | 1,725 (1,617 new) |
| (ii) true nonzero, 0 given (provable) or farther than IEEE | 2,878 | 369 (1 new) |
| (iii) changed: 4,808 = 3,188 mends, 1,618 regressions, 2 closer but not IEEE | | |
| ROUND/FLOOR/CEILING/MROUND wrong, 596 inputs (within 15 digits; beyond) | 16; 19 | 0; 0 |

Groups: never 0 in one form and not in another; `1000`, `1E3`, `1000.0`, spaces never change a value. Speed: a sheet of
2,000 chain cells 26-46 ms and 2,000 Chat lines 7-15 ms on both versions (noise). `0.1+0.2=0.3` is 1 on both.

## Faults
1. **Regression: the dust of an earlier step, carried in by brackets or a cell, is no longer cleared.** `(56.6-56.2)-0.4`
   is -1.4432899320127035e-15 (1.24.63: 0; exact 0). A running balance down a column ending at 0 (A1 56.6, B1 56.2,
   B2 0.4, C1 `=A1-B1`, `=C1-B2`): the same. 808 of 3,000 balance columns and 808 of 3,000 bracketed chains (about half
   of those whose answer is 0). The inner result 0.3999999999999986 is a fresh term to the outer chain, whose dust is
   counted from its size (0.4), not from 56.6 that made it; 1.24.63's 1e-12 of the larger operand caught it.
2. **A small term beside a large one is wiped** (also 1.24.63): `5+1E-15-5` 0 (exact 1e-15, IEEE 8.9e-16),
   `2E-10+893840.0-893840.0` 0 (IEEE 2.3e-10), `5E-9+32724941-32724941` 0. The 15-digit pair test is applied to a
   running sum (893840.0000000002 is 893840 at 15 digits), though the two-sum had the answer exactly.
3. **Chains of 15-digit terms lose an answer of one unit of the 15th digit** (also 1.24.63; one input new):
   `9.79337110471545-9.59282075494522+9.36792273421086-9.56847308398108` 0 (exact 1e-14, IEEE 7.1e-15; the stored terms
   can be off by 3.6e-15 at most). The dust bound is one ulp per term, about twice the half ulp they can be off by.
4. **One (i) regression of kind 2:** `20000000000+250831E-10-20000000000-81637100-250831E-10+81637100` -2.5e-5 (1.24.63: 0).
- Owed (1.24.63 the same, IEEE gives it): `0.00002-300070E7+300070E7-0.00002` -2e-5, exact 0; the two-sum held 2e-5
  but is thrown away when the running sum is exactly 0.

## Tried in a scratch copy only (not in src/)
Half an ulp per term, the pair test only while the chain is still exact, the carried error kept through an exact 0, and
1e-12 of its size as dust for a term that is not a 15-digit number: (i) 148, (ii) 61, regressions 116 (of kind 1 where
the carried value is itself a 15-digit number, e.g. 260.88-256.41 = 4.46999999999997); calc_formula_1264, review_formula_1264,
calc_audit and sheet_functions all pass on it. Kind 1 cannot be closed from the value alone.
