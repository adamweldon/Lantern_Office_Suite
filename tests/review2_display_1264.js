// review2_display_1264.js -- the second reviewer's replay of Lantern.fmtNum (CORE, 1.25.0, 2026-12-20), written by a
// reviewer who did not write the change nor see the first review at work. tests/fixtures/review2_1264_display/:
// gen.py made 308,498 doubles (seed in the file) as sums, products, percentages, divisions, typed literals and steps
// across the seams 1e-6, 1e5, 524288, 1e13, 1e14, 1e15 would make them; ref.py says what a person means by each
// (the decimal meant where known, else Python's repr, to 10 places half away from zero, and between 1e5 and 1e14 to
// 15 significant digits); build_cases.py kept 10,599 of them in cases.json with what 1.24.63 showed. Each is replayed:
//   guard  right on the reviewed source: must stay right;
//   fault  wrong on the reviewed source: fails until mended;
//   fault + "accepted"  16-17 digits between 1e5 and 1e14 cut to 15 (tonight's accepted cost): counted, not failing;
//   fault + "owed"      wrong the same way on 1.24.63: counted, not failing.
//   a case listed in owed_1264.json (index and input) was shown with 1.24.63's identical text when both were run on
//   2026-12-21 (stored, never worked out here; decision (b) keeps 1.24.63's text for a fraction below 1e5 or from 1e14
//   up): owed. A listed index whose input no longer matches fails.
// Then every seam group: a larger number never shows as a smaller text; no "-0"; no exponent from 1e-6 to 1e21.
//   node tests/review2_display_1264.js [inner html]
// Ends "ALL REVIEW2 DISPLAY 1264 CHECKS PASS" (exit 0), else "<n> REVIEW2 DISPLAY 1264 FAILURES" (exit 1).
"use strict";
var path = require("path"), fs = require("fs");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1264_display", "cases.json"), "utf8"));
var OWEDF = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1264_display", "owed_1264.json"), "utf8")), OWED = {}, owedBad = [];
OWEDF.groups.forEach(function (g) { g.cases.forEach(function (p) { if (!FX.cases[p[0]] || FX.cases[p[0]].input !== p[1]) owedBad.push(p); else OWED[p[0]] = 1; }); });
var w = T.boot(SRC), L = w.Lantern;
if (!L || typeof L.fmtNum !== "function") { console.log("FAIL no Lantern.fmtNum"); console.log("1 REVIEW2 DISPLAY 1264 FAILURES"); process.exit(1); }
var f = L.fmtNum, fails = 0, passes = 0, shown = {}, cnt = { owedStill: 0, owedRight: 0, accStill: 0, accRight: 0 }, t0 = Date.now();
owedBad.forEach(function (p) { fail("owed list", "owed_1264.json lists case " + p[0] + " as " + p[1] + ", which is not that case"); });
function fail(tag, msg) { fails++; shown[tag] = (shown[tag] || 0) + 1; if (shown[tag] <= 6) console.log("FAIL [" + tag + "] " + msg); }
// a decimal text compared as a number without float: sign, digits, point (JS exponent form allowed for the outer ranges)
function cmpDec(a, b) {
  function norm(s) {
    var m = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(s); if (!m) return null;
    var dig = (m[2] + (m[3] || "")).replace(/^0+/, ""), ex = (+m[4] || 0) - (m[3] || "").length;
    if (!dig) return { s: 0, d: "", e: 0 };
    var tz = /0*$/.exec(dig)[0].length; dig = dig.slice(0, dig.length - tz); ex += tz;
    return { s: m[1] ? -1 : 1, d: dig, e: ex };
  }
  var x = norm(a), y = norm(b); if (!x || !y) return NaN;
  function sgn(z) { return z.d ? z.s : 0; }
  if (sgn(x) !== sgn(y)) return sgn(x) < sgn(y) ? -1 : 1;
  if (!x.d) return 0;
  var mag = function (z) { return z.d.length + z.e; }, r;
  if (mag(x) !== mag(y)) r = mag(x) < mag(y) ? -1 : 1;
  else { var n = Math.max(x.d.length, y.d.length), xd = (x.d + new Array(n + 1).join("0")).slice(0, n), yd = (y.d + new Array(n + 1).join("0")).slice(0, n); r = xd < yd ? -1 : xd > yd ? 1 : 0; }
  return x.s < 0 ? -r : r;
}
FX.cases.forEach(function (c, ci) {
  var v = Number(c.input), got;
  try { got = f(v); } catch (e) { got = "THREW " + e.message; }
  var ok = got === c.expected || (c.also !== undefined && got === c.also);
  if (c.owed || OWED[ci]) { if (ok) cnt.owedRight++; else cnt.owedStill++; return; }
  if (c.accepted) { if (ok) cnt.accRight++; else cnt.accStill++; return; }
  if (ok) passes++; else fail(c.kind + " " + c.gen, "fmtNum(" + c.input + ") got " + JSON.stringify(got) + ", want " + JSON.stringify(c.expected) + " (" + c.how_derived + "; 1.24.63 showed " + JSON.stringify(c["shown_1.24.63"]) + ")");
  var a = Math.abs(v);
  if (/^-0(\.0*)?$/.test(got)) fail("no -0", "fmtNum(" + c.input + ") = " + got);
  if (a >= 1e-6 && a < 1e21 && /e/.test(got)) fail("no exponent", "fmtNum(" + c.input + ") = " + got);
});
var pairs = 0;
Object.keys(FX.monotone_groups).forEach(function (g) {
  var xs = FX.monotone_groups[g], prev = null, pv = null;
  xs.forEach(function (s) {
    var v = Number(s), t = f(v);
    if (prev !== null && v > pv) { pairs++; var r = cmpDec(t, prev); if (!(r >= 0)) fail("monotone " + g, "fmtNum(" + s + ") = " + t + " is below fmtNum(" + pv + ") = " + prev); else passes++; }
    prev = t; pv = v;
  });
});
[[-0, "0"], [0, "0"], [NaN, "NaN"], [Infinity, "Infinity"], [-Infinity, "-Infinity"], ["12.50", "12.50"], [null, "null"]].forEach(function (p) {
  var got = f(p[0]); if (got === p[1]) passes++; else fail("guard special", "fmtNum(" + String(p[0]) + ") got " + got + ", want " + p[1]);
});
// the Ledger end to end (fault): 338 sales of 19.99 add up, in IEEE doubles, to 6756.61999999995 (Python: sum of
// 338 x 19.99 in floats); the cents meant are 6756.62, which 1.24.63 showed; ten places of the double show 6756.6199999999.
var E = []; for (var k = 0; k < 338; k++) E.push({ id: "s" + k, date: "2026-01-02", desc: "Sale", kind: "in", amount: "19.99" });
try {
  L.store.set("ledger.entries", E); w.location.hash = "ledger";
  var ev = w.document.createEvent("Event"); ev.initEvent("hashchange", true, true); w.dispatchEvent(ev);
} catch (e) { fail("fault ledger", "could not open the Ledger: " + e.message); }
setTimeout(function () {
var tot = w.document.querySelector(".totals"), bal = ((tot ? tot.textContent : "").match(/Balance: (\S+)/) || [])[1] || "";
if (bal === "6756.62") passes++; else fail("fault ledger", "338 sales of 19.99: Balance shown " + JSON.stringify(bal) + ", want \"6756.62\" (1.24.63 showed 6756.62)");
console.log("\n" + FX.cases.length + " cases and " + pairs + " seam pairs in " + (Date.now() - t0) + " ms: " + passes + " checks passed, " + fails + " failed");
console.log("owed (wrong on 1.24.63 too): " + cnt.owedStill + " still wrong, " + cnt.owedRight + " now right; accepted (16-17 digits cut to 15, or 16 typed below 1e5): " + cnt.accStill + " as accepted, " + cnt.accRight + " right");
OWEDF.groups.forEach(function (g) { console.log("  owed_1264.json, " + g.cases.length + ": " + g.reason); });
if (fails) { console.log(fails + " REVIEW2 DISPLAY 1264 FAILURES"); process.exit(1); }
console.log("ALL REVIEW2 DISPLAY 1264 CHECKS PASS"); process.exit(0);
}, 150);
