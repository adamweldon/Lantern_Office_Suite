// card_said_1273.js -- order h1 of 2027-01-01 (AI_CARD_FILLED), written before it was built;
// agent/orders/2027-01-01-helps/RULING.md. Since 1.24.72 a question a closed grammar reads whole is sent to a small model
// with its sum written out and an ANSWER line to copy. GitHub's run: the sum was copied in 24 of 25 replies, {result} in
// none; the models typed a number of their own there, wrong in 13 of 25. So the ANSWER line holds Lantern's own number.
//   K  the kept rows, as the models wrote them     P  the prompt, whole     N  the number is the one {result} would show
//   C  the two lines copied, taken and passed      H  hold: nothing else moves      M  the module
// "hold" rows are right today and must stay so. Usage: node tests/card_said_1273.js [candidate inner source]
"use strict";
var fs = require("fs"), os = require("os"), path = require("path"), T = require("./cards_boot_1259.js");
var SRC = process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), cand = fs.readFileSync(SRC, "utf8");
var FILLED = (cand.match(/\n\/\/ MODULE: AI_CARD_FILLED - START[\s\S]*?\/\/ MODULE: AI_CARD_FILLED - END\n/) || [""])[0];
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "card-said-")), OFF = path.join(TMP, "no_filled.html");
fs.writeFileSync(OFF, FILLED ? cand.replace(FILLED, function () { return "\n"; }) : cand);
var fails = 0, passes = 0;
function ok(name, good, info) { if (good) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + JSON.stringify(info).slice(0, 900))); } }
function fixture(f) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", f), "utf8")); }
function near(a, b) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= 1e-9 * Math.abs(b); }
function prompt(L, q, mode) { L.aiPrompt.setMode(mode); return L.assist.buildPrompt(q, L.assist.match(q)); }
function two(text) { return text.split("\n").slice(-2); }
function ask(L, q, reply) { return L.assist.solve(q, { lookup: false, call: async function (m) { return reply(String(m[0].content)); } }); }
function shown(L, o) { return L.assist.finalAnswer(o.parsed.answer, o.run.value, o.run.steps); }
var HEAD = "You are a careful calculation assistant working with an offline formula engine.\n";
var SAID = "Lantern has read the question and written its sum, with the question\u2019s numbers in it, and worked it out.";
function tail(q, line, answer) { return SAID + "\n\nQUESTION: " + q + "\n\nReply with these two lines and nothing else:\n" + line + "\nANSWER: " + answer; }
// [question, the = line, the ANSWER words]: each answer worked by hand
var ROWS = [
  ["How long does it take to walk 18 km at 4.5 km/h?", "=18/4.5", "4 hours"],
  ["How many minutes does it take to walk 3 km at 5 km/h?", "=3/5*60", "36 minutes"],
  ["How long does it take to run 100 m at 8 m/s?", "=100/8", "12.5 seconds"],
  ["How many hours does it take to drive 100 miles at 80.4672 km/h?", '=CONVERT(100,"mile","km")/80.4672', "2 hours"],
  ["How many hours does it take to drive 100 km at 30 km/h?", "=100/30", "3.3333 hours"],
  ["A household of 4 drinks 3 litres of water per person per day. How many days will a 60 litre drum last?", "=60/(4*3)", "5 days"],
  ["Oranges cost 7 shillings each. How much do 4 dozen oranges cost?", "=7*4*12", "The cost is 336."],
  ["A pencil costs 0.25 dollars. What is the price of 6 dozen pencils?", "=0.25*6*12", "The cost is 18."],
  ["A 325 W fridge runs for 8 hours a day. Electricity costs 5 pesos per kWh. How much does it cost over 30 days?", "=325*8*30/1000*5", "The cost is 390."],
  ["A 40 W fan and a 200 W heater each run 6 hours a day. Electricity costs 0.5 dollars per kWh. What does that cost over 10 days?", "=(40*6+200*6)*10/1000*0.5", "The cost is 7.2."]
];
// shown as 1.1111e-7: no number a model should copy, and a check would question it
var TINY = "How many hours does it take to fly 0.0001 km at 900 km/h?";
var w = T.boot(SRC), w0 = T.boot(OFF);
setTimeout(async function () {
  var L = w.Lantern, L0 = w0.Lantern, bench = T.questions(L), by = {}, bad = [], i, o, f, g, t, rows, n = 0, wrong = 0, holder = 0;
  bench.forEach(function (it) { by[it.id] = it; });

  // --- K. a record of 1.24.72: it holds on any page
  rows = [];
  fixture("bench_run_1.24.72_card_rows.json").runs.forEach(function (u) { u.rows.forEach(function (r) { r.model = u.model + " " + u.mode; rows.push(r); }); });
  rows.forEach(function (r) {
    var first = r.first || r.reply, p = L.assist.parseReply(first), run = L.assist.run(p.exprText), it = by[r.id];
    if (!near(run.value, r.expected)) bad.push([r.model, r.id, run.value]);
    if (/\x7Bresult\x7D/.test(first)) holder++;
    else if (L.assist.finalAnswer(p.answer, run.value, run.steps).mismatch) wrong++;
    if (!it) bad.push(r.id);
  });
  ok("K1 (record) " + rows.length + " kept first replies: every sum is right, {result} is in none, and 13 sentences say another number", rows.length === 25 && !bad.length && holder === 0 && wrong === 13, [rows.length, bad, holder, wrong]);

  // --- P
  bad = [];
  ROWS.forEach(function (x) {
    var s = prompt(L, x[0], "short"), l = prompt(L, x[0], "library"), l0 = prompt(L0, x[0], "library"), pre = l0.slice(0, l0.indexOf("\n\nRules:\n"));
    if (s !== HEAD + tail(x[0], x[1], x[2])) bad.push([x[0], "short", s.slice(-260)]);
    if (pre.length < 100 || l !== pre + "\n\n" + tail(x[0], x[1], x[2])) bad.push([x[0], "library", l.slice(-260)]);
  });
  ok("P1 " + ROWS.length + " questions: the short prompt is the ruling's text, whole, with the number worked by hand; the library prompt its own start and the same", !bad.length, bad.slice(0, 1));
  bad = ROWS.filter(function (x) { return ["short", "library"].some(function (m) { var p = prompt(L, x[0], m); return /[\x7B\x7D]|NEED|->/.test(p.slice(p.indexOf("Lantern has read"))); }); });
  ok("P2 nothing left to fill: no brace, no NEED, no arrow", !bad.length, bad.map(function (x) { return x[0]; }).slice(0, 3));
  g = L.aiCardRead && L.aiCardRead.read(TINY); t = prompt(L, TINY, "short");
  ok("P3 hold: a number that would be shown with an exponent is not written out: the text of 1.24.72, {result} and all", !!g && two(t)[1] === "ANSWER: {result} hours" && t.indexOf("puts the number in place of {result}.") > 0, two(t));
  bad = [];
  [undefined, function () { return "about 5"; }, function () { throw new Error("x"); }].forEach(function (v, j) {
    var was = L.assist.fmtResult, s; L.assist.fmtResult = v;
    try { s = prompt(L, ROWS[5][0], "short"); } catch (e) { s = "threw"; }
    L.assist.fmtResult = was;
    if (s === "threw" || /about 5|undefined/.test(s)) bad.push([j, two(s)]);
  });
  ok("P4 hold: the number's writer gone, odd or failing: nothing thrown and nothing odd written", !bad.length, bad);

  // --- N, C. the questions of the review of 1.24.72, whose answers it worked out without Lantern
  bad = []; var odd = [];
  rows = fixture("review_1272_card_filled/inputs.json");
  L.aiPrompt.setMode("short");
  for (i = 0; i < rows.length; i++) {
    g = L.aiCardRead ? L.aiCardRead.read(rows[i].q) : null;
    if (!g || typeof rows[i].answer !== "number") continue;
    n++;
    t = two(L.assist.buildPrompt(rows[i].q, L.assist.match(rows[i].q)));
    f = L.assist.finalAnswer(g.say, g.value).text;
    if (t[0] !== g.line || (t[1] !== "ANSWER: " + f && !/\de-?\d/.test(f))) { bad.push([rows[i].q, t]); continue; }
    var num = parseFloat(t[1].replace(/^ANSWER: (?:The cost is )?/, ""));
    if (!/\x7B/.test(t[1]) && Math.abs(num - rows[i].answer) > 5.1e-5 * Math.abs(rows[i].answer)) bad.push([rows[i].q, rows[i].answer, t[1]]);
    o = await ask(L, rows[i].q, function (s) { return two(s).join("\n"); });
    if (o.rounds !== 1 || (o.flags || []).length || !o.run || !near(o.run.value, rows[i].answer) || shown(L, o).mismatch) odd.push([rows[i].q, o.rounds, o.flags]);
  }
  ok("N1 of " + n + " questions read, each ANSWER line is word for word what a person is shown for {result}, and the reviewer's own number", n >= 300 && !bad.length, [n, bad.length, bad.slice(0, 2)]);
  ok("C1 hold: the two lines copied: one round, nothing questioned, the sentence agrees with the sum", n >= 300 && !odd.length, odd.slice(0, 2));
  bad = []; n = 0;
  for (i = 0; i < bench.length; i++) {
    if (!L.aiCardRead || !L.aiCardRead.read(bench[i].q)) continue;
    n++;
    o = await ask(L, bench[i].q, function (s) { return two(s).join("\n"); });
    g = L.aiBench.grade(bench[i], o.text, o);
    if (o.rounds !== 1 || !g.pass) bad.push([bench[i].id, o.text, g.why]);
  }
  ok("C2 hold: the bench's own grader passes the copied lines (" + n + " questions)", n >= 9 && !bad.length, bad.slice(0, 3));
  // a model that types another number all the same is questioned as before
  o = await ask(L, ROWS[5][0], function (s) { return two(s)[0] + "\nANSWER: 17 days"; });
  ok("C3 hold: another number typed under the right sum is still questioned", o.rounds === 2 && (o.flags || []).length === 1, [o.rounds, o.flags]);

  // --- H
  bad = [];
  bench.forEach(function (it) { ["short", "library", "full"].forEach(function (m) {
    var same = prompt(L, it.q, m) === prompt(L0, it.q, m), is = !!(L.aiCardRead && L.aiCardRead.read(it.q));
    if (same !== (m === "full" || !is)) bad.push([it.id, m]);
  }); });
  ok("H1 hold: of " + bench.length + " bench questions only those a grammar reads have another prompt than without the module, and the full prompt never", !bad.length, bad.slice(0, 5));
  ok("H2 hold: Lantern.aiCardRead.read still gives its words with {result} in them", !!L.aiCardRead && ROWS.every(function (x) { return /\x7Bresult\x7D/.test(L.aiCardRead.read(x[0]).say); }));

  // --- M
  bad = [];
  var code = FILLED.replace(/\/\/[^\n]*/g, "");
  if (!FILLED) bad.push("it is not there");
  if (FILLED.length >= 10000) bad.push(FILLED.length + " characters");
  if (/[^\x00-\x7f]/.test(FILLED)) bad.push("a character that is not ASCII");
  if (/=>|\blet\s|\bconst\s|`/.test(code)) bad.push("not ES5");
  bench.forEach(function (it) { if (FILLED.indexOf(it.q) >= 0 || (/-/.test(it.id) && FILLED.indexOf(it.id) >= 0)) bad.push("names the bench's " + it.id); });
  ok("M1 hold: the module: there, under 10,000 characters, ASCII, ES5, no bench question named", !bad.length, bad);
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(passes + " passed, " + fails + " failed");
  if (!fails) console.log("ALL CARD SAID CHECKS PASS");
  process.exit(fails ? 1 : 0);
}, 300);
