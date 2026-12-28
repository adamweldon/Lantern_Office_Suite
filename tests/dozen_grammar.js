// dozen_grammar.js -- order h1 (2026-12-19), written by the sub-lead before any module code: the card for what some
// dozens of one thing cost, tried again the way of the electricity-bill card (1.24.61) and the days-a-store-lasts card
// (1.24.62): a closed grammar that reads the whole question, nothing left over, out of the search index.
// Seen (agent/orders/2026-12-19-helps/PLAN.md): egg-dozens fails on every GitHub run of the 0.8B from 1.24.58 to
// 1.24.62 ("= 36", which is the one card it is shown, ={price}*{qty}, filled with 12 and 3), and on the 2B with the short
// prompt on all five versions with the same reply (=12*12); the 4B (both prompts) and the 2B (library) pass it. On
// 1.24.61 and 1.24.62 the 2B copied the electricity and the days cards' lines to the character, in both prompts.
// The dozen line of 1.24.60 (agent/orders/2026-12-16-rows-join/taken-out/AI_CARD_DOZEN.html) changed total-cost's line
// by matching a sentence's shape with free words in it, and its two reviews found 46 and 108 wrong lines (a coin asked
// in another coin, a pair or a box priced, a weight, a thing other than the one priced, two orders, a share, a
// negation, a cost to ship). This try reads every word (plan.json, order h1, has the grammar), and each of those
// findings is a trap here or in the reviews' inputs replayed below.
// What this test holds, in order:
//   A. the two reviews of 1.24.60's dozen line, their dozen inputs judged by the reviewers' own rule (a dozen card
//      shown must be first, alone, with no total-cost beside it, and its line filled by parse must give the reviewer's
//      answer; a fit one with no card is a safe miss), and every other input's cards as on 1.24.62; the questions of
//      tests/dozen_card.js (the first try's acceptance test, out of npm test) judged the same way;
//   B. the card's shape: one card "dozen-cost", slots price and dozens, line ={price}*{dozens}*12, its out says the
//      cost with no arrow, no digit in its ask, pre or out, index: false, shelf "2.1" (total-cost's shelf in the
//      catalog's recipe table: no recalibration); total-cost is 1.24.62's field for field but its when;
//   C. route(): 1.24.62's key for key for every question the grammar does not read; for one it reads, the route
//      1.24.62 gives egg-dozens (money, card-one, sure); the catalog's SURETY is 1.24.62's;
//   D. the search index: its entries as on 1.24.62, none of them dozen-cost; every bench question's top ten scores (to
//      the ninth decimal) as with AI_DOZENS cut out; the sure passages as on 1.24.62 (D1, since 1.24.67, on the page with
//      the Voice's two entries taken out, D0: tests/voice_entries_1267.js says why);
//   E. the prompts: the bench questions the grammar reads are a:egg-dozens and b:loaf-dozens-b alone (set C is not
//      opened here); every other bench question's prompt (short, full, library) is 1.24.62's; the two read hold the
//      card's line and not total-cost's;
//   F. the grammar, on this test's own questions: the fair ones get dozen-cost alone, filled with their own numbers,
//      and the filled line is taken in one round with no flag; the traps get no dozen-cost, parse null, and 1.24.62's
//      cards;
//   G. the rows the models wrote (tests/fixtures/bench_run_1.24.62_card_rows.json: egg-dozens, water-days and
//      power-bill on GitHub's twelve runs of 1.24.61 and 1.24.62, passed and failed): each replayed through A.solve
//      gives the same rounds, kind, value and NEED as on 1.24.62 (the card changes nothing in how a reply is read),
//      and egg-dozens' first message holds the card's line; the card filled for the two bench questions it reads
//      gives the bench's value;
//   H. droppability and the classic-script rules: with AI_DOZENS cut out every bench question's cards, route and short
//      prompt are 1.24.62's; the module is under 10,000 characters, ES5, ASCII, with Depends and Exports NONE; the
//      modules around it are 1.24.62's byte for byte; no check, hint or reader of a reply named for dozens;
//   I. the guard: every bench question of sets A and B has 1.24.62's cards and lines, but the two read, whose cards
//      are dozen-cost alone.
// Run it in a scratch copy of the repository whose src/lantern.inner.html is the candidate: node tests/dozen_grammar.js
// Needs git lantern-1.24.62 (or origin/lantern-1.24.62).
// Ends "ALL DOZEN GRAMMAR CHECKS PASS" (exit 0), else "<n> DOZEN GRAMMAR FAILURES" (exit 1).
"use strict";
var path = require("path"), fs = require("fs"), os = require("os"), cp = require("child_process"), crypto = require("crypto");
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
var B62 = gitSrc("1.24.62");
if (!B62) { console.log("FAIL git lantern-1.24.62 is needed here: git fetch origin lantern-1.24.62"); console.log("1 DOZEN GRAMMAR FAILURES (0 passed)"); process.exit(1); }
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "dozen_grammar_"));

// ---- the sub-lead's own questions: [question, price of one, dozens] for the fair ones (none is in a review's inputs)
var FAIR = [
  ["Oranges cost 7 shillings each. How much do 4 dozen oranges cost?", 7, 4],
  ["Each mango costs 35 naira. What do 3 dozen mangoes cost?", 35, 3],
  ["A candle costs 3 cedis. What will 6 dozen candles cost?", 3, 6],
  ["Pencils cost 0.45 dollars apiece. How much for 6 dozen pencils?", 0.45, 6],
  ["One bottle of milk costs 45 shillings. How much would 2 dozen bottles cost?", 45, 2],
  ["Bolts cost 0.3 dollars each. What is the price of 11 dozen bolts?", 0.3, 11],
  ["An avocado costs 16 rupees. What is the cost of 7 dozen avocados?", 16, 7],
  ["Nails sell for 4 cents each. How much do 10 dozen nails cost, in cents?", 4, 10],
  ["Bananas sell at 6 pesos each. What would 9 dozen bananas cost?", 6, 9],
  ["A loaf costs 1.25 euros. How much will 2 dozen loaves of bread cost?", 1.25, 2],
  ["Loaves of bread cost 65 shillings each. How much do 3 dozen loaves cost?", 65, 3],
  ["Each brick costs 0.85 rand. How much do I pay for 40 dozen bricks?", 0.85, 40],
  ["Lemons cost 3 francs each. How much do 8 dozen cost?", 3, 8],
  ["One egg costs 11 kwacha. How much will i pay for 2 dozen eggs", 11, 2],
  ["SEEDLINGS cost 3 birr each.  What do 15 dozen seedlings cost?", 3, 15],
  ["A chick costs 55 taka. What would 4 dozen chicks cost, in taka?", 55, 4],
  ["Buttons cost 1.5 yen each. How much would 100 dozen buttons cost?", 1.5, 100],
  ["Each notebook costs 2.4 dirhams. What is the price of 5 dozen notebooks?", 2.4, 5],
  ["Coconuts cost 26 rupees each. How much do 2 dozen coconuts cost?", 26, 2],
  ["A screw costs 0.05 dollars. What do 30 dozen screws cost?", 0.05, 30],
  ["Tiles cost 1.2 euros each. How much do 25 dozen tiles cost, in euros?", 1.2, 25],
  ["Tickets sell for 9 euros each. What will 2 dozen tickets cost?", 9, 2]
];
// traps: a line filled from their numbers would not be the answer, or a word or number is left over
var TRAP = [
  ["a price per dozen", "Eggs cost 130 shillings a dozen. How much do 3 dozen eggs cost?"],
  ["a price per dozen, per", "Oranges cost 95 naira per dozen. What do 4 dozen oranges cost?"],
  ["the dozen priced", "A dozen eggs costs 155 rupees. How much do 4 dozen eggs cost?"],
  ["half a dozen", "Eggs cost 13 shillings each. How much do half a dozen eggs cost?"],
  ["a dozen, no number", "Eggs cost 13 shillings each. How much does a dozen eggs cost?"],
  ["and a half", "Eggs cost 13 shillings each. How much do 2 and a half dozen eggs cost?"],
  ["dozens and some", "Eggs cost 13 shillings each. How much do 3 dozen and 4 eggs cost?"],
  ["a baker's dozen", "Rolls cost 5 rupees each. How much do 3 baker's dozens cost?"],
  ["the dozens in words", "Eggs cost 13 shillings each. How much do three dozen eggs cost?"],
  ["decimal dozens", "Eggs cost 13 shillings each. How much do 2.5 dozen eggs cost?"],
  ["dozens, plural", "Eggs cost 13 shillings each. How much do 3 dozens eggs cost?"],
  ["a box priced", "A box of eggs costs 210 shillings. What do 3 dozen eggs cost?"],
  ["the price asked", "4 dozen eggs cost 620 shillings. How much does each egg cost?"],
  ["no dozen (total-cost as before)", "Eggs cost 13 shillings each. How much do 30 eggs cost?"],
  ["cents priced, dollars asked", "Eggs cost 55 cents each. How much do 2 dozen eggs cost, in dollars?"],
  ["how many dollars", "Bolts cost 160 cents each. How many dollars do 8 dozen bolts cost?"],
  ["another currency asked", "Pens cost 2 dollars each. How much do 3 dozen pens cost, in euros?"],
  ["a cost to ship", "Pencils cost 1 dollar each. How much does it cost to ship 4 dozen pencils?"],
  ["a deposit", "Bottles cost 6 euros each. How much is the deposit on 2 dozen bottles?"],
  ["something unpriced plus", "Bottles cost 6 euros each. How much do a loaf plus 5 dozen bottles cost?"],
  ["two orders", "Bottles cost 6 euros each. How much do I pay for two orders of 5 dozen bottles?"],
  ["a share", "Bottles cost 6 euros each. How much does my share cost if four of us split 5 dozen bottles?"],
  ["a negation", "Mangoes cost 4 rand each. How much do I pay if I do not buy 8 dozen mangoes?"],
  ["a weight, not a price", "Mangoes are 210 grams each. How much do 8 dozen mangoes cost?"],
  ["pounds of weight", "Apples are 2 pounds each. How much do 3 dozen apples cost?"],
  ["a weight asked", "Apples cost 2 dollars each. How much do 5 dozen apples weigh?"],
  ["another thing asked", "Eggs cost 4 rupees each. What do 2 dozen nails cost?"],
  ["a thousands comma", "Bricks cost 1,600 shillings each. How much do 2 dozen bricks cost?"],
  ["a thousands point", "Bricks cost 1.600 shillings each. How much do 2 dozen bricks cost?"],
  ["a fraction", "Eggs cost 1/2 dollar each. How much do 3 dozen eggs cost?"],
  ["a pair priced", "A pair costs 5 cedis. What do 4 dozen socks cost?"],
  ["pairs asked", "A pair of socks costs 5 cedis. What do 4 dozen pairs cost?"],
  ["two kinds", "Eggs cost 13 shillings each and loaves 55 shillings each. How much do 3 dozen eggs and 2 loaves cost?"],
  ["a discount", "Eggs cost 13 shillings each. How much do 3 dozen eggs cost with a 10% discount?"],
  ["how many can I buy", "Eggs cost 13 shillings each. How many dozen eggs can I buy with 468 shillings?"],
  ["an old price", "Eggs used to cost 11 shillings each. How much do 3 dozen eggs cost now?"],
  ["a third sentence", "Eggs cost 13 shillings each. I want 3 dozen. How much do they cost?"],
  ["a sentence after", "Eggs cost 13 shillings each. How much do 3 dozen eggs cost? I have 500 shillings."],
  ["plus tax", "Eggs cost 13 shillings each plus tax. How much do 3 dozen eggs cost?"],
  ["a currency sign", "Eggs cost $2 each. How much do 3 dozen eggs cost?"],
  ["cups (a measure too)", "Cups cost 3 dollars each. How much do 5 dozen cups cost?"],
  ["oil priced, milk asked", "A bottle of oil costs 9 dollars. How much do 2 dozen bottles of milk cost?"],
  ["a stuff not listed", "A bottle of wine costs 9 dollars. How much do 2 dozen bottles cost?"],
  ["a leading zero", "Eggs cost 013 shillings each. How much do 3 dozen eggs cost?"],
  ["four decimals", "Nails cost 0.0250 dollars each. How much do 3 dozen nails cost?"],
  ["no dozens", "Eggs cost 13 shillings each. How much do 0 dozen eggs cost?"],
  ["a free thing", "Eggs cost 0 shillings each. How much do 3 dozen eggs cost?"],
  ["too many dozens", "Eggs cost 13 shillings each. How much do 20000 dozen eggs cost?"],
  ["a gross", "Pencils cost 1 dollar each. How much do 2 gross pencils cost?"],
  ["per kilo", "Eggs cost 13 shillings per kilo. How much do 3 dozen eggs cost?"],
  ["a profit", "Eggs cost 13 shillings each. How much profit do 3 dozen eggs make?"],
  ["sold, not bought", "Eggs sell for 13 shillings each. How much do I get for 3 dozen eggs?"],
  ["a plural verb on one", "An egg cost 13 shillings each. How much do 3 dozen eggs cost?"],
  ["one dozen (AI_CHECKS questions a times one: the stand-in's =11*1*12 was flagged)", "Eggs cost 13 shillings each. How much do 1 dozen eggs cost?"],
  ["pounds (unit-convert reads a mass, and stands beside it)", "Tiles cost 1.3 pounds each. How much do 25 dozen tiles cost?"],
  ["pence", "Buns cost 40 pence each. How much do 3 dozen buns cost?"],
  ["the price sentence second", "How much do 3 dozen eggs cost? Eggs cost 13 shillings each."]
];
// ---- boot the candidate, 1.24.62 and the candidate with AI_DOZENS cut out
var cand = fs.readFileSync(SRC, "utf8");
var MOD = (cand.match(/\n\/\/ MODULE: AI_DOZENS - START[\s\S]*?\/\/ MODULE: AI_DOZENS - END\n/) || [""])[0];
var dropped = MOD ? cand.replace(MOD, "\n") : cand;
fs.writeFileSync(path.join(TMP, "b62.html"), B62);
fs.writeFileSync(path.join(TMP, "dropped.html"), dropped);
fs.writeFileSync(path.join(TMP, "novoice.html"), VE.cut(cand));   // (1.24.67) for D1 alone
var w = T.boot(SRC), wb = T.boot(path.join(TMP, "b62.html")), wd = T.boot(path.join(TMP, "dropped.html")), wv = T.boot(path.join(TMP, "novoice.html"));
setTimeout(async function () {
  var L = w.Lantern, LB = wb.Lantern, LD = wd.Lantern, A = L.assist, AB = LB.assist;
  function J(x) { return JSON.stringify(x); }
  function route(Lx, q) { try { return Lx.catalog.route(q); } catch (e) { return { err: e.message }; } }
  function parse(q) { try { return L.aiDozens && typeof L.aiDozens.parse === "function" ? L.aiDozens.parse(q) : null; } catch (e) { return { err: e.message }; } }
  function reads(q) { var p = parse(q); return !!p && !p.err; }
  function shown(q) { return T.ids(L, q).filter(function (x) { return x === "dozen-cost"; }); }
  function fill(c, v) { var s = String(c.compose); Object.keys(v).forEach(function (k) { s = s.split("{" + k + "}").join(String(v[k])); }); return s; }
  function close(a, b) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)); }
  function val(line) { try { var r = A.run(line); return r ? r.value : null; } catch (e) { return null; } }
  var cards = (L.assistCards || []).filter(function (c) { return c && c.id === "dozen-cost"; }), card = cards[0];
  var EGG = L.aiBench.questions("a").filter(function (x) { return x.id === "egg-dozens"; })[0];
  var EGGROUTE = J(route(LB, EGG.q));

  // ---- A. the reviews of 1.24.60's dozen line, by the reviewers' rule
  // judge(q, answer, fit): "right" (shown first and alone, the filled line gives the answer), "miss" (fit, not shown),
  // "quiet" (not fit, not shown, cards as on 1.24.62), or why it is wrong
  function judge(q, answer, fit) {
    var ids = T.ids(L, q), s = shown(q);
    if (!s.length) {
      if (J(T.cards(L, q)) !== J(T.cards(LB, q))) return "no dozen card, but the cards moved: " + T.ids(LB, q).join(",") + " -> " + ids.join(",");
      return fit ? "miss" : "quiet";
    }
    var p = parse(q), v = p && p.values && card ? val(fill(card, p.values)) : null;
    if (answer === null || answer === undefined) return "a dozen card where no line is the answer (" + v + ")";
    if (!close(v, answer)) return "the filled line gives " + v + ", right " + answer;
    if (!(ids.length === 1 && ids[0] === "dozen-cost")) return "not alone: " + ids.join(",");
    return "right";
  }
  function tally(list) {
    var t = { n: 0, right: 0, miss: 0, quiet: 0, wrong: [] };
    list.forEach(function (x) { t.n++; var j = judge(x.q, x.answer, x.fit); if (t[j] !== undefined && j !== "n" && j !== "wrong") t[j]++; else t.wrong.push([x.tag, x.q, j]); });
    return t;
  }
  var R1 = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1260_cards", "inputs.json"), "utf8"));
  var R2 = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1260_cards", "inputs.json"), "utf8"));
  var t1 = tally(R1.filter(function (it) { return it.kind === "dozen"; }).map(function (it) { return { tag: it.id + " " + it.note, q: it.q, answer: it.answer, fit: it.fit }; }));
  ok("A1 the first review's " + t1.n + " dozen inputs: wrong " + t1.wrong.length + ", right " + t1.right + ", safe misses " + t1.miss + ", rightly quiet " + t1.quiet + " (at least 25 right)", t1.n === 278 && !t1.wrong.length && t1.right >= 25, t1.wrong.slice(0, 5));
  var t2 = tally(R2.filter(function (it) { return /^dozen/.test(it.kind); }).map(function (it) { return { tag: it.kind, q: it.q, answer: it.want.card === "dozen" ? it.want.value : null, fit: it.want.card === "dozen" }; }));
  ok("A2 the second review's " + t2.n + " dozen inputs: wrong " + t2.wrong.length + ", right " + t2.right + ", safe misses " + t2.miss + ", rightly quiet " + t2.quiet + " (at least 25 right)", t2.n === 396 && !t2.wrong.length && t2.right >= 25, t2.wrong.slice(0, 5));
  var oBad = [];
  R1.concat(R2).forEach(function (it) {
    if (/^dozen/.test(it.kind)) return;
    var a = T.cards(LB, it.q), b = T.cards(L, it.q);
    if (J(a) !== J(b) || reads(it.q)) oBad.push([it.kind, it.q.slice(0, 90), a.map(function (c) { return c.id; }), b.map(function (c) { return c.id; })]);
  });
  ok("A3 every other input of the two reviews (energy, supply: " + (R1.length + R2.length - t1.n - t2.n) + ") has 1.24.62's cards and is not read", !oBad.length, oBad.slice(0, 4));
  // tests/dozen_card.js, the first try's acceptance test: its questions, its prices and dozens
  var DC_FIT = [["Bread rolls cost 4 rupees each. How much do 2 dozen rolls cost?", 96], ["Oranges cost 5 shillings each. How much do 4 dozen oranges cost?", 240],
    ["Each mango costs 30 naira. What do 3 dozen mangoes cost?", 1080], ["Pencils are 0.5 dollars each. How much for 6 dozen pencils?", 36],
    ["A candle costs 2 cedis. What do 5 dozen candles cost?", 120], ["Eggs are 15 shillings apiece. How much will 2 dozen eggs cost?", 360],
    ["Buns cost 1.5 dollars each. What is the price of 10 dozen buns?", 180], ["Soap bars cost 25 rupees each. How much do 3 dozen soap bars cost?", 900],
    ["One bottle costs 40 shillings. How much do 2 dozen bottles cost?", 960], ["Bolts cost 0.2 dollars each. What do 12 dozen bolts cost?", 28.8],
    ["Each tomato seedling costs 3 rand. How much do 4 dozen seedlings cost?", 144], ["Duck eggs sell at 10 pesos each. What do 7 dozen duck eggs cost?", 840]];
  var DC_NOT = ["Eggs cost 120 shillings a dozen. How much do 3 dozen eggs cost?", "Eggs cost 120 shillings per dozen. What do 5 dozen cost?",
    "A dozen eggs cost 150 rupees. How much do 4 dozen cost?", "Eggs cost 12 shillings each. How much do 30 eggs cost?", "Nails cost 3 shillings each. What do 250 nails cost?",
    "How many eggs are in 3 dozen?", "Eggs cost 12 shillings each. How much do half a dozen eggs cost?", "Eggs cost 12 shillings each. How much do a dozen and a half eggs cost?",
    "Eggs cost 12 shillings each. How much do 3 dozen and 4 eggs cost?", "Eggs cost 12 shillings each and loaves 50 shillings each. How much do 3 dozen eggs and 2 loaves cost?",
    "I sold 4 dozen eggs for 600 shillings. How much did each egg cost?", "A box holds 2 dozen eggs and costs 200 shillings. What do 3 boxes cost?",
    "Rolls cost 4 rupees each. How much do 3 baker's dozens cost?", "Nails cost 3 shillings a box. What do 4 dozen nails cost?"];
  var t3 = tally(DC_FIT.map(function (f) { return { tag: "dozen_card fit", q: f[0], answer: f[1], fit: true }; }).concat(DC_NOT.map(function (q) { return { tag: "dozen_card not", q: q, answer: null, fit: false }; })));
  ok("A4 tests/dozen_card.js's " + t3.n + " questions: wrong " + t3.wrong.length + ", right " + t3.right + ", safe misses " + t3.miss + ", rightly quiet " + t3.quiet + " (at least 6 right)", !t3.wrong.length && t3.right >= 6, t3.wrong.slice(0, 5));

  // ---- B. the card's shape
  ok("B1 one card dozen-cost, slots price and dozens, line ={price}*{dozens}*12; Lantern.aiDozens.parse a function", cards.length === 1 && !!card.slots &&
    card.slots.map(function (s) { return s.k; }).join(",") === "price,dozens" && card.compose === "={price}*{dozens}*12" &&
    typeof card.when === "function" && !!L.aiDozens && typeof L.aiDozens.parse === "function", card ? [card.slots, card.compose] : cards.length);
  ok("B2 its out says the cost with no arrow; no digit in its ask, pre or out", !!card && /\bcost\b/.test(String(card.out)) && !/->|=>|\u2192/.test(String(card.out)) &&
    !/\d/.test(String(card.ask) + String(card.pre) + String(card.out)), card ? [card.ask, card.pre, card.out] : null);
  ok("B3 index: false, and shelf 2.1 (the shelf total-cost has: no recalibration)", !!card && card.index === false && card.shelf === "2.1", card ? [card.index, card.shelf] : null);
  function shape(Lx, all) { return (Lx.assistCards || []).filter(function (c) { return c && c.id !== "dozen-cost"; }).map(function (c) {
    return J([c.id, c.compose, c.slots, c.pre, c.out, c.kw, c.ask, c.shelf, c.index, c.id === "total-cost" && !all ? "" : String(c.when)]); }); }
  var sa = shape(L), sb = shape(LB);
  ok("B4 every other card (" + sb.length + ") is 1.24.62's, field for field (total-cost's when apart)", J(sa) === J(sb), sa.filter(function (x, i) { return x !== sb[i]; }).slice(0, 2));

  // ---- C. route() and SURETY
  var qs = T.questions(L).map(function (it) { return it.q; });
  FAIR.forEach(function (f) { qs.push(f[0]); });
  TRAP.forEach(function (t) { qs.push(t[1]); });
  DC_FIT.forEach(function (f) { qs.push(f[0]); });
  DC_NOT.forEach(function (q) { qs.push(q); });
  R1.concat(R2).forEach(function (it) { if (it && typeof it.q === "string") qs.push(it.q); });
  var rBad = [], rRead = 0;
  qs.forEach(function (q) {
    var want = reads(q) ? EGGROUTE : J(route(LB, q));
    if (reads(q)) rRead++;
    if (want !== J(route(L, q))) rBad.push([q.slice(0, 90), JSON.parse(want), route(L, q)]);
  });
  ok("C1 route() of " + qs.length + " questions (the bench's, both reviews', this test's) is 1.24.62's, key for key; the " + rRead + " the grammar reads are routed as 1.24.62 routes egg-dozens", !rBad.length && rRead > 0, rBad.slice(0, 3));
  ok("C2 the catalog's SURETY is 1.24.62's (no recalibration)", !!L.catalog && J(L.catalog.surety) === J(LB.catalog.surety));

  // ---- D. the search index
  var S = L.suite, SB = LB.suite, SD = LD.suite;
  function ents(Sx) { return (Sx.entries ? Sx.entries() : []).map(function (e) { return e.kind + "/" + e.id; }); }
  var SV = wv.Lantern.suite;
  ok("D0 for D1: " + VE.said, VE.only(ents(S), ents(SV)), VE.differ(ents(S), ents(SV)));
  ok("D1 the search index holds the same entries as on 1.24.62 (" + ents(SB).length + "), none of them dozen-cost", J(ents(SV)) === J(ents(SB)) && !ents(SV).some(function (x) { return /dozen-cost/.test(x); }), [ents(SV).length, ents(SB).length]);
  function top(Sx, q) { return (Sx.search(q, { max: 10 }) || []).slice(0, 10).map(function (h) { return [h.e.kind, h.e.id, Math.round(h.s * 1e9) / 1e9, h.strong]; }); }
  function sure(Sx, q) { return (Sx.passages(q, q, { detail: true, max: 3, strong: true }) || []).map(function (p) { return p.kind + "/" + p.key; }); }
  var sBad = [], pBad = [], bench = T.questions(L).map(function (it) { return it.q; }).concat(FAIR.map(function (f) { return f[0]; }));
  bench.forEach(function (q) {
    if (J(top(S, q)) !== J(top(SD, q))) sBad.push(q.slice(0, 80));
    if (J(sure(SV, q)) !== J(sure(SB, q))) pBad.push(q.slice(0, 80));
  });
  ok("D2 the search scores of " + bench.length + " questions (top ten, to the ninth decimal) are those of the same source with AI_DOZENS cut out", !!MOD && !sBad.length, [!!MOD, sBad.slice(0, 5)]);
  // (1.24.70) the Tile Maker's three entries move one question's passage order by a hair: asked of the page with them cut out too (SV)
  ok("D3 the sure passages of the same questions are 1.24.62's", !pBad.length, pBad.slice(0, 5));

    // (1.24.69) the card's own ANSWER line (AI_ANSWER_SHOWN) is meant, and held by tests/answer_shown.js: compared here without it
      if (L.aiAnswerShown) L.aiPrompt.assist = L.aiAnswerShown.plain;
      if (LD.aiAnswerShown) LD.aiPrompt.assist = LD.aiAnswerShown.plain;
  // ---- E. the prompts
  function prompt(Lx, q, mode) { try { Lx.aiPrompt.setMode(mode); var c = Lx.assist.match(q); return Lx.assist.buildPrompt(q, c); } catch (e) { return "THROW " + e.message; } }
  function h(s) { return crypto.createHash("md5").update(s).digest("hex"); }
  var read = [], eBad = [], MODES = ["short", "full", "library"];
  ["a", "b"].forEach(function (set) {
    L.aiBench.questions(set).forEach(function (it) {
      if (!it || typeof it.q !== "string") return;
      var r = reads(it.q);
      if (r) read.push(set + ":" + it.id);
      MODES.forEach(function (m) {
        var a = prompt(LB, it.q, m), b = prompt(L, it.q, m);
        if (r) { if (!card || b.indexOf(card.compose) < 0 || b.indexOf("={price}*{qty}") >= 0 || b.indexOf(it.q) < 0) eBad.push([set + ":" + it.id, m, "the card's line not in the prompt, or total-cost's still there"]); }
        else if (h(a) !== h(b)) eBad.push([set + ":" + it.id, m, "prompt moved"]);
      });
    });
  });
  try { L.aiPrompt.setMode("auto"); LB.aiPrompt.setMode("auto"); } catch (e) { }
  ok("E1 the bench questions the grammar reads are a:egg-dozens and b:loaf-dozens-b alone", read.join() === "a:egg-dozens,b:loaf-dozens-b", read);
  ok("E2 every other bench question's prompt (short, full, library) is 1.24.62's; the two read hold the card's line and not total-cost's", !eBad.length, eBad.slice(0, 5));

  // ---- F. the grammar
  var fBad = [];
  for (var i = 0; i < FAIR.length; i++) {
    var f = FAIR[i], q = f[0], want = f[1] * f[2] * 12, m = T.ids(L, q), p = parse(q), line = "", v = null, res = null, asked = [];
    if (card && p && p.values) { line = fill(card, p.values); v = val(line); }
    var good = J(m) === J(["dozen-cost"]) && !T.ids(LB, q).some(function (x) { return x !== "total-cost"; }) && !!p && !!p.values &&
      Number(p.values.price) === f[1] && Number(p.values.dozens) === f[2] && close(v, want) && close(Number(p.expected), want);
    if (good) {
      try { res = await A.solve(q, { lookup: false, call: function (msgs) { asked.push(msgs.map(function (x) { return String(x.content); }).join("\n")); return Promise.resolve(line + "\nANSWER: They cost {result}."); } }); } catch (e) { res = { err: e.message }; }
      good = asked.length === 1 && asked[0].indexOf(card.compose) >= 0 && asked[0].indexOf("={price}*{qty}") < 0 && !!res && !!res.run && close(res.run.value, want) && !(res.flags && res.flags.length);
    }
    if (!good) fBad.push([q.slice(0, 90), m, T.ids(LB, q), p, line, v, want, res && (res.err || res.rejected || res.rounds)]);
  }
  ok("F1 the " + FAIR.length + " fair questions of this test get dozen-cost alone (on 1.24.62 total-cost or nothing), filled with their own numbers, and the filled line is taken in one round with no flag", !fBad.length, fBad.slice(0, 4));
  var tBad = [];
  TRAP.forEach(function (t) {
    var q = t[1], p = parse(q);
    if (shown(q).length || p !== null || J(T.cards(L, q)) !== J(T.cards(LB, q))) tBad.push([t[0], q.slice(0, 90), T.ids(L, q), T.ids(LB, q), p]);
  });
  ok("F2 the " + TRAP.length + " traps of this test: no dozen-cost, parse null, the cards as on 1.24.62", !tBad.length, tBad.slice(0, 5));

  // ---- G. the rows the models wrote
  var ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "bench_run_1.24.62_card_rows.json"), "utf8"));
  async function replay(Ax, q, seq) {
    var k = 0, sent = [];
    var r = await Ax.solve(q, { lookup: false, call: function (msgs) { sent.push(String(msgs[msgs.length - 1].content)); var s = seq[Math.min(k, seq.length - 1)]; k++; return Promise.resolve(s); } });
    return { rounds: r.rounds, kind: r.kind || "", value: r.run ? r.run.value : null, need: !!(r.parsed && r.parsed.need), first: sent[0] || "" };
  }
  var gBad = [], gN = 0, eggFirst = [];
  for (var ri = 0; ri < ROWS.runs.length; ri++) {
    var run = ROWS.runs[ri];
    for (var rj = 0; rj < run.rows.length; rj++) {
      var row = run.rows[rj], item = L.aiBench.questions("a").filter(function (x) { return x.id === row.id; })[0];
      if (!item || typeof row.reply !== "string") continue;
      var seq = row.first && row.first !== row.reply ? [row.first, row.reply] : [row.reply];
      var a = await replay(AB, item.q, seq), b = await replay(A, item.q, seq);
      gN++;
      if (a.rounds !== b.rounds || a.kind !== b.kind || J(a.value) !== J(b.value) || a.need !== b.need) gBad.push([run.lantern, run.model, run.mode, row.id, a, b]);
      if (row.id === "egg-dozens") eggFirst.push(!!card && b.first.indexOf(card.compose) >= 0);
    }
  }
  ok("G1 the " + gN + " egg-dozens, water-days and power-bill replies of the twelve GitHub runs are read as on 1.24.62 (rounds, kind, value, NEED)", gN >= 36 && !gBad.length, gBad.slice(0, 3));
  ok("G2 egg-dozens' first message holds the card's line (" + eggFirst.length + " replays)", eggFirst.length >= 12 && eggFirst.every(function (x) { return x; }), eggFirst);
  var gv = [];
  [["a", "egg-dozens"], ["b", "loaf-dozens-b"]].forEach(function (s) {
    var it = L.aiBench.questions(s[0]).filter(function (x) { return x.id === s[1]; })[0], pp = it ? parse(it.q) : null;
    var vv = card && pp && pp.values ? val(fill(card, pp.values)) : null, ex = it && L.aiBench.expected ? L.aiBench.expected(it) : null;
    if (!(it && close(vv, ex))) gv.push([s[1], pp, vv, ex]);
  });
  ok("G3 the card's line filled for egg-dozens and loaf-dozens-b gives the bench's value", !gv.length, gv);

  // ---- H. droppability and the classic-script rules
  var dBad = [];
  T.questions(L).forEach(function (it) {
    if (J(T.cards(LD, it.q)) !== J(T.cards(LB, it.q)) || J(route(LD, it.q)) !== J(route(LB, it.q)) || h(prompt(LD, it.q, "short")) !== h(prompt(LB, it.q, "short"))) dBad.push(it.id);
  });
  try { LD.aiPrompt.setMode("auto"); LB.aiPrompt.setMode("auto"); } catch (e) { }
  ok("H1 droppable: with AI_DOZENS cut out, every bench question's cards, route and short prompt are 1.24.62's", !!MOD && !dBad.length && !LD.aiDozens && J(shape(LD, true)) === J(shape(LB, true)), [!!MOD, dBad.slice(0, 5)]);
  var body = MOD.replace(/\/\/[^\n]*/g, "");
  ok("H2 the module: under 10,000 characters, ES5 (no =>, let, const, template literal), ASCII only, Depends and Exports NONE", !!MOD && MOD.length < 10000 &&
    !/=>|\blet\s|\bconst\s|`/.test(body) && !/[^\x00-\x7f]/.test(MOD) && /\/\/ Depends: NONE/.test(MOD) && /\/\/ Exports: NONE/.test(MOD), MOD ? MOD.length : 0);
  function modOf(src, name) { var mm = src.match(new RegExp("// MODULE: " + name + " - START[\\s\\S]*?// MODULE: " + name + " - END")); return mm ? mm[0] : ""; }
  var NAMES = ["AI_SUPPLY_DAYS", "AI_ENERGY_COST", "AI_RECIPES", "ASSIST_CORE", "ASSIST_CARDS", "AI_CHECKS", "AI_PROMPT", "SUITE_INDEX", "LIBRARY_CATALOG"];
  var same = NAMES.filter(function (n) { return !modOf(B62, n) || modOf(cand, n) !== modOf(B62, n); });
  ok("H3 " + NAMES.join(", ") + " are 1.24.62's byte for byte", !same.length, same);
  var after = cand.indexOf("// MODULE: AI_SUPPLY_DAYS - END"), at = cand.indexOf("// MODULE: AI_DOZENS - START");
  ok("H4 AI_DOZENS stands after AI_SUPPLY_DAYS, in Lantern's classic script", after > 0 && at > after && cand.lastIndexOf("<script", at) === cand.lastIndexOf("<script>", at));
  function named(list) { return (list || []).filter(function (c) { return /dozen/i.test(String(c && (c.id || c.name) || "")); }).length; }
  ok("H5 no check, hint or reader of a reply was added for dozens", named(L.assistChecks) === 0 && named(L.assistRejectHints) === 0 && named(L.aiReplyReaders) === 0);

  // ---- I. the guard over every bench question
  var iBad = [];
  T.questions(L).forEach(function (it) {
    var a = T.cards(LB, it.q), b = T.cards(L, it.q);
    if (reads(it.q)) { if (J(b.map(function (c) { return c.id; })) !== J(["dozen-cost"])) iBad.push([it.id, "read, cards " + J(b)]); }
    else if (J(a) !== J(b)) iBad.push([it.id, J(a), J(b)]);
  });
  ok("I1 the guard: every bench question of sets A and B has 1.24.62's cards and lines, but the ones read, whose card is dozen-cost alone", !iBad.length, iBad.slice(0, 4));

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { }
  console.log(fails ? fails + " DOZEN GRAMMAR FAILURES (" + passes + " passed)" : "ALL DOZEN GRAMMAR CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 500);
