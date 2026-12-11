// review2_rows9b_p5.js -- a second reviewer's cases for AI_POWER_AMPS (amps from watts and volts, 1.24.52 candidate).
// Replays tests/fixtures/review2_rows9b_p5.json against src/lantern.inner.html (or LANTERN_SRC) and compares with "want".
"use strict";
var path = require("path"), fs = require("fs");
var ROOT = path.join(__dirname, "..");
var jsdom = require(path.join(ROOT, "node_modules", "jsdom"));
var FILE = process.env.LANTERN_SRC || path.join(ROOT, "src", "lantern.inner.html");
var FIX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_rows9b_p5.json"), "utf8"));
function boot() {
  var inner = fs.readFileSync(FILE, "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new jsdom.VirtualConsole(); vc.on("jsdomError", function () {});
  var dom = new jsdom.JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window;
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {}; w.alert = function () {};
  w.eval(js);
  return new Promise(function (res) { setTimeout(function () { res(w.Lantern); }, 60); });
}
function r4(x) { return x == null ? "null" : String(Math.round(x * 1e4) / 1e4); }
async function got(L, c) {
  var P = L.aiPowerAmps;
  if (c.mode === "card") return L.assist.match(c.q).some(function (k) { return k.id === "amps-watts"; }) ? "offered" : "not offered";
  if (!P || typeof P.check !== "function") return "MISSING Lantern.aiPowerAmps";
  if (c.mode === "check") {
    var p = L.assist.parseReply(c.input), run = L.assist.run(p.exprText);
    var r = P.check(c.q, p.exprText, run, { text: c.input, parsed: p, sources: null });
    if (!r) return "null";
    var m = String(r).match(/Write (=\S+?)\.?$/);
    return m ? "Write " + m[1] : "reason without a line: " + r;
  }
  if (c.mode === "solve") {
    var i = 0, out = await L.assist.solve(c.q, { call: function () { var t = c.input[Math.min(i, c.input.length - 1)]; i++; return Promise.resolve(t); } });
    return "rounds " + out.rounds + " value " + r4(out.run && out.run.value);
  }
  return "unknown mode";
}
boot().then(async function (L) {
  var bad = 0, n = 0, opens = 0, write = process.argv[2] === "--write";
  for (var k = 0; k < FIX.cases.length; k++) {
    var c = FIX.cases[k], g;
    try { g = await got(L, c); } catch (e) { g = "THREW " + e.message; }
    n++;
    var ok = g === c.want;
    if (write) { c.got = g; c.ok = ok; }
    // an open case (accepted as open by the lead after round 3, 2026-12-10: "open": true, "open_why") is printed "open" and
    // counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
    var head = ok ? "ok   " : "FAIL ", note = "";
    if (c.open && ok) { head = "FAIL "; note = " | open case passes: remove the flag"; }
    else if (c.open) { head = "open "; note = " | " + (c.open_why || ""); }
    if (head === "FAIL ") bad++; else if (head === "open ") opens++;
    console.log(head + c.n + " [" + c.kind + "] " + c.q.slice(0, 80) + " | want " + c.want + (ok && !c.open ? "" : " | got " + g) + note);
  }
  if (write) fs.writeFileSync(path.join(__dirname, "fixtures", "review2_rows9b_p5.json"), JSON.stringify(FIX, null, 1) + "\n");
  if (bad) { console.log(bad + " of " + n + " REVIEW2 ROWS9B P5 CHECKS FAIL"); process.exit(1); }
  console.log("ALL REVIEW2 ROWS9B P5 CHECKS PASS (" + n + ", " + opens + " open)");
  process.exit(0);
});
