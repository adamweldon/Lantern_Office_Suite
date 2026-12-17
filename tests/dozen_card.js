// dozen_card.js -- order d1 (2026-12-16), written by the lead's check-writer before the code: where a question prices
// one thing and asks for "<n> dozen" of them, the total-cost card it is given carries a dozen in its line
// (AI_CARD_DOZEN, through Lantern.assistCardFits). Seen: egg-dozens failed on the 2B (auto and library) on 1.24.58 and
// 1.24.59 with =12*12, on the 0.8B, and on Adam's 9B on 1.24.56 and 1.24.57; the card shown was ={price}*{qty} with
// the numbers line "12 shillings; 3 dozen". The questions here are the check-writer's own, with its own numbers.
//   Contract (agent plan d1): the card keeps its id total-cost; its slots become price ("Price for one") and dozens
//   ("Dozens"), its line ={price}*{dozens}*12, and its pre says a dozen is 12. Only for a price of ONE thing and a
//   whole number of dozens written in digits; anything else keeps ={price}*{qty}.
"use strict";
var T = require("./cards_boot_1259.js");
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
// [question, price of one, dozens]
var FIT = [
  ["Bread rolls cost 4 rupees each. How much do 2 dozen rolls cost?", 4, 2],
  ["Oranges cost 5 shillings each. How much do 4 dozen oranges cost?", 5, 4],
  ["Each mango costs 30 naira. What do 3 dozen mangoes cost?", 30, 3],
  ["Pencils are 0.5 dollars each. How much for 6 dozen pencils?", 0.5, 6],
  ["A candle costs 2 cedis. What do 5 dozen candles cost?", 2, 5],
  ["Eggs are 15 shillings apiece. How much will 2 dozen eggs cost?", 15, 2],
  ["Buns cost 1.5 dollars each. What is the price of 10 dozen buns?", 1.5, 10],
  ["Soap bars cost 25 rupees each. How much do 3 dozen soap bars cost?", 25, 3],
  ["One bottle costs 40 shillings. How much do 2 dozen bottles cost?", 40, 2],
  ["Bolts cost 0.2 dollars each. What do 12 dozen bolts cost?", 0.2, 12],
  ["Each tomato seedling costs 3 rand. How much do 4 dozen seedlings cost?", 3, 4],
  ["Duck eggs sell at 10 pesos each. What do 7 dozen duck eggs cost?", 10, 7]
];
var NOT = [
  ["a price per dozen", "Eggs cost 120 shillings a dozen. How much do 3 dozen eggs cost?"],
  ["a price per dozen, said otherwise", "Eggs cost 120 shillings per dozen. What do 5 dozen cost?"],
  ["the dozen is priced", "A dozen eggs cost 150 rupees. How much do 4 dozen cost?"],
  ["no dozen", "Eggs cost 12 shillings each. How much do 30 eggs cost?"],
  ["other things", "Nails cost 3 shillings each. What do 250 nails cost?"],
  ["how many in dozens, no price", "How many eggs are in 3 dozen?"],
  ["half a dozen, in words", "Eggs cost 12 shillings each. How much do half a dozen eggs cost?"],
  ["a dozen and a half", "Eggs cost 12 shillings each. How much do a dozen and a half eggs cost?"],
  ["dozens and some", "Eggs cost 12 shillings each. How much do 3 dozen and 4 eggs cost?"],
  ["two kinds of thing", "Eggs cost 12 shillings each and loaves 50 shillings each. How much do 3 dozen eggs and 2 loaves cost?"],
  ["the price asked", "I sold 4 dozen eggs for 600 shillings. How much did each egg cost?"],
  ["a box of dozens", "A box holds 2 dozen eggs and costs 200 shillings. What do 3 boxes cost?"],
  ["a baker's dozen", "Rolls cost 4 rupees each. How much do 3 baker's dozens cost?"]
];
var w = T.boot(process.argv[2]);
setTimeout(async function () {
  var L = w.Lantern, A = L.assist;
  function tc(q) { return T.cards(L, q).filter(function (c) { return c.id === "total-cost"; })[0] || null; }
  function full(q) { try { return (A.match(q) || []).filter(function (c) { return c.id === "total-cost"; })[0] || null; } catch (e) { return null; } }
  var base = (L.assistCards || []).filter(function (c) { return c.id === "total-cost"; })[0];
  ok("the total-cost card in Lantern.assistCards is as it was: ={price}*{qty}, slots price and qty", !!base && base.compose === "={price}*{qty}" && base.slots.map(function (s) { return s.k; }).join(",") === "price,qty", base && [base.compose, base.slots]);
  ok("Lantern.aiCardDozen.fit is a function", !!(L.aiCardDozen && typeof L.aiCardDozen.fit === "function"));
  for (var i = 0; i < FIT.length; i++) {
    var f = FIT[i], q = f[0], want = f[1] * f[2] * 12, c = full(q);
    ok("fits: " + q + " -> total-cost with the line ={price}*{dozens}*12", !!c && c.compose === "={price}*{dozens}*12", c && c.compose);
    ok("  its slots are price and dozens, and its pre says a dozen is 12", !!c && c.slots && c.slots.map(function (s) { return s.k; }).join(",") === "price,dozens" && /dozen is 12/i.test(String(c.pre)), c && [c.slots, c.pre]);
    var line = c ? String(c.compose).split("{price}").join(String(f[1])).split("{dozens}").join(String(f[2])) : "", v = null;
    try { v = line ? A.run(line).value : null; } catch (e) { v = "THROW " + e.message; }
    ok("  its line " + line + " gives " + want, typeof v === "number" && Math.abs(v - want) <= 1e-9 * want, v);
    if (c) {
      var asked = [], res = null;
      try { res = await A.solve(q, { call: function (msgs) { asked.push(msgs.map(function (x) { return typeof x.content === "string" ? x.content : JSON.stringify(x.content); }).join("\n")); return Promise.resolve(line + "\nANSWER: They cost {result}."); } }); } catch (e) { res = { err: e.message }; }
      ok("  replay: the first message holds ={price}*{dozens}*12 and not ={price}*{qty}", asked.length === 1 && asked[0].indexOf("={price}*{dozens}*12") >= 0 && asked[0].indexOf("={price}*{qty}") < 0 && res && res.run && Math.abs(res.run.value - want) <= 1e-9 * want, [asked.length, res && res.run && res.run.value, res && res.err]);
    }
  }
  NOT.forEach(function (n) {
    var cs = T.cards(L, n[1]);
    ok("no dozen line: " + n[0] + " (" + n[1] + ")", !cs.some(function (c) { return /dozen/i.test(c.compose); }) && cs.every(function (c) { return c.id !== "total-cost" || c.compose === "={price}*{qty}"; }), cs);
  });
  var t = base ? (function () { try { return L.aiCardDozen && L.aiCardDozen.fit ? L.aiCardDozen.fit("Nails cost 3 shillings each. What do 4 dozen nails cost?", { id: "orbit-period", compose: "=ORBITT({r})", slots: [] }) : null; } catch (e) { return "THROW"; } })() : null;
  ok("fit leaves any card that is not total-cost alone (null)", t === null || t === undefined, t);
  // the guard: on every bench question, nothing moves but total-cost's line given a dozen where the question says "<digits> dozen"
  var g = T.guard(L, function (q, was, is) {
    var other = function (c) { return /^energy-cost(-two)?$/.test(c.id) || c.id === "supply-days"; };
    var a = was.filter(function (c) { return !other(c) && !(c.id === "total-cost" && /\bkwh\b/i.test(q)); }), b = is.filter(function (c) { return !other(c); });
    if (a.length !== b.length) return "cards added or taken away";
    for (var k = 0; k < a.length; k++) {
      if (a[k].id !== b[k].id) return "another card or order";
      if (a[k].compose !== b[k].compose && !(a[k].id === "total-cost" && b[k].compose === "={price}*{dozens}*12" && /\b\d+ dozen\b/i.test(q))) return "a line changed";
    }
    return "";
  });
  ok("the guard: " + g.n + " bench questions keep their 1.24.59 cards and lines, but for total-cost's dozen line (moved: " + g.moved.join(", ") + ")", g.n > 300 && !g.bad.length, g.bad.slice(0, 4));
  var wrong = [], given = 0;
  T.questions(L).forEach(function (it) {
    var c = tc(it.q); if (!c || c.compose !== "={price}*{dozens}*12") return;
    given++;
    var nums = (it.q.match(/\d+(?:\.\d+)?/g) || []), want = L.aiBench.expected ? L.aiBench.expected(it) : null, d = /(\d+) dozen/i.exec(it.q), pr = nums.filter(function (x) { return !d || x !== d[1]; });
    var v = null; try { v = d && pr.length === 1 ? A.run(c.compose.split("{price}").join(pr[0]).split("{dozens}").join(d[1])).value : null; } catch (e) { v = null; }
    if (!(typeof v === "number" && typeof want === "number" && Math.abs(v - want) <= 1e-6 * Math.max(1, Math.abs(want)))) wrong.push([it.id, v, want]);
  });
  ok("each of the " + given + " bench questions given the dozen line (at least one): its line with the question's numbers gives the bench's value", given >= 1 && !wrong.length, wrong);
  function named(list) { return (list || []).filter(function (c) { return /dozen/i.test(String(c && (c.id || c.name) || "")); }).length; }
  ok("no check, hint or reader of a reply was added for dozens", named(L.assistChecks) === 0 && named(L.assistRejectHints) === 0 && named(L.aiReplyReaders) === 0);
  console.log(fails ? fails + " DOZEN CARD FAILURES (" + passes + " passed)" : "ALL DOZEN CARD CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 300);
