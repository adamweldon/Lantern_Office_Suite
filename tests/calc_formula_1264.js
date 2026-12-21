// calc_formula_1264.js -- the acceptance check of order f1 (2026-12-20, the calculation fixes of 1.25.0 brought in as
// reviewed orders: agent/orders/2026-12-20-calc/PLAN.md). FORMULA's own arithmetic, held to what the sum is and to
// Excel where the name is Excel's:
//   A  a difference of two numbers is cleared to 0 only when it is float noise at the 15th significant digit
//      (0.1*3-0.3), never a real difference (1000000000001-1000000000000 is 1, not 0);
//   B  FLOOR and CEIL take the quotient at 15 significant digits, as ROUND and SHEET_FN_CORE's CEILING do: no band of
//      a billionth of the quotient (FLOOR(1000000000.75,1) is 1000000000, not 1000000001);
//   C  ROUND of a number that has no digits at the place asked is that number (ROUND(1E307,2) is 1E307, not an error);
//   D  IFERROR catches a result that is not a real number (SQRT(-1), LN(0), 10^400) in Chat and in a sheet;
//   E  in a sheet, IF and IFERROR over a range choose cell by cell: an error counts only where it is chosen
//      (=SUM(IFERROR(A1:A3,0)) with A2 = 1/0 is 3+0+5 = 8, not 0).
// Every case has the way its expected value was worked out beside it. Cases marked guard are right on 1.24.63 and
// must stay right. A case with a sixth value (owed) gives 1.24.63's own result and is not mended tonight (decision
// (a) of 2026-12-20: FORMULA's + and - are 1.24.63's again, the dust rule having failed two reviews); it is run and
// counted in a line "owed: N still wrong, M now right" and does not fail. Runs on src/lantern.inner.html, or the file given as the first argument, or LANTERN_SRC.
// Ends "ALL CALC FORMULA 1264 CHECKS PASS" (exit 0), else "<n> CALC FORMULA 1264 FAILURES" (exit 1).
"use strict";
var path = require("path");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var w = T.boot(SRC);
var fails = 0, passes = 0, faultsFailed = 0, owedStill = 0, owedRight = [];  // kinds: fault (wrong on 1.24.63), guard (right, stays right), hold (as 1.24.63, pending Adam)
function show(x) { return typeof x === "number" ? String(x) : JSON.stringify(x); }
// want: a number (equal within 1e-12 of its size, or exactly when exact is set), "ERR" (any throw), or an error code
function judge(got, want, exact) {
  if (typeof want === "number") return typeof got === "number" && (exact ? got === want : Math.abs(got - want) <= 1e-12 * Math.max(Math.abs(want), 1e-300));
  if (want === "ERR") return got === "ERR" || (typeof got === "string" && /^ERR/.test(got));
  return got === want || got === "ERR " + want;
}
function row(kind, name, got, want, exact, how, owed) {
  var ok = judge(got, want, exact);
  if (owed) { if (ok) owedRight.push(name); else { owedStill++; console.log("OWED [" + kind + "] " + name + "  got " + show(got) + ", want " + show(want) + "  (" + owed + ")"); } return; }
  if (ok) { passes++; console.log("ok   [" + kind + "] " + name); }
  else { fails++; if (kind === "fault") faultsFailed++; console.log("FAIL [" + kind + "] " + name + "  got " + show(got) + ", want " + show(want) + "  (" + how + ")"); }
}
setTimeout(function () {
  var L = w.Lantern, F = L && L.formula;
  if (!F || typeof F.evaluate !== "function") { console.log("FAIL no Lantern.formula.evaluate"); console.log("1 CALC FORMULA 1264 FAILURES"); process.exit(1); }
  function chat(s) { try { return F.evaluate(s, {}); } catch (e) { return "ERR" + (e && e.code ? " " + e.code : ""); } }
  // [kind, expression, expected, exact, how the expected value was worked out]
  var C = [
    // --- A: subtraction and addition (the cancellation clear) ---
    ["fault", "1000000000001-1000000000000", 1, true, "both operands are integers below 2^53, held exactly; their difference is 1 (Python: 1000000000001-1000000000000)", "the dust rule for + and - came out after two reviews; as 1.24.63"],
    ["fault", "10000000000001-10000000000000", 1, true, "the same at 14 digits: 1", "the dust rule for + and - came out after two reviews; as 1.24.63"],
    ["fault", "123456789012-123456789011", 1, true, "integers, exact: 1"],
    ["fault", "1000000000000+(-999999999999.5)", 0.5, true, "999999999999.5 is exact in binary (a half); 1e12 - 999999999999.5 = 0.5 exactly", "the dust rule for + and - came out after two reviews; as 1.24.63"],
    ["fault", "1.000000000001-1", 1.000088900582341e-12, false, "13 significant digits, a real difference of about 1e-12: the IEEE result (Python: 1.000000000001-1 = 1.000088900582341e-12); Excel shows 1.00009E-12 (from memory, not read)"],
    ["fault", "1-0.9999999999999", 1.000310945187266e-13, false, "13 significant digits: the IEEE result (Python: 1-0.9999999999999 = 1.000310945187266e-13); not 0", "the dust rule for + and - came out after two reviews; as 1.24.63"],
    ["guard", "0.1*3-0.3", 0, true, "0.30000000000000004 - 0.3 is float noise at the 17th digit: both are 0.3 at 15 digits, so 0 (tests/calc_audit.js holds this too)"],
    ["guard", "0.1+0.2-0.3", 0, true, "the same noise: 0"],
    ["guard", "0.3-0.1-0.2", 0, true, "0.19999999999999998 - 0.2: equal at 15 digits, so 0"],
    ["guard", "2.675*100-267.5", 0, true, "267.49999999999997 - 267.5: equal at 15 digits, so 0"],
    ["guard", "5000000.25-5000000", 0.25, true, "exact binary values: 0.25"],
    ["guard", "100-99.99", 0.010000000000005116, false, "a real difference, kept as IEEE gives it (fmtNum shows 0.01)"],
    ["guard", "7-3", 4, true, "4"],
    // --- B: FLOOR and CEIL (FORMULA's toMultiple; FLOOR(x) and CEIL(x) are to a whole number) ---
    ["fault", "FLOOR(1000000000.75,1)", 1000000000, true, "1000000000.75 is exact in binary; the greatest whole number not above it is 1000000000"],
    ["fault", "FLOOR(1000000000.75)", 1000000000, true, "the same with Lantern's one-value form"],
    ["fault", "FLOOR(600000000.6,1)", 600000000, true, "600000000.6 lies between 600000000 and 600000001: floor 600000000"],
    ["fault", "FLOOR(123456789.9,1)", 123456789, true, "floor of 123456789.9 is 123456789"],
    ["fault", "CEIL(123456789.1)", 123456790, true, "ceiling of 123456789.1 is 123456790"],
    ["fault", "CEIL(1000000000.25)", 1000000001, true, "ceiling of 1000000000.25 is 1000000001"],
    ["fault", "CEIL(2.0000000001)", 3, true, "2.0000000001 is above 2 (11 significant digits, well inside 15): ceiling 3"],
    ["fault", "FLOOR(-1E-12,1)", -1, true, "a negative number above -1: its floor is -1 (Excel FLOOR(-1E-12,1) = -1, from memory, not read; the arithmetic is plain)"],
    ["fault", "CEIL(1E-12)", 1, true, "a positive number below 1: its ceiling is 1"],
    ["fault", "CEIL(600000000.4)", 600000001, true, "600000000.4 is above 600000000: ceiling 600000001 (SHEET_FN_CORE's CEILING(600000000.4,1) already gives it)"],
    ["guard", "FLOOR(7,5)", 5, true, "Excel FLOOR(7,5) = 5 (tests/sheet_functions.js holds it)"],
    ["guard", "FLOOR(-2.5,2)", -4, true, "the multiple of 2 not above -2.5 is -4 (tests/sheet_functions.js)"],
    ["guard", "FLOOR(0.3,0.1)", 0.3, true, "0.3/0.1 = 2.9999999999999996 in IEEE, 3 at 15 digits: 3 * 0.1 at 15 digits = 0.3"],
    ["guard", "CEIL(0.3,0.1)", 0.3, true, "the same: 0.3, not 0.4"],
    ["guard", "FLOOR(2.5,0.5)", 2.5, true, "2.5 is a multiple of 0.5"],
    ["guard", "FLOOR(5.7)", 5, true, "5"],
    ["guard", "CEIL(5.2)", 6, true, "6"],
    ["guard", "FLOOR(-5.2)", -6, true, "-6"],
    // --- C: ROUND where the number has no digits at the place asked ---
    ["fault", "ROUND(1E307,2)", 1e307, true, "1E307 is a whole number: rounding it to 2 places leaves it (it is below Excel's largest, 9.99999999999999E307)"],
    ["fault", "ROUND(-1E307,2)", -1e307, true, "the same, negative"],
    ["fault", "ROUND(1E300,10)", 1e300, true, "a whole number to 10 places: itself"],
    ["fault", "ROUND(1.5E306,5)", 1.5e306, true, "a whole number to 5 places: itself"],
    ["guard", "ROUND(1.005,2)", 1.01, true, "Excel rounds the decimal as typed, half away from zero: 1.005 -> 1.01 (tests/calc_audit.js)"],
    ["guard", "ROUND(2.675,2)", 2.68, true, "the same: 2.675 -> 2.68"],
    ["guard", "ROUND(-2.5,0)", -3, true, "half away from zero: -3"],
    ["guard", "ROUND(0.5,0)", 1, true, "half away from zero: 1"],
    ["guard", "ROUND(1234.5678,-2)", 1200, true, "to hundreds: 1200"],
    ["guard", "ROUND(123456789.123456,4)", 123456789.1235, true, "15 significant digits, the 5th place is 6: 123456789.1235"],
    ["guard", "ROUND(1E-300,2)", 0, true, "far below a hundredth: 0"],
    // --- D: IFERROR of a result that is not a real number, in Chat ---
    ["fault", "IFERROR(SQRT(-1),7)", 7, true, "the square root of -1 has no real value (Excel: #NUM!); IFERROR gives its second value, 7"],
    ["fault", "IFERROR(LN(0),6)", 6, true, "LN(0) has no value (Excel: #NUM!): 6"],
    ["fault", "IFERROR(10^400,8)", 8, true, "10^400 is beyond the largest number (Excel: #NUM!): 8"],
    ["fault", "IFERROR(1E308*10,11)", 11, true, "beyond the largest number: 11"],
    ["fault", "IFERROR((-1)^0.5,5)", 5, true, "no real value: 5"],
    ["fault", "IFERROR(SQRT(-4),1)+1", 2, true, "1 + 1 = 2"],
    ["guard", "IFERROR(1/0,5)", 5, true, "division by zero is an error: 5"],
    ["guard", "IFERROR(4,9)", 4, true, "no error: 4"],
    ["guard", "IFERROR(SQRT(16),9)", 4, true, "no error: 4"],
    ["guard", "IF(1,5,1/0)", 5, true, "the branch not taken does not count: 5"],
    ["guard", "IF(0,1/0,5)", 5, true, "5"],
    ["guard", "SQRT(-1)", "ERR", false, "outside IFERROR, a result that is not real stays an error in Chat (what it says is not held here)"],
    ["guard", "10^400", "ERR", false, "the same"],
    // --- held as 1.24.63 gives them: ruled OUT or ASK tonight (PLAN.md). NOT claimed right: they are where 1.25.0
    // changed Lantern in a way Excel's own result was not confirmed on a page (compensated SUM and AVERAGE, MOD and
    // QUOTIENT snapping a quotient). Until Adam rules, the order leaves them as they are; a later order that is told to
    // change them changes these lines too, and says so.
    ["hold", "SUM(1E16,1,-1E16)", 0, true, "plain IEEE addition in order: 1E16+1 rounds to 1E16 (ties to even), minus 1E16 is 0; Excel's SUM is taken to be the same (from memory, not read); 1.25.0 made it 1"],
    ["hold", "AVERAGE(1E16,3,-1E16)", 4 / 3, false, "in order: 1E16+3 = 10000000000000004 (spacing 2), minus 1E16 = 4, over 3; 1.25.0 made it 1"],
    ["hold", "MOD(0.3,0.1)", 0.09999999999999998, true, "x - y*INT(x/y) with 0.3/0.1 = 2.9999999999999996, INT 2: 0.3 - 0.2 = 0.09999999999999998; Excel's own result not confirmed (ASK); 1.25.0 made it 0"],
    ["hold", "MOD(1E20,3)", 0, true, "1.24.63's value (the true remainder is 1; Excel gives #NUM! for so large a quotient, from memory, not read: ASK); 1.25.0 made it 1"],
    ["guard", "MOD(-7,3)", 2, true, "Excel's MOD takes the divisor's sign: -7 = 3*(-3) + 2"],
    ["guard", "MOD(7,-3)", -2, true, "7 = (-3)*(-3) - 2: -2"],
    ["guard", "MOD(1.2,0.5)", 0.19999999999999996, true, "1.2 - 0.5*2 in IEEE (fmtNum shows 0.2)"],
  ];
  C.forEach(function (c) { row(c[0], "Chat " + c[1], chat(c[1]), c[2], c[3], c[4], c[5]); });

  // --- the same in a sheet (ctx.excel), and E: IF and IFERROR over a range with an error in it ---
  // A1 = 3, A2 = =1/0 (#DIV/0!), A3 = 5; B1 = 1, B2 = 0, B3 = 1
  var S = [
    ["fault", "=1000000000001-1000000000000", 1, true, "as in Chat: 1", "the dust rule for + and - came out after two reviews; as 1.24.63"],
    ["fault", "=FLOOR(1000000000.75,1)", 1000000000, true, "as in Chat: 1000000000"],
    ["fault", "=ROUND(1E307,2)", 1e307, true, "as in Chat: 1E307"],
    ["fault", "=IFERROR(10^400,8)", 8, true, "10^400 is #NUM! in Excel; IFERROR gives 8"],
    ["fault", "=SUM(IFERROR(A1:A3,0))", 8, true, "IFERROR cell by cell: {3, 0, 5}, summed 8 (Excel's own idiom; from memory, not read)"],
    ["fault", "=AVERAGE(IFERROR(A1:A3,0))", 8 / 3, false, "{3, 0, 5}: 8/3"],
    ["fault", "=SUMPRODUCT(IFERROR(A1:A3,0))", 8, true, "{3, 0, 5}: 8"],
    ["fault", "=SUM(IF(B1:B3,A1:A3,0))", 8, true, "IF cell by cell: B2 = 0 chooses 0 where A2 holds the error: 3 + 0 + 5 = 8"],
    ["fault", "=SUM(IF(ISNUMBER(A1:A3),A1:A3,0))", 8, true, "ISNUMBER gives {TRUE, FALSE, TRUE}: 3 + 0 + 5 = 8 (the classic conditional sum)"],
    ["fault", "=SUM(IF(B1:B3=1,A1:A3))", 8, true, "B = 1 in rows 1 and 3: 3 + 5 = 8; row 2 not chosen is FALSE, which SUM passes over"],
    ["fault", "=SUM(IF({1,1},7,1/0))", 14, true, "both cells choose 7: 14; the error is never chosen"],
    ["guard", "=SUM(IF({1,0},7,1/0))", "#DIV/0!", false, "the second cell chooses 1/0: the sum is #DIV/0!"],
    ["guard", "=SUM(IF(B1:B3,1/0,A1:A3))", "#DIV/0!", false, "rows 1 and 3 choose 1/0: #DIV/0!"],
    ["guard", "=SUM(IFERROR(A1:A3,1/0))", "#DIV/0!", false, "the error in A2 is replaced by 1/0, itself an error: #DIV/0!"],
    ["guard", "=SUM(A1:A3)", "#DIV/0!", false, "an error in a summed range is the sum's error, as in Excel"],
    ["guard", "=IFERROR(A2,9)", 9, true, "A2 is #DIV/0!: 9"],
    ["guard", "=IFERROR(A1,9)", 3, true, "A1 is 3: 3"],
    ["guard", "=IF(B2=0,0,A1/B2)", 0, true, "the guarded division: 0"],
    ["guard", "=IFERROR(SQRT(-1),8)", 8, true, "8"],
    ["guard", "=0.1*3-0.3", 0, true, "0"],
    ["guard", "=FLOOR(7,5)", 5, true, "5"],
    ["guard", "=CEILING(7,5)", 10, true, "10 (SHEET_FN_CORE)"],
  ];
  var inp = { A1: "3", A2: "=1/0", A3: "5", B1: "1", B2: "0", B3: "1" };
  S.forEach(function (c, i) { inp["Z" + (i + 1)] = c[1]; });
  var res = null;
  try { res = L.sheetDocs.compute(inp); } catch (e) { console.log("FAIL sheetDocs.compute threw " + e.message); fails++; }
  if (res) S.forEach(function (c, i) { row(c[0], "Sheet " + c[1], res["Z" + (i + 1)], c[2], c[3], c[4], c[5]); });

  console.log("\n" + passes + " passed, " + fails + " failed (" + faultsFailed + " of them fault cases)");
  console.log("owed: " + owedStill + " still wrong, " + owedRight.length + " now right (an owed case gives 1.24.63's result and is not mended tonight; it does not fail)");
  owedRight.forEach(function (s) { console.log("OWED NOW RIGHT, take out its owed reason: " + s); });
  if (fails) { console.log(fails + " CALC FORMULA 1264 FAILURES"); process.exit(1); }
  console.log("ALL CALC FORMULA 1264 CHECKS PASS");
  process.exit(0);
}, 300);
