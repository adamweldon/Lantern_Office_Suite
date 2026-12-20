// review_dozens_1263.js -- the review of AI_DOZENS (order h1, 2026-12-19) by an agent that did not write it.
// Replays every input of tests/fixtures/review_dozens_1263/cases.json (436 written before the module was read,
// 138 after, marked "before") against src/lantern.inner.html (or LANTERN_SRC), and the same page with AI_DOZENS cut out.
// Kinds: fair (the card may be shown, filled with the reviewer's values; no card is a safe miss), either (a card is
// allowed only if its filled line gives the reviewer's answer), look and unrelated (no dozen-cost card, parse null).
// Also: every question the module does not read has the same cards (ids and lines) and the same route as with the
// module cut out; a question read has dozen-cost shown and no total-cost; no parse takes over 50 ms.
// Ends "ALL REVIEW DOZENS 1263 CHECKS PASS" (exit 0), else "<n> REVIEW DOZENS 1263 FAILURES" (exit 1).
"use strict";
var fs = require("fs"), path = require("path"), os = require("os");
var T = require("./cards_boot_1259.js");
var SRC = process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var CASES = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_dozens_1263", "cases.json"), "utf8"));
var src = fs.readFileSync(SRC, "utf8");
var MOD = (src.match(/\n\/\/ MODULE: AI_DOZENS - START[\s\S]*?\/\/ MODULE: AI_DOZENS - END\n/) || [""])[0];
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "review_dozens_"));
fs.writeFileSync(path.join(TMP, "dropped.html"), MOD ? src.replace(MOD, "\n") : src);
var w = T.boot(SRC), wd = T.boot(path.join(TMP, "dropped.html"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " " + JSON.stringify(info).slice(0, 1500))); } }
function J(x) { return JSON.stringify(x); }
function evalLine(s) {
  var e = String(s).replace(/^=/, "");
  if (!/^[0-9.*+\-\/() e]+$/.test(e)) return null;
  try { return Function("return (" + e + ");")(); } catch (x) { return null; }
}
function same(a, b) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)); }
setTimeout(function () {
  var L = w.Lantern, LD = wd.Lantern;
  ok("the module is there and parse is a function", !!MOD && !!L.aiDozens && typeof L.aiDozens.parse === "function" && !LD.aiDozens);
  function route(Lx, q) { try { return Lx.catalog && Lx.catalog.route ? Lx.catalog.route(q) : null; } catch (e) { return { err: e.message }; } }
  var tally = { fairRight: 0, fairMiss: 0, eitherRight: 0, eitherMiss: 0, lookNone: 0 }, wrong = [], moved = [], vanish = [], slow = [], rows = [];
  CASES.forEach(function (c) {
    var t0 = Date.now(), p = null, err = null;
    try { p = L.aiDozens.parse(c.q); } catch (e) { err = e.message; }
    var ms = Date.now() - t0;
    if (ms > 50) slow.push([c.id, ms]);
    var t1 = Date.now(), cards = T.cards(L, c.q), ms2 = Date.now() - t1;
    var ids = cards.map(function (x) { return x.id; }), card = cards.filter(function (x) { return x.id === "dozen-cost"; })[0];
    var line = null, val = null;
    if (card && p && p.values) {
      line = card.compose; Object.keys(p.values).forEach(function (k) { line = line.split("{" + k + "}").join(String(p.values[k])); });
      val = evalLine(line);
    }
    rows.push({ id: c.id, shown: !!card, values: p && p.values, expected: p && p.expected, line: line, value: val, want: c.answer, ms: ms, cards_ms: ms2 });
    if (err) { wrong.push([c.id, c.q.slice(0, 120), "parse threw " + err]); return; }
    if (p && !card) vanish.push([c.id, c.q.slice(0, 120), ids]);
    if (p && ids.indexOf("total-cost") >= 0) wrong.push([c.id, c.q.slice(0, 120), "total-cost beside dozen-cost"]);
    if (card && !p) wrong.push([c.id, c.q.slice(0, 120), "card shown, parse null"]);
    if (card) {
      var right = c.answer !== null && same(val, c.answer) && same(p.expected, c.answer);
      if (c.kind === "fair" && right) tally.fairRight++;
      else if (c.kind === "either" && right) tally.eitherRight++;
      else wrong.push([c.id, c.kind, c.q.slice(0, 120), line, val, "want " + c.answer]);
    } else {
      if (p) wrong.push([c.id, c.q.slice(0, 120), "parse read but no card"]);
      if (c.kind === "fair") tally.fairMiss++; else if (c.kind === "either") tally.eitherMiss++; else tally.lookNone++;
      // not read: the cards and the route are as with the module cut out
      if (J(cards) !== J(T.cards(LD, c.q)) || J(route(L, c.q)) !== J(route(LD, c.q))) moved.push([c.id, c.q.slice(0, 90), ids, T.ids(LD, c.q)]);
    }
    if (p && c.kind !== "fair" && c.kind !== "either") wrong.push([c.id, c.kind, c.q.slice(0, 120), "parse read a look-alike", p]);
  });
  var nb = CASES.filter(function (c) { return c.before; }).length;
  console.log("inputs " + CASES.length + " (" + nb + " before reading the module); " + J(tally));
  if (process.env.REVIEW_ROWS) fs.writeFileSync(process.env.REVIEW_ROWS, J(rows, null, 0));
  ok("at least 400 inputs, at least 400 of them written before reading", CASES.length >= 400 && nb >= 400, [CASES.length, nb]);
  ok("no wrong line: every card shown has the reviewer's value, no look-alike or unrelated question read or carded", !wrong.length, wrong);
  ok("a question read has dozen-cost shown (total-cost never vanishes for a question left unanswered)", !vanish.length, vanish);
  ok("a question not read has the cards and route it has with AI_DOZENS cut out", !moved.length, moved.slice(0, 10));
  ok("no parse over 50 ms", !slow.length, slow);
  ok("the fair ones that fit the grammar get the card (at least 80 right)", tally.fairRight >= 80, tally);
  console.log(fails ? fails + " REVIEW DOZENS 1263 FAILURES (" + passes + " passed)" : "ALL REVIEW DOZENS 1263 CHECKS PASS");
  process.exit(fails ? 1 : 0);
}, 300);
