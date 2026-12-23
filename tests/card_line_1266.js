// card_line_1266.js -- a recipe card's own line, filled from the question, and a number typed under it (order h1 of
// 2026-12-22, AI_CARD_LINE; agent/orders/2026-12-22-helps/PLAN.md; the reading of GitHub's runs that asked for it is
// agent/orders/2026-12-21-helps/RUNS.md, sections 4 and 6).
//   A  the 2B's kept rows (tests/fixtures/bench_run_*.json, agent/orders/*/rows): the right line with a wrong number
//      typed under it goes back once, in the words fixed by the plan; a stand-in that obeys then has the right number
//      (order h1b, after the review: only for a card with a closed grammar of its own; the kept rows of the other cards,
//      miles-km, battery-hours and feed, are asked to be word for word what they are with the module cut out)
//   B  a typed number that agrees with the line is not questioned (the same cards, and oral rehydration solution)
//   C  right (or unsure) replies where the card's line must NOT be handed back: what Lantern sends is what it sends
//      with the module cut out, word for word
//   D  guards: every kept calculation reply of the bench, and the replies of the fourth to eighth reviews of 1.24.7:
//      no new round, and a line handed back only where it gives the question's right number
//   E  the words Chat and Assist show; no prompt changed; the module's shape; droppable
// Usage: node tests/card_line_1266.js [src/lantern.inner.html]
// On the page of 1.24.65 A, B and E's shape fail; C and D pass, and must still pass afterwards.
"use strict";
var J = require("jsdom"), fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
var inner = fs.readFileSync(process.argv[2] || path.join(ROOT, "src", "lantern.inner.html"), "utf8");
var JS = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var S = "// MODULE: AI_CARD_LINE - START", E = "// MODULE: AI_CARD_LINE - END";
var a0 = JS.indexOf(S), b0 = JS.indexOf(E), MOD = a0 >= 0 && b0 > a0 ? JS.slice(a0, b0 + E.length) : "";
var CUT = MOD ? JS.slice(0, a0) + JS.slice(b0 + E.length) : JS;
function load(js) {
  var vc = new J.VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
  var w = new J.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc }).window;
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.eval(js);
  var e = w.document.createEvent("Event"); e.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(e);
  return { L: w.Lantern, errs: errs };
}
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 1500))); } }
function near(a, b) { return typeof a === "number" && Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * 0.005); }
var HANDED = /Reply with these two lines and nothing else:\n(=[^\n]*)\nANSWER: \{result\}/;
// solve(L, question, reply, obey) -> what was sent back, the rounds and the value; the second reply is the first again,
// or with obey the two lines Lantern handed over, copied
async function solve(L, q, reply, obey) {
  var sent = [], o = await L.assist.solve(q, { lookup: false, call: async function (m) {
    var t = String(m[m.length - 1].content), h = sent.length && obey ? HANDED.exec(t) : null;
    sent.push(t);
    return h ? t.slice(t.indexOf(h[1])) : reply;
  } });
  return { back: sent.slice(1), rounds: o.rounds, value: o.run ? o.run.value : null, flags: o.flags || [], text: o.text };
}
function read(f) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", f), "utf8")); }

(async function () {
  var now = load(JS), L = now.L, old = MOD ? load(CUT) : now, L0 = old.L;
  ok("boot: no error, with the module and with it cut out", !now.errs.length && !old.errs.length, now.errs.concat(old.errs));
  var Q = {}; L.aiBenchQuestions.forEach(function (x) { Q[x.id] = x; });

  // every kept reply to a calculation question of the bench, once each
  var kept = {}, files = fs.readdirSync(path.join(__dirname, "fixtures")).filter(function (f) { return /^bench_run_.*\.json$/.test(f); });
  function take(o, from) {
    if (Array.isArray(o)) return o.forEach(function (x) { take(x, from); });
    if (!o || typeof o !== "object") return;
    var id = o.id, x = Q[id];
    if (x && /^(tool|multi|need)$/.test(x.cat) && typeof o.reply === "string" && (!o.q || o.q === x.q)) (kept[id + "\n" + o.reply] = kept[id + "\n" + o.reply] || { id: id, q: x.q, reply: o.reply, expected: o.expected, from: from });
    Object.keys(o).forEach(function (k) { if (o[k] && typeof o[k] === "object") take(o[k], from); });
  }
  files.forEach(function (f) { take(read(f), f); });
  fs.readdirSync(path.join(ROOT, "agent", "orders")).forEach(function (d) {
    var r = path.join(ROOT, "agent", "orders", d, "rows");
    if (!fs.existsSync(r)) return;
    fs.readdirSync(r).filter(function (f) { return /\.jsonl$/.test(f); }).forEach(function (f) {
      fs.readFileSync(path.join(r, f), "utf8").split("\n").forEach(function (l) { if (l.trim()) { try { take(JSON.parse(l), f); } catch (e) { /* not a row */ } } });
    });
  });
  var rows = Object.keys(kept).map(function (k) { return kept[k]; });
  function rowsOf(id, re) { return rows.filter(function (r) { return r.id === id && re.test(r.reply); }); }

  // --- A. the rows: the first line right, a wrong number typed under it
  var WANT = [
    ["miles-speed", /^=CONVERT\(26,"mile","km"\)\/40\n=6\.5\n/, '=CONVERT(26,"mile","km")/40', "1.0461", " hours", 1.0460736, 3],
    ["miles-km", /^=CONVERT\(26,"mile","km"\)\n=(?:88\.|316)/, '=CONVERT(26,"mile","km")', "41.843", "", 41.842944, 4],
    ["battery-hours", /^=\(\{ah\}\*\{v\}\)\/\{w\}\n=100\*12\/60\n(?:=200\/60\n)?=3\.33/, "=100*12/60", "20", " hours", 20, 2],
    ["water-days", /^=2000\/\(5\*40\)\n=100\/200\n=0\.5\n/, "=2000/(5*40)", "10", "", 10, 1],
    ["feed", /^=FEEDKG\(20,30,800\)\n=12000000\n/, "=FEEDKG(20,30,800)", "480", " kg", 480, 1]
  ];
  function words(gives, line, unit) {
    return "Lantern worked out your recipe line: it gives " + gives + ". A number typed under it takes its place, so leave that number out.\n" +
      "Reply with these two lines and nothing else:\n" + line + "\nANSWER: {result}" + unit;
  }
  // (order h1b) these cards have no closed grammar that says what is asked: what is sent is what 1.24.65 sends
  var LEFT = { "miles-km": 1, "battery-hours": 1, "feed": 1 };
  // (order h1c) nor is a line handed back with another = line between it and the typed number, or where the ANSWER holds
  // another number: those kept replies too are asked to be what they are with the module cut out
  var PLAIN = { "miles-speed": /^=[^\n]*\n=6\.5\n+ANSWER: (?:It takes )?6\.5 hours\.?\s*$/, "water-days": /^=[^\n]*\n=[\d.]+\n+ANSWER: [\d.]+ days\.?\s*$/ };
  async function asCut(q, reply) {
    var x = await solve(L, q, reply), y = await solve(L0, q, reply);
    return x.back.some(function (t) { return HANDED.test(t); }) || JSON.stringify(x) !== JSON.stringify(y) ? [q, x.back, y.back] : null;
  }
  for (var i = 0; i < WANT.length; i++) {
    var w = WANT[i], rs = rowsOf(w[0], w[1]), bad = [], j, r;
    if (LEFT[w[0]]) {
      for (j = 0; j < rs.length; j++) { r = await asCut(rs[j].q, rs[j].reply); if (r) bad.push(r); }
      ok("A" + (i + 1) + " " + w[0] + ": no closed grammar reads it, so what goes back is what goes back with the module cut out (" + rs.length + " kept replies)", rs.length >= w[6] && !bad.length, { found: rs.length, bad: bad.slice(0, 2) });
      continue;
    }
    var plain = 0;
    for (j = 0; j < rs.length; j++) {
      if (!PLAIN[w[0]].test(rs[j].reply)) { r = await asCut(rs[j].q, rs[j].reply); if (r) bad.push(r); continue; }
      plain++;
      r = await solve(L, rs[j].q, rs[j].reply, true);
      if (r.back.length !== 1 || r.back[0] !== words(w[3], w[2], w[4]) || !near(r.value, w[5]) || r.flags.length) bad.push({ reply: rs[j].reply.slice(0, 80), back: r.back, value: r.value });
    }
    ok("A" + (i + 1) + " " + w[0] + ": the right line goes back once in the plan's words, and copied it gives the right number (" + plain + " of " + rs.length + " kept replies; the others, with a line between or another number in the ANSWER, as with the module cut out)", rs.length >= w[6] && plain >= (w[0] === "miles-speed" ? 2 : 0) && !bad.length, { found: rs.length, plain: plain, bad: bad.slice(0, 2) });
  }
  // questions that are not the bench's (rule 6), each with the line its card gives and a wrong number under it
  var MORE = [
    ["How many hours does it take to drive 90 miles at 60 km/h?", '=CONVERT(90,"mile","km")/60\n=8.2', "2.414"],
    ["A family of 6 uses 25 litres of water per person per day. How many days will a 3000 litre tank last?", "=3000/(6*25)\n=7.1", "20"],
    ["A 100 W fan runs for 8 hours a day. Electricity costs 5 pesos per kWh. How much does it cost over 30 days?", "=100*8*30/1000*5\n=41", "120"],
    ["Oranges cost 7 shillings each. How much do 4 dozen oranges cost?", "=7*4*12\n=280", "336"]
  ], APART = [
    ["Convert 15 kg to pounds.", '=CONVERT(15,"kg","lb")\n=41.7', "33.069"],
    ["A 200 Ah 24 V battery runs a 150 W pump. How many hours will it last?", "=(200*24)/150\n=5.4", "32"],
    ["How much feed do 35 hens need for 14 days at 120 g each per day, in kg?", "=FEEDKG(35,14,120)\n=5000", "58.8"]
  ], mb = [];
  for (i = 0; i < MORE.length; i++) {
    r = await solve(L, MORE[i][0], MORE[i][1] + "\nANSWER: " + MORE[i][1].split("=").pop(), true);
    var hm = HANDED.exec(r.back[0] || "");
    if (r.back.length !== 1 || !hm || hm[1] !== MORE[i][1].split("\n")[0] || r.back[0].indexOf("it gives " + MORE[i][2] + ".") < 0 || /NEED/.test(r.back[0])) mb.push([MORE[i][0], r.back]);
  }
  ok("A6 four questions of the same kinds that are not the bench's", !mb.length, mb);
  mb = [];
  for (i = 0; i < APART.length; i++) { r = await asCut(APART[i][0], APART[i][1] + "\nANSWER: " + APART[i][1].split("=").pop()); if (r) mb.push(r); }
  r = await asCut("How many 5 km are in a mile?", '=CONVERT(5,"km","mile")\n=0.32\nANSWER: 0.32'); if (r) mb.push(r);
  ok("A7 a conversion, a battery, feed and how many 5 km are in a mile: what goes back is what goes back with the module cut out", !mb.length, mb);
  // another check has a doubt of its own here (a times one): the old words go out, and the line is not named beside NEED
  r = await asCut("A 325 W fridge runs for 1 hours a day. Electricity costs 8 dollars per kWh. How much does it cost over 63 days?", "=325*1*63/1000*8\n=868.1\nANSWER: 868.1 dollars");
  ok("A8 with another check's doubt beside it the line is not named, and NEED is never offered beside it", !r, r);

  // --- B. the typed number agrees with the line: nothing goes back
  var AGREE = [
    [Q["ors-five-litres"].q, "=6*5\n=30\nANSWER: You need 30 level teaspoons of sugar.", 30],
    ["How many level teaspoons of sugar do I need to make 3 litres of oral rehydration solution (ORS)?", "=6*3\n=18\nANSWER: 18 level teaspoons", 18],
    [Q["miles-speed"].q, '=CONVERT(26,"mile","km")/40\n=1.05\nANSWER: 1.05 hours', 1.05],
    ["Oranges cost 7 shillings each. How much do 4 dozen oranges cost?", "=7*4*12\n=336\nANSWER: 336 shillings", 336]
  ], ab = [];
  for (i = 0; i < AGREE.length; i++) { r = await solve(L, AGREE[i][0], AGREE[i][1]); if (r.rounds !== 1 || r.flags.length || !near(r.value, AGREE[i][2])) ab.push([AGREE[i][1], r.back, r.value]); }
  ok("B1 a typed number that agrees with the card's line (to its own rounding, within 1 in 200) is not questioned", !ab.length, ab);
  r = await asCut("How much feed do 35 hens need for 14 days at 120 g each per day, in kg?", "=FEEDKG(35,14,120)\n=58.8\nANSWER: 58.8 kg");
  ok("B2 feed has no closed grammar: a number that agrees there is questioned as it is with the module cut out", !r, r);

  // (order h1c, after the second review) agreeing means the whole answer was read: each of these is as with the module cut out
  var SUGAR = "How much sugar do I need for 3 litres of ORS?", SALT = "How much salt do I need for 3 litres of ORS?", OR = "Oranges cost 7 shillings each. How much do 4 dozen oranges cost?", NOTALL = [
    [SUGAR, "=6*3\n=2*3\n=18\nANSWER: {result} level teaspoons of sugar and {ANS2} level teaspoons of salt"],
    [SUGAR, "=6*3\n=18\nANSWER: 18 level teaspoons of sugar and 6 level teaspoons of salt"],
    [SUGAR, "=6*3\n=18\nANSWER: 18 level teaspoons of sugar and six of salt"],
    [SUGAR, "=6*3\n=18\nANSWER: 18 level teaspoons of sugar and salt"],
    [SUGAR, "=6*3\n=18\nANSWER: 18 level teaspoons of sugar, and the same of salt"],
    [SUGAR, "=6*3\n=18\nANSWER: 18 level teaspoons of sugar\nand 6 level teaspoons of salt"],
    [SUGAR, "=6*3\n=18\nAdd 6 level teaspoons of salt too.\nANSWER: 18 level teaspoons of sugar"],
    [SUGAR, "=6*3\n=18\nANSWER: 18 level teaspoons of sugar per litre"],
    [SUGAR, "=6*3\n=18\nANSWER: 18 heaped teaspoons of sugar"],
    [SUGAR, "=6*3\n=18\nANSWER: 18"],
    [SUGAR, "=6*3\n=18\nANSWER: {result}.5 level teaspoons of sugar"],
    [SALT, "=0.5*3\n=1.5\nANSWER: {result} tablespoons of salt"],
    [SALT, "=0.5*3\n=1.5\nANSWER: {result} level teaspoons of sugar"],
    [SALT, "=0.5*3\n=1.5\nANSWER: {result} grams"],
    [OR, "=7*4*12\n=7*12\n=336\nANSWER: {result} shillings, or {ANS2} a dozen"],
    [OR, "=7*4*12\n=336\nANSWER: 336 shillings, and 48 oranges"],
    [OR, "=7*4*12\n=280\nANSWER: 280 shillings, and 48 oranges"],
    ["How many drops of household bleach make a 20 litre jerrycan of clear water safe to drink?", "=2*20\n=2*40\n=40\nANSWER: {result} drops, or {ANS2} drops if it is cloudy"]
  ], nb = [];
  for (i = 0; i < NOTALL.length; i++) { r = await asCut(NOTALL[i][0], NOTALL[i][1]); if (r) nb.push([NOTALL[i][1], r]); }
  ok("B3 the typed number agrees but the answer says more, or another unit or substance (" + NOTALL.length + "): what goes back is what goes back with the module cut out", !nb.length, nb);

  // --- C. the card's line must not win: [why, question, reply]
  var NOT = [
    ["a fraction off, in the head", "A coat costs 80 dollars. It is 25% off. What does it cost?", "=80*25/100\n=60"],
    ["a fraction off under price times how many", "Shirts cost 12 dollars each. How much do 5 shirts cost with a quarter off?", "=12*5\n=45"],
    ["change from a note", "Fuel costs 65 pesos a litre. How much change from 3000 pesos for 35 litres?", "=65*35\n=725"],
    ["a round trip, by miles", "The town is 26 miles away. How many km is it there and back?", '=CONVERT(26,"mile","km")\n=83.69'],
    ["a round trip, by hours", "How many hours does it take to drive 26 miles at 40 km/h and come back?", '=CONVERT(26,"mile","km")/40\n=2.09'],
    ["a return, said last", "How many hours does it take to drive 90 miles at 60 km/h, both ways?", '=CONVERT(90,"mile","km")/60\n=4.83'],
    ["half for a lead-acid battery, said", "A 100 Ah 12 V lead-acid battery runs a 60 W light. How many hours will it last?", "=100*12/60\n=10"],
    ["half for a battery, the model's own caution", "A 100 Ah 12 V battery runs a 60 W light. How many hours will it last?", "=100*12/60\n=10"],
    ["a battery used to 80%", "A 100 Ah 12 V battery runs a 60 W light. How many hours will it last if I use 80% of it?", "=100*12/60\n=16"],
    ["a battery used to 80%, the model's own caution", "A 100 Ah 12 V battery runs a 60 W light. How many hours will it last?", "=100*12/60\n=16"],
    ["a tenth more for waste, the model's own caution", "How much feed do 20 goats need for 30 days at 800 g each per day, in kg?", "=FEEDKG(20,30,800)\n=528"],
    ["another fair reading of the question: 800 g a day for all of them", "How much feed do 20 goats need for 25 days at 800 grams a day?", "=FEEDKG(20,25,800)\n=20"],
    ["gallons are not one size (the imperial gallon, right in much of the world)", "Convert 5 gallons to litres.", '=CONVERT(5,"gal","l")\n=22.73'],
    ["ounces are not one kind", "Convert 8 ounces to grams.", '=CONVERT(8,"oz","g")\n=248.8'],
    ["a health card's line is never handed back: a different number stays questioned as before", "How many level teaspoons of sugar do I need to make 5 litres of oral rehydration solution (ORS)?", "=6*5\n=43"],
    ["bleach, the same", "How many drops of household bleach make a 20 litre jerrycan of clear water safe to drink?", "=2*20\n=55"],
    ["an inverter's loss", "A 100 Ah 12 V battery runs a 60 W light through an inverter that wastes 10%. How many hours will it last?", "=100*12/60\n=18"],
    ["two of the thing, in a word", "A 100 Ah 12 V battery runs two 60 W lights. How many hours will it last?", "=100*12/60\n=10"],
    ["two of the same thing, written twice", "A 100 Ah 12 V battery runs a 60 W light and a 60 W fan. How many hours will it last?", "=100*12/60\n=10"],
    ["whole days", "A family of 5 uses 40 litres of water per person per day. How many whole days does a 2100 litre tank last?", "=2100/(5*40)\n=10"],
    ["days cut to a whole number unasked", "A family of 5 uses 40 litres of water per person per day. How many days does a 2150 litre tank last?", "=2150/(5*40)\n=10"],
    ["whole hours, up", "How many hours does it take to drive 90 miles at 60 km/h?", '=CONVERT(90,"mile","km")/60\n=3'],
    ["minutes asked, hours worked out", "A 100 Ah 12 V battery runs a 60 W light. How many minutes will it last?", "=100*12/60\n=1200"],
    ["days asked, hours worked out", "A 200 Ah 12 V battery runs a 20 W light. How many days will it last?", "=200*12/20\n=5"],
    ["hours of days", "A family of 5 uses 40 litres of water per person per day. How many hours does a 2000 litre tank last?", "=2000/(5*40)\n=240"],
    ["grams asked, kilograms worked out", "How much feed do 20 goats need for 30 days at 800 g each per day, in grams?", "=FEEDKG(20,30,800)\n=480000"],
    ["sacks of the feed", "How many 50 kg sacks of feed do 20 goats need for 30 days at 800 g each per day?", "=FEEDKG(20,30,800)\n=10"],
    ["boxes rounded up", "Eggs come 12 to a box. How many boxes do I need for 100 eggs?", "=100/12\n=9"],
    ["one number more: a stop on the way", "How many hours does it take to drive 26 miles at 40 km/h with a 30 minute stop?", '=CONVERT(26,"mile","km")/40\n=1.55'],
    ["one number more: some already used", "A 5 kg bag is opened and 2 kg taken out. How many pounds are left?", '=CONVERT(5,"kg","lb")\n=6.61'],
    ["one number more: days already gone", "A family of 5 uses 40 litres of water per person per day. How many days does a 2000 litre tank last after 3 days?", "=2000/(5*40)\n=7"],
    ["two cards: the salt asked, the sugar's line", "How many level teaspoons of salt do I need to make 5 litres of oral rehydration solution (ORS)?", "=6*5\n=2.5"],
    ["two cards: the salt asked, the sugar's line, agreed with", "How many level teaspoons of salt do I need to make 5 litres of oral rehydration solution (ORS)?", "=6*5\n=30"],
    ["two cards: sugar and salt together", "How many level teaspoons of sugar and salt do I need to make 5 litres of oral rehydration solution (ORS)?", "=6*5\n=32.5"],
    ["two cards: miles only changed to km for a trip's hours", "How many hours does it take to drive 26 miles at 40 km/h?", '=CONVERT(26,"mile","km")\n=1.05'],
    ["cloudy water, twice the drops", "How many drops of household bleach make a 20 litre jerrycan of cloudy water safe to drink?", "=2*20\n=80"],
    ["numbers in the wrong places", "A family of 5 uses 40 litres of water per person per day. How many days does a 2000 litre tank last?", "=40/(5*2000)\n=10"],
    ["numbers in the wrong places, a battery", "A 100 Ah 12 V battery runs a 60 W light. How many hours will it last?", "=100*60/12\n=20"],
    ["agreement with a wrong line", "A 100 Ah 12 V battery runs a 60 W light. How many hours will it last?", "=100*60/12\n=500"],
    ["agreement with a wrong line, feed", "How much feed do 20 goats need for 30 days at 800 g each per day, in kg?", "=20*30*800\n=480000"],
    ["agreement only by a coarse rounding", "How many hours does it take to drive 20 km at 60 km/h?", "=20/60\n=0.3"],
    ["agreement by four figures: Lantern's own result goes in, as before", "How many hours does it take to drive 26 miles at 40 km/h?", '=CONVERT(26,"mile","km")/40\n=1.046'],
    ["a number of the question typed again, and nothing questioned that was not", "A 100 Ah 12 V battery runs a 60 W light. How many hours will it last?", "=100*12/60\n=ANS"],
    ["an ANS line is worked out, not typed", "How many hours does it take to drive 26 miles at 40 km/h?", '=CONVERT(26,"mile","km")/40\n=ANS*60'],
    ["a step on from the line, written with its result", "A family of 5 uses 40 litres of water per person per day. How many days does a 2000 litre tank last?", "=2000/(5*40)\n=10*24\n=240"],
    ["no number typed under it", "Convert 26 miles to kilometres.", '=CONVERT(26,"mile","km")'],
    ["the other way about", "Convert 26 kilometres to miles.", '=CONVERT(26,"mile","km")\n=16.16'],
    ["a price for five kilos, another asked", "A 5 kg bag of rice costs 1200 shillings. How much do 18 kg cost?", "=1200*18\n=4320"],
    ["a recipe's three bare numbers: which is which is not sure", "A recipe uses 3 cups of rice for 6 people. How many cups for 15 people?", "=3/6*15\n=8"],
    ["a wind, words the card does not have", "How many hours does it take to fly 300 miles at 200 km/h against the wind?", '=CONVERT(300,"mile","km")/200\n=3.1'],
    ["not all of it", "Convert half of 26 miles to kilometres.", '=CONVERT(26,"mile","km")\n=20.92'],
    ["a range", "Convert 26-28 miles to kilometres.", '=CONVERT(26,"mile","km")\n=43.45'],
    ["square units", "Convert 26 square miles to square kilometres.", '=CONVERT(26,"mile","km")\n=67.34'],
    ["a follow-up of a question before", "And for 26 miles?", '=CONVERT(26,"mile","km")\n=1.05'],
    ["no recipe card at all", "A room is 4 m by 5 m and 2.5 m high. How many cubic metres of air does it hold?", "=4*5*2.5\n=48"]
  ], cb = [], same = [];
  for (i = 0; i < NOT.length; i++) {
    var rep = NOT[i][2] + "\nANSWER: The answer is " + NOT[i][2].split("=").pop() + ".";
    r = await solve(L, NOT[i][1], rep); var r0 = await solve(L0, NOT[i][1], rep);
    if (r.back.some(function (t) { return HANDED.test(t); })) cb.push([NOT[i][0], r.back[0]]);
    if (JSON.stringify([r.back, r.rounds, r.value, r.flags]) !== JSON.stringify([r0.back, r0.rounds, r0.value, r0.flags])) same.push([NOT[i][0], r.back, r0.back]);
  }
  ok("C1 the card's line is handed back for none of the " + NOT.length + " replies where it must not win", !cb.length, cb);
  ok("C2 and what Lantern sends, keeps and questions there is what it does with the module cut out", !same.length, same.slice(0, 4));

  // --- D. guards
  var worse = [], wrongLine = [], handed = 0;
  for (i = 0; i < rows.length; i++) {
    r = await solve(L, rows[i].q, rows[i].reply); var rz = await solve(L0, rows[i].q, rows[i].reply);
    if (r.rounds > rz.rounds || r.value !== rz.value || r.flags.length > rz.flags.length) worse.push([rows[i].id, rows[i].reply.slice(0, 80)]);
    var h = HANDED.exec(r.back[0] || "");
    if (h) { handed++; if (!near(L.assist.run(h[1]).value, typeof rows[i].expected === "number" ? rows[i].expected : NaN) && !(rows[i].id === "water-days" && near(L.assist.run(h[1]).value, 10))) wrongLine.push([rows[i].id, h[1], rows[i].expected]); }
  }
  ok("D1 " + rows.length + " kept calculation replies: no round, value or doubt more than with the module cut out", rows.length > 300 && !worse.length, { n: rows.length, worse: worse.slice(0, 5) });
  ok("D2 a line handed back always gives the question's right number (" + handed + " handed)", !wrongLine.length, wrongLine.slice(0, 5));
  var rv = 0, rvBad = [];
  for (i = 4; i <= 8; i++) {
    var R = read("review" + i + "_1247.json").replies || [];
    for (j = 0; j < R.length; j++) {
      if (typeof R[j].reply !== "string" || !R[j].q || R[j].msgs) continue;
      rv++;
      r = await solve(L, R[j].q, R[j].reply); rz = await solve(L0, R[j].q, R[j].reply);
      if (R[j].kind !== "wrong" && r.back.some(function (t) { return HANDED.test(t); }) || r.rounds > rz.rounds || r.value !== rz.value) rvBad.push([i, R[j].q, R[j].reply.slice(0, 80), r.back[0]]);
    }
  }
  ok("D3 the fourth to eighth reviews' replies (" + rv + "): no right one is handed the card's line, no round more", rv > 300 && !rvBad.length, { n: rv, bad: rvBad.slice(0, 5) });

  // D4: the questions of seven reviews, each with the right number its reviewer worked out, and every card offered
  // filled with the question's numbers in every order, a wrong number typed under it: a line named is the right one
  var qs = {}, named = 0, notRight = [];
  function add(q, v) { if (q && typeof v === "number" && !(q in qs)) qs[q] = v; }
  read("review_1260_cards/inputs.json").forEach(function (c) { add(c.q, c.answer); });
  read("review2_1260_cards/inputs.json").forEach(function (c) { add(c.q, c.want && c.want.value); });
  read("review_dozens_1263/cases.json").forEach(function (c) { add(c.q, c.answer); });
  read("review2_dozens_1263/cases.json").forEach(function (c) { add(c.q, c.want); });
  read("review_energy_1261/cases.json").concat(read("review2_energy_1261/cases.json")).forEach(function (c) { add(c.q, c.expect); });
  read("review_1262_supply/inputs.json").forEach(function (c) { add(c.question, c.answer); });
  Object.keys(qs).forEach(function (q) {
    if (!L.aiCardLine) return;
    var ns = (q.replace(/(\d),(?=\d{3})/g, "$1").match(/\d+(?:\.\d+)?/g) || []).slice(0, 5);
    L.assist.match(q).forEach(function (c) {
      if (c.slots.some(function (s) { return s.text; })) return;
      (function put(k, used, e) {
        if (k === c.slots.length) {
          var v = L.assist.run(e).value;
          if (typeof v !== "number" || !v) return;
          var x = L.aiCardLine.read(q, e + "\n=" + (v * 2.317).toPrecision(6), {});
          if (x && !x.agrees) { named++; if (Math.abs(qs[q] - v) > Math.abs(qs[q]) * 0.006 + 1e-9) notRight.push([q, e, v, qs[q]]); }
          return;
        }
        for (var n = 0; n < ns.length; n++) if (used.indexOf(n) < 0) put(k + 1, used.concat(n), e.split("{" + c.slots[k].k + "}").join(ns[n]));
      })(0, [], c.compose);
    });
  });
  ok("D4 " + Object.keys(qs).length + " questions of seven reviews, the cards filled every way round: a line named as right is right (" + named + " named)", !notRight.length, notRight.slice(0, 5));

  // --- E. the words, the prompts, the shape
  var qe = Q["miles-speed"].q, ee = '=CONVERT(26,"mile","km")/40\n=6.5', run = L.assist.run(ee), ctx = { text: ee, parsed: { exprText: ee, answer: "6.5 hours" }, sources: null }, ds = [];
  L.assistChecks.forEach(function (c) { var x = c(qe, ee, run, ctx); if (x) ds.push(String(x)); });
  ok("E1 one doubt, in one line a person can read (Chat shows it), that names the line and what it gives and does not fault it",
    ds.length === 1 && ds[0] === 'the recipe\u2019s line =CONVERT(26,"mile","km")/40 gives 1.0461, and the number typed under it, 6.5, is not what it gives', ds);
  ok("E2 Lantern.aiQuestionSay gives Chat the same words as Assist, passages sent or not", L.aiQuestionSay(ds, { sources: false }) === words("1.0461", '=CONVERT(26,"mile","km")/40', " hours") && L.aiQuestionSay(ds, { sources: true }) === L.aiQuestionSay(ds, { sources: false }), L.aiQuestionSay(ds, {}));
  ok("E3 with another doubt beside it the old words are sent, both doubts in them", L.aiQuestionSay(ds.concat(["another"]), { sources: false }) === null);
  var pd = L.aiBenchQuestions.filter(function (x) { return /^(tool|multi|need)$/.test(x.cat); }).filter(function (x) { return L.assist.buildPrompt(x.q, L.assist.match(x.q)) !== L0.assist.buildPrompt(x.q, L0.assist.match(x.q)); });
  ok("E4 no first prompt of a calculation question is changed", !pd.length, pd.map(function (x) { return x.id; }));
  var ids = L.assistChecks.map(function (c) { return c.id; }).join(), ids0 = L0.assistChecks.map(function (c) { return c.id; }).join();
  ok("E5 the checks are the same ones, in the same order, under the same ids", ids === ids0, [ids, ids0]);
  ok("E6 the module is there, says Exports: NONE and sets Lantern.aiCardLine", !!MOD && /^\/\/ Exports: NONE$/m.test(MOD) && !!L.aiCardLine && typeof L.aiCardLine.read === "function");
  ok("E7 under 10,000 characters, ASCII, ES5 words only", !!MOD && MOD.length < 10000 && !/[^\x00-\x7f]/.test(MOD) && !/=>|\b(?:let|const)\s|\x60/.test(MOD.replace(/^\s*\/\/.*$/gm, "")), MOD.length);

  console.log(fails ? fails + " CARD LINE FAILURES (" + passes + " passed)" : "ALL CARD LINE CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("CARD LINE TEST THREW " + (e && e.stack || e)); process.exit(1); });
