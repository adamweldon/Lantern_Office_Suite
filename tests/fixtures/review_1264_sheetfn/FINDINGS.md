# Review of SHEET_FN_CORE COMBIN / ROUNDUP / ROUNDDOWN / TRUNC, 1.24.64 (2026-12-20)

Reviewer who did not write the change. Old = 1.24.63 (4cacfe6), new = working tree on 05bc017.

## Inputs
cases.json (make_cases.py, seed 1264; make_cases.py writes the inputs, the file also carries each one's result on
old and new): 1,100 inputs through Chat's Lantern.formula.evaluate. COMBIN 128 (math.comb), PERMUT 43
(math.perm), FACT 12, COMBINA 6, ROUNDUP/ROUNDDOWN/TRUNC 828 (numbers typed with at most 15 digits, digits -4..20,
Python decimal ROUND_UP / ROUND_DOWN; fractional digits truncated as Excel), INT 8, EVEN/ODD 22, MROUND 12,
QUOTIENT 10, errors (k > n, negatives, beyond 1.797E308) as #NUM!; 5 doubts recorded, not judged. Plus 8 in a
sheet (sheetDocs.compute).

## Results
- New right: 1,088 of 1,089 judged. Changed old/new: 52, all to the right value (COMBIN(2000,1998) 1999000,
  COMBIN(1000000,999998) 499999500000, COMBIN(58,33) now the exact 17451799771031262, 1E300 / -1E307 / 1.5E306 to
  2-20 places itself). Changed and wrong: 0. PERMUT, MROUND, QUOTIENT, INT, EVEN, ODD unchanged and right.
- COMBIN above 2^53: within 1e-12 of math.comb (worst seen about 4e-16 relative).
- FAULT, not of this change (same on 1.24.63): FACT(5.9) gives "FACT needs a whole number"; Excel truncates a
  fraction (FACT(5.9) = 120, Microsoft's FACT page, from memory, not opened in this session).
- Gap, not judged: COMBINA (Excel 2013) is an unknown function.
- The 2^53 shortcut (|x| * 10^d >= 2^53, d >= 0, returns x): for any number typed with at most 15 significant
  digits the answer is right (such a number has no digit at that place). Wrong only for a number of more digits
  than Excel takes: ROUNDDOWN(900719925474099.875,1) gives 900719925474099.875 (shows .9; the true answer is .8);
  1.24.63 gave 900719925474100, further off. And computed values change: ROUNDUP(0.1+0.2,17) was 0.3, is now
  0.30000000000000004; ROUNDDOWN(0.1+0.7,17) was 0.8, now 0.7999999999999999 (Excel's own value not read; doubt).
- ROUNDUP(3.2,-400) is an Overflow error on both (Excel's answer not read).
