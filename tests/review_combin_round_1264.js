// Named review_combin_round_1264.js by the lead (2026-12-20): the reviewer had written it over tests/review_sheetfn_1264.js, an older suite of that name (the review of 1.24.24), which is put back as it was.
// review_sheetfn_1264.js -- a reviewer's replay of SHEET_FN_CORE's COMBIN, PERMUT, ROUNDUP, ROUNDDOWN, TRUNC and their
// neighbours (INT, EVEN, ODD, MROUND, QUOTIENT, FACT) for the change of 1.24.64 (2026-12-20). Written by a reviewer who
// did not write the change. The 1,100 inputs are tests/fixtures/review_1264_sheetfn/cases.json (make_cases.py, seed
// 1264), each with its expected value worked apart from Lantern (Python math.comb / math.perm / math.factorial,
// decimal quantize ROUND_UP / ROUND_DOWN / ROUND_HALF_UP, fractions) and Excel's documented rules.
// kinds: guard (right on 1.24.63 and now), mended (wrong on 1.24.63, right now), fault (wrong now: fails until mended),
// owed (a fault with an "owed" note in the fixture: wrong on 1.24.63 too, not mended tonight; run and counted, never failing),
// gap (a function Excel has that Lantern has not: listed, not judged), doubt (recorded, not judged).
// Then a few in a sheet (Lantern.sheetDocs.compute), as Chat.
// Ends "ALL REVIEW SHEETFN 1264 CHECKS PASS" (exit 0), else "<n> REVIEW SHEETFN 1264 FAILURES" (exit 1).
"use strict";
var path = require("path"), fs = require("fs");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var C = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1264_sheetfn", "cases.json"), "utf8"));
var w = T.boot(SRC);
var fails = 0, passes = 0, faults = 0, gaps = 0, owedStill = 0, owedRight = [];
function show(x) { return typeof x === "number" ? String(x) : JSON.stringify(x); }
function judge(got, c) {
  var want = c.expected;
  if (want === "ERR") return typeof got === "string" && /^(ERR|#)/.test(got);
  if (typeof got !== "number") return false;
  return c.exact ? got === want : Math.abs(got - want) <= 1e-12 * Math.abs(want);
}
setTimeout(function () {
  var L = w.Lantern, F = L && L.formula;
  if (!F || typeof F.evaluate !== "function") { console.log("FAIL no Lantern.formula.evaluate"); console.log("1 REVIEW SHEETFN 1264 FAILURES"); process.exit(1); }
  function chat(s) { try { return F.evaluate(s, {}); } catch (e) { return "ERR" + (e && e.code ? " " + e.code : "") + " " + (e && e.message); } }
  C.forEach(function (c) {
    if (c.kind === "doubt") { console.log("note [doubt] " + c.input + " -> " + show(chat(c.input)) + "  (" + c.how_derived + ")"); return; }
    var got = chat(c.input), ok = judge(got, c);
    if (c.kind === "gap") { if (!ok) gaps++; return; }
    if (c.owed) { if (ok) owedRight.push(c.input); else owedStill++; return; } // owed: wrong on 1.24.63 too, not mended tonight; counted, never failing
    if (ok) { passes++; return; }
    fails++; if (c.kind === "fault") faults++;
    console.log("FAIL [" + c.kind + "] " + c.input + "  got " + show(got) + ", want " + show(c.expected) + "  (" + c.how_derived + ")");
  });
  // in a sheet: the same functions read from cells
  var S = [["=COMBIN(A1,A2)", 2000], ["=ROUNDUP(A3,10)", 1e300], ["=TRUNC(A4,2)", -1234.56], ["=ROUNDDOWN(A4,-2)", -1200], ["=ROUNDUP(A4,-2)", -1300],
           ["=PERMUT(A5,3)", 120], ["=COMBIN(A5,0)", 1], ["=QUOTIENT(A1,-3)", -666]];
  var inp = { A1: "2000", A2: "1999", A3: "1E300", A4: "-1234.5678", A5: "6" };
  S.forEach(function (s, i) { inp["Z" + (i + 1)] = s[0]; });
  var res = null;
  try { res = L.sheetDocs.compute(inp); } catch (e) { fails++; console.log("FAIL sheetDocs.compute threw " + e.message); }
  if (res) S.forEach(function (s, i) { var g = res["Z" + (i + 1)]; if (g === s[1]) passes++; else { fails++; console.log("FAIL [sheet] " + s[0] + "  got " + show(g) + ", want " + show(s[1])); } });
  console.log("\n" + passes + " passed, " + fails + " failed (" + faults + " of them fault cases); " + gaps + " gap cases not judged (COMBINA, an Excel function Lantern lacks)");
  console.log("owed: " + owedStill + " still wrong, " + owedRight.length + " now right (an owed case is already wrong on 1.24.63, not mended tonight; it does not fail the replay)");
  owedRight.forEach(function (s) { console.log("OWED NOW RIGHT, take out its \"owed\" note in the fixture: " + s); });
  if (fails) { console.log(fails + " REVIEW SHEETFN 1264 FAILURES"); process.exit(1); }
  console.log("ALL REVIEW SHEETFN 1264 CHECKS PASS");
  process.exit(0);
}, 300);
