# Sheet reviewer (order h1: the line for a total that names rows)

545 sheets (520 made by gen.js from a fixed seed, 25 by hand), 2-12 rows, 2-8 columns. Expected outcome decided by
gen.js's own reckoning (not the candidate's code); 1.24.59's problems recorded per sheet (inputs.json "base").
replay.js puts every handed line back (with any other line handed in the same sheet), runs table() again, and checks
the cell is accepted and has my value.

Result: 164 right lines (all accepted, all my value), 8 "either" cases handed right lines, 278 messages unchanged as
expected, 38 safe misses ($40, 1,234, 15% values: no line, as on 1.24.59). 0 messages changed where no line should be
other than the 57 below. 57 WRONG, all "a line handed that Lantern then refuses (or that the contract says must not be
handed)":

1. Range that spans the formula's own row (13): `All | =SUM([Bean rows]:[SUM])` in row 8 between rows 3 and 10 ->
   "write B8 as =SUM(B3:B10)" -> put back: "B8 (=SUM(B3:B10)) gives a loop: it depends on itself". The check tests only
   the two end names (at !== i), not the rows between.
2. A named row whose formula reads the total's cell (21, plus h24): `Total | =[Seeds]+[Hoe]+[Tax]`, `Tax | =B4*0.1` ->
   "write B4 as =B2+B3+B5" -> "gives a loop". The model's formula was circular already; the line is faithful but
   Lantern refuses it.
3. A value the candidate's `isFinite(Number(v))` takes as a number but cellValue keeps as text (22): `parts | 0x16` ->
   "write B12 as =SUM(B6,B5,B4)" -> "uses B6, which is text (0x16)". One (s82, an end of a range) was accepted but
   silently leaves that row out (SUM of text). Also a row formula that gives text (`=\"n/a\"`, h21) or an error
   (`=1/0`, h22): the line is handed, then "gives an error".

Not tried: the bench's own sheets (the candidate's test guards those); tab-separated and markdown-bordered tables
(only " | " rows); labels holding | [ ] or double quotes.
