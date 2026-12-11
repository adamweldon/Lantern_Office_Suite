// review3_rows9b_s1.js -- the third review's cases for rule s1 (AI_SCHEMATIC_PARALLEL): for each question and MAKE
// block, made.problems from Lantern.aiAct.build and the sha1 of Lantern.aiAct.prompt(question) are compared with "want".
// LANTERN_SRC points at another page source (default src/lantern.inner.html).
"use strict";
var path = require("path"), fs = require("fs"), crypto = require("crypto");
var ROOT = path.join(__dirname, "..");
var jsdom = require(path.join(ROOT, "node_modules", "jsdom"));
var F = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review3_rows9b_s1.json"), "utf8"));
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(ROOT, "src", "lantern.inner.html"), "utf8");
var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var vc = new jsdom.VirtualConsole();
var dom = new jsdom.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window;
w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
w.HTMLElement.prototype.scrollIntoView = function () {};
w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.eval(js);
var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
setTimeout(function () {
  var L = w.Lantern, bad = 0, opens = 0;
  F.cases.forEach(function (c) {
    var got;
    try {
      if (!L || !L.aiAct || !L.aiAct.build) throw new Error("module missing");
      var m = L.aiAct.build(c.input, c.question);
      got = { problems: m ? m.problems : undefined, promptSha1: crypto.createHash("sha1").update(String(L.aiAct.prompt(c.question))).digest("hex") };
    } catch (e) { got = { error: String((e && e.message) || e) }; }
    var ok = JSON.stringify(got) === JSON.stringify(c.want);
    // an open case ("open": true, "open_why") is printed "open" and counted, not failed; an open case that passes is a FAIL,
    // so the flag cannot hide a change.
    var head = ok ? "ok   " : "FAIL ", note = ok ? "" : "\n     want " + JSON.stringify(c.want) + "\n     got  " + JSON.stringify(got);
    if (c.open && ok) { head = "FAIL "; note = " -- open case passes: remove the flag"; }
    else if (c.open) { head = "open "; note += "\n     -- " + (c.open_why || ""); }
    if (head === "FAIL ") bad++; else if (head === "open ") opens++;
    console.log(head + c.n + " " + c.question.slice(0, 70) + note);
  });
  if (bad) { console.log(bad + " of " + F.cases.length + " REVIEW3 ROWS9B S1 CASES FAIL"); process.exit(1); }
  console.log("ALL REVIEW3 ROWS9B S1 CHECKS PASS (" + F.cases.length + ", " + opens + " open)"); process.exit(0);
}, 80);
