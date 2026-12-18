// times_one_given.js -- order t1 (2026-12-17), written by the sub-lead before any module code: AI_CHECKS's check
// "times-one" questions any line that multiplies by 1, even a 1 the question gives ("1 hour a day"). Found by last
// night's check-writer (tests/energy_cost_card.js printed those cases as "open"); owned by no order until now.
// The mend is a new module, AI_TIMES_ONE_GIVEN, that wraps the check in place through Lantern.assistChecks (AI_CHECKS
// itself, 12,160 tokens, is not edited): the check keeps its id, its place in the list and its reason word for word,
// and stays quiet only where every 1 a line multiplies by is a 1 the question gives as a quantity:
//   - a "given 1" is the digit 1 standing alone (not part of 10, 1.5, 1,500, 1/2, 1:30, 1-2, 1st, a name like A1 or
//     x-1), followed by a space and a unit word from the closed list below (or "A" in capitals), or straight after a
//     currency sign ($, \u00a3, \u20ac). "door 1", "step 1:", "1 and 2", "1 milk", the word "one": not given 1s;
//   - a line that divides by 1 is questioned as before, always;
//   - a line with more 1s beside a * than the question gives 1s is questioned as before.
// Usage: node tests/times_one_given.js [inner html]   (default src/lantern.inner.html)
// Ends "ALL TIMES ONE GIVEN CHECKS PASS" (exit 0), else "<n> TIMES ONE GIVEN FAILURES" (exit 1).
"use strict";
var T = require("./cards_boot.js"), fs = require("fs"), path = require("path"), os = require("os");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var BASE = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "given_numbers_baseline.json"), "utf8")).guard;
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
var REASON = "the formula multiplies or divides by 1, which changes nothing; it usually stands in for a number the question does not give (ask with NEED)";
// the page with the module's markers and all between them cut out: what dropping the module gives
var src = fs.readFileSync(SRC, "utf8"), cut = src.replace(/\n\/\/ MODULE: AI_TIMES_ONE_GIVEN - START[\s\S]*?\/\/ MODULE: AI_TIMES_ONE_GIVEN - END\n/, "\n");
var dropped = path.join(os.tmpdir(), "times_one_given_dropped_" + process.pid + ".html");
fs.writeFileSync(dropped, cut);
var w = T.boot(SRC), wd = T.boot(dropped);
setTimeout(async function () {
  try { fs.unlinkSync(dropped); } catch (e) { }
  var L = w.Lantern, A = L.assist, LD = wd.Lantern;
  function check(Lx) { return (Lx.assistChecks || []).filter(function (c) { return c.id === "times-one"; })[0]; }
  function said(Lx, q, expr) { var c = check(Lx); if (!c) return "NO CHECK"; try { return c(q, expr, Lx.assist.run(expr), {}); } catch (e) { return "THROW " + e.message; } }

  // ---- 0. the contract: the hook, the check still there once, in its place, with its id; AI_CHECKS's timesOne as it was
  var T1 = L.aiTimesOne;
  ok("Lantern.aiTimesOne has givenOnes(question) and keeps(question, exprText)", !!T1 && typeof T1.givenOnes === "function" && typeof T1.keeps === "function");
  var ids = (L.assistChecks || []).map(function (c) { return c.id; }), idsD = (LD.assistChecks || []).map(function (c) { return c.id; });
  ok("Lantern.assistChecks: the same ids in the same order as with the module dropped (times-one once, in its place)", JSON.stringify(ids) === JSON.stringify(idsD) && ids.filter(function (x) { return x === "times-one"; }).length === 1, [ids.length, idsD.length]);
  var CK = L.aiChecks || {};
  ok("Lantern.aiChecks.timesOne reads as before (tests/ai_layer.js's cases)", typeof CK.timesOne === "function" && CK.timesOne("=60*1/1000") && CK.timesOne("=1*60") && CK.timesOne("=60/1") && CK.timesOne("=ANS/1") &&
    !CK.timesOne("=(1-VELDIL(3e7))*86400") && !CK.timesOne("=12*15") && !CK.timesOne("=60*1.5") && !CK.timesOne("=60/10") && !CK.timesOne("=60/1000") && !CK.timesOne("=60/1.5"));

  // ---- 1. givenOnes: the question's own 1s, as quantities
  var GIVEN = [
    ["A 300 W blender runs 1 hour a day.", 1], ["It runs 1 hour a day and 1 hour a night.", 2], ["A 1 kW heater", 1], ["a 1 W lamp", 1],
    ["1 litre of water", 1], ["1 kg of rice", 1], ["Pencils cost $1 each.", 1], ["It costs \u00a31 a day.", 1], ["\u20ac 1 per kWh", 1],
    ["1 A for 3 hours", 1], ["1 km to the well", 1], ["over 1 day", 1], ["1 cup of flour", 1], ["1 mAh", 1],
    ["I pick door 1.", 0], ["Step 1: mix.", 0], ["pages 1 and 2", 0], ["1 milk at 0.99", 0], ["one hour a day", 0], ["a 10 W lamp", 0],
    ["1.5 hours a day", 0], ["1,500 W", 0], ["1/2 cup", 0], ["at 1:30", 0], ["1-2 hours", 0], ["the 1st day", 0], ["cell A1 holds 5", 0],
    ["x-1 metres", 0], ["1 in 3 people", 0], ["a 1x lens", 0], ["10 1 hour", 1], ["21 days", 0], ["it is 1 a day", 0]
  ];
  var gBad = GIVEN.filter(function (g) { var n = -1; try { n = T1.givenOnes(g[0]); } catch (e) { n = "THROW"; } return n !== g[1]; }).map(function (g) { return [g[0], g[1], T1 && T1.givenOnes ? T1.givenOnes(g[0]) : null]; });
  ok("givenOnes: " + GIVEN.length + " texts count the 1s given as quantities, and nothing else", !!T1 && !gBad.length, gBad);

  // ---- 2. quiet where every 1 a line multiplies by is the question's own
  var QUIET = [
    ["A 300 W blender runs 1 hour a day. Electricity costs 15 rupees per kWh. What does it cost over 30 days, in rupees?", "=300*1*30/1000*15"],
    ["A 2000 W kettle runs 1 hour a day. Electricity costs 0.16 pounds per kWh. What does it cost over 28 days?", "=2000*1*28/1000*0.16"],
    ["A 120 W computer runs 9 hours a day and a 30 W printer runs 1 hour a day. Electricity costs 0.22 dollars per kWh. What do they cost over 5 days, in dollars?", "=(120*9+30*1)*5/1000*0.22"],
    ["A 1 kW heater runs 3 hours a day. How many kWh does it use in a week?", "=1*3*7"],
    ["Pens cost $1 each. What do 12 pens cost?", "=12*1"],
    ["A lamp runs 1 hour a day and a fan runs 1 hour a day. What is that in hours a week?", "=1*7+1*7"],
    ["A 60 W bulb runs 1 hour a day for 1 day. How many Wh?", "=60*1*1"]
  ];
  QUIET.forEach(function (c) {
    var was = said(LD, c[0], c[1]), is = said(L, c[0], c[1]);
    ok("quiet: " + c[1] + " for \u201c" + c[0].slice(0, 70) + "\u201d (questioned with the module dropped)", was === REASON && is === null, [was, is]);
  });

  // ---- 3. questioned as before, word for word: a made-up 1 stays a made-up 1
  var STILL = [
    ["How many hours will my battery run a 60 W light?", "=60*1/1000", "no 1 in the question"],
    ["How many hours will my battery run a 60 W light?", "=60/1", "no 1 in the question, a division"],
    ["A pump moves 60 litres in 1 hour. How many litres an hour?", "=60/1", "a division by 1 is questioned always"],
    ["A game show has three doors, one with a car. I pick door 1. The host opens door 3. Should I switch?", "=1/3*2*1", "door 1 is a name, not a quantity"],
    ["A game show has three doors, one with a car. I pick door 1. The host opens door 3. Should I switch?", "=1/3*2/1", "a division by 1"],
    ["A 300 W blender runs 1 hour a day. What does it use over 30 days?", "=300*1*1*30", "two 1s beside a * in one line, one given"],
    ["A 60 W bulb runs 1.5 hours a day. How many Wh a day?", "=60*1*1.5", "1.5 is not a 1"],
    ["A 60 W bulb runs 10 hours a day. How many Wh a day?", "=60*1*10", "10 is not a 1"],
    ["A 60 W bulb runs one hour a day. How many Wh a day?", "=60*1", "the word one is not read (left as before)"],
    ["Make a table of my shopping: 2 loaves of bread at 1.50 each, 1 milk at 0.99, and 12 eggs at 0.25 each.", "=ROUND(1*0.99,2)", "1 milk: not a unit word"],
    ["Step 1: a lamp of 60 W runs 4 hours a day. How many Wh?", "=60*4*1", "Step 1: is a name"],
    ["Cut 1/2 cup of sugar for 6 people. How much for 12?", "=1*12/6", "1/2 is a fraction"],
    ["A 1,500 W heater runs 2 hours a day. How many Wh?", "=1500*2*1", "1,500 is not a 1"],
    ["The robot is at (1, -2). How far is it from (0, 0)?", "=SQRT(1*1+2*2)", "(1, -2) is a point, not a quantity"],
    ["The tank holds 800 litres. I keep 2 goats for 30 days. How much feed?", "=800*1", "no 1 in the question"]
  ];
  STILL.forEach(function (c) {
    var was = said(LD, c[0], c[1]), is = said(L, c[0], c[1]);
    ok("questioned as before (" + c[2] + "): " + c[1], was === REASON && is === REASON, [was, is]);
  });

  // ---- 4. the guard: the kept replies of tests/fixtures/given_numbers_baseline.json (388, made on 1.24.54): every check
  // but times-one says the same thing with the module and without it; times-one is newly said of none, and each reply
  // it no longer questions has a 1 given in its question
  function flags(Lx, q, text) {
    var p = Lx.assist.parseReply(text), run = Lx.assist.run(p.exprText), out = [];
    if (!(run.value != null && p.exprText)) return null;
    (Lx.assistChecks || []).forEach(function (c) { var r = null; try { r = c(q, p.exprText, run, { text: text, parsed: p, sources: null }); } catch (e) { r = "THROW " + e.message; } if (r) out.push([c.id, String(r)]); });
    return out;
  }
  var other = [], newly = [], dropped1 = [], unjust = [];
  BASE.forEach(function (g) {
    var a = flags(LD, g.q, g.text) || [], b = flags(L, g.q, g.text) || [];
    var ao = a.filter(function (x) { return x[0] !== "times-one"; }), bo = b.filter(function (x) { return x[0] !== "times-one"; });
    if (JSON.stringify(ao) !== JSON.stringify(bo)) other.push([g.id, ao, bo]);
    var at = a.some(function (x) { return x[0] === "times-one"; }), bt = b.some(function (x) { return x[0] === "times-one"; });
    if (bt && !at) newly.push(g.id);
    if (at && !bt) { dropped1.push(g.id); if (!(T1 && T1.givenOnes(g.q) >= 1)) unjust.push([g.id, g.q.slice(0, 80)]); }
  });
  ok("guard: of " + BASE.length + " kept replies, every check but times-one says the same with the module and without it", BASE.length >= 380 && !other.length, other.slice(0, 3));
  ok("guard: times-one newly questions none of them", !newly.length, newly);
  ok("guard: the " + dropped1.length + " it no longer questions each have a 1 given in the question", !unjust.length, unjust);

  // ---- 5. what a model sees: the line with the question's own 1 is taken in one round; a made-up 1 is sent back with the reason
  async function solve(Lx, q, replies) {
    var asked = [], i = 0, res = null;
    try { res = await Lx.assist.solve(q, { call: function (msgs) { asked.push(msgs[msgs.length - 1].content); return Promise.resolve(replies[Math.min(i++, replies.length - 1)]); } }); } catch (e) { res = { err: e.message }; }
    return { res: res, asked: asked };
  }
  var q1 = "A 300 W blender runs 1 hour a day. Electricity costs 15 rupees per kWh. What does it cost over 30 days, in rupees?";
  var s1 = await solve(L, q1, ["=300*1*30/1000*15\nANSWER: It costs {result} rupees."]);
  var s1d = await solve(LD, q1, ["=300*1*30/1000*15\nANSWER: It costs {result} rupees.", "=300*1*30/1000*15\nANSWER: It costs {result} rupees."]);
  ok("solve: =300*1*30/1000*15 for \u201c1 hour a day\u201d is taken in one round, 135 (two rounds with the module dropped)", s1.asked.length === 1 && s1.res && s1.res.run && Math.abs(s1.res.run.value - 135) < 1e-9 && s1d.asked.length === 2,
    [s1.asked.length, s1.res && s1.res.run && s1.res.run.value, s1d.asked.length]);
  var s2 = await solve(L, "How many hours will my battery run a 60 W light?", ["=60*1/1000\nANSWER: {result} hours", "NEED: What is the battery's capacity in watt-hours?"]);
  ok("solve: =60*1/1000 for a question with no 1 is still sent back, the reason in the message", s2.asked.length === 2 && String(s2.asked[1]).indexOf("multiplies or divides by 1") >= 0, [s2.asked.length, String(s2.asked[1] || "").slice(0, 300)]);

  // ---- 6. droppable: with the module cut out the page is 1.24.60's: the check questions "1 hour a day" again
  ok("droppable: with the module cut out, times-one questions =300*1*30/1000*15 as on 1.24.60", said(LD, q1, "=300*1*30/1000*15") === REASON && !LD.aiTimesOne);

  console.log(fails ? fails + " TIMES ONE GIVEN FAILURES (" + passes + " passed)" : "ALL TIMES ONE GIVEN CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 400);
