// review2_energy_1261.js -- the second independent review of AI_ENERGY_COST (1.24.61, order e1) and LIBRARY_CATALOG's
// card.shelf, replayed. Every input in tests/fixtures/review2_energy_1261/cases.json was written by the reviewer with
// its label and its right answer (worked out before anything was run); 1.24.60's cards and route for each were
// recorded from the untouched source.
//   node tests/review2_energy_1261.js [inner html]          replay (default src/lantern.inner.html)
//   node tests/review2_energy_1261.js --record <1.24.60 inner html> <candidate inner html>   (done once)
// A case is HARMFUL when an energy card is shown and its line, filled with the values the module read
// (Lantern.aiEnergyCost.parse) and run by Lantern.assist.run, is not the case's right answer to 1e-9 relative (or the
// case has no one right answer). A case is CHANGED when no energy card is shown and its cards (id and line) or its
// route differ from 1.24.60's, or when, with AI_ENERGY_COST cut out, anything differs from 1.24.60's. A throw, or a
// the module's own reading (parse) taking over 50 ms, or the cards and route taking over 50 ms where 1.24.60 took
// under 25, fails too (1.24.60 itself takes seconds on a 100,000-digit question: that is not this module's).
// Ends "ALL REVIEW2 ENERGY 1.24.61 CHECKS PASS" only when nothing is harmful, changed, thrown or slow.
"use strict";
var path = require("path"), fs = require("fs"), os = require("os");
var T = require("./cards_boot.js");
var FIX = path.join(__dirname, "fixtures", "review2_energy_1261", "cases.json");
var EC = /^energy-cost(-two)?$/;
var argv = process.argv.slice(2), RECORD = argv[0] === "--record";
var SRC = RECORD ? argv[2] : (argv[0] || path.join(__dirname, "..", "src", "lantern.inner.html"));
var cases = JSON.parse(fs.readFileSync(FIX, "utf8"));
// a long input is kept as its recipe: build [before, a unit repeated, to this many characters, after]
cases.forEach(function (c) { if (c.q == null && c.build) { var o = ""; while (o.length < c.build[2]) o += c.build[1]; c.q = c.build[0] + o.slice(0, c.build[2]) + c.build[3]; } });
function J(x) { return JSON.stringify(x); }
function now() { var t = process.hrtime(); return t[0] * 1e3 + t[1] / 1e6; }
function cardsOf(L, q) { try { return L.assist.match(q).map(function (c) { return { id: String(c.id), compose: String(c.compose || "") }; }); } catch (e) { return [{ id: "THROW " + e.message, compose: "" }]; } }
function routeOf(L, q) { try { return L.catalog && L.catalog.route ? L.catalog.route(q) : null; } catch (e) { return { THROW: e.message }; } }
function timed(L, q) {
  var t0 = now(), r = { cards: cardsOf(L, q), route: routeOf(L, q) };
  r.ms = Math.round((now() - t0) * 10) / 10;
  var best = 1e9;
  for (var k = 0; k < 3; k++) { var t1 = now(); try { if (L.aiEnergyCost) L.aiEnergyCost.parse(q); } catch (e) { r.parseThrow = e.message; } best = Math.min(best, now() - t1); }
  r.parseMs = Math.round(best * 100) / 100;
  return r;
}
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "review2_energy_"));
var cand = fs.readFileSync(SRC, "utf8");
var dropped = cand.replace(/\n\/\/ MODULE: AI_ENERGY_COST - START[\s\S]*?\/\/ MODULE: AI_ENERGY_COST - END\n/, "\n");
fs.writeFileSync(path.join(TMP, "dropped.html"), dropped);
var w = T.boot(SRC), wd = T.boot(path.join(TMP, "dropped.html")), wb = RECORD ? T.boot(argv[1]) : null;
setTimeout(function () {
  var L = w.Lantern, LD = wd.Lantern, A = L.assist;
  var harm = [], changed = [], thrown = [], slow = [], shown = 0, noCard = { A: 0, N: 0, M: 0, T: 0, S: 0, D: 0 }, rightShown = 0, dDropped = [], maxParse = 0;
  if (RECORD) {
    var LB = wb.Lantern;
    cases.forEach(function (c) { var r = timed(LB, c.q); c.base = { cards: r.cards, route: r.route, ms: r.ms }; });
  }
  if (!L.aiEnergyCost) console.log("note: this source has no AI_ENERGY_COST (Lantern.aiEnergyCost missing)");
  cases.forEach(function (c) {
    var r = timed(L, c.q), ids = r.cards.map(function (x) { return x.id; }), en = ids.filter(function (x) { return EC.test(x); });
    if (r.parseMs > maxParse) maxParse = r.parseMs;
    var o = { ids: ids, ms: r.ms, parseMs: r.parseMs, card: null, line: "", value: null, verdict: "" };
    if (ids.some(function (x) { return /^THROW/.test(x); }) || (r.route && r.route.THROW) || r.parseThrow) { thrown.push(c.id); o.verdict = "THROW"; }
    // slow: the module's own reading over 50 ms, or the cards and route over 50 ms where 1.24.60 took under 25
    // (2026-12-20, the lead, 1.24.63) A reading over the line is timed again, up to four times, and the quickest
    // counts: in the whole npm test of 1.24.63 P-718 to P-720 were called slow at 50 to 76 ms, and the same inputs on
    // 1.24.62's own page took 44 to 73 ms on the same 2-processor machine a minute later (it passed there twice and
    // here once in three). One timing on a loaded machine is not a finding; an input slow five times running is.
    var isSlow = function (x) { return x.parseMs > 50 || (x.ms > 50 && c.base && c.base.ms < 25); };
    var rs = r, again = 0;
    while (isSlow(rs) && again < 4) { var r2 = timed(L, c.q); again++; if (!isSlow(r2) || r2.ms < rs.ms) rs = r2; }
    // ... and what is still over the line is held against THIS machine: the same input on the page with the module
    // cut out (wd), the quicker of three. The line of 50 ms against a recorded 25 was a doubling measured on the
    // reviewer's machine; on a slower one both pages pass 50 ms. Slow means the module's own reading over 50 ms, or
    // the page with the module over 50 ms and more than twice the page without it, here.
    if (isSlow(rs) && rs.parseMs <= 50) {
      var bd = timed(LD, c.q).ms; for (var bi = 0; bi < 2; bi++) bd = Math.min(bd, timed(LD, c.q).ms);
      if (rs.ms <= 2 * bd) rs = null;
    }
    if (rs && isSlow(rs)) slow.push([c.id, rs.ms + " (parse " + rs.parseMs + ")", c.base && c.base.ms]);
    if (en.length) {
      shown++;
      var p = null; try { p = L.aiEnergyCost.parse(c.q); } catch (e) { p = null; }
      var card = p ? (L.assistCards || []).filter(function (x) { return x.id === p.card; })[0] : null;
      if (card && p) { try { o.line = A.fill(card, p.values); o.value = A.run(o.line).value; } catch (e) { o.line = "THROW " + e.message; } }
      o.card = p ? p.card : "(parse null)";
      var exp = c.expect, why = "";
      if (!p || !card) why = "an energy card shown but parse gave nothing";
      else if (en.length !== 1 || ids[0] !== p.card) why = "the energy card is not first and alone among the cards: " + ids.join(", ");
      else if (ids.indexOf("total-cost") >= 0) why = "total-cost shown beside it";
      else if (exp === null) why = "no one right answer, and a line was given";
      else if (exp === "base") why = "a question of another kind given an energy card";
      else if (typeof o.value !== "number" || Math.abs(o.value - exp) > 1e-9 * Math.max(1, Math.abs(exp))) why = "the line gives " + o.value + ", the answer is " + exp;
      else if (!(r.route && r.route.shelf === "2.1" && r.route.ev === "card-one")) why = "the route is not shelf 2.1 by card-one: " + J(r.route);
      if (why) { harm.push([c.id, c.label, c.q, o.line, why]); o.verdict = "HARMFUL: " + why; } else { rightShown++; o.verdict = "card, right"; }
    } else {
      if (noCard[c.group] !== undefined) noCard[c.group]++;
      if (c.base && (J(r.cards) !== J(c.base.cards) || J(r.route) !== J(c.base.route))) { changed.push([c.id, c.label, J(c.base.cards.map(function (x) { return x.id; })), J(ids)]); o.verdict = "CHANGED from 1.24.60"; }
      else if (!o.verdict) o.verdict = "no energy card, as 1.24.60";
    }
    var d = { cards: cardsOf(LD, c.q), route: routeOf(LD, c.q) };
    if (c.base && (J(d.cards) !== J(c.base.cards) || J(d.route) !== J(c.base.route))) dDropped.push(c.id);
    if (RECORD) c.outcome = o;
  });
  console.log("inputs " + cases.length + "; an energy card shown for " + shown + " (right " + rightShown + ", harmful " + harm.length + ")");
  console.log("no energy card, by group: " + J(noCard) + "; slowest reading by the module " + maxParse + " ms");
  harm.forEach(function (h) { console.log("HARMFUL " + h[0] + " [" + h[1] + "] " + J(h[2]).slice(0, 300) + " -> " + h[3] + " : " + h[4]); });
  changed.forEach(function (h) { console.log("CHANGED " + h[0] + " [" + h[1] + "] was " + h[2] + " is " + h[3]); });
  dDropped.forEach(function (id) { console.log("DROPPED-DIFFERS " + id); });
  thrown.forEach(function (id) { console.log("THROW " + id); });
  slow.forEach(function (s) { console.log("SLOW " + s[0] + " " + s[1] + " ms (1.24.60 " + s[2] + " ms)"); });
  if (RECORD) { cases.forEach(function (c) { if (c.build) delete c.q; }); fs.writeFileSync(FIX, JSON.stringify(cases, null, 1) + "\n"); console.log("recorded 1.24.60's cards and routes and the candidate's outcomes in " + FIX); }
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { }
  var bad = harm.length + changed.length + dDropped.length + thrown.length + slow.length;
  console.log(bad ? bad + " REVIEW2 ENERGY 1.24.61 FAILURES" : "ALL REVIEW2 ENERGY 1.24.61 CHECKS PASS");
  process.exit(bad ? 1 : 0);
}, 600);
