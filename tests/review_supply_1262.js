// review_supply_1262.js -- a reviewer's replay for AI_SUPPLY_DAYS (1.24.62), written by a reviewer who did not write
// the module, from questions made before reading it (tests/fixtures/review_1262_supply/inputs.json, FINDINGS.md there).
//   node tests/review_supply_1262.js [inner html]     (default src/lantern.inner.html)
// Passes only when: no (b) look-alike or (c) unrelated question gets the supply-days card (from Lantern.assist.match or
// a non-null Lantern.aiSupplyDays.parse); every (a) fair question that gets it has the right values and expected; and
// long near-match inputs are answered within a generous time bound.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var SRC = process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html");
var DIR = path.join(__dirname, "fixtures", "review_1262_supply");
function boot(src) {
  var inner = fs.readFileSync(src, "utf8");
  var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new VirtualConsole(); vc.on("jsdomError", function () {});
  var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window; w.HTMLCanvasElement.prototype.getContext = function () { return null; }; w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
  w.eval(js);
  return w;
}
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 600))); } }
function close(a, b) { a = Number(a); b = Number(b); return isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); }
var w = boot(SRC);
setTimeout(function () {
  var L = w.Lantern;
  ok("Lantern.aiSupplyDays.parse exists", L && L.aiSupplyDays && typeof L.aiSupplyDays.parse === "function");
  var P = (L.aiSupplyDays && L.aiSupplyDays.parse) || function () { return null; };
  function card(q) { try { return L.assist.match(q).filter(function (c) { return String(c.id) === "supply-days"; })[0] || null; } catch (e) { return { id: "THROW " + e.message }; } }
  function parse(q) { try { return P(q); } catch (e) { return { threw: e.message }; } }
  var inputs = JSON.parse(fs.readFileSync(path.join(DIR, "inputs.json"), "utf8"));
  var n = { a: 0, b: 0, c: 0, edge: 0 }, shown = { a: 0, b: 0, c: 0, edge: 0 }, right = 0, harm = [], miss = [];
  inputs.forEach(function (it) {
    var q = it.question, k = it.kind; n[k]++;
    var r = parse(q), c = card(q);
    if (!r && !c) { if (k === "a") miss.push(q); return; }
    shown[k]++;
    if (k === "edge") {
      // a value past the largest number: the card may be offered only with finite values and a finite expected
      var fin = !!(r && r.values && isFinite(r.values.stored) && isFinite(r.values.people) && isFinite(r.values.each) && isFinite(r.expected));
      if (!fin) harm.push([k, q.slice(0, 120) + "...", r, c && c.compose, "right: " + it.answer]);
      return;
    }
    if (k !== "a") { harm.push([k, q, r, c && c.compose, "right: " + JSON.stringify(it.answer) + " (" + it.note + ")"]); return; }
    var v = r && r.values, good = !!(r && v && close(v.stored, it.values.stored) && close(v.people, it.values.people) && close(v.each, it.values.each) && close(r.expected, it.answer) && c);
    if (good) right++; else harm.push([k, q, r, c && c.compose, "right: " + JSON.stringify(it.values) + " -> " + it.answer]);
  });
  console.log("inputs " + JSON.stringify(n) + " shown " + JSON.stringify(shown) + " fair right " + right + " safe misses " + miss.length);
  console.log("safe misses, for example: " + JSON.stringify(miss.slice(0, 5)));
  harm.forEach(function (h) { console.log("HARM " + JSON.stringify(h)); });
  ok("no (b)/(c) input gets the card, every (a) shown is right, no value past the largest number (" + harm.length + " harmful)", harm.length === 0);
  // timing: long near-matches
  var base = "A family of 6 uses 25 litres of water per person per day. How many days will a 1500 litre tank last?";
  var longs = [
    new Array(1001).join("A family of 6 uses 25 litres of water per person per day. ").slice(0, 100000),
    new Array(20001).join("6 per ").slice(0, 100000) + " day",
    base + new Array(100000).join(" "),
    new Array(50001).join("1,") + " litres",
    new Array(25001).join("each ") + base,
    "A family of " + new Array(100000).join("6") + " uses 25 litres of water per person per day. How many days will a 1500 litre tank last?",
    new Array(14286).join("litres ") + "?",
  ];
  var worst = 0;
  longs.forEach(function (s) { var t = Date.now(); parse(s); card(s); var d = Date.now() - t; if (d > worst) worst = d; });
  ok("long inputs (100,000 characters) each answered in under 20 s (worst " + worst + " ms)", worst < 20000);
  console.log(passes + " passed, " + fails + " failed");
  if (fails === 0) console.log("ALL REVIEW SUPPLY 1262 CHECKS PASS");
  process.exit(fails ? 1 : 0);
}, 300);
