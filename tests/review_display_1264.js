// review_display_1264.js -- a reviewer's replay of Lantern.fmtNum (CORE) for the change of 1.24.64 (2026-12-20):
// a number shown as its decimal without float dust. Written by a reviewer who did not write the change.
//   1  every input of the 144,000 (tests/fixtures/review_1264_display/gen.js, seed 20261220) whose text 1.24.63 and
//      the new code differ, where the reference has at most 15 significant digits: the new text must be the reference
//      (ref.py: Python's Decimal of the double rounded half away from zero to 10 places, shortest text of that double);
//   2  values that are not numbers, -0, Infinity: as String gives them;
//   3  sums of two amounts in cents, as a ledger adds them: shown as the cents (fault while float dust shows:
//      74518.09 + 912940.7 shows 987458.7899999999 on the new code; 1.24.63 showed 987458.79);
//   4  the same kind of sums below 1e5, where both show the cents (guard).
// A case listed in tests/fixtures/review_1264_display/owed_1264.json gives 1.24.63's own text (found by running both on
// 2026-12-21, stored, never worked out here): decision (b) keeps 1.24.63's text for a fraction below 1e5. It is run and
// counted as owed ("owed: N still wrong, M now right") and does not fail.
// Ends "ALL REVIEW DISPLAY 1264 CHECKS PASS" (exit 0), else "<n> REVIEW DISPLAY 1264 FAILURES" (exit 1).
"use strict";
var path = require("path"), fs = require("fs");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var FX = path.join(__dirname, "fixtures", "review_1264_display");
var OWED = JSON.parse(fs.readFileSync(path.join(FX, "owed_1264.json"), "utf8")), OWEDBITS = {};
OWED.differing_bits.forEach(function (b) { OWEDBITS[b] = 1; });
var w = T.boot(SRC);
var fails = 0, passes = 0, faults = 0, shown = {}, owedStill = 0, owedRight = [];
function row(group, kind, name, got, want, how) {
  if (kind === "owed") { if (got === want) owedRight.push(group + ": " + name); else owedStill++; return; } // wrong on 1.24.63 too, not mended tonight: counted, never failing
  if (got === want) { passes++; return; }
  fails++; if (kind === "fault") faults++;
  shown[group] = (shown[group] || 0) + 1;
  if (shown[group] <= 12) console.log("FAIL [" + kind + "] " + group + ": " + name + "  got " + JSON.stringify(got) + ", want " + JSON.stringify(want) + (how ? "  (" + how + ")" : ""));
}
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
setTimeout(function () {
  var L = w.Lantern;
  if (!L || typeof L.fmtNum !== "function") { console.log("FAIL no Lantern.fmtNum"); console.log("1 REVIEW DISPLAY 1264 FAILURES"); process.exit(1); }
  var f = L.fmtNum, dv = new DataView(new ArrayBuffer(8)), t0 = Date.now(), before;
  // 1
  before = fails;
  var D = JSON.parse(fs.readFileSync(path.join(FX, "differing_inputs.json"), "utf8")), n1 = 0;
  D.differing.forEach(function (d) {
    if (!d.sure) return;
    dv.setBigUint64(0, BigInt("0x" + d.bits)); n1++;
    row("differing", OWEDBITS[d.bits] ? "owed" : "guard", d.kind + " " + d.input, f(dv.getFloat64(0)), d.expected, "10 places of the double, Python decimal");
  });
  console.log("1  " + n1 + " differing inputs checked, " + (fails - before) + " wrong");
  // 2
  before = fails;
  [[NaN, "NaN"], [Infinity, "Infinity"], [-Infinity, "-Infinity"], [-0, "0"], [0, "0"], ["abc", "abc"], ["-0", "-0"], ["", ""],
   [null, "null"], [undefined, "undefined"], [true, "true"], [-1e-7, "-1e-7"], [1e21, "1e+21"], [0.000001, "0.000001"],
   [-0.00048828125, "-0.0004882813"], [0.00048828125, "0.0004882813"], [1e-6 - 1e-22, "0.000001"], [999999999999999.9, "999999999999999.9"]
  ].forEach(function (c) { row("special", OWED.special.indexOf(String(c[0]) + "/" + typeof c[0]) >= 0 ? "owed" : "guard", String(c[0]) + "/" + typeof c[0], f(c[0]), c[1], "as String, or the decimal"); });
  console.log("2  specials, " + (fails - before) + " wrong");
  // 3 listed sums, then random sums (seed 7) of two amounts below 1e6
  before = fails;
  var M = JSON.parse(fs.readFileSync(path.join(FX, "money_sums.json"), "utf8")).cases;
  M.forEach(function (c) { row("cents listed", c.owed ? "owed" : "fault", c.input, f(c.a_cents / 100 + c.b_cents / 100), c.expected, c.how_derived); });
  var R = mulberry32(7), n3 = 0, b3 = fails;
  for (var i = 0; i < 20000; i++) {
    var a = Math.floor(R() * 1e8), b = Math.floor(R() * 1e8); n3++;
    row("cents random", "fault", (a / 100) + " + " + (b / 100), f(a / 100 + b / 100), String((a + b) / 100), "worked in whole cents");
  }
  console.log("3  " + (M.length + n3) + " sums of cents, " + (fails - before) + " wrong (" + (fails - b3) + " of the " + n3 + " random)");
  // 4
  before = fails;
  var R4 = mulberry32(11);
  for (i = 0; i < 5000; i++) {
    var p = Math.floor(R4() * 5e6), q = Math.floor(R4() * 5e6);
    row("cents small", "guard", (p / 100) + " + " + (q / 100), f(p / 100 + q / 100), String((p + q) / 100), "worked in whole cents");
  }
  console.log("4  5000 sums below 1e5, " + (fails - before) + " wrong");
  console.log("\n" + passes + " passed, " + fails + " failed (" + faults + " of them fault cases), " + (Date.now() - t0) + " ms");
  console.log("owed: " + owedStill + " still wrong, " + owedRight.length + " now right (an owed case is already wrong on 1.24.63, not mended tonight; it does not fail the replay; owed_1264.json: " + OWED.reason + ")");
  owedRight.forEach(function (s) { console.log("OWED NOW RIGHT, take out its \"owed\" note in the fixture: " + s); });
  if (fails) { console.log(fails + " REVIEW DISPLAY 1264 FAILURES"); process.exit(1); }
  console.log("ALL REVIEW DISPLAY 1264 CHECKS PASS");
  process.exit(0);
}, 300);
