// answer_shown.js -- order a1 (2026-12-27), brought to the lead's ruling of order a1b: in the short and library prompts a
// recipe card shows its own ANSWER line under its = line (AI_ANSWER_SHOWN) ONLY where one of Lantern's closed grammars
// (the trip, the store that lasts some days, the dozens, the electricity bill) read the whole question. A first rule that
// judged any card by counts and word lists showed 74 false lines on a review's 551 questions
// (tests/review_answer_shown_1269.js). Every other prompt is the one without the module, byte for byte.
//   A nothing else moves   B every card   G the grammars: read, refused   C the bench's questions   D odd input
//   E the page without the module builds today's prompts (fixtures/answer_shown_prompts.json)   F the module
// Usage: node tests/answer_shown.js [inner source]   (or LANTERN_INNER=...)
//        node tests/answer_shown.js --record [inner source]   writes the fixture of E (done once, on the untouched
//        wip-2026-12-27 base; never again: it is the baseline)
"use strict";
var T = require("./cards_boot_1259.js"), fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
var args = process.argv.slice(2), RECORD = args.indexOf("--record") >= 0;
var SRC = args.filter(function (a) { return a.slice(0, 2) !== "--"; })[0] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
var BASE = path.join(__dirname, "fixtures", "answer_shown_prompts.json");
var cand = fs.readFileSync(SRC, "utf8");
var MOD = (cand.match(/\n\/\/ MODULE: AI_ANSWER_SHOWN - START[\s\S]*?\/\/ MODULE: AI_ANSWER_SHOWN - END\n/) || [""])[0];
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "answer-shown-"));
fs.writeFileSync(path.join(TMP, "dropped.html"), MOD ? cand.replace(MOD, function () { return "\n"; }) : cand);
var passed = 0, failed = 0;
function ok(name, good, info) {
  if (good) { passed++; console.log("ok   " + name); }
  else { failed++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + JSON.stringify(info).slice(0, 500))); }
}
var RULE_OLD = "- Finish with one line: ANSWER: <sentence with {result} where the number goes>. Lantern works the\n  number out and puts it in place of {result}: never type a result yourself.";
var RULE_NEW = "- Lantern works the number out and puts it in place of {result}: never type a result yourself.\n- Leave {result} as it is, and finish with that recipe's ANSWER line.";
var COST = "ANSWER: The cost is {result}.";
var LINES = { hours: "ANSWER: {result} hours", minutes: "ANSWER: {result} minutes", seconds: "ANSWER: {result} seconds",
  "the days it lasts": "ANSWER: {result} days", "the cost, in the currency of the price": COST };
var GRAMMAR = /^(?:travel-time-.+|supply-days|dozen-cost|energy-cost|energy-cost-two)$/;
function health(c) { return /^ors-|^water-bleach$/.test(c.id); }
var MODES = ["short", "full", "library"];
function md5(s) { return crypto.createHash("md5").update(String(s)).digest("hex"); }
function prompt(L, q, mode) { try { L.aiPrompt.setMode(mode); return L.assist.buildPrompt(q, L.assist.match(q)); } catch (e) { return "THROW " + e.message; } }
function all(L) {
  var list = [];
  ["a", "b"].forEach(function (set) { L.aiBench.questions(set).forEach(function (it) { if (it && typeof it.q === "string") list.push({ id: set + ":" + it.id, it: it }); }); });
  return list;
}
function answers(p) { var at = p.indexOf("\nRECIPE"); return at < 0 ? [] : p.slice(at).split("\n\nQUESTION: ")[0].split("\n").filter(function (l) { return /^\s*ANSWER:/.test(l); }).map(function (l) { return l.trim(); }); }
// shownLines(p) -> every "ANSWER:" line of the whole prompt, with the line before, the two after, and the card's "gives"
function shownLines(p) {
  var ls = p.split("\n"), out = [];
  ls.forEach(function (l, i) {
    if (!/^\s*ANSWER:/.test(l)) return;
    var g = /^\s*gives: (.*)$/.exec(ls[i - 2] || "");
    out.push({ line: l, text: l.trim(), before: ls[i - 1] || "", after: ls[i + 1] || "", after2: ls[i + 2] || "", gives: g ? g[1] : null });
  });
  return out;
}
// what is wrong with a prompt p that has moved from p0, "" when nothing: the two changes of the order and no other
function moved(p, p0) {
  if (p.split(RULE_NEW).length !== 2) return "the new rule is not there once";
  if (p.indexOf(RULE_OLD) >= 0) return "the old rule is still there";
  if (p.indexOf(RULE_NEW) > p.indexOf("\nRECIPE")) return "the new rule stands below the recipe";
  var shown = shownLines(p), i, s, ls = p.split("\n");
  var cards = ls.filter(function (l) { return /^  gives: /.test(l); }).length;
  if (shown.length !== 1) return shown.length + " ANSWER lines, " + cards + " cards shown";
  for (i = 0; i < shown.length; i++) {
    s = shown[i];
    if (!/^\s*=/.test(s.before) || s.gives === null) return "the line does not stand directly under a card's = line: " + s.before;
    if (/^\s*/.exec(s.line)[0] !== /^\s*/.exec(s.before)[0]) return "the line's indent is not the = line's";
    if (!(/^- /.test(s.after) || (s.after === "" && /^QUESTION: /.test(s.after2)))) return "something stands after the line to copy: " + s.after;
    if (s.text !== LINES[s.gives]) return "not the card's own line: " + s.text + " for gives: " + s.gives;
    if (/[0-9]/.test(s.text)) return "a number in the line: " + s.text;
    if (s.text.split("{result}").length !== 2 || /[\x7B\x7D]/.test(s.text.replace("{result}", ""))) return "{result} not exactly once: " + s.text;
  }
  if (p.slice(p.indexOf("\nRECIPE")).split("\n\nQUESTION: ")[0].indexOf("->") >= 0) return "an arrow in the recipe part";
  var back = p.replace(RULE_NEW, function () { return RULE_OLD; }).split("\n").filter(function (l) { return !/^\s*ANSWER:/.test(l); }).join("\n");
  if (back !== p0) return "something else moved too";
  if (p.length - p0.length > 30) return "longer by " + (p.length - p0.length);
  return "";
}
var Q_LIST = ["What is the escape velocity from Mars, in km/s?", "How long will a 100 Ah 12 V battery run a 60 W light, in minutes?",
  "How many days will a 100 Ah 12 V battery run a 60 W light?", "A 100 Ah 12 V battery runs a 60 W light. How many nights will it last?",
  "How much feed do 20 goats need for 30 days at 800 g each per day, in tonnes?", "How many bags of feed do 20 goats need for 30 days at 800 g each per day?",
  "How many can I buy with 100 shillings at 5 shillings each? What do I pay?", "Pens cost 3 dollars each. I pay with 20. How much change?",
  "5 pens cost 100 shillings. How much does 1 cost?", "How far is it from Nairobi to Mombasa in miles?",
  "How much sugar and salt for 5 litres of oral rehydration solution?", "How many cups of sugar for 5 litres of ORS?",
  "How many teaspoons of bleach for 20 litres of drinking water?", "What does a 70 kg man weigh on the Moon, in kg?",
  "I have 12 hens and each lays 5 eggs a week. How many eggs a month?", "I have 12 hens and each lays 5 eggs a week. How many dozen eggs a week?",
  "What voltage in millivolts is across a 470 ohm resistor carrying 0.02 amps?", "A field is 120 m by 80 m. How many hectares and how many acres?",
  "What fraction of the day does a satellite at 420 km take for one orbit of Earth?",
  // cards with no closed grammar, plain questions and the review's (a1b)
  "What voltage is across a 330 ohm resistor carrying 0.03 amps?", "What current in milliamp flows through a 1000 ohm resistor at 5 V?",
  "How many amps does a 2000 W kettle draw on a 230 V supply?", "How many amps fuse for a 24 ohm heater on 230 V?",
  "How many eggs in a fortnight from 20 hens laying 5 eggs each per week?", "I have 12 hens and each lays 5 eggs a week. How many eggs a week?",
  "What is the length in metres of a half-wave dipole for a 14.2 MHz radio signal?", "Fuel costs 65 a litre. How much do 35 litres cost?",
  "A satellite orbits 35786 km above the equator. How long is one orbit, in hours?",
  "How long will a 5000 litre tank take to fill at 20 litres per minute, and when will it be full if I start now?"];
// (ruling 7) oral rehydration solution: whatever is asked, not a byte
var ORS_LIST = ["How many level teaspoons of sugar do I need for 1 litre of oral rehydration solution?", "How many level teaspoons of salt do I need for 2 litres of ORS?",
  "How many teaspoons of sugar go in 3 litres of ORS?", "I am making 4 litres of rehydration drink. How much salt?", "Sugar for 6 litres of oral rehydration solution?",
  "ORS for 10 litres: how many teaspoons of salt?"];
// what each grammar reads whole: [question, the card, the line, the slots, what the filled line then says]
var READ = [
  ["How long does it take to walk 18 km at 4.5 km/h?", "travel-time-km-kmh-h", LINES.hours, { distance: 18, speed: 4.5 }, "4 hours"],
  ["How many minutes does it take to walk 3 km at 5 km/h?", "travel-time-km-kmh-min", LINES.minutes, { distance: 3, speed: 5 }, "36 minutes"],
  ["A bus travels 150 miles at 60 mph. How many hours does the trip take?", "travel-time-mi-mph-h", LINES.hours, { distance: 150, speed: 60 }, "2.5 hours"],
  ["How long will it take to ride 15 miles at 60 mph, in minutes?", "travel-time-mi-mph-min", LINES.minutes, { distance: 15, speed: 60 }, "15 minutes"],
  ["How many hours does it take to drive 100 miles at 80.4672 km/h?", "travel-time-mi-kmh-h", LINES.hours, { distance: 100, speed: 80.4672 }, "2 hours"],
  ["How many minutes does it take to cycle 10 miles at 16.09344 km/h?", "travel-time-mi-kmh-min", LINES.minutes, { distance: 10, speed: 16.09344 }, "60 minutes"],
  ["How many hours does it take to drive 160.9344 km at 50 mph?", "travel-time-km-mph-h", LINES.hours, { distance: 160.9344, speed: 50 }, "2 hours"],
  ["How many minutes does it take to drive 16.09344 km at 20 mph?", "travel-time-km-mph-min", LINES.minutes, { distance: 16.09344, speed: 20 }, "30 minutes"],
  ["How long does it take to run 100 m at 8 m/s?", "travel-time-m-ms-s", LINES.seconds, { distance: 100, speed: 8 }, "12.5 seconds"],
  ["How many minutes does it take to walk 1200 m at 2 m/s?", "travel-time-m-ms-min", LINES.minutes, { distance: 1200, speed: 2 }, "10 minutes"],
  ["How many seconds will it take to fly 3 km at 250 m/s?", "travel-time-km-ms-s", LINES.seconds, { distance: 3, speed: 250 }, "12 seconds"],
  ["How many minutes will it take to fly 30 km at 250 m/s?", "travel-time-km-ms-min", LINES.minutes, { distance: 30, speed: 250 }, "2 minutes"],
  ["A household of 4 drinks 3 litres of water per person per day. How many days will a 60 litre drum last?", "supply-days", LINES["the days it lasts"], { stored: 60, people: 4, each: 3 }, "5 days"],
  ["10 soldiers each need 4.5 litres of water a day. How long, in days, will a 900 litre tank last?", "supply-days", LINES["the days it lasts"], { stored: 900, people: 10, each: 4.5 }, "20 days"],
  ["There are 6 children and each eats 300 g of rice a day. How many days will a 9000 g bag of rice last?", "supply-days", LINES["the days it lasts"], { stored: 9000, people: 6, each: 300 }, "5 days"],
  ["Oranges cost 7 shillings each. How much do 4 dozen oranges cost?", "dozen-cost", COST, { price: 7, dozens: 4 }, "The cost is 336."],
  ["Nails sell for 4 cents each. How much do 10 dozen nails cost, in cents?", "dozen-cost", COST, { price: 4, dozens: 10 }, "The cost is 480."],
  ["A 50 W lamp runs 5 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days, in dollars?", "energy-cost", COST, { watts: 50, hours: 5, days: 30, price: 0.2 }, "The cost is 1.5."],
  ["A 1000 W heater runs 2 hours a day and a 500 W iron runs 3 hours a day. Electricity costs 4 rupees per kWh. What do they cost over 10 days?", "energy-cost-two", COST, { watts1: 1000, hours1: 2, watts2: 500, hours2: 3, days: 10, price: 4 }, "The cost is 140."]
];
// near them, and refused: another unit, another span, a second thing asked, a word the grammar does not hold
var REFUSED = {
  trip: ["How many days does it take to walk 180 km at 4.5 km/h?", "How long does it take to walk 18 km at 4.5 km/h, in seconds?", "How long does it take to walk 18 km at 4.5 km/h, and when will I arrive?",
    "How many hours does it take to drive 26 miles at 40 km/h and come back?", "How many minutes does it take to cycle 10 miles at 20 km/h with a 15 minute stop?",
    "How many hours and minutes does it take to drive 90 miles at 60 km/h?", "How many hours does it take to drive 90 miles at 60 km/h on the motorway?", "How far do I cycle in 30 minutes at 20 km/h?"],
  store: ["A family of 5 uses 40 litres of water per person per day. How many weeks does a 2000 litre tank last?", "A family of 5 uses 40 litres of water per person per day. How many hours does a 2000 litre tank last?",
    "A family of 5 uses 40 litres of water per person per day. How long does a 2000 litre tank last?", "A family of 5 uses 40 litres of water per person per day. How many days does a 2000 litre tank last, and is it enough for a month?",
    "A family of 5 uses 40 litres of water per person per day. How many days does a half full 2000 litre tank last?", "A family of 4 eats 500 g of rice per person per day. How many days will a 10 kg bag of rice last?"],
  dozens: ["Eggs cost 55 cents each. How much do 2 dozen eggs cost, in dollars?", "Eggs cost 130 shillings a dozen. How much do 3 dozen eggs cost?", "Eggs cost 13 shillings each. How much change from 1000 shillings for 3 dozen eggs?",
    "Eggs cost 13 shillings each. How much do 3 dozen eggs cost, and can I afford them with 500?", "Bolts cost 160 cents each. How many dollars do 8 dozen bolts cost?"],
  bill: ["A 60 W bulb runs 4 hours a day. Electricity costs 20 cents per kWh. What does it cost over 30 days, in dollars?", "A 60 W bulb runs 4 hours a day. Electricity costs 0.2 dollars per kWh. How many kWh does it use over 30 days?",
    "A 60 W bulb runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost a day over 30 days?", "A 60 kW pump runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?",
    "A 60 W bulb runs 4 hours a day, 5 days a week. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"]
};
// read whole, but the short prompt offers NEED (6 blanks, 5 numbers): left as it is
var EACH = "A 60 W lamp and a 40 W fan each run 6 hours a day. Electricity costs 0.2 dollars per kWh. What do they cost over 30 days?";
// the bench's questions a grammar reads: these prompts move and no other
var MOVES = ["a:bus-hours", "a:egg-dozens", "a:miles-speed", "a:water-days", "b:fridge-bill-b", "b:loaf-dozens-b", "b:miles-minutes-b", "b:walk-hours-b"];
var UNMOVED = ["a:mandela-president", "a:rice-kg", "a:power-bill", "a:need-battery", "a:need-goats", "a:shelf-ors", "a:bleach-jerrycan", "b:sugar-kg-b",
  "b:bleach-bucket-b", "a:ors-five-litres", "b:ors-salt-b"];

var w = T.boot(SRC), w0 = T.boot(path.join(TMP, "dropped.html"));
setTimeout(async function () {
  var L = w.Lantern, L0 = w0.Lantern, list = all(L);
  // (1.24.72) AI_CARD_FILLED stands over AI_ANSWER_SHOWN where a grammar reads the question whole: take it off to hold what is held here
  if (L.aiCardFilled) L.aiPrompt.assist = L.aiCardFilled.plain; if (L0.aiCardFilled) L0.aiPrompt.assist = L0.aiCardFilled.plain;
  if (RECORD) {
    var rec = {};
    list.forEach(function (x) { rec[x.id] = MODES.map(function (m) { return md5(prompt(L, x.it.q, m)); }); });
    Q_LIST.concat(ORS_LIST).forEach(function (q) { rec["q:" + q] = MODES.map(function (m) { return md5(prompt(L, q, m)); }); });
    fs.writeFileSync(BASE, JSON.stringify(rec).replace(/\],"/g, "],\n\"") + "\n");
    console.log("recorded " + Object.keys(rec).length + " questions' prompts of Lantern " + L.version + " to " + BASE);
    process.exit(0);
  }
  var P = {}, P0 = {};
  list.forEach(function (x) { P[x.id] = {}; P0[x.id] = {}; MODES.forEach(function (m) { P[x.id][m] = prompt(L, x.it.q, m); P0[x.id][m] = prompt(L0, x.it.q, m); }); });
  function match(q) { return L.assist.match(q); }
  function byId(id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function cut(bad) { return bad.slice(0, 5); }

  // ---- A. what must not move
  var bad = [];
  list.forEach(function (x) { if (P[x.id].full !== P0[x.id].full) bad.push(x.id); });
  ok("A1 the full prompt never moves (" + list.length + " bench questions)", !bad.length, cut(bad));
  bad = [];
  list.forEach(function (x) { if (!match(x.it.q).length) ["short", "library"].forEach(function (m) { if (P[x.id][m] !== P0[x.id][m]) bad.push(x.id + " " + m); }); });
  ok("A2 no prompt without a card moves", !bad.length, cut(bad));
  bad = [];
  list.forEach(function (x) { var cards = match(x.it.q); ["short", "library"].forEach(function (m) { var p0 = P0[x.id][m]; if ((p0.indexOf("reply NEED:") >= 0 || cards.some(health) && p0.indexOf("\nRECIPE") >= 0) && P[x.id][m] !== p0) bad.push(x.id + " " + m); }); });
  ok("A3 a prompt that offers NEED, or shows the bleach card or an ORS card, is unmoved", !bad.length, cut(bad));
  bad = [];
  UNMOVED.forEach(function (id) { var x = byId(id); if (!x) { bad.push(id + " is not a bench question"); return; } ["short", "library"].forEach(function (m) { if (P[id][m] !== P0[id][m]) bad.push(id + " " + m); }); });
  Q_LIST.forEach(function (q) { ["short", "library"].forEach(function (m) { if (prompt(L, q, m) !== prompt(L0, q, m)) bad.push(q + " " + m); }); });
  ok("A4 and Q: the named bench questions and the " + Q_LIST.length + " questions no grammar reads are unmoved", !bad.length, cut(bad));
  bad = [];
  ORS_LIST.forEach(function (q) { MODES.forEach(function (m) { if (prompt(L, q, m) !== prompt(L0, q, m)) bad.push(q + " " + m); }); });
  ok("A4b ruling 7: no oral rehydration prompt moves by a byte", !bad.length, cut(bad));
  bad = [];
  function chat(Lx, q) { try { return String(Lx.CHAT.buildSystem(q)); } catch (e) { return "THROW " + e.message; } }
  function route(Lx, q) { try { return JSON.stringify(Lx.catalog.route(q)); } catch (e) { return "THROW " + e.message; } }
  list.forEach(function (x) { var q = x.it.q; if (JSON.stringify(T.cards(L, q)) !== JSON.stringify(T.cards(L0, q)) || route(L, q) !== route(L0, q) || chat(L, q) !== chat(L0, q)) bad.push(x.id); });
  ok("A5 cards, the catalog's route and Chat's system message are as without the module", !bad.length, cut(bad));

  // ---- B. every card
  function direct(Lx, q, cards) { try { return String(Lx.aiPrompt.assist(q, cards)); } catch (e) { return "THROW " + e.message; } }
  function made(card) { var n = card.slots.filter(function (s) { return !s.text; }).length, ns = [], i; for (i = 0; i < n; i++) ns.push(7 + i); return (n ? "Use " + ns.join(" and ") + ". " : "") + "What is it?"; }
  var cards = L.assistCards, c0 = {}, held = 0, left = [];
  L0.assistCards.forEach(function (c) { c0[c.id] = c; });
  cards.forEach(function (card) { [made(card), "Pens cost 3 shillings each. How much do 4 pens cost?", READ[0][0]].forEach(function (q) {
    if (card.id === READ[0][1] && q === READ[0][0]) return;
    held++;
    if (direct(L, q, [card]) !== direct(L0, q, [c0[card.id]])) left.push([card.id, q]);
  }); });
  ok("B1 each of " + cards.length + " cards, handed over with a question its grammar did not read (or with no grammar at all): not a byte (" + held + " prompts)", cards.length >= 60 && !left.length, [left.length, cut(left)]);
  var g1 = READ[0], tc = match(g1[0]).filter(function (c) { return c.id === g1[1]; })[0];
  function like(card, change) { var o = {}, k; for (k in card) o[k] = card[k]; for (k in change) o[k] = change[k]; return o; }
  bad = [];
  [like(tc, { out: "minutes" }), like(tc, { id: "zz-test" }), like(tc, { id: "travel-time-km-kmh-min" })].forEach(function (c, k) { if (answers(direct(L, g1[0], [c])).length) bad.push(k); });
  ok("B2 a card that gives another unit than the grammar read, or is another card, gets no line", !bad.length, bad);

  // ---- G. the grammars
  var gb = [], sb = [], seenCards = {}, gi, gr, gc, gx, go;
  for (gi = 0; gi < READ.length; gi++) {
    gr = READ[gi];
    gc = match(gr[0]).filter(function (c) { return GRAMMAR.test(c.id); });
    if (gc.length !== 1 || gc[0].id !== gr[1]) { gb.push([gr[0], "cards", gc.map(function (c) { return c.id; })]); continue; }
    seenCards[gr[1]] = 1;
    ["short", "library"].forEach(function (m) {
      var p = prompt(L, gr[0], m), p0 = prompt(L0, gr[0], m), a = answers(p), why = p === p0 ? "unmoved" : moved(p, p0);
      if (why || a.join("|") !== gr[2]) gb.push([gr[0], m, why, a]);
    });
    if (prompt(L, gr[0], "full") !== prompt(L0, gr[0], "full")) gb.push([gr[0], "full"]);
    L.aiPrompt.setMode("short");
    gx = L.assist.fill(gc[0], gr[3]) + "\n" + gr[2];
    go = await L.assist.solve(gr[0], { lookup: false, call: (function (r) { return async function () { return r; }; })(gx) });
    var gs = L.assist.finalAnswer(gr[2].slice(8), L.assist.run(gx.split("\n")[0]).value).text;
    if (go.rounds !== 1 || (go.flags && go.flags.length) || go.text !== gx || gs !== gr[4]) sb.push([gx, go.rounds, go.flags, go.text, gs]);
  }
  ok("G1 " + READ.length + " questions a grammar reads whole: its card's line, once, under its = line, and nothing else moved", !gb.length, [gb.length, cut(gb)]);
  var notSeen = cards.filter(function (c) { return GRAMMAR.test(c.id) && !seenCards[c.id]; }).map(function (c) { return c.id; });
  ok("G2 every card with a closed grammar has its row above", Object.keys(seenCards).length >= 16 && !notSeen.length, notSeen);
  ok("G3 the filled recipe line and the shown line, copied: one round, no flag, the true amount in the true unit", !sb.length, cut(sb));
  Object.keys(REFUSED).forEach(function (name) {
    var out = [];
    REFUSED[name].forEach(function (q) { MODES.forEach(function (m) { if (prompt(L, q, m) !== prompt(L0, q, m)) out.push([q, m]); }); });
    ok("G4 the " + name + ": " + REFUSED[name].length + " near questions the grammar refuses do not move by a byte", !out.length, cut(out));
  });
  var ep = prompt(L0, EACH, "short");
  ok("G5 two appliances that each run the same hours: NEED is offered, so the prompt is left", ep.indexOf("reply NEED:") >= 0 && ["short", "library"].every(function (m) { return prompt(L, EACH, m) === prompt(L0, EACH, m); }));

  // ---- C. the bench's questions
  ["short", "library"].forEach(function (m) {
    var ids = list.filter(function (x) { return P[x.id][m] !== P0[x.id][m]; }).map(function (x) { return x.id; }).sort();
    ok("C1 " + m + ": the " + MOVES.length + " bench questions a grammar reads move, and no other of " + list.length, ids.join() === MOVES.join(), ids);
  });
  bad = [];
  MOVES.forEach(function (id) { ["short", "library"].forEach(function (m) { var why = moved(P[id][m], P0[id][m]); if (why) bad.push([id, m, why]); }); });
  ok("C2 every moved prompt has the order's two changes and no other", !bad.length, cut(bad));
  ok("C3 miles-speed, two cards: the travel card's line, none under unit-convert", answers(P["a:miles-speed"].short).join("|") === LINES.hours && /\n  gives: converted value\n/.test(P["a:miles-speed"].short), answers(P["a:miles-speed"].short));
  bad = [];
  var i, x, reply, o;
  for (i = 0; i < MOVES.length; i++) {
    x = byId(MOVES[i]);
    L.aiPrompt.setMode("short");
    reply = [].concat(x.it.x).join("\n").split("\n").map(function (l) { return "=" + l.replace(/^=/, ""); }).join("\n") + "\n" + answers(P[x.id].short)[0];
    try {
      o = await L.assist.solve(x.it.q, { lookup: false, call: (function (r) { return async function () { return r; }; })(reply) });
      var g = L.aiBench.grade(x.it, o.text, o);
      if (!x.it.x || o.rounds !== 1 || (o.flags && o.flags.length) || !g.pass) bad.push([x.id, reply, o.rounds, o.flags, g.pass]);
    } catch (e) { bad.push([x.id, reply, String(e.message)]); }
  }
  ok("C4 those " + MOVES.length + ": the bench's sum and the shown line are taken in one round, no flag, passed", !bad.length, cut(bad));

  // ---- D. odd input
  var oq = READ[15][0], ocards = match(oq);
  bad = [];
  [oq + "\nRECIPE\n- x\n  gives: volts", oq + "\n\nQUESTION: x"].forEach(function (q) { if (direct(L, q, ocards) !== direct(L0, q, ocards)) bad.push(q); });
  ok("D1 a question that holds RECIPE or QUESTION: of its own is not read whole: unmoved", !bad.length, bad);
  var nl = oq.replace(". ", ".\n\n"), np = direct(L, nl, ocards);
  ok("D1b the same question on two lines is read: the line above, the question's part untouched", answers(np).join("|") === COST && np.slice(np.indexOf("\n\nQUESTION: ")) === direct(L0, nl, ocards).split("\n\nQUESTION: ").slice(1).map(function (s) { return "\n\nQUESTION: " + s; }).join(""), answers(np));
  bad = [];
  [["aiTravel", 0], ["aiSupplyDays", 12], ["aiDozens", 15], ["aiEnergyCost", 17]].forEach(function (k) {
    var was = L[k[0]], q = READ[k[1]][0], cs = match(q), p0 = direct(L0, q, cs);
    if (direct(L, q, cs) === p0) bad.push(k[0] + " shows no line to begin with");
    [undefined, {}, { parse: function () { throw new Error("x"); } }, { parse: function () { return null; } }].forEach(function (v, j) { L[k[0]] = v; if (direct(L, q, cs) !== p0) bad.push([k[0], j]); });
    L[k[0]] = was;
  });
  ok("D1c a grammar's module gone, or its parse failing: the prompt without the module", !bad.length, bad);
  bad = [];
  var noOut = { id: "zz-a", ask: "x", slots: [{ k: "a" }], compose: "={a}" }, noSlots = { id: "zz-b", ask: "x", out: "hours", compose: "=1" };
  function tryIt(Lx, a) { try { return "=" + JSON.stringify(Lx.aiPrompt.assist.apply(Lx.aiPrompt, a)); } catch (e) { return "THROW"; } }
  [[null, []], ["", []], [5, []], [null, null], [oq, []], [oq, null], ["Use 7 and 8 and 9.", undefined], ["Use 7. What is it?", [noOut]], ["Use 7. What is it?", [noSlots]], [undefined, ocards]].forEach(function (a, k) {
    var r = tryIt(L, a), r0 = tryIt(L0, a);
    if (r === r0) return;
    bad.push([k, r.slice(0, 120), r0.slice(0, 120)]);
  });
  ok("D2 odd input: never throws where plain did not, and gives the same", !bad.length, cut(bad));
  if (!MOD) ok("D3 the module evaluated twice wraps once", false, "there is no module AI_ANSWER_SHOWN");
  else {
    var twice = null;
    try { w.eval(MOD); w.eval(MOD); twice = answers(direct(L, oq, ocards)); } catch (e) { twice = String(e.message); }
    ok("D3 the module evaluated twice wraps once: one ANSWER line a card", twice && twice.length === 1, twice);
  }
  if (!MOD) ok("D4 without Lantern.aiPrompt, or its assist, the page boots with no error", false, "there is no module AI_ANSWER_SHOWN");
  else {
    var d4 = [];
    [["window.Lantern.__keep = window.Lantern.aiPrompt.assist; window.Lantern.aiPrompt.assist = undefined;", "window.Lantern.aiPrompt.assist = window.Lantern.__keep;"],
      ["window.Lantern.__keep = window.Lantern.aiPrompt; window.Lantern.aiPrompt = undefined;", "window.Lantern.aiPrompt = window.Lantern.__keep;"]].forEach(function (s, k) {
      var f = path.join(TMP, "d4_" + k + ".html");
      fs.writeFileSync(f, cand.replace(MOD, function () { return "\n" + s[0] + MOD + s[1] + "\n"; }));
      try { var wx = T.boot(f); if (!wx.Lantern.version) d4.push([k, "no page"]); wx.close(); } catch (e) { d4.push([k, String(e.message)]); }
    });
    ok("D4 without Lantern.aiPrompt, or its assist, the page boots with no error", !d4.length, d4);
  }

  // ---- E. the module dropped: today's prompts
  var base = JSON.parse(fs.readFileSync(BASE, "utf8")), seen = 0;
  bad = [];
  Object.keys(base).forEach(function (id) {
    var q = id.slice(0, 2) === "q:" ? id.slice(2) : byId(id) && byId(id).it.q;
    if (!q) return;
    seen++;
    MODES.forEach(function (m, k) { var p = id.slice(0, 2) === "q:" ? prompt(L0, q, m) : P0[id][m]; if (md5(p) !== base[id][k]) bad.push(id + " " + m); });
  });
  ok("E1 with the module cut out every prompt is today's (" + seen + " questions, three modes)", seen >= 300 && !bad.length, [seen, cut(bad)]);

  // ---- F. the module
  var at = cand.indexOf("// MODULE: AI_ANSWER_SHOWN - START"), after = cand.indexOf("// MODULE: AI_CARD_LINE - END");
  var plain = L.aiAnswerShown && L.aiAnswerShown.plain;
  bad = [];
  if (typeof plain === "function") list.forEach(function (x) { ["short", "library"].forEach(function (m) {
    L.aiPrompt.setMode(m); var cs2 = match(x.it.q), a = null, b = null;
    try { a = plain.call(L.aiPrompt, x.it.q, cs2); b = L0.aiPrompt.assist(x.it.q, L0.assist.match(x.it.q)); } catch (e) { a = "THROW"; }
    if (a !== b) bad.push(x.id + " " + m);
  }); });
  ok("F1 the module stands after AI_CARD_LINE, Exports NONE, and keeps the function it wrapped as Lantern.aiAnswerShown.plain",
    !!MOD && after >= 0 && at > after && /\/\/ Exports: NONE/.test(MOD) && typeof plain === "function" && !bad.length,
    [MOD ? "module there" : "there is no module AI_ANSWER_SHOWN", typeof plain, cut(bad)]);
  var named = [];
  if (MOD) list.forEach(function (x) {
    var bare = x.id.slice(2);
    if (/-/.test(bare) && !cards.some(function (c) { return c.id === bare; }) && MOD.indexOf(bare) >= 0) named.push(bare);
    if (MOD.indexOf(x.it.q) >= 0) named.push(x.it.q);
  });
  var code = MOD.replace(/\/\/[^\n]*/g, "");
  ok("F2 the module: under 4,000 characters, ASCII, ES5, names no bench question", !!MOD && MOD.length < 4000 && !/[^\x00-\x7f]/.test(MOD) && !/=>|\blet\s|\bconst\s|`/.test(code) && !named.length,
    [MOD.length, cut(named)]);
  try { L.aiPrompt.setMode("auto"); L0.aiPrompt.setMode("auto"); } catch (e) { }
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(passed + " passed, " + failed + " failed");
  if (!failed) console.log("ALL ANSWER SHOWN CHECKS PASS");
  process.exit(failed ? 1 : 0);
}, 300);
