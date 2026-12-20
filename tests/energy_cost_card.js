// energy_cost_card.js -- order e1 (2026-12-16), written by the lead's check-writer before the code: a card for what
// electricity costs, from one or two appliances' watts and hours a day, a number of days and a price per kWh
// (AI_ENERGY_COST). Seen: power-bill failed on all six GitHub runs of 1.24.58 and 1.24.59 and on Adam's 4B on 1.24.56
// and 1.24.57, fridge-bill-b on his 4B on both; the only card shown was total-cost (={price}*{qty}). The questions
// here are the check-writer's own, with its own numbers; the expected cost is worked out here apart from Lantern
// (watt-hours over 1000, times the price).
//   Contract (agent plan e1): cards "energy-cost" (slots watts, hours, days, price) and "energy-cost-two" (slots
//   watts1, hours1, watts2, hours2, days, price); Lantern.aiEnergyCost.parse(question) -> null or {card, values,
//   expected}; where a card of these fits, total-cost is not offered.
"use strict";
var T = require("./cards_boot_1259.js");
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
// [question, [[watts, hours a day], ...], days, price]
var FIT = [
  ["A 40 W fan and a 25 W lamp each run 8 hours a day. Electricity costs 0.12 dollars per kWh. What does that cost over 7 days, in dollars?", [[40, 8], [25, 8]], 7, 0.12],
  ["A 200 W freezer runs 24 hours a day and a 15 W radio runs 6 hours a day. Electricity costs 0.25 euros per kWh. What do they cost over 10 days?", [[200, 24], [15, 6]], 10, 0.25],
  ["A 100 W television runs 4 hours a day. Electricity costs 0.18 dollars per kWh. What does it cost over 30 days?", [[100, 4]], 30, 0.18],
  ["A 1500 W heater runs 3 hours a day. Electricity costs 0.10 dollars per kWh. How much does it cost over 14 days?", [[1500, 3]], 14, 0.10],
  ["A 60 W light runs 10 hours a day. Electricity costs 20 shillings per kWh. What does it cost over 30 days, in shillings?", [[60, 10]], 30, 20],
  ["A 9 W bulb runs 12 hours a day. Electricity costs 0.3 dollars per kWh. What does it cost over 365 days?", [[9, 12]], 365, 0.3],
  ["A 750 W pump and a 50 W light each run 2 hours a day. Electricity costs 0.14 dollars per kWh. What does that cost over 20 days?", [[750, 2], [50, 2]], 20, 0.14],
  ["A 120 W computer runs 9 hours a day and a 30 W printer runs 1 hour a day. Electricity costs 0.22 dollars per kWh. What do they cost over 5 days, in dollars?", [[120, 9], [30, 1]], 5, 0.22],
  ["A 300 W blender runs 1 hour a day. Electricity costs 15 rupees per kWh. What does it cost over 30 days, in rupees?", [[300, 1]], 30, 15],
  ["A 5 W charger and a 10 W lamp each run 6 hours a day. Electricity costs 0.5 dollars per kWh. What does that cost over 60 days?", [[5, 6], [10, 6]], 60, 0.5],
  ["A 2000 W kettle runs 1 hour a day. Electricity costs 0.16 pounds per kWh. What does it cost over 28 days?", [[2000, 1]], 28, 0.16],
  ["An 80 W fridge runs 24 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 7 days?", [[80, 24]], 7, 0.2],
  ["A 45 W fan runs 10 hours a day and a 12 W lamp runs 5 hours a day. Electricity costs 9 cedis per kWh. What do they cost over 31 days?", [[45, 10], [12, 5]], 31, 9]
];
// near-misses: no energy card, and their cards stay as the untouched 1.24.59 gave them (recorded below)
var NOT = [
  ["kWh asked, no price", "A 60 W bulb runs 5 hours a day for 30 days. How many kWh is that?"],
  ["kWh of one run", "How many kWh does a 60 W bulb use in 5 hours?"],
  ["a price for kWh already counted", "Electricity costs 0.15 dollars per kWh. What do 40 kWh cost?"],
  ["things at a price each", "Nails cost 3 shillings each. What do 250 nails cost?"],
  ["no price", "A 60 W bulb runs 5 hours a day. What does it cost over 30 days?"],
  ["a condition", "A 60 W bulb runs 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days if it is off on Sundays?"],
  ["a standing charge", "A 60 W bulb runs 5 hours a day. Electricity costs 0.15 dollars per kWh and 10 dollars a month to connect. What does it cost over 30 days?"],
  ["a count of appliances", "Three 60 W bulbs each run 5 hours a day. Electricity costs 0.15 dollars per kWh. What do they cost over 30 days?"],
  ["no number of days", "A 60 W bulb and a 100 W TV each run 5 hours a day. Electricity costs 0.15 dollars per kWh. What is the cost per day?"],
  ["three appliances", "A 60 W bulb runs 5 hours a day, a 100 W TV runs 3 hours a day and a 40 W radio runs 2 hours a day. Electricity costs 0.15 dollars per kWh. What do they cost over 30 days?"],
  ["energy given in kWh", "A microwave uses 0.4 kWh a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["volts and amps", "A 12 V pump draws 5 A for 2 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["hours a week", "A 60 W bulb runs 5 hours a week. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["money saved, two prices", "A 60 W bulb runs 5 hours a day. Electricity costs 0.15 dollars per kWh by day and 0.08 by night. What does it cost over 30 days?"]
];
var REC = require("path").join(__dirname, "fixtures", "energy_cost_card_not_1.24.59.json");
var w = T.boot(process.argv.filter(function (a, i) { return i > 1 && a !== "--record"; })[0]);
setTimeout(async function () {
  var L = w.Lantern, A = L.assist, fs = require("fs");
  if (process.argv.indexOf("--record") >= 0) {
    var rec = {}; NOT.forEach(function (n) { rec[n[1]] = T.cards(L, n[1]); });
    fs.writeFileSync(REC, JSON.stringify(rec, null, 1) + "\n"); console.log("recorded " + NOT.length + " near-misses to " + REC); process.exit(0);
  }
  var EC = /^energy-cost(-two)?$/;
  var cards = (L.assistCards || []).filter(function (c) { return EC.test(String(c.id)); });
  var one = cards.filter(function (c) { return c.id === "energy-cost"; })[0], two = cards.filter(function (c) { return c.id === "energy-cost-two"; })[0];
  function slots(c) { return c && c.slots ? c.slots.map(function (s) { return s.k; }).join(",") : ""; }
  ok("Lantern.assistCards has energy-cost with the slots watts, hours, days, price", slots(one) === "watts,hours,days,price", one && slots(one));
  ok("Lantern.assistCards has energy-cost-two with the slots watts1, hours1, watts2, hours2, days, price", slots(two) === "watts1,hours1,watts2,hours2,days,price", two && slots(two));
  ok("no energy card's line has a blank that is not one of its slots, and no slot is text", cards.length === 2 && cards.every(function (c) {
    var ks = c.slots.map(function (s) { return s.k; }); return !(String(c.compose).match(/\{[^}]*\}/g) || []).some(function (b) { return ks.indexOf(b.slice(1, -1)) < 0; }) && c.slots.every(function (s) { return !s.text; });
  }), cards.map(function (c) { return c.compose; }));
  ok("Lantern.aiEnergyCost.parse is a function", !!(L.aiEnergyCost && typeof L.aiEnergyCost.parse === "function"));
  function fill(c, v) { var s = String(c.compose); Object.keys(v).forEach(function (k) { s = s.split("{" + k + "}").join(String(v[k])); }); return s; }
  function numsOf(q) { return (q.match(/\d+(?:\.\d+)?/g) || []).map(Number); }
  for (var i = 0; i < FIT.length; i++) {
    var f = FIT[i], q = f[0], want = 0;
    f[1].forEach(function (a) { want += a[0] * a[1]; });
    want = want * f[2] / 1000 * f[3];
    var id = f[1].length === 1 ? "energy-cost" : "energy-cost-two", m = T.ids(L, q);
    ok("fits: " + q + " -> " + id + " first, total-cost not offered", m[0] === id && m.indexOf("total-cost") < 0 && m.filter(function (x) { return EC.test(x); }).length === 1, m);
    var p = null; try { p = L.aiEnergyCost && L.aiEnergyCost.parse ? L.aiEnergyCost.parse(q) : null; } catch (e) { p = { err: e.message }; }
    var c = id === "energy-cost" ? one : two, line = c && p && p.values ? fill(c, p.values) : "", v = null;
    try { v = line ? A.run(line).value : null; } catch (e) { v = "THROW " + e.message; }
    ok("  parse names " + id + ", every value is a number the question gives, and the card's line filled with them gives " + (Math.round(want * 1e6) / 1e6),
      !!p && p.card === id && !!p.values && Object.keys(p.values).every(function (k) { return numsOf(q).indexOf(Number(p.values[k])) >= 0; }) &&
      typeof v === "number" && Math.abs(v - want) <= 1e-9 * Math.max(1, Math.abs(want)) && Math.abs(Number(p.expected) - want) <= 1e-9 * Math.max(1, Math.abs(want)), [p, line, v]);
    if (c && line) {
      var asked = [], res = null;
      try { res = await A.solve(q, { call: function (msgs) { asked.push(msgs.map(function (x) { return typeof x.content === "string" ? x.content : JSON.stringify(x.content); }).join("\n")); return Promise.resolve(line + "\nANSWER: It costs {result}."); } }); } catch (e) { res = { err: e.message }; }
      // (open, not this order's: AI_CHECKS's times-one questions any line that multiplies by 1, even a 1 the question gives --
      // "1 hour a day" -- so a card filled with a 1 takes a second round; that check is owned by no order of this night)
      var hasOne = Object.keys(p.values).some(function (k) { return Number(p.values[k]) === 1; });
      if (hasOne && asked.length !== 1) console.log("open  times-one questions the card's own line filled with a 1: " + q);
      ok("  replay: the first message holds the card's line and not total-cost's, and the line filled is taken in one round (a line with a 1 in it: the first message only)", (asked.length === 1 || hasOne) && asked[0].indexOf(String(c.compose)) >= 0 && asked[0].indexOf("={price}*{qty}") < 0 && res && res.run && Math.abs(res.run.value - want) <= 1e-9 * Math.max(1, want), [asked.length, res && res.run && res.run.value, res && res.err]);
    }
  }
  var rec = {}; try { rec = JSON.parse(fs.readFileSync(REC, "utf8")); } catch (e) { rec = null; }
  ok("the near-misses' record of the untouched 1.24.59 is there", !!rec);
  NOT.forEach(function (n) {
    var is = T.cards(L, n[1]), p = null;
    try { p = L.aiEnergyCost && L.aiEnergyCost.parse ? L.aiEnergyCost.parse(n[1]) : null; } catch (e) { p = "THROW"; }
    ok("no energy card, the cards as on 1.24.59: " + n[0] + " (" + n[1] + ")", !is.some(function (c) { return EC.test(c.id); }) && p === null && !!rec && JSON.stringify(rec[n[1]]) === JSON.stringify(is), [is, p]);
  });
  // the card's line is said above it (what a line gives is never after it: CLAUDE.md, the rows of 1.24.6) -- the card's out names money
  ok("each energy card's out says what its line gives (a cost), with no arrow in it", cards.length === 2 && cards.every(function (c) { return /cost/i.test(String(c.out)) && !/->|=>|\u2192/.test(String(c.out)); }), cards.map(function (c) { return c.out; }));
  function named(list) { return (list || []).filter(function (c) { return /energy/i.test(String(c && (c.id || c.name) || "")); }).length; }
  ok("no check, hint or reader of a reply was added for energy", named(L.assistChecks) === 0 && named(L.assistRejectHints) === 0 && named(L.aiReplyReaders) === 0);
  // the guard: on every bench question, nothing moves but an energy card added first with total-cost taken away beside it;
  // the cards other orders of the same night add (supply-days, total-cost's dozen line) are theirs to judge
  var g = T.guard(L, function (q, was, is) {
    // (total-cost's dozen line is order d1's: read as total-cost's own line here)
    // (1.24.63) and the dozen card of AI_DOZENS, which stands where total-cost stood
    var norm = function (c) { return (c.id === "total-cost" && /\{dozens\}/.test(c.compose)) || c.id === "dozen-cost" ? { id: "total-cost", compose: "={price}*{qty}" } : c; };
    var a = was.filter(function (c) { return c.id !== "supply-days"; }), b = is.map(norm).filter(function (c) { return c.id !== "supply-days"; });
    var e = b.filter(function (c) { return EC.test(c.id); });
    if (!e.length) return JSON.stringify(a) === JSON.stringify(b) ? "" : "cards moved without an energy card";
    if (e.length > 1 || b[0].id !== e[0].id) return "an energy card not alone and first";
    var rest = b.filter(function (c) { return !EC.test(c.id); }), before = a.filter(function (c) { return c.id !== "total-cost"; });
    return JSON.stringify(rest) === JSON.stringify(before) ? "" : "beside the energy card, cards other than total-cost moved";
  });
  ok("the guard: " + g.n + " bench questions of sets A and B keep their 1.24.59 cards, but for an energy card first in place of total-cost (moved: " + g.moved.join(", ") + ")", g.n > 300 && !g.bad.length, g.bad.slice(0, 4));
  // every bench question given an energy card: parse's values in the card's line give the bench's own value
  var wrong = [], given = 0;
  T.questions(L).forEach(function (it) {
    var m = T.ids(L, it.q).filter(function (x) { return EC.test(x); }); if (!m.length) return;
    given++;
    var p = null; try { p = L.aiEnergyCost.parse(it.q); } catch (e) { p = null; }
    var want = L.aiBench.expected ? L.aiBench.expected(it) : null, c = m[0] === "energy-cost" ? one : two, v = null;
    try { v = p && p.values ? A.run(fill(c, p.values)).value : null; } catch (e) { v = null; }
    if (!(typeof v === "number" && typeof want === "number" && Math.abs(v - want) <= 1e-6 * Math.max(1, Math.abs(want)))) wrong.push([it.id, v, want]);
  });
  ok("each of the " + given + " bench questions given an energy card (at least one): its line with parse's values gives the bench's value", given >= 1 && !wrong.length, wrong);
  console.log(fails ? fails + " ENERGY COST CARD FAILURES (" + passes + " passed)" : "ALL ENERGY COST CARD CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 300);
