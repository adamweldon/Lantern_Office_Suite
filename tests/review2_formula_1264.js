// review2_formula_1264.js -- a second reviewer's replay of FORMULA's chain rule (a run of + and - worked as one chain,
// cleared to 0 only when it is float dust) and of ROUND/FLOOR/CEILING/MROUND, after the work of 2026-12-20.
// Inputs, how each expected value was worked out, and the generator (seed 20261220) with its sorter:
// tests/fixtures/review2_1264_formula/ (cases.json, gen_cases.py, classify.py, FINDINGS.md). Expected values are
// Python Fraction/Decimal on the decimals as typed, never Lantern; "js" is the same sum in plain IEEE order.
// kind "right" and "fault" must pass (a fault fails until it is mended); a case with an "owed" field is wrong on
// 1.24.63 in the same way and is counted, never failing; kind "limit" (a limit of doubles: 0 or IEEE both taken) and
// "edge" (beyond 15 significant digits) are counted, not failing. Groups: one exact value written in several ways
// (a-b-c, a-(b+c), -b+a-c, with spaces, 1000 / 1E3 / 1000.0) must agree on whether it is 0, and the spellings of one
// number in the same chain must give the same value.
// A case listed in tests/fixtures/review2_1264_formula/owed_1264.json (by its index and input) gave 1.24.63's identical
// result when both were run on 2026-12-21 (stored, never worked out here): decision (a) put FORMULA's + and - back to
// 1.24.63's. It is owed like a case with an "owed" field. A listed index whose input no longer matches fails.
// Runs on src/lantern.inner.html, or the file given as the first argument, or LANTERN_SRC.
// Ends "ALL REVIEW2 FORMULA 1264 CHECKS PASS" (exit 0), else "<n> REVIEW2 FORMULA 1264 FAILURES" (exit 1).
"use strict";
var path = require("path"), fs = require("fs");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var CASES = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1264_formula", "cases.json"), "utf8"));
var OWEDF = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1264_formula", "owed_1264.json"), "utf8")), OWED = {}, owedMismatch = 0;
OWEDF.cases.forEach(function (p) { if (!CASES[p[0]] || CASES[p[0]].input !== p[1]) { owedMismatch++; console.log("FAIL owed_1264.json lists case " + p[0] + " as " + JSON.stringify(p[1]) + ", which is not that case"); } else OWED[p[0]] = 1; });
var w = T.boot(SRC);
setTimeout(function () {
  var L = w.Lantern, F = L && L.formula;
  if (!F || typeof F.evaluate !== "function" || !L.sheetDocs) { console.log("FAIL no Lantern.formula.evaluate"); console.log("1 REVIEW2 FORMULA 1264 FAILURES"); process.exit(1); }
  function isNum(x) { return typeof x === "number" && isFinite(x); }
  function isErr(x) { return typeof x === "string" && (/^ERR/.test(x) || /^#/.test(x)); }
  function run(c) {
    if (c.context === "sheet") {
      var inp = {}, k; for (k in c.cells || {}) inp[k] = c.cells[k]; inp.Z1 = c.input;
      try { return L.sheetDocs.compute(inp).Z1; } catch (e) { return "ERR " + e.message; }
    }
    try { return F.evaluate(c.input, {}); } catch (e) { return "ERR " + e.message; }
  }
  function ieee(c) { if (!c.js) return null; try { return Function("return (" + c.js + ");")(); } catch (e) { return null; } }
  function why(c, got) {
    var x = c.expected, ie;
    switch (x.rule) {
      case "zero": return got === 0 ? null : "the true answer is 0, got " + got;
      case "nonzero-ieee":
        if (!isNum(got)) return "not a number";
        if (got === 0) return "a true difference made 0 (IEEE in order gives " + ieee(c) + ")";
        ie = ieee(c);
        if (got !== ie && Math.abs(got - x.exact_float) > Math.abs(ie - x.exact_float)) return "farther from the truth than IEEE in order (" + ie + ")";
        return null;
      case "zero-or-ieee": return got === 0 || got === ieee(c) ? null : "neither 0 nor the IEEE value " + ieee(c);
      case "value": return got === x.exact_float ? null : "want " + x.exact_float;
      case "err": return isErr(got) ? null : "want an error";
      case "text": return got === x.text ? null : "want " + JSON.stringify(x.text);
      case "bool": return got === x.bool || got === !!x.bool ? null : "want " + x.bool;
      case "ieee": return got === ieee(c) ? null : "want the IEEE sum in order " + ieee(c);
    }
    return "unknown rule " + x.rule;
  }
  var t0 = Date.now(), fails = 0, passes = 0, owedStill = 0, owedRight = [], limits = 0, edges = 0, shown = {}, byFam = {};
  var groups = {};
  CASES.forEach(function (c, ci) {
    var got = run(c), bad = why(c, got);
    if ("group" in c) { var g = c.family + ":" + c.group; (groups[g] = groups[g] || []).push([c.input, got]); }
    if (c.owed || OWED[ci]) { if (bad) owedStill++; else owedRight.push(c.input); return; }
    if (c.kind === "limit" || c.kind === "edge") { if (c.kind === "limit") limits++; else edges++; return; }
    if (!bad) { passes++; return; }
    fails++; byFam[c.family] = (byFam[c.family] || 0) + 1;
    shown[c.family] = (shown[c.family] || 0) + 1;
    if (shown[c.family] <= 5) console.log("FAIL [" + c.kind + "][" + c.context + "][" + c.family + "] " + c.input + "  got " + JSON.stringify(got) + ": " + bad + "  (" + c.how_derived + ")");
  });
  var gBad = 0;
  Object.keys(groups).forEach(function (g) {
    var v = groups[g], zs = {}, vals = {};
    v.forEach(function (p) { zs[p[1] === 0] = 1; vals[JSON.stringify(p[1])] = 1; });
    var mixed = Object.keys(zs).length > 1, spell = /^forms:/.test(g) && Object.keys(vals).length > 1;
    if (mixed || spell) { gBad++; console.log("FAIL [group] " + g + (mixed ? " is 0 in some forms and not in others: " : " differs with how a number is written: ") + JSON.stringify(v)); }
  });
  fails += gBad + owedMismatch;
  Object.keys(byFam).forEach(function (f) { console.log("  failed in " + f + ": " + byFam[f] + (byFam[f] > 5 ? " (first 5 shown)" : "")); });
  console.log("\n" + passes + " passed, " + fails + " failed (" + gBad + " of them groups); " + limits + " limits of doubles and " + edges + " beyond 15 digits counted, not judged; " + CASES.length + " cases in " + (Date.now() - t0) + " ms");
  console.log("owed: " + owedStill + " still wrong, " + owedRight.length + " now right (an owed case is wrong on 1.24.63 in the same way; it does not fail the replay; " + OWEDF.cases.length + " of them listed in owed_1264.json: " + OWEDF.reason + ")");
  owedRight.slice(0, 10).forEach(function (s) { console.log("OWED NOW RIGHT, take out its \"owed\" field in the fixture: " + s); });
  if (fails) { console.log(fails + " REVIEW2 FORMULA 1264 FAILURES"); process.exit(1); }
  console.log("ALL REVIEW2 FORMULA 1264 CHECKS PASS");
  process.exit(0);
}, 300);
