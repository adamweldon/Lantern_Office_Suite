# The calculation fixes of 1.25.0, as reviewed orders on 1.24.63 (sub-lead's plan, 2026-12-20)

Adam (agent/FOCUS.md, 2026-12-19/20): "bring 1.25.0's fixes in as reviewed orders on 1.24.62, the calculation fixes
first". The base is 1.24.63 (`wip-2026-12-20-calc`). 1.25.0 (agent/drafts/lantern-1.25.0/) is data, not trusted: each
of its modules was diffed against the same module of `lantern-1.24.61` (unchanged in 1.24.63 for every module below), each
change that alters a computed result was tried on 1.24.63 in jsdom (tests/cards_boot.js's boot), and its right value was
worked out apart from Lantern.

**Excel pages.** Two Microsoft pages were tried (learn.microsoft.com, "Floating-point arithmetic may give inaccurate
results in Excel"; support.microsoft.com, "MOD function"): neither could be opened (the permission request was not
answered). So **no claim about Excel below was read on a page**: each is marked "from memory, not read". By the rule of
the job, a change that rests on Excel's own behaviour and is not a plain arithmetic error is held as 1.24.63 and asked
of Adam. Everything ruled IN is plain arithmetic (a whole number, a sum of cents, a count, a ceiling), where Excel can only
agree, or the definition of the function (IFERROR gives its second value for an error).

**Count: 46 changes that alter a computed result or what a calculator shows, in 17 modules (a module ruled out whole
counts once): 20 IN (in 7 orders), 19 OUT, 7 ASK.** (Text, style, accessibility and other features in the same modules were not counted: later nights.)

## The orders (one wave, 7 orders, no module in two)

| id | owns | model | one line | test (fails on 1.24.63) | probe sub-value |
|---|---|---|---|---|---|
| c1 | CORE | sonnet | fmtNum shows an exact decimal as that decimal | tests/calc_display_1264.js: 13 faults (21 pass) | calc_fixes.display |
| f1 | FORMULA | opus | differences, FLOOR/CEIL, ROUND, IFERROR, IF over ranges | tests/calc_formula_1264.js: 35 faults (49 pass) | calc_fixes.formula |
| s1 | SHEET_FN_CORE | opus | COMBIN that can be held; ROUNDUP/DOWN/TRUNC of large numbers | tests/calc_sheetfn_1264.js: 11 faults (32 pass) | calc_fixes.sheetfn |
| p1 | PHYSICS_REL | sonnet | relativistic KE without cancellation | tests/calc_physics_1264.js: 13 faults (4 pass) | calc_fixes.relke |
| k1 | SKY, EARTH | sonnet | sunrise clock; map scale; antipodes; latitude range | tests/calc_sky_earth_1264.js: 12 faults (18 pass) | calc_fixes.sky, calc_fixes.map |
| m1 | INVOICE | sonnet | lines rounded once to the cent, total their sum | tests/calc_money_1264.js: 15 faults (10 pass) | calc_fixes.invoice |
| t1 | COMMUNITY, MIND, ENGINEERING | opus | quorum in whole numbers; no 0% from nothing; resistor entries | tests/calc_tools_1264.js: 16 faults (18 pass) | calc_fixes.quorum, calc_fixes.ohms |

Every failure on the untouched 1.24.63 is a fault case; every guard passes there. On a stand-in made of 1.25.0's own
modules dropped into 1.24.63 (scratch only), every fault and guard case passes; what fails there is only the **hold**
rows: formula 4 (compensated SUM and AVERAGE, MOD), sheetfn 6 (QUOTIENT, VAR, the sheet's SUM, SUMIF, SUMPRODUCT),
tools 2 (the half quorum). That is the point of the hold rows: a worker who copies 1.25.0 whole fails them.

Why FORMULA is one heavy order and not a new module: every fault in it but ROUND is inside the evaluator's closure (the
parser's add and subtract, `toMultiple`, IF and IFERROR's lazy arguments, `picked`, `zip`, the lifted lists,
`ctx.errOk`). A new module registering FLOOR, CEIL, ROUND and IFERROR again through `Lantern.formula.register` would mend
two of the five and leave two definitions of the same names. The foreman's plan step counts ~12,016 tokens against a
budget of 12,000: accepted, with a note; f1's notes cap its growth at 2,000 characters.

### Probe: `calc_fixes` (foreman.probe.js, after slides_tools)

Recorded in jsdom with the section's own code; the "after" column is the 1.25.0 stand-in, which is what each order's
test asks for.

| sub-value | order | 1.24.63 | after |
|---|---|---|---|
| display | c1 | `1000000000.9999999 426922.3400000001` | `1000000001 426922.34` |
| formula | f1 | `0 1000000001 error error 0` | `1 1000000000 1e+307 7 8` |
| sheetfn | s1 | `error error` | `2000 1e+300` |
| relke | p1 | `383162` | `375000` |
| sky | k1 | `04:60 19:00` | `05:00 19:00` |
| map | k1 | `8 m` | `7.5 m` |
| invoice | m1 | `1.01` | `1.02` |
| quorum | t1 | `2 of 3` | `1 of 3` |
| ohms | t1 | `224.7` | `none` |

**The key was written after `foreman init` had finished**: it is not in `.foreman/baseline.json`. Run
`node tools/foreman.mjs init Lantern_Office_Suite.html --force` again before `start` (the lesson of 1.24.61 and 1.24.62).
`foreman plan` accepted plan.json (7 workers, one wave; notes: c1 and f1 edit hubs, f1 at the token budget).

### Lines in tests/run_all.js

Seven lines, added above the "Not in npm test" comment (one per test, 300 s each; each runs in 1 to 2 s). They fail on
1.24.63 until their orders land. If an order is taken out after review, move its line into the "Not in npm test"
comment with the reason, as was done for the dozen card.

## Every change found, and its ruling

Derivations: Python (`fractions`, `decimal` at 60 digits, `math.comb`, `math.factorial`, float `repr`), whole-number
arithmetic, or the module's own model where only its display is judged. "Now" is 1.24.63 as run.

### FORMULA (order f1)

| # | change in 1.25.0 | now | right | ruling |
|---|---|---|---|---|
| F1 | cancellation clear only for noise at the 15th digit | `1000000000001-1000000000000` = 0; `1000000000000+(-999999999999.5)` = 0; `1.000000000001-1` = 0; `1-0.9999999999999` = 0 | 1; 0.5; 1.000088900582341e-12; 1.000310945187266e-13 (exact integers / IEEE in Python) | **IN**: plain arithmetic; operands of 13 digits. 0.1*3-0.3 etc. stay 0 (guards). Excel's own "close to zero" rule from memory, not read |
| F2 | toMultiple: 1e-9 band replaced by last-bit snap (`ratio`) | `FLOOR(1000000000.75,1)` = 1000000001; `FLOOR(600000000.6,1)` = 600000001; `CEIL(123456789.1)` = 123456789; `CEIL(2.0000000001)` = 2; `FLOOR(-1E-12,1)` = 0; `CEIL(1E-12)` = 0 | 1000000000; 600000000; 123456790; 3; -1; 1 | **IN** as "quotient at 15 significant digits", the way SHEET_FN_CORE's `multiple()` (CEILING) and ROUND already work. 1.25.0's `ratio` differs from that beyond 15 digits (FLOOR(100000000000000.984375) and the like): those inputs cannot be typed into Excel (15 digits) and are not tested |
| F3 | ROUND rewritten (`roundPlaces`, decimal shift in the spelling) | `ROUND(1E307,2)`, `ROUND(1E300,10)` overflow | 1E307, 1E300 (a whole number has no digits at the place) | **IN** for the overflow only, as "where \|x\|*10^d >= 1e15, return x". The rest of the rewrite: **OUT** (ROUND(1.005,2), ROUND(2.675,2), ROUND(-2.5) are already right) |
| F4 | IFERROR's first value: a non-finite number is #NUM! (all ctx) | Chat: `IFERROR(SQRT(-1),7)`, `IFERROR(LN(0),6)`, `IFERROR(10^400,8)` throw; sheet `=IFERROR(10^400,8)` #NUM! | 7, 6, 8 | **IN**: IFERROR's definition. Outside IFERROR Chat stays as it is (its "Overflow" message is not changed tonight) |
| F5 | IF and IFERROR over any list cell by cell; `errOk` for IF/IFERROR in a sheet | `=SUM(IFERROR(A1:A3,0))` 0; `=SUM(IF(ISNUMBER(A1:A3),A1:A3,0))` #DIV/0!; `=SUM(IF({1,1},7,1/0))` #DIV/0! | 8; 8; 14 | **IN**: the error is in a cell that is not chosen; 3+0+5. Excel's idiom from memory, not read, but no reading of IF or IFERROR gives 0 or an error here |
| F6 | `% ` operator restructured | same results | - | OUT (no change in result) |
| F7 | SUM and AVERAGE by Neumaier compensated summation | `SUM(1E16,1,-1E16)` = 0 | 0 is plain IEEE addition in order (1E16+1 rounds to 1E16, ties to even). 1.25.0 gives 1 | **OUT**: makes Lantern differ from Excel as far as known (Excel's SUM adds in order; from memory, not read). Held by a "hold" row. Also `AVERAGE(1E308,1E308)`: Excel cannot hold 1E308 (its largest is 9.99999999999999E307, from memory): OUT |
| F8 | MOD rewritten with `ratio` and `%` | `MOD(0.3,0.1)` 0.09999999999999998; `MOD(1E20,3)` 0 | true remainders 0 and 1; Excel's own results not confirmed (it is said to give a tiny or 0.1-like value for the first and #NUM! for the second: from memory, not read) | **ASK** (Q1). Held |
| F9 | non-finite result of any function is #NUM! in Chat too (not only ctx.excel) | Chat throws an error without a code ("Overflow") | - | **ASK/OUT** beyond IFERROR (F4): changes what Chat says for every overflow; nothing is wrong today but the words |
| F10 | `Exports:` line and three new exports (sumValues, ratio, roundPlaces) | - | - | **OUT**: exports hold still |

### SHEET_FN_CORE (order s1)

| # | change | now | right | ruling |
|---|---|---|---|---|
| S1 | COMBIN: k = min(k, n-k), divide before an overflow | `COMBIN(2000,1999)`, `COMBIN(2000,2000)`, `COMBIN(1029,514)` overflow | 2000, 1, 1.429820686498904e308 (`math.comb`) | **IN** |
| S2 | ROUNDUP/ROUNDDOWN/TRUNC through FORMULA's roundPlaces | `ROUNDUP(1E300,10)` etc. overflow | 1E300 | **IN**, self-contained (s1 may not read 1.25.0's FORMULA exports) |
| S3 | sum() and avg() compensated (SUMIF, SUBTOTAL, AVERAGEIF ...) | `=SUM` of 1E16, 1, -1E16 is 0 | as F7 | **OUT** (held) |
| S4 | SUMPRODUCT compensated | 0 | as F7 | **OUT** (held) |
| S5 | QUOTIENT through `ratio` | `QUOTIENT(0.3,0.1)` 2 | TRUNC(2.9999999999999996) = 2 in IEEE; 3 in decimal; Excel's not confirmed | **ASK** (Q1). Held |
| S6 | VAR/STDEV with a residual correction | `VAR(1E16, 1E16+2)` 4 | 2; but neither can be typed into Excel (15 digits) | **OUT** (held): not what a person meets; no conflict found but no gain either |
| S7 | multiple() result kept unrounded above 1e14 | - | beyond 15 digits | **OUT** |

### CORE (order c1; 1.25.0 changed it in its order `home`)

| # | change | now | right | ruling |
|---|---|---|---|---|
| C1 | fmtNum: `Number(v.toFixed(10))` for `Math.round(v*1e10)/1e10` | 1000000001 shows 1000000000.9999999; 426922.34 shows 426922.3400000001; a Ledger balance the same | '1000000001', '426922.34' (Python repr) | **IN**: the fault a person meets most (any money over about 100,000 can show it: 29 of 200,000 random cent amounts below 1e8; 7,681 of 200,000 whole numbers from 1e5 to 1e9) |
| C2 | CSV writer quotes a lone \r; the reader drops a BOM | - | - | OUT tonight (not a calculation) |

### PHYSICS_REL (order p1)

| # | change | now | right | ruling |
|---|---|---|---|---|
| P1 | KE, m and v from b2/(s(1+s)) | 1 kg at 1 m/s 0 J; 1200 kg at 25 m/s 383,162 J; v from 0.5 J 0; m from 0.5 J at 1 m/s Infinity | 0.5; 375000.000000002; 1.0; 1.0 (decimal, 60 digits) | **IN**; RELKE (PHYSICS_CELLS) has done it right since 1.24.5 and is the cross-check |
| P2 | null for \|v\| >= c | KE Infinity, shown as a dash | - | OUT tonight (nothing wrong shown) |

### SKY and EARTH (order k1)

| # | change | now | right | ruling |
|---|---|---|---|---|
| K1 | sunrise/sunset rounded once to the minute | '04:60' (lat 31, 21 June), '19:60' (lat 49), '05:60' (lat -5, 20 March) | 05:00, 20:00, 06:00 | **IN** |
| K2 | map distance in cm, m (2 places) or km | 1:50, 1 cm: '1 m'; 1:250, 3 cm: '8 m'; '1 cm on this map = 0.001 km' | 50 cm; 7.5 m; 50 cm | **IN** (within 0.5% in the unit named) |
| K3 | haversine clamped to 0..1 | (-87.5,-180) to (87.5,0): a dash | pi*6371 = 20015.1 km | **IN** |
| K4 | latitude beyond 90 refused | lat 100 gives 11119.5 km | no distance (no such latitude) | **IN** |
| K5 | longitude beyond 180 refused; Number() for parseFloat | lon 190 gives the right distance (the haversine is periodic) | - | **OUT** (a refusal of a right answer) |

### INVOICE (order m1)

| # | change | now | right | ruling |
|---|---|---|---|---|
| I1 | each line rounded once to cents (15 digits), total = sum of lines | 1 x 1.005 shows 1; two lines of 0.005 total 0.01; credit -1.005 shows -1, total 4 | 1.01; 0.02; -1.01, 3.99 (decimal ROUND_HALF_UP) | **IN** |
| I2 | printed unit price as entered | 0.335 printed 0.34 | 0.335 | **IN** |
| I3 | "Check amount" for amounts of 1e13 and more; no print then | - | - | OUT tonight (a limit, not a fault met) |
| I4 | print style, scroll region, dialog roles, unmount, esc(inv.num) | - | - | OUT (not calculation) |

### COMMUNITY, MIND, ENGINEERING (order t1)

| # | change | now | right | ruling |
|---|---|---|---|---|
| Q1 | quorum by whole numbers (ceil(n/3), n - floor(n/3)) | a third of 3 is 2, two thirds of 300 is 201 | 1, 200 | **IN** |
| Q2 | two-thirds vote p - floor(p/3) | 3 present need 3 | 2 (at least two thirds; Robert's Rules' "two-thirds vote", from memory, but 2 of 3 is two thirds by arithmetic) | **IN** |
| Q3 | present more than members refused | 12 of 10: "quorum met" | no quorum claim | **IN** |
| Q4 | "half" quorum: ceil(n/2) | 10 members: 6 (more than half, by the 1e-9) | 5 if "at least half", 6 if "a majority" | **ASK** (Q2). Held |
| Q5 | votes need present (no longer "with all members voting" when blank) | - | - | OUT (an interface choice) |
| M1 | no percentage when there are no positive results | "0% chance" | undefined | **IN** |
| M2 | under 0.05% shown to 2 significant digits | 0.001% shows "0%" | a display choice on a health-adjacent tool | **ASK** (Q3) |
| E1 | resistor entries read whole, refused if not a plain positive number | "4.7k, 220" worked as 4.7 + 220 | no figure | **IN** (refusal; reading k and M is a later choice) |
| E2 | Ohm's-law card keeps typed values, clears computed ones on edit, refuses non-finite | after Solve every box is rounded to 3 places and a second Solve says "Fill exactly two" | - | **OUT** tonight (an interface change; nothing computed is wrong) |

### Modules ruled out of tonight whole (counted once each)

- **MATH_REGRESSION (new in 1.25.0): OUT.** Its self-tests pin MOD(0.3,0.1) = 0, SUM(1E16,1,-1E16) = 1 and
  AVERAGE(1E308,1E308) = 1E308, the values ruled OUT or ASK. The record of these cases is tests/calc_*_1264.js. A
  self-test module holding only the IN values could follow.
- **LEDGER: OUT.** Exact decimal addition (`plus`) and a stable order: no visible fault once fmtNum is mended (c1; the
  display test drives a Ledger balance end to end), and V8's sort is stable.
- **CONVERT: next night (ASK, Q4).** `CONVERT("12x","m","ft")` is read as 12 (parseFloat), in a sheet too; Excel gives
  #VALUE! (from memory). But 1.25.0's strict pattern also refuses what Excel coerces ("$12", "1,000", "50%"; from memory,
  not read): it would make Lantern differ from Excel.
- **TIMER: ASK (Q5).** The countdown shows the floor of the seconds (0:00 during the last second); 1.5 minutes is read
  as 1. Which display, and refuse or accept 90 s, are choices.
- **PLANNER: OUT.** Its changes are a date check (2026-02-30 refused) and the day kept across short months: input checks
  and navigation, not arithmetic.
- **DRILL, PHYSICS: OUT.** Interface only (feedback kept, Play again, labels).
- **AI_PLAN (not in the list; found with dates.js): next night.** On 1.24.63 15 of dates.js's 34 checks fail, and some
  are date arithmetic: "in one year" from 2024-02-29 is 2025-03-01 (Excel's EDATE gives 2025-02-28, from memory), "in 4
  years" from 2096-02-29 is 2100-03-01 (2100 is not a leap year: 2100-02-28); others are a reader ("Marbles 1" read as
  1 March, "Februaty 4" as 4 February). It is a rule that reads, so it needs its own review (CLAUDE.md, Evidence).
- **SHEET_FN_LOOKUP (not in 1.25.0): next night.** `=SUM(IF(ISERROR(A1:A3),0,A1:A3))` is 0 on 1.24.63 and on the 1.25.0
  stand-in: ISERROR over a range does not answer cell by cell (should be 8).

## Guards that pin the old values

None of the repository's suites was found to pin a value ruled IN. With 1.25.0's modules on a stand-in (scratch only;
it also carries the OUT changes): tests/calc_audit.js 37, tests/sheet_functions.js 30, tests/sheet_audit.js 24,
tests/xlsx.js 150, tests/review2_sheetfn_1264.js 8, tests/ai_layer.js 134, tests/given_numbers.js 230,
tests/small_models.js 59, tests/bench_set_b.js 47: all pass; the split replay of 1,021 conversations
(old_1.24.63.json) is IDENTICAL with 1.25.0's CORE fmtNum line, with its FORMULA, and with its SHEET_FN_CORE, each
alone. No suite drives the quorum, test-result, resistor, invoice, map-scale or sunrise cards (grep of tests/ and
tests/browser/). What still has to be run on the real candidates: the whole `npm test` (bench replays compare formula
results; the Physics and Geography lessons; tests/browser/*). The guards each test itself carries are listed in its
file (every "guard" row).

## Questions for Adam

- **Q1 (MOD and QUOTIENT of decimals).** On 1.24.63, as in plain binary arithmetic, MOD(0.3,0.1) is 0.09999999999999998
  and QUOTIENT(0.3,0.1) is 2; 1.25.0 made them 0 and 3 (what the decimals mean). Excel's own answers could not be read on
  a page tonight. Match Excel exactly (someone with Excel types both and tells us), or give the decimal answer?
- **Q2 (the "half" quorum).** The Meeting card's "Quorum: half" gives 6 of 10 today (more than half). Is it "at least
  half" (5 of 10) or "a majority" (6 of 10)? The label can say whichever it is.
- **Q3 (very small chances in the test-result card).** A chance of 0.001% shows as "0%". Show two significant digits
  under 0.05% (1.25.0's choice), or "under 0.1%"?
- **Q4 (CONVERT's first value).** Text like "12x" is read as 12 today. Excel gives #VALUE! but reads "$12", "1,000" and
  "50%" as numbers (from memory). Refuse only what Excel refuses?
- **Q5 (the Timer).** Show the countdown rounded up (1:00 until the minute is done, as most timers) and refuse 1.5 minutes,
  or read it as 90 seconds?
- **Q6 (compensated SUM).** 1.25.0 made SUM(1E16,1,-1E16) give 1, the exact sum; Excel (from memory) gives 0. Tonight
  SUM stays as Excel. Say if you want the exact sum anywhere (a function of Lantern's own name, not SUM).

## Not confirmed

- Every Excel behaviour above: no Microsoft page could be opened. The IN rulings do not rest on them.
- 1.25.0's FOREMAN_REPORT.md, LANTERN.md and Lantern_Assessment_1_25_0.md were not read in full; the modules and
  foreman.visual/ were. In what was read, no text addressed to an agent or asking for an action was found.
- The stand-in runs are 1.25.0's code, not the orders' candidates: they show the tests can be met, not that a candidate
  meets them.
