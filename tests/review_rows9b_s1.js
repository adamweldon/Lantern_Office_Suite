// Reviewer s1 (2026-12-10): AI_SCHEMATIC_PARALLEL -- for a question asking for parts in parallel, an open circuit of
// one source and 2 to 6 loads of one kind goes back with the wire lines for THIS circuit, and the guide gets one line.
// Replays tests/fixtures/review_rows9b_s1.json (inputs written by a reviewer who did not write the rule).
//   node tests/review_rows9b_s1.js                      against src/lantern.inner.html
//   LANTERN_SRC=<page source> node tests/review_rows9b_s1.js
//   ... --record                                        also writes got/ok into the fixture
"use strict";
var path = require("path"), fs = require("fs");
var R = path.join(__dirname, "..") + "/";
var JSDOM = require(R + "node_modules/jsdom").JSDOM, VirtualConsole = require(R + "node_modules/jsdom").VirtualConsole;
var SRC = process.env.LANTERN_SRC || R + "src/lantern.inner.html", FIX = R + "tests/fixtures/review_rows9b_s1.json";
var inner = fs.readFileSync(SRC, "utf8");
var JS = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var vc = new VirtualConsole();
vc.on("jsdomError", function () {});
var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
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
  var L = w.Lantern, F = JSON.parse(fs.readFileSync(FIX, "utf8")), bad = 0, opens = 0;
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
  function item(q) { return Q.filter(function (x) { return x.q === q; })[0]; }
  function swap(reply, ls) {
    var out = [], put = false;
    reply.split("\n").forEach(function (l) { if (/^(wire|connect|pipe)\b/i.test(l)) { if (!put) { out = out.concat(ls); put = true; } } else out.push(l); });
    return out.join("\n");
  }
  F.cases.forEach(function (c) {
    var ok = true, why = "", got = "";
    try {
      if (c.type === "prompt") {
        var p = L.aiAct.prompt(c.question);
        if (!c.want_guide) { ok = p === c.want_base; got = ok ? "the prompt as before" : "changed: " + p.split("\n").filter(function (l) { return c.want_base.split("\n").indexOf(l) < 0; }).join(" | "); if (!ok) why = "the prompt changed for a question it should not"; }
        else {
          var pl = p.split("\n"), bl = c.want_base.split("\n"), added = pl.filter(function (l) { return bl.indexOf(l) < 0; });
          var at = pl.indexOf(added[0]);
          ok = added.length === 1 && /parallel/i.test(added[0]) && at > 0 && /^wire <ID> <ID>/.test(pl[at - 1]) && pl.slice(0, at).concat(pl.slice(at + 1)).join("\n") === c.want_base;
          got = added.length ? "added: " + added.join(" | ") : "no guide line";
          if (!ok) why = "no single guide line after the wire line";
        }
      } else {
        var m = L.aiAct.build(c.input, c.question), mod = L.aiSchematicParallel;
        if (c.want_lines) {
          if (!mod || typeof mod.lines !== "function") { ok = false; why = "the module AI_SCHEMATIC_PARALLEL is missing"; got = JSON.stringify(m && m.problems); }
          else {
            var ls = mod.lines(c.input, c.question), want = c.want_lines.join("\n");
            got = JSON.stringify(m.problems);
            ok = JSON.stringify(ls) === JSON.stringify(c.want_lines) && m.problems.some(function (x) { return String(x).slice(-want.length) === want; });
            if (!ok) why = "the wire lines were not handed over as they should be";
            else {
              var p2 = swap(c.input, ls), m2 = L.aiAct.build(p2, c.question), it = item(c.question);
              if (!m2.ok) { ok = false; why = "the block with the handed lines pasted in does not build: " + JSON.stringify(m2.problems); }
              else if (it) { var g = L.aiBench.grade(it, p2, { made: m2 }); if (!g.pass) { ok = false; why = "the block with the handed lines fails its grade: " + g.why; } }
            }
          }
        } else {
          got = JSON.stringify(m && m.problems);
          var ls2 = mod && typeof mod.lines === "function" ? mod.lines(c.input, c.question) : null;
          ok = got === JSON.stringify(c.want_problems) && !ls2;
          if (!ok) why = ls2 ? "hands over lines it should not: " + ls2.join(" / ") : "what goes back changed";
        }
      }
    } catch (e) { ok = false; why = "threw: " + String(e && e.message || e).slice(0, 160); }
    var head = ok ? "ok   " : "FAIL ";
    if (c.open && ok) { head = "FAIL "; why = "open case passes: remove the flag"; }
    else if (c.open) { head = "open "; why = why + " (" + (c.open_why || "") + ")"; }
    if (head === "FAIL ") bad++; else if (head === "open ") opens++;
    console.log(head + c.n + " [" + c.kind + "] " + c.note + (head === "ok   " ? "" : " -- " + why));
    if (process.argv.indexOf("--record") >= 0) { c.got = got; c.ok = ok; if (!ok) c.why = why; else delete c.why; }
  });
  if (process.argv.indexOf("--record") >= 0) fs.writeFileSync(FIX, JSON.stringify(F, null, 1));
  if (bad) { console.log(bad + " of " + F.cases.length + " REVIEW ROWS9B S1 CHECKS FAIL"); process.exit(1); }
  console.log("ALL REVIEW ROWS9B S1 CHECKS PASS (" + F.cases.length + ", " + opens + " open)");
  process.exit(0);
}, 80);
