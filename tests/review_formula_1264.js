// review_formula_1264.js -- a reviewer's replay of FORMULA's arithmetic after order f1 (2026-12-20): sums and differences
// of near-equal numbers, FLOOR/CEIL/CEILING/MROUND, ROUND, IF and IFERROR in Chat and in a sheet, over ranges with
// errors of each kind. Inputs and how each expected value was worked out: tests/fixtures/review_1264_formula/cases.json
// (written by a reviewer who did not write the change; expected values from Python fractions/decimal, Excel from memory).
// kind "right" and "fault" must pass (a fault fails until it is mended); a case with an "owed" note in the fixture is
// already wrong on 1.24.63 and not mended tonight: it is run and counted ("owed: N still wrong, M now right"), never failing; kind "memory" rests on Excel from memory only, and "edge" lies beyond 15 significant digits; both are
// is reported, not counted. Runs on src/lantern.inner.html, or the file given as the first argument, or LANTERN_SRC.
// Ends "ALL REVIEW FORMULA 1264 CHECKS PASS" (exit 0), else "<n> REVIEW FORMULA 1264 FAILURES" (exit 1).
// --json prints every case's result as one JSON line (for comparing two versions).
"use strict";
var path = require("path"), fs = require("fs");
var T = require("./cards_boot.js");
var args = process.argv.slice(2), asJson = args.indexOf("--json") >= 0; args = args.filter(function (a) { return a !== "--json"; });
var SRC = args[0] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var CASES = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1264_formula", "cases.json"), "utf8"));
// the sheet every sheet case is worked out in
var GRID = { A1: "3", A2: "=1/0", A3: "5", A4: "=NA()", A5: "10", B1: "1", B2: "0", B3: "1", B4: "0", B5: "1",
  C1: "10.5", C2: "20.25", C3: "apple", C5: "-4.75", D1: "North", D2: "South", D3: "North", D4: "East", D5: "North",
  E1: "100", E2: "200", E3: "300", E4: "400", E5: "500", F1: "=SQRT(-1)", F2: "=\"x\"*1", F3: "=XYZ(1)", F4: "=INDEX(E1:E5,9)", F5: "7",
  G1: "0.1", G2: "0.2", G3: "0.3", G4: "1000000000000", G5: "1000000000001", H1: "1234567.89", H2: "1234567.88", H3: "25000000000001", H4: "25000000000000" };
var w = T.boot(SRC);
setTimeout(function () {
  var L = w.Lantern, F = L && L.formula;
  if (!F || typeof F.evaluate !== "function") { console.log("FAIL no Lantern.formula.evaluate"); console.log("1 REVIEW FORMULA 1264 FAILURES"); process.exit(1); }
  function chat(s) { try { return F.evaluate(s, {}); } catch (e) { return "ERR" + (e && e.code ? " " + e.code : ""); } }
  var inp = {}, at = {};
  for (var k in GRID) inp[k] = GRID[k];
  var n = 0;
  CASES.forEach(function (c, i) { if (c.context === "sheet") { n++; at[i] = "Z" + n; inp["Z" + n] = c.input; } });
  var t0 = Date.now(), res = {};
  try { res = L.sheetDocs.compute(inp); } catch (e) { console.log("FAIL sheetDocs.compute threw " + e.message); }
  var sheetMs = Date.now() - t0;
  function why(got, x) {
    if ("err" in x) {
      var isErr = typeof got === "string" && (/^ERR/.test(got) || /^#/.test(got));
      if (!isErr) return "not an error";
      if (x.err !== "ANY" && got !== x.err && got !== "ERR " + x.err) return "another error";
      return null;
    }
    if ("text" in x) return got === x.text ? null : "other text";
    if ("exact" in x) return got === x.exact ? null : "not exactly " + x.exact;
    if (typeof got !== "number" || !isFinite(got)) return "not a number";
    if (Math.abs(got - x.num) > x.tol) return "off by " + Math.abs(got - x.num) + " (tolerance " + x.tol + ")";
    if (x.nonzero && got === 0) return "a real difference made 0";
    if ("display" in x && L.fmtNum(got) !== x.display) return "shows " + L.fmtNum(got) + ", not " + x.display;
    if ("places" in x && Number(got.toFixed(x.places)) !== got) return "carries more than " + x.places + " places";
    return null;
  }
  var fails = 0, passes = 0, mem = 0, owedStill = 0, owedRight = [];
  CASES.forEach(function (c, i) {
    var t = Date.now(), got = c.context === "sheet" ? res[at[i]] : chat(c.input), ms = Date.now() - t;
    var bad = why(got, c.expected);
    if (asJson) { console.log(JSON.stringify({ i: i, input: c.input, context: c.context, kind: c.kind, got: typeof got === "number" && !isFinite(got) ? String(got) : got, bad: bad, ms: ms })); return; }
    if (c.owed) {
      // owed: already wrong on 1.24.63 and not mended tonight; run and counted, never fails the replay
      if (bad) owedStill++; else owedRight.push(c.input);
      return;
    }
    if (!bad) { passes++; return; }
    if (c.kind === "memory" || c.kind === "edge") { mem++; console.log((c.kind === "edge" ? "EDGE (beyond 15 digits, not counted) [" : "MEMORY-ONLY disagreement [") + c.context + "] " + c.input + "  got " + JSON.stringify(got) + " (" + c.how_derived + ")"); return; }
    fails++;
    console.log("FAIL [" + c.kind + "][" + c.context + "] " + c.input + "  got " + JSON.stringify(got) + ": " + bad + "  (" + c.how_derived + ")");
  });
  if (asJson) { console.log(JSON.stringify({ sheetMs: sheetMs })); process.exit(0); }
  console.log("\n" + passes + " passed, " + fails + " failed, " + mem + " memory-only disagreements; sheet worked out in " + sheetMs + " ms");
  console.log("owed: " + owedStill + " still wrong, " + owedRight.length + " now right (an owed case is already wrong on 1.24.63, not mended tonight; it does not fail the replay)");
  owedRight.forEach(function (s) { console.log("OWED NOW RIGHT, take out its \"owed\" note in the fixture: " + s); });
  if (fails) { console.log(fails + " REVIEW FORMULA 1264 FAILURES"); process.exit(1); }
  console.log("ALL REVIEW FORMULA 1264 CHECKS PASS");
  process.exit(0);
}, 300);
