// supply_days_grammar.js -- order s1 (2026-12-18), written by the sub-lead before any module code: the card for how many
// days a store lasts, tried again the electricity-bill card's way (1.24.61: a closed grammar, nothing left over, out of
// the search index). Seen (agent/orders/2026-12-18-helps/PLAN.md): water-days fails on every GitHub run of the 0.8B
// from 1.24.58 to 1.24.61 (=5*40/2000, =5+40+2000), on the 2B with the library prompt on all four versions with the
// same reply (=2000/40*5), on the 4B (full prompt) on 1.24.61 (=5*40 then =2000/800 then NEED) and on Adam's 4B on
// 1.24.56 and 1.24.57 the same way; no card is shown to any of them. On 1.24.61 the electricity-bill card, shown to
// the same models, was copied by the 2B (both prompts) and the 4B (library) and those three rows passed for the first
// time in four versions (0 of 18 before). The card of 1.24.60 for days (agent/orders/2026-12-16-rows-join/taken-out/
// AI_SUPPLY_DAYS.html) read free words ("[a-z]+" for the store's noun, the group's member) and was taken out after its
// second review (87 harmful of 402). This try reads every word (plan.json, order s1, has the grammar).
// What this test holds, in order:
//   A. the kept checks a new try must pass before a reviewer sees it: tests/supply_days_card.js and
//      tests/review_cards_1260.js run as they stand; the second review's 402 supply inputs
//      (tests/fixtures/review2_1260_cards/inputs.json) judged here by the reviewer's own rule (a card shown must be
//      first and its line, filled by parse, must give the reviewer's answer; a fair one with no card is a safe miss);
//   B. the card's shape: one card "supply-days", slots stored, people, each, line ={stored}/({people}*{each}), its out
//      says days with no arrow, no digit in its ask, pre or out (a small model copies a number it is shown),
//      index: false, NO shelf of its own (route() stays 1.24.61's: no recalibration of LIBRARY_CATALOG);
//   C. route() and the catalog's SURETY are 1.24.61's for every question tried (bench, both reviews' inputs, this test's);
//   D. the search index: its entries, every bench question's top ten scores (to the ninth decimal) and sure passages
//      are 1.24.61's (D1, since 1.24.67, on the page with the Voice's two entries taken out, D0:
//      tests/voice_entries_1267.js says why);
//   E. the prompts: every bench question's prompt (short, full and library) is 1.24.61's, but for the questions the
//      grammar reads (on set A and B: a:water-days alone), whose prompt holds the card's line;
//   F. the grammar, on this test's own questions (none is in a review's inputs): the fair ones (no card on 1.24.61)
//      get supply-days alone, filled with the question's numbers, taken in one round; the traps get no card and
//      1.24.61's cards (feed and hay are feed-total's words: a sentence with them is not read);
//   G. the rows the models wrote (tests/fixtures/bench_run_1.24.61_card_rows.json: power-bill and water-days on the
//      twelve GitHub runs of 1.24.60 and 1.24.61, passed and failed): each replayed through A.solve gives the same
//      rounds, kind and value as on 1.24.61 (the card changes nothing in how a reply is read: a right reply is
//      taken as before, a wrong one is not made right), and water-days' first message holds the card's line;
//   H. droppability and the classic-script rules: with AI_SUPPLY_DAYS cut out every bench question's cards, route and
//      short prompt are 1.24.61's; the module is under 10,000 characters, ES5, ASCII, with Depends and Exports NONE;
//      AI_ENERGY_COST, AI_RECIPES, ASSIST_CORE, ASSIST_CARDS, AI_CHECKS, AI_PROMPT, SUITE_INDEX and LIBRARY_CATALOG
//      are 1.24.61's byte for byte.
// Run it in a scratch copy of the repository whose src/lantern.inner.html is the candidate (the kept replays read
// that path): node tests/supply_days_grammar.js
// Needs git lantern-1.24.61 (or origin/lantern-1.24.61), and lantern-1.24.59 for review_cards_1260.js.
// Ends "ALL SUPPLY DAYS GRAMMAR CHECKS PASS" (exit 0), else "<n> SUPPLY DAYS GRAMMAR FAILURES" (exit 1).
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
var B61 = gitSrc("1.24.61");
if (!B61) { console.log("FAIL git lantern-1.24.61 is needed here: git fetch origin lantern-1.24.61"); console.log("1 SUPPLY DAYS GRAMMAR FAILURES (0 passed)"); process.exit(1); }
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "supply_days_grammar_"));

// ---- A. the kept checks, each run as it stands
function child(name, args, pass) {
  var r = cp.spawnSync(process.execPath, args, { cwd: REPO, encoding: "utf8", maxBuffer: 256 << 20, timeout: 900000 });
  var out = String(r.stdout || "") + String(r.stderr || ""), last = out.trim().split("\n").slice(-1)[0] || "";
  var bad = out.split("\n").filter(function (l) { return /^(FAIL|WRONG)/.test(l); });
  ok(name + ": " + last.slice(0, 160), r.status === 0 && pass.test(out), bad.slice(0, 6).concat(r.error ? [String(r.error)] : []));
}
child("A1 tests/supply_days_card.js", [path.join(__dirname, "supply_days_card.js")], /ALL SUPPLY DAYS CARD CHECKS PASS/);
child("A2 tests/review_cards_1260.js", [path.join(__dirname, "review_cards_1260.js")], /ALL CARDS REVIEW CHECKS PASS/);

// ---- the sub-lead's own questions: [question, stored, people (or animals), each a day] for the fair ones
var FAIR = [
  ["A family of 6 uses 25 litres of water per person per day. How many days does a 1500 litre tank last?", 1500, 6, 25],
  ["A household of 4 drinks 3 litres of water per person per day. How many days will a 60 litre drum last?", 60, 4, 3],
  ["A camp of 30 people uses 12 litres of water per person per day. How many days would a 9000 litre cistern last?", 9000, 30, 12],
  ["A school of 240 pupils uses 1.5 litres of water per pupil per day. How many days will a 3600 litre tank last?", 3600, 240, 1.5],
  ["A clinic of 18 patients uses 10 litres of water per patient per day. How long, in days, will a 2700 litre tank last?", 2700, 18, 10],
  ["A group of 11 workers drinks 4 litres per worker per day. How many days does a 220 litre barrel last?", 220, 11, 4],
  ["A team of 3 horses drinks 35 litres of water per horse per day. How many days will a 1050 litre tank last?", 1050, 3, 35],
  ["A group of 15 goats drinks 3 litres of water per goat per day. How many days will a 900 litre tank last?", 900, 15, 3],
  ["A family of 5 eats 0.6 kg of maize per person per day. How many days does a 50 kg bag of maize last?", 50, 5, 0.6],
  ["12 hens each eat 0.12 kg of grain a day. How many days will a 36 kg sack last?", 36, 12, 0.12],
  ["4 people each drink 2 litres of water per day. How many days will a 20 litre jerrycan last?", 20, 4, 2],
  ["25 cows each drink 60 litres of water a day. How many days does a 15000 litre tank last?", 15000, 25, 60],
  ["There are 8 campers and each drinks 3 litres of water a day. How many days will a 120 litre container last?", 120, 8, 3],
  ["There are 40 sheep and each needs 5 litres a day. How many days would the 1000 l tank last?", 1000, 40, 5],
  ["There are 6 children and each eats 300 g of rice a day. How many days will a 9000 g bag of rice last?", 9000, 6, 300],
  ["3 donkeys each drink 20 gallons a day. How many days does a 600 gallon tank last?", 600, 3, 20],
  ["A CREW of 7 uses 9 Litres of water per person per day.  How many days will a 630 litre tank last?", 630, 7, 9],
  ["A family of 2 uses 50 l of water per person per day. How many days will the 400 l tank last", 400, 2, 50],
  ["10 soldiers each need 4.5 litres of water a day. How long, in days, will a 900 litre tank last?", 900, 10, 4.5],
  ["A household of 9 adults uses 20 litres of water per adult per day. How many days does an 1800 litre tank last?", 1800, 9, 20]
];
// traps: a line filled from their numbers would not be the answer, or a word or number is left over
var TRAP = [
  ["per household", "A household of 6 uses 120 litres of water per household per day. How many days does a 1200 litre tank last?"],
  ["per adult in a family", "A family of 5 uses 30 litres of water per adult per day. How many days does a 1200 litre tank last?"],
  ["per head, no members", "A group of 10 drinks 3 litres per head per day. How many days will a 300 litre drum last?"],
  ["per child of the people", "A camp of 20 people uses 4 litres of water per child per day. How many days will a 400 litre tank last?"],
  ["animals per person", "A team of 4 horses drinks 30 litres of water per person per day. How many days will a 600 litre tank last?"],
  ["a herd, not listed", "A herd of 30 cows drinks 40 litres of water per cow per day. How many days does a 6000 litre tank last?"],
  ["a village, not listed", "A village of 300 uses 15 litres of water per person per day. How many days does a 45000 litre tank last?"],
  ["a number in words", "A family of five uses 40 litres of water per person per day. How many days does a 2000 litre tank last?"],
  ["hundred beside digits", "A camp of 2 hundred people uses 5 litres of water per person per day. How many days will a 4000 litre tank last?"],
  ["dozen beside digits", "3 dozen hens each eat 0.1 kg of grain a day. How many days will a 36 kg sack last?"],
  ["thousands mark", "A school of 1.200 pupils uses 2 litres of water per pupil per day. How many days will a 4800 litre tank last?"],
  ["thousands comma", "A family of 5 uses 40 litres of water per person per day. How many days does a 2,000 litre tank last?"],
  ["leading zero", "A family of 05 uses 40 litres of water per person per day. How many days does a 2000 litre tank last?"],
  ["a fraction of a person", "2.5 people each drink 3 litres a day. How many days will a 30 litre drum last?"],
  ["no one", "0 people each drink 3 litres a day. How many days will a 30 litre drum last?"],
  ["too many to count", "There are 200000 people and each uses 3 litres a day. How many days will a 900000 litre cistern last?"],
  ["four decimals", "5 workers each drink 2.5000 litres a day. How many days will a 100 litre barrel last?"],
  ["grams against kilograms", "A family of 4 eats 500 g of rice per person per day. How many days will a 10 kg bag of rice last?"],
  ["millilitres against litres", "6 people each drink 1500 ml of water a day. How many days will a 90 litre drum last?"],
  ["kilograms against litres", "4 people each drink 2 litres a day. How many days will a 40 kg sack last?"],
  ["another thing stored", "A family of 3 eats 0.5 kg of rice per person per day. How many days will a 30 kg bag of maize last?"],
  ["the store says what, the use does not", "8 people each eat 0.5 kg a day. How many days will a 40 kg bag of beans last?"],
  ["per week", "A family of 5 uses 280 litres of water per person per week. How many days does a 2000 litre tank last?"],
  ["per hour", "A family of 5 uses 2 litres of water per person per hour. How many days does a 2000 litre tank last?"],
  ["weeks asked", "A family of 5 uses 40 litres of water per person per day. How many weeks does a 2000 litre tank last?"],
  ["litres asked", "A family of 5 uses 40 litres of water per person per day. How many litres do they use in 10 days?"],
  ["two tanks", "A family of 5 uses 40 litres of water per person per day. How many days do two 1000 litre tanks last?"],
  ["a full tank", "A family of 5 uses 40 litres of water per person per day. How many days does a full 2000 litre tank last?"],
  ["half full", "A family of 5 uses 40 litres of water per person per day. A 2000 litre tank is half full. How many days will it last?"],
  ["a leak", "A family of 5 uses 40 litres of water per person per day. How many days does a 2000 litre tank last if it leaks 20 litres a day?"],
  ["a second use", "A family of 5 uses 40 litres of water per person per day and 60 litres for the goats. How many days does a 2000 litre tank last?"],
  ["the store each", "A family of 5 uses 40 litres of water per person per day. How many days will 200 litres each last?"],
  ["the rest", "A family of 5 uses 40 litres of water per person per day. How many days will the rest of a 2000 litre tank last?"],
  ["a hyphen", "A family of 5 uses 40 litres of water per person per day. How many days does a 2000-litre tank last?"],
  ["cubic metres", "A family of 5 uses 40 litres of water per person per day. How many days does a 2 cubic metre tank last?"],
  ["tons", "20 cows each eat 10 kg of feed a day. How many days will a 2 ton store last?"],
  ["the store first", "A 2000 litre tank serves a family of 5 who use 40 litres per person per day. How many days will it last?"],
  ["twice a day", "5 people each drink 2 litres twice a day. How many days will a 100 litre drum last?"],
  ["a range", "5 to 6 people each drink 2 litres a day. How many days will a 100 litre drum last?"],
  ["visitors", "A family of 5 and 2 visitors use 40 litres of water per person per day. How many days does a 2000 litre tank last?"],
  ["less", "A family of 5 uses 40 litres less water per person per day. How many days does a 2000 litre tank last?"],
  ["each after the group", "A family of 5 each uses 40 litres of water per day. How many days does a 2000 litre tank last?"],
  ["wasted, not used", "5 people each waste 2 litres a day. How many days will a 100 litre drum last?"],
  ["sold", "5 people each sell 20 litres of milk a day. How many days will a 1000 litre tank last?"],
  ["a condition after", "A family of 5 uses 40 litres of water per person per day. How many days does a 2000 litre tank last? Two of them are away on weekends."],
  ["a correction after", "A family of 5 uses 40 litres of water per person per day. How many days does a 2000 litre tank last? No, they use 50 litres."],
  ["each day", "A family of 5 uses 40 litres of water per person each day. How many days does a 2000 litre tank last?"],
  ["feed (feed-total's word: another card is shown)", "A group of 15 goats eats 1.2 kg of feed per goat per day. How many days will a 90 kg sack of feed last?"],
  ["hay (feed-total's word)", "6 cows each eat 12 kg of hay a day. How many days will a 720 kg stack last?"]
];
// ---- boot the candidate, 1.24.61 and the candidate with AI_SUPPLY_DAYS cut out
var cand = fs.readFileSync(SRC, "utf8");
var MOD = (cand.match(/\n\/\/ MODULE: AI_SUPPLY_DAYS - START[\s\S]*?\/\/ MODULE: AI_SUPPLY_DAYS - END\n/) || [""])[0];
var dropped = MOD ? cand.replace(MOD, "\n") : cand;
fs.writeFileSync(path.join(TMP, "b61.html"), B61);
fs.writeFileSync(path.join(TMP, "dropped.html"), dropped);
fs.writeFileSync(path.join(TMP, "novoice.html"), VE.cut(cand));   // (1.24.67) for D1 alone
var w = T.boot(SRC), wb = T.boot(path.join(TMP, "b61.html")), wd = T.boot(path.join(TMP, "dropped.html")), wv = T.boot(path.join(TMP, "novoice.html"));
setTimeout(async function () {
  var L = w.Lantern, LB = wb.Lantern, LD = wd.Lantern, A = L.assist, AB = LB.assist;
  function J(x) { return JSON.stringify(x); }
  function route(Lx, q) { try { return Lx.catalog.route(q); } catch (e) { return { err: e.message }; } }
  function parse(q) { try { return L.aiSupplyDays && typeof L.aiSupplyDays.parse === "function" ? L.aiSupplyDays.parse(q) : null; } catch (e) { return { err: e.message }; } }
  function shown(q) { return T.ids(L, q).filter(function (x) { return x === "supply-days"; }); }
  function fill(c, v) { var s = String(c.compose); Object.keys(v).forEach(function (k) { s = s.split("{" + k + "}").join(String(v[k])); }); return s; }
  function close(a, b) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)); }
  var cards = (L.assistCards || []).filter(function (c) { return c && c.id === "supply-days"; }), card = cards[0];

  // ---- A3. the second review's supply inputs, by the reviewer's own rule
  var R2 = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1260_cards", "inputs.json"), "utf8"));
  var r2 = { n: 0, right: 0, miss: 0, quiet: 0, wrong: [] };
  R2.forEach(function (it) {
    if (!/^supply/.test(it.kind)) return;
    r2.n++;
    var ids = T.ids(L, it.q), s = shown(it.q);
    if (!s.length) { if (it.want.card) r2.miss++; else r2.quiet++; return; }
    var p = parse(it.q), v = null; try { v = p && p.values && card ? A.run(fill(card, p.values)).value : null; } catch (e) { v = null; }
    if (it.want.value !== null && close(v, it.want.value) && ids[0] === "supply-days" && s.length === 1) r2.right++;
    else r2.wrong.push([it.kind, it.q, v, it.want.value, ids]);
  });
  ok("A3 the second review's " + r2.n + " supply inputs: wrong " + r2.wrong.length + ", right " + r2.right + ", safe misses " + r2.miss + ", rightly quiet " + r2.quiet + " (at least 40 right)", r2.n === 402 && !r2.wrong.length && r2.right >= 40, r2.wrong.slice(0, 5));

  // ---- B. the card's shape
  ok("B1 one card supply-days, slots stored, people, each, line ={stored}/({people}*{each}); Lantern.aiSupplyDays.parse a function", cards.length === 1 && !!card.slots &&
    card.slots.map(function (s) { return s.k; }).join(",") === "stored,people,each" && card.compose === "={stored}/({people}*{each})" &&
    typeof card.when === "function" && !!L.aiSupplyDays && typeof L.aiSupplyDays.parse === "function", card ? [card.slots, card.compose] : cards.length);
  ok("B2 its out says days with no arrow; no digit in its ask, pre or out", !!card && /\bdays?\b/.test(String(card.out)) && !/->|=>|\u2192/.test(String(card.out)) &&
    !/\d/.test(String(card.ask) + String(card.pre) + String(card.out)), card ? [card.ask, card.pre, card.out] : null);
  ok("B3 index: false, and no shelf of its own (route() is 1.24.61's)", !!card && card.index === false && card.shelf === undefined, card ? [card.index, card.shelf] : null);

  // ---- C. route() and SURETY
  var qs = T.questions(L).map(function (it) { return it.q; });
  FAIR.forEach(function (f) { qs.push(f[0]); });
  TRAP.forEach(function (t) { qs.push(t[1]); });
  [path.join(__dirname, "fixtures", "review_1260_cards", "inputs.json"), path.join(__dirname, "fixtures", "review2_1260_cards", "inputs.json")].forEach(function (f) {
    try { JSON.parse(fs.readFileSync(f, "utf8")).forEach(function (it) { if (it && typeof it.q === "string") qs.push(it.q); }); } catch (e) { }
  });
  // (1.24.63) a question AI_DOZENS reads is held by tests/dozen_grammar.js, not here
  function dz(q) { try { return !!(L.aiDozens && L.aiDozens.parse(q)); } catch (e) { return false; } }
  var rBad = [];
  qs.forEach(function (q) { if (!dz(q) && J(route(LB, q)) !== J(route(L, q))) rBad.push([q.slice(0, 90), route(LB, q), route(L, q)]); });
  ok("C1 route() of " + qs.length + " questions (the bench's, both reviews', this test's) is 1.24.61's, key for key", !rBad.length, rBad.slice(0, 3));
  ok("C2 the catalog's SURETY is 1.24.61's (no recalibration)", !!L.catalog && J(L.catalog.surety) === J(LB.catalog.surety));

  // ---- D. the search index
  var S = L.suite, SB = LB.suite;
  function ents(Sx) { return (Sx.entries ? Sx.entries() : []).map(function (e) { return e.kind + "/" + e.id; }); }
  var SV = wv.Lantern.suite;
  ok("D0 for D1: " + VE.said, VE.only(ents(S), ents(SV)), VE.differ(ents(S), ents(SV)));
  ok("D1 the search index holds the same entries as on 1.24.61 (" + ents(SB).length + "), none of them supply-days", J(ents(SV)) === J(ents(SB)) && !ents(SV).some(function (x) { return /supply/.test(x); }), [ents(SV).length, ents(SB).length]);
  function top(Sx, q) { return (Sx.search(q, { max: 10 }) || []).slice(0, 10).map(function (h) { return [h.e.kind, h.e.id, Math.round(h.s * 1e9) / 1e9, h.strong]; }); }
  function sure(Sx, q) { return (Sx.passages(q, q, { detail: true, max: 3, strong: true }) || []).map(function (p) { return p.kind + "/" + p.key; }); }
  // (the lead's check-writer, 2026-12-19: D2 compared the scores with 1.24.61's, and on the merged version of
  // 2026-12-18 they moved, by guide text the six Writer orders add to guide/writer (the words' rarity weights move,
  // up to 0.60 in a score, 5% at most); with all six Writer modules cut out they were 1.24.61's to the ninth decimal,
  // with AI_SUPPLY_DAYS cut out they did not move. So D2 now holds what it was written for: AI_SUPPLY_DAYS moves no
  // search score, the candidate against the same candidate with it cut out (LD, booted above for H1).)
  var SD = LD.suite;
  var sBad = [], pBad = [], bench = T.questions(L).map(function (it) { return it.q; }).concat(FAIR.map(function (f) { return f[0]; }));
  bench.forEach(function (q) {
    if (J(top(S, q)) !== J(top(SD, q))) sBad.push(q.slice(0, 80));
    if (J(sure(SV, q)) !== J(sure(SB, q))) pBad.push(q.slice(0, 80));
  });
  ok("D2 the search scores of " + bench.length + " questions (top ten, to the ninth decimal) are those of the same source with AI_SUPPLY_DAYS cut out", !!MOD && !sBad.length, [!!MOD, sBad.slice(0, 5)]);
  // (1.24.70) the Tile Maker's three entries move one question's passage order by a hair: asked of the page with them cut out too (SV)
  ok("D3 the sure passages of the same questions are 1.24.61's", !pBad.length, pBad.slice(0, 5));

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
      var p = parse(it.q);
      if (p && !p.err) read.push(set + ":" + it.id);
      MODES.forEach(function (m) {
        var a = prompt(LB, it.q, m), b = prompt(L, it.q, m);
        if (p && !p.err) { if (!card || b.indexOf(card.compose) < 0 || b.indexOf(it.q) < 0) eBad.push([set + ":" + it.id, m, "card line not in the prompt"]); }
        else if (h(a) !== h(b) && !dz(it.q)) eBad.push([set + ":" + it.id, m, "prompt moved"]);
      });
    });
  });
  try { L.aiPrompt.setMode("auto"); LB.aiPrompt.setMode("auto"); } catch (e) { }
  ok("E1 the bench questions the grammar reads are a:water-days alone", read.join() === "a:water-days", read);
  ok("E2 every other bench question's prompt (short, full, library) is 1.24.61's; water-days' holds the card's line", !eBad.length, eBad.slice(0, 5));

  // ---- F. the grammar
  var fBad = [];
  for (var i = 0; i < FAIR.length; i++) {
    var f = FAIR[i], q = f[0], want = f[1] / (f[2] * f[3]), m = T.ids(L, q), p = parse(q), line = "", v = null, res = null, asked = [];
    if (card && p && p.values) { line = fill(card, p.values); try { v = A.run(line).value; } catch (e) { v = "THROW"; } }
    var good = J(m) === J(["supply-days"]) && J(T.ids(LB, q)) === "[]" && !!p && !!p.values && Number(p.values.stored) === f[1] && Number(p.values.people) === f[2] &&
      Number(p.values.each) === f[3] && close(v, want) && close(Number(p.expected), want);
    if (good) {
      try { res = await A.solve(q, { lookup: false, call: function (msgs) { asked.push(msgs.map(function (x) { return String(x.content); }).join("\n")); return Promise.resolve(line + "\nANSWER: It lasts {result} days."); } }); } catch (e) { res = { err: e.message }; }
      good = asked.length === 1 && asked[0].indexOf(card.compose) >= 0 && !!res && !!res.run && close(res.run.value, want) && !(res.flags && res.flags.length);
    }
    if (!good) fBad.push([q.slice(0, 90), m, p, line, v, want, res && (res.err || res.rejected || res.rounds)]);
  }
  ok("F1 the " + FAIR.length + " fair questions of this test (no card on 1.24.61) get supply-days alone, filled with their own numbers, and the filled line is taken in one round", !fBad.length, fBad.slice(0, 4));
  var tBad = [];
  TRAP.forEach(function (t) {
    var q = t[1], p = parse(q);
    if (shown(q).length || p !== null || J(T.cards(L, q)) !== J(T.cards(LB, q))) tBad.push([t[0], q.slice(0, 90), T.ids(L, q), T.ids(LB, q), p]);
  });
  ok("F2 the " + TRAP.length + " traps of this test: no supply-days, parse null, the cards as on 1.24.61", !tBad.length, tBad.slice(0, 5));

  // ---- G. the rows the models wrote
  var ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "bench_run_1.24.61_card_rows.json"), "utf8"));
  async function replay(Ax, q, seq) {
    var k = 0, sent = [];
    var r = await Ax.solve(q, { lookup: false, call: function (msgs) { sent.push(String(msgs[msgs.length - 1].content)); var s = seq[Math.min(k, seq.length - 1)]; k++; return Promise.resolve(s); } });
    return { rounds: r.rounds, kind: r.kind || "", value: r.run ? r.run.value : null, need: !!(r.parsed && r.parsed.need), first: sent[0] || "" };
  }
  var gBad = [], gN = 0, wdFirst = [];
  for (var ri = 0; ri < ROWS.runs.length; ri++) {
    var run = ROWS.runs[ri];
    for (var rj = 0; rj < run.rows.length; rj++) {
      var row = run.rows[rj], item = L.aiBench.questions("a").filter(function (x) { return x.id === row.id; })[0];
      if (!item || typeof row.reply !== "string") continue;
      var seq = row.first && row.first !== row.reply ? [row.first, row.reply] : [row.reply];
      var a = await replay(AB, item.q, seq), b = await replay(A, item.q, seq);
      gN++;
      if (a.rounds !== b.rounds || a.kind !== b.kind || J(a.value) !== J(b.value) || a.need !== b.need) gBad.push([run.lantern, run.model, run.mode, row.id, a, b]);
      if (row.id === "water-days") wdFirst.push(!!card && b.first.indexOf(card.compose) >= 0);
    }
  }
  ok("G1 the " + gN + " power-bill and water-days replies of the twelve GitHub runs are read as on 1.24.61 (rounds, kind, value, NEED)", gN >= 24 && !gBad.length, gBad.slice(0, 3));
  ok("G2 water-days' first message holds the card's line (" + wdFirst.length + " replays)", wdFirst.length >= 12 && wdFirst.every(function (x) { return x; }), wdFirst);
  var wq = L.aiBench.questions("a").filter(function (x) { return x.id === "water-days"; })[0], pw = wq ? parse(wq.q) : null, vw = null;
  try { vw = card && pw && pw.values ? A.run(fill(card, pw.values)).value : null; } catch (e) { vw = null; }
  ok("G3 the card's line filled for water-days gives the bench's value", !!wq && close(vw, L.aiBench.expected(wq)), [pw, vw, wq && L.aiBench.expected(wq)]);

  // ---- H. droppability and the classic-script rules
  var dBad = [];
  T.questions(L).forEach(function (it) {
    if (dz(it.q)) return;
    if (J(T.cards(LD, it.q)) !== J(T.cards(LB, it.q)) || J(route(LD, it.q)) !== J(route(LB, it.q)) || h(prompt(LD, it.q, "short")) !== h(prompt(LB, it.q, "short"))) dBad.push(it.id);
  });
  ok("H1 droppable: with AI_SUPPLY_DAYS cut out, every bench question's cards, route and short prompt are 1.24.61's", !!MOD && !dBad.length && !LD.aiSupplyDays, [!!MOD, dBad.slice(0, 5)]);
  var body = MOD.replace(/\/\/[^\n]*/g, "");
  ok("H2 the module: under 10,000 characters, ES5 (no =>, let, const, template literal), ASCII only, Depends and Exports NONE", !!MOD && MOD.length < 10000 &&
    !/=>|\blet\s|\bconst\s|`/.test(body) && !/[^\x00-\x7f]/.test(MOD) && /\/\/ Depends: NONE/.test(MOD) && /\/\/ Exports: NONE/.test(MOD), MOD ? MOD.length : 0);
  function modOf(src, name) { var m = src.match(new RegExp("// MODULE: " + name + " - START[\\s\\S]*?// MODULE: " + name + " - END")); return m ? m[0] : ""; }
  var same = ["AI_ENERGY_COST", "AI_RECIPES", "ASSIST_CORE", "ASSIST_CARDS", "AI_CHECKS", "AI_PROMPT", "SUITE_INDEX", "LIBRARY_CATALOG"].filter(function (n) { return !modOf(B61, n) || modOf(cand, n) !== modOf(B61, n); });
  ok("H3 AI_ENERGY_COST, AI_RECIPES, ASSIST_CORE, ASSIST_CARDS, AI_CHECKS, AI_PROMPT, SUITE_INDEX and LIBRARY_CATALOG are 1.24.61's byte for byte", !same.length, same);
  function named(list) { return (list || []).filter(function (c) { return /supply/i.test(String(c && (c.id || c.name) || "")); }).length; }
  ok("H4 no check, hint or reader of a reply was added for supply-days", named(L.assistChecks) === 0 && named(L.assistRejectHints) === 0 && named(L.aiReplyReaders) === 0);

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { }
  console.log(fails ? fails + " SUPPLY DAYS GRAMMAR FAILURES (" + passes + " passed)" : "ALL SUPPLY DAYS GRAMMAR CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 500);
