// Second review (t4) of AI_TRAVEL_CHECK (Lantern.aiTravel; Lantern.assistChecks id "travel").
// Replays tests/fixtures/review2_rows9b_t4.json. Each reply is read with
// Lantern.assist.parseReply and checked as ASSIST_CORE checks it. Two cases are also
// played through Lantern.assist.solve with scripted replies.
// LANTERN_SRC=<page source> points it at another page (default src/lantern.inner.html).
"use strict";
var path = require("path"), fs = require("fs");
var R = path.join(__dirname, "..");
var jsdom = require(path.join(R, "node_modules/jsdom"));
var SRC = process.env.LANTERN_SRC || path.join(R, "src/lantern.inner.html");
var inner = fs.readFileSync(SRC, "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var dom = new jsdom.JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: new jsdom.VirtualConsole() });
var w = dom.window;
w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {}; w.alert = function () {};
w.eval(js);
var L = w.Lantern, A = L.assist, T = L.aiTravel;
var F = JSON.parse(fs.readFileSync(path.join(R, "tests/fixtures/review2_rows9b_t4.json"), "utf8"));
var fails = 0, n = 0, opens = 0, write = process.argv.indexOf("--write") >= 0;
function judge(c) {
  if (!T || typeof T.check !== "function") return { ok: false, got: "no Lantern.aiTravel.check" };
  var reg = (L.assistChecks || []).some(function (f) { return f.id === "travel"; });
  if (!reg) return { ok: false, got: "no check with id travel in Lantern.assistChecks" };
  var p = A.parseReply(c.input), run = A.run(p.exprText), r = null;
  if (run.value != null) r = T.check(c.question, p.exprText, run, { text: c.input, parsed: p, sources: null });
  if (c.want === "null") return { ok: r == null, got: r == null ? "null" : String(r) };
  var v = parseFloat(c.want.slice(5)), m = r && String(r).match(/Write (=.*)$/);
  if (!m) return { ok: false, got: r == null ? "null" : String(r) };
  var rv = A.run(m[1]).value;
  return { ok: rv != null && Math.abs(rv - v) <= Math.abs(v) * 1e-4, got: String(r) };
}
F.cases.forEach(function (c) {
  n++;
  var j; try { j = judge(c); } catch (e) { j = { ok: false, got: "threw " + e.message }; }
  if (write) { c.got = j.got; c.ok = j.ok; }
  // an open case (accepted as open by the lead after round 3, 2026-12-10: "open": true, "open_why") is printed "open" and
  // counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
  var head = j.ok ? "ok   " : "FAIL ", note = "";
  if (c.open && j.ok) { head = "FAIL "; note = "\n      open case passes: remove the flag"; }
  else if (c.open) { head = "open "; note = "\n      " + (c.open_why || ""); }
  if (head === "FAIL ") fails++; else if (head === "open ") opens++;
  console.log(head + c.n + " [" + c.kind + "] " + c.question.slice(0, 70) + (j.ok && !c.open ? "" : "\n      want " + c.want + "; got " + j.got) + note);
});
// through Lantern.assist.solve: a right round trip must not be turned into a one-way answer,
// a right answer in hours and minutes must not be questioned
var S = [
  { q: "A car drives 100 km at 50 km/h to a town and comes back. How many hours does it take?",
    replies: ["=2*100/50\nANSWER: It takes {result} hours there and back.", "=100/50\nANSWER: {result} hours"], want: 4 },
  { q: "How many hours does it take to drive 150 km at 60 km/h?",
    replies: ["=150/60*60\nANSWER: It takes {result} minutes, which is 2 hours 30 minutes.", "=150/60\nANSWER: {result} hours"], want: 150 }
];
(async function () {
  for (var i = 0; i < S.length; i++) {
    n++;
    var s = S[i], k = 0, ok, got;
    try {
      var r = await A.solve(s.q, { call: function () { var t = s.replies[Math.min(k, s.replies.length - 1)]; k++; return Promise.resolve(t); } });
      got = r.run && r.run.value; ok = got === s.want && k === 1;
      got = got + " after " + k + " call(s)";
    } catch (e) { ok = false; got = "threw " + e.message; }
    if (!ok) fails++;
    console.log((ok ? "ok   " : "FAIL ") + "solve " + (i + 1) + " " + s.q.slice(0, 70) + (ok ? "" : "\n      want " + s.want + " after 1 call; got " + got));
  }
  if (write) fs.writeFileSync(path.join(R, "tests/fixtures/review2_rows9b_t4.json"), JSON.stringify(F, null, 1) + "\n");
  if (fails) { console.log(fails + " of " + n + " REVIEW2 ROWS9B T4 CHECKS FAILED"); process.exit(1); }
  console.log("ALL REVIEW2 ROWS9B T4 CHECKS PASS (" + n + ", " + opens + " open)"); process.exit(0);
})();
