// rows9b_travel.js -- acceptance tests for a 9B-rows order (agent/orders/2026-12-10-9b-rows/t4-travel-check.md), written from the spec alone.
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
  // the check as the spec calls it; a missing or stub module gives null (never throws)
  function chk(q, expr) {
    try { var run = A.run(expr); return L.aiTravel && L.aiTravel.check ? L.aiTravel.check(q, expr, run, {}) : null; } catch (e) { return "THROW " + e.message; }
  }
  function hasLine(r, line) { return typeof r === "string" && r.length >= line.length + 6 && r.slice(-(line.length + 6)) === "Write " + line; }
  var mm = row("miles-minutes-b");
  ok("fixture row miles-minutes-b is as the order says", mm && /=20\*60\/ANS/.test(mm.reply) && /^=CONVERT\(10,"mile","km"\)/.test(mm.reply), mm && mm.reply);
  var WRONG = "=CONVERT(10,\"mile\",\"km\")\n=20*60/ANS";
  var r1 = chk(mm.q, WRONG);
  ok("miles-minutes-b (the 9B's own reply lines): reason ends with Write =CONVERT(10,\"mile\",\"km\")/20*60", hasLine(r1, "=CONVERT(10,\"mile\",\"km\")/20*60"), r1);
  ok("miles-minutes-b: reason carries the worked figures 16.0934, 0.8047, 48.2803 and the 74.5645 the lines gave",
    typeof r1 === "string" && /16\.0934/.test(r1) && /0\.8047/.test(r1) && /48\.2803/.test(r1) && /74\.56/.test(r1) && /distance (÷|\/|divided by) speed/.test(r1), r1);
  var rowsT = [
    ["bus-hours inverted", "A bus travels 180 km at 60 km/h. How many hours does the trip take?", "=60/180", "=180/60"],
    // form changed in round 3, 2026-12-10: the check speaks only on the signature (the sum upside down or multiplied); a unit slip is silent
    ["miles-speed, mixed units", "How many hours does it take to drive 26 miles at 40 km/h?", "=26/40", "=CONVERT(26,\"mile\",\"km\")/40", "silent"],
    // form changed in round 3, 2026-12-10: the answer in another unit (hours for minutes) is a unit slip, not the signature: silent
    ["walk minutes", "I walk 18 km at 4.5 km/h. How many minutes does it take?", "=18/4.5", "=18/4.5*60", "silent"],
    ["runner seconds", "How many seconds does a runner take to cover 400 m at 8 m/s?", "=8/400", "=400/8"]];
  rowsT.forEach(function (c) {
    var r = chk(c[1], c[2]);
    if (c[4] === "silent") ok(c[0] + ": " + c[2] + " -> silent (a unit slip is not the signature)", r === null, r);
    else ok(c[0] + ": " + c[2] + " -> reason ends with Write " + c[3], hasLine(r, c[3]), r);
  });
  // each written line is the right one: it runs to the value, and the check lets it pass
  var right = [[mm.q, "=CONVERT(10,\"mile\",\"km\")/20*60", 48.2803], [rowsT[0][1], "=180/60", 3], [rowsT[1][1], "=CONVERT(26,\"mile\",\"km\")/40", 1.0 * 41.84 / 40], [rowsT[2][1], "=18/4.5*60", 240], [rowsT[3][1], "=400/8", 50]];
  right.forEach(function (c) {
    var v = A.run(c[1]).value, got = chk(c[0], c[1]);
    ok("right line " + c[1] + " gives " + c[2].toFixed(2) + " and is not questioned", got === null && Math.abs(v - c[2]) < 0.01 * c[2], [got, v]);
  });
  // silent / must not change
  var sil = [
    ["bus-hours right", rowsT[0][1], "=180/60"], ["miles-speed right", rowsT[1][1], "=CONVERT(26,\"mile\",\"km\")/40"],
    ["walk-hours-b right (hours)", "I walk 18 km at 4.5 km/h. How many hours does it take?", "=18/4.5"],
    ["the same sum in two lines with ANS", mm.q, "=CONVERT(10,\"mile\",\"km\")\n=ANS/20*60"],
    ["the same sum, distance first then ANS", rowsT[1][1], "=CONVERT(26,\"mile\",\"km\")\n=ANS/40"],
    ["a value within 1% (48.3)", mm.q, "=48.3"],
    ["a stop in the question", "How many minutes to cycle 10 miles at 20 km/h with a 5 minute stop?", "=CONVERT(10,\"mile\",\"km\")/20*60+5"],
    ["a stop, any wrong line", "How many minutes to cycle 10 miles at 20 km/h with a 5 minute stop?", "=20*60/10"],
    ["two legs (train)", "A train goes 120 km at 80 km/h then 60 km at 40 km/h; how many hours in all?", "=120/80"],
    ["two legs, wrong line", "A train goes 120 km at 80 km/h then 60 km at 40 km/h; how many hours in all?", "=80/120"],
    ["there and back", "How many hours is a there and back trip of 30 km at 10 km/h?", "=10/30"],
    ["round trip", "A round trip of 50 km at 25 km/h: how many hours does it take?", "=25/50"],
    ["head start / catch up", "A car goes 100 km at 50 km/h and a second car catches up; how many hours?", "=50/100"],
    ["a number word", "A cyclist rides two hours at 20 km/h. How far does she go in km?", "=2/20"],
    ["half an hour (number word)", "How far in km do I get in half an hour at 20 km/h?", "=20/2/10"],
    ["two speeds", "A car goes 60 km/h and a bike 20 km/h. How many hours for the bike over 40 km?", "=60/20"],
    ["wind", "A plane flies 600 km at 200 km/h against the wind. How many hours?", "=200/600"],
    ["no travel question at all", "What is 18 divided by 4.5?", "=4.5/18"],
    ["a third number", "A bus goes 180 km at 60 km/h with 3 stops; how many hours?", "=60/180"]];
  sil.forEach(function (c) { var r = chk(c[1], c[2]); ok("silent: " + c[0], r === null, r); });
  // the solve replay
  var asked = [], seqi = 0, replies = [mm.reply, "=CONVERT(10,\"mile\",\"km\")/20*60\nANSWER: {result} minutes"];
  var res = null;
  try { res = await A.solve(mm.q, { call: function (msgs) { asked.push(msgs[msgs.length - 1].content); return Promise.resolve(replies[Math.min(seqi++, replies.length - 1)]); } }); } catch (e) { res = { err: String(e.message) }; }
  ok("replay: what Lantern sends back (asked[1]) holds Write =CONVERT(10,\"mile\",\"km\")/20*60", /Write =CONVERT\(10,"mile","km"\)\/20\*60/.test(asked[1] || ""), asked[1]);
  ok("replay: the final value is 48.28", res && res.run && Math.abs(res.run.value - 48.2803) < 0.005, res && res.run && res.run.value);
  // sweep: a right reply is never questioned
  var items = L.aiBench.questions("a").concat(L.aiBench.questions("b")), n = 0, bad = [];
  items.forEach(function (it) {
    var e = L.aiBench.expected(it); if (e == null || !it.x || typeof e !== "number") return;
    n++; var expr = "=" + it.x, r = chk(it.q, expr);
    if (r !== null) bad.push([it.id, r]);
  });
  ok("sweep: " + n + " bench questions of sets a and b, the ideal formula is never questioned by the travel check", n > 80 && !bad.length, bad.slice(0, 5));
  console.log(fails ? fails + " ROWS9B TRAVEL FAILURES (" + passes + " passed)" : "ALL ROWS9B TRAVEL CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 300);
