// review2_card_line_1266.js -- the second review of AI_CARD_LINE (order h1b, 1.24.66), by a reviewer who did not write
// it. Made-up questions and replies (tests/fixtures/review2_1266_card_line/inputs.json) go through Lantern.assist.solve
// with the module and with it cut out. Asked of each row: a line handed back only where the reviewer read the question as
// asking for what that line gives; no reply newly sent back; no wrong reply that was questioned and now is not. The rows
// that fail today carry "known": the number of the finding in FINDINGS.md. No model runs: the second reply is the first.
// Usage: node tests/review2_card_line_1266.js [src/lantern.inner.html]
"use strict";
var J = require("jsdom"), fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
var inner = fs.readFileSync(process.argv[2] || path.join(ROOT, "src", "lantern.inner.html"), "utf8");
var JS = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var S = "// MODULE: AI_CARD_LINE - START", E = "// MODULE: AI_CARD_LINE - END", a = JS.indexOf(S), b = JS.indexOf(E);
var CUT = a >= 0 && b > a ? JS.slice(0, a) + JS.slice(b + E.length) : JS;
function load(js) {
  var w = new J.JSDOM("<!DOCTYPE html><body></body>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: new J.VirtualConsole() }).window;
  w.alert = function () {}; w.scrollTo = function () {}; w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; }; w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.eval(js);
  var e = w.document.createEvent("Event"); e.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(e);
  return w.Lantern;
}
async function solve(L, q, reply) {
  var sent = [], o = await L.assist.solve(q, { lookup: false, call: async function (m) { sent.push(String(m[m.length - 1].content)); return reply; } });
  return { back: sent.slice(1), value: o.run ? o.run.value : null };
}
(async function () {
  var rows = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1266_card_line", "inputs.json"), "utf8"));
  var N = load(JS), O = load(CUT), pass = 0, fail = 0, still = {}, mended = {}, handed = 0, i;
  for (i = 0; i < rows.length; i++) {
    var x = rows[i], n = await solve(N, x.q, x.r), o = await solve(O, x.q, x.r), bad = "";
    var h = /two lines and nothing else:\n(=[^\n]*)\nANSWER: /.exec(n.back[0] || "");
    if (h) { handed++; if (!x.hand || h[1] !== x.r.split("\n")[0]) bad = "a line handed back: " + h[1]; }
    if (n.back.length && !o.back.length) bad = "newly sent back";
    if (!n.back.length && o.back.length && !x.right) bad = "a wrong reply no longer questioned";
    if (x.known) { if (bad) { still[x.known] = (still[x.known] || 0) + 1; pass++; } else { (mended[x.known] = mended[x.known] || []).push(x); pass++; } }
    else if (bad) { fail++; if (fail <= 40) console.log("FAIL  " + bad + "  [" + x.g + "] " + x.q + " | " + x.r.replace(/\n/g, " / ")); }
    else pass++;
  }
  console.log(rows.length + " replies, " + handed + " lines handed back");
  Object.keys(still).sort().forEach(function (k) { console.log("known  finding " + k + ": " + still[k] + " rows still as FINDINGS.md says"); });
  Object.keys(mended).sort().forEach(function (k) {
    console.log("KNOWN NOW RIGHT  finding " + k + ": " + mended[k].length + " rows, take \"known\" off them");
    mended[k].slice(0, 5).forEach(function (x) { console.log("  " + x.q + " | " + x.r.replace(/\n/g, " / ")); });
  });
  console.log(fail ? fail + " REVIEW2 CARD_LINE 1266 CHECKS FAILED" : "ALL REVIEW2 CARD_LINE 1266 CHECKS PASS (" + pass + ")");
  process.exit(fail ? 1 : 0);
})();
