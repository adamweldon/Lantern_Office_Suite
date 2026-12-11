// cards_orbit.js -- order k1 (1.24.54), written by the lead before the code: the orbit and escape cards that fit the
// question (agent/orders/2026-12-10-cards-bench/k1-orbit-cards.md). Cards only: no check of a reply is tested here
// because none is added.
"use strict";
var T = require("./cards_boot.js"), fs = require("fs"), path = require("path");
var F = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "bench_run_1.24.52_9B.json"), "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
function row(id) { return F.filter(function (r) { return r.id === id; })[0]; }
var w = T.boot();
setTimeout(async function () {
  var L = w.Lantern, A = L.assist;
  function ids(q) { return T.ids(L, q); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  var OQ = row("orbit-speed-b").q, EQ = row("escape").q, LINE = "=ORBITV(CONVERT({alt_km}+6371,\"km\",\"m\"))";
  ok("the rows are as the order says", /400 km above the Earth, in m\/s/.test(OQ) && /escape velocity from the surface of the Earth/.test(EQ), [OQ, EQ]);
  var m = ids(OQ);
  ok("one orbit, how fast, m/s: the card orbit-speed alone", m.length === 1 && m[0] === "orbit-speed", m);
  var card = (L.assistCards || []).filter(function (c) { return c.id === "orbit-speed"; })[0];
  ok("orbit-speed: its line is " + LINE + ", one slot alt_km, out m/s", !!card && card.compose === LINE && card.slots && card.slots.length === 1 && card.slots[0].k === "alt_km" && /m\/s/.test(String(card.out)), card);
  var p = ""; try { p = A.buildPrompt(OQ, A.match(OQ)); p = typeof p === "string" ? p : JSON.stringify(p); } catch (e) { p = "THROW " + e.message; }
  ok("the prompt for that question holds the card's line", p.indexOf(LINE) >= 0 || p.indexOf(LINE.replace(/"/g, "\\\"")) >= 0, p.slice(-500));
  ok("that question is given no Hohmann card", !has(m, "hohmann-dv-alt") && !has(m, "hohmann-dv-alts"), m);
  var it = T.questions(L).filter(function (q) { return q.id === "orbit-speed-b"; })[0], want = L.aiBench.expected(it);
  var v = null; try { v = A.run(LINE.replace("{alt_km}", "400")).value; } catch (e) { v = "THROW " + e.message; }
  ok("the line with 400 put in gives the bench's own value (" + want + ")", typeof v === "number" && Math.abs(v - want) < 1e-6 * want, v);
  var asked = [], res = null;
  try { res = await A.solve(OQ, { call: function (msgs) { asked.push(String(msgs[msgs.length - 1].content)); return Promise.resolve("=ORBITV(CONVERT(400+6371,\"km\",\"m\"))\nANSWER: {result} m/s"); } }); } catch (e) { res = { err: e.message }; }
  ok("replay: the filled line is taken in one round, unquestioned", res && res.run && Math.abs(res.run.value - want) < 1e-6 * want && asked.length === 1, [res && res.run && res.run.value, asked.length, res && res.err]);
  // (the lead, after two reviews, 2026-12-10) the escape cards were to change too (planet-escape alone from the surface, escape-v alone from a
  // height). Review 2 found that form took cards from right questions (a speed in m/s read as a height; "escape" in a transfer question), so
  // it was taken out: the escape questions keep the cards they had on 1.24.53, and these checks hold that.
  var BASE = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "cards_match_1.24.53.json"), "utf8"));
  var e1 = ids(EQ);
  ok("escape from the surface of the Earth: the cards of 1.24.53 (" + BASE.escape.join(", ") + ")", JSON.stringify(e1) === JSON.stringify(BASE.escape), e1);
  var e3 = ids("What is the escape velocity from Mars, in m/s?");
  ok("escape from Mars: planet-escape still", has(e3, "planet-escape") && !has(e3, "escape-v"), e3);
  var e4 = ids("Is 11000 m/s enough to escape Earth?");
  ok("a speed held against escape: planet-escape still (review 2)", has(e4, "planet-escape"), e4);
  var h0 = ids("Delta-v for a Hohmann transfer from 300 km to 35786 km altitude; there is no escape burn.");
  ok("a transfer question with the word escape in it keeps its Hohmann card (review 2)", h0.some(function (x) { return /^hohmann-dv/.test(x); }), h0);
  var h1 = ids("How much delta-v does a Hohmann transfer from a 300 km orbit to geostationary radius 42164 km need?");
  ok("a Hohmann transfer from a height to a radius: hohmann-dv-alt still", has(h1, "hohmann-dv-alt") && !has(h1, "orbit-speed"), h1);
  var h2 = ids("How many m/s must the engines give in all to climb from an orbit 400 km high to one 800 km high?");
  ok("a climb between two heights: hohmann-dv-alts still, no orbit-speed", has(h2, "hohmann-dv-alts") && !has(h2, "orbit-speed"), h2);
  var k1 = ids("How fast does the ISS travel at 420 km altitude, in km/h?");
  ok("the ISS's speed asked in km/h: no orbit-speed (its line is in m/s), no Hohmann card", !has(k1, "orbit-speed") && !has(k1, "hohmann-dv-alt") && !has(k1, "hohmann-dv-alts"), k1);
  var k2 = ids("How fast does a satellite orbit 400 km above Mars?");
  ok("a satellite above Mars: no orbit-speed (Earth's radius is in its line)", !has(k2, "orbit-speed"), k2);
  var k3 = ids("How long does a satellite take to orbit the Earth at 400 km altitude, in minutes?");
  ok("a period asked: orbit-period, not orbit-speed", has(k3, "orbit-period") && !has(k3, "orbit-speed"), k3);
  var k4 = ids("How fast does a car travel if it covers 400 km in 5 hours?");
  ok("a car's speed: no orbit-speed", !has(k4, "orbit-speed"), k4);
  var k5 = ids("How fast must a probe be going 300 km above the Earth to leave it for good?");
  ok("leaving the Earth for good from 300 km: no orbit-speed", !has(k5, "orbit-speed"), k5);
  var g = T.guard(L, ["orbit-speed", "hohmann-dv-alt", "hohmann-dv-alts", /^travel-time/]);
  ok("the guard: " + g.n + " bench questions of sets A and B keep every other card they had on 1.24.53 (moved: " + g.moved.join(", ") + ")", g.n > 120 && !g.bad.length, g.bad.slice(0, 4));
  var gone = [];
  T.questions(L).forEach(function (q) { if (/hohmann|transfer/i.test(q.q)) { var was = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "cards_match_1.24.53.json"), "utf8"))[q.id] || [], is = ids(q.q); was.forEach(function (c) { if (/^hohmann/.test(c) && !has(is, c)) gone.push([q.id, c]); }); } });
  ok("no bench question that names a transfer lost a Hohmann card it had", !gone.length, gone);
  console.log(fails ? fails + " CARDS ORBIT FAILURES (" + passes + " passed)" : "ALL CARDS ORBIT CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 300);
