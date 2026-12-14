// Second review of AI_SCHEMATIC_PARALLEL by reviewer s1 (2026-12-10): replays tests/fixtures/review2_rows9b_s1.json.
// LANTERN_SRC=<page source> to try another page (default src/lantern.inner.html).
"use strict";
var R = require("path").join(__dirname, "..") + "/";
var fs = require("fs"), crypto = require("crypto");
var J = require(R + "node_modules/jsdom");
var SRC = process.env.LANTERN_SRC || R + "src/lantern.inner.html";
var js = fs.readFileSync(SRC, "utf8").match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var vc = new J.VirtualConsole(); vc.on("jsdomError", function () {});
var dom = new J.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window;
w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
w.HTMLElement.prototype.scrollIntoView = function () {};
w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.eval(js);
var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
var FX = JSON.parse(fs.readFileSync(R + "tests/fixtures/review2_rows9b_s1.json", "utf8"));
function h(s) { return crypto.createHash("sha256").update(String(s)).digest("hex").slice(0, 16); }
setTimeout(function () {
  var L = w.Lantern, bad = 0, opens = 0;
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  FX.cases.forEach(function (c) {
    var why = "";
    try {
      if (c.kind === "prompt-unchanged") {
        var g;
        if (/^every question of sets a and b/.test(c.question)) g = h(Q.map(function (it) { return h(L.aiAct.prompt(it.q)); }).join(""));
        else g = h(L.aiAct.prompt(c.question));
        // (1.24.57) c.kept: the hash of the prompts as 1.24.57 gives them, kept with its reason (kept_why); any other change still fails
        if (g !== c.want && !(c.kept && g === c.kept)) why = "prompt differs";
      } else {
        var it = /^bench:/.test(c.question) ? item(c.question.slice(6)) : null, q = it ? it.q : c.question;
        if (!L.aiSchematicParallel || typeof L.aiSchematicParallel.lines !== "function") why = "no Lantern.aiSchematicParallel.lines";
        else {
          var ln = L.aiSchematicParallel.lines(c.input, q), got = ln ? ln.join(" / ") : "null";
          if (c.want.split("|").indexOf(got) < 0) why = "lines " + got;
          var made = L.aiAct.build(c.input, q);
          // form changed in round 3, 2026-12-10: the lines are now handed over after "the wire lines are:" as well
          if (!ln && (made.problems || []).some(function (p) { return /in place of yours|the wire lines are:/.test(p); })) why = why || "a problem sentence hands over lines";
          if (ln && !why) {
            var body = c.input.split("\n").filter(function (l) { return !/^(wire|connect)\b/i.test(l); }), end = body.pop();
            var pasted = body.concat(ln, [end]).join("\n"), m = L.aiAct.build(pasted, q);
            if (!m.ok || (m.problems || []).length) why = "pasted block: " + JSON.stringify(m.problems);
            else if (it && !L.aiBench.grade(it, pasted, { made: m }).pass) why = "pasted block fails the grade";
          }
        }
      }
    } catch (e) { why = "threw " + String(e && e.message || e).slice(0, 120); }
    // an open case (accepted as open by the lead after round 3, 2026-12-10: "open": true, "open_why") is printed "open" and
    // counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
    var head = why ? "FAIL " : "ok ";
    if (c.open && !why) { head = "FAIL "; why = "open case passes: remove the flag"; }
    else if (c.open) { head = "open "; why = why + " (" + (c.open_why || "") + ")"; }
    if (head === "FAIL ") bad++; else if (head === "open ") opens++;
    console.log(head + c.n + " [" + c.kind + "] " + c.question.slice(0, 90) + (why ? " -- " + why : ""));
  });
  if (bad) { console.log(bad + " of " + FX.cases.length + " REVIEW2 ROWS9B S1 CHECKS FAIL"); process.exit(1); }
  console.log("ALL REVIEW2 ROWS9B S1 CHECKS PASS (" + FX.cases.length + ", " + opens + " open)"); process.exit(0);
}, 100);
