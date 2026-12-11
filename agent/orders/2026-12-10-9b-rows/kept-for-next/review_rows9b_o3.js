// Review of AI_ORBIT_UNITS (orbit-mixed-units), reviewer o3, 2026-12-10.
// Replays tests/fixtures/review_rows9b_o3.json against a page source
// (src/lantern.inner.html, or LANTERN_SRC=<path>). For each case,
// Lantern.aiOrbitUnits.mixed(question, input) must be null where "want" is
// "null"; where "want" is a line, it must give a line whose value equals the
// value of "want" (worked from GM 3.986004418e14 and R 6371 km) -- or, where
// the case has "alt": "null", nothing at all. Set WRITE_GOT=1 to write the
// candidate's results into the fixture's "got" and "ok".
"use strict";
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var JSDOM = require(path.join(ROOT, "node_modules/jsdom")).JSDOM, VirtualConsole = require(path.join(ROOT, "node_modules/jsdom")).VirtualConsole;
var SRC = process.env.LANTERN_SRC || path.join(ROOT, "src/lantern.inner.html");
var FIX = path.join(ROOT, "tests/fixtures/review_rows9b_o3.json");
var inner = fs.readFileSync(SRC, "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var vc = new VirtualConsole();
var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window;
w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
w.eval(js);
// an open case (accepted as open by the lead after review 1, 2026-12-10: "open": true, "open_why") is printed "open" and
// counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
setTimeout(function () {
  var L = w.Lantern, fx = JSON.parse(fs.readFileSync(FIX, "utf8")), fails = 0, opens = 0;
  var M = L && L.aiOrbitUnits;
  function val(line) { try { var r = L.assist.run(line); return r && r.value != null && isFinite(r.value) ? r.value : null; } catch (e) { return null; } }
  fx.cases.forEach(function (c) {
    var got, ok, why = "";
    if (!M || typeof M.mixed !== "function") { got = "(no Lantern.aiOrbitUnits.mixed)"; ok = false; why = "module missing"; }
    else {
      var m = null;
      try { m = M.mixed(c.question, c.input); } catch (e) { m = { line: "THROW " + e.message }; }
      got = m ? m.line : "null";
      if (c.want === "null") { ok = got === "null"; if (!ok) why = "a line where nothing should be said"; }
      else if (got === "null") { ok = c.alt === "null"; if (!ok) why = "missed"; }
      else {
        var a = val(got), b = val(c.want);
        ok = a != null && b != null && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
        if (!ok) why = "line gives " + a + ", right is " + b;
      }
    }
    var head = ok ? "ok   " : "FAIL ";
    if (c.open && ok) { head = "FAIL "; why = "open case passes: remove the flag"; }
    else if (c.open) { head = "open "; why = c.open_why || why; }
    if (head === "FAIL ") fails++; else if (head === "open ") opens++;
    console.log(head + c.n + " [" + c.kind + "] " + c.input.replace(/\n/g, " | ") + " -> " + got + (head === "ok   " ? "" : "  (" + why + ")"));
    if (process.env.WRITE_GOT) { c.got = got; c.ok = ok; if (!ok) c.why = c.why || why; else delete c.why; }
  });
  if (process.env.WRITE_GOT) fs.writeFileSync(FIX, JSON.stringify(fx, null, 1) + "\n");
  if (fails) { console.log(fails + " OF " + fx.cases.length + " REVIEW ROWS9B O3 CHECKS FAIL"); process.exit(1); }
  console.log("ALL REVIEW ROWS9B O3 CHECKS PASS (" + fx.cases.length + ", " + opens + " open)");
  process.exit(0);
}, 50);
