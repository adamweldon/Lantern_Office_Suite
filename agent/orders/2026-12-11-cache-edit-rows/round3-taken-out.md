# Round 3: what the second reviews found, and what is taken out

Five second reviewers (Opus; none saw the writing or the first reviewers' cases) tried round 2. Their cases are in
`tests/fixtures/review2_*_1255.json`. Every one of the five rules was still wrong somewhere:

- the film's last N seconds (e2): shown wrongly for 31 of 159 questions (the same request changes the film's
  length in words no list holds: "lose the ending", "twice as fast", "add harbour.mp4 to the end");
- the sort's way against the question's (e3): 95 right sorts sent back (the phrase in a name, a heading, a note to
  type, about how the sheet is now, a two-level sort, "anything but ascending"), 12 handed lines wrong (the
  model's other column kept), 3 untrue sentences;
- the new row's own cell name in front (e4): 27 values taken off that the person wanted typed ("add seat a seven
  for Gil": `add row A7 | Gil`), 5 untrue sentences after a line that moves rows;
- where a number came from (m2): 106 made-up numbers let through (74 by the planet look, 14 by the line look,
  6 by a card, 5 by a default, 7 by the old checks reading 2e30's pieces);
- scientific notation (m1): ordinary text unchanged in 6,000 generated texts and right in 5,040 real numbers, but
  wrong values for a power tower and a times sign before a line break, and labels read as numbers before a unit.

Twice back from Opus means the plan was wrong (LANTERN_LEAD.md, "Scale"). So, by the lead's own line in round 2
("an order that is still wrong after this round loses its rule and keeps only what it shows"), round 3 TAKES OUT;
it does not narrow a third time, with two exceptions (t1's reader and one look of t5) that are cut down to the
forms no reviewer faulted. What is taken out is kept, with both reviewers' cases, for whoever tries again.

## t2 (AI_DOOR_VIDEO_ABOUT): taken out whole
The module goes back to its do-nothing stub: the header, `"use strict"`, `if (!window.Lantern) return;` and a
comment saying what was tried in 1.24.55 and why it is not here (31 of a second reviewer's 159). The Video door has
no `about` again. Test `tests/door_rows_video_end.js`: becomes a guard: for every question of both reviewers'
fixtures and of the test itself, nothing is said; the 19 passing video rows read as `guardNow` says. It still
ends `ALL DOOR ROWS VIDEO END CHECKS PASS`.

## t3 (AI_DOOR_SHEET_SORT): only what is shown
The module is 1.24.54's (`git show lantern-1.24.54:src/lantern.inner.html`, the module between its markers),
byte for byte, but for the command's two strings: `line: "sort <cells> by <column letter> <smallest first or
largest first>"` and the `means` of the first wave ("to put the rows of a range in order by one of its columns,
smallest first (A to Z for words) or largest first"). No `sortQWay`, no trying of a handed line, no record of the
model's word. Test `tests/door_rows_sort_way.js`: keeps the rows on what is shown and the guard; every row on a
way against the question's becomes "read exactly as 1.24.54" (the 9B's two replies of the bench row are done as
written, largest first: the row still fails, and the test says so). Also yours, because your removal causes them:
in `tests/bench_1285.js`, `tests/fixtures/review6_doors_1284_keep.js`, `tests/fixtures/review7_doors_1284_keep.js`
and `tests/review8_doors_1285.js`, undo every expectation that was moved for the way rule (the `R155_WAY` reason
and its NOW entries 651, 653, 657, 660; `WAY155` and the cases B105, B106, B108, B109, B112, B134, B137, B138,
B141, B721 to B725, G537, G540, G542, G543; the 0.8B's `sort <A2:A5> by <C1>` line in bench_1285): they are as
1.24.54 again but for the shown line's new ending. The entries for the shown lines stay.

## t4 (AI_DOOR_SHEET_ADD): only what is shown
The module is 1.24.54's, byte for byte, but for the two strings `line: "add row <what each cell holds, split by |
>"` and `line: "insert row <row number> <what each cell holds, split by | >"`. No FRONT, no SAID, no hidden
question on the args. Test `tests/door_rows_add_row.js`: keeps the rows on what is shown and the guard; every row
on a name in front becomes "typed as written, as 1.24.54" (the 9B's `add row A7 | Femi | 81 | 64` types A7: the
row still fails, and the test says so).

## t1 (AI_SCI_NUMBERS and AI_NUMBER_FROM, one worker, with `tests/given_numbers.js`)

AI_SCI_NUMBERS, cut down:
1. Form 3 (a bare power of ten, `10^6`, `10²`) is taken out whole: only a mantissa times ten to a power, and the
   e-form, are read. ("see Table 10² for details", "page 10^3", "10^10^10" read as 1.24.54.)
2. The times-ten form is on one line: no line break between the mantissa, the times sign, the 10 and the
   exponent; and it is not read when a `^` follows the exponent (a power tower).
3. A span whose value is 0 or not finite is dropped (1e-400).
4. The e-form with a decimal point in its mantissa is not read when the word before it (spaces skipped) is one of
   release, version, firmware, build, section, chapter, page, table, figure, note, v, ver, rev, in any case
   ("release 2.5e1 beta"); and no e-form is read when the character before the mantissa is `-` after a letter or
   digit ("A-2e3 kg").
5. Everything else as round 2. The second reviewer's labels before a unit ("Seat 4E12 m row", "Fuse 2E10 A
   slow-blow": 33 cases) stay read as numbers: a whole-number e-form with a unit of measure after it is read,
   and the lead says so in the report as a known limit (1.24.54 read "4 E" and "12 m" there, which was no better).

AI_NUMBER_FROM, cut down to one look:
1. The **default**, **line** and **planet** looks are taken out whole (with the element look, already out).
2. The **card** look stays, narrower: x is explained only when (i) it is a fact a matched card states, as round 2
   reads facts; AND (ii) in the reply, x stands alone as an argument of a call of a function that the SAME card's
   own line names (the function names in that card's recipe text: its `compose`/line as `Lantern.assist.match`
   gives it; read the card's fields in the page to find which holds its `=` line), or alone as the argument of a
   CONVERT( that is itself an argument of such a function. `=CONVERT(SMAXIS(86164),"m","km")-6371` for a
   geostationary question: explained. `=RUNTIME(86164,60)`: not.
3. The module should be well under 1,500 tokens. Depends: only what it reads.

`tests/given_numbers.js` (yours): bring every row to what round 3 gives (each change with a comment "round 3:
<reason>"); rows for the default, line and planet looks become "questioned as 1.24.54"; keep every "still sent
back" row. It still ends `ALL GIVEN NUMBERS CHECKS PASS`. In `tests/review_1255.js` (yours too): add the five
second reviewers' fixtures (`review2_*_1255.json`) held the same way as the first five (every case marked WRONG-*
comes out as its fixture says 1.24.54 did; a right case is kept or counted a miss), and for the two fixtures of
this order hold WRONG cases so: number-from: every WRONG-let-through pair is questioned by the same checks as
1.24.54 (naming fewer numbers is allowed only where the number no longer named is a card's fact used in that
card's function); sci numbers: every WRONG case reads as 1.24.54 EXCEPT the labels-before-a-unit group of rule 5
above, which the test lists by name with that reason. The five pairs the test now fails (5, 6, 7, 8, 80 of the
first number fixture) should pass by themselves once the planet look is out; if one does not, report it word for
word and do not bend the test.
