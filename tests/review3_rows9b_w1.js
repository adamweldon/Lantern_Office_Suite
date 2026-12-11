// Review 3 of AI_WHEEL_CHECK (word-named parts of a MAKE WHEEL), 2026-12-10.
// Replays tests/fixtures/review3_rows9b_w1.json against src/lantern.inner.html
// (or LANTERN_SRC). Kinds: right-left-alone (no problem; the bench passes the
// power-wheel question), silent (no problem), wrong-caught (questioned; every
// corrected line holds only right formulas; the bench fails), word / word-silent
// (Lantern.aiWheelCheck.word). WRITE_GOT=1 writes the "got" values back.
"use strict";
var R = __dirname + "/../";
var fs = require("fs");
var JSDOM = require(R + "node_modules/jsdom").JSDOM, VirtualConsole = require(R + "node_modules/jsdom").VirtualConsole;
var SRC = process.env.LANTERN_SRC || (R + "src/lantern.inner.html");
var FX = R + "tests/fixtures/review3_rows9b_w1.json";
var fx = JSON.parse(fs.readFileSync(FX, "utf8"));
var JS = fs.readFileSync(SRC, "utf8").match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var vc = new VirtualConsole();
var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window;
w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
w.HTMLElement.prototype.scrollIntoView = function () {};
w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.eval(JS);
var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
// my own reading of a formula "X = expr": true when it gives X in two sets of values that obey Ohm's law
var SETS = [{ P: 36, W: 36, V: 12, E: 12, U: 12, I: 3, R: 4 }, { P: 20, W: 20, V: 10, E: 10, U: 10, I: 2, R: 5 }];
function rightFormula(f) {
  var m = /^\s*([A-Z])\s*=\s*(.+)$/.exec(f); if (!m) return false;
  var e = m[2].replace(/²/g, "^2").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/√/g, "sqrt").replace(/\s+x\s+/g, "*").replace(/\s+/g, "");
  e = e.replace(/sqrt/g, "#").replace(/([A-Z0-9\x29])(?=[A-Z\x28#])/g, "$1*").replace(/#/g, "Math.sqrt").replace(/\^/g, "**");
  if (/[^A-Z0-9.*\x2F+\-()Mathsqr]/.test(e)) return false;
  return SETS.every(function (T) {
    var v; try { v = Function("return " + e.replace(/\b([A-Z])\b/g, function (c) { return "(" + T[c] + ")"; }))(); } catch (er) { return false; }
    return Math.abs(v - T[m[1]]) < 1e-9 * Math.max(1, T[m[1]]);
  });
}
setTimeout(function () {
  var L = w.Lantern, fails = 0, opens = 0;
  var Q = L.aiBench && L.aiBench.questions ? L.aiBench.questions("a").concat(L.aiBench.questions("b")) : [];
  var PW = Q.filter(function (q) { return q.id === "make-power-wheel"; })[0];
  fx.cases.forEach(function (c) {
    var ok, got, why = "";
    try {
      if (/^word/.test(c.kind)) {
        if (!L.aiWheelCheck || !L.aiWheelCheck.word) throw new Error("no Lantern.aiWheelCheck.word");
        got = L.aiWheelCheck.word(c.input); ok = got === c.want; got = JSON.stringify(got);
      } else {
        var q = c.question === "POWER" ? PW.q : c.question;
        var made = L.aiAct.build(c.input, q), probs = made.problems || [];
        var g = c.question === "POWER" ? L.aiBench.grade(PW, c.input, { made: made }) : null;
        got = JSON.stringify(probs) + (g ? " bench " + (g.pass ? "pass" : "fail") : "");
        if (c.kind === "right-left-alone") ok = !probs.length && (!g || g.pass);
        else if (c.kind === "silent") ok = !probs.length;
        else {
          var bad = [];
          probs.forEach(function (p) {
            var m = /items as: (.*)$/.exec(p);
            if (m) m[1].split(" | ").forEach(function (f) { if (/=/.test(f) && !rightFormula(f)) bad.push(f); });
          });
          ok = probs.length > 0 && !bad.length && (!g || !g.pass);
          if (bad.length) why = "corrected line holds wrong formula(s): " + bad.join("; ");
        }
      }
    } catch (er) { ok = false; got = "ERROR " + er.message; }
    // an open case ("open": true, "open_why") is printed "open" and counted, not failed; an open case that passes is a FAIL,
    // so the flag cannot hide a change.
    var head = ok ? "ok   " : "FAIL ", note = ok ? "" : got.slice(0, 300) + (why ? " | " + why : "");
    if (c.open && ok) { head = "FAIL "; note = "-- open case passes: remove the flag"; }
    else if (c.open) { head = "open "; note += " -- " + (c.open_why || ""); }
    if (head === "FAIL ") fails++; else if (head === "open ") opens++;
    console.log(head + c.n + " " + c.kind + " " + note);
    c.got = got; c.ok = ok; if (!ok && why) c.why = why;
  });
  if (process.env.WRITE_GOT) fs.writeFileSync(FX, JSON.stringify(fx, null, 1));
  if (fails) { console.log(fails + " of " + fx.cases.length + " REVIEW3 ROWS9B W1 CHECKS FAIL"); process.exit(1); }
  console.log("ALL REVIEW3 ROWS9B W1 CHECKS PASS (" + fx.cases.length + ", " + opens + " open)"); process.exit(0);
}, 80);
