# Second review of the Invoice tile's money, 1.25.0 (2026-12-20)

Reviewer who did not write the change and did not see the first review at work. Old = 4cacfe6 (1.24.63).

## How

- `gen_money.py` (seed 1264): 600 invoices of 1-15 lines from typed strings (plain decimals of 0-8 places; half-cent
  prices of every sign; values to 1e15; 30-digit values; "0.333", "1.", ".5", "+2", " 3 ", "1e2", "2,5", "12abc", "",
  "-", "--1", "0x10", Arabic and full-width digits, "1e400", "Infinity", no-break and ideographic spaces; some saved
  as numbers, as 1.24.63 saved 1 and 0), and 20 by hand (1 x 1.005, 1.999 x 400458516.0005, credits with no words,
  -0.4 x 0.01, typed markup in price and quantity). Expected from Python decimal on the strings; parseFloat emulated
  where not plain; from 1e15 fmtNum's 12-digit form of the exact amount (the goal).
- `label.py`: kind from the replay on both sources. `tests/review2_money_1264.js` replays all, plus an invoice saved
  by 1.24.63, lines saved as numbers, editing three lines then removing the middle one, markup in the business name,
  details and customer details, and 500 lines (open, edit, print: 252-282 ms).

## Counts

620 invoices, 4,806 lines, 28,106 checks. Right: 461 invoices, and every line and TOTAL below 1e13 in all three places
(list, editor, printout), every half cent, every sign, every non-plain entry; no "-0", "NaN" or noise; nothing typed
became markup; old saves and edits correct. Wrong now: 159 invoices (148 fault, 11 owed). Worse than 1.24.63:
83 checks in 46 invoices, all with an amount or price from 1e13.

## Faults

1. Amounts from 1e13: shown to 15 significant digits by fmtNum, the cents lost. `1 x 12345678901234.56` shows
   `12345678901234.6` (1.24.63: `12345678901234.56`); `1 x 99999999999999.99` shows `100000000000000`. From 2^53
   cents (about 9.007e13) the line's cents are not held exactly as a double either (0.333 x 473929014215490.31 =
   157818361733758.27 shows .28). Sure: Python decimal. Mend: write money from the cent digits (no fmtNum).
2. Printed unit price not as entered: more than 10 places (`0.123456789012` printed `0.123456789`; 1.24.63 `0.12`),
   and from 1e13 cut to 15 digits (`83160644356929.81` printed `83160644356929.8`). Owed: `1e400`/`Infinity` printed
   `Infinity` with a line of 0 (the same on 1.24.63).

Seen, outside tonight: a stored "12abc" or "2,5" shows blank in the editor's number box while its line uses 12 or 2
(1.24.63 the same).

## Verdict

In as it is for every invoice a person will write; mend 1 and 2 (write money and price from their digits) when
convenient.
