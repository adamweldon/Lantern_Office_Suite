// card_back_1272.js -- order h2 of 2026-12-31 (AI_CARD_BACK), written before it was built;
// agent/orders/2026-12-31-helps/RULING.md. Where Lantern.aiCardRead reads the whole question, a reply whose sum gives
// another number, could not be run, or is a number with no sum goes back once with the two lines to write, and no NEED.
//   A  the small models' kept replies, and others of their kinds, go back in the ruling's words; copied, they are right
//   B  right replies (rounded, in steps, in another unit, turned about): what Lantern does is what it does without the module
//   C  hold: questions no grammar reads, every kept reply to them, passages in front of the model, a NEED
//   D  the words a person reads; the words hook alone     M  the module
// "hold" rows are right today and must stay so. Usage: node tests/card_back_1272.js [candidate inner source]
"use strict";
var fs = require("fs"), os = require("os"), path = require("path"), T = require("./cards_boot_1259.js");
var SRC = process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), cand = fs.readFileSync(SRC, "utf8");
var MOD = (cand.match(/\n\/\/ MODULE: AI_CARD_BACK - START[\s\S]*?\/\/ MODULE: AI_CARD_BACK - END\n/) || [""])[0];
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "card-back-")), CUT = path.join(TMP, "cut.html");
fs.writeFileSync(CUT, MOD ? cand.replace(MOD, function () { return "\n"; }) : cand);
var fails = 0, passes = 0;
function ok(name, good, info) { if (good) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + JSON.stringify(info).slice(0, 1100))); } }
function near(a, b) { return typeof a === "number" && Math.abs(a - b) <= 1e-6 * Math.abs(b); }
function words(line, say) { return "Lantern has a recipe for this question and has put the question\u2019s numbers in it.\nNow reply with these two lines and nothing else:\n" + line + "\nANSWER: " + say; }
// solve: what was sent back, the rounds, the value, the doubts left; with obey the second reply is the two lines, copied
async function solve(L, q, reply, obey) {
  var sent = [], o = await L.assist.solve(q, { lookup: false, call: async function (m) {
    var t = String(m[m.length - 1].content); sent.push(t);
    return obey && sent.length > 1 ? t.split("\n").slice(-2).join("\n") : reply;
  } });
  return { back: sent.slice(1), rounds: o.rounds, value: o.run ? o.run.value : null, flags: o.flags || [], text: o.text };
}
var w = T.boot(SRC), w0 = T.boot(CUT);
setTimeout(async function () {
  var L = w.Lantern, L0 = w0.Lantern, Q = {}, i, j, r, z, bad = [], COST = "The cost is {result}.";
  L.aiBenchQuestions.forEach(function (x) { Q[x.id] = x; });
  L.aiPrompt.setMode("short"); L0.aiPrompt.setMode("short");
  var WATER = [Q["water-days"].q, "=2000/(5*40)", "{result} days", 10], EGGS = [Q["egg-dozens"].q, "=12*3*12", COST, 432], BUS = [Q["bus-hours"].q, "=180/60", "{result} hours", 3],
    BILL = [Q["power-bill"].q, "=(60*5+100*5)*30/1000*0.15", COST, 3.6], MILES = [Q["miles-speed"].q, '=CONVERT(26,"mile","km")/40', "{result} hours", 1.0460736];
  var STORE = ["A household of 4 drinks 3 litres of water per person per day. How many days will a 90 litre drum last?", "=90/(4*3)", "{result} days", 7.5],
    TRIP = ["How many minutes does it take to cycle 9 miles at 15 mph?", "=9/15*60", "{result} minutes", 36], PENS = ["A pen costs 1.25 dollars. What is the price of 4 dozen pens?", "=1.25*4*12", COST, 60],
    FAN = ["A 45 W fan runs 6 hours a day. Electricity costs 0.35 dollars per kWh. What does it cost over 20 days?", "=45*6*20/1000*0.35", COST, 1.89];
  // --- A. [question, reply]: the first ten as the models wrote them (GitHub's runs of 1.24.58 to 1.24.70)
  var SENT = [[WATER, "= 5 days"], [WATER, "= 1000"], [WATER, "=5*40/2000\nANSWER: They last {result} days."], [WATER, "=2000/40*5\nANSWER: They last {result} days."], [WATER, "ANS: 50 days\nANS1: 5\nANS2: 40\nANS3: 2000\nANS: 50 days"],
    [EGGS, "= 36"], [EGGS, "=12*12\n\nANS: 144 shillings\n\nANSWER: 144 shillings"], [BUS, "= 3 hours"], [BILL, "=60*5*30/1000+100*5*30/1000*0.15\nANSWER: The cost over 30 days is {result} dollars."], [BILL, "=60*5/1000\n=100*5/1000\n=0.15*30\nANSWER: The cost over 30 days is {result} dollars."],
    [MILES, "=26/40\nANSWER: It takes {result} hours."], [STORE, "=4*3\nANSWER: {result} litres a day"], [STORE, "=90*4/3\nANSWER: {result} days"], [STORE, "= 90 litres / 12"], [TRIP, "=15/9*60\nANSWER: {result} minutes"], [TRIP, "= 9 miles / 15 mph"],
    [PENS, "=1.25*4\nANSWER: They cost {result}."], [PENS, "ANSWER: 5 dollars"], [FAN, "=45*6*20*0.35\nANSWER: It costs {result} dollars."], [FAN, "=45*6/1000*0.35\nANSWER: It costs {result} dollars."]], wrong = [], copied = [];
  for (i = 0; i < SENT.length; i++) {
    var c = SENT[i][0], say = words(c[1], c[2]);
    r = await solve(L, c[0], SENT[i][1]); z = await solve(L, c[0], SENT[i][1], true);
    if (r.back[0] !== say) wrong.push([c[0], SENT[i][1], r.back[0]]);
    if (z.rounds !== 2 || z.flags.length || !near(z.value, c[3]) || z.text !== c[1] + "\nANSWER: " + c[2]) copied.push([c[0], SENT[i][1], z.rounds, z.value]);
  }
  ok("A1 " + SENT.length + " wrong replies go back first in the ruling's words, the two lines last and no NEED", !wrong.length, wrong.slice(0, 2));
  ok("A2 and the two lines copied end it: two rounds, nothing questioned, the right number", !copied.length, copied.slice(0, 2));

  // --- B. right replies: word for word what Lantern does with the module cut out
  var RIGHT = [[WATER, "= 10"], [WATER, "=10\nANSWER: 10 days"], [WATER, "=5*40\n=2000/ANS\nANSWER: {result} days"], [WATER, "=2000/5/40\nANSWER: {result} days"], [WATER, "=2000/5\n=ANS/40\nANSWER: {result} days"], [WATER, "=2000/(5*40)\n=ANS*24\nANSWER: {result} hours"],
    [WATER, "=5*40\n=2000/200\n=10*200\nANSWER: 10 days"], [WATER, "=5*40\nANSWER: They use 200 litres a day, so it lasts 10 days."], [STORE, "=FLOOR(90/12)\nANSWER: {result} full days"], [STORE, "=CEIL(90/12)\nANSWER: {result} days"], [STORE, "=ROUND(90/12)\nANSWER: {result}"], [STORE, "=90/12/7\nANSWER: {result} weeks"],
    [STORE, "=90/12*24\nANSWER: {result} hours"], [EGGS, "= 432"], [EGGS, "=3*12\n=ANS*12\nANSWER: {result} shillings"], [EGGS, "=12*36\nANSWER: {result} shillings"], [EGGS, "=12*12\n=ANS*3\nANSWER: {result}"], [PENS, "=125*48\nANSWER: {result} cents"], [PENS, "=1.25*48\nANSWER: ${result}"],
    [BUS, "= 3"], [BUS, "=180/60*60\nANSWER: {result} minutes"], [BUS, "=180*1000/(60*1000\x2F3600)\nANSWER: {result} seconds"], [TRIP, "=9/15\nANSWER: {result} hours, 36 minutes"], [TRIP, "=9/15\nANSWER: {result} hours"], [TRIP, "=9*60/15\nANSWER: {result} minutes"],
    [MILES, '=CONVERT(26,"mile","km")\n=ANS/40\nANSWER: {result} hours'], [MILES, "=26*1.609344/40\nANSWER: {result} hours"], [MILES, "=26*1.6/40\nANSWER: about {result} hours"], [MILES, "=1.0\nANSWER: 1 hour"], [MILES, "=1.05\nANSWER: 1.05 hours"], [MILES, "=1.1\nANSWER: 1.1 hours"], [MILES, '=CONVERT(26,"mile","km")/40*60\nANSWER: {result} minutes'],
    [BILL, "=60*5/1000\n=100*5/1000\n=ANS1+ANS2\n=ANS3*30\n=ANS4*0.15\nANSWER: {result} dollars"], [BILL, "=(60+100)*5*30/1000*0.15\nANSWER: {result} dollars"], [BILL, "=160*150/1000*15\nANSWER: {result} cents"], [BILL, "=(60*5+100*5)*30/1000\nANSWER: 24 kWh, which costs 3.60 dollars"],
    [FAN, "=45*120/1000*0.35\nANSWER: {result} dollars"], [FAN, "=1.9\nANSWER: 1.90 dollars"], [FAN, "=5.4*0.35\n=ANS*100\nANSWER: {result} cents"]];
  for (i = 0; i < RIGHT.length; i++) {
    r = await solve(L, RIGHT[i][0][0], RIGHT[i][1]); z = await solve(L0, RIGHT[i][0][0], RIGHT[i][1]);
    if (JSON.stringify(r) !== JSON.stringify(z)) bad.push([RIGHT[i][0][0], RIGHT[i][1], r.back[0]]);
  }
  ok("B1 hold: " + RIGHT.length + " right replies are taken, or questioned, exactly as without the module", !bad.length, [bad.length, bad.slice(0, 3)]);
  // the replies of the two reviews of 1.24.66 to questions a grammar reads: the right line, and a right number under it
  var rows = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1266_card_line", "inputs.json"), "utf8")), n = 0;
  bad = [];
  for (i = 0; i < rows.length; i++) {
    if (!/^(?:travel|supply|dozens|energy) plain$/.test(rows[i][0]) || !/^right/.test(rows[i][6])) continue;
    var typed = rows[i][5] === "@" ? String(+L.assist.run(rows[i][4]).value.toPrecision(5)) : rows[i][5];
    n++;
    for (j = 0; j < 2; j++) {
      var rep = (j ? "" : rows[i][4] + "\n") + "=" + typed + "\nANSWER: The answer is " + typed + ".";
      r = await solve(L, rows[i][1], rep);
      if (r.back.some(function (t) { return t.indexOf("Lantern has a recipe for this question and has put") === 0; })) bad.push([rows[i][1], rep]);
    }
  }
  ok("B2 hold: " + n + " right numbers of the review of 1.24.66, rounded six ways, under the line and alone: never handed the lines", n > 900 && !bad.length, [n, bad.length, bad.slice(0, 3)]);

  // --- C
  var kept = {}, seen = 0;
  (function walk(o) {
    if (!o || typeof o !== "object") return;
    if (Q[o.id] && typeof o.reply === "string" && /^(?:tool|multi|need|unknown)$/.test(Q[o.id].cat) && (!o.q || o.q === Q[o.id].q)) kept[o.id + "\n" + o.reply] = [Q[o.id], o.reply];
    Object.keys(o).forEach(function (k) { walk(o[k]); });
  })(fs.readdirSync(path.join(__dirname, "fixtures")).filter(function (f) { return /^bench_run_.*\.json$/.test(f); }).map(function (f) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", f), "utf8")); }));
  var ks = Object.keys(kept), handed = 0, notRight = [];
  bad = [];
  for (i = 0; i < ks.length; i++) {
    var it = kept[ks[i]][0], rd = L.aiCardRead ? L.aiCardRead.read(it.q) : null;
    r = await solve(L, it.q, kept[ks[i]][1]);
    if (!rd) { z = await solve(L0, it.q, kept[ks[i]][1]); seen++; if (JSON.stringify(r) !== JSON.stringify(z)) bad.push([it.id, kept[ks[i]][1].slice(0, 80)]); continue; }
    if ((r.back[0] || "").indexOf("Lantern has a recipe for this question and has put") !== 0) continue;
    handed++;
    r = await solve(L, it.q, kept[ks[i]][1], true);
    if (r.rounds !== 2 || !L.aiBench.grade(it, r.text, { run: L.assist.run(r.text), parsed: L.assist.parseReply(r.text), text: r.text }).pass) notRight.push([it.id, r.text]);
  }
  ok("C1 hold: " + seen + " kept replies to the bench's other sums: exactly as without the module", seen > 250 && !bad.length, [seen, bad.slice(0, 4)]);
  ok("C2 of the kept replies to questions a grammar reads, " + handed + " are handed the lines, and copied they pass the bench's grader", handed >= 15 && !notRight.length, [handed, notRight.slice(0, 3)]);
  var chk = (L.assistChecks || []).filter(function (x) { return x.id === "card-differs"; }), A = L.assist, e = "=2000/40*5", run = A.run(e), ctx = { text: e, parsed: { answer: "{result} days" }, sources: null };
  ok("C3 one check, card-differs; with passages in front of the model, no run or no question it says nothing", chk.length === 1 && !!chk[0](WATER[0], e, run, ctx) && chk[0](WATER[0], e, run, { text: e, parsed: {}, sources: [{}] }) === null && chk[0](WATER[0], "", { steps: [], value: null }, ctx) === null && chk[0]("", e, run, ctx) === null && chk[0](null, e, run) === null, chk.length);
  r = await solve(L, WATER[0], "NEED: total daily water consumption in litres"); z = await solve(L0, WATER[0], "NEED: total daily water consumption in litres");
  ok("C4 hold: a NEED is answered as before", JSON.stringify(r) === JSON.stringify(z), r.back);

  // --- D
  var d = chk[0] ? chk[0](WATER[0], e, run, ctx) : "";
  ok("D1 what a person reads names both numbers and the line", d === "Lantern\u2019s recipe for this question gives 10 (the days it lasts), and this sum gives 250; the recipe\u2019s line is =2000/(5*40)", d);
  var S = L.aiQuestionSay, other = ["the formula uses 9, which is not in the question; if the person did not give it, ask with NEED"];
  ok("D2 the words hook: ours for our doubt, with others beside it too; not with passages, nor for another's doubt, which is said as before",
    !!d && S([d], {}) === words(WATER[1], WATER[2]) && S([other[0], d]) === words(WATER[1], WATER[2]) && S([d], { sources: true }) === null && S(other, {}) === L0.aiQuestionSay(other, {}) && S(["x"], {}) === null && S(null) === null, [S([d], {})]);

  // --- M
  var code = MOD.replace(/\/\/[^\n]*/g, "");
  bad = L.aiBenchQuestions.filter(function (x) { return MOD.indexOf(x.q) >= 0 || (/-/.test(x.id) && MOD.indexOf(x.id) >= 0); }).map(function (x) { return x.id; });
  ok("M1 the module: there, after AI_CARD_FILLED, under 10,000 characters, ASCII, ES5, no bench question named", !!MOD && cand.indexOf("// MODULE: AI_CARD_FILLED - END") > 0 && cand.indexOf("// MODULE: AI_CARD_FILLED - END") < cand.indexOf("// MODULE: AI_CARD_BACK - START") &&
    MOD.length < 10000 && !/[^\x00-\x7f]/.test(MOD) && !/=>|\blet\s|\bconst\s|`/.test(code) && !bad.length, [MOD.length, bad]);
  var keep = L.aiCardRead; L.aiCardRead = undefined;
  r = await solve(L, WATER[0], "=2000/40*5\nANSWER: {result} days"); L.aiCardRead = keep;
  ok("M2 without AI_CARD_READ it says nothing, and nothing breaks", !!MOD && r.rounds === 1, r.back);
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(passes + " passed, " + fails + " failed");
  if (!fails) console.log("ALL CARD BACK CHECKS PASS");
  process.exit(fails ? 1 : 0);
}, 300);
