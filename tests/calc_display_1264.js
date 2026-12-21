// calc_display_1264.js -- the acceptance check of order c1 (2026-12-20, the calculation fixes of 1.25.0 brought in as
// reviewed orders: agent/orders/2026-12-20-calc/PLAN.md). Lantern.fmtNum (CORE), which nearly every tile, Chat and
// the calculator show numbers through, kept a number to 10 places as Math.round(v * 1e10) / 1e10. From about 900,000
// up, v * 1e10 passes 2^53 and is no longer a whole number exactly, so the division brings back float noise:
// 1000000001 showed as 1000000000.9999999 and a ledger balance of 426922.34 as 426922.3400000001 (a scratch count of
// 200,000 random whole numbers from 100,000 to 1e9 found 7,681 shown wrong; of 200,000 random amounts in cents below
// 1e8, 29). The rule held here: a number that is exactly a decimal of at most 10 places is shown as that decimal (the
// shortest decimal that reads back as the same double: Python's repr, JavaScript's String), and the float noise of
// small decimals is still trimmed (0.1+0.2 shows 0.3). Very small and very large numbers keep 12 significant digits
// as before (1.16.0). Then one tile end to end: the Ledger's balance line.
// Runs on src/lantern.inner.html, or the file given as the first argument, or LANTERN_SRC.
// Ends "ALL CALC DISPLAY 1264 CHECKS PASS" (exit 0), else "<n> CALC DISPLAY 1264 FAILURES" (exit 1).
"use strict";
var path = require("path");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var w = T.boot(SRC);
var fails = 0, passes = 0, faultsFailed = 0;
function row(kind, name, got, want, how) {
  if (got === want) { passes++; console.log("ok   [" + kind + "] " + name + " -> " + got); }
  else { fails++; if (kind === "fault") faultsFailed++; console.log("FAIL [" + kind + "] " + name + "  got " + JSON.stringify(got) + ", want " + JSON.stringify(want) + "  (" + how + ")"); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
setTimeout(async function () {
  var L = w.Lantern;
  if (!L || typeof L.fmtNum !== "function") { console.log("FAIL no Lantern.fmtNum"); console.log("1 CALC DISPLAY 1264 FAILURES"); process.exit(1); }
  var f = L.fmtNum;
  // [kind, value, shown, how]
  var C = [
    ["fault", 1000000001, "1000000001", "a whole number below 2^53 is held exactly; its decimal is 1000000001"],
    ["fault", 999999999, "999999999", "exact whole number"],
    ["fault", 1000000007, "1000000007", "exact whole number"],
    ["fault", 957867703, "957867703", "exact whole number (one of the scratch count's)"],
    ["fault", 962354785, "962354785", "exact whole number"],
    ["fault", -1000000001, "-1000000001", "exact whole number, negative"],
    ["fault", 426922.34, "426922.34", "an amount in cents: Python repr(426922.34) = '426922.34'"],
    ["fault", 273141.84, "273141.84", "repr(273141.84) = '273141.84'"],
    ["fault", 314477.84, "314477.84", "repr(314477.84) = '314477.84'"],
    ["fault", 274680.28, "274680.28", "repr(274680.28) = '274680.28'"],
    ["guard", 1234567.89, "1234567.89", "repr: '1234567.89'"],
    ["guard", 9999999.99, "9999999.99", "repr: '9999999.99'"],
    ["guard", 123456789.12, "123456789.12", "repr: '123456789.12'"],
    ["guard", 1000000000, "1000000000", "exact"],
    ["fault", 123456789012345, "123456789012345", "15 digits, exact, below 1e15 (1.24.63 shows 123456789012345.02)"],
    ["guard", 0.1 + 0.2, "0.3", "0.30000000000000004 to 10 places is 0.3 (the noise is trimmed, as before)"],
    ["guard", -0.1 - 0.2, "-0.3", "the same, negative"],
    ["guard", 1 / 3, "0.3333333333", "one third to 10 places"],
    ["guard", 2 / 3, "0.6666666667", "two thirds to 10 places, the last rounded up"],
    ["guard", 100 - 99.99, "0.01", "0.010000000000005116 to 10 places"],
    ["guard", 1234.5, "1234.5", "exact"],
    ["guard", 0, "0", "zero"],
    ["guard", 6.62607015e-34 * 2, "1.32521403e-33", "below 1e-6: 12 significant digits (tests/calc_audit.js holds this)"],
    ["guard", 1.380649e-23 * 300, "4.141947e-21", "12 significant digits (calc_audit.js)"],
    ["guard", 1e300, "1e+300", "1e15 and above: 12 significant digits (calc_audit.js)"],
    ["guard", 1 / 123456789, "8.10000007371e-9", "12 significant digits (calc_audit.js)"],
    ["guard", 1e15, "1000000000000000", "1e15 and above: String(Number(v.toPrecision(12))), which JavaScript writes out in full below 1e21"],
    ["guard", 5e-7, "5e-7", "12 significant digits"],
    ["guard", 0.000001, "0.000001", "1e-6 is not below 1e-6: to 10 places"],
    ["guard", NaN, "NaN", "not a number: as String gives it"],
    ["guard", Infinity, "Infinity", "as String gives it"],
  ];
  C.forEach(function (c) { var got; try { got = f(c[1]); } catch (e) { got = "THREW " + e.message; } row(c[0], "fmtNum(" + String(c[1]) + ")", got, c[2], c[3]); });
  row("guard", "fmtNum(\"abc\")", f("abc"), "abc", "a string is given back as it is");

  // the Ledger end to end: one sale of 426922.34 and one of 0.01; the balance line is the sum, 426922.35
  // (Python: 426922.34 + 0.01 = 426922.35000000003, to 10 places 426922.35)
  try {
    if (L.store && L.apps && L.apps.ledger) {
      L.store.set("ledger.entries", [
        { id: "a1", date: "2026-01-02", desc: "Sale", kind: "in", amount: "426922.34" },
        { id: "a2", date: "2026-01-03", desc: "Sale", kind: "in", amount: "0.01" },
      ]);
      w.location.hash = "ledger";
      var e = w.document.createEvent("Event"); e.initEvent("hashchange", true, true); w.dispatchEvent(e);
      await sleep(80);
      var tot = w.document.querySelector(".totals");
      var text = tot ? tot.textContent : "";
      var bal = (text.match(/Balance: (\S+)/) || [])[1] || "";
      row("fault", "Ledger balance of 426922.34 + 0.01", bal, "426922.35", "426922.34 + 0.01 = 426922.35000000003 in IEEE, shown to 10 places");
      var rows = w.document.querySelectorAll("table.data tbody tr");
      var first = rows.length ? rows[0].querySelectorAll("td")[4].textContent : "";
      row("fault", "Ledger running balance after the first sale", first, "426922.34", "the balance after one sale is the sale");
    } else { row("fault", "Ledger app present", false, true, "the ledger app is registered"); }
  } catch (x) { row("fault", "Ledger end to end", "THREW " + x.message, "426922.35", ""); }

  console.log("\n" + passes + " passed, " + fails + " failed (" + faultsFailed + " of them fault cases)");
  if (fails) { console.log(fails + " CALC DISPLAY 1264 FAILURES"); process.exit(1); }
  console.log("ALL CALC DISPLAY 1264 CHECKS PASS");
  process.exit(0);
}, 300);
