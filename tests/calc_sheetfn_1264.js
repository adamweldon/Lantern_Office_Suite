// calc_sheetfn_1264.js -- the acceptance check of order s1 (2026-12-20, the calculation fixes of 1.25.0 brought in as
// reviewed orders: agent/orders/2026-12-20-calc/PLAN.md). SHEET_FN_CORE's arithmetic:
//   A  COMBIN gives the count whenever the count itself is a number Lantern can hold: COMBIN(2000,1999) is 2000, not
//      an overflow (the loop multiplied up to 1999 terms before dividing); a count too large to hold stays #NUM!;
//   B  ROUNDUP, ROUNDDOWN and TRUNC of a number that has no digits at the place asked give that number
//      (ROUNDUP(1E300,10) is 1E300, not an error).
// Held as 1.24.63 gives them (ruled OUT or ASK tonight, PLAN.md; NOT claimed right): QUOTIENT of decimals, VAR of
// numbers beyond 15 digits, the sheet's SUM and SUMIF in order. Cases marked guard are right on 1.24.63 and stay right.
// Every case has the way its expected value was worked out beside it (Python's math.comb and fractions).
// Runs on src/lantern.inner.html, or the file given as the first argument, or LANTERN_SRC.
// Ends "ALL CALC SHEETFN 1264 CHECKS PASS" (exit 0), else "<n> CALC SHEETFN 1264 FAILURES" (exit 1).
"use strict";
var path = require("path");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var w = T.boot(SRC);
var fails = 0, passes = 0, faultsFailed = 0;  // kinds: fault (wrong on 1.24.63), guard (right, stays right), hold (as 1.24.63, pending Adam)
function show(x) { return typeof x === "number" ? String(x) : JSON.stringify(x); }
function judge(got, want, exact) {
  if (typeof want === "number") return typeof got === "number" && (exact ? got === want : Math.abs(got - want) <= 1e-12 * Math.max(Math.abs(want), 1e-300));
  if (want === "ERR") return typeof got === "string" && /^(ERR|#NUM!)/.test(got);
  return got === want || got === "ERR " + want;
}
function row(kind, name, got, want, exact, how) {
  if (judge(got, want, exact)) { passes++; console.log("ok   [" + kind + "] " + name); }
  else { fails++; if (kind === "fault") faultsFailed++; console.log("FAIL [" + kind + "] " + name + "  got " + show(got) + ", want " + show(want) + "  (" + how + ")"); }
}
setTimeout(function () {
  var L = w.Lantern, F = L && L.formula;
  if (!F || typeof F.evaluate !== "function") { console.log("FAIL no Lantern.formula.evaluate"); console.log("1 CALC SHEETFN 1264 FAILURES"); process.exit(1); }
  function chat(s) { try { return F.evaluate(s, {}); } catch (e) { return "ERR" + (e && e.code ? " " + e.code : ""); } }
  var C = [
    // --- A: COMBIN and PERMUT ---
    ["fault", "COMBIN(2000,1999)", 2000, true, "choosing 1999 of 2000 leaves one out: 2000 ways (math.comb(2000,1999))"],
    ["fault", "COMBIN(2000,2000)", 1, true, "one way to choose all (math.comb(2000,2000))"],
    ["fault", "COMBIN(1029,514)", 1.429820686498904e+308, false, "math.comb(1029,514) = 1.429820686498904e308, below the largest number 1.797e308"],
    ["fault", "COMBIN(1029,515)", 1.429820686498904e+308, false, "the same count (C(n,k) = C(n,n-k))"],
    ["guard", "COMBIN(1000,500)", 2.7028824094543655e+299, false, "math.comb(1000,500) = 2.7028824094543655e299 (right on 1.24.63)"],
    ["guard", "COMBIN(1100,550)", "ERR", false, "math.comb(1100,550) has 330 digits, beyond the largest number: an error (#NUM! in a sheet, as Excel)"],
    ["guard", "COMBIN(10,7)", 120, true, "math.comb(10,7) = 120"],
    ["guard", "COMBIN(52,5)", 2598960, true, "math.comb(52,5) = 2598960 (poker hands)"],
    ["guard", "COMBIN(4,2)", 6, true, "6"],
    ["guard", "COMBIN(2000,3)", 1331334000, true, "math.comb(2000,3) = 1331334000"],
    ["guard", "COMBIN(2000,1)", 2000, true, "2000"],
    ["guard", "COMBIN(60,30)", 118264581564861424, true, "math.comb(60,30) = 118264581564861424, held as the nearest double"],
    ["guard", "PERMUT(6,3)", 120, true, "6*5*4 = 120"],
    ["guard", "PERMUT(2000,2)", 3998000, true, "2000*1999 = 3998000"],
    ["guard", "PERMUT(170,170)", 7.257415615307999e+306, false, "170! = 7.257415615307999e306 (math.factorial(170))"],
    ["guard", "PERMUT(171,171)", "ERR", false, "171! is beyond the largest number: an error"],
    // --- B: ROUNDUP, ROUNDDOWN, TRUNC where the number has no digits at the place asked ---
    ["fault", "ROUNDUP(1E300,10)", 1e300, true, "a whole number to 10 places: itself"],
    ["fault", "ROUNDDOWN(1E300,10)", 1e300, true, "itself"],
    ["fault", "TRUNC(1E300,10)", 1e300, true, "itself"],
    ["fault", "ROUNDDOWN(-1E307,2)", -1e307, true, "a whole number to 2 places: itself"],
    ["fault", "ROUNDUP(1.5E306,5)", 1.5e306, true, "itself"],
    ["guard", "ROUNDUP(3.2,0)", 4, true, "away from zero: 4"],
    ["guard", "ROUNDUP(-3.2,0)", -4, true, "away from zero: -4 (Excel)"],
    ["guard", "ROUNDDOWN(3.99,1)", 3.9, true, "toward zero: 3.9"],
    ["guard", "ROUNDUP(31415.92654,-2)", 31500, true, "to hundreds, away from zero: 31500"],
    ["guard", "TRUNC(-8.9)", -8, true, "toward zero: -8"],
    ["guard", "ROUNDUP(0.1+0.2,1)", 0.3, true, "0.30000000000000004 is 0.3 at 15 digits, as Excel shows it: 0.3, not 0.4"],
    ["guard", "ROUNDDOWN(2.675,2)", 2.67, true, "2.67"],
    ["guard", "MROUND(10,3)", 9, true, "the nearest multiple of 3 to 10 is 9"],
    ["guard", "QUOTIENT(7.99,2)", 3, true, "TRUNC(3.995) = 3"],
    ["guard", "QUOTIENT(-7,2)", -3, true, "TRUNC(-3.5) = -3"],
    ["guard", "VAR(2,4,4,4,5,5,7,9)", 4.571428571428571, false, "sample variance, by fractions: 32/7"],
    // --- held as 1.24.63 (PLAN.md: OUT or ASK; not claimed right) ---
    ["hold", "QUOTIENT(0.3,0.1)", 2, true, "TRUNC(0.3/0.1) with 0.3/0.1 = 2.9999999999999996 in IEEE: 2; Excel's own result not confirmed on a page (ASK); 1.25.0 made it 3"],
    ["hold", "QUOTIENT(-0.3,0.1)", -2, true, "the same, negative; 1.25.0 made it -3"],
    ["hold", "VAR(10000000000000000,10000000000000002)", 4, true, "1.24.63's value; the true variance is 2, but neither number can be typed into Excel (15 digits), so Excel's result is not what a person meets (OUT); 1.25.0 made it 2"],
  ];
  C.forEach(function (c) { row(c[0], "Chat " + c[1], chat(c[1]), c[2], c[3], c[4]); });

  var S = [
    ["fault", "=COMBIN(2000,1999)", 2000, true, "as in Chat: 2000"],
    ["fault", "=ROUNDUP(1E300,10)", 1e300, true, "as in Chat: 1E300"],
    ["guard", "=COMBIN(1100,550)", "#NUM!", false, "too large to hold: #NUM!, as Excel"],
    ["guard", "=ROUNDUP(C1,0)", 4, true, "C1 = 3.2: 4"],
    ["guard", "=SUM(C1:C3)", 6.7, false, "3.2 + 2 + 1.5 = 6.7"],
    // held: the sheet's SUM and SUMIF add in order, as 1.24.63 (1.25.0 made these 1)
    ["hold", "=SUM(D1:D3)", 0, true, "D1:D3 = 1E16, 1, -1E16 added in order: 0 (plain IEEE; Excel's taken to be the same, from memory, not read)"],
    ["hold", "=SUMIF(E1:E3,1,D1:D3)", 0, true, "the same three, all chosen: 0"],
    ["hold", "=SUMPRODUCT(D1:D3,E1:E3)", 0, true, "the same three times 1: 0"],
  ];
  var inp = { C1: "3.2", C2: "2", C3: "1.5", D1: "1E16", D2: "1", D3: "-1E16", E1: "1", E2: "1", E3: "1" };
  S.forEach(function (c, i) { inp["Z" + (i + 1)] = c[1]; });
  var res = null;
  try { res = L.sheetDocs.compute(inp); } catch (e) { console.log("FAIL sheetDocs.compute threw " + e.message); fails++; }
  if (res) S.forEach(function (c, i) { row(c[0], "Sheet " + c[1], res["Z" + (i + 1)], c[2], c[3], c[4]); });

  console.log("\n" + passes + " passed, " + fails + " failed (" + faultsFailed + " of them fault cases)");
  if (fails) { console.log(fails + " CALC SHEETFN 1264 FAILURES"); process.exit(1); }
  console.log("ALL CALC SHEETFN 1264 CHECKS PASS");
  process.exit(0);
}, 300);
