// calc_tools_1264.js -- the acceptance check of order t1 (2026-12-20, the calculation fixes of 1.25.0 brought in as
// reviewed orders: agent/orders/2026-12-20-calc/PLAN.md). Three tiles' small calculators, driven as a person does:
//   COMMUNITY ("Meeting: quorum & votes"): the fractions were stored as 0.3334 and 0.6667, and 1e-9 was added before
//     rounding up, so a third of 3 members was 2 (it is 1), two thirds of 3 was 3 (it is 2), two thirds of 300 was 201
//     (it is 200), and a two-thirds vote of 3 present needed 3 (it needs 2). "At least a third" is ceil(n/3) and "at
//     least two thirds" ceil(2n/3), worked in whole numbers. More present than there are members is not "quorum met".
//     The "half" quorum is HELD as 1.24.63 gives it (for 10 members, 6): whether "half" means at least half (5) or a
//     majority (6) is Adam's (PLAN.md, ASK).
//   MIND ("Is the alarm real?"): with nobody testing positive (none have it and no false alarms) the tile said
//     "0% chance a positive result is real"; there are no positive results, so there is no such percentage.
//   ENGINEERING ("Resistors: series & parallel"): each entry was read with parseFloat and anything not above 0 dropped
//     without a word, so "4.7k, 220" was worked as 4.7 and 220 ohms (series 224.7) and "100, -50" as 100 alone. An entry
//     that is not a plain positive number gives no series or parallel figure.
// Expected values: whole-number arithmetic (Python: -(-n // 3), -(-2 * n // 3)), and 1/(1/a + 1/b + ...) by fractions.
// Runs on src/lantern.inner.html, or the file given as the first argument, or LANTERN_SRC.
// Ends "ALL CALC TOOLS 1264 CHECKS PASS" (exit 0), else "<n> CALC TOOLS 1264 FAILURES" (exit 1).
"use strict";
var path = require("path");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var w = T.boot(SRC), d = w.document;
var fails = 0, passes = 0, faultsFailed = 0;
function row(kind, name, ok, info) {
  if (ok) { passes++; console.log("ok   [" + kind + "] " + name); }
  else { fails++; if (kind === "fault") faultsFailed++; console.log("FAIL [" + kind + "] " + name + "  " + info); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function fire(el, t) { var e = d.createEvent("Event"); e.initEvent(t, true, true); el.dispatchEvent(e); }
function go(h) { w.location.hash = h; fire(w, "hashchange"); }
function q(label) { return d.querySelector("[aria-label=\x22" + label + "\x22]"); }
function cardOf(el) { while (el && !(el.classList && el.classList.contains("convbox"))) el = el.parentNode; return el; }
function set(el, v) { el.value = v; fire(el, "input"); fire(el, "change"); }
function pick(sel, textRe) {
  var o = Array.prototype.slice.call(sel.options).filter(function (x) { return textRe.test(x.textContent); })[0];
  if (o) { sel.value = o.value; fire(sel, "change"); }
  return !!o;
}
function ceilDiv(a, b) { return Math.floor((a + b - 1) / b); }
setTimeout(async function () {
  // --- COMMUNITY ---
  go("civics"); await sleep(80);
  var mem = q("Total members"), pres = q("Members present"), quo = q("Quorum"), pass = q("To pass");
  if (!mem || !pres || !quo || !pass) row("fault", "the quorum card is there", false, "boxes missing");
  else {
    var card = cardOf(mem);
    function text() { return card.textContent; }
    function quorumShown() { var m = text().match(/Quorum:\s*(\d+)\s+of\s+(\d+)/); return m ? +m[1] : NaN; }
    function votesShown() { var m = text().match(/(\d+)\s+yes\s+votes?/); return m ? +m[1] : NaN; }
    // quorum: [kind, rule label, members, expected]
    var QR = [["fault", /third/i, 3, ceilDiv(3, 3)], ["fault", /third/i, 6, ceilDiv(6, 3)], ["fault", /third/i, 300, ceilDiv(300, 3)],
      ["fault", /two thirds/i, 3, ceilDiv(6, 3)], ["fault", /two thirds/i, 6, ceilDiv(12, 3)], ["fault", /two thirds/i, 300, ceilDiv(600, 3)],
      ["guard", /third/i, 10, ceilDiv(10, 3)], ["guard", /two thirds/i, 10, ceilDiv(20, 3)], ["guard", /third/i, 7, ceilDiv(7, 3)],
      ["hold", /half/i, 10, 6], ["hold", /half/i, 11, 6], ["hold", /half/i, 4, 3]];
    set(pres, "");
    for (var i = 0; i < QR.length; i++) {
      var r = QR[i];
      // "one third" and "two thirds" both match /third/: choose the one meant
      var re = r[1].source === "third" ? /one third/i : r[1];
      pick(quo, re); set(mem, String(r[2])); await sleep(5);
      row(r[0], "quorum " + re.source + " of " + r[2] + " members is " + r[3], quorumShown() === r[3], "shown ...".concat(JSON.stringify(text().slice(-200))));
    }
    // votes to pass, with everyone present: [kind, pass label, members, present, expected yes votes]
    pick(quo, /one third/i);
    var VR = [["fault", /two-thirds/i, 3, 3, ceilDiv(6, 3)], ["fault", /two-thirds/i, 6, 6, ceilDiv(12, 3)], ["fault", /two-thirds/i, 30, 30, 20],
      ["guard", /two-thirds/i, 10, 10, ceilDiv(20, 3)], ["guard", /two-thirds/i, 10, 7, ceilDiv(14, 3)], ["guard", /simple/i, 10, 10, 6], ["guard", /simple/i, 9, 9, 5],
      ["guard", /everyone/i, 8, 8, 8]];
    for (var j = 0; j < VR.length; j++) {
      var v = VR[j]; pick(pass, v[1]); set(mem, String(v[2])); set(pres, String(v[3])); await sleep(5);
      row(v[0], v[1].source + " vote of " + v[3] + " present needs " + v[4], votesShown() === v[4], "shown ...".concat(JSON.stringify(text().slice(-220))));
    }
    pick(pass, /simple/i); set(mem, "10"); set(pres, "12"); await sleep(5);
    row("fault", "12 present of 10 members is not \"quorum met\"", !/quorum met/i.test(text()), "shown ...".concat(JSON.stringify(text().slice(-220))));
    set(pres, "4"); await sleep(5);
    row("guard", "4 present of 10, a third needed: quorum met", /quorum met/i.test(text()), "shown ...".concat(JSON.stringify(text().slice(-220))));
  }
  // --- MIND ---
  go("mind"); await sleep(80);
  var prev = q("How many out of 1000 truly have it"), sens = q("Percent of true cases the test catches"), fpr = q("Percent of healthy people wrongly flagged");
  if (!prev || !sens || !fpr) row("fault", "the test-result card is there", false, "boxes missing");
  else {
    var mc = cardOf(prev);
    function pct() { var m = mc.textContent.match(/(\d+(?:\.\d+)?)%\s+chance/); return m ? Number(m[1]) : null; }
    set(prev, "0"); set(sens, "90"); set(fpr, "0"); await sleep(5);
    row("fault", "none have it and no false alarms: no percentage", pct() === null, "shown ...".concat(JSON.stringify(mc.textContent.slice(-200))));
    set(prev, "1000"); set(sens, "0"); set(fpr, "10"); await sleep(5);
    row("fault", "all have it and the test catches none: no percentage", pct() === null, "shown ...".concat(JSON.stringify(mc.textContent.slice(-200))));
    // 10 in 1000, 90% caught, 9% false alarms: 9 / (9 + 89.1) = 9.174...% -> 9.2
    set(prev, "10"); set(sens, "90"); set(fpr, "9"); await sleep(5);
    row("guard", "10 in 1000, 90%, 9%: 9.2% chance", pct() === 9.2, "shown ...".concat(JSON.stringify(mc.textContent.slice(-200))));
    set(prev, "100"); set(sens, "100"); set(fpr, "0"); await sleep(5);
    row("guard", "no false alarms: 100% chance", pct() === 100, "shown ...".concat(JSON.stringify(mc.textContent.slice(-200))));
  }
  // --- ENGINEERING ---
  go("engineering"); await sleep(80);
  var rin = q("Resistor values");
  if (!rin) row("fault", "the resistor card is there", false, "box missing");
  else {
    var rc = cardOf(rin);
    function res() {
      var r = rc.querySelector(".physresult"), t = r ? r.textContent : "";
      var s = t.match(/Series:\s*(-?[\d.e+-]+)/), p = t.match(/Parallel:\s*(-?[\d.e+-]+)/);
      return { s: s ? Number(s[1]) : null, p: p ? Number(p[1]) : null, t: t };
    }
    var RR = [["fault", "4.7k, 220", null, null], ["fault", "100, -50", null, null], ["fault", "100, abc", null, null], ["fault", "220 ohm, 330", null, null],
      // 1/(1/100 + 1/220 + 1/330) = 56.896551..., shown to 3 places by the tile's fmt
      ["guard", "100, 220, 330", 650, 56.897], ["guard", "100 220", 320, 68.75], ["guard", "1e3, 1e3", 2000, 500], ["guard", "47", 47, 47]];
    for (var k = 0; k < RR.length; k++) {
      var x = RR[k]; set(rin, x[1]); await sleep(5);
      var got = res();
      var ok = x[2] === null ? got.s === null && got.p === null : Math.abs(got.s - x[2]) < 1e-9 && Math.abs(got.p - x[3]) < 1e-9;
      row(x[0], JSON.stringify(x[1]) + (x[2] === null ? " gives no figure" : " gives series " + x[2] + ", parallel " + x[3]), ok, "shown " + JSON.stringify(got.t));
    }
  }
  console.log("\n" + passes + " passed, " + fails + " failed (" + faultsFailed + " of them fault cases)");
  if (fails) { console.log(fails + " CALC TOOLS 1264 FAILURES"); process.exit(1); }
  console.log("ALL CALC TOOLS 1264 CHECKS PASS");
  process.exit(0);
}, 300);
