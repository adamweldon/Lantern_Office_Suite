// review2_rows9b_w1.js -- second review (w1) of AI_WHEEL_CHECK's word(): a MAKE WHEEL whose parts are named by their
// quantity's word (Power, Voltage, Current, Resistance, units, other languages, tags) is checked as the same wheel
// named by letters. Cases in tests/fixtures/review2_rows9b_w1.json, written by a reviewer who did not see the rule
// written. LANTERN_SRC=<page source> tries another page; WRITE_GOT=1 writes what it did into the fixture's "got".
"use strict";
var fs = require("fs"), path = require("path");
var JS = require("jsdom");
var SRC = process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var FX = path.join(__dirname, "fixtures", "review2_rows9b_w1.json");
var D = JSON.parse(fs.readFileSync(FX, "utf8"));
function boot(src, cb) {
  var inner = fs.readFileSync(src, "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new JS.VirtualConsole();
  var dom = new JS.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window;
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.eval(js);
  var e = w.document.createEvent("Event"); e.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(e);
  setTimeout(function () { cb(w.Lantern); }, 80);
}
function run(L, c) {
  if (c.test === "word") {
    if (!L.aiWheelCheck || typeof L.aiWheelCheck.word !== "function") return { missing: true, s: "no Lantern.aiWheelCheck.word" };
    return { v: L.aiWheelCheck.word(c.input) };
  }
  var made = L.aiAct.build(c.input, c.question);
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
  var it = Q.filter(function (q) { return q.id === "make-power-wheel"; })[0];
  var g = it && /power wheel/i.test(c.question) ? L.aiBench.grade(it, c.input, { made: made }) : null;
  return { ok: !!(made && made.ok), problems: (made && made.problems) || [], pass: g ? !!g.pass : null, why: g ? g.why : null };
}
function norm(ps, names) {
  var ks = Object.keys(names || {}).sort(function (a, b) { return names[b].length - names[a].length; });
  return ps.map(function (p) { ks.forEach(function (k) { p = p.split(" " + names[k] + " part").join(" " + k + " part"); }); return p; });
}
function judge(c, r, byN, srcR) {
  if (r.missing) return r.s;
  if (c.test === "word") return r.v === c.want ? "" : "word gave “" + r.v + "”";
  var bad = [];
  if (c.want_ok !== undefined && r.ok !== c.want_ok) bad.push("ok " + r.ok);
  if (c.want_none && r.problems.length) bad.push("said: " + r.problems[0]);
  (c.want_has || []).forEach(function (h) { if (!r.problems.some(function (p) { return p.indexOf(h) >= 0; })) bad.push("did not say " + h); });
  (c.want_not || []).forEach(function (h) { if (r.problems.some(function (p) { return p.indexOf(h) >= 0; })) bad.push("said " + h); });
  if (c.want_pass !== undefined && r.pass !== c.want_pass) bad.push("bench pass " + r.pass + (r.why ? " (" + r.why + ")" : ""));
  if (c.want_why && (r.why || "").indexOf(c.want_why) < 0) bad.push("bench why " + r.why);
  if (c.same_as) { var l = byN[c.same_as]; if (JSON.stringify(norm(r.problems, c.names)) !== JSON.stringify(l.problems)) bad.push("not the same as case " + c.same_as + ": " + JSON.stringify(norm(r.problems, c.names)).slice(0, 300) + " vs " + JSON.stringify(l.problems).slice(0, 300)); }
  if (c.want_same_src && srcR && JSON.stringify([r.ok, r.problems]) !== JSON.stringify([srcR.ok, srcR.problems])) bad.push("differs from src");
  return bad.join("; ");
}
function got(c, r) {
  if (r.missing) return r.s;
  if (c.test === "word") return r.v;
  return (r.ok ? "ok" : "not ok") + (r.problems.length ? "; " + r.problems.join(" / ") : "; nothing said") + (r.pass !== null ? "; bench " + (r.pass ? "pass" : "fail: " + r.why) : "");
}
boot(SRC, function (L) {
  var srcPath = path.join(__dirname, "..", "src", "lantern.inner.html");
  function go(LS) {
    var byN = {}, fails = 0, opens = 0;
    D.cases.forEach(function (c) {
      var r; try { r = run(L, c); } catch (e) { r = { missing: true, s: "threw " + String(e).slice(0, 120) }; }
      byN[c.n] = r;
      var sr = null; if (c.want_same_src && LS) { try { sr = run(LS, c); } catch (e) { sr = null; } }
      var why = judge(c, r, byN, sr);
      c.got = got(c, r); c.ok = !why; if (why) c.why = why; else delete c.why;
      // an open case (accepted as open by the lead after round 3, 2026-12-10: "open": true, "open_why") is printed "open" and
      // counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
      var head = why ? "FAIL " : "ok   ";
      if (c.open && !why) { head = "FAIL "; why = "open case passes: remove the flag"; }
      else if (c.open) { head = "open "; why = why + " (" + (c.open_why || "") + ")"; }
      if (head === "FAIL ") fails++; else if (head === "open ") opens++;
      console.log(head + c.n + " " + c.kind + " " + (c.about || c.input) + (why ? " -- " + why : ""));
    });
    if (process.env.WRITE_GOT) fs.writeFileSync(FX, JSON.stringify(D, null, 1));
    if (fails) { console.log(fails + " of " + D.cases.length + " REVIEW2 ROWS9B W1 CHECKS FAIL"); process.exit(1); }
    console.log("ALL REVIEW2 ROWS9B W1 CHECKS PASS (" + D.cases.length + ", " + opens + " open)"); process.exit(0);
  }
  if (path.resolve(SRC) === path.resolve(srcPath)) go(L); else boot(srcPath, go);
});
