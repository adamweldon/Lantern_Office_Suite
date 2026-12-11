// review2_rows9b_c1.js -- the second review (reviewer c1) of AI_CONVERT_READ (Lantern.aiConvertRead): a CONVERT of a
// unit into itself read as the number, and CONVERT(PLANET(..),"km","m") read with PLANET's own unit. Replays the
// reviewer's own inputs (fixtures/review2_rows9b_c1.json) against the page source (LANTERN_SRC, else src/) and
// compares each with what a right rule does ("want"). Cases given as messages go through Lantern.ai.complete with a
// scripted server reply, so the reader runs as it does on a model's reply. Also: every bench question's own line
// (sets a and b) must keep its value.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var SRC = process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var inner = fs.readFileSync(SRC, "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_rows9b_c1.json"), "utf8"));
var vc = new VirtualConsole(), errs = [];
vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window; w.HTMLCanvasElement.prototype.getContext = function () { return null; }; w.fetch = function () { return Promise.reject(new Error("no network")); };
w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
w.eval(js);
setTimeout(async function () {
  var L = w.Lantern, CR = L.aiConvertRead, AI = L.ai, fails = 0, n = 0, opens = 0, got = [];
  function ok(name, cond, info) { n++; if (cond) console.log("ok   " + name); else { fails++; console.log("FAIL " + name + (info ? "  " + info : "")); } }
  ok("boot clean", errs.length === 0, errs.join(" | "));
  var mine = /a unit changed into itself|PLANET gives/;
  for (var i = 0; i < FX.cases.length; i++) {
    var c = FX.cases[i], out, label = "#" + c.n + " " + c.kind + ": " + c.input.split("\n")[0].slice(0, 70);
    if (!CR || typeof CR.read !== "function") { ok(label, false, "no Lantern.aiConvertRead"); got.push("(no module)"); continue; }
    try {
      if (Array.isArray(c.question)) {
        // through the AI's own path: the reply as a server gave it, then every reader
        AI.server.state = "ready"; AI.resolve = function () { return "server"; };
        var reply = c.input;
        AI.callServer = function () { return Promise.resolve(reply); };
        var t = await AI.complete(c.question, { noGuard: true });
        var said = (AI.lastRead || []).filter(function (s) { return mine.test(s); });
        // the other readers may change other things: take this reader's part only
        out = said.length ? CR.read(c.input, c.question).text : c.input;
        if (said.length && t.indexOf(out.split("\n")[0]) < 0) out = t;
      } else out = CR.read(c.input, c.question).text;
    } catch (e) { out = "(threw " + e.message + ")"; }
    var g = out === c.input ? "unchanged" : out;
    got.push(g);
    // an open case (accepted as open by the lead after round 3, 2026-12-10: "open": true, "open_why") is printed "open" and
    // counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
    if (c.open && g === c.want) ok(label, false, "open case passes: remove the flag");
    else if (c.open) { n++; opens++; console.log("open " + label + "  want " + JSON.stringify(c.want) + " got " + JSON.stringify(g) + "  " + (c.open_why || "")); }
    else ok(label, g === c.want, "want " + JSON.stringify(c.want) + " got " + JSON.stringify(g));
  }
  // every bench question's own line keeps its value
  if (CR && CR.read && L.aiBench) {
    var bad = [];
    ["a", "b"].forEach(function (set) {
      L.aiBench.questions(set).forEach(function (q) {
        if (!q.x) return;
        var line = "=" + q.x, r = CR.read(line, q.q).text;
        if (r === line) return;
        var v1, v2;
        try { v1 = L.formula.evaluate(q.x); } catch (e) { v1 = "err"; }
        try { v2 = L.formula.evaluate(r.slice(1)); } catch (e) { v2 = "err"; }
        if (!(typeof v1 === "number" && typeof v2 === "number" && Math.abs(v1 - v2) <= 1e-9 * Math.max(1, Math.abs(v1)))) bad.push(q.id + ": " + line + " -> " + r);
      });
    });
    ok("bench lines (sets a and b) keep their values", !bad.length, bad.join(" | "));
  } else ok("bench lines (sets a and b) keep their values", false, "no module or no bench");
  if (process.env.REVIEW_GOT) fs.writeFileSync(process.env.REVIEW_GOT, JSON.stringify(got));
  if (fails) { console.log(fails + " of " + n + " REVIEW2 ROWS9B C1 CHECKS FAILED"); process.exit(1); }
  console.log("ALL REVIEW2 ROWS9B C1 CHECKS PASS (" + n + ", " + opens + " open)");
  process.exit(0);
}, 50);
