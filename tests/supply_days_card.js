// supply_days_card.js -- order s1 (2026-12-16), written by the lead's check-writer before the code: a card for how
// many days a store lasts, from how many people (or animals) share it, how much each uses a day and how much is
// stored (AI_SUPPLY_DAYS). Seen: water-days failed on Adam's 4B on 1.24.56 and 1.24.57 (=5*40, then =2000/800, then
// NEED) and on the 2B (library) on 1.24.58 and 1.24.59 (=2000/40*5); no card was shown. The questions here are the
// check-writer's own, with its own numbers; the expected days are worked out here apart from Lantern.
//   Contract (agent plan s1): card "supply-days", slots stored, people, each (in that order), line
//   ={stored}/({people}*{each}); Lantern.aiSupplyDays.parse(question) -> null or {values, expected}. Offered only for a
//   whole plain question: one count of users, one amount each per day, one store in the same unit, asking the days.
"use strict";
var T = require("./cards_boot_1259.js");
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
// [question, stored, users, each a day]
var FIT = [
  ["A camp of 12 people drinks 3 litres per person per day. How many days will a 500 litre drum last?", 500, 12, 3],
  ["A family of 4 uses 50 litres of water per person per day. How many days does a 1000 litre tank last?", 1000, 4, 50],
  ["8 people each eat 0.5 kg of maize a day. How many days will a 90 kg sack last?", 90, 8, 0.5],
  ["A household of 6 uses 30 litres of water per person per day. How many days will a 3000 litre tank last?", 3000, 6, 30],
  ["20 goats each drink 4 litres of water a day. How many days does a 2000 litre tank last?", 2000, 20, 4],
  ["A school of 150 pupils uses 2 litres of water per pupil per day. How many days will a 5000 litre tank last?", 5000, 150, 2],
  ["A family of 3 eats 0.4 kg of rice per person per day. How many days will a 25 kg bag of rice last?", 25, 3, 0.4],
  ["There are 10 people and each uses 15 litres of water a day. How many days will a 1200 litre tank last?", 1200, 10, 15],
  ["5 workers each drink 2.5 litres a day. How many days will a 200 litre barrel last?", 200, 5, 2.5],
  ["A family of 7 uses 20 litres of water per person per day. How long, in days, will a 2800 litre tank last?", 2800, 7, 20],
  ["A clinic of 25 patients uses 8 litres of water per patient per day. How many days will a 1000 litre tank last?", 1000, 25, 8],
  ["A group of 9 people uses 6 litres of water per person per day. How many days does a 270 litre container last?", 270, 9, 6]
];
var NOT = [
  ["a leak, no people", "A tank holds 2000 litres and leaks 40 litres a day. How many days until it is empty?"],
  ["litres asked", "A family of 5 uses 40 litres of water per person per day. How many litres do they use in a week?"],
  ["a total a day, not each", "A family of 5 uses 200 litres a day in total. How many days does a 2000 litre tank last?"],
  ["rain coming in", "A family of 5 uses 40 litres of water per person per day. How many days does a 2000 litre tank last if it rains 100 litres a day?"],
  ["another unit for the store", "A family of 5 uses 40 litres of water per person per day. How many days does a 2 cubic metre tank last?"],
  ["two tanks", "A family of 5 uses 40 litres of water per person per day. How many days do two 1000 litre tanks last?"],
  ["a fill", "A pump fills a 2000 litre tank at 40 litres a minute. How many minutes until it is full?"],
  ["the size asked", "A family of 5 uses 40 litres of water per person per day. How big a tank do they need for 10 days?"],
  ["half full", "A family of 5 uses 40 litres of water per person per day. A 2000 litre tank is half full. How many days will it last?"],
  ["feed for days", "12 goats eat 800 g of feed each a day. How much feed do they need for 30 days, in kg?"],
  ["a second use", "A family of 5 uses 40 litres of water per person per day and 100 litres for the garden. How many days does a 2000 litre tank last?"],
  ["per week", "A family of 5 uses 40 litres of water per person per week. How many days does a 2000 litre tank last?"],
  ["fuel by distance", "A car uses 6 litres of fuel per 100 km. How many days does a 50 litre tank last?"],
  ["grams against kilograms", "8 people each eat 500 g of maize a day. How many days will a 90 kg sack last?"]
];
var REC = require("path").join(__dirname, "fixtures", "supply_days_card_not_1.24.59.json");
var w = T.boot(process.argv.filter(function (a, i) { return i > 1 && a !== "--record"; })[0]);
setTimeout(async function () {
  var L = w.Lantern, A = L.assist, fs = require("fs");
  if (process.argv.indexOf("--record") >= 0) {
    var r0 = {}; NOT.forEach(function (n) { r0[n[1]] = T.cards(L, n[1]); });
    fs.writeFileSync(REC, JSON.stringify(r0, null, 1) + "\n"); console.log("recorded " + NOT.length + " near-misses to " + REC); process.exit(0);
  }
  var card = (L.assistCards || []).filter(function (c) { return c.id === "supply-days"; })[0];
  ok("Lantern.assistCards has supply-days with the slots stored, people, each and the line ={stored}/({people}*{each})", !!card && card.slots.map(function (s) { return s.k; }).join(",") === "stored,people,each" && card.compose === "={stored}/({people}*{each})" && card.slots.every(function (s) { return !s.text; }), card && [card.slots, card.compose]);
  ok("its out says days, with no arrow", !!card && /\bdays\b/.test(String(card.out)) && !/->|=>|\u2192/.test(String(card.out)), card && card.out);
  ok("Lantern.aiSupplyDays.parse is a function", !!(L.aiSupplyDays && typeof L.aiSupplyDays.parse === "function"));
  function numsOf(q) { return (q.match(/\d+(?:\.\d+)?/g) || []).map(Number); }
  for (var i = 0; i < FIT.length; i++) {
    var f = FIT[i], q = f[0], want = f[1] / (f[2] * f[3]), m = T.ids(L, q);
    ok("fits: " + q + " -> supply-days first", m[0] === "supply-days" && m.filter(function (x) { return x === "supply-days"; }).length === 1, m);
    var p = null; try { p = L.aiSupplyDays && L.aiSupplyDays.parse ? L.aiSupplyDays.parse(q) : null; } catch (e) { p = { err: e.message }; }
    var line = card && p && p.values ? card.compose.split("{stored}").join(String(p.values.stored)).split("{people}").join(String(p.values.people)).split("{each}").join(String(p.values.each)) : "", v = null;
    try { v = line ? A.run(line).value : null; } catch (e) { v = "THROW " + e.message; }
    ok("  parse gives stored " + f[1] + ", people " + f[2] + ", each " + f[3] + " (numbers the question gives) and the line gives " + (Math.round(want * 1e6) / 1e6),
      !!p && !!p.values && Number(p.values.stored) === f[1] && Number(p.values.people) === f[2] && Number(p.values.each) === f[3] &&
      ["stored", "people", "each"].every(function (k) { return numsOf(q).indexOf(Number(p.values[k])) >= 0; }) &&
      typeof v === "number" && Math.abs(v - want) <= 1e-9 * want && Math.abs(Number(p.expected) - want) <= 1e-9 * want, [p, line, v]);
    if (card && line) {
      var asked = [], res = null;
      try { res = await A.solve(q, { call: function (msgs) { asked.push(msgs.map(function (x) { return typeof x.content === "string" ? x.content : JSON.stringify(x.content); }).join("\n")); return Promise.resolve(line + "\nANSWER: It lasts {result} days."); } }); } catch (e) { res = { err: e.message }; }
      ok("  replay: the first message holds the card's line, and the line filled is taken in one round", asked.length === 1 && asked[0].indexOf(card.compose) >= 0 && res && res.run && Math.abs(res.run.value - want) <= 1e-9 * want, [asked.length, res && res.run && res.run.value, res && res.err]);
    }
  }
  var rec = null; try { rec = JSON.parse(fs.readFileSync(REC, "utf8")); } catch (e) { rec = null; }
  ok("the near-misses' record of the untouched 1.24.59 is there", !!rec);
  NOT.forEach(function (n) {
    var is = T.cards(L, n[1]), p = null;
    try { p = L.aiSupplyDays && L.aiSupplyDays.parse ? L.aiSupplyDays.parse(n[1]) : null; } catch (e) { p = "THROW"; }
    ok("no supply-days card, the cards as on 1.24.59: " + n[0] + " (" + n[1] + ")", !is.some(function (c) { return c.id === "supply-days"; }) && p === null && !!rec && JSON.stringify(rec[n[1]]) === JSON.stringify(is), [is, p]);
  });
  function named(list) { return (list || []).filter(function (c) { return /supply/i.test(String(c && (c.id || c.name) || "")); }).length; }
  ok("no check, hint or reader of a reply was added for supply-days", named(L.assistChecks) === 0 && named(L.assistRejectHints) === 0 && named(L.aiReplyReaders) === 0);
  var g = T.guard(L, function (q, was, is) {
    // (the energy cards and total-cost beside a kWh price are order e1's, total-cost's dozen line order d1's)
    var other = function (c) { return /^energy-cost(-two)?$/.test(c.id) || (c.id === "total-cost" && /\bkwh\b/i.test(q)); };
    // (1.24.63) and the dozen card of AI_DOZENS, which stands where total-cost stood
    var norm = function (c) { return (c.id === "total-cost" && /\{dozens\}/.test(c.compose)) || c.id === "dozen-cost" ? { id: "total-cost", compose: "={price}*{qty}" } : c; };
    var a = was.filter(function (c) { return !other(c); }), b = is.map(norm).filter(function (c) { return !other(c); });
    if (b.length && b[0].id === "supply-days") b = b.slice(1);
    if (b.some(function (c) { return c.id === "supply-days"; })) return "supply-days not first";
    return JSON.stringify(a) === JSON.stringify(b) ? "" : "cards moved beside supply-days";
  });
  ok("the guard: " + g.n + " bench questions keep their 1.24.59 cards, but for supply-days added first (moved: " + g.moved.join(", ") + ")", g.n > 300 && !g.bad.length, g.bad.slice(0, 4));
  var wrong = [], given = 0;
  T.questions(L).forEach(function (it) {
    if (T.ids(L, it.q).indexOf("supply-days") < 0) return;
    given++;
    var p = null; try { p = L.aiSupplyDays.parse(it.q); } catch (e) { p = null; }
    var want = L.aiBench.expected ? L.aiBench.expected(it) : null, v = null;
    try { v = p && p.values ? A.run(card.compose.split("{stored}").join(p.values.stored).split("{people}").join(p.values.people).split("{each}").join(p.values.each)).value : null; } catch (e) { v = null; }
    if (!(typeof v === "number" && typeof want === "number" && Math.abs(v - want) <= 1e-6 * Math.max(1, Math.abs(want)))) wrong.push([it.id, v, want]);
  });
  ok("each of the " + given + " bench questions given supply-days (at least one): its line with parse's values gives the bench's value", given >= 1 && !wrong.length, wrong);
  console.log(fails ? fails + " SUPPLY DAYS CARD FAILURES (" + passes + " passed)" : "ALL SUPPLY DAYS CARD CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 300);
