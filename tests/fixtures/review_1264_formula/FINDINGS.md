# Review of order f1 (FORMULA arithmetic, 1.24.64 wip), 2026-12-20

Reviewer: an agent that did not write the change. Inputs: `cases.json` (569), made by `gen_cases.py`
(Python Fraction/Decimal for every number; seed fixed). Replay: `node tests/review_formula_1264.js [inner.html]`
(`--json` prints each case's result, used to compare with 4cacfe6 = 1.24.63). The Microsoft IFERROR page could
not be opened (permission not answered): every Excel claim here is from memory; arithmetic is not.

## Counts
- 569 inputs: Chat and sheet; +/- chains, money, near-equal large numbers, FLOOR/CEIL/CEILING/MROUND (decimal
  and negative steps), ROUND 0-4 places and negative places, IF/IFERROR scalars and over ranges with #DIV/0!,
  #N/A, #NUM!, #VALUE!, #NAME?, #REF!, text and blanks; 6000 + 8000 random money checks besides (not in the fixture).
- Changed and right (mends): 53. Changed and wrong: 33 (32 counted + 1 edge). Same and wrong: 6 (pre-existing).
- Nothing threw unexpectedly or hung; the whole sheet of 300 cases works out in ~20 ms on both.

## Faults the change brings (kind "fault", since 1.24.64)
1. **Dust is no longer cleared when the earlier step carried it.** `8.95-8.21-0.74` gives -1.5543122344752192e-15
   (shown "-1.55431223448e-15"); 1.24.63 gave 0; exact 0. Also `1000-999.99-0.01` -> -9.1e-15. The 15-digit test looks
   at the last subtraction only (0.7399999999999984 vs 0.74 differ at 15 digits) though the error is of the size
   of 8.95. Random money checks of the form total-a-b or a-b-(a-b): about 3% (each size from 1 to 7 digits) now show
   noise; 1.24.63 showed 0 in all. a+b-(a+b) and SUM(a,b)-(a+b) are not affected. Excel may show the same noise
   (from memory), but the order's promise was that dust still shows 0. A bound from the chain's largest operand,
   not the last two values, would keep both (1e12+1-1e12 is 1 and 8.95-8.21-0.74 is 0).
2. **ROUND hands back x unrounded from |x|*10^d >= 1e15.** `ROUND(1E11/3,5)` -> 33333333333.333332 (6 places);
   `ROUND(100000000000000/7,2)` -> 14285714285714.285; `ROUND(50000000000000/3,2)`, `ROUND(1000000000000/7,4)` the
   same, in Chat and sheet. 1.24.63 gave the 15-digit answer (33333333333.3333). Every double is whole only from
   2^53; the guard RFB's roundTo uses (2^53) or `!isFinite(|x|*f)` would mend C without this.

## Pre-existing, same on 1.24.63 (kind "fault")
- ISERROR/ISERR/ISNA of a range give one value for all of it: `=SUM(IF(ISERROR(A1:A5),0,A1:A5))` 0 (want 18),
  `=SUMPRODUCT(--ISERROR(A1:A5))` 1 (want 2).
- `=SUM(IF(B:B=1,E:E))` gives #ERR; B1:B2000 gives 900.

## Edge, beyond 15 digits (kind "edge", not counted)
- `FLOOR(1E20,3)` 99999999999999900000 (1.24.63: 1E20). `FLOOR(9007199254740991,1)` ...990 on both.

## Listed apart (from memory only)
- A range IFERROR/IF alone in a cell now shows the first cell's value (`=IFERROR(A1:A3,0)` in row 9: 3; was 0).
  Excel 365 would spill, older Excel give #VALUE!: not judged.
- Chat `ISERROR(SQRT(-1))` is 0 (sheet 1): pre-existing, outside this order.
