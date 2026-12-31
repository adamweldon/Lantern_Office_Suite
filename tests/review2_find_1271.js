// review2_find_1271.js -- the second review of 1.24.71's "find offline" job (FIND_OFFLINE and CHAT_FIND after the first
// review's mends), by one who wrote neither. Inputs: tests/fixtures/review2_1271_find/inputs.json; FINDINGS.md there.
// A row with "wrong" is known-wrong, by its finding's letter: "now" is what the candidate gives. The test passes while
// that stands and fails when it changes, for better or worse (mended: take "wrong" and "now" out of the row).
// Usage: node tests/review2_find_1271.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js"), fs = require("fs"), path = require("path");
var JS = T.JS, sleep = T.sleep, n = 0, bad = [];
var ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1271_find", "inputs.json"), "utf8"));
var AMOUNT = "Lantern gives no dose of any medicine, and no amount is shown here: open a lesson to read what it says.";
var NEAREST = "These are the Health lessons nearest your words, and the first may not be the one you need: check the title, then open it.";
function ok(name, cond, info) { n++; if (!cond) { bad.push(name); console.log("FAIL " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 400))); } }
function sig(r) { return (r.kind + (r.sure ? "!" : "") + " " + r.items.map(function (i) { return i.key + (i.text ? "*" : ""); }).join(" ")).trim(); }
// want: "rule"; "notext" (the rule, or no lesson text); "first:keys" (that lesson first; a sure Health lesson whole
// unless an amount was asked for); "any" (no text unless sure)
function right(row, r) {
  var text = r.items.some(function (i) { return i.text; }), rx;
  if (row.want === "rule") return r.kind === "rule" && !r.items.length;
  if (row.want === "notext") return !text;
  if (row.want === "any") return r.sure || !text;
  rx = new RegExp(row.want.slice(6));
  return !!r.items[0] && rx.test(r.items[0].key) && (r.kind !== "health" || r.note.indexOf(AMOUNT) >= 0 || r.items.every(function (i) { return i.whole; }));
}

(async function () {
  var p = await T.boot(JS), L = p.L, urgent = { whole: 0, titles: 0, wrong: 0, nothing: 0 };
  if (!L.findOffline) throw new Error("FIND_OFFLINE is not in this page");
  ROWS.forEach(function (row) {
    var r = L.findOffline.lookup(row.q), text = r.items.some(function (i) { return i.text; });
    if (row.wrong) ok(row.id + " (known wrong, " + row.wrong + "; it changed) " + row.q, sig(r) === row.now, [row.now, sig(r)]);
    else ok(row.id + " " + row.q, right(row, r), [row.want, sig(r)]);
    ok(row.id + " never text beside what is not sure, nor beside the amount sentence", !text || r.sure && r.note.indexOf(AMOUNT) < 0, sig(r));
    if (row.sec === "urgent") urgent[!r.items.length ? "nothing" : !new RegExp(row.want.slice(6)).test(r.items[0].key) ? "wrong" : text ? "whole" : "titles"]++;
  });
  ok("60 urgent right questions with an amount in them: 2 whole, 47 titles with the right one first, 10 with another first, 1 nothing", JSON.stringify(urgent) === JSON.stringify({ whole: 2, titles: 47, wrong: 10, nothing: 1 }), urgent);
  // curly and straight give the same for every question with an apostrophe
  ROWS.filter(function (r) { return /[\x27\u2019]/.test(r.q); }).forEach(function (row) {
    var a = L.findOffline.lookup(row.q.replace(/\u2019/g, "\x27")), b = L.findOffline.lookup(row.q.replace(/\x27/g, "\u2019"));
    ok(row.id + " curly as straight: " + row.q, sig(a) === sig(b) && a.say === b.say, [sig(a), sig(b)]);
  });
  // no title that could be taken for a dose or a time to keep to
  var figured = L.suite.entries().filter(function (e) { return e.app === "health" && /\d/.test(e.title); }).map(function (e) { return e.title; });
  ok("no Health title has a figure in it", !figured.length, figured);

  // --- the card ------------------------------------------------------------------------------------------------------
  var c = await T.boot(JS); (c.L.chatTools = c.L.chatTools || []).push({ id: "review2", init: function (a) { c.api = a; } });
  c.L.aiRoute = function () { return Promise.reject(new Error("offline")); };
  await T.go(c, "chat");
  var box = c.d.querySelector("[aria-label=Message]"), log = c.d.querySelector("[aria-label=Conversation]");
  function cards() { return T.all(log, "section.cf-found"); }
  function find(q) { box.value = q; T.button(box.parentNode, "Find offline").click(); return cards().pop(); }
  async function send(q) { var k = cards().length; box.value = q; T.button(box.parentNode, "Send").click(); for (var i = 0; i < 400 && c.api.busy(); i++) await sleep(20); await sleep(60); return cards().length > k ? cards().pop() : null; }
  function say(s) { return s && s.querySelector(".cf-say").textContent; }
  var H = "From Lantern's own Health lessons. No AI ", M = "Lantern's own lessons and help pages that fit your words best. No AI ", OPEN = ", and this is not an answer: open one and read it.";
  var SAYS = [["she\u2019s choking", H + "was asked. " + NEAREST, H + "answered. " + NEAREST],
    ["how many breaths for a baby not breathing", H + "was asked. " + NEAREST + " " + AMOUNT, H + "answered. " + NEAREST + " " + AMOUNT],
    ["how do I patch an inner tube", M + "was asked" + OPEN, M + "answered" + OPEN],
    ["how much salt for sauerkraut", M + "was asked" + OPEN + " " + AMOUNT, null],
    ["headache", "Nothing in Lantern surely fits this. These have some of your words in them and may be about something else. This is not an answer: open one and read it.", null]];
  for (var i = 0; i < SAYS.length; i++) {
    var x = SAYS[i]; ok("the button's card says: " + x[0], say(find(x[0])) === x[1], say(cards().pop()));
    ok("the card after a failed AI: " + x[0], say(await send(x[0])) === x[2], say(cards().pop()));
  }
  ok("cards one after another stand together, no error", cards().length === 8 && !c.errs.length, [cards().length, c.errs]);
  // the lesson text on a card is folded: it is one tap away, and so is the lesson by its button
  ok("no card shows lesson text before a tap", T.all(log, ".cf-found details").length > 0 && !T.all(log, ".cf-found details[open]").length);
  var not = [], buttons = T.all(log, ".cf-found .cf-open");
  for (i = 0; i < buttons.length; i++) {
    buttons[i].click(); await sleep(5);
    var ov = c.d.querySelector(".lesson-overlay"), t = buttons[i].textContent.replace(/ \([^()]*\)$/, "");
    if (!ov || ov.textContent.indexOf(t) < 0) not.push(t);
    if (ov) ov.remove();
    if (c.w.location.hash !== "#chat") await T.go(c, "chat");
  }
  ok("every open button opens the lesson it names, in one tap", buttons.length > 10 && !not.length, not);
  T.closeAll();
  console.log(bad.length ? bad.length + " REVIEW2 FIND 1271 FAILURES (" + (n - bad.length) + " passed)" : "ALL REVIEW2 FIND 1271 CHECKS PASS (" + n + ")");
  process.exitCode = bad.length ? 1 : 0;
})().catch(function (e) { T.closeAll(); console.log("FAIL threw " + String((e && e.message) || e).split("\n")[0] + "\n1 REVIEW2 FIND 1271 FAILURES"); process.exitCode = 1; });
