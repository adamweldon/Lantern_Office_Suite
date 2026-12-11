// cards_travel.js -- order k2 (1.24.54), written by the lead before the code: a card for the time a trip takes, from
// its distance and its speed (agent/orders/2026-12-10-cards-bench/k2-travel-card.md). The expected time is worked
// out here apart from Lantern (metres over metres a second); the card's line, with the question's two numbers put
// in, is held to it.
"use strict";
var T = require("./cards_boot.js");
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
var M = { km: 1000, mile: 1609.344, m: 1 }, V = { "km/h": 1000 / 3600, mph: 1609.344 / 3600, "m/s": 1 }, S = { minutes: 60, hours: 3600, seconds: 1 };
// [question, distance, its unit, speed, its unit, the unit of time the card must give]
var FIT = [
  ["How many minutes does it take to cycle 10 miles at 20 km/h?", 10, "mile", 20, "km/h", "minutes"],
  ["I walk 18 km at 4.5 km/h. How many hours does it take?", 18, "km", 4.5, "km/h", "hours"],
  ["How many minutes does it take to walk 3 km at 5 km/h?", 3, "km", 5, "km/h", "minutes"],
  ["How many hours does it take to drive 150 miles at 60 mph?", 150, "mile", 60, "mph", "hours"],
  ["How many seconds does it take to run 100 m at 8 m/s?", 100, "m", 8, "m/s", "seconds"],
  ["How many hours does it take to drive 300 km at 50 mph?", 300, "km", 50, "mph", "hours"],
  ["How long does it take to walk 18 km at 4.5 km/h?", 18, "km", 4.5, "km/h", "hours"],
  ["How many minutes does it take to drive 45 km at 90 km/h?", 45, "km", 90, "km/h", "minutes"]
];
var NOT = [
  ["two legs", "I cycle 10 miles at 20 km/h and then 5 miles at 10 km/h. How many minutes does it take?"],
  ["asks the distance", "How far do I cycle in 30 minutes at 20 km/h?"],
  ["asks the speed", "What speed in km/h covers 10 miles in 30 minutes?"],
  ["a stop", "How many minutes does it take to cycle 10 miles at 20 km/h with a 15 minute stop?"],
  ["a round trip", "How many minutes does a round trip take if it is 10 miles each way at 20 km/h?"],
  ["a pace", "How many minutes does it take to run 10 km at a pace of 5 minutes per km?"],
  ["a flow, not a speed", "How many minutes does it take to fill a 1000 litre tank at 20 litres a minute?"],
  ["an orbit", "How long does a satellite take to orbit the Earth at 400 km altitude, in minutes?"],
  ["light", "How many minutes does light take to travel 150 million km at 300000 km/s?"],
  ["fuel", "How much fuel does a 300 km trip need at 6 litres per 100 km?"],
  ["a second number", "How many minutes does it take 3 riders to cycle 10 miles at 20 km/h?"],
  ["a number word", "How many minutes does it take two riders to cycle 10 miles at 20 km/h?"],
  ["a head start", "How many minutes does it take to catch a cyclist 10 miles ahead at 20 km/h?"],
  ["knots", "How many hours does it take to sail 30 nautical miles at 6 knots?"],
  ["half the way", "How many minutes does it take to cycle half of 10 miles at 20 km/h?"]
];
var w = T.boot();
setTimeout(async function () {
  var L = w.Lantern, A = L.assist;
  function ids(q) { return T.ids(L, q); }
  function tt(a) { return a.filter(function (x) { return /^travel-time/.test(x); }); }
  var all = (L.assistCards || []).filter(function (c) { return /^travel-time/.test(String(c.id)); });
  ok("there is a card whose id starts with travel-time", all.length >= 1, (L.assistCards || []).length);
  ok("every such card has the slots distance and speed and no other, neither a text slot", all.length >= 1 && all.every(function (c) { return c.slots && c.slots.length === 2 && c.slots[0].k === "distance" && c.slots[1].k === "speed" && !c.slots[0].text && !c.slots[1].text; }), all.map(function (c) { return [c.id, c.slots]; }));
  // (k5) twelve cards alike in all but their units are one entry in Lantern's own search, and one in its count of recipe cards
  var shown = all.filter(function (c) { return c.index !== false; });
  ok("exactly one travel-time card is for the search index (the others carry index: false): travel-time-km-kmh-h", shown.length === 1 && shown[0].id === "travel-time-km-kmh-h", shown.map(function (c) { return c.id; }));
  ok("no travel-time card has a blank other than {distance} and {speed} in its line", all.every(function (c) { return !/\{(?!distance\}|speed\})/.test(String(c.compose)); }), all.map(function (c) { return c.compose; }));
  for (var i = 0; i < FIT.length; i++) {
    var f = FIT[i], q = f[0], want = f[1] * M[f[2]] / (f[3] * V[f[4]]) / S[f[5]], m = ids(q), mine = tt(m);
    ok("fits: " + q + " -> one travel-time card, first", mine.length === 1 && m[0] === mine[0], m);
    var c = all.filter(function (x) { return x.id === mine[0]; })[0], line = c ? String(c.compose).replace(/\{distance\}/g, String(f[1])).replace(/\{speed\}/g, String(f[3])) : "", v = null;
    try { v = c ? A.run(line).value : null; } catch (e) { v = "THROW " + e.message; }
    ok("  its line " + line + " gives " + (Math.round(want * 1e5) / 1e5) + " " + f[5], typeof v === "number" && Math.abs(v - want) <= 1e-9 * want, v);
    ok("  its out names " + f[5], !!c && new RegExp("\\b" + f[5] + "\\b").test(String(c.out)) && !/\b(minutes|hours|seconds)\b/.test(String(c.out).replace(new RegExp("\\b" + f[5] + "\\b", "g"), "")), c && c.out);
    ok("  its slots carry the question's own units", !!c && /km|mile|^m$|metre|meter/.test(String(c.slots[0].unit)) && /km\/h|mph|m\/s/.test(String(c.slots[1].unit)), c && c.slots);
    if (c) {
      var asked = [], res = null;
      try { res = await A.solve(q, { call: function (msgs) { asked.push(msgs.map(function (x) { return typeof x.content === "string" ? x.content : JSON.stringify(x.content); }).join("\n")); return Promise.resolve(line + "\nANSWER: {result} " + f[5]); } }); } catch (e) { res = { err: e.message }; }
      ok("  replay: the first message holds the card's line, and the line filled is taken in one round", asked.length === 1 && asked[0].indexOf(String(c.compose)) >= 0 && res && res.run && Math.abs(res.run.value - want) <= 1e-9 * want, [asked.length, res && res.run && res.run.value, res && res.err]);
    }
  }
  NOT.forEach(function (n) { var m = ids(n[1]); ok("no travel-time card: " + n[0] + " (" + n[1] + ")", tt(m).length === 0, m); });
  function named(list) { return (list || []).filter(function (c) { return /travel/i.test(String(c && (c.id || c.name) || "")); }).length; }
  ok("no check, hint or reader of a reply was added for travel", named(L.assistChecks) === 0 && named(L.assistRejectHints) === 0 && named(L.aiReplyReaders) === 0, [named(L.assistChecks), named(L.assistRejectHints), named(L.aiReplyReaders)]);
  if (L.aiTravel && L.aiTravel.check) { var r = "x"; try { r = L.aiTravel.check(FIT[0][0], "=20*60/10", { value: 120 }, {}); } catch (e) { r = "THROW " + e.message; } ok("Lantern.aiTravel.check, if kept, returns null for a wrong line", r === null || r === undefined, r); }
  var g = T.guard(L, [/^travel-time/, "orbit-speed", "hohmann-dv-alt", "hohmann-dv-alts"]);
  ok("the guard: " + g.n + " bench questions of sets A and B keep every other card they had on 1.24.53 (moved: " + g.moved.join(", ") + ")", g.n > 120 && !g.bad.length, g.bad.slice(0, 4));
  var extra = [];
  T.questions(L).forEach(function (it) { var m = tt(ids(it.q)); if (m.length && !/\b(km\/h|mph|m\/s)/.test(it.q)) extra.push([it.id, m]); if (m.length > 1) extra.push([it.id, m]); });
  ok("no bench question without a speed in km/h, mph or m/s is given a travel-time card, and none is given two", !extra.length, extra.slice(0, 5));
  // every bench question that IS given the card: the card's line, filled from the question's two numbers in order, is the bench's own value
  var wrong = [], given = 0;
  T.questions(L).forEach(function (it) {
    var m = tt(ids(it.q)); if (m.length !== 1) return;
    var want = L.aiBench.expected(it), c = all.filter(function (x) { return x.id === m[0]; })[0], nums = it.q.match(/\d+(?:\.\d+)?/g) || [];
    given++;
    if (typeof want !== "number" || nums.length !== 2) { wrong.push([it.id, "numbers", nums]); return; }
    var v = null; try { v = A.run(String(c.compose).replace(/\{distance\}/g, nums[0]).replace(/\{speed\}/g, nums[1])).value; } catch (e) { v = null; }
    if (!(typeof v === "number" && Math.abs(v - want) <= 1e-6 * Math.abs(want))) wrong.push([it.id, v, want]);
  });
  ok("each of the " + given + " bench questions given a travel-time card: its line with the question's numbers gives the bench's value", given >= 1 && !wrong.length, wrong);
  console.log(fails ? fails + " CARDS TRAVEL FAILURES (" + passes + " passed)" : "ALL CARDS TRAVEL CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 300);
