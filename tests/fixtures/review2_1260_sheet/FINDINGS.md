# sheet2: second review of h1 (lines handed for formulas that name rows)

The run: `node gen.js` (makes inputs.json, 722 sheets, each with the outcome decided first), then `node replay.js <repo>`
(the candidate against base.inner.html = origin/lantern-1.24.59). The output of the last run is in run4.txt.

## Counts
- 722 sheets; 477 got a line; 3 safe misses (a line was expected and none was handed: messages as on 1.24.59).
- table()'s cells, values and summary are the same as on 1.24.59 for all 722. Where no line is handed the messages
  are exactly 1.24.59's (0 differences). Every handed line was exactly the line expected, and its own cell gave the
  number expected, except below.
- 15 sheets HARMFUL: a line handed that counts rows twice.
- 42 sheets where the line's own cell is right but, once it is written, another cell Lantern accepts with no message
  gives a wrong number (before, that sheet was refused with "gives an error").

## 1. A range [A]:[C] that takes in a total row (15 sheets, HARMFUL)
`Item | Cost / Labour | 79 / Parts | 40 / Total so far | =SUM(B2:B3) / Travel | 86 / Grand total | =SUM([Labour]:[Travel])`
gets "write B6 as =SUM(B2:B5)": 324, where the items come to 205. The same with a `Subtotal | =B2+B3` row in the
range (5 sheets: e.g. 786 for 623). The self-check passes because every cell in the range is a number. A range is
accepted only when no row between is a formula; or ranges are left as on 1.24.59.

## 2. The line is not read as a total by the summaries under it (42 sheets)
1.24.59's columnRange recognises a total above a summary only as `=SUM([Cost])` (or `=SUM(B2:B4)` as the start of a
new section). The handed `=SUM(B2,B3,B4)` is neither, so:
- `... / Total | =SUM([Labour],[Parts],[Travel]) / Average | =AVERAGE([Cost])`: line `=SUM(B2,B3,B4)`; Average then
  `=AVERAGE(B2:B5)` takes in the total (50 for 33.33); MAX gives the total, COUNT one too many. 24 sheets.
- with the range form `=SUM([Labour]:[Travel])`: line `=SUM(B2:B4)`, and `=AVERAGE([Cost])` under it becomes
  `=AVERAGE(B5:B5)`, the total itself (COUNT 1). 10 sheets.
- `Subtotal | =SUM([Labour],[Parts]) / Shipping | 11 / Grand total | =SUM([Cost])`: line `=SUM(B2,B3)`, Grand total
  then `=SUM(B2:B5)` counts Labour and Parts twice (793 for 402). 8 sheets. (With `[Labour]:[Parts]` it comes right.)
The root is 1.24.59's own reading of `[Cost]` under a cell-name total (pre-existing: a person's own `=SUM(B2,B3,B4)`
has it too), but the handed line now leads models into it, and the sheet is accepted with no message.
The self-check compares only messages: it does not see a cell that gave an error before give a wrong number after.

## Observed, not graded
- `Labour again | =SUM([Labour])` directly above `Total | =SUM([Cost])` (15 sheets): 1.24.59 skips it as a summary
  row; once the handed `=SUM(B2)` is written the Total takes it in (81 for 55). Arguably what the column holds.
- `[Day 1]` under a header "Day" is read as the column Day (prefix rule): no line, as 1.24.59 (the 3 safe misses
  include 2 of these; the third is a title row "Bill for the job" with a second formula in the sheet).
- A named row whose cell is `=B9` (empty, outside the table) gets a line; the "uses B9, which is empty" message stays.
- Lines past the sixth message are cut, so 6 lines of a 9-month total row come first and the rest on the next reply.

## Held
Duplicates by case, spaces or bold; plurals and near labels; names that are also headers (exact, prefix, symbol);
percent, dates, units, "$40", "1,500", text, blank; ranges over a blank, a text row or the formula's own row;
mixed column and row names; names in quotes; $, sheet!, @, # names; cell-like labels (B2, A3, b2 refused; Q4, CO2,
AA3, Z9, H2O, C3PO, B20 handed and right); chains (Subtotal, Tax, Total; VAT rate row; Deposit/Balance) all right;
a loop refused; title rows above the header; year labels; columns past H (to L); markdown and tab tables; sheets of
up to 72 rows.
