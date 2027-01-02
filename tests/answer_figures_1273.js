// answer_figures_1273.js -- order m2 of 2027-01-01 (ANSWER_FIGURES: the number put into an answer's sentence keeps its whole
// figures: 7 dozen bricks at 1234 each cost 103656, not 103660), written before it was built.
// agent/orders/2027-01-01-mends/RULING.md. "hold" rows are right today and must stay so. No AI is asked.
// Usage: node tests/answer_figures_1273.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, check = T.check;
var LABEL = "ANSWER FIGURES";
function rows(L, list) { return list.filter(function (r) { return L.assist.fmtResult(r[0]) !== r[1]; }).map(function (r) { return [r[0], L.assist.fmtResult(r[0]), r[1]]; }); }

(async function () {
  await check("a whole number is shown whole", async function () {
    var p = await T.boot(JS), bad = rows(p.L, [[103656, "103656"], [173097, "173097"], [-103656, "-103656"], [299792458, "299792458"], [123456789012, "123456789012"], [1234567, "1234567"], [999999, "999999"]]); return [!bad.length, bad];
  });
  await check("a number that ends within two decimals keeps them, also when the sum left a crumb of the computer's own", async function () {
    var p = await T.boot(JS), bad = rows(p.L, [[13657.8, "13657.8"], [1234.56, "1234.56"], [61252.15, "61252.15"], [-1234.56, "-1234.56"], [1034.56 + 200, "1234.56"], [4115.2 * 3, "12345.6"], [1234567.89, "1234567.89"]]); return [!bad.length, bad];
  });
  await check("a number that does not end, from 100000 up, is the nearest whole one", async function () {
    var p = await T.boot(JS), bad = rows(p.L, [[1e6 / 7, "142857"], [-1e6 / 7, "-142857"], [Math.PI * 1e7, "31415927"], [351234.5678, "351235"]]); return [!bad.length, bad];
  });
  await check("hold: every other number is as on 1.24.72: five figures", async function () {
    var p = await T.boot(JS), bad = rows(p.L, [[0, "0"], [6, "6"], [1 / 3, "0.33333"], [2.5, "2.5"], [999.999, "1000"], [987.654, "987.65"], [1000 * Math.PI, "3141.6"], [1e5 / 7, "14286"], [11186.0437, "11186"], [1234.567, "1234.6"],
      [5000, "5000"], [1e12, "1000000000000"], [1.23456789e12, "1234600000000"], [5.97219e24, "5.9722e+24"], [1.23456789e-7, "1.2346e-7"], ["12.345678", "12.346"], ["103656", "103660"]]);
    return [!bad.length, bad];
  });
  await check("the sentence a person reads: {result}, {ANS1} and {ANS}", async function () {
    var p = await T.boot(JS), A = p.L.assist, r = A.run("=1234*7*12"), s = A.run("=1234*7*12\n=ANS+13657.8"), out = [A.finalAnswer("The cost is {result}.", r.value, r.steps).text, A.finalAnswer("First {ANS1}, then {ANS}.", s.value, s.steps).text];
    return [out.join("|") === "The cost is 103656.|First 103656, then 117313.8.", out];
  });
  await check("hold: a number the AI typed in its sentence, a word and nothing computed are read as before", async function () {
    var p = await T.boot(JS), b = await T.boot(T.cut(JS, ["ANSWER_FIGURES"])), f = function (L) { var A = L.assist; return JSON.stringify([A.finalAnswer("It costs 103656.", 103656), A.finalAnswer("It costs 99.", 103656), A.finalAnswer("It is {result}.", "cba"), A.finalAnswer("It is {result}.", null), A.finalAnswer("It is {result}.", Infinity)]); };
    return [f(p.L) === f(b.L), [f(p.L), f(b.L)]];
  });
  await check("the module is in the file, after ASSIST_CORE; cut out, the page loads and shows what 1.24.72 did", async function () {
    var b = await T.boot(T.cut(JS, ["ANSWER_FIGURES"])); return [T.has(JS, "ANSWER_FIGURES") && JS.indexOf("MODULE: ANSWER_FIGURES - START") > JS.indexOf("MODULE: ASSIST_CORE - END") && !b.errs.length && b.L.assist.fmtResult(103656) === "103660", [T.has(JS, "ANSWER_FIGURES"), b.errs, b.L.assist.fmtResult(103656)]];
  });
  await check("with no ASSIST_CORE or no fmtResult it does nothing and throws nothing", async function () {
    var m = T.moduleText(JS, "ANSWER_FIGURES"), bad = []; [{}, { Lantern: {} }, { Lantern: { assist: {} } }, { Lantern: { assist: { fmtResult: function (v) { return "x"; } } } }].forEach(function (w, i) { try { new Function("window", "Lantern", m)(w, w.Lantern); } catch (e) { bad.push([i, String(e)]); } });
    return [!!m && !bad.length, [m.length, bad]];
  });
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
