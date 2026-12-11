// Second review (o3) of AI_ORBIT_UNITS: replays tests/fixtures/review2_rows9b_o3.json.
// Each case: Lantern.aiOrbitUnits.mixed(question, input) must give the line in "want",
// or null where want is "null". LANTERN_SRC points at another page source.
"use strict";
var path = require("path"), fs = require("fs");
var R = path.join(__dirname, "..") + "/";
var JSDOM = require(R + "node_modules/jsdom").JSDOM, VirtualConsole = require(R + "node_modules/jsdom").VirtualConsole;
var inner = fs.readFileSync(process.env.LANTERN_SRC || (R + "src/lantern.inner.html"), "utf8");
var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
var w = dom.window;
w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
w.eval(js);
setTimeout(function () {
  var L = w.Lantern, fx = JSON.parse(fs.readFileSync(R + "tests/fixtures/review2_rows9b_o3.json", "utf8")), fail = 0, opens = 0;
  var hasCheck = !!(L && L.assistChecks && L.assistChecks.some(function (c) { return c && c.id === "orbit-mixed-units"; }));
  fx.cases.forEach(function (c) {
    var got;
    if (!L || !L.aiOrbitUnits || typeof L.aiOrbitUnits.mixed !== "function" || !hasCheck) got = "(module missing)";
    else { try { var m = L.aiOrbitUnits.mixed(c.question, c.input); got = m ? m.line : "null"; } catch (e) { got = "(throw " + e.message + ")"; } }
    var ok = got === c.want, head = ok ? "ok   " : "FAIL ", note = "";
    // an open case (accepted as open by the lead after round 3, 2026-12-10: "open": true, "open_why") is printed "open" and
    // counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
    if (c.open && ok) { head = "FAIL "; note = "  open case passes: remove the flag"; }
    else if (c.open) { head = "open "; note = "  " + (c.open_why || ""); }
    if (head === "FAIL ") fail++; else if (head === "open ") opens++;
    console.log(head + c.n + " [" + c.kind + "] " + c.input.replace(/\n/g, " / ") + (ok && !c.open ? "" : "  want " + c.want + "  got " + got) + note);
  });
  if (fail) { console.log(fail + " of " + fx.cases.length + " REVIEW2 ROWS9B O3 CHECKS FAILED"); process.exit(1); }
  console.log("ALL REVIEW2 ROWS9B O3 CHECKS PASS (" + fx.cases.length + ", " + opens + " open)");
  process.exit(0);
}, 50);
