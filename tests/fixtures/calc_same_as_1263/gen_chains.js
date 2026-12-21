// gen_chains.js -- writes chains.json beside it: every chain of + and - among the cases of
// tests/fixtures/review2_1264_formula/cases.json, and 5,000 seeded chains of its own (seed 20261221: money, decimals,
// mixed magnitudes, brackets, sheet references), each with the result the page given gave it. Recorded once, on
// 2026-12-21, from 1.24.63's page (git show 4cacfe6:src/lantern.inner.html > /tmp/old.html):
//   node tests/fixtures/calc_same_as_1263/gen_chains.js /tmp/old.html
// It refuses a page whose Lantern.version is not 1.24.63. tests/calc_same_as_1263_1264.js holds the present source to
// these results (decision (a) of 2026-12-20: FORMULA's + and - are 1.24.63's).
"use strict";
var path = require("path"), fs = require("fs");
var T = require("../../cards_boot.js");
var SRC = process.argv[2];
if (!SRC) { console.log("give 1.24.63's lantern.inner.html"); process.exit(2); }
var R2 = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "review2_1264_formula", "cases.json"), "utf8"));
// a + or - between two operands (after a digit, a closing bracket or a point; never the sign of an exponent, 5E-2)
function isChain(s) { s = s.replace(/^=/, ""); return /(?:[0-9.]|\))\s*[+\-]/.test(s.replace(/([0-9.])[eE][+\-]/g, "$1e")); }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
var R = mulberry32(20261221);
function int(n) { return Math.floor(R() * n); }
function pick(a) { return a[int(a.length)]; }
function dec(maxInt, places) { var s = String(int(maxInt)); if (places > 0) { var f = ""; for (var i = 0; i < places; i++) f += int(10); s += "." + f; } return s; }
function sign() { return R() < 0.5 ? "+" : "-"; }
function money() { return dec(pick([10, 100, 1000, 1e5, 1e7, 1e9]), pick([2, 2, 2, 1, 0])); }
function chainOf(terms) { var s = terms[0]; for (var i = 1; i < terms.length; i++) s += sign() + terms[i]; return s; }
var mine = [];
// money: totals and parts, and a total less its parts in another order (often exactly 0)
for (var i = 0; i < 1200; i++) {
  if (i % 3 === 0) {
    var parts = [], n = 2 + int(8); for (var k = 0; k < n; k++) parts.push(money());
    var tot = parts.reduce(function (a, p) { return a + BigInt(p.replace(".", "").padEnd(p.indexOf(".") < 0 ? p.length + 2 : p.indexOf(".") + 3, "0").replace(/^0+(?=\d)/, "")); }, 0n);
    var ts = tot.toString().padStart(3, "0"); ts = ts.slice(0, -2) + "." + ts.slice(-2);
    var order = parts.slice().sort(function () { return R() - 0.5; });
    mine.push({ family: "money-total-less-parts", context: "chat", input: ts + "-" + order.join("-") });
  } else { var m = []; n = 2 + int(11); for (k = 0; k < n; k++) m.push(money()); mine.push({ family: "money", context: "chat", input: chainOf(m) }); }
}
// decimals of 1 to 15 places at sizes from a thousandth to a thousand
for (i = 0; i < 1000; i++) { var d = []; n = 2 + int(6); for (k = 0; k < n; k++) d.push(dec(pick([1, 10, 1000]), 1 + int(15))); mine.push({ family: "decimals", context: "chat", input: chainOf(d) }); }
// mixed magnitudes, written plain and in E notation, with cancellations
for (i = 0; i < 1000; i++) {
  var x = []; n = 2 + int(5);
  for (k = 0; k < n; k++) { var e = int(25) - 9; x.push(R() < 0.5 ? (1 + int(999999)) + "E" + e : String(Number(((1 + int(99999)) * Math.pow(10, e - 4)).toPrecision(6)))); }
  if (R() < 0.4) { var y = x.slice(); x = x.map(function (t) { return t; }); mine.push({ family: "magnitudes-cancel", context: "chat", input: y.join("+") + "-" + y.slice().sort(function () { return R() - 0.5; }).join("-") }); }
  else mine.push({ family: "magnitudes", context: "chat", input: chainOf(x) });
}
// brackets and unary signs
for (i = 0; i < 800; i++) {
  var a1 = money(), b1 = dec(1000, 1 + int(6)), c1 = money(), d1 = dec(100, int(4)), e1 = dec(1e6, 2);
  mine.push({ family: "brackets", context: "chat", input: pick([
    a1 + "-(" + b1 + "-" + c1 + ")+(" + d1 + "+" + e1 + ")",
    "-" + a1 + "+" + b1 + "-(" + c1 + ")",
    "(" + a1 + "+" + b1 + ")-(" + a1 + "+" + b1 + ")",
    a1 + "-(" + b1 + "+(" + c1 + "-" + d1 + "))-" + e1,
    "((" + a1 + "-" + b1 + ")-" + c1 + ")+" + d1,
    a1 + "+-" + b1 + "--" + c1,
    "(" + a1 + ")-(" + b1 + ")-(" + c1 + ")+(" + d1 + ")"]) });
}
// sheet references: cells of amounts and decimals, a chain over them (sometimes with a number typed in the chain)
for (i = 0; i < 1000; i++) {
  var cells = {}, nc = 2 + int(7), refs = [];
  for (k = 1; k <= nc; k++) { cells["A" + k] = R() < 0.7 ? money() : dec(1e5, 1 + int(9)); refs.push("A" + k); }
  var f = refs[0]; for (k = 1; k < refs.length; k++) f += sign() + (R() < 0.15 ? "(" + refs[k] + sign() + money() + ")" : refs[k]);
  if (R() < 0.2) f += sign() + dec(100, 2);
  mine.push({ family: "sheet-ref", context: "sheet", cells: cells, input: "=" + f });
}
var w = T.boot(SRC), L = w.Lantern;
setTimeout(function () {
  if (!L || L.version !== "1.24.63") { console.log("this page is " + (L && L.version) + ", not 1.24.63: nothing written"); process.exit(1); }
  // the same as run() and enc() in tests/calc_same_as_1263_1264.js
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
  var out = [];
  R2.forEach(function (c, i) {
    if (!isChain(c.input)) return;
    out.push({ from: "review2_1264_formula/cases.json #" + i, family: c.family, context: c.context, cells: c.cells, input: c.input, result: run(L, c) });
  });
  var nR2 = out.length;
  mine.forEach(function (c) { out.push({ from: "seeded", family: c.family, context: c.context, cells: c.cells, input: c.input, result: run(L, c) }); });
  fs.writeFileSync(path.join(__dirname, "chains.json"), JSON.stringify({
    recorded_from: "1.24.63 (git show 4cacfe6:src/lantern.inner.html), 2026-12-21, by gen_chains.js",
    review2_chains: nR2, seeded: mine.length, cases: out }, null, 0).replace(/\},\{"from"/g, "},\n{\"from\"") + "\n");
  console.log(nR2 + " chains from review2_1264_formula and " + mine.length + " seeded, recorded from " + L.version);
  process.exit(0);
}, 300);
