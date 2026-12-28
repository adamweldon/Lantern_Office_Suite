// energy_bill_card.js -- order e1 (2026-12-17), written by the sub-lead before any module code: the electricity-bill
// card tried a second time, the new way. Seen: power-bill fails on all six GitHub runs of 1.24.58 and 1.24.59 (the
// 0.8B, 2B and 4B, both prompts) and on Adam's 4B; fridge-bill-b on his 4B. Last night's card (AI_ENERGY_COST, kept in
// agent/orders/2026-12-16-rows-join/taken-out/) matched a sentence's shape with free words in it, and a third review
// found 253 of 667 questions given a wrong line ("a 60 W equivalent led", "a 60 W twin bulbs", "30 hours a day",
// "15 units per kWh"). The new try reads the question as a closed grammar: every word is one the plan lists, every
// number is one of the card's blanks with its unit, nothing is left over; else no card (agent/orders/2026-12-17-helps/
// plan.json, order e1, has the grammar).
// What this test holds, in order:
//   A. the four checks kept from last night, which a new try must pass before a reviewer sees it:
//      tests/energy_cost_card.js, tests/review_cards_1260.js, tests/review2_cards_1260.js and the third review's
//      replay (tests/fixtures/review3_1260_energy/replay.js, with its base made here from git lantern-1.24.59);
//   B. the shelf: each energy card says its own shelf ("2.1", as total-cost's) and LIBRARY_CATALOG's route() reads it,
//      so where an energy card is shown the route is the one total-cost gave (card-one on 2.1), and everywhere else
//      it is 1.24.60's, key for key;
//   C. the rarity: the energy cards stay out of the search index (index: false), so the index's entries, every bench
//      question's search scores and its sure passages are 1.24.60's to the ninth decimal (C1 and C2, since 1.24.67, on
//      the page with the Voice's two entries taken out, C0: tests/voice_entries_1267.js says why);
//   D. the grammar, on the sub-lead's own questions (none is in a review's inputs): the fair ones get the right card
//      with the right line, the traps and the questions with a number left over get no energy card and keep 1.24.60's
//      cards;
//   E. the contracts and droppability: Lantern.catalog's keys and route()'s keys as on 1.24.60; every card but the
//      two new ones and total-cost's when as on 1.24.60; with AI_ENERGY_COST cut out the cards and routes are 1.24.60's.
// Run it in a scratch copy of the repository whose src/lantern.inner.html is the candidate (the kept replays read
// that path): node tests/energy_bill_card.js
// Needs git refs lantern-1.24.59 and lantern-1.24.60 (or origin/...): git fetch origin lantern-1.24.59 lantern-1.24.60
// Ends "ALL ENERGY BILL CARD CHECKS PASS" (exit 0), else "<n> ENERGY BILL CARD FAILURES" (exit 1).
"use strict";
var path = require("path"), fs = require("fs"), os = require("os"), cp = require("child_process");
var REPO = path.join(__dirname, ".."), SRC = path.join(REPO, "src", "lantern.inner.html");
var T = require("./cards_boot_1259.js");
var VE = require("./voice_entries_1267.js");
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 900))); } }
function gitSrc(v) {
  var refs = ["lantern-" + v, "origin/lantern-" + v];
  for (var i = 0; i < refs.length; i++) {
    try { var s = cp.execFileSync("git", ["-C", REPO, "show", refs[i] + ":src/lantern.inner.html"], { maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString(); if (s) return s; } catch (e) { }
  }
  return "";
}
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "energy_bill_card_"));
var B60 = gitSrc("1.24.60"), B59 = gitSrc("1.24.59");
if (!B60 || !B59) { console.log("FAIL git lantern-1.24.59 and lantern-1.24.60 are needed here: git fetch origin lantern-1.24.59 lantern-1.24.60"); console.log("1 ENERGY BILL CARD FAILURES (0 passed)"); process.exit(1); }

// ---- A. the kept checks, each run as it stands
function child(name, args, pass) {
  var r = cp.spawnSync(process.execPath, args, { cwd: REPO, encoding: "utf8", maxBuffer: 256 << 20, timeout: 900000 });
  var out = String(r.stdout || "") + String(r.stderr || ""), last = out.trim().split("\n").slice(-1)[0] || "";
  var bad = out.split("\n").filter(function (l) { return /^(FAIL|WRONG)/.test(l); });
  ok(name + ": " + last.slice(0, 160), r.status === 0 && pass.test(out), bad.slice(0, 6).concat(r.error ? [String(r.error)] : []));
}
child("A1 tests/energy_cost_card.js", [path.join(__dirname, "energy_cost_card.js")], /ALL ENERGY COST CARD CHECKS PASS/);
child("A2 tests/review_cards_1260.js", [path.join(__dirname, "review_cards_1260.js")], /ALL CARDS REVIEW CHECKS PASS/);
child("A3 tests/review2_cards_1260.js", [path.join(__dirname, "review2_cards_1260.js")], /ALL CARDS2 REVIEW CHECKS PASS/);
var R3 = path.join(__dirname, "fixtures", "review3_1260_energy"), R3T = path.join(TMP, "review3");
fs.mkdirSync(R3T);
fs.copyFileSync(path.join(R3, "replay.js"), path.join(R3T, "replay.js"));
fs.copyFileSync(path.join(R3, "inputs.json"), path.join(R3T, "inputs.json"));
fs.writeFileSync(path.join(R3T, "base.inner.html"), B59);
child("A4 the third review's replay (667 inputs)", [path.join(R3T, "replay.js"), REPO], /ALL ENERGY3 REVIEW CHECKS PASS/);

// ---- the sub-lead's own questions: [question, [[watts, hours a day], ...], days, price] for the fair ones
var FAIR = [
  ["A 60 W lamp runs 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?", [[60, 5]], 30, 0.15],
  ["A 1200 W kettle runs 0.5 hours a day. Electricity costs 12 rupees per kWh. How much does it cost over 31 days, in rupees?", [[1200, 0.5]], 31, 12],
  ["An 85 W freezer runs 24 hours a day. Electricity costs 0.3 euros per kWh. What does that cost over 365 days?", [[85, 24]], 365, 0.3],
  ["A 40 watt radio runs 3 hours a day. Electricity costs 25 shillings per kWh. What does it cost over 7 days, in shillings?", [[40, 3]], 7, 25],
  ["A 900 W iron runs 1 hour a day. Electricity costs 80 naira per kWh. What does it cost over 20 days?", [[900, 1]], 20, 80],
  ["A 65 W laptop runs for 8 hours a day. Electricity costs 1.2 cedis per kWh. How much does it cost over 22 days?", [[65, 8]], 22, 1.2],
  ["A 250 W water pump runs 2 hours per day. Electricity costs 0.18 dollars per kWh. What does it cost over 90 days, in dollars?", [[250, 2]], 90, 0.18],
  ["A 10 W router runs 24 hours a day. Electricity costs 4 pesos per kWh. What does it cost over 30 days?", [[10, 24]], 30, 4],
  ["A 700 W rice cooker runs 1 hour a day. Electricity costs 3 kwacha per kWh. What does it cost over 14 days, in kwacha?", [[700, 1]], 14, 3],
  ["A 100 W sewing machine runs 6 hours a day. Electricity costs 1.8 rand per kWh. What does it cost over 26 days?", [[100, 6]], 26, 1.8],
  ["A 5 W charger runs 1 hour a day. Electricity costs 1 dollar per kWh. What does it cost over 1 day?", [[5, 1]], 1, 1],
  ["A 1500 watts heater runs 3 hours a day. Electricity costs 0.11 dollars per kWh. What does it cost over 60 days?", [[1500, 3]], 60, 0.11],
  ["A 60W bulb runs 4 hours a day. Electricity costs 0.2 euros per kWh. What does it cost over 30 days?", [[60, 4]], 30, 0.2],
  ["A 60 W BULB runs 5 hours a day.  Electricity costs 0.15 Dollars per KWH. What does it cost over 30 days?", [[60, 5]], 30, 0.15],
  ["A 60 W lamp and a 40 W fan each run 6 hours a day. Electricity costs 0.2 dollars per kWh. What do they cost over 30 days?", [[60, 6], [40, 6]], 30, 0.2],
  ["A 150 W television and a 20 W radio each run 4 hours a day. Electricity costs 9 cedis per kWh. What does that cost over 10 days, in cedis?", [[150, 4], [20, 4]], 10, 9],
  ["A 300 W fridge and a 50 W ceiling fan each run 12 hours a day. Electricity costs 0.25 euros per kWh. How much do they cost over 7 days?", [[300, 12], [50, 12]], 7, 0.25],
  ["A 1000 W heater runs 2 hours a day and a 15 W charger runs 3 hours a day. Electricity costs 0.12 pounds per kWh. What do they cost over 28 days, in pounds?", [[1000, 2], [15, 3]], 28, 0.12],
  ["A 45 W desk lamp runs 5 hours a day and a 120 W computer runs 7 hours a day. Electricity costs 14 rupees per kWh. What does that cost over 30 days?", [[45, 5], [120, 7]], 30, 14],
  ["A 2000 W toaster runs 0.1 hours a day and an 800 W microwave runs 0.25 hours a day. Electricity costs 0.16 dollars per kWh. What do both cost over 30 days?", [[2000, 0.1], [800, 0.25]], 30, 0.16]
];
// traps: a card line filled from these numbers would not be the answer (or there is no one answer)
var TRAP = [
  ["equivalent rating", "A 75 W-equivalent lamp runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["rated, not drawn", "A 60 W rated lamp runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["half power", "A 60 W bulb runs 4 hours a day on half power. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["days a week", "A 60 W bulb runs 4 hours a day, 5 days a week. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["weekdays", "A 60 W bulb runs 4 hours a day on weekdays. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["a count in words", "Two 60 W bulbs run 4 hours a day. Electricity costs 0.2 dollars per kWh. What do they cost over 30 days?"],
  ["a count in figures", "A 60 W bulb in each of 3 rooms runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["a plural after a", "A 60 W bulbs run 4 hours a day. Electricity costs 0.2 dollars per kWh. What do they cost over 30 days?"],
  ["a set", "A 60 W set of lamps runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["2 x", "A 2 x 60 W lamp runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["a fee", "A 60 W bulb runs 4 hours a day. Electricity costs 0.2 dollars per kWh plus a 5 dollar fee. What does it cost over 30 days?"],
  ["a tax", "A 60 W bulb runs 4 hours a day. Electricity costs 0.2 dollars per kWh before a tax of 10 percent. What does it cost over 30 days?"],
  ["price in cents, asked in dollars", "A 60 W bulb runs 4 hours a day. Electricity costs 20 cents per kWh. What does it cost over 30 days, in dollars?"],
  ["price in dollars, asked in euros", "A 60 W bulb runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days, in euros?"],
  ["no money", "A 60 W bulb runs 4 hours a day. Electricity costs 0.2 units per kWh. What does it cost over 30 days?"],
  ["more than a day", "A 60 W bulb runs 26 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["kilowatts", "A 60 kW pump runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["milliwatts", "A 60 mW lamp runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["watt-hours", "A 60 Wh lamp runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["its own power", "A 60 W solar lamp runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["minutes", "A 60 W bulb runs 4 minutes a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["hours a week", "A 60 W bulb runs 4 hours a week. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"],
  ["houses", "A 60 W bulb runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days for 4 houses?"],
  ["saved", "A 60 W bulb runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it save over 30 days?"],
  ["asked backwards", "A 60 W bulb runs 4 hours a day. Electricity costs 0.2 dollars per kWh. How many days until it costs 10 dollars?"],
  ["a condition after", "A 60 W bulb runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days? It is off on Sundays."],
  ["a correction after", "A 60 W bulb runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days? No, it runs 6 hours a day."],
  ["shared hours", "A 60 W bulb and a 100 W TV together run 5 hours a day. Electricity costs 0.15 dollars per kWh. What do they cost over 30 days?"],
  ["one or the other", "A 60 W bulb or a 100 W TV runs 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["one of two asked", "A 60 W bulb and a 100 W TV each run 5 hours a day. Electricity costs 0.15 dollars per kWh. What does the TV cost over 30 days?"],
  ["it, of two", "A 60 W bulb and a 100 W TV each run 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["they, of one", "A 60 W bulb runs 5 hours a day. Electricity costs 0.15 dollars per kWh. What do they cost over 30 days?"],
  ["hours a week, the second", "A 60 W bulb runs 5 hours a day and a 100 W TV runs 3 hours a week. Electricity costs 0.15 dollars per kWh. What do they cost over 30 days?"],
  ["cents asked of two", "A 60 W bulb and a 100 W TV each run 5 hours a day. Electricity costs 0.15 dollars per kWh. What does that cost over 30 days, in cents?"],
  ["part power", "An 800 W microwave runs 0.25 hours a day at 50 percent power. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["up to", "A 60 W bulb runs up to 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["at least", "A 60 W bulb runs at least 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["half the month", "A 60 W bulb runs 5 hours a day for half the month. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["two prices", "A 60 W bulb runs 5 hours a day. Electricity costs 0.15 dollars per kWh at night and 0.25 dollars per kWh by day. What does it cost over 30 days?"],
  ["a duty cycle", "A 60 W fridge runs 24 hours a day but its compressor is on a third of the time. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["per 10 kWh", "A 60 W bulb runs 5 hours a day. Electricity costs 1.5 dollars per 10 kWh. What does it cost over 30 days?"],
  ["per MWh", "A 60 W bulb runs 5 hours a day. Electricity costs 150 dollars per MWh. What does it cost over 30 days?"],
  ["a motor's output", "A 750 W motor runs 4 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["an amplifier's peak", "A 500 W peak speaker runs 3 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["a generator", "A 900 W generator runs 4 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["an unplugged one", "A 60 W lamp runs 5 hours a day when plugged in. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"]
];
// a number left over: the card's line may even be right, but the rule is that nothing is left over (the queue's lesson 1)
var LEFT = [
  ["a voltage", "A 60 W lamp runs 5 hours a day on a 230 V supply. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["rooms", "A 60 W lamp runs 5 hours a day in a 4 room house. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["a year", "A 60 W lamp bought in 2019 runs 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?"],
  ["a third appliance", "A 60 W lamp runs 5 hours a day and a 100 W TV runs 3 hours a day and a 40 W radio runs 2 hours a day. Electricity costs 0.15 dollars per kWh. What do they cost over 30 days?"]
];

// ---- boot the candidate, 1.24.60 and the candidate with AI_ENERGY_COST cut out
var cand = fs.readFileSync(SRC, "utf8");
var dropped = cand.replace(/\n\/\/ MODULE: AI_ENERGY_COST - START[\s\S]*?\/\/ MODULE: AI_ENERGY_COST - END\n/, "\n");
fs.writeFileSync(path.join(TMP, "b60.html"), B60);
fs.writeFileSync(path.join(TMP, "dropped.html"), dropped);
fs.writeFileSync(path.join(TMP, "novoice.html"), VE.cut(cand));   // (1.24.67) for C1 and C2 alone
var w = T.boot(SRC), wb = T.boot(path.join(TMP, "b60.html")), wd = T.boot(path.join(TMP, "dropped.html")), wv = T.boot(path.join(TMP, "novoice.html"));
setTimeout(function () {
  var L = w.Lantern, LB = wb.Lantern, LD = wd.Lantern, A = L.assist, S = L.suite, SB = LB.suite;
  var EC = /^energy-cost(-two)?$/;
  function J(x) { return JSON.stringify(x); }
  function route(Lx, q) { try { return Lx.catalog.route(q); } catch (e) { return { err: e.message }; } }
  function energyShown(q) { return T.ids(L, q).filter(function (x) { return EC.test(x); }); }
  var cards = (L.assistCards || []).filter(function (c) { return EC.test(String(c.id)); });

  // ---- B. the shelf
  ok("B1 both energy cards say their shelf, \u201c2.1\u201d (total-cost\u2019s), and stay out of the index (index: false)", cards.length === 2 && cards.every(function (c) { return c.shelf === "2.1" && c.index === false; }), cards.map(function (c) { return [c.id, c.shelf, c.index]; }));
  var qs = T.questions(L).map(function (it) { return it.q; });
  FAIR.forEach(function (f) { qs.push(f[0]); });
  TRAP.concat(LEFT).forEach(function (t) { qs.push(t[1]); });
  [path.join(__dirname, "fixtures", "review3_1260_energy", "inputs.json"), path.join(__dirname, "fixtures", "review_1260_cards", "inputs.json"), path.join(__dirname, "fixtures", "review2_1260_cards", "inputs.json")].forEach(function (f) {
    try { JSON.parse(fs.readFileSync(f, "utf8")).forEach(function (it) { if (it && typeof it.q === "string" && /kwh|watt|\d\s*w\b/i.test(it.q)) qs.push(it.q); }); } catch (e) { }
  });
  var rBad = [], rShown = 0;
  qs.forEach(function (q) {
    var a = route(LB, q), b = route(L, q);
    if (energyShown(q).length) {
      rShown++;
      if (!(b.shelf === "2.1" && b.ev === "card-one" && b.band === "sure" && b.kind === a.kind)) rBad.push([q.slice(0, 90), "energy", b]);
    } else if (J(a) !== J(b)) rBad.push([q.slice(0, 90), a, b]);
  });
  ok("B2 route(): of " + qs.length + " questions (the bench\u2019s, the three reviews\u2019 electricity ones, this test\u2019s), the " + rShown + " given an energy card are on shelf 2.1 by card-one, sure; every other route is 1.24.60\u2019s", rShown >= 20 && !rBad.length, rBad.slice(0, 4));

  // ---- C. the rarity
  function ents(Sx) { return (Sx.entries ? Sx.entries() : []).map(function (e) { return e.kind + "/" + e.id; }); }
  var SV = wv.Lantern.suite;
  ok("C0 for C1 and C2: " + VE.said, VE.only(ents(S), ents(SV)), VE.differ(ents(S), ents(SV)));
  ok("C1 the search index holds the same entries as on 1.24.60 (" + ents(SB).length + "), none of them an energy card", J(ents(SV)) === J(ents(SB)) && !ents(SV).some(function (x) { return /energy-cost/.test(x); }), [ents(SV).length, ents(SB).length]);
  function top(Sx, q) { return (Sx.search(q, { max: 10 }) || []).slice(0, 10).map(function (h) { return [h.e.kind, h.e.id, Math.round(h.s * 1e9) / 1e9, h.strong]; }); }
  function sure(Sx, q) { return (Sx.passages(q, q, { detail: true, max: 3, strong: true }) || []).map(function (p) { return p.kind + "/" + p.key; }); }
  var sBad = [], pBad = [], bench = T.questions(L).map(function (it) { return it.q; }).concat(FAIR.map(function (f) { return f[0]; }));
  bench.forEach(function (q) {
    if (J(top(SV, q)) !== J(top(SB, q))) sBad.push(q.slice(0, 80));
    if (J(sure(SV, q)) !== J(sure(SB, q))) pBad.push(q.slice(0, 80));
  });
  ok("C2 the search scores of " + bench.length + " questions (top ten, to the ninth decimal) are 1.24.60\u2019s", !sBad.length, sBad.slice(0, 5));
  // (1.24.70) the Tile Maker's three entries move one question's passage order by a hair: asked of the page with them cut out too (SV)
  ok("C3 the sure passages of the same questions are 1.24.60\u2019s", !pBad.length, pBad.slice(0, 5));

  // ---- D. the grammar
  function fill(c, v) { var s = String(c.compose); Object.keys(v).forEach(function (k) { s = s.split("{" + k + "}").join(String(v[k])); }); return s; }
  function numsOf(q) { return (q.match(/\d+(?:\.\d+)?/g) || []).map(Number); }
  var fBad = [];
  FAIR.forEach(function (f) {
    var q = f[0], want = 0, id = f[1].length === 1 ? "energy-cost" : "energy-cost-two", m = T.ids(L, q), p = null, v = null, line = "";
    f[1].forEach(function (a) { want += a[0] * a[1]; });
    want = want * f[2] / 1000 * f[3];
    try { p = L.aiEnergyCost.parse(q); } catch (e) { p = { err: e.message }; }
    var c = cards.filter(function (x) { return x.id === id; })[0];
    if (c && p && p.values) { line = fill(c, p.values); try { v = A.run(line).value; } catch (e) { v = "THROW"; } }
    var good = m[0] === id && m.indexOf("total-cost") < 0 && m.filter(function (x) { return EC.test(x); }).length === 1 && !!p && p.card === id &&
      Object.keys(p.values).every(function (k) { return numsOf(q).indexOf(Number(p.values[k])) >= 0; }) && typeof v === "number" && Math.abs(v - want) <= 1e-9 * Math.max(1, want);
    if (!good) fBad.push([q.slice(0, 90), m, line, v, want]);
  });
  ok("D1 the " + FAIR.length + " fair questions of this test get their energy card first, alone, its line filled with the question\u2019s numbers giving the cost", !fBad.length, fBad.slice(0, 4));
  function quiet(list, tag) {
    var bad = [];
    list.forEach(function (t) {
      var q = t[1], p = null; try { p = L.aiEnergyCost.parse(q); } catch (e) { p = "THROW"; }
      if (energyShown(q).length || p !== null || J(T.cards(L, q)) !== J(T.cards(LB, q))) bad.push([t[0], q.slice(0, 90), T.ids(L, q), T.ids(LB, q)]);
    });
    ok(tag + ": no energy card, parse null, the cards as on 1.24.60", !bad.length, bad.slice(0, 5));
  }
  quiet(TRAP, "D2 the " + TRAP.length + " traps of this test (a line from their numbers would not be the answer)");
  quiet(LEFT, "D3 the " + LEFT.length + " questions with a number left over");

  // ---- E. contracts and droppability
  ok("E1 Lantern.catalog has 1.24.60\u2019s keys, and route() returns 1.24.60\u2019s keys", J(Object.keys(L.catalog).sort()) === J(Object.keys(LB.catalog).sort()) &&
    J(Object.keys(route(L, FAIR[0][0])).sort()) === J(Object.keys(route(LB, FAIR[0][0])).sort()), [Object.keys(L.catalog), Object.keys(route(L, FAIR[0][0]))]);
  function shape(Lx) { return (Lx.assistCards || []).filter(function (c) { return !EC.test(String(c.id)) && c.id !== "supply-days" && c.id !== "dozen-cost"; }).map(function (c) {
    return J([c.id, c.compose, c.slots, c.pre, c.out, c.kw, c.ask, c.id === "total-cost" ? "" : String(c.when)]); }); }
  var sa = shape(L), sb = shape(LB);
  ok("E2 every other card (" + sb.length + ") is 1.24.60\u2019s, field for field (total-cost\u2019s when apart)", J(sa) === J(sb), sa.filter(function (x, i) { return x !== sb[i]; }).slice(0, 2));
  var dBad = [];
  T.questions(L).forEach(function (it) {
    // (1.24.63) the dozen card stands where total-cost stood: read as total-cost's own line here
    var nsd = function (cs) { return cs.filter(function (c) { return c.id !== "supply-days"; }).map(function (c) { return c.id === "dozen-cost" ? { id: "total-cost", compose: "={price}*{qty}" } : c; }); };
    if (J(nsd(T.cards(LD, it.q))) !== J(T.cards(LB, it.q)) || J(route(LD, it.q)) !== J(route(LB, it.q))) dBad.push(it.id);
  });
  ok("E3 droppable: with AI_ENERGY_COST cut out, every bench question\u2019s cards and route are 1.24.60\u2019s", !dBad.length && !LD.aiEnergyCost, dBad.slice(0, 5));
  var given = T.questions(L).filter(function (it) { return energyShown(it.q).length; }).map(function (it) { return it.id; });
  ok("E4 the bench questions given an energy card (" + given.join(", ") + ") include power-bill", given.indexOf("power-bill") >= 0, given);

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { }
  console.log(fails ? fails + " ENERGY BILL CARD FAILURES (" + passes + " passed)" : "ALL ENERGY BILL CARD CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 500);
