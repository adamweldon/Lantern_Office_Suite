// review3_rows9b_o3.js -- the third reviewer's own inputs for rule o3 (tests/fixtures/review3_rows9b_o3.json).
// Boots src/lantern.inner.html (or LANTERN_SRC) and replays every case against its "want".
// REVIEW3_WRITE_GOT=1 writes what the page does into each case's "got" and "ok".
"use strict";
var path = require("path"), fs = require("fs");
var R = path.join(__dirname, "..");
var J = require(path.join(R, "node_modules", "jsdom"));
var FX = path.join(__dirname, "fixtures", "review3_rows9b_o3.json");
var fx = JSON.parse(fs.readFileSync(FX, "utf8"));
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(R, "src", "lantern.inner.html"), "utf8");
var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var vc = new J.VirtualConsole(); vc.on("jsdomError", function () {});
var dom = new J.JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window;
w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {}; w.alert = function () {}; w.confirm = function () { return true; };
w.eval(js);
setTimeout(function () {
  var L = w.Lantern, fails = 0, n = 0;
  fx.cases.forEach(function (c) {
    n++;
    var got, ok;
    try {
      if (c.fn === "read") {
        if (!L.aiConvertRead || typeof L.aiConvertRead.read !== "function") throw new Error("no Lantern.aiConvertRead");
        got = L.aiConvertRead.read(c.input).text;
      } else if (c.fn === "hint") {
        if (!L.aiConvertRead || typeof L.aiConvertRead.hint !== "function") throw new Error("no Lantern.aiConvertRead");
        got = L.aiConvertRead.hint(c.question, c.input);
      } else {
        if (!L.aiOrbitUnits || typeof L.aiOrbitUnits.mixed !== "function") throw new Error("no Lantern.aiOrbitUnits");
        var m = L.aiOrbitUnits.mixed(c.question, c.input);
        got = m ? m.say : null;
      }
      if (got === undefined) got = null;
      ok = JSON.stringify(got) === JSON.stringify(c.want);
    } catch (e) { got = "THROW " + e.message; ok = false; }
    if (!ok) fails++;
    console.log((ok ? "ok   " : "FAIL ") + c.n + " " + c.kind + " " + JSON.stringify(c.input).slice(0, 120) + (ok ? "" : " got " + JSON.stringify(got).slice(0, 300)));
    if (process.env.REVIEW3_WRITE_GOT) { c.got = got; c.ok = ok; if (ok) delete c.why; else c.why = c.why || c.whyIfWrong || "differs from want"; }
  });
  if (process.env.REVIEW3_WRITE_GOT) fs.writeFileSync(FX, JSON.stringify(fx, null, 1) + "\n");
  if (fails) { console.log(fails + " of " + n + " REVIEW3 ROWS9B O3 CHECKS FAIL"); process.exit(1); }
  console.log("ALL REVIEW3 ROWS9B O3 CHECKS PASS (" + n + ")"); process.exit(0);
}, 60);
