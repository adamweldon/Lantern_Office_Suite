// solve_again_1271.js -- order c3 of 2026-12-30 (DRILL: the tenth answer is told right or wrong; ENGINEERING: the Ohm's
// law card can be solved again), written before it was built. agent/orders/2026-12-30-find/. "hold" rows are right today.
// Usage: node tests/solve_again_1271.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, check = T.check, boot = T.boot, all = T.all, type = T.type;
var LABEL = "SOLVE AGAIN";
var NOPE = "These two give no answer: look for a zero or a minus sign.";

async function drill() {
  var p = await boot(JS); await T.go(p, "drill");
  var m = p.d.querySelector("main"), a = m.querySelector("[aria-label='Your answer']");
  p.a = a; p.btn = a.parentNode.querySelector("button"); p.q = m.querySelector(".qbig");
  p.right = function () { var x = /^(\d+) (.) (\d+)/.exec(p.q.textContent), o = x[2].charCodeAt(0); return o === 43 ? +x[1] + +x[3] : o === 0x2212 ? x[1] - x[3] : o === 0xd7 ? x[1] * x[3] : x[1] / x[3]; };
  p.answer = function (v) { a.value = String(v); p.btn.click(); };
  p.said = function () { return a.parentNode.nextElementSibling.textContent; };
  p.stats = function () { return m.querySelector(".tstats").textContent; };
  p.round = function (last) { for (var i = 0; i < 9; i++) p.answer(p.right()); p.want = p.right(); p.lastq = p.q.textContent; p.answer(last === undefined ? p.want : last); };
  p.enter = function () { var e = p.d.createEvent("Event"); e.initEvent("keydown", true, true); e.key = "Enter"; a.dispatchEvent(e); };
  return p;
}
async function ohm() {
  var p = await boot(JS); await T.go(p, "engineering");
  function g(l) { return p.d.querySelector("[aria-label=" + l + "]"); }
  p.f = [g("Voltage"), g("Current"), g("Resistance"), g("Power")];
  p.card = p.f[0].parentNode.parentNode; p.solve = T.button(p.card, "Solve"); p.out = function () { return p.card.querySelector(".physresult").textContent; };
  p.vals = function () { return p.f.map(function (x) { return x.value; }); };
  p.put = function (v) { v.forEach(function (x, i) { if (x !== null) type(p, p.f[i], x); }); };
  return p;
}

(async function () {
  await check("Drill: a wrong tenth answer is still told, with the right one, beside the round's words", async function () {
    var p = await drill(); p.round(-99); var t = p.said();
    return [t.indexOf("Not quite") === 0 && t.indexOf(p.lastq.replace("?", p.want)) > 0 && t.indexOf("Well done!") > 0, t];
  });
  await check("Drill: a right tenth answer too", async function () { var p = await drill(); p.round(); var t = p.said(); return [/^Correct! Perfect! New best!$/.test(t), t]; });
  await check("Drill: at the end the button says Play again and starts a round; a round ended twice counts nothing twice", async function () {
    var p = await drill(); p.round(); var end = [p.btn.textContent, p.q.textContent, p.a.disabled]; p.btn.click();
    return [end.join() === "Play again,10 / 10,true" && p.btn.textContent === "Check" && p.a.disabled === false && p.said() === "" && /Question 1 of 10Score: 0/.test(p.stats()), [end, p.btn.textContent, p.stats()]];
  });
  await check("Drill: at the end the counters say Round complete and the score with the last answer in it", async function () { var p = await drill(); p.round(); return [/^Round completeScore: 10Best: 10\/10$/.test(p.stats()), p.stats()]; });
  await check("Drill: Restart and another operation in the middle and at the end begin at question 1, the box open", async function () {
    var p = await drill(), r = []; p.answer(p.right()); T.button(p.d, "Restart").click(); r.push(p.stats()); p.round(); T.button(p.d, "Restart").click(); r.push(p.stats(), p.a.disabled, p.btn.textContent);
    return [/Question 1 of 10Score: 0/.test(r[0]) && /Question 1 of 10Score: 0/.test(r[1]) && r[2] === false && r[3] === "Check", r];
  });
  await check("hold: Drill: Enter answers, an empty box does nothing, the best score is kept", async function () {
    var p = await drill(); p.btn.click(); var a = p.stats(); p.a.value = String(p.right()); p.enter(); var b = p.stats(); for (var i = 0; i < 9; i++) p.answer(p.right());
    return [/Question 1 of 10/.test(a) && /Question 2 of 10Score: 1/.test(b) && T.disk(p, "drill.best")["+1"] === 10, [a, b]];
  });

  await check("Ohm: what was typed stays as typed; what was worked out is filled in", async function () { var p = await ohm(); p.put(["1.23456", null, "4", null]); p.solve.click(); return [p.vals().join() === "1.23456,0.309,4,0.381" && p.out() === "1.235 V \u00b7 0.309 A \u00b7 4 \u03a9 \u00b7 0.381 W", [p.vals(), p.out()]]; });
  await check("Ohm: change one box and Solve again: worked out from the two that were typed", async function () {
    var p = await ohm(); p.put(["12", null, "4", null]); p.solve.click(); type(p, p.f[0], "24"); var mid = p.vals().join("|") + p.out(); p.solve.click();
    return [mid === "24||4|" && p.vals().join() === "24,6,4,144", [mid, p.vals()]];
  });
  await check("Ohm: Solve pressed twice says the same", async function () { var p = await ohm(); p.put([null, "2", null, "10"]); p.solve.click(); var a = p.vals().join() + p.out(); p.solve.click(); return [p.vals().join() + p.out() === a && p.vals().join() === "5,2,2.5,10", [a, p.vals(), p.out()]]; });
  await check("Ohm: a worked-out box typed over is the person's: with two others typed it asks for exactly two", async function () { var p = await ohm(); p.put(["12", null, "4", null]); p.solve.click(); type(p, p.f[1], "5"); p.solve.click(); return [p.vals().join("|") === "12|5|4|" && p.out() === "Fill exactly two boxes.", [p.vals(), p.out()]]; });
  await check("Ohm: Clear empties the four boxes and the result", async function () { var p = await ohm(); p.put(["12", null, "4", null]); p.solve.click(); T.button(p.card, "Clear").click(); return [p.vals().join("") === "" && p.out() === "", [p.vals(), p.out()]]; });
  await check("Ohm: Enter in a box solves", async function () { var p = await ohm(); p.put(["12", null, "4", null]); var e = p.d.createEvent("Event"); e.initEvent("keydown", true, true); e.key = "Enter"; p.f[2].dispatchEvent(e); return [p.vals().join() === "12,3,4,36", p.vals()]; });
  await check("Ohm: two numbers with no answer are said to have none, and nothing is filled in", async function () {
    var p = await ohm(), bad = []; [["12", "0", null, null], [null, null, "4", "-9"], ["0", null, null, "5"], [null, null, "0", "9"], ["12", null, "0", null]].forEach(function (v) { p.put(["", "", "", ""]); p.put(v); p.solve.click(); if (p.out() !== NOPE || p.vals().filter(Boolean).length !== 2) bad.push([v, p.vals(), p.out()]); });
    return [!bad.length, bad];
  });
  await check("hold: Ohm: each pair of the four gives the same circuit", async function () {
    var p = await ohm(), w = ["12", "3", "4", "36"], bad = []; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) { p.put(["", "", "", ""]); type(p, p.f[i], w[i]); type(p, p.f[j], w[j]); p.solve.click(); if (p.vals().join() !== w.join() || p.out() !== "12 V \u00b7 3 A \u00b7 4 \u03a9 \u00b7 36 W") bad.push([i, j, p.vals(), p.out()]); }
    return [!bad.length, bad];
  });
  await check("hold: 0 V with a resistance is no current and no power; the resistor list is as it was", async function () {
    var p = await ohm(); p.put(["0", null, "4", null]); p.solve.click(); var a = p.out(), i = p.d.querySelector("[aria-label='Resistor values']"); type(p, i, "100, 220"); var o = i.parentNode.parentNode.querySelector(".physresult"), b = o.textContent; type(p, i, "4.7k, 220");
    return [a === "0 V \u00b7 0 A \u00b7 4 \u03a9 \u00b7 0 W" && b === "Series: 320 \u03a9 \u00b7 Parallel: 68.75 \u03a9" && o.textContent.indexOf("Cannot read") === 0, [a, b]];
  });
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
