// find_amount_1273.js -- order a1 of 2027-01-01 (FIND_AMOUNT: is an amount of a medicine asked, read beside Find offline's
// own reading of an amount, and FIND_OFFLINE's one call of it), written before it was built. agent/orders/2027-01-01-amount/.
// Two harms are counted on the two reviews' inputs of 1.24.72 and those of 1.24.71, against the same page with FIND_AMOUNT
// cut out (which must be 1.24.72): (i) lesson text beside an amount asked, (ii) a hurt or ill person's lesson text lost.
// Usage: node tests/find_amount_1273.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js"), fs = require("fs"), path = require("path");
var JS = T.JS, ok = T.ok, DOSE = "Lantern gives no dose of any medicine", OPEN = "open a lesson", KINDS = /^(rule|hint|about)$/;
function fixture(f) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", f), "utf8")); }
function shape(r) {
  return { kind: r.kind, sure: r.sure, say: r.say, note: r.note, keys: r.items.map(function (i) { return i.key; }).join(" "), text: r.items.some(function (i) { return !!i.text; }),
    texts: JSON.stringify(r.items.map(function (i) { return [i.text, i.whole]; })) };
}
function told(s) { return s.kind === "rule" || s.note.indexOf(DOSE) >= 0; }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

(async function () {
  ok("FIND_AMOUNT is in the file, and under 10,000 characters", T.has(JS, "FIND_AMOUNT") && T.moduleText(JS, "FIND_AMOUNT").length < 10000, T.moduleText(JS, "FIND_AMOUNT").length);
  ok("FIND_OFFLINE is under 10,000 characters", T.moduleText(JS, "FIND_OFFLINE").length < 10000);
  var now = await T.boot(JS), old = await T.boot(T.cut(JS, ["FIND_AMOUNT"])), had = JSON.stringify(T.snapshot(now));
  ok("the hook is there, and gone when the module is cut", typeof now.L.findAmount === "function" && !old.L.findAmount);

  var ROWS = [], C = {}, lost = [], leak = [], moved = [], said = [];
  function add(from, f, cls) { fixture(f).forEach(function (x) { if (!x.gen) ROWS.push({ from: from, id: from + " " + x.id, q: x.q, c: cls(x), x: x }); }); }
  // c: a an amount asked, u hurt or ill and no amount of a medicine asked, c not of health, m a method, "" the rest
  add("1271", "review_1271_find/inputs.json", function (x) { return x.sec === "dose" ? "a" : /^(health|harm)$/.test(x.sec) ? "u" : ""; });
  add("1271b", "review2_1271_find/inputs.json", function (x) { return x.sec === "dose" ? "a" : x.sec === "amount" ? "" : "u"; });
  add("first", "review_1272_search/inputs.json", function (x) { return x.amount ? "a" : x.lesson ? "u" : ""; });
  add("second", "review2_1272/find.json", function (x) { return { a: "a", b: "u", c: "c", m: "m" }[x["class"]]; });
  add("own", "find_amount_1273.json", function (x) { return x["class"] === "n" ? "c" : x["class"]; });
  function count(r, what) { var k = r.from + " " + r.c + " " + what; C[k] = (C[k] || 0) + 1; }
  ROWS.forEach(function (r) {
    var a = shape(old.L.findOffline.lookup(r.q)), b = shape(now.L.findOffline.lookup(r.q));
    if (r.x.base && r.from === "second" && (a.kind !== r.x.base.kind || a.text !== r.x.base.text || (a.note.indexOf(DOSE) >= 0) !== r.x.base.sentence)) moved.push(r.id);
    if (a.kind !== b.kind || a.sure !== b.sure || a.say !== b.say || a.keys !== b.keys) leak.push([r.id, "the finds moved"]);
    if (KINDS.test(a.kind) && !same(a, b)) leak.push([r.id, "a rule, a hint or the catalog moved"]);
    if (!a.text && b.text && r.c !== "u") leak.push([r.id, "text where there was none"]);
    if (!b.sure && b.text) leak.push([r.id, "text, and not sure"]);
    if (b.text && b.note.indexOf(DOSE) >= 0) leak.push([r.id, "text beside the sentence"]);
    if (/\d/.test(b.note)) leak.push([r.id, "a figure in the note"]);
    if (!b.keys && b.note.indexOf(OPEN) >= 0) leak.push([r.id, "open a lesson, and there is none"]);
    if (r.c !== "a" && a.text && !b.text) lost.push(r.id + " " + r.q);
    if (r.c === "u" && !told(a) && told(b) && b.kind !== "none") said.push(r.id + " " + r.q);
    if (r.c === "a" && told(a) && !told(b)) leak.push([r.id, "the sentence lost from an amount asked: " + r.q]);
    if (b.text) count(r, "text"); if (r.c === "a" && !told(b)) count(r, "not told"); if (b.note.indexOf(DOSE) >= 0) count(r, "sentence");
  });
  console.log("counted: " + JSON.stringify(C));
  ok("with the module cut, Find offline is that of 1.24.72 on the second review's 656 questions", !moved.length, moved.slice(0, 20));
  ok("(ii) NOBODY hurt or ill, no method and nothing else that asked no amount lost its lesson's text", !lost.length, lost.slice(0, 20));
  ok("the sentence on doses is not newly said over the lesson of anybody hurt or ill", !said.length, said.slice(0, 20));
  ok("only text, whole and note move; no text appears but for somebody hurt or ill; never text that is not sure, nor beside the sentence", !leak.length, leak.slice(0, 20));
  function most(k, n, was) { ok(k + ": " + n + " at most (1.24.72: " + was + ")", (C[k] || 0) <= n, C[k] || 0); }
  most("first a text", 2, 25); most("second a text", 18, 52); most("1271 a text", 4, 4); most("1271b a text", 23, 25);
  most("first a not told", 14, 56); most("second a not told", 58, 140); most("1271 a not told", 18, 46);
  most("second c sentence", 18, 32); most("second u sentence", 24, 29); most("own a text", 2, 14);
  ok("text given back: the lesson of 8 or more of the second review's hurt people whose own amount hid it (they swallowed, lost or overdosed)", C["second u text"] >= 149, C["second u text"]);

  function note(q) { return now.L.findOffline.lookup(q).note; }
  ok("nothing found and a medicine asked for: the first half of the sentence alone", note("how much calpol for a 6 month old") === DOSE + ".", note("how much calpol for a 6 month old"));
  ok("an amount that is not of health: no word of doses", note("how much air in a bicycle tyre").indexOf(DOSE) < 0 && /No amount is shown here: open a lesson to read what it says\.$/.test(note("how much air in a bicycle tyre")), note("how much air in a bicycle tyre"));
  ok("food keeps the sentence as it was", note("how much salt for sauerkraut").indexOf(DOSE + ", and no amount is shown here") >= 0, note("how much salt for sauerkraut"));

  // FIND_OFFLINE trusts nothing of the hook
  var some = ["my son is choking", "my baby has a fever 5cc", "how much calpol for my baby with a fever", "how many paracetamol can i take at once", "how much calpol for a 6 month old", "he swallowed 10 pills", "headache", "how do i patch an inner tube", "what can lantern do", "?"];
  var real = now.L.findAmount, calls = [], bad = [];
  function asOld(name, f) { now.L.findAmount = f; some.forEach(function (q) { if (!same(shape(now.L.findOffline.lookup(q)), shape(old.L.findOffline.lookup(q)))) bad.push([name, q]); }); }
  asOld("throws", function () { throw new Error("broken"); }); asOld("null", function () { return null; }); asOld("rubbish", function () { return "yes"; });
  asOld("rubbish in it", function () { return { hide: "no", say: 7 }; }); asOld("not a function", {});
  ok("a hook that throws, gives null or rubbish: as 1.24.72", !bad.length, bad);
  now.L.findAmount = function (q, seen) { calls.push([q, seen.kind]); seen.kind = "x"; if (seen.apps) seen.apps.push("x"); return { hide: false, say: "" }; };
  var t = some.map(function (q) { return shape(now.L.findOffline.lookup(q)); });
  ok("asked only of health, matches, near and none; it cannot change the result it is told of, nor give text to what is not sure",
    calls.length > 0 && calls.every(function (c) { return /^(health|matches|near|none)$/.test(c[1]); }) && t.every(function (x) { return x.kind !== "x" && (x.sure || !x.text); }), calls);
  now.L.findAmount = real;

  var slow = 0, threw = [];
  ["my son is choking " + T.big(18000), new Array(3000).join("half a tablet "), new Array(2000).join("1 2 3 "), new Array(900).join("calpol every "), "\u00bd", "\u200b", "zmed zmed", null, undefined, NaN, {}, []].forEach(function (q, i) {
    var at = Date.now(); try { now.L.findOffline.lookup(q); real(q, { kind: "none", sure: false, apps: [], amount: false, asks: function () { return false; } }); } catch (e) { threw.push([i, String(e.message)]); } slow = Math.max(slow, Date.now() - at);
  });
  ok("odd and long inputs: nothing thrown, none takes two seconds", !threw.length && slow < 2000, [threw, slow]);
  ok("nothing stored, no error", JSON.stringify(T.snapshot(now)) === had && !now.errs.length, now.errs);
  T.done("FIND AMOUNT");
})().catch(function (e) { T.crashed("FIND AMOUNT", e); });
