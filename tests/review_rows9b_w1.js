// Review w1 (2026-12-10) of AI_WHEEL_CHECK's word(name): a formula wheel's part
// named by its quantity's word (Power, Voltage, Current, Resistance ...) counts
// as that letter's part. Written by a reviewer who did not see the rule written.
// Boots src/lantern.inner.html (or LANTERN_SRC), replays every case of
// tests/fixtures/review_rows9b_w1.json and compares with "want".
//   word  : Lantern.aiWheelCheck.word(input) === want
//   grade : the make-power-wheel bench item's grade of the reply: "pass" | "fail"
//   build : Lantern.aiAct.build(reply, question): "ok" (no problems) | "questioned"
//           | "questioned:<words one problem must hold>"
// WRITE_GOT=1 writes what this page does into the fixture's "got" and "ok".
"use strict";
var R = require("path").join(__dirname, "..") + "/";
var fs = require("fs"), jsdom = require(R + "node_modules/jsdom");
var SRC = process.env.LANTERN_SRC || R + "src/lantern.inner.html";
var FIX = R + "tests/fixtures/review_rows9b_w1.json";
var fx = JSON.parse(fs.readFileSync(FIX, "utf8"));
var inner = fs.readFileSync(SRC, "utf8"), JS = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var vc = new jsdom.VirtualConsole();
var dom = new jsdom.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window;
w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
w.HTMLElement.prototype.scrollIntoView = function () {};
w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.eval(JS);
var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
// an open case (accepted as open by the lead after review 1, 2026-12-10: "open": true, "open_why") is printed "open" and
// counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
setTimeout(function () {
  var L = w.Lantern, fails = 0, opens = 0;
  var Q = L.aiBench && L.aiBench.questions ? L.aiBench.questions("a").concat(L.aiBench.questions("b")) : [];
  var PW = Q.filter(function (q) { return q.id === "make-power-wheel"; })[0];
  fx.cases.forEach(function (c) {
    var got;
    try {
      if (c.mode === "word") {
        got = L.aiWheelCheck && L.aiWheelCheck.word ? L.aiWheelCheck.word(c.input) : "MISSING: Lantern.aiWheelCheck.word";
      } else if (c.mode === "grade") {
        if (!PW) got = "MISSING: make-power-wheel";
        else { var mk = L.aiAct.build(c.input, PW.q), g = L.aiBench.grade(PW, c.input, { made: mk }); got = g.pass ? "pass" : "fail: " + g.why; }
      } else {
        var m2 = L.aiAct.build(c.input, c.question);
        got = !m2 ? "no block" : m2.problems.length ? "questioned: " + m2.problems.join(" / ") : "ok";
      }
    } catch (e) { got = "THREW: " + ((e && e.message) || e); }
    var ok;
    if (c.mode === "word") ok = got === c.want;
    else if (c.mode === "grade") ok = c.want === "pass" ? got === "pass" : /^fail/.test(got);
    else if (c.want === "ok") ok = got === "ok";
    else if (/^questioned:/.test(c.want)) ok = /^questioned/.test(got) && got.indexOf(c.want.slice(11).trim()) >= 0;
    else ok = /^questioned/.test(got);
    var head = ok ? "ok   " : "FAIL ", note = "";
    if (c.open && ok) { head = "FAIL "; note = "  -- open case passes: remove the flag"; }
    else if (c.open) { head = "open "; note = "  -- " + (c.open_why || ""); }
    if (head === "FAIL ") fails++; else if (head === "open ") opens++;
    console.log(head + c.n + " [" + c.kind + "] " + (c.mode === "word" ? c.input : c.input.split("\n")[1] || c.input) + " -> " + String(got).slice(0, 300) + note);
    if (process.env.WRITE_GOT) { c.got = String(got); c.ok = ok; }
  });
  if (process.env.WRITE_GOT) fs.writeFileSync(FIX, JSON.stringify(fx, null, 1) + "\n");
  if (fails) { console.log(fails + " of " + fx.cases.length + " REVIEW ROWS9B W1 CHECKS FAIL"); process.exit(1); }
  console.log("ALL REVIEW ROWS9B W1 CHECKS PASS (" + fx.cases.length + ", " + opens + " open)"); process.exit(0);
}, 80);
