// question_say.js -- order q1 of the two messages (2026-12-12, agent/orders/2026-12-12-messages/spec.md).
// Where Lantern questions a formula ONLY for a number that is not in the question, what it sends back to the model
// is the model lab's wording B (agent/LAB.md, L6 (d); Adam, 2026-12-12, agent/FOCUS.md):
//   Lantern asks: the formula uses N, which is not in the question. How do we know it is right? Work it out with
//   Lantern's functions if you can.
//   If the question does not give a number you need, reply NEED: <what is missing>.
//   Otherwise reply again with = lines and the ANSWER line only.
// In the lab's test (the 9B and the 4B on 1.24.55) the words as they were kept 2 of 48 right replies and wording B 16,
// and all 57 made-up numbers still came back as a NEED. Any other doubt, alone or beside this one, is sent as before.
// The rows are the 4B's own of Adam's run of set A on 1.24.55 (tests/fixtures/questioned_number_1255_4b.json).
// Usage: node tests/question_say.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "questioned_number_1255_4b.json"), "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 1500)); } }

var NEED = "If the question does not give a number you need, reply NEED: <what is missing>.";
var OLD_END = "\n" + NEED + "\nOtherwise reply again with corrected = lines and the ANSWER line only.";
function wordingB(n, many) {
  return "Lantern asks: the formula uses " + n + ", which " + (many ? "are" : "is") + " not in the question. How do we know " + (many ? "they are" : "it is") +
    " right? Work it out with Lantern's functions if you can.\n" + NEED + "\nOtherwise reply again with = lines and the ANSWER line only.";
}
var ONE = "the formula uses 800, which is not in the question; if the person did not give it, ask with NEED";
var TWO = "the formula uses 75, 12.8, which are not in the question; if the person did not give them, ask with NEED";
var INPUT = "RUNTIME is given 10 for Wh, which is not in the question; if the person did not give it, ask with NEED";
var INPUTS = "FEEDKG is given 2 for animals, and FEEDKG is given 800 for grams_per_animal_per_day, which are not in the question; if the person did not give them, ask with NEED";
var UNUSED = "=5*40 (200) is worked out but never used afterwards (ANS is only the line just before; ANS1, ANS2 name earlier lines); check the arithmetic";
var PASSAGES = "the formula uses 800, which is not in the question or the passages; if the person did not give it, ask with NEED";

B.boot(process.argv[2]).then(async function (X) {
  var L = X.L, A = L.assist, C = L.CHAT, say = L.aiQuestionSay;
  function row(id) { return FX.rows.filter(function (r) { return r.id === id; })[0]; }
  ok("boot clean", X.errs.length === 0, X.errs);
  ok("Lantern.aiQuestionSay is a function", typeof say === "function");
  function s(d, o) { try { return typeof say === "function" ? say(d, o) : undefined; } catch (e) { return "threw " + e.message; } }

  // ---- the hook alone ------------------------------------------------------------------------------------------------
  ok("one number: wording B, word for word", s([ONE]) === wordingB("800", false), s([ONE]));
  ok("two numbers of one doubt: they, are", s([TWO]) === wordingB("75, 12.8", true), s([TWO]));
  ok("a function's input that is not in the question (the 4B's need-battery): the number alone", s([INPUT]) === wordingB("10", false), s([INPUT]));
  ok("two inputs", s([INPUTS]) === wordingB("2, 800", true), s([INPUTS]));
  ok("both kinds together (the 4B's need-goats): each number once, in the order met", s([INPUTS, ONE]) === wordingB("2, 800", true), s([INPUTS, ONE]));
  ok("another doubt beside it (the 4B's water-days): not this message", s([UNUSED, ONE]) === null, s([UNUSED, ONE]));
  ok("another doubt alone: not this message", s([UNUSED]) === null && s(["a height is used as a radius"]) === null);
  ok("with the library's passages in front of the model: not this message (their closing lines are others)", s([ONE], { sources: true }) === null && s([PASSAGES], { sources: true }) === null && s([PASSAGES]) === null, [s([ONE], { sources: true }), s([PASSAGES])]);
  ok("nothing, or not a list of doubts: null, and nothing thrown", s([]) === null && s(null) === null && s(undefined) === null && s([null]) === null && s([""]) === null && s(42) === null, [s([]), s(null), s(undefined), s([null]), s([""]), s(42)]);
  ok("a doubt that only quotes the words is not one: read whole or not at all", s(["the note says “the formula uses 5, which is not in the question”"]) === null && s([ONE + " and more"]) === null, [s([ONE + " and more"])]);
  ok("nothing of the reason is lost for the person: the hook changes no doubt", (function () { var d = [ONE]; s(d); return d.length === 1 && d[0] === ONE; })());

  // ---- through Lantern.assist.solve: the 4B's three rows as written ----------------------------------------------------
  async function solve(q, replies) {
    var asked = [], i = 0, res;
    try { res = await A.solve(q, { call: function (msgs) { asked.push(msgs[msgs.length - 1].content); return Promise.resolve(replies[Math.min(i++, replies.length - 1)]); } }); } catch (e) { res = { err: e.message }; }
    return { res: res, asked: asked };
  }
  var nb = row("need-battery"), r1 = await solve(nb.q, [nb.first, nb.reply]);
  ok("need-battery: the fixture is the row (RUNTIME given 10, questioned, the NEED that is right)", /^=RUNTIME\(10,60\)/.test(nb.first) && nb.rejected === INPUT && /^NEED:/.test(nb.reply) && nb.pass === true);
  ok("need-battery: sent wording B, and nothing else", r1.asked.length === 2 && r1.asked[1] === wordingB("10", false), r1.asked[1]);
  ok("need-battery: the reason kept for the person is the doubt as it was", r1.res && r1.res.rejected === INPUT, r1.res && r1.res.rejected);
  var ng = row("need-goats"), r2 = await solve(ng.q, [ng.first, ng.reply]);
  ok("need-goats: sent wording B for 2 and 800", r2.asked.length === 2 && r2.asked[1] === wordingB("2, 800", true), r2.asked[1]);
  var wd = row("water-days"), r3 = await solve(wd.q, [wd.first, wd.reply]);
  ok("water-days: three doubts, one of them the number: sent as it was in 1.24.55", r3.asked.length === 2 && r3.asked[1] === "Lantern questioned that: " + wd.rejected + "." + OLD_END, r3.asked[1]);
  var r4 = await solve("A 12 V battery drives a 4 ohm load. What current flows, in amps?", ["=AMPS(12,4)\nANSWER: {result} A"]);
  ok("a right reply is not questioned, and nothing is sent", r4.asked.length === 1, r4.asked.slice(1));
  var r5 = await solve("How much does a 70 kg person weigh on the Moon, in newtons?", ["=WEIGHT(70,1.623)\nANSWER: {result} N", "=WEIGHT(70,PLANET(\"Moon\",\"g\"))\nANSWER: {result} N"]);
  ok("a planet\u2019s figure typed as a number (the Moon\u2019s 1.623) is one number not in the question: wording B", r5.asked[1] === wordingB("1.623", false), r5.asked[1]);

  // ---- through Chat: the same first sentence; the NEED line as Chat already says it ------------------------------------
  X.replies.length = 0; X.calls.length = 0;
  X.replies.push("=75*12.8/60\nANSWER: About {result} hours.", "NEED: How many amp-hours is your battery?");
  var t = null; try { t = await C.turn([], "How long will my battery last running a 60 W lamp?", {}, {}); } catch (e) { t = { err: e.message }; }
  var lastOf = function (b) { var m = b && b.messages && b.messages[b.messages.length - 1]; return m ? (typeof m.content === "string" ? m.content : m.content.map(function (x) { return x.text || ""; }).join("")) : ""; };
  var sent = X.calls.map(lastOf).filter(function (x) { return /the formula uses 75, 12\.8/.test(x); })[0] || "";
  var own = L.chatOwn && typeof L.chatOwn.rewrite === "function" ? L.chatOwn.rewrite(NEED) : NEED;
  ok("Chat: the question is sent in wording B", sent.indexOf("Lantern asks: the formula uses 75, 12.8, which are not in the question. How do we know they are right? Work it out with Lantern's functions if you can.\n") === 0, sent);
  ok("Chat: then the NEED line as Chat says it, and the closing line", sent === wordingB("75, 12.8", true).replace(NEED, own), sent);
  ok("Chat: the person is still told the reason as it was", t && (t.notes || []).some(function (n) { return /Lantern questioned this: the formula uses 75, 12\.8, which are not in the question/.test(n); }), t && t.notes);

  console.log(passes + " passed, " + fails + " failed");
  console.log(fails ? "QUESTION SAY CHECKS FAILED" : "ALL QUESTION SAY CHECKS PASS");
  process.exit(fails ? 1 : 0);
}).catch(function (e) { console.log("FAIL threw", e && e.stack || e); console.log("QUESTION SAY CHECKS FAILED"); process.exit(1); });
