// rows9b_amps.js -- acceptance tests for a 9B-rows order (agent/orders/2026-12-10-9b-rows/p5-power-amps.md), written from the spec alone.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var F = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "bench_run_1.24.52_9B.json"), "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
var vc = new VirtualConsole();
vc.on("jsdomError", function () {});
var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window; w.HTMLCanvasElement.prototype.getContext = function () { return null; }; w.fetch = function () { return Promise.reject(new Error("no network")); };
w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
w.eval(js);
function row(id) { return (F.rows || F).filter(function (r) { return r.id === id; })[0]; }
setTimeout(async function () {
  var L = w.Lantern, A = L.assist;
  function chk(q, expr) {
    try { var run = A.run(expr); return L.aiPowerAmps && L.aiPowerAmps.check ? L.aiPowerAmps.check(q, expr, run, {}) : null; } catch (e) { return "THROW " + e.message; }
  }
  function hasLine(r, line) { return typeof r === "string" && r.length >= line.length + 6 && r.slice(-(line.length + 6)) === "Write " + line; }
  function ids(q) { try { return A.match(q).map(function (c) { return c.id; }); } catch (e) { return ["THROW " + e.message]; } }
  var kr = row("kettle-amps-b"), KQ = kr.q;
  ok("fixture row kettle-amps-b is as the order says", kr && /=AMPS\(230,2000\/230\)/.test(kr.reply), kr && kr.reply);
  // final form, 2026-12-10: the check was taken out (Lantern.aiPowerAmps.check is null for every reply, nothing in Lantern.assistChecks)
  var r1 = chk(KQ, "=AMPS(230,2000/230)");
  ok("kettle: =AMPS(230,2000/230) -> check() is null (the check was taken out)", r1 === null, r1);
  var r2 = chk("What current does a 1500 W heater draw at 120 V?", "=AMPS(120,1500)");
  ok("heater: =AMPS(120,1500) -> check() is null (the check was taken out)", r2 === null, r2);
  // final form, 2026-12-10: nothing of the amps rule is in Lantern.assistChecks
  ok("nothing of aiPowerAmps in Lantern.assistChecks (power-in-watts and amp-hours-from-watts are older)", !(L.assistChecks || []).some(function (c) { return /^(amps-watts|power-amps|ai-power-amps)$/i.test(String(c && (c.id || c.name) || "")) || (L.aiPowerAmps && (c === L.aiPowerAmps.check || (c && c.check === L.aiPowerAmps.check))); }), (L.assistChecks || []).map(function (c) { return c && (c.id || c.name); }));
  var r3 = chk("How many amps does a 3 kW shower draw on 240 V?", "=3/240");
  // form changed in round 3, 2026-12-10: a value that is the right one times a power of ten (=3/240 for 3 kW) is not the signature: silent
  ok("shower: =3/240 -> silent (the right value times a power of ten)", r3 == null, r3);
  var r4 = chk(KQ, "=2000*230");
  // final form, 2026-12-10: the check was taken out, so no reply is questioned
  ok("kettle, a wrong formula with no AMPS in it: check() is null", r4 === null, r4);
  // the right lines pass
  [[KQ, "=2000/230", 8.6957], [KQ, "=AMPS(230,230^2/2000)", 8.6957], ["What current does a 1500 W heater draw at 120 V?", "=1500/120", 12.5],
   ["How many amps does a 3 kW shower draw on 240 V?", "=3*1000/240", 12.5], ["How many amps does a 3 kW shower draw on 240 V?", "=CONVERT(3,\"kW\",\"W\")/240", 12.5],
   [KQ, "=2000/230\n=ANS", 8.6957]].forEach(function (c) {
    var v = A.run(c[1]).value, got = chk(c[0], c[1]);
    ok("right line " + c[1].replace(/\n/g, " / ") + " gives " + c[2] + " and is not questioned", got === null && Math.abs(v - c[2]) < 1e-3 * c[2], [got, v]);
  });
  [["a motor", "How many amps does a 2000 W motor draw on 230 V?", "=2000/(230*0.8)"], ["a motor, any wrong line", "How many amps does a 2000 W motor draw on 230 V?", "=AMPS(230,2000)"],
   ["two kettles", "How many amps do two 2000 W kettles draw on 230 V?", "=4000/230"], ["two kettles, wrong line", "How many amps do two 2000 W kettles draw on 230 V?", "=AMPS(230,4000/230)"],
   ["ohm question", "What current flows through a 470 ohm resistor at 9 V?", "=AMPS(9,470)"], ["ohm question, wrong line", "What current flows through a 470 ohm resistor at 9 V?", "=9*470"],
   ["a fuse", "What fuse in amps for a 2000 W kettle on 230 V?", "=2000/230*1.25"], ["three-phase", "How many amps does a 9000 W heater draw on 400 V three-phase?", "=9000/400"],
   ["efficiency", "How many amps does a 2000 W heater at 80% efficiency draw on 230 V?", "=2000/230"], ["power factor", "How many amps for a 2000 W load at power factor 0.8 on 230 V?", "=2000/230"],
   ["not asking for amps", "How many watts is a kettle drawing 8.7 A on 230 V?", "=8.7*230"]].forEach(function (c) { var r = chk(c[1], c[2]); ok("silent: " + c[0], r === null, r); });
  // the card
  var m1 = ids(KQ);
  ok("A.match(kettle question) ids include amps-watts", m1.indexOf("amps-watts") >= 0, m1);
  ok("A.match(kettle question) is that card alone", m1.length === 1 && m1[0] === "amps-watts", m1);
  var m2 = ids("What current flows through a 470 ohm resistor at 9 V?");
  ok("A.match(470 ohm resistor at 9 V) does not include amps-watts", m2.indexOf("amps-watts") < 0, m2);
  ["How many amps does a 2000 W motor with power factor 0.8 draw on 230 V?", "How many amps do three-phase 9000 W heaters draw on 400 V?"].forEach(function (q) {
    ok("card does not match: " + q, ids(q).indexOf("amps-watts") < 0, ids(q));
  });
  var card = (L.assistCards || []).filter(function (c) { return c.id === "amps-watts"; })[0];
  ok("the card amps-watts is in Lantern.assistCards with compose ={watts}/{volts}", card && card.compose === "={watts}/{volts}", card);
  // the solve replay
  // final form, 2026-12-10: the help is the card: its line ={watts}/{volts} stands in the first message Lantern sends for the kettle question
  var asked = [], res = null;
  try { res = await A.solve(KQ, { call: function (msgs) { asked.push(msgs.map(function (m) { return typeof m.content === "string" ? m.content : JSON.stringify(m.content); }).join("\n")); return Promise.resolve("=2000/230\nANSWER: {result} A"); } }); } catch (e) { res = { err: String(e.message) }; }
  ok("replay: the first message holds the card's line ={watts}/{volts}", asked[0] && asked[0].indexOf("={watts}/{volts}") >= 0, asked[0] && asked[0].slice(-400));
  ok("replay: the card's line filled (=2000/230) gives 8.6957 in one round", res && res.run && Math.abs(res.run.value - 8.6957) < 1e-3 && asked.length === 1, [res && res.run && res.run.value, asked.length]);
  // sweep
  var items = L.aiBench.questions("a").concat(L.aiBench.questions("b")), n = 0, bad = [];
  items.forEach(function (it) {
    var e = L.aiBench.expected(it); if (e == null || !it.x || typeof e !== "number") return;
    n++; var r = chk(it.q, "=" + it.x);
    if (r !== null) bad.push([it.id, r]);
  });
  ok("sweep: " + n + " bench questions of sets a and b, the ideal formula is never questioned by the amps check", n > 80 && !bad.length, bad.slice(0, 5));
  console.log(fails ? fails + " ROWS9B AMPS FAILURES (" + passes + " passed)" : "ALL ROWS9B AMPS CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 300);
