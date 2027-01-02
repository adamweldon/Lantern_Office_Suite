// card_filled_1272.js -- order h1 of 2026-12-31 (AI_CARD_READ, AI_CARD_FILLED), written before it was built;
// agent/orders/2026-12-31-helps/RULING.md. In the short and library prompts a question one of the four closed grammars
// (a trip, a store that lasts some days, dozens, an electricity bill) reads whole is sent with its sum written out, its own
// numbers in it, and the ANSWER line: two lines to copy and no {blank} to fill. Every other prompt is as it was.
//   R  Lantern.aiCardRead.read: the line, what it gives, the words; null for what no grammar reads
//   T  true: every question of five reviews with a known answer that is read gives that answer
//   P  the prompt, whole     H  hold: nothing else moves     C  the two lines copied, taken and passed     M  the modules
// "hold" rows are right today and must stay so. Usage: node tests/card_filled_1272.js [candidate inner source]
"use strict";
var fs = require("fs"), os = require("os"), path = require("path"), T = require("./cards_boot_1259.js");
var SRC = process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), cand = fs.readFileSync(SRC, "utf8");
function mod(name) { return (cand.match(new RegExp("\\n// MODULE: " + name + " - START[\\s\\S]*?// MODULE: " + name + " - END\\n")) || [""])[0]; }
var READ = mod("AI_CARD_READ"), FILLED = mod("AI_CARD_FILLED"), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "card-filled-"));
function without(text, name) { var f = path.join(TMP, name); fs.writeFileSync(f, text ? cand.replace(text, function () { return "\n"; }) : cand); return f; }
var fails = 0, passes = 0;
function ok(name, good, info) { if (good) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + JSON.stringify(info).slice(0, 900))); } }
function near(a, b) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= 1e-6 * Math.abs(b); }
function fixture(f) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", f), "utf8")); }
function read(L, q) { return L.aiCardRead && L.aiCardRead.read ? L.aiCardRead.read(q) : "no Lantern.aiCardRead"; }
function prompt(L, q, mode) { L.aiPrompt.setMode(mode); return L.assist.buildPrompt(q, L.assist.match(q)); }
var COST = "The cost is {result}.";
// [question, card, line, value, say]
var ROWS = [
  ["How long does it take to walk 18 km at 4.5 km/h?", "travel-time-km-kmh-h", "=18/4.5", 4, "{result} hours"],
  ["How many minutes does it take to walk 3 km at 5 km/h?", "travel-time-km-kmh-min", "=3/5*60", 36, "{result} minutes"],
  ["A bus travels 150 miles at 60 mph. How many hours does the trip take?", "travel-time-mi-mph-h", "=150/60", 2.5, "{result} hours"],
  ["How long will it take to ride 15 miles at 60 mph, in minutes?", "travel-time-mi-mph-min", "=15/60*60", 15, "{result} minutes"],
  ["How many hours does it take to drive 100 miles at 80.4672 km/h?", "travel-time-mi-kmh-h", '=CONVERT(100,"mile","km")/80.4672', 2, "{result} hours"],
  ["How many minutes does it take to cycle 10 miles at 16.09344 km/h?", "travel-time-mi-kmh-min", '=CONVERT(10,"mile","km")/16.09344*60', 60, "{result} minutes"],
  ["How many hours does it take to drive 160.9344 km at 50 mph?", "travel-time-km-mph-h", '=CONVERT(160.9344,"km","mile")/50', 2, "{result} hours"],
  ["How long does it take to run 100 m at 8 m/s?", "travel-time-m-ms-s", "=100/8", 12.5, "{result} seconds"],
  ["How many minutes will it take to fly 30 km at 250 m/s?", "travel-time-km-ms-min", "=30*1000/250/60", 2, "{result} minutes"],
  ["A household of 4 drinks 3 litres of water per person per day. How many days will a 60 litre drum last?", "supply-days", "=60/(4*3)", 5, "{result} days"],
  ["10 soldiers each need 4.5 litres of water a day. How long, in days, will a 900 litre tank last?", "supply-days", "=900/(10*4.5)", 20, "{result} days"],
  ["Oranges cost 7 shillings each. How much do 4 dozen oranges cost?", "dozen-cost", "=7*4*12", 336, COST],
  ["A pencil costs 0.25 dollars. What is the price of 6 dozen pencils?", "dozen-cost", "=0.25*6*12", 18, COST],
  ["A 325 W fridge runs for 8 hours a day. Electricity costs 5 pesos per kWh. How much does it cost over 30 days?", "energy-cost", "=325*8*30/1000*5", 390, COST],
  ["A 40 W fan and a 200 W heater each run 6 hours a day. Electricity costs 0.5 dollars per kWh. What does that cost over 10 days?", "energy-cost-two", "=(40*6+200*6)*10/1000*0.5", 7.2, COST],
  ["A 40 W fan runs 6 hours a day and a 200 W heater runs 3 hours a day. Electricity costs 0.5 dollars per kWh. What do both cost over 10 days?", "energy-cost-two", "=(40*6+200*3)*10/1000*0.5", 4.2, COST]
];
// no grammar reads these whole: one word more, another thing asked, a health card, no sum
var NOT = ["How many hours does it take to drive 26 miles at 40 km/h with a 30 minute stop?", "How many hours does it take to drive 26 miles at 40 km/h and come back?",
  "A family of 5 uses 40 litres of water per person per day. How many days does a 2000 litre tank last after 3 days?", "A family of 5 uses 40 litres of water per day. How many days does a 2000 litre tank last?",
  "Eggs cost 130 shillings a dozen. How much do 3 dozen eggs cost?", "Oranges cost 7 shillings each. How much do 4 dozen oranges cost with a quarter off?",
  "A 60 W equivalent led runs 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?", "How many level teaspoons of sugar do I need for 1 litre of oral rehydration solution?",
  "How many drops of household bleach make a 20 litre jerrycan of clear water safe to drink?", "What voltage is across a 470 ohm resistor carrying 0.02 amps?", "How do I patch an inner tube?", "", "   "];
var HEAD = "You are a careful calculation assistant working with an offline formula engine.\n";
function tail(q, r) {
  return "Lantern has read the question and written its sum, with the question\u2019s numbers in it, and worked it out.\n\n" +
    "QUESTION: " + q + "\n\nReply with these two lines and nothing else:\n" + r[2] + "\nANSWER: " + r[4].split("{result}").join(w.Lantern.assist.fmtResult(r[3]));
}
var w = T.boot(SRC), w0 = T.boot(without(FILLED, "no_filled.html")), w1 = T.boot(without(READ, "no_read.html"));
setTimeout(async function () {
  var L = w.Lantern, L0 = w0.Lantern, L1 = w1.Lantern, bad = [], i, r, o, n = 0;
  // --- R
  ROWS.forEach(function (x) { var g = read(L, x[0]); if (!g || g.id !== x[1] || g.line !== x[2] || !near(g.value, x[3]) || g.say !== x[4] || g.kind !== (/^travel/.test(x[1]) ? "trip" : x[1] === "supply-days" ? "days" : "cost") || typeof g.out !== "string") bad.push([x[0], g]); });
  ok("R1 " + ROWS.length + " questions read whole: the card, its line with the question's numbers, what it gives, the ANSWER words", !bad.length, bad.slice(0, 2));
  bad = NOT.concat([null, undefined, 5, {}]).filter(function (q) { return read(L, q) !== null; });
  ok("R2 null for " + NOT.length + " questions no grammar reads whole, and for what is not a question", !bad.length, bad.slice(0, 3));
  bad = [];
  if (L.aiCardRead) [["aiTravel", 0], ["aiSupplyDays", 9], ["aiDozens", 11], ["aiEnergyCost", 13]].forEach(function (k) {
    var was = L[k[0]];
    [undefined, {}, { parse: function () { throw new Error("x"); } }, { parse: function () { return null; } }].forEach(function (v, j) { var g; L[k[0]] = v; try { g = read(L, ROWS[k[1]][0]); } catch (e) { g = "threw"; } if (g !== null) bad.push([k[0], j, g]); });
    L[k[0]] = was;
  });
  ok("R3 a grammar's module gone, or its parse failing: null, and nothing thrown", !!L.aiCardRead && !bad.length, bad);

  // --- T. the questions of five reviews, each with the answer its reviewer worked out by hand
  var sets = [["review_1262_supply/inputs.json", "question", "answer"], ["review_dozens_1263/cases.json", "q", "answer"], ["review2_dozens_1263/cases.json", "q", "want"], ["review_energy_1261/cases.json", "q", "expect"], ["review2_energy_1261/cases.json", "q", "expect"]], all = 0;
  bad = [];
  sets.forEach(function (s) { fixture(s[0]).forEach(function (x) {
    if (typeof x[s[1]] !== "string" || typeof x[s[2]] !== "number") return;   // (a row with no number of its own is another check's)
    all++;
    var g = read(L, x[s[1]]);
    if (!g || typeof g !== "object") return;
    n++;
    if (!near(g.value, x[s[2]])) bad.push([s[0], x[s[1]], x[s[2]], g.line, g.value]);
  }); });
  ok("T1 of " + all + " questions of five reviews, " + n + " are read, and each line gives the reviewer's own answer", n >= 690 && !bad.length, [n, bad.length, bad.slice(0, 3)]);

  // --- P
  bad = [];
  ROWS.forEach(function (x) {
    var s = prompt(L, x[0], "short"), l = prompt(L, x[0], "library"), l0 = prompt(L0, x[0], "library"), pre = l0.slice(0, l0.indexOf("\n\nRules:\n"));
    if (s !== HEAD + tail(x[0], x)) bad.push([x[0], "short", s.slice(-300)]);
    if (pre.length < 100 || l !== pre + "\n\n" + tail(x[0], x)) bad.push([x[0], "library", l.slice(-300)]);
  });
  ok("P1 the short prompt is the ruling's text, whole; the library prompt its own start and the same text", !bad.length, bad.slice(0, 1));
  bad = ROWS.filter(function (x) { return ["short", "library"].some(function (m) { var p = prompt(L, x[0], m); return /\x7B(?!result\x7D)|NEED|->/.test(p.slice(p.indexOf("Lantern has read"))) || !/\nANSWER: [^\n]+$/.test(p); }); });
  ok("P2 no blank but {result}, no NEED, no arrow; the ANSWER line stands last", !bad.length, bad.map(function (x) { return x[0]; }).slice(0, 3));

  // --- H
  var bench = T.questions(L), moved = [], reads = [];
  bad = [];
  bench.forEach(function (it) {
    var g = read(L, it.q), is = g && typeof g === "object";
    if (is) reads.push(it.id);
    ["short", "library", "full"].forEach(function (m) { var same = prompt(L, it.q, m) === prompt(L0, it.q, m); if (m === "short" && !same) moved.push(it.id); if (same !== (m === "full" || !is)) bad.push([it.id, m]); });
  });
  ok("H1 of " + bench.length + " bench questions only those a grammar reads move, and the full prompt never", !bad.length, bad.slice(0, 5));
  ok("H2 at least nine are read, in four kinds: " + reads.join(" "), reads.length >= 9 && moved.join() === reads.join(), [reads, moved]);
  bad = NOT.filter(function (q) { return ["short", "library", "full"].some(function (m) { return prompt(L, q, m) !== prompt(L0, q, m); }); });
  ok("H3 hold: the questions of R2 get the prompt they get without the module", !bad.length, bad);
  bad = ROWS.concat(NOT.map(function (q) { return [q]; })).filter(function (x) { return ["short", "library", "full"].some(function (m) { return prompt(L1, x[0], m) !== prompt(L0, x[0], m); }); });
  ok("H4 hold: with AI_CARD_READ cut out, every prompt is the one without AI_CARD_FILLED", !bad.length, bad.slice(0, 2));
  ok("H5 a card list without the card (Assist asked with other cards, or none): the prompt without the module", !!L.aiCardFilled && [[], null].every(function (c) { return L.aiPrompt.assist(ROWS[9][0], c) === L0.aiPrompt.assist(ROWS[9][0], c); }));
  ok("H6 Lantern.aiCardFilled.plain is the function it wrapped", !!L.aiCardFilled && typeof L.aiCardFilled.plain === "function" && bench.every(function (it) { var c = L.assist.match(it.q); return L.aiCardFilled.plain(it.q, c) === L0.aiPrompt.assist(it.q, L0.assist.match(it.q)); }));

  // --- C. a stand-in that copies the last two lines of what it is sent
  bad = [];
  function copy(m) { var t = String(m[m.length - 1].content).split("\n"); return t.slice(-2).join("\n"); }
  for (i = 0; i < ROWS.length; i++) {
    L.aiPrompt.setMode("short");
    o = await L.assist.solve(ROWS[i][0], { lookup: false, call: async function (m) { return copy(m); } });
    if (o.rounds !== 1 || (o.flags || []).length || !o.run || !near(o.run.value, ROWS[i][3])) bad.push([ROWS[i][0], o.rounds, o.flags, o.run && o.run.value]);
  }
  ok("C1 the two lines copied: one round, nothing questioned, the right number", !bad.length, bad.slice(0, 2));
  bad = [];
  for (i = 0; i < bench.length; i++) {
    if (reads.indexOf(bench[i].id) < 0) continue;
    o = await L.assist.solve(bench[i].q, { lookup: false, call: async function (m) { return copy(m); } });
    r = L.aiBench.grade(bench[i], o.text, o);
    if (o.rounds !== 1 || !r.pass) bad.push([bench[i].id, o.text, r.why]);
  }
  ok("C2 and the bench's own grader passes them", reads.length > 0 && !bad.length, bad.slice(0, 3));

  // --- M
  bad = [];
  [["AI_CARD_READ", READ], ["AI_CARD_FILLED", FILLED]].forEach(function (m) {
    var code = m[1].replace(/\/\/[^\n]*/g, "");
    if (!m[1]) return bad.push(m[0] + " is not there");
    if (m[1].length >= 10000) bad.push(m[0] + " has " + m[1].length + " characters");
    if (/[^\x00-\x7f]/.test(m[1])) bad.push(m[0] + " holds a character that is not ASCII");
    if (/=>|\blet\s|\bconst\s|`/.test(code)) bad.push(m[0] + " is not ES5");
    bench.forEach(function (it) { if (m[1].indexOf(it.q) >= 0 || (/-/.test(it.id) && m[1].indexOf(it.id) >= 0)) bad.push(m[0] + " names the bench's " + it.id); });
  });
  ok("M1 both modules: there, under 10,000 characters, ASCII, ES5, no bench question named", !bad.length, bad);
  ok("M2 they stand after AI_ANSWER_SHOWN, READ before FILLED", cand.indexOf("// MODULE: AI_ANSWER_SHOWN - END") < cand.indexOf("// MODULE: AI_CARD_READ - START") && cand.indexOf("// MODULE: AI_CARD_READ - END") < cand.indexOf("// MODULE: AI_CARD_FILLED - START"));
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(passes + " passed, " + fails + " failed");
  if (!fails) console.log("ALL CARD FILLED CHECKS PASS");
  process.exit(fails ? 1 : 0);
}, 300);
