// calc_physics_1264.js -- the acceptance check of order p1 (2026-12-20, the calculation fixes of 1.25.0 brought in as
// reviewed orders: agent/orders/2026-12-20-calc/PLAN.md). PHYSICS_REL's relativistic kinetic energy, KE = (gamma-1) m c^2,
// subtracted two nearly equal numbers: at everyday speeds gamma rounds to 1 (at 1 m/s gamma - 1 is 5.6e-18, below the
// spacing of doubles near 1), so the Physics tile said a 1 kg mass at 1 m/s has 0 J (it has 0.5 J), a 1200 kg car at
// 25 m/s 383,162 J (it has 375,000 J), and could not find a speed or a mass back from an everyday energy. RELKE in
// PHYSICS_CELLS has worked gamma - 1 as b2 / (s (1 + s)) since 1.24.5 (b2 = v^2/c^2, s = sqrt(1 - b2)); this holds the
// tile's formula to the same. Expected values: Python's decimal at 60 digits, gamma = 1/sqrt(1 - v^2/c^2), c = 299792458.
// Speeds near c, where 1.24.63 was right, are guards. Only Lantern.physicsFormulas (the formula's own solve) is used.
// Runs on src/lantern.inner.html, or the file given as the first argument, or LANTERN_SRC.
// Ends "ALL CALC PHYSICS 1264 CHECKS PASS" (exit 0), else "<n> CALC PHYSICS 1264 FAILURES" (exit 1).
"use strict";
var path = require("path");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var w = T.boot(SRC);
var fails = 0, passes = 0, faultsFailed = 0;
function row(kind, name, got, want, tol, how) {
  var ok = typeof got === "number" && isFinite(got) && Math.abs(got - want) <= tol * Math.abs(want);
  if (ok) { passes++; console.log("ok   [" + kind + "] " + name + " = " + got); }
  else { fails++; if (kind === "fault") faultsFailed++; console.log("FAIL [" + kind + "] " + name + "  got " + got + ", want " + want + " within " + tol + " of it  (" + how + ")"); }
}
setTimeout(function () {
  var L = w.Lantern, list = (L && L.physicsFormulas) || [];
  var f = list.filter(function (x) { return x && x.key === "rel_ke"; })[0];
  if (!f || typeof f.solve !== "function") { console.log("FAIL no rel_ke formula in Lantern.physicsFormulas"); console.log("1 CALC PHYSICS 1264 FAILURES"); process.exit(1); }
  var c = 299792458;
  function solve(KE, m, v) { try { var r = f.solve({ KE: KE, m: m, v: v, c: c }); return r ? r.value : null; } catch (e) { return "THREW " + e.message; } }
  // [kind, what, KE, m, v, expected, tolerance, how]
  var C = [
    ["fault", "KE of 1 kg at 1 m/s", NaN, 1, 1, 0.5, 1e-9, "decimal: (gamma-1)*1*c^2 = 0.5 J (half m v^2 to 17 digits)"],
    ["fault", "KE of 1200 kg at 25 m/s", NaN, 1200, 25, 375000.000000002, 1e-9, "decimal: 375000.000000002 J (1.24.5's RELKE comment: 1.24.4 said 383,162)"],
    ["fault", "KE of 2 kg at 1000 m/s", NaN, 2, 1000, 1000000.0000083449, 1e-9, "decimal: 1000000.0000083449 J"],
    ["fault", "KE of 1 kg at 0.001 m/s", NaN, 1, 0.001, 5e-7, 1e-9, "decimal: 5e-7 J"],
    ["fault", "KE of 70 kg at 7800 m/s (orbital speed)", NaN, 70, 7800, 2129400001.0811012, 1e-9, "decimal: 2129400001.0811012 J"],
    ["fault", "speed of 1 kg with 0.5 J", 0.5, 1, NaN, 1.0, 1e-9, "decimal: v = c*sqrt(1 - 1/g^2), g = KE/(m c^2) + 1: 1.0 m/s"],
    ["fault", "speed of 1200 kg with 375000 J", 375000, 1200, NaN, 24.999999999999936, 1e-9, "decimal: 24.999999999999936 m/s"],
    ["fault", "speed of 2 kg with 1000000 J", 1000000, 2, NaN, 999.9999999958276, 1e-9, "decimal: 999.9999999958276 m/s"],
    ["fault", "mass with 375000 J at 25 m/s", 375000, NaN, 25, 1199.9999999999936, 1e-9, "decimal: m = KE/((gamma-1) c^2) = 1199.9999999999936 kg"],
    ["fault", "mass with 0.5 J at 1 m/s", 0.5, NaN, 1, 1.0, 1e-9, "decimal: 1.0 kg"],
    ["guard", "KE of 1 kg at c/2", NaN, 1, c / 2, 1.3903791002172612e16, 1e-12, "decimal: 1.3903791002172612e16 J"],
    ["guard", "KE of 1 kg at 0.9c", NaN, 1, c * 0.9, 1.1631306102619317e17, 1e-12, "decimal: 1.1631306102619317e17 J"],
    ["guard", "speed of 1 kg with KE of c/2", 1.3903791002172612e16, 1, NaN, c / 2, 1e-9, "the inverse of the guard above: 149896229 m/s"],
  ];
  C.forEach(function (x) { row(x[0], x[1], solve(x[2], x[3], x[4]), x[5], x[6], x[7]); });
  // the tile's formula agrees with RELKE (PHYSICS_CELLS), which has been stable since 1.24.5
  var F = L.formula;
  if (F && typeof F.evaluate === "function") {
    [[1200, 25], [1, 1], [2, 1000], [1, c / 2]].forEach(function (p) {
      var rk; try { rk = F.evaluate("RELKE(" + p[0] + "," + p[1] + ")", {}); } catch (e) { rk = NaN; }
      row(p[1] < 1e6 ? "fault" : "guard", "KE of " + p[0] + " kg at " + p[1] + " m/s equals RELKE", solve(NaN, p[0], p[1]), rk, 1e-9, "RELKE's own value");
    });
  }
  console.log("\n" + passes + " passed, " + fails + " failed (" + faultsFailed + " of them fault cases)");
  if (fails) { console.log(fails + " CALC PHYSICS 1264 FAILURES"); process.exit(1); }
  console.log("ALL CALC PHYSICS 1264 CHECKS PASS");
  process.exit(0);
}, 300);
