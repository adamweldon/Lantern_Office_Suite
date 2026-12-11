// rows9b_wheel.js -- acceptance checks for order w1 (AI_WHEEL_CHECK): make-power-wheel, the 9B (1.24.52).
// A part named by its quantity's word (Power, Voltage, Current, Resistance) is that letter's part: the bench grade
// counts it, and the misplacement check and the "write the ... part's items as" mend run on it with its own name.
// The 9B's reply is read from tests/fixtures/bench_run_1.24.52_9B.json, not retyped.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "bench_run_1.24.52_9B.json"), "utf8"));
var row = FX.filter(function (r) { return r.id === "make-power-wheel"; })[0];
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
function guard(name, f) { try { f(); } catch (e) { ok(name, false, "threw " + String(e && e.message).slice(0, 200)); } }
var vc = new VirtualConsole(), errs = [];
vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window; w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.eval(js);
var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
setTimeout(function () {
  var L = w.Lantern, act = L.aiAct;
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  var it = item("make-power-wheel"), q = it.q;
  ok("boot clean", errs.length === 0, errs);
  ok("the row is the 9B's four word-named parts", row && row.q === q && /^Power: /m.test(row.reply) && /^Resistance: /m.test(row.reply), row && row.q);
  function build(rep, qq) { return act.build(rep, qq || q); }
  function grade(rep, m) { return L.aiBench.grade(it, rep, { made: m || build(rep) }); }
  var R = row.reply;
  var LET = R.replace(/^Power:/m, "P:").replace(/^Voltage:/m, "V:").replace(/^Current:/m, "I:").replace(/^Resistance:/m, "R:");
  function has(m, s) { return (m.problems || []).indexOf(s) >= 0; }

  // ---- 1. the 9B's reply
  guard("1", function () {
    var m = build(R), g = grade(R, m);
    ok("1 the 9B's wheel: made.ok, no problem", m.ok && m.problems.length === 0, m.problems);
    ok("1 the grade passes", g.pass === true, g.why);
  });
  // ---- 2. I = P / V in the Power part
  guard("2", function () {
    var m = build(R.replace("P = I^2 * R", "I = P / V"));
    ok("2 problems include: \u201cI = P / V\u201d is in the Power part, but it works out I: put it in the Current part", has(m, "\u201cI = P / V\u201d is in the Power part, but it works out I: put it in the Current part"), m.problems);
    ok("2 and it is not ok", !m.ok);
  });
  // ---- 3. P = V * R in the Power part
  guard("3", function () {
    var rep = R.replace("P = V * I", "P = V * R"), m = build(rep), g = grade(rep, m);
    ok("3 problems include the wrong sum", has(m, "\u201cP = V * R\u201d is not right: with P = 36, V = 12, I = 3, R = 4 it gives 48, not 36"), m.problems);
    ok("3 problems include: write the Power part\u2019s items as: P = V * I | P = I^2 * R | P = V^2 / R", has(m, "write the Power part\u2019s items as: P = V * I | P = I^2 * R | P = V^2 / R"), m.problems);
    ok("3 a wrong formula in a word-named part: not ok and the grade fails", !m.ok && g.pass === false, [m.ok, g.pass, g.why]);
    ok("3 the grade says Lantern still questions it (not 'no part for')", /Lantern still questions it/.test(g.why || ""), g.why);
  });
  // ---- 4. letters, "The year", other wheels: as before
  guard("4a", function () {
    var m = build(LET), g = grade(LET, m);
    ok("4 letter-named: ok, no problem, grade passes", m.ok && m.problems.length === 0 && g.pass === true, [m.problems, g.why]);
    var m2 = build(LET.replace("P = V * I", "P = V * R"));
    ok("4 letter-named wrong sum: as today (the sum, and the P part\u2019s items)", JSON.stringify(m2.problems) === JSON.stringify(["\u201cP = V * R\u201d is not right: with P = 36, V = 12, I = 3, R = 4 it gives 48, not 36", "write the P part\u2019s items as: P = V * I | P = I^2 * R | P = V^2 / R"]), m2.problems);
    var m3 = build(LET.replace("P = I^2 * R", "I = P / V"));
    ok("4 letter-named misplaced: as today (twice, and put it in the I part)", JSON.stringify(m3.problems) === JSON.stringify(["\u201cI = P / V\u201d is on the wheel twice: write each item once", "\u201cI = P / V\u201d is in the P part, but it works out I: put it in the I part"]), m3.problems);
    var ideal = L.aiBench.grade(it, it.ideal, { made: build(it.ideal) });
    ok("4 the bench's own ideal still passes", ideal.pass === true, ideal.why);
  });
  guard("4b", function () {
    var year = "MAKE WHEEL: The year\nSpring: March | April | May fill green\nSummer: June | July | August fill red\nAutumn: September | October | November fill orange\nWinter: December | January | February fill blue\nEND";
    var m = build(year, "Draw the wheel of the year");
    ok("4 The year: ok, no problem", m.ok && m.problems.length === 0, m.problems);
    var m2 = build("MAKE WHEEL: Sources\nPower: Wind | Solar | Hydro fill green\nHeat: Coal | Gas | Oil fill red\nEND", "Draw a wheel of energy sources");
    ok("4 Power: Wind | Solar | Hydro: no problem", m2.ok && m2.problems.length === 0, m2.problems);
    var m3 = build("MAKE WHEEL: Mechanics\nPower: P = W / t | P = F * v fill red\nWork: W = F * d | W = P * t fill blue\nEND", "Draw a mechanics wheel of power and work");
    ok("4 a mechanics wheel, P in its own part: no problem", m3.ok && m3.problems.length === 0, m3.problems);
  });
  // ---- P: and Power: in one wheel; longer names; a part named by a letter owns it
  guard("4c", function () {
    var both = LET.replace(/^R:/m, "Power:"); // P: and Power: and V: I: and "Power" in place of R
    var rep = LET + "\nPower: I = P / V | V = P / I fill grey";
    var m = build(rep);
    ok("4 P: and Power: in one wheel: the Power part is given no letter (no 'in the Power part' problem)", (m.problems || []).join("|").indexOf("Power part") < 0, m.problems);
    var pf = LET.replace(/^P:/m, "Power factor:");
    var gpf = grade(pf);
    ok("4 'Power factor' is not the P part: the grade still says no part for P", gpf.pass === false && /no part for P/.test(gpf.why || ""), gpf.why);
    var ca = LET.replace(/^I:/m, "Current affairs:");
    var gca = grade(ca);
    ok("4 'Current affairs' is not the I part: the grade still says no part for I", gca.pass === false && /no part for I/.test(gca.why || ""), gca.why);
  });
  // ---- word names beyond the first: the word and its letter or unit after it
  guard("4d", function () {
    var names = { "Power (P)": "P", "Voltage V": "V", "Current (amps)": "I" };
    var rep = R.replace(/^Power:/m, "Power (P):").replace(/^Voltage:/m, "Voltage V:").replace(/^Current:/m, "Current (amps):");
    var m = build(rep), g = grade(rep, m);
    ok("4 names 'Power (P)', 'Voltage V', 'Current (amps)', 'Resistance': ok and the grade passes", m.ok && g.pass === true, [m.problems, g.why]);
    var rep2 = R.replace(/^Power:/m, "Watts:").replace(/^Voltage:/m, "Potential difference:").replace(/^Current:/m, "Amperes:").replace(/^Resistance:/m, "Ohms:");
    var g2 = grade(rep2);
    ok("4 names Watts / Potential difference / Amperes / Ohms: the grade passes", g2.pass === true, g2.why);
  });
  // ---- recorded replies: letter-named (and every non-word-named) rows keep their pass/fail
  guard("5", function () {
    var dir = path.join(__dirname, "fixtures"), n = 0, np = 0, WORD = /^(Power|Watts?|Voltage|Volts?|Potential|EMF|Current|Amps?|Amperes?|Amperage|Resistance|Ohms?)\b/mi;
    fs.readdirSync(dir).filter(function (f) { return /\.json$/.test(f); }).forEach(function (f) {
      var j; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch (e) { return; }
      (Array.isArray(j) ? j : Array.isArray(j.rows) ? j.rows : []).forEach(function (r) {
        if (!r || r.id !== "make-power-wheel" || !r.reply || WORD.test(r.reply)) return;
        n++; if (grade(r.reply).pass) np++;
      });
    });
    ok("5 recorded replies with no word-named part: " + n + " replayed, " + np + " pass (as before: 55 and 2)", n === 55 && np === 2, [n, np]);
  });
  // ---- the mixed wheel: Power: with V: I: R: is the P part
  guard("6", function () {
    var mix = LET.replace(/^P:/m, "Power:");
    var m = build(mix), g = grade(mix, m);
    ok("6 Power: with V: I: R: counts as the P part: the grade passes", m.ok && g.pass === true, [m.problems, g.why]);
  });
  if (fails) { console.log(fails + " ROWS9B WHEEL CHECKS FAILED (" + passes + " ok)"); process.exit(1); }
  console.log("ALL ROWS9B WHEEL CHECKS PASS"); process.exit(0);
}, 80);
