// calc_money_1264.js -- the acceptance check of order m1 (2026-12-20, the calculation fixes of 1.25.0 brought in as
// reviewed orders: agent/orders/2026-12-20-calc/PLAN.md). The Invoice tile, driven as a person does:
//   - a line's total is quantity times unit price rounded ONCE to the cent, half away from zero, on the decimal as
//     typed (1 x 1.005 is 1.01, as Excel's ROUND(1.005,2) and Lantern's own ROUND give it; 1.24.63 showed 1, because
//     1.005 * 100 is 100.49999999999999 in binary);
//   - the invoice's TOTAL is the sum of the line totals as shown (two lines of 0.01 make 0.02: 1.24.63 summed the
//     unrounded products and showed a total of 0.01 under two lines of 0.01);
//   - the same in the library's list, and in the printout, whose unit price is the price as entered (1.24.63 printed a
//     unit price of 0.335 as 0.34 above a line of 3 x 0.335 = 1.01).
// Expected values: Python's decimal, (Decimal(q) * Decimal(p)).quantize(Decimal("0.01"), ROUND_HALF_UP), summed.
// Amounts are kept below 100,000 so that Lantern.fmtNum's own fault (order c1) does not enter here.
// Runs on src/lantern.inner.html, or the file given as the first argument, or LANTERN_SRC.
// Ends "ALL CALC MONEY 1264 CHECKS PASS" (exit 0), else "<n> CALC MONEY 1264 FAILURES" (exit 1).
"use strict";
var path = require("path");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var w = T.boot(SRC), d = w.document;
w.print = function () {};
var fails = 0, passes = 0, faultsFailed = 0;
function row(kind, name, ok, info) {
  if (ok) { passes++; console.log("ok   [" + kind + "] " + name); }
  else { fails++; if (kind === "fault") faultsFailed++; console.log("FAIL [" + kind + "] " + name + "  " + info); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function fire(el, t) { var e = d.createEvent("Event"); e.initEvent(t, true, true); el.dispatchEvent(e); }
function go(h) { w.location.hash = h; fire(w, "hashchange"); }
function cents(s) { var m = String(s).replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? Math.round(Number(m[0]) * 100) : NaN; }
// [kind, name, lines [q, p], line totals in cents, total in cents]
var INV = [
  ["fault", "1 x 1.005 and 3 x 0.335", [["1", "1.005"], ["3", "0.335"]], [101, 101], 202],
  ["fault", "two lines of 1 x 0.005", [["1", "0.005"], ["1", "0.005"]], [1, 1], 2],
  ["fault", "a credit of 1 x -1.005 and 1 x 5", [["1", "-1.005"], ["1", "5"]], [-101, 500], 399],
  ["guard", "2 x 12.5, 1 x 0.1, 1 x 0.2", [["2", "12.5"], ["1", "0.1"], ["1", "0.2"]], [2500, 10, 20], 2530],
  ["guard", "7 x 19.99 and 0.5 x 3.333", [["7", "19.99"], ["0.5", "3.333"]], [13993, 167], 14160],
];
setTimeout(async function () {
  var L = w.Lantern;
  if (!L || !L.store || !L.apps || !L.apps.invoice) { console.log("FAIL no invoice app"); console.log("1 CALC MONEY 1264 FAILURES"); process.exit(1); }
  var col = L.store.collection("invoice.docs");
  INV.forEach(function (v, i) {
    col.put({ id: "calc" + i, num: 900 + i, date: "2026-12-20", customer: "Test " + i, cdetails: "",
      items: v[2].map(function (l, k) { return { d: "Item " + k, q: l[0], p: l[1] }; }) });
  });
  go("invoice"); await sleep(80);
  for (var i = 0; i < INV.length; i++) {
    var v = INV[i], kind = v[0];
    // the library's list: "#90i -- Test i" then "date . total X"
    var items = Array.prototype.slice.call(d.querySelectorAll(".item"));
    var it = items.filter(function (x) { return x.textContent.indexOf("Test " + i) >= 0; })[0];
    var listTotal = it ? cents((it.textContent.match(/total\s+(-?[\d.,]+)/) || [])[1]) : NaN;
    row(kind, v[1] + ": the library's total is " + v[4] / 100, listTotal === v[4], "shown " + (it ? JSON.stringify(it.textContent.slice(0, 80)) : "no item"));
    // the editor
    var grow = it && it.querySelector(".grow");
    if (!grow) continue;
    grow.click(); await sleep(30);
    var tds = Array.prototype.slice.call(d.querySelectorAll("table.data tbody tr")).map(function (tr) { return tr.querySelectorAll("td")[3]; });
    var lines = tds.map(function (td) { return td ? cents(td.textContent) : NaN; });
    row(kind, v[1] + ": line totals " + v[3].map(function (c) { return c / 100; }).join(", "), JSON.stringify(lines) === JSON.stringify(v[3]), "shown " + JSON.stringify(tds.map(function (td) { return td && td.textContent; })));
    var tot = Array.prototype.slice.call(d.querySelectorAll(".totals")).map(function (x) { return x.textContent; }).filter(function (t) { return /TOTAL/.test(t); })[0] || "";
    row(kind, v[1] + ": TOTAL " + v[4] / 100, cents(tot) === v[4], "shown " + JSON.stringify(tot));
    // the printout
    var pb = Array.prototype.slice.call(d.querySelectorAll("button")).filter(function (b) { return /Print/.test(b.textContent); })[0];
    if (pb) {
      pb.click(); await sleep(30);
      var area = d.querySelector(".print-area");
      var prow = area ? Array.prototype.slice.call(area.querySelectorAll("tbody tr")) : [];
      var plines = prow.map(function (tr) { var c = tr.querySelectorAll("td"); return c.length > 3 ? cents(c[3].textContent) : NaN; });
      var pprice = prow.map(function (tr) { var c = tr.querySelectorAll("td"); return c.length > 2 ? c[2].textContent.trim() : ""; });
      var ptot = area ? cents(((area.textContent.match(/TOTAL:\s*(-?[\d.,]+)/) || [])[1])) : NaN;
      row(kind, v[1] + ": printed lines and TOTAL", JSON.stringify(plines) === JSON.stringify(v[3]) && ptot === v[4], "printed " + JSON.stringify([plines, ptot]));
      var wantPrice = v[2].map(function (l) { return l[1]; });
      var priceKind = v[2].some(function (l) { return /\.\d{3}/.test(l[1]); }) ? "fault" : "guard";
      row(priceKind, v[1] + ": printed unit prices as entered " + wantPrice.join(", "), JSON.stringify(pprice.map(Number)) === JSON.stringify(wantPrice.map(Number)), "printed " + JSON.stringify(pprice));
      var close = Array.prototype.slice.call(d.querySelectorAll(".guide-overlay button")).filter(function (b) { return /Close/.test(b.textContent); })[0];
      if (close) close.click();
      Array.prototype.slice.call(d.querySelectorAll(".guide-overlay")).forEach(function (o) { if (o.parentNode) o.parentNode.removeChild(o); });
    }
    var back = Array.prototype.slice.call(d.querySelectorAll("button")).filter(function (b) { return /Invoices/.test(b.textContent); })[0];
    if (back) { back.click(); await sleep(20); }
  }
  console.log("\n" + passes + " passed, " + fails + " failed (" + faultsFailed + " of them fault cases)");
  if (fails) { console.log(fails + " CALC MONEY 1264 FAILURES"); process.exit(1); }
  console.log("ALL CALC MONEY 1264 CHECKS PASS");
  process.exit(0);
}, 300);
