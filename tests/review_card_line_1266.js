// review_card_line_1266.js -- the review of AI_CARD_LINE (order h1, 1.24.66) by a reviewer who did not write it. Made-up
// questions: ones a recipe card reads rightly, ones that only look like a card's (a last step more, one number more,
// another thing asked in the card's own words), each with the card's line and a number typed under it. Every reply is
// put through Lantern.assist.solve twice, with the module and with it cut out. tests/fixtures/review_1266_card_line/
// has the inputs (a row: family, question, right number, is the card's line the right sum, the line, the number typed
// ("@": the line's own value), what kind of reply, and "KNOWN" where the page of 1.24.66's candidate was wrong) and
// FINDINGS.md. A row is wrong when a line that is not the answer is handed back to copy, or accepted without the
// question 1.24.65 asked; when a right number is handed another line; when a round is added; or when a copied line is
// still questioned.
// Usage: node tests/review_card_line_1266.js [src/lantern.inner.html]
"use strict";
var J = require("jsdom"), fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
var JS = fs.readFileSync(process.argv[2] || path.join(ROOT, "src", "lantern.inner.html"), "utf8").match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var S = "// MODULE: AI_CARD_LINE - START", E = "// MODULE: AI_CARD_LINE - END", a0 = JS.indexOf(S), b0 = JS.indexOf(E), MOD = a0 >= 0 && b0 > a0;
var ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1266_card_line", "inputs.json"), "utf8"));
function load(js) {
  var w = new J.JSDOM("<!DOCTYPE html><html><head></head><body><div id=\"app\"></div></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: new J.VirtualConsole() }).window;
  w.eval(js); return w.Lantern;
}
var HANDED = /Reply with these two lines and nothing else:\n(=[^\n]*)\nANSWER: \{result\}(?: [A-Za-z\/]+)?$/, fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + "  " + JSON.stringify(info || "").slice(0, 1500)); } }
async function solve(L, q, reply, obey) {
  var sent = [], o = await L.assist.solve(q, { lookup: false, call: async function (m) {
    var t = String(m[m.length - 1].content), h = sent.length && obey ? HANDED.exec(t) : null;
    sent.push(t); return h ? t.slice(t.indexOf(h[1])) : reply;
  } });
  return { back: sent.slice(1), rounds: o.rounds, value: o.run ? o.run.value : null, flags: o.flags || [] };
}
(async function () {
  var L = load(JS), L0 = MOD ? load(JS.slice(0, a0) + JS.slice(b0 + E.length)) : L, fresh = [], known = {}, mended = {}, n = 0, good = 0, agreed = 0, shape = [];
  for (var i = 0; i < ROWS.length; i++) {
    var x = ROWS[i], typed = x[5] === "@" ? String(+L.assist.run(x[4]).value.toPrecision(5)) : x[5];
    var rep = x[4] + "\n=" + typed + "\nANSWER: The answer is " + typed + ".", bad = "";
    var r = await solve(L, x[1], rep), z = MOD ? await solve(L0, x[1], rep) : r, h = HANDED.exec(r.back[0] || "");
    if (h) {
      if (!x[3]) bad = "a line that is not the answer is handed back";
      else if (/^right/.test(x[6])) bad = "a right number is handed the line";
      else {
        good++;
        var o = await solve(L, x[1], rep, true);
        if (h[1] !== x[4] || /NEED/.test(r.back[0]) || o.rounds !== 2 || o.flags.length || o.value !== L.assist.run(x[4]).value) bad = "the line, copied, does not end it";
      }
    } else if (z.rounds > r.rounds && !r.flags.length) { if (x[3]) agreed++; else bad = "a line that is not the answer is accepted, and was questioned before"; }
    if (r.rounds > z.rounds || (r.value !== z.value && Math.abs(r.value - z.value) > 1e-9 * Math.abs(z.value))) bad = "a round more, or another value";
    if (/Lantern worked out your recipe line/.test(r.back.join("\n")) && !h) shape.push(r.back[0]);
    if (bad && x[7] !== "KNOWN") fresh.push([i, x[0], x[1], x[4], typed, bad]);
    if (bad && x[7] === "KNOWN") { n++; known[x[0]] = (known[x[0]] || 0) + 1; }
    if (!bad && x[7] === "KNOWN") mended[x[0]] = (mended[x[0]] || 0) + 1;
    if (process.env.MARK) { x.length = 7; if (bad) x.push("KNOWN"); }
  }
  if (process.env.MARK) fs.writeFileSync(process.env.MARK, "[\n" + ROWS.map(function (y) { return JSON.stringify(y); }).join(",\n") + "\n]\n");
  Object.keys(known).forEach(function (k) { console.log("KNOWN " + k + ": " + known[k] + " rows wrong"); });
  Object.keys(mended).forEach(function (k) { console.log("KNOWN NOW RIGHT " + k + ": " + mended[k] + " rows"); });
  console.log("known rows wrong today: " + n + " of " + ROWS.length + "; right lines handed back: " + good + "; right numbers no longer questioned: " + agreed);
  ok("1 no row is wrong that was not known", !fresh.length, fresh.slice(0, 6));
  ok("2 the message ends with the two lines to write, nothing after them", !shape.length, shape.slice(0, 2));
  if (MOD) ok("3 the module still does its work: a right line is handed back, a right number left alone", good > 500 && agreed > 500, [good, agreed]);
  console.log(fails ? fails + " REVIEW CARD_LINE 1266 FAILURES" : "ALL REVIEW CARD_LINE 1266 CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("REVIEW CARD_LINE 1266 THREW " + (e && e.stack || e)); process.exit(1); });
