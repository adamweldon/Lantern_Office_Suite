// cards_boot_1259.js -- the shared start of the five tests of 2026-12-16 (orders e1, d1, s1, t1, h1): Lantern's
// classic script in jsdom (tests/cards_boot.js's boot), and the guard they keep: every bench question of sets A and B
// held against the cards Lantern.assist.match gave it on the untouched 1.24.59
// (tests/fixtures/cards_match_1.24.59.json), with each card's line.
//   node tests/cards_boot_1259.js --record [inner html]   writes that fixture from the tree given (done once, on the
//                                                          untouched 1.24.59; never again: it is the baseline)
"use strict";
var T = require("./cards_boot.js");
var fs = require("fs"), path = require("path");
var BASE = path.join(__dirname, "fixtures", "cards_match_1.24.59.json");
exports.boot = T.boot;
// cards(L, q) -> [{id, compose}] as A.match gives them
exports.cards = function (L, q) {
  try { return L.assist.match(q).map(function (c) { return { id: String(c.id), compose: String(c.compose || "") }; }); }
  catch (e) { return [{ id: "THROW " + e.message, compose: "" }]; }
};
exports.ids = function (L, q) { return exports.cards(L, q).map(function (c) { return c.id; }); };
exports.questions = function (L) {
  return L.aiBench.questions("a").concat(L.aiBench.questions("b")).filter(function (it) { return it && typeof it.q === "string"; });
};
exports.base = function () { return JSON.parse(fs.readFileSync(BASE, "utf8")); };
// guard(L, judge) -> {n, bad: [[id, was, is, why]], moved: [id]}: judge(question, was, is) returns "" when a difference
// is allowed, or why it is not; a question whose cards and lines are the same as on 1.24.59 is never asked about
exports.guard = function (L, judge) {
  var base = exports.base(), bad = [], moved = [], n = 0;
  exports.questions(L).forEach(function (it) {
    if (!(it.id in base)) return;
    n++;
    var was = base[it.id], is = exports.cards(L, it.q);
    if (JSON.stringify(was) === JSON.stringify(is)) return;
    moved.push(it.id);
    var why = judge(it.q, was, is);
    if (why) bad.push([it.id, was.map(function (c) { return c.id; }), is.map(function (c) { return c.id + " " + c.compose; }), why]);
  });
  return { n: n, bad: bad, moved: moved };
};
if (require.main === module && process.argv.indexOf("--record") >= 0) {
  var src = process.argv.filter(function (a, i) { return i > 1 && a !== "--record"; })[0];
  var w = T.boot(src);
  setTimeout(function () {
    var L = w.Lantern, out = {};
    exports.questions(L).forEach(function (it) { out[it.id] = exports.cards(L, it.q); });
    fs.writeFileSync(BASE, JSON.stringify(out, null, 0).replace(/\],"/g, "],\n\"") + "\n");
    console.log("recorded " + Object.keys(out).length + " bench questions' cards to " + BASE);
    process.exit(0);
  }, 300);
}
