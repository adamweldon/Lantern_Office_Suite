// prompt_order.js -- acceptance test for the model lab's L2 (agent/LAB.md): in ASSIST_CORE's FULL prompt every line
// that depends on the question stands after FUNCTIONS, so the engine's prompt cache keeps the whole fixed start.
// The order: agent/orders/2026-12-13-prompt-library-music/ (p1; the findings in s1-prompt-order.md). Written by the
// lead before any module code; parts (b) and (c) fail on the untouched 1.24.56 source.
//   (a) the same lines: every prompt has exactly 1.24.56's non-blank lines, and everything from QUESTION on is
//       1.24.56's byte for byte (tests/fixtures/prompt_order_baseline.json, made from the untouched source by
//       `LANTERN_SRC=<1.24.56 source> node tests/prompt_order.js --record`); a question with two numbers or more
//       has 1.24.56's prompt whole;
//   (b) one fixed start: all 152 formula prompts of sets a and b share everything up to the end of FUNCTIONS,
//       with the library off and with it on;
//   (c) the NEED pair, when shown (fewer than two numbers in the question), is the first thing after FUNCTIONS;
//   (d) the short prompt is 1.24.56's byte for byte.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var RECORD = process.argv.indexOf("--record") >= 0, FIX = path.join(__dirname, "fixtures", "prompt_order_baseline.json");
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
function sha(s) { return crypto.createHash("sha256").update(s, "utf8").digest("hex").slice(0, 24); }
var vc = new VirtualConsole(); vc.on("jsdomError", function () {});
var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window; w.HTMLCanvasElement.prototype.getContext = function () { return null; }; w.fetch = function () { return Promise.reject(new Error("no network")); };
w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
w.eval(js);
setTimeout(function () {
  var L = w.Lantern, A = L.assist;
    // (1.24.69) the card's own ANSWER line (AI_ANSWER_SHOWN) is meant, and held by tests/answer_shown.js: compared here without it
    if (L.aiAnswerShown) L.aiPrompt.assist = L.aiAnswerShown.plain;
  function items(set) { return L.aiBench.questions(set).filter(function (it) { return !/^(make|chat|reason|alone)$/.test(it.cat); }); }
  function fnEnd(p) { var f = p.indexOf("\nFUNCTIONS\n"); return f < 0 ? -1 : p.indexOf("\n\n", f + 1); }
  function tail(p) { return p.slice(p.indexOf("\nQUESTION: ")); }
  function lines(p) { return p.split("\n").filter(function (x) { return x !== ""; }).sort().join("\n"); }
  function withLibrary(on, fn) {
    var had = L.library, was = had && had.ready;
    if (on) { L.library = L.library || {}; L.library.ready = function () { return true; }; }
    else if (had) had.ready = function () { return false; };
    try { return fn(); } finally { if (had) { L.library = had; had.ready = was; } else delete L.library; }
  }
  function all(mode, on) {
    L.store.set("ai.prompt", mode);
    return withLibrary(on, function () {
      var out = [];
      ["a", "b"].forEach(function (set) { items(set).forEach(function (it) {
        var cards = A.match(it.q), p = mode === "full" ? A.buildPrompt(it.q, cards) : String(L.aiPrompt && L.aiPrompt.assist ? L.aiPrompt.assist(it.q, cards) : "");
        out.push({ id: set + ":" + it.id, q: it.q, p: p });
      }); });
      return out;
    });
  }
  var full = { off: all("full", false), on: all("full", true) }, short = all("short", false);
  if (RECORD) {
    var rec = { from: "lantern-1.24.56", full: {}, short: {} };
    ["off", "on"].forEach(function (k) { rec.full[k] = {}; full[k].forEach(function (x) { rec.full[k][x.id] = { whole: sha(x.p), lines: sha(lines(x.p)), tail: sha(tail(x.p)), blanks: x.p.split("\n").filter(function (y) { return y === ""; }).length }; }); });
    short.forEach(function (x) { rec.short[x.id] = sha(x.p); });
    fs.writeFileSync(FIX, JSON.stringify(rec, null, 0) + "\n");
    console.log("recorded " + full.off.length + " prompts twice and " + short.length + " short prompts to " + FIX); process.exit(0);
  }
  var BASE = JSON.parse(fs.readFileSync(FIX, "utf8"));
  // (mended by the lead, 1.24.61) the electricity-bill questions are given the electricity-bill card in place of total-cost
  // (AI_ENERGY_COST, meant; tests/energy_bill_card.js holds which questions get it). A question is let off the three comparisons of its
  // RECIPES lines with 1.24.56 only while its one card is that card; everything from QUESTION on, the fixed start and the NEED pair hold for it.
  // (1.24.63) and the two questions of some dozens of one thing, given the dozen card in place of total-cost (AI_DOZENS, meant).
  var MEANT = {};
  ["a", "b"].forEach(function (set) { items(set).forEach(function (it) { var c = A.match(it.q); if (c.length === 1 && /^(energy-cost(-two)?|supply-days|dozen-cost)$/.test(c[0].id)) MEANT[set + ":" + it.id] = 1; }); });
  ok("(1.24.61) only the electricity-bill questions are let off: " + Object.keys(MEANT).join(", "), Object.keys(MEANT).sort().join() === "a:egg-dozens,a:power-bill,a:water-days,b:fridge-bill-b,b:loaf-dozens-b", Object.keys(MEANT));
  ["off", "on"].forEach(function (k) {
    var ps = full[k], tag = " (library " + k + ")";
    ok("152 formula prompts of sets a and b" + tag, ps.length === 152 && ps.every(function (x) { return /^You are a careful calculation assistant/.test(x.p) && fnEnd(x.p) > 5000; }), ps.length);
    // (a)
    var badLines = ps.filter(function (x) { var b = BASE.full[k][x.id]; return !b || b.lines !== sha(lines(x.p)); }).filter(function (x) { return !MEANT[x.id]; }).map(function (x) { return x.id; });
    ok("(a) every prompt holds exactly the lines 1.24.56 gave it" + tag, !badLines.length, badLines.slice(0, 6));
    var badTail = ps.filter(function (x) { var b = BASE.full[k][x.id]; return !b || b.tail !== sha(tail(x.p)); }).map(function (x) { return x.id; });
    ok("(a) from QUESTION on, every prompt is 1.24.56's" + tag, !badTail.length, badTail.slice(0, 6));
    var two = ps.filter(function (x) { return L.aiQuestionNumbers(x.q).length >= 2; }), few = ps.filter(function (x) { return L.aiQuestionNumbers(x.q).length < 2; });
    var badWhole = two.filter(function (x) { return BASE.full[k][x.id].whole !== sha(x.p); }).filter(function (x) { return !MEANT[x.id]; }).map(function (x) { return x.id; });
    ok("(a) a question with two numbers or more has 1.24.56's prompt whole (" + two.length + ")" + tag, two.length > 40 && !badWhole.length, badWhole.slice(0, 6));
    var badBlank = few.filter(function (x) { var n = x.p.split("\n").filter(function (y) { return y === ""; }).length - BASE.full[k][x.id].blanks; return n < 0 || n > 1; }).map(function (x) { return x.id; });
    ok("(a) the others gain at most one blank line (" + few.length + ")" + tag, few.length > 80 && !badBlank.length, badBlank.slice(0, 6));
    // (b)
    var starts = {}; ps.forEach(function (x) { starts[sha(x.p.slice(0, fnEnd(x.p)))] = 1; });
    ok("(b) one fixed start up to the end of FUNCTIONS" + tag, Object.keys(starts).length === 1, Object.keys(starts).length);
    var short1 = [];
    for (var i = 1; i < ps.length; i++) { var a = ps[i - 1].p, b = ps[i].p, n = 0, m = Math.min(a.length, b.length); while (n < m && a.charCodeAt(n) === b.charCodeAt(n)) n++; if (n < fnEnd(b)) short1.push(ps[i].id + "@" + n); }
    ok("(b) every prompt shares its start with the one before, up to the end of FUNCTIONS" + tag, !short1.length, short1.slice(0, 6));
    // (c)
    var NEEDQ = "\nQ: How long will it take to fill my water tank?";
    var badPlace = ps.filter(function (x) {
      var at = x.p.indexOf(NEEDQ), want = L.aiQuestionNumbers(x.q).length < 2;
      if (!want) return at >= 0;
      var r = x.p.indexOf("\nRECIPES");
      return !(at === fnEnd(x.p) + 1 && (r < 0 || at < r) && at < x.p.indexOf("\nQUESTION: ") && x.p.indexOf(NEEDQ, at + 1) < 0);
    }).map(function (x) { return x.id; });
    ok("(c) the NEED pair is shown only for fewer than two numbers, once, first after FUNCTIONS" + tag, !badPlace.length, badPlace.slice(0, 6));
  });
  var badShort = short.filter(function (x) { return BASE.short[x.id] !== sha(x.p); }).filter(function (x) { return !MEANT[x.id]; }).map(function (x) { return x.id; });
  ok("(d) the short prompt is 1.24.56's for all " + short.length, short.length === 152 && !badShort.length, badShort.slice(0, 6));
  console.log(passes + " passed, " + fails + " failed");
  if (!fails) console.log("ALL PROMPT ORDER CHECKS PASS");
  process.exit(fails ? 1 : 0);
}, 50);
