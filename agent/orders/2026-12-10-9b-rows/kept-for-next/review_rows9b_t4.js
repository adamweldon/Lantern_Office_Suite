// review_rows9b_t4.js -- reviewer t4's inputs for AI_TRAVEL_CHECK (Lantern.aiTravel; the "travel" check in
// Lantern.assistChecks), 2026-12-10. Replays tests/fixtures/review_rows9b_t4.json against a page source and compares
// each case with its "want":
//   "null"     the check must say nothing (a right reply, or a question that is not the plain two-of-three case);
//   "line=V"   the check must return a reason ending in "Write =<line>", and Lantern's own run of that line gives V
//              (within 0.1%).
// Every expected value was worked out by hand apart from Lantern. A missing module is a FAIL, not a throw.
//   node tests/review_rows9b_t4.js                                   (src/lantern.inner.html)
//   LANTERN_SRC=/path/to/page.inner.html node tests/review_rows9b_t4.js
"use strict";
var path = require("path"), fs = require("fs");
var ROOT = path.join(__dirname, "..");
var jsdom = require(path.join(ROOT, "node_modules", "jsdom"));
var SRC = process.env.LANTERN_SRC || path.join(ROOT, "src", "lantern.inner.html");
var FIX = path.join(__dirname, "fixtures", "review_rows9b_t4.json");

function boot(file) {
  var inner = fs.readFileSync(file, "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new jsdom.VirtualConsole();
  var dom = new jsdom.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window;
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.eval(js);
  return w;
}

// what the page does with one case: {got, ok}
function judge(L, c) {
  var T = L && L.aiTravel, A = L && L.assist;
  if (!T || typeof T.check !== "function" || !A || typeof A.run !== "function") return { got: "no Lantern.aiTravel", ok: false };
  var run = A.run(c.input), r;
  try { r = T.check(c.question, c.input, run, { text: c.input, parsed: { exprText: c.input }, sources: null }); }
  catch (e) { return { got: "threw: " + e.message, ok: false }; }
  var got = r == null ? "null" : String(r);
  if (c.want === "null") return { got: got, ok: r == null };
  var m = /^line=(.+)$/.exec(c.want);
  if (!m) return { got: got, ok: false };
  var v = parseFloat(m[1]);
  if (r == null) return { got: got, ok: false };
  var lm = /Write =(.+)$/.exec(String(r));
  if (!lm) return { got: got, ok: false };
  var lr = A.run("=" + lm[1]);
  var ok = lr && lr.value != null && Math.abs(lr.value - v) <= Math.abs(v) * 0.001;
  return { got: got + "  [line gives " + (lr ? lr.value : null) + "]", ok: !!ok };
}

var data = JSON.parse(fs.readFileSync(FIX, "utf8"));
var L = null;
try { L = boot(SRC).Lantern; } catch (e) { L = null; }
// an open case (accepted as open by the lead after review 1, 2026-12-10: "open": true, "open_why") is printed "open" and
// counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
var fails = 0, opens = 0, out = [];
data.cases.forEach(function (c) {
  var j = judge(L, c);
  out.push({ n: c.n, got: j.got, ok: j.ok });
  var head = j.ok ? "ok   " : "FAIL ", note = "";
  if (c.open && j.ok) { head = "FAIL "; note = "\n      open case passes: remove the flag"; }
  else if (c.open) { head = "open "; note = "\n      " + (c.open_why || ""); }
  if (head === "FAIL ") fails++; else if (head === "open ") opens++;
  console.log(head + c.n + " [" + c.kind + "] " + c.question + " | " + c.input.replace(/\n/g, "\\n") +
    (j.ok && !c.open ? "" : "\n      want " + c.want + "\n      got  " + j.got) + note);
});
if (process.env.REVIEW_GOT) fs.writeFileSync(process.env.REVIEW_GOT, JSON.stringify(out));
if (fails) { console.log(fails + " of " + data.cases.length + " REVIEW ROWS9B T4 CHECKS FAIL"); process.exit(1); }
console.log("ALL REVIEW ROWS9B T4 CHECKS PASS (" + data.cases.length + ", " + opens + " open)");
process.exit(0);
