// calc_same_as_1263_1264.js -- the guard of two decisions of 2026-12-20 (the calculation fixes of 1.24.64), after two
// tries at a float-dust rule failed review:
//   (a) FORMULA's + and - are exactly 1.24.63's. tests/fixtures/calc_same_as_1263/chains.json holds every chain of +
//       and - among the cases of tests/fixtures/review2_1264_formula/cases.json (7,037) and 5,000 seeded chains of its
//       own (money, decimals, mixed magnitudes, brackets, sheet references), each with the result 1.24.63's page gave
//       it (recorded once by gen_chains.js beside it, from git show 4cacfe6:src/lantern.inner.html). The page under
//       test must give the identical result: the same double (0 and -0 told apart), the same text, the same error.
//   (b) Lantern.fmtNum is 1.24.63's code plus two cases. 1.24.63's own fmtNum, copied from 4cacfe6 as a plain
//       function, is the reference; over 300,000 seeded numbers (seed 20261221) and values that are not numbers:
//         not a number, or outside 1e-6 .. 1e15, or a fraction below 1e5 or from 1e14 up: the reference's text;
//         a whole number below 1e15: String(v) ("0" for -0);
//         a fraction from 1e5 to below 1e14: String(Number(v.toPrecision(15))).
// Runs on src/lantern.inner.html, or the file given as the first argument, or LANTERN_SRC.
// Ends "ALL CALC SAME AS 1263 CHECKS PASS" (exit 0), else "<n> CALC SAME AS 1263 FAILURES" (exit 1).
"use strict";
var path = require("path"), fs = require("fs");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var CH = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "calc_same_as_1263", "chains.json"), "utf8"));
var t0 = Date.now(), w = T.boot(SRC);

// 1.24.63's Lantern.fmtNum, as it stands at 4cacfe6 (src/lantern.inner.html, CORE)
function fmtNum1263(v) {
  if (typeof v !== "number" || !isFinite(v)) return String(v);
  var a = Math.abs(v);
  if (a !== 0 && (a < 1e-6 || a >= 1e15)) return String(Number(v.toPrecision(12)));
  var r = Math.round(v * 1e10) / 1e10;
  return String(r);
}
// the same as enc() and run() in tests/fixtures/calc_same_as_1263/gen_chains.js
function enc(x) {
  if (typeof x === "number") return Object.is(x, -0) ? { n: "-0" } : isFinite(x) ? x : { n: String(x) };
  if (typeof x === "string") return { s: x };
  if (typeof x === "boolean") return { b: x };
  return { o: String(x) };
}
function run(L, c) {
  if (c.context === "sheet") {
    var inp = {}, k; for (k in c.cells || {}) inp[k] = c.cells[k]; inp.Z1 = c.input;
    try { return enc(L.sheetDocs.compute(inp).Z1); } catch (e) { return { t: "THREW " + e.message }; }
  }
  try { return enc(L.formula.evaluate(c.input, {})); } catch (e) { return { t: "ERR " + (e && e.code ? e.code : e && e.message) }; }
}
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

setTimeout(function () {
  var L = w.Lantern, fails = 0, shown = {};
  function fail(tag, msg) { fails++; shown[tag] = (shown[tag] || 0) + 1; if (shown[tag] <= (process.env.SHOW ? 1e9 : 8)) console.log("FAIL [" + tag + "] " + msg); }
  if (!L || !L.formula || !L.sheetDocs || typeof L.fmtNum !== "function") { console.log("FAIL no Lantern.formula, sheetDocs or fmtNum"); console.log("1 CALC SAME AS 1263 FAILURES"); process.exit(1); }

  // (a) chains of + and -
  var ta = Date.now(), aBad = 0, byFam = {};
  CH.cases.forEach(function (c) {
    var got = run(L, c), a = JSON.stringify(got), b = JSON.stringify(c.result);
    if (a === b) return;
    aBad++; byFam[c.family] = (byFam[c.family] || 0) + 1;
    fail("a " + c.family, "[" + c.context + "] " + c.input + (c.cells ? " " + JSON.stringify(c.cells) : "") + "  gives " + a + ", 1.24.63 gave " + b);
  });
  console.log("(a) " + CH.cases.length + " chains of + and - (" + CH.review2_chains + " from review2_1264_formula, " + CH.seeded + " seeded): " + (CH.cases.length - aBad) + " as 1.24.63, " + aBad + " not, in " + (Date.now() - ta) + " ms");
  Object.keys(byFam).forEach(function (f) { console.log("    not as 1.24.63 in " + f + ": " + byFam[f]); });

  // (b) fmtNum
  var f = L.fmtNum, tb = Date.now(), R = mulberry32(20261221), dv = new DataView(new ArrayBuffer(8)), n = 0, bBad = 0;
  var tally = { reference: 0, whole: 0, fifteen: 0, notnumber: 0 };
  function want(v) {
    if (typeof v !== "number" || !isFinite(v)) return [fmtNum1263(v), "reference"];
    var a = Math.abs(v);
    if (a !== 0 && (a < 1e-6 || a >= 1e15)) return [fmtNum1263(v), "reference"];
    if (Math.floor(v) === v) return [Object.is(v, -0) ? "0" : String(v), "whole"];
    if (a >= 1e5 && a < 1e14) return [String(Number(v.toPrecision(15))), "fifteen"];
    return [fmtNum1263(v), "reference"];
  }
  function one(v, how) {
    n++;
    var got, w2 = want(v);
    try { got = f(v); } catch (e) { got = "THREW " + e.message; }
    tally[typeof v === "number" ? w2[1] : "notnumber"]++;
    if (got !== w2[0]) { bBad++; fail("b " + w2[1] + " " + how, "fmtNum(" + (typeof v === "number" ? (Object.is(v, -0) ? "-0" : String(v)) : JSON.stringify(v) + "/" + typeof v) + ") = " + JSON.stringify(got) + ", want " + JSON.stringify(w2[0])); }
  }
  function bits() { dv.setUint32(0, Math.floor(R() * 4294967296)); dv.setUint32(4, Math.floor(R() * 4294967296)); return dv.getFloat64(0); }
  function step(v, k) { dv.setFloat64(0, v); var b = dv.getBigUint64(0); b = k >= 0 ? b + BigInt(k) : b - BigInt(-k); dv.setBigUint64(0, b); return dv.getFloat64(0); }
  function sg(v) { return R() < 0.5 ? -v : v; }
  var i, k, v;
  // values that are not numbers, and the edges
  [NaN, Infinity, -Infinity, -0, 0, 1, -1, 1e-6, -1e-6, 1e15, -1e15, 1e5, 1e14, 1e21, 5e-324, 1.7976931348623157e308,
   Number.MAX_SAFE_INTEGER, 999999999999999, 999999999999999.9, 0.1 + 0.2, 74518.09 + 912940.7, 1000000001,
   "12.50", "-0", "", "abc", null, undefined, true, false, {}, [], [1, 2]].forEach(function (x) { one(x, "listed"); });
  // 1: any bit pattern (every exponent, NaN and Infinity among them)
  for (i = 0; i < 40000; i++) one(bits(), "bits");
  // 2: sizes spread evenly by order from 1e-9 to 1e17, either sign
  for (i = 0; i < 80000; i++) one(sg(Math.pow(10, -9 + R() * 26)), "spread");
  // 3: decimals typed with 1 to 12 places, from a thousandth to 1e15
  for (i = 0; i < 60000; i++) {
    var ip = String(Math.floor(Math.pow(10, R() * 15))), pl = 1 + Math.floor(R() * 12), fr = "";
    for (k = 0; k < pl; k++) fr += Math.floor(R() * 10);
    one(sg(Number(ip + "." + fr) / (R() < 0.2 ? 1000 : 1)), "typed");
  }
  // 4: whole numbers, small and up to and past 2^53
  for (i = 0; i < 30000; i++) { v = Math.floor(Math.pow(10, R() * 17)); one(sg(i % 3 ? v : Math.floor(R() * 1000)), "whole"); }
  // 5: a few ulps either side of each seam, and decimals stepped across them
  var seams = [1e-6, 1e-5, 0.5, 1, 99999.99999, 1e5, 524288, 900000, 1e10, 1e13, 1e14, 1e15, 9007199254740992];
  for (i = 0; i < 40000; i++) {
    var s = seams[i % seams.length];
    v = i % 2 ? step(s, Math.floor(R() * 129) - 64) : s * (1 + (R() - 0.5) * 1e-9);
    one(sg(v), "seam");
  }
  // 6: what a ledger, a bill or a recipe makes: sums of cents, products, percentages, quotients
  for (i = 0; i < 40000; i++) {
    var p = Math.floor(R() * 1e9) / 100, q = Math.floor(R() * 1e7) / 100;
    switch (i % 4) {
      case 0: v = p + q; break;
      case 1: v = p * (Math.floor(R() * 1000) / 100); break;
      case 2: v = p * (Math.floor(R() * 300) / 1000); break;
      default: v = p / (1 + Math.floor(R() * 97));
    }
    one(sg(v), "money");
  }
  // 7: ties at the tenth place below 1e5 (ten places and a 5) (where Math.round(v*1e10) and toFixed(10) part)
  for (i = 0; i < 10000; i++) { v = Number(String(Math.floor(R() * 1e5)) + "." + String(Math.floor(R() * 1e10) + 1e10).slice(1) + "5"); one(sg(v), "tie10"); }
  console.log("(b) " + n + " values through fmtNum (" + tally.reference + " held to 1.24.63's text, " + tally.whole + " whole numbers below 1e15, " + tally.fifteen + " fractions from 1e5 to 1e14, " + tally.notnumber + " not numbers): " + (n - bBad) + " right, " + bBad + " not, in " + (Date.now() - tb) + " ms");
  console.log("\n" + fails + " failed in " + (Date.now() - t0) + " ms");
  if (fails) { console.log(fails + " CALC SAME AS 1263 FAILURES"); process.exit(1); }
  console.log("ALL CALC SAME AS 1263 CHECKS PASS");
  process.exit(0);
}, 300);
