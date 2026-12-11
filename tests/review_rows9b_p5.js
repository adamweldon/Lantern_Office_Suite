// Reviewer p5 (2026-12-10): replays tests/fixtures/review_rows9b_p5.json against
// AI_POWER_AMPS (Lantern.aiPowerAmps.check and the amps-watts card).
// LANTERN_SRC=<page source> points at another page (default src/lantern.inner.html).
// Write: node tests/review_rows9b_p5.js --write fills each case's got/ok in the fixture.
"use strict";
var path = require("path"), fs = require("fs");
var R = path.join(__dirname, "..");
var JSDOM = require(path.join(R, "node_modules/jsdom")).JSDOM, VirtualConsole = require(path.join(R, "node_modules/jsdom")).VirtualConsole;
var FIX = path.join(__dirname, "fixtures/review_rows9b_p5.json");
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(R, "src/lantern.inner.html"), "utf8");
var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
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
  var L = w.Lantern, P = L.aiPowerAmps, data = JSON.parse(fs.readFileSync(FIX, "utf8")), fails = 0, opens = 0;
  data.cases.forEach(function (c) {
    var got;
    try {
      if (c.kind === "match") {
        var ids = L.assist.match(c.question).map(function (x) { return x.id; });
        var card = c.want.split(":")[1];
        got = (ids.indexOf(card) >= 0 ? "has:" : "not:") + card + " [" + ids.join(",") + "]";
      } else {
        if (!P || !P.check) throw new Error("Lantern.aiPowerAmps missing");
        var run = L.assist.run(c.input);
        var r = P.check(c.question, c.input, run, { text: c.input + (c.answer ? "\nANSWER: " + c.answer : ""), parsed: { exprText: c.input, answer: c.answer || "" }, sources: null });
        if (!r) got = "null";
        else { var m = String(r).match(/Write (=\S+)\s*$/); got = m ? m[1] : "reason without a line: " + r; }
      }
    } catch (e) { got = "ERROR " + e.message; }
    var ok = c.kind === "match" ? got.indexOf(c.want + " ") === 0 : got === c.want;
    var head = ok ? "ok   " : "FAIL ", note = "";
    if (c.open && ok) { head = "FAIL "; note = " | open case passes: remove the flag"; }
    else if (c.open) { head = "open "; note = " | " + (c.open_why || ""); }
    if (head === "FAIL ") fails++; else if (head === "open ") opens++;
    console.log(head + c.n + " [" + c.kind + "] " + c.question + " | " + JSON.stringify(c.input) + " | want " + c.want + " | got " + got + note);
    if (process.argv.indexOf("--write") >= 0) { c.got = got; c.ok = ok; }
  });
  if (process.argv.indexOf("--write") >= 0) fs.writeFileSync(FIX, JSON.stringify(data, null, 1));
  if (!fails) { console.log("ALL REVIEW ROWS9B P5 CHECKS PASS (" + data.cases.length + ", " + opens + " open)"); process.exit(0); }
  console.log(fails + " of " + data.cases.length + " REVIEW ROWS9B P5 CASES FAIL"); process.exit(1);
}, 50);
