// given_numbers_make_baseline.js -- writes tests/fixtures/given_numbers_baseline.json from the UNTOUCHED source
// (1.24.54, before the orders of agent/orders/2026-12-11-cache-edit-rows/s3-given-numbers.md). Run once, on the
// source before the change:  LANTERN_SRC=<untouched src/lantern.inner.html> node tests/given_numbers_make_baseline.js
// What it keeps, for tests/given_numbers.js to compare the changed source with:
//  - qnums: Lantern.aiQuestionNumbers(q) for every question of bench sets a and b (never set c);
//  - lines: for each formula question of sets a and b, the "The question gives these numbers" line of the full
//    prompt (Lantern.assist.buildPrompt) and of the short one (Lantern.aiPrompt.assist), and whether the full
//    prompt holds the NEED example;
//  - guard: every (question, reply) with an = line among the replies (final and first) of the kept runs
//    (train/runs/*.json, tests/fixtures/bench_run*.json), with every reason Lantern.assistChecks gives it today.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(ROOT, "src", "lantern.inner.html"), "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var vc = new VirtualConsole(); vc.on("jsdomError", function () {});
var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window; w.HTMLCanvasElement.prototype.getContext = function () { return null; }; w.fetch = function () { return Promise.reject(new Error("no network")); };
w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
w.eval(js);
setTimeout(function () {
  var L = w.Lantern, A = L.assist;
  if (L.aiSciNumbers || L.aiNumberFrom) { console.log("REFUSED: this source already has the change; the baseline is made from the untouched source"); process.exit(1); }
  var items = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
  var qnums = {}, lines = {};
  function line(p) { var m = /^The question gives these numbers: .*$/m.exec(String(p || "")); return m ? m[0] : ""; }
  items.forEach(function (it) {
    if (typeof it.q !== "string") return;
    qnums[it.q] = L.aiQuestionNumbers(it.q);
    if (!it.x) return;
    var cards = A.match(it.q), full = A.buildPrompt(it.q, cards), short = L.aiPrompt && L.aiPrompt.assist ? L.aiPrompt.assist(it.q, cards) : "";
    lines[it.q] = { full: line(full), short: line(short), needExample: /NEED: How many litres does the tank hold/.test(full) };
  });
  function flags(q, text) {
    var p = A.parseReply(text), run = A.run(p.exprText), out = [];
    if (!(run.value != null && p.exprText)) return null;
    (L.assistChecks || []).forEach(function (c) { var r = null; try { r = c(q, p.exprText, run, { text: text, parsed: p, sources: null }); } catch (e) { r = null; } if (r) out.push([c.id, String(r)]); });
    return out;
  }
  var files = fs.readdirSync(path.join(ROOT, "train", "runs")).filter(function (f) { return /\.json$/.test(f); }).map(function (f) { return "train/runs/" + f; })
    .concat(fs.readdirSync(path.join(ROOT, "tests", "fixtures")).filter(function (f) { return /^bench_run.*\.json$/.test(f); }).map(function (f) { return "tests/fixtures/" + f; }));
  var seen = {}, guard = [];
  files.forEach(function (f) {
    var j; try { j = JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { return; }
    var rows = j.rows || j; if (!Array.isArray(rows)) return;
    rows.forEach(function (r) {
      if (!r || typeof r.q !== "string") return;
      [["reply", r.reply], ["first", r.first]].forEach(function (x) {
        var t = x[1]; if (typeof t !== "string" || !/^\s*=/m.test(t)) return;
        var k = r.q + "\u0000" + t; if (seen[k]) return; seen[k] = 1;
        var fl = flags(r.q, t); if (fl == null) return;
        guard.push({ file: f, id: r.id, which: x[0], pass: r.pass === true, q: r.q, text: t, today: fl });
      });
    });
  });
  var out = { made: "1.24.54 untouched, " + new Date().toISOString().slice(0, 10), qnums: qnums, lines: lines, guard: guard };
  fs.writeFileSync(path.join(ROOT, "tests", "fixtures", "given_numbers_baseline.json"), JSON.stringify(out, null, 0));
  console.log("baseline: " + Object.keys(qnums).length + " questions, " + Object.keys(lines).length + " formula prompts, " + guard.length + " kept replies (" +
    guard.filter(function (g) { return g.today.length; }).length + " questioned today)");
  process.exit(0);
}, 300);
