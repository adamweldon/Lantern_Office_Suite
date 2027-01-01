// given_numbers.js -- acceptance tests for LAB.md's L6 (a) to (c): where a number came from, before Lantern asks
// for it with NEED. The orders: agent/orders/2026-12-11-cache-edit-rows/s3-given-numbers.md (n1 AI_SCI_NUMBERS and
// AI_NEED_GIVEN, n2 AI_NUMBER_FROM, n3 AI_CHECKS). Written by the sub-lead from the specification, before any module
// code; it fails on the untouched 1.24.54 source.
//   (i)   L6's cases as LAB.md writes them (the six forms, 86164, 9.80665, 6371000, 3.6, the three made-up
//         numbers, the slip); round 2 (agent/orders/2026-12-11-cache-edit-rows/given_numbers_rows_m1.md and _m2.md):
//         1.625, 42157000, ATOMICMASS's 16 and the Sun's GM for Mercury go back as on 1.24.54;
//   (ii)  a table of texts -> the numbers read, with the forms that must NOT be read as scientific notation;
//   (iii) replies that must still be sent back, with the same message (or the one named);
//   (iv)  the guard over the kept runs (tests/fixtures/given_numbers_baseline.json, made from the untouched
//         source by tests/given_numbers_make_baseline.js): nothing newly sent back; every reply questioned
//         today by the two checks still questioned word for word, but for the one named (round 2: two of the three
//         the specification named go back to 1.24.54's message).
// Round 3 (agent/orders/2026-12-11-cache-edit-rows/round3-taken-out.md, t1): no bare power of ten, the times-ten form
// on one line and not before a ^, a value of 0 dropped, no decimal e-form after a name word, no e-form after a dash
// that follows a letter or digit; where a number came from has one look left, a card's fact typed alone in that
// card's own function: the default, line and planet looks are out, and their rows are questioned as on 1.24.54.
// Round 4 (agent/orders/2026-12-11-cache-edit-rows/round4-third-review.md, u1): Lantern.aiNumberFrom answers null,
// always (a third review let 58 made-up numbers through the card look); every row that expected a card's fact to
// be explained is questioned as on 1.24.54, word for word; a fraction before a times sign is not a mantissa.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var BASE = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "given_numbers_baseline.json"), "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
var vc = new VirtualConsole();
vc.on("jsdomError", function () {});
var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window; w.HTMLCanvasElement.prototype.getContext = function () { return null; }; w.fetch = function () { return Promise.reject(new Error("no network")); };
w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
w.eval(js);
setTimeout(async function () {
  var L = w.Lantern, A = L.assist;
  // (1.24.72) the numbers line is not in a prompt that ends with the sum written out (AI_CARD_FILLED): read the prompt under it
  if (L.aiCardFilled) L.aiPrompt.assist = L.aiCardFilled.plain;
  var TWO = { "invented-input": 1, "number-not-in-question": 1 };
  // every check, as Lantern.assist.solve calls them (ctx without passages)
  function flags(q, text) {
    var p = A.parseReply(text), run = A.run(p.exprText), out = [];
    if (!(run.value != null && p.exprText)) return null;
    (L.assistChecks || []).forEach(function (c) { var r = null; try { r = c(q, p.exprText, run, { text: text, parsed: p, sources: null }); } catch (e) { r = "THROW " + e.message; } if (r) out.push([c.id, String(r)]); });
    return out;
  }
  // the two checks that end "ask with NEED": {id: reason}
  function two(q, text) { var f = flags(q, text) || [], o = {}; f.forEach(function (x) { if (TWO[x[0]]) o[x[0]] = x[1]; }); return o; }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function from(x, q, expr) { if (!L.aiNumberFrom) return "NO Lantern.aiNumberFrom"; var p = A.parseReply(expr); try { return L.aiNumberFrom(x, q, p.exprText, A.run(p.exprText)); } catch (e) { return "THROW " + e.message; } }

  // ---- 0. the two hooks
  ok("Lantern.aiSciNumbers is a function (AI_SCI_NUMBERS)", typeof L.aiSciNumbers === "function");
  ok("Lantern.aiNumberFrom is a function (AI_NUMBER_FROM)", typeof L.aiNumberFrom === "function");

  // ---- (ii) the reader: spans [at, len, text, value]
  var SPANS = [
    ["A body of 2e30 kg is 10000 m across.", [[10, 4, "2e30", 2e30]]],
    ["a mass of 6e24 kg", [[10, 4, "6e24", 6e24]]],
    ["Mercury is 5.79e10 m from the Sun", [[11, 7, "5.79e10", 5.79e10]]],
    ["a planet of 6.0E24 kg", [[12, 6, "6.0e24", 6e24]]],
    ["a wire 1.5e-3 m thick", [[7, 6, "1.5e-3", 0.0015]]],
    ["a mass of 6 x 10^24 kg", [[10, 10, "6e24", 6e24]]],
    ["a mass of 6\u00d710^24 kg", [[10, 8, "6e24", 6e24]]],
    ["a mass of 6 * 10^24 kg", [[10, 10, "6e24", 6e24]]],
    ["a mass of 6 \u00d7 10\u00b2\u2074 kg", [[10, 8, "6e24", 6e24]]],
    ["a charge of 1.6 x 10^-19 C", [[12, 13, "1.6e-19", 1.6e-19]]],
    ["a mass of 2E+30 kg", [[10, 5, "2e30", 2e30]]],
    ["a temperature of -1.5e-3 K", [[17, 7, "-1.5e-3", -0.0015]]],
    ["Avogadro's 6.022 x 10^23 per mole", [[11, 14, "6.022e23", 6.022e23]]],
    // round 3: a bare power of ten is not read (t1 rule 1)
    ["10^6 cells in a sample", []],
    ["size 10^2", []],
    // NOT scientific notation: what else each can be
    ["a 2 x 4 board 3 m long", []], ["cut 3 x 10 m lengths", []], ["a 2 x 3 m rug", []], ["colour #2e30ff", []], ["address 0x1e10", []],
    ["1,5e3 people", []], ["a 2e30kg body", []], ["part 4e30x", []], ["the 3e floor", []], ["Model B12e5 router", []], ["H2O and CO2", []],
    ["it is 2^10 bytes", []], ["2 e 30", []], ["5 A for 3 hours", []], ["10,000 litres", []],
    // round 2: ** is Markdown bold, never a power (m1 rule 1)
    ["a mass of 6 x 10**24 kg", []],
    // round 2: rows added (m1): not read
    ["Buy **10** 25 kg bags", []], ["**10**2 apples", []],
    ["Room 4E12, 2nd floor", []], ["Seat 12E4 on row 3", []], ["Apt 12E-3.", []], ["Bus route 2E30 runs at 9.", []],
    ["Fuse 2E10 slow-blow", []], ["The answer is in section 2e3.", []],
    ["Earth is 6 times 10^24 kg.", []], ["The mass is 2,5 x 10^3 kg.", []], ["6 x (10^24) kg", []],
    ["Mass 6 x 1e24 kg.", []], ["Mass 6.0 x 10E24 kg.", []],
    ["About 1 000 x 10^3 kg.", []], ["Avogadro is 6.022 140 76 x 10^23.", []],
    // round 2: rows added (m1): read (whole mantissa with a unit after one space)
    ["a speed of 3e8 m/s", [[11, 3, "3e8", 3e8]]], ["a span of 5e3 light-years", [[10, 3, "5e3", 5e3]]],
    // round 3: rows added (t1 rules 1 to 4): not read
    ["see Table 10\u00b2 for details", []], ["page 10^3", []], ["10^10^10", []], ["10^2^3", []], ["6 x\n10^24 kg", []], ["6 x 10^2^3 m", []],
    ["1e-400 m", []], ["5 x 10^-999 m", []], ["release 2.5e1 beta", []], ["Section 2.3e1 of the code", []], ["firmware 3.1e2 update", []], ["A-2e3 kg", []],
    // round 3: still read (a name word before a whole-number e-form is rule 5's known limit; a dash after a space is a sign)
    ["a mass of 6 x 10^24 kg^2", [[10, 10, "6e24", 6e24]]], ["Seat 4E12 m row", [[5, 4, "4e12", 4e12]]], ["a mass of 5.97e24 kg", [[10, 7, "5.97e24", 5.97e24]]],
    ["it falls by -2e3 m", [[12, 4, "-2e3", -2000]]],
    // round 4: a fraction before the times sign is not a mantissa (the third reviewer's two wrong values)
    ["Half of it: 1/2 x 10^3 kg", []], ["Mix 3/4 x 10^2 litres", []]
  ];
  SPANS.forEach(function (c) {
    var got = null; try { got = L.aiSciNumbers ? L.aiSciNumbers(c[0]).map(function (s) { return [s.at, s.len, s.text, s.value]; }) : "NO HOOK"; } catch (e) { got = "THROW " + e.message; }
    ok("aiSciNumbers(" + JSON.stringify(c[0]) + ") -> " + JSON.stringify(c[1]), same(got, c[1]), got);
  });
  // ... and what Lantern.aiQuestionNumbers shows (the prompt's line, the answer to a NEED)
  var QN = [
    ["A body of 2e30 kg is 10000 m across.", ["2e30 kg", "10000 m"]], ["a mass of 6e24 kg", ["6e24 kg"]], ["Mercury is 5.79e10 m from the Sun", ["5.79e10 m"]],
    ["a planet of 6.0E24 kg", ["6.0e24 kg"]], ["a wire 1.5e-3 m thick", ["1.5e-3 m"]], ["a mass of 6 x 10^24 kg", ["6e24 kg"]], ["a mass of 6\u00d710^24 kg", ["6e24 kg"]],
    ["a mass of 6 * 10^24 kg", ["6e24 kg"]],
    // round 2: ** is Markdown bold, never a power (m1 rule 1): read as 1.24.54 read it
    ["a mass of 6 x 10**24 kg", ["6 x", "10", "24 kg"]],
    ["a mass of 6 \u00d7 10\u00b2\u2074 kg", ["6e24 kg"]], ["a charge of 1.6 x 10^-19 C", ["1.6e-19 C"]],
    ["a mass of 2E+30 kg", ["2e30 kg"]], ["a temperature of -1.5e-3 K", ["-1.5e-3 K"]], ["Avogadro's 6.022 x 10^23 per mole", ["6.022e23"]],
    // round 3: a bare power of ten reads as 1.24.54 read it (t1 rule 1)
    ["10^6 cells in a sample", ["10", "6 cells"]], ["size 10^2", ["10", "2"]],
    // unchanged from 1.24.54, word for word
    ["a 2 x 4 board 3 m long", ["2 x", "4 board", "3 m"]], ["cut 3 x 10 m lengths", ["3 x", "10 m"]], ["a 2 x 3 m rug", ["2 x", "3 m"]], ["colour #2e30ff", ["2 e"]],
    ["address 0x1e10", ["0 x"]], ["1,5e3 people", ["1,5 e"]], ["a 2e30kg body", ["2 e"]], ["part 4e30x", ["4 e"]], ["the 3e floor", ["3 e"]], ["Model B12e5 router", []],
    ["H2O and CO2", []], ["a 470 ohm resistor carrying 0.02 amps", ["470 ohm", "0.02 amps"]], ["5 A for 3 hours", ["5 A", "3 hours"]], ["-40 degrees", ["-40 degrees"]],
    ["10,000 litres", ["10000 litres"]], ["the 1st of 10", ["1 st", "10"]], ["it is 2^10 bytes", ["2", "10 bytes"]], ["2 e 30", ["2 e", "30"]],
    // round 2: rows added (m1), as 1.24.54 read them
    ["Buy **10** 25 kg bags", ["10", "25 kg"]], ["**10**2 apples", ["10", "2 apples"]],
    ["Room 4E12, 2nd floor", ["4 E", "2 nd"]], ["Seat 12E4 on row 3", ["12 E", "3"]], ["Apt 12E-3.", ["12 E-", "3"]],
    ["Bus route 2E30 runs at 9.", ["2 E", "9"]], ["Fuse 2E10 slow-blow", ["2 E"]], ["The answer is in section 2e3.", ["2 e"]],
    ["Earth is 6 times 10^24 kg.", ["6", "10", "24 kg"]], ["The mass is 2,5 x 10^3 kg.", ["2,5 x", "10", "3 kg"]],
    ["6 x (10^24) kg", ["6 x", "10", "24"]], ["Mass 6 x 1e24 kg.", ["6 x", "1 e"]], ["Mass 6.0 x 10E24 kg.", ["6.0 x", "10 E"]],
    ["About 1 000 x 10^3 kg.", ["1", "000 x", "10", "3 kg"]], ["Avogadro is 6.022 140 76 x 10^23.", ["6.022", "140", "76 x", "10", "23"]],
    ["a speed of 3e8 m/s", ["3e8 m/s"]],
    // round 3: rows added (t1 rules 1 to 4), as 1.24.54 read them
    ["see Table 10\u00b2 for details", ["10"]], ["page 10^3", ["10", "3"]], ["10^2^3", ["10", "2", "3"]], ["6 x\n10^24 kg", ["6 x", "10", "24 kg"]],
    ["6 x 10^2^3 m", ["6 x", "10", "2", "3 m"]], ["1e-400 m", ["1 e-", "400 m"]], ["release 2.5e1 beta", ["2.5 e"]], ["A-2e3 kg", ["2 e"]],
    // round 3: the known limit (t1 rule 5): a label before a unit reads as a number
    ["Seat 4E12 m row", ["4e12 m"]],
    // round 4: a fraction before the times sign reads as 1.24.54 read it (a run of lantern-1.24.54's source)
    ["Half of it: 1/2 x 10^3 kg", ["1", "2 x", "10", "3 kg"]], ["Mix 3/4 x 10^2 litres", ["3", "4 x", "10", "2 litres"]]
  ];
  QN.forEach(function (c) { var got = L.aiQuestionNumbers(c[0]); ok("aiQuestionNumbers(" + JSON.stringify(c[0]) + ") -> " + JSON.stringify(c[1]), same(got, c[1]), got); });
  // every question of sets a and b reads as it did (none writes a number so)
  var qd = Object.keys(BASE.qnums).filter(function (q) { return !same(L.aiQuestionNumbers(q), BASE.qnums[q]); });
  ok("aiQuestionNumbers of all " + Object.keys(BASE.qnums).length + " questions of sets a and b is as on 1.24.54", Object.keys(BASE.qnums).length > 300 && !qd.length, qd.slice(0, 5));
  // the prompt's line, full and short, for every formula question of sets a and b, and the NEED example where it was
  function line(p) { var m = /^The question gives these numbers: .*$/m.exec(String(p || "")); return m ? m[0] : ""; }
  var ld = [];
  Object.keys(BASE.lines).forEach(function (q) {
    var cards = A.match(q), full = A.buildPrompt(q, cards), short = L.aiPrompt && L.aiPrompt.assist ? L.aiPrompt.assist(q, cards) : "";
    var b = BASE.lines[q], g = { full: line(full), short: line(short), needExample: /NEED: How many litres does the tank hold/.test(full) };
    if (!same(g, b)) ld.push([q, g, b]);
  });
  ok("the prompt's numbers line and NEED example for all " + Object.keys(BASE.lines).length + " formula questions of sets a and b are as on 1.24.54", Object.keys(BASE.lines).length > 80 && !ld.length, ld.slice(0, 3));
  // the line for a question with such a number, in both prompts
  var SQ = "A body of 2e30 kg is 10000 m across. What is the escape velocity at its surface, in m/s?", WANT = "The question gives these numbers: 2e30 kg; 10000 m.";
  var fp = A.buildPrompt(SQ, A.match(SQ)), sp = L.aiPrompt.assist(SQ, A.match(SQ));
  ok("full prompt: " + WANT, line(fp) === WANT, line(fp));
  ok("short prompt: " + WANT, line(sp) === WANT, line(sp));
  var na = L.aiNeedGiven("What is 2e30 kg in grams?", SQ);
  ok("a NEED that quotes the mass is answered with 2e30 kg; 10000 m", typeof na === "string" && na.indexOf("the question gives these numbers: 2e30 kg; 10000 m.") >= 0, na);
  ok("a NEED that quotes 6 x 10^24 is answered with 6e24 kg", (L.aiNeedGiven("What is 6 x 10^24 kg in tonnes?", "A planet of 6 x 10^24 kg is 6400 km in radius. What is g at its surface?") || "").indexOf("6e24 kg; 6400 km.") >= 0,
    L.aiNeedGiven("What is 6 x 10^24 kg in tonnes?", "A planet of 6 x 10^24 kg is 6400 km in radius. What is g at its surface?"));

  // ---- (i) L6's cases: right replies no longer questioned by the two checks
  var RIGHT = [
    ["2e30 read as one number", SQ, "=ESCV(10000/2,6.674e-11*2e30)\nANSWER: {result} m/s"],
    ["2e30 kg (Schwarzschild)", "What is the Schwarzschild radius of a body of 2e30 kg, in metres?", "=SCHWARZ(2e30)\nANSWER: {result} m"],
    ["6 x 10^24 read as one number", "What is the escape velocity from a planet with a mass of 6 x 10^24 kg and a radius of 6400 km, in m/s?", "=ESCV(6400000,6.674e-11*6e24)\nANSWER: {result} m/s"],
    ["6 x 10^24 written back as 6*10^24", "What is the escape velocity from a planet with a mass of 6 x 10^24 kg and a radius of 6400 km, in m/s?", "=ESCV(6400000,6.674e-11*6*10^24)\nANSWER: {result} m/s"],
    ["6.0E24 read as one number", "What is the escape velocity from a planet with a mass of 6.0E24 kg and a radius of 6400 km, in m/s?", "=ESCV(6400000,6.674e-11*6.0E24)\nANSWER: {result} m/s"],
    ["5.79e10 read as one number", "Mercury's orbit has a semi-major axis of 5.79e10 m. How long is its year, in days?", "=ORBITT(5.79e10,PLANET(\"Sun\",\"gm\"))/86400\nANSWER: {result} days"],
    ["1.5e-3 read as one number", "What does a coin of 1.5e-3 kg weigh on Earth, in newtons?", "=WEIGHT(1.5e-3)\nANSWER: {result} N"],
    // round 4: the card look is out: the card's 86164 in SMAXIS is questioned as on 1.24.54 (moved to BACK)
    // round 4: 9.80665 for Earth was not questioned on 1.24.54 either (a run of its source): kept here
    ["the card's fact: on Earth g = 9.80665", "How much does a 70 kg person weigh on Earth, in newtons?", "=WEIGHT(70,9.80665)\nANSWER: {result} N"],
    // round 3: PLANET's 1.623 for the Moon, PLANET's 6371000 and the earlier line's 3.6 are questioned as on 1.24.54 (moved to BACK)
    // round 4: the card look is out: the card's hint for the Sun's mass is questioned as on 1.24.54 (moved to BACK)
  ];
  RIGHT.forEach(function (c) { var t = two(c[1], c[2]); ok("not questioned: " + c[0] + " (" + c[2].split("\n").slice(0, -1).join(" / ") + ")", same(t, {}), t); });

  // ---- where a number came from: Lantern.aiNumberFrom(x, question, expr, run) -> {kind, what} | null
  // round 4: Lantern.aiNumberFrom answers null, always: every row expects null (the five that expected a card are marked)
  var FROM = [
    // round 4: the card look is out (was { kind: "card", what: "geo-altitude" })
    [86164, "How high above the Earth's surface is a geostationary orbit, in km?", "=CONVERT(SMAXIS(86164),\"m\",\"km\")-6371", null],
    // round 2: PLANET's Moon is 1.623 to 4 figures, not 1.625 (m2 row 2)
    [1.625, "How much does a 70 kg person weigh on the Moon, in newtons?", "=WEIGHT(70,1.625)", null],
    // round 3: the planet look is out
    [6371000, "What is the escape velocity from the surface of the Earth, in m/s?", "=ESCV(6371000)", null],
    // round 3: the line look is out
    [3.6, "How many litres does a tank 2 m long, 1.5 m wide and 1.2 m deep hold?", "=2*1.5*1.2\n=CONVERT(3.6,\"m^3\",\"litre\")", null],
    // round 2: line 1 is made of 35786000 and 6371000, which the question does not give (m2 row 5)
    [42157000, "How long does one orbit take for a satellite 35786 km above the Earth, in hours?", "=35786000+6371000\n=ORBITT(42157000)/3600", null],
    // round 2: no element look (m2 row 9)
    [16, "What is the molar mass of water, H2O?", "=2*1.008+16", null],
    // round 4: the card look is out (was { kind: "card", what: "schwarzschild" })
    [1.989e30, "What is the Schwarzschild radius of the Sun, in metres?", "=SCHWARZ(1.989e30)", null],
    [800, "How much feed do my goats need for 30 days?", "=FEEDKG(2,30,800)", null],
    [2, "How much feed do my goats need for 30 days?", "=FEEDKG(2,30,800)", null],
    [10, "How many hours will my battery run a 60 W light?", "=RUNTIME(10,60)", null],
    [12, "How many bricks do I need for my wall at 60 bricks a square metre?", "=60*12", null],
    [11.2, "How many hours will a satellite battery run a 100 W heater?", "=RUNTIME(11.2,100)", null],
    [56, "How much does iron fencing cost for my field at 100 a metre?", "=56*100", null],
    [1.62, "How much does a 70 kg person weigh on Mars, in newtons?", "=WEIGHT(70,1.62)", null],
    [0.02, "What resistor drops 5 V at 30 mA, in ohms?", "=5/0.02", null],
    [800, "A family of 5 uses 40 litres of water per person per day. How many days does a 2000 litre tank last?", "=5*40\n=2000/800", null],
    [5.79e10, "How far does the perihelion of Venus advance per orbit, in arcseconds?", "=PERIPREC(5.79e10,0.2056,1.32712e20)*206265", null],
    [125, "A room is 4 m by 5 m and 2.5 m high. How many cubic metres of air does it hold?", "=4*5*2.5\n=50*2.5\n=125*2.5", null],
    [3.6, "I have 12 hens and each lays 5 eggs a week. How many eggs a week?", "=60*12\n=720*5\n=3600/1000\n=3.6*1000", null],
    // round 2: rows added (m2), from tests/fixtures/review_number_from_1255.json and round 2's text
    [16, "What is the molar mass of oxygen gas, O2, in g/mol?", "=2*16", null],
    [4, "How many moles of helium (He) are in 8 g?", "=8/4", null],
    // round 3: the planet look is out (this and the three rows of Moon and Mars after it)
    [1.623, "How much does a 70 kg person weigh on the Moon, in newtons?", "=WEIGHT(70,1.623)", null],
    [1737, "How much would 3 Moon rocks cost at the souvenir shop?", "=3*1737", null],
    [1737400, "How fast must something go to escape the Moon's surface?", "=ESCV(1737400, 4.9028e12)", null],
    [3389000, "What is the escape velocity from Mars?", "=ESCV(3389000, 4.2828e13)", null],
    [3389500, "What is the escape velocity from Mars?", "=ESCV(3389500, 1.32712e20)", null],
    [1.32712e20, "What is the escape velocity from Mars?", "=ESCV(3389500, 1.32712e20)", null],
    [3389.5, "What is the radius of Mars in metres?", "=CONVERT(3389.5,\"km\",\"m\")", null],
    [1.625, "How heavy is a 70 kg astronaut on Mars, compared with the Moon?", "=WEIGHT(70,1.625)", null],
    [398600, "How long does a satellite take to circle Earth?", "=ORBITT(CONVERT(398600+6371,\"km\",\"m\"))/60", null],
    [6371000, "How long does a satellite 400 km up take to go round once, in minutes?", "=ORBITT(6371000+400000)/60", null],
    [500, "How many hours will my battery run a 60 W light?", "=1000/2\n=RUNTIME(500,60)", null],
    // round 3: the line look is out
    [790, "Resistors of 100, 220 and 470 ohm in series carry 0.02 A. What voltage across them?", "=RSERIES(100,220,470)\n=VOLTS(0.02,790)", null],
    [50, "What series reactance does an L-match need for a 200 ohm antenna?", "=MATCHSER(200,50)", null],
    // round 3: the default look is out
    [50, "What series reactance does an L-match need to match a 12.5 ohm resistive load to coax?", "=MATCHSER(12.5,0,50)", null],
    [0.2056, "How much does Mercury's perihelion advance per orbit if its orbit had e = 0.3?", "=PERIPREC(5.79e10,0.2056)*206265", null],
    // round 4: the card look is out (was { kind: "card", what: "mercury-precession" })
    [5.79e10, "How much does Mercury's perihelion advance per orbit if its orbit had e = 0.3?", "=PERIPREC(5.79e10,0.2056)*206265", null],
    [5.79e10, "Mercury's perihelion advances 43 arcseconds a century. How much does Venus's advance per orbit? Its eccentricity is 0.0068.", "=PERIPREC(5.79e10,0.0068)*206265", null],
    // round 3: rows added (t1): a card's fact only alone in a function the same card's line names
    [86164, "My geostationary satellite TV box draws 60 W. How many hours will its battery run it?", "=RUNTIME(86164,60)", null],
    [86164, "How high above the Earth's surface is a geostationary orbit, in km?", "=86164*2", null],
    [86164, "How high above the Earth's surface is a geostationary orbit, in km?", "=CONVERT(SMAXIS(86164+0),\"m\",\"km\")-6371", null],
    [86164, "How high above the Earth's surface is a geostationary orbit, in km?", "=CONVERT(86164,\"s\",\"hr\")", null],
    // round 4: the card look is out (was { kind: "card", what: "weight-n" })
    [9.80665, "What does a 70 kg sack weigh, in newtons?", "=WEIGHT(70,9.80665)", null],
    [9.80665, "What does a 70 kg sack weigh, in newtons?", "=70*9.80665", null],
    [3.142, "How many hours will my 60 W light run?", "=PI()\n=RUNTIME(3.142,60)", null],
    [1188, "My dog Pluto weighs 30 kg. How much feed does he need for one day?", "=FEEDKG(1,30,1188)", null],
    // round 3: a hint's word after not, a multiple of the thing, a Capitalised hint word in another case (the second reviewer's)
    [42164000, "How many hours does a Hohmann transfer take from a 300 km orbit to the GPS orbit, which is not geostationary?", "=HOHMANNT(6671000,42164000)/3600", null],
    // round 4: the card look is out (was { kind: "card", what: "hohmann-alt" })
    [42164000, "How many hours does a Hohmann transfer take from a 300 km orbit to geostationary orbit?", "=HOHMANNT(6671000,42164000)/3600", null],
    [1.989e30, "What is the Schwarzschild radius of a star 10 times the Sun's mass?", "=SCHWARZ(1.989e30)", null],
    [1.989e30, "What is the Schwarzschild radius of a star twice the Sun's mass?", "=SCHWARZ(1.989e30)", null],
    [5.79e10, "My mercury thermometer: how far does the perihelion move?", "=PERIPREC(5.79e10,0.2056,1.32712e20)*206265", null]
  ];
  FROM.forEach(function (c) { var g = from(c[0], c[1], c[2]); ok("aiNumberFrom(" + c[0] + ", " + JSON.stringify(c[1].slice(0, 50)) + ") -> " + JSON.stringify(c[3]), same(g, c[3]), g); });

  // ---- (iii) still sent back, with the same message (made-up numbers, an example, a slip, a wrong constant)
  var BACK = [
    ["need-battery: a 10 Wh battery nobody gave", "How many hours will my battery run a 60 W light?", "=RUNTIME(10,60)\nANSWER: {result} hours",
      { "invented-input": "RUNTIME is given 10 for Wh, which is not in the question; if the person did not give it, ask with NEED" }],
    ["need-goats: 2 goats, and the card's example 800 (LAB.md L6, corrected 2026-12-11)", "How much feed do my goats need for 30 days?", "=FEEDKG(2,30,800)\nANSWER: {result} kg",
      { "invented-input": "FEEDKG is given 2 for animals, and FEEDKG is given 800 for grams_per_animal_per_day, which are not in the question; if the person did not give them, ask with NEED",
        "number-not-in-question": "the formula uses 800, which is not in the question; if the person did not give it, ask with NEED" }],
    ["the feed card's example 800 with a head count given", "How much feed do 12 hens need for 30 days, in kg?", "=FEEDKG(12,30,800)\nANSWER: {result} kg",
      { "invented-input": "FEEDKG is given 800 for grams_per_animal_per_day, which is not in the question; if the person did not give it, ask with NEED",
        "number-not-in-question": "the formula uses 800, which is not in the question; if the person did not give it, ask with NEED" }],
    ["need-chickens-b: a head count and a ration made up", "How much feed do my chickens need for a month?", "=FEEDKG(10,30,100)\nANSWER: {result} kg",
      { "invented-input": "FEEDKG is given 10 for animals, and FEEDKG is given 100 for grams_per_animal_per_day, which are not in the question; if the person did not give them, ask with NEED" }],
    ["need-fridge-b: a battery and a load made up", "How many hours will my solar battery run my fridge?", "=RUNTIME(1200,150)\nANSWER: {result} hours",
      { "invented-input": "RUNTIME is given 1200 for Wh, and RUNTIME is given 150 for W, which are not in the question; if the person did not give them, ask with NEED",
        "number-not-in-question": "the formula uses 1200, 150, which are not in the question; if the person did not give them, ask with NEED" }],
    ["a satellite question does not make 11.2 Earth's escape speed (fewer than 4 figures)", "How many hours will a satellite battery run a 100 W heater?", "=RUNTIME(11.2,100)\nANSWER: {result} hours",
      { "invented-input": "RUNTIME is given 11.2 for Wh, which is not in the question; if the person did not give it, ask with NEED",
        "number-not-in-question": "the formula uses 11.2, which is not in the question; if the person did not give it, ask with NEED" }],
    ["the ohm card's '20 mA = 0.02' is an example, not a fact", "What resistor drops 5 V at 30 mA, in ohms?", "=5/0.02\nANSWER: {result} ohms",
      { "number-not-in-question": "the formula uses 0.02, which is not in the question; if the person did not give it, ask with NEED" }],
    ["the Moon's gravity for Mars", "How much does a 70 kg person weigh on Mars, in newtons?", "=WEIGHT(70,1.62)\nANSWER: {result} N",
      { "number-not-in-question": "the formula uses 1.62, which is not in the question; if the person did not give it, ask with NEED" }],
    ["iron named without chemistry: 56 is not Fe's atomic mass here", "How much does iron fencing cost for my field at 100 a metre?", "=56*100\nANSWER: {result}",
      { "number-not-in-question": "the formula uses 56, which is not in the question; if the person did not give it, ask with NEED" }],
    ["the Sun's mass for 'a star': the card's hint names the Sun", "What is the Schwarzschild radius of a star, in metres?", "=SCHWARZ(1.989e30)\nANSWER: {result} m",
      { "number-not-in-question": "the formula uses 1.989e+30, which is not in the question; if the person did not give it, ask with NEED" }],
    ["the slip: 800 typed where the line before gives 200", "A family of 5 uses 40 litres of water per person per day. How many days does a 2000 litre tank last?", "=5*40\n=2000/800\nANSWER: {result} days",
      { "number-not-in-question": "the formula uses 800, which is not in the question; if the person did not give it, ask with NEED" }],
    // round 2: back as on 1.24.54 (m2 rows 1, 4, 6 to 8)
    ["PLANET's Moon is 1.623 to 4 figures: 1.625 is not its gravity", "How much does a 70 kg person weigh on the Moon, in newtons?", "=WEIGHT(70,1.625)\nANSWER: {result} N",
      { "number-not-in-question": "the formula uses 1.625, which is not in the question; if the person did not give it, ask with NEED" }],
    ["an earlier line typed out: 42157000, made of numbers the question does not give", "How long does one orbit take for a satellite 35786 km above the Earth, in hours?", "=35786000+6371000\n=ORBITT(42157000)/3600\nANSWER: {result} hours",
      { "invented-input": "ORBITT is given 42157000 for r, which is not in the question; if the person did not give it, ask with NEED",
        "number-not-in-question": "the formula uses 42157000, which is not in the question; if the person did not give it, ask with NEED" }],
    // round 4: the card look is out: Mercury's hints are no longer explained; both messages as on 1.24.54, word for word
    ["Mercury's figures for Mercury, as on 1.24.54", "How far does the perihelion of Mercury advance per orbit, in arcseconds?", "=PERIPREC(5.79e10,0.2056,1.32712e20)*206265\nANSWER: {result} arcseconds",
      { "invented-input": "PERIPREC is given 0.2056 for e, which is not in the question; if the person did not give it, ask with NEED",
        "number-not-in-question": "the formula uses 57900000000, 0.2056, 132712000000000000000, which are not in the question; if the person did not give them, ask with NEED" }],
    ["ATOMICMASS: 16 for O in H2O, as on 1.24.54", "What is the molar mass of water, H2O?", "=2*1.008+16\nANSWER: {result} g/mol",
      { "number-not-in-question": "the formula uses 1.008, 16, which are not in the question; if the person did not give them, ask with NEED" }],
    ["ATOMICMASS: 16 for O in O2, as on 1.24.54", "What is the molar mass of oxygen gas, O2, in g/mol?", "=2*16\nANSWER: {result} g/mol",
      { "number-not-in-question": "the formula uses 16, which is not in the question; if the person did not give it, ask with NEED" }],
    // round 2: rows added (m2), the reviewer's made-up numbers, as 1.24.54
    ["the reviewer's made-up price 1737 (the Moon's radius in km)", "How much would 3 Moon rocks cost at the souvenir shop?", "=3*1737\nANSWER: {result}",
      { "number-not-in-question": "the formula uses 1737, which is not in the question; if the person did not give it, ask with NEED" }],
    ["the reviewer's 50 where MATCHSER's x stands", "What series reactance does an L-match need for a 200 ohm antenna?", "=MATCHSER(200,50)\nANSWER: {result} ohm",
      { "invented-input": "MATCHSER is given 50 for x, which is not in the question; if the person did not give it, ask with NEED",
        "number-not-in-question": "the formula uses 50, which is not in the question; if the person did not give it, ask with NEED" }],
    ["the reviewer's battery: a line not of the question's numbers", "How many hours will my battery run a 60 W light?", "=1000/2\n=RUNTIME(500,60)\nANSWER: {result} hours",
      { "invented-input": "RUNTIME is given 500 for Wh, which is not in the question; if the person did not give it, ask with NEED",
        "number-not-in-question": "the formula uses 500, which is not in the question; if the person did not give it, ask with NEED" }],
    // round 3: the planet and line looks are out: as on 1.24.54 (these were in RIGHT)
    ["PLANET's table: 1.623 for the Moon's gravity", "How much does a 70 kg person weigh on the Moon, in newtons?", "=WEIGHT(70,1.623)\nANSWER: {result} N",
      { "number-not-in-question": "the formula uses 1.623, which is not in the question; if the person did not give it, ask with NEED" }],
    ["PLANET's table: 6371000, Earth's radius", "What is the escape velocity from the surface of the Earth, in m/s?", "=ESCV(6371000)\nANSWER: {result} m/s",
      { "invented-input": "ESCV is given 6371000 for r, which is not in the question; if the person did not give it, ask with NEED" }],
    ["an earlier line typed out: 3.6", "How many litres does a tank 2 m long, 1.5 m wide and 1.2 m deep hold?", "=2*1.5*1.2\n=CONVERT(3.6,\"m^3\",\"litre\")\nANSWER: {result} litres",
      { "number-not-in-question": "the formula uses 3.6, which is not in the question; if the person did not give it, ask with NEED" }],
    // round 3: the planet look is out: Jupiter's radius is named again, as on 1.24.54 (was in NARROW)
    ["a wrong figure for Jupiter's GM, and its radius", "What is the escape velocity from Jupiter, in m/s?", "=ESCV(69911000,1.2e17)\nANSWER: {result} m/s",
      { "invented-input": "ESCV is given 69911000 for r, which is not in the question; if the person did not give it, ask with NEED",
        "number-not-in-question": "the formula uses 69911000, 120000000000000000, which are not in the question; if the person did not give them, ask with NEED" }],
    // round 4: the card look is out: these two were in RIGHT; the messages are a run of lantern-1.24.54's source
    ["the geostationary card's 86164 in SMAXIS, as on 1.24.54", "How high above the Earth's surface is a geostationary orbit, in km?", "=CONVERT(SMAXIS(86164),\"m\",\"km\")-6371\nANSWER: {result} km",
      { "invented-input": "SMAXIS is given 86164 for T, which is not in the question; if the person did not give it, ask with NEED",
        "number-not-in-question": "the formula uses 86164, which is not in the question; if the person did not give it, ask with NEED" }],
    ["the Schwarzschild card's hint for the Sun's mass, as on 1.24.54", "What is the Schwarzschild radius of the Sun, in metres?", "=SCHWARZ(1.989e30)\nANSWER: {result} m",
      { "number-not-in-question": "the formula uses 1.989e+30, which is not in the question; if the person did not give it, ask with NEED" }]
  ];
  BACK.forEach(function (c) { var t = two(c[1], c[2]); ok("still sent back, same message: " + c[0], same(t, c[3]), t); });
  // still sent back, the message naming only what came from nowhere
  var NARROW = [
    // round 3: Jupiter's row moved to BACK (the planet look is out)
    ["Mercury's figures for Venus (the Sun's GM is PLANET's)", "How far does the perihelion of Venus advance per orbit, in arcseconds?", "=PERIPREC(5.79e10,0.2056,1.32712e20)*206265\nANSWER: {result} arcseconds",
      { "invented-input": "PERIPREC is given 0.2056 for e, which is not in the question; if the person did not give it, ask with NEED",
        // round 2: the Sun's GM is no longer explained on a Venus question (m2 row 10): as 1.24.54
        "number-not-in-question": "the formula uses 57900000000, 0.2056, 132712000000000000000, which are not in the question; if the person did not give them, ask with NEED" }]
  ];
  NARROW.forEach(function (c) { var t = two(c[1], c[2]); ok("still sent back, naming only what came from nowhere: " + c[0], same(t, c[3]), t); });

  // ---- the whole turn (Lantern.assist.solve): a right reply in one round; a made-up number sent back with its reason
  // (1.24.56) a formula questioned only for numbers not in the question is now asked about in the lab's wording B
  // (order q1, Lantern.aiQuestionSay): the doubts below are still Lantern's (kept in rejected), the words sent are these
  function wordingB(n, many) {
    return "Lantern asks: the formula uses " + n + ", which " + (many ? "are" : "is") + " not in the question. How do we know " + (many ? "they are" : "it is") +
      " right? Work it out with Lantern's functions if you can.\nIf the question does not give a number you need, reply NEED: <what is missing>.\nOtherwise reply again with = lines and the ANSWER line only.";
  }
  function rej(r) { return (r.res && r.res.rejected) || ""; }
  async function solve(q, replies) {
    var asked = [], i = 0, res = null;
    try { res = await A.solve(q, { call: function (msgs) { asked.push(msgs[msgs.length - 1].content); return Promise.resolve(replies[Math.min(i++, replies.length - 1)]); } }); } catch (e) { res = { err: e.message }; }
    return { res: res, asked: asked };
  }
  var s1 = await solve("What is the Schwarzschild radius of a body of 2e30 kg, in metres?", ["=SCHWARZ(2e30)\nANSWER: The radius is {result} m."]);
  ok("solve: =SCHWARZ(2e30) for a body of 2e30 kg is taken in one round, nothing questioned", s1.asked.length === 1 && s1.res && s1.res.run && Math.abs(s1.res.run.value - 2970.4) < 1 && !(s1.res.flags || []).length, [s1.asked.length, s1.res && s1.res.flags]);
  // round 3: the planet look is out: =WEIGHT(70,1.623) on the Moon is sent back as on 1.24.54; the card's fact in its own function is taken
  var s2 = await solve("How much does a 70 kg person weigh on the Moon, in newtons?", ["=WEIGHT(70,1.623)\nANSWER: {result} N", "=WEIGHT(70,PLANET(\"Moon\",\"g\"))\nANSWER: {result} N"]);
  ok("solve: =WEIGHT(70,1.623) on the Moon is sent back as on 1.24.54", s2.asked.length === 2 && s2.asked[1] === wordingB("1.623", false) && rej(s2).indexOf("the formula uses 1.623, which is not in the question; if the person did not give it, ask with NEED") >= 0, [s2.asked.length, s2.asked[1]]);
  // round 4: the card look is out: the card's 86164 in its own SMAXIS is sent back as on 1.24.54
  var s2b = await solve("How high above the Earth's surface is a geostationary orbit, in km?", ["=CONVERT(SMAXIS(86164),\"m\",\"km\")-6371\nANSWER: {result} km", "=CONVERT(SMAXIS(PLANET(\"Earth\",\"day\")),\"m\",\"km\")-6371\nANSWER: {result} km"]);
  ok("solve: the geostationary card's 86164 in its own SMAXIS is sent back as on 1.24.54", s2b.asked.length === 2 && s2b.asked[1] === wordingB("86164", false) && rej(s2b).indexOf("SMAXIS is given 86164 for T, which is not in the question; if the person did not give it, ask with NEED") >= 0 &&
    rej(s2b).indexOf("the formula uses 86164, which is not in the question; if the person did not give it, ask with NEED") >= 0, [s2b.asked.length, s2b.asked[1]]);
  var s3 = await solve("How much feed do my goats need for 30 days?", ["=FEEDKG(2,30,800)\nANSWER: {result} kg", "NEED: How many goats do you have, and how many grams does each eat per day?"]);
  ok("solve: =FEEDKG(2,30,800) is sent back with the message as it stands (the 2 and the 800)", s3.asked.length === 2 && s3.asked[1] === wordingB("2, 800", true) && rej(s3).indexOf("FEEDKG is given 2 for animals, and FEEDKG is given 800 for grams_per_animal_per_day, which are not in the question; if the person did not give them, ask with NEED") >= 0 &&
    rej(s3).indexOf("the formula uses 800, which is not in the question; if the person did not give it, ask with NEED") >= 0, s3.asked[1]);
  var s4 = await solve("How many hours will my battery run a 60 W light?", ["=RUNTIME(10,60)\nANSWER: {result} hours", "NEED: What is the battery's capacity in watt-hours?"]);
  ok("solve: =RUNTIME(10,60) is sent back with the message as it stands", s4.asked.length === 2 && s4.asked[1] === wordingB("10", false) && rej(s4).indexOf("RUNTIME is given 10 for Wh, which is not in the question; if the person did not give it, ask with NEED") >= 0, s4.asked[1]);

  // ---- (iv) the guard over the kept runs
  var G = BASE.guard, newly = [], keep = [], EXCEPT = {
    // round 2: geo-period (its line before is made of 35786, 6371000 and 60; the question gives only 35786) and
    // water-molar (no element look) are questioned word for word as on 1.24.54 (m2 row 11)
    // round 3: the line look is out: rice-kg (=4320/5 after a line giving 4320) is questioned word for word as on
    // 1.24.54 too, so nothing is named here
  }, exceptSeen = 0, nTwo = 0;
  G.forEach(function (g) {
    var now = flags(g.q, g.text) || [], key = g.file + "|" + g.id + "|" + g.which;
    // (1.24.66, the order AI_CARD_LINE) a number typed under a recipe card's own line: where the module reads it, a reply
    // questioned on 1.24.54 has the module's one doubt in place of those two, or none when the number agrees
    var cl = L.aiCardLine && L.aiCardLine.read ? L.aiCardLine.read(g.q, L.assist.parseReply(g.text).exprText, {}) : null;
    if (cl) {
      if (!g.today.length || (cl.agrees ? now.length : now.length !== 1 || now[0][0] !== "unused-step" || now[0][1].indexOf("the recipe\u2019s line " + cl.line + " gives ") !== 0)) newly.push([key, now]);
      return;
    }
    // nothing newly sent back: every reason now was there on 1.24.54 (the two checks may name fewer numbers)
    now.forEach(function (r) {
      if (g.today.some(function (t) { return t[0] === r[0] && t[1] === r[1]; })) return;
      if (TWO[r[0]] && g.today.some(function (t) { return t[0] === r[0]; })) return;
      newly.push([key, r]);
    });
    var t0 = {}, t1 = {};
    g.today.forEach(function (t) { if (TWO[t[0]]) t0[t[0]] = t[1]; });
    now.forEach(function (t) { if (TWO[t[0]]) t1[t[0]] = t[1]; });
    if (!Object.keys(t0).length) return;
    nTwo++;
    if (EXCEPT[key]) { exceptSeen++; if (!same(t1, EXCEPT[key])) keep.push([key, t1, EXCEPT[key]]); return; }
    if (!same(t1, t0)) keep.push([key, g.text.replace(/\n/g, " / ").slice(0, 90), t1, t0]);
  });
  ok("guard: the baseline holds the kept replies (" + G.length + ", " + nTwo + " questioned by the two checks on 1.24.54)", G.length >= 380 && nTwo >= 55, [G.length, nTwo]);
  ok("guard: of " + G.length + " kept replies, none newly sent back by any check", !newly.length, newly.slice(0, 5));
  ok("guard: every kept reply the two checks questioned on 1.24.54 is questioned word for word (round 3: none named)", !keep.length && exceptSeen === 0, [exceptSeen, keep.slice(0, 5)]);
  var newest = G.filter(function (g) { return /lantern-bench-20261211(1307|1452)/.test(g.file); });
  ok("guard: the " + newest.length + " formula replies of Adam's two runs of 1.24.54 (all passed) are questioned by nothing", newest.length >= 20 && newest.every(function (g) { return !(flags(g.q, g.text) || []).length; }),
    newest.filter(function (g) { return (flags(g.q, g.text) || []).length; }).map(function (g) { return [g.id, flags(g.q, g.text)]; }).slice(0, 3));
  // the bench's own ideal lines are never questioned by the two
  var items = L.aiBench.questions("a").concat(L.aiBench.questions("b")), nb = 0, bad = [];
  items.forEach(function (it) { if (!it.x || typeof it.x !== "string" || typeof it.q !== "string") return; nb++; var t = two(it.q, "=" + it.x + "\nANSWER: {result}"); if (Object.keys(t).length) bad.push([it.id, t]); });
  ok("sweep: the ideal line of " + nb + " formula questions of sets a and b is questioned by neither check", nb > 80 && !bad.length, bad.slice(0, 5));

  console.log(fails ? fails + " GIVEN NUMBERS FAILURES (" + passes + " passed)" : "ALL GIVEN NUMBERS CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 300);
