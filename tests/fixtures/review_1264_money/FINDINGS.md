# Review of order m1 (Invoice money, 1.25.0), 2026-12-20

Reviewer: an agent that did not write the change and had not seen it written.
Replay: `node tests/review_money_1264.js` (plain node, about 10 s). Old build compared: `4cacfe6` (1.24.63).

## Inputs

- `invoices.json`: 462 invoices, 2239 lines, made by `gen_money.py` beside it (Python; its rule is also in each case's
  `how_derived`): 250 ordinary (1-12 lines; whole, decimal and large quantities; prices of 0-4
  decimals, a sixth of them ending in 5 at the third decimal, zero, negative), 50 half-cent edges, 30 large
  (up to 1e12), 30 built at the 15-significant-digit step (exact cents ending .49995 to .50004, amounts 1e8-1e10),
  40 messy entries ("3 ", "1,5", "", "abc", "12abc", "-0", "1e3", ".005", "Infinity", a no-break space), 15 with
  numbers stored as numbers (as + New invoice stores them), 15 negative-zero, 20 credits with no description,
  12 with HTML and quotes in every field.
- Expected: each string read as JS parseFloat reads it, then Python `decimal`: `Decimal(q) * Decimal(p)`, rounded to
  the cent ROUND_HALF_UP on the absolute value (half away from zero), the total the sum of the lines.
- `old_saved.json`: two invoices made by 1.24.63 through its own + New invoice and inputs.

## Results (new build)

- 462 invoices: 33 wrong today (all marked `fault`), 382 wrong on 1.24.63.
- 362 invoices show something different from 1.24.63: 349 now right, 13 now wrong.
- Right in every place: every ordinary, half-cent, large, messy, numeric, negative-zero and HTML case. No "-0"
  shown anywhere; no float noise; the list, the editor and the printout agree on every line and TOTAL; the
  printed unit price is the price as entered (0.335 prints 0.335). Nothing typed reached the printout's HTML as
  an element or attribute. The old invoices open with the same stored shape and keep it after an edit.

## Faults

1. **New, 13 invoices (`digits15-*`, kind fault).** Where the exact cents need 16 or more significant digits, the
   15-digit step rounds them across .5. `1.999 x 400458516.0005` is exactly 800516573.4849995: the line is
   800516573.48, Lantern shows .49 (1.24.63 showed .48). Twelve of the 13 were right on 1.24.63. It needs an
   amount of about 1e8 or more with 7 decimals between quantity and price (1e10 with 3+2). Mend: work the line on
   the typed digits (integer mantissas and a power of ten, long multiplication in ES5), not on the binary product.
2. **Also in 1.24.63, 20 invoices (`nodesc_credit-*`, kind fault).** The printout leaves out a line with no
   description and a price not above 0 (`if (!it.d && !(parseFloat(it.p) > 0)) continue;`), but its TOTAL counts
   it. "Work" 2 x 159.59 with a credit "" 1 x -1.62 prints one line of 319.18 under a TOTAL of 317.56. Against the goal
   "the TOTAL is the sum of the line amounts as shown, on the printout".

## Noted, not counted

- "1,5" is read as 1 (parseFloat), as in 1.24.63; the printout then shows "1,5" as the quantity beside a line
  worked with 1. A number input in a browser will not usually store "1,5", but an imported invoice can.
- A unit price with more than 10 decimals prints at 10 (fmtNum); not realistic for a price.
- `inv.num` goes into the printout's HTML unescaped; it is always a number from `invoice.nextnum` today.
