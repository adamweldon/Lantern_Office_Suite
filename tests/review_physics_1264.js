// review_physics_1264.js -- the reviewer's replay of order p1 (PHYSICS_REL's relativistic kinetic energy, 1.25.0),
// written by a reviewer who did not write the change. tests/fixtures/review_1264_physics/ke_cases.json holds 274 inputs
// (KE for masses 1e-30..1e30 kg and speeds 1e-6 m/s..0.999999c, speed from KE and mass, mass from KE and speed, and
// the edges), each expected from Python's decimal at 60 digits on the exact double inputs (FINDINGS.md beside it).
// Also, on every KE case: the round trips KE -> speed and KE -> mass give back the speed and the mass; the tile's
// formula agrees with RELKE (PHYSICS_CELLS); the Physics tile itself, driven as a person does, says what it should;
// and the other relativity formulas (gamma, time dilation, E = mc^2, momentum, length contraction) give exactly
// what 1.24.63 gave (other_formulas_1.24.63.json, recorded from 4cacfe6). Rows marked "fault" are wrong today.
// Runs on src/lantern.inner.html, or the file given as the first argument, or LANTERN_SRC.
// Ends "ALL REVIEW PHYSICS 1264 CHECKS PASS" (exit 0), else "<n> REVIEW PHYSICS 1264 FAILURES" (exit 1).
"use strict";
var path = require("path"), fs = require("fs");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var FIX = path.join(__dirname, "fixtures", "review_1264_physics");
var KC = JSON.parse(fs.readFileSync(path.join(FIX, "ke_cases.json"), "utf8"));
var OF = JSON.parse(fs.readFileSync(path.join(FIX, "other_formulas_1.24.63.json"), "utf8"));
var w = T.boot(SRC), d = w.document;
var fails = 0, passes = 0, faultFails = 0, owedStill = 0, owedRight = [];
function row(kind, name, ok, info) {
  if (kind === "owed") { if (ok) owedRight.push(name); else owedStill++; return; } // wrong on 1.24.63 too, not mended tonight: counted, never failing
  if (ok) { passes++; return; }
  fails++; if (kind === "fault") faultFails++;
  console.log("FAIL [" + kind + "] " + name + "  " + info);
}
function near(got, want, tol) { return typeof got === "number" && isFinite(got) && (want === 0 ? got === 0 : Math.abs(got - want) <= tol * Math.abs(want)); }
function fire(el, t) { var e = d.createEvent("Event"); e.initEvent(t, true, true); el.dispatchEvent(e); }
setTimeout(function () {
  var L = w.Lantern, list = (L && L.physicsFormulas) || [], c = KC.c;
  function F(key) { return list.filter(function (x) { return x && x.key === key; })[0]; }
  var f = F("rel_ke");
  if (!f) { console.log("FAIL no rel_ke"); console.log("1 REVIEW PHYSICS 1264 FAILURES"); process.exit(1); }
  function num(x) { return x == null ? NaN : x; }
  function solve(inp) {
    try { var r = f.solve({ KE: num(inp.KE), m: num(inp.m), v: num(inp.v), c: c }); return r ? r.value : null; } catch (e) { return "THREW " + e.message; }
  }
  var n = 0;
  KC.cases.forEach(function (x) {
    n++;
    var got = solve(x.input);
    if (x.expected === "nonfinite") row(x.owed ? "owed" : x.kind, x.id + " " + JSON.stringify(x.input) + " gives no number", !(typeof got === "number" && isFinite(got)), "got " + got + " (" + x.how_derived + ")");
    else row(x.owed ? "owed" : x.kind, x.id + " " + JSON.stringify(x.input), near(got, x.expected, x.tol), "got " + got + ", want " + x.expected + " (" + x.how_derived + ")");
    // the round trips from every KE case with an energy above 0
    if (x.id.indexOf("ke-") === 0 && near(got, x.expected, x.tol) && got > 0) {
      var vb = solve({ KE: got, m: x.input.m }), mb = solve({ KE: got, v: x.input.v });
      row(x.owed ? "owed" : x.kind, x.id + " round trip KE -> speed", near(vb, x.input.v, 1e-9), "got " + vb + ", want " + x.input.v);
      row(x.owed ? "owed" : x.kind, x.id + " round trip KE -> mass", near(mb, x.input.m, 1e-9), "got " + mb + ", want " + x.input.m);
      if (L.formula && typeof L.formula.evaluate === "function" && x.input.m >= 1e-20 && x.input.m <= 1e20) {
        var rk; try { rk = L.formula.evaluate("RELKE(" + x.input.m + "," + x.input.v + ")", {}); } catch (e) { rk = NaN; }
        row(x.owed ? "owed" : x.kind, x.id + " equals RELKE", near(got, rk, 1e-9), "got " + got + ", RELKE " + rk);
      }
    }
  });
  // the other formulas: exactly as 1.24.63
  OF.cases.forEach(function (x) {
    n++;
    var g = F(x.key), inp = {};
    Object.keys(x.input).forEach(function (k) { inp[k] = x.input[k] == null ? NaN : x.input[k]; });
    var r; try { r = g.solve(inp); } catch (e) { r = "THREW"; }
    var got = r === "THREW" ? "THREW" : (r ? (isFinite(r.value) ? r.value : String(r.value)) : null);
    row("guard", x.key + " solve " + x.target + " " + JSON.stringify(x.input) + " unchanged", JSON.stringify(got) === JSON.stringify(x.old), "got " + got + ", 1.24.63 " + x.old);
  });
  // the tile, as a person uses it: Relativity, the KE formula, boxes typed, Calculate
  w.location.hash = "physics"; fire(w, "hashchange");
  setTimeout(function () {
    var sels = d.querySelectorAll("select"), cat = null, fs2 = null;
    Array.prototype.forEach.call(sels, function (s) { if (s.getAttribute("aria-label") === "Topic") cat = s; if (s.getAttribute("aria-label") === "Formula") fs2 = s; });
    if (!cat || !fs2) { row("check", "the Physics tile opens", false, "no Topic/Formula select"); return finish(); }
    cat.value = "Relativity"; fire(cat, "change");
    var idx = -1; Array.prototype.forEach.call(fs2.options, function (o, i) { if (/Relativistic KE/.test(o.textContent)) idx = i; });
    fs2.value = String(idx); fire(fs2, "change");
    function box(label) { return d.querySelector("input[aria-label=\x22" + label + "\x22]"); }
    function calc(KE, m, v) {
      box("Kinetic energy").value = KE; box("Mass").value = m; box("Speed").value = v;
      var b = Array.prototype.filter.call(d.querySelectorAll("button"), function (x) { return x.textContent === "Calculate"; })[0];
      b.click();
      return d.querySelector(".physresult").textContent;
    }
    var U = [
      ["", "1", "1", /^Kinetic energy = 0\.5 J$/, "1 kg at 1 m/s: 0.5 J"],
      ["", "1200", "25", /^Kinetic energy = 375000 J$/, "a 1200 kg car at 25 m/s: 375000 J"],
      ["", "70", "7800", /^Kinetic energy = 2\.1294e\+9 J$/, "70 kg at 7800 m/s: 2.1294e+9 J"],
      ["375000", "1200", "", /^Speed = 25 m\/s$/, "speed back: 25 m/s"],
      ["0.5", "", "1", /^Mass = 1 kg$/, "mass back: 1 kg"],
      ["", "1", "299792458", /speed must be below the speed of light/, "at c: the card says the speed must be below c"],
      ["", "1", "4e8", /speed must be below the speed of light/, "above c: the card says the speed must be below c"],
      ["", "1", "-1", /^Kinetic energy = 0\.5 J$/, "-1 m/s: the same 0.5 J"],
      ["", "abc", "1", /Leave exactly one box empty/, "text in the mass box: one box to be left empty"],
      ["0", "3", "", /^Speed = 0 m\/s$/, "no energy: 0 m/s"],
    ];
    U.forEach(function (u) {
      var said; try { said = calc(u[0], u[1], u[2]); } catch (e) { said = "THREW " + e.message; }
      n++;
      row("check", "the tile: " + u[4], u[3].test(said), "it said " + JSON.stringify(said));
    });
    finish();
  }, 30);
  function finish() {
    console.log("\n" + n + " inputs, " + passes + " checks passed, " + fails + " failed (" + faultFails + " of them in fault cases)");
    console.log("owed: " + owedStill + " still wrong, " + owedRight.length + " now right (an owed case is already wrong on 1.24.63, not mended tonight; it does not fail the replay)");
    owedRight.forEach(function (s) { console.log("OWED NOW RIGHT, take out its \"owed\" note in the fixture: " + s); });
    if (fails) { console.log(fails + " REVIEW PHYSICS 1264 FAILURES"); process.exit(1); }
    console.log("ALL REVIEW PHYSICS 1264 CHECKS PASS");
    process.exit(0);
  }
}, 300);
