// review_cards.js -- the reviewers' own questions for the cards of 1.24.54, replayed (CLAUDE.md, "A new rule is tried by
// someone who did not write it"). Three reviewers who had not seen the cards written:
//   tests/fixtures/review_cards_orbit.json  -- 406 questions (review 1: 210, groups a to d; review 2: 196), each with
//     the cards the build BEFORE the change gave it. Held here: a question's cards are what they were, except that a
//     plain question of one orbit's speed round the Earth may gain orbit-speed and lose hohmann-dv-alt(s); orbit-speed
//     is given to no question outside the reviewers' groups of such questions (a, orbit-earth).
//   tests/fixtures/review_cards_travel.json -- 207 questions (kind "fit" with the distance, speed and units, or "not").
//     Held here: a "not" question gets no travel-time card; a "fit" question that gets one gets the right line (the
//     time worked out here from metres and metres a second). Fits left without a card are counted and printed: misses.
"use strict";
var T = require("./cards_boot.js"), fs = require("fs"), path = require("path");
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 900))); } }
function fx(n) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", n), "utf8")); }
var w = T.boot();
setTimeout(function () {
  var L = w.Lantern, A = L.assist, O = fx("review_cards_orbit.json"), V = fx("review_cards_travel.json");
  function tt(x) { return /^travel-time/.test(x); }
  var bad = [], outside = [], given = 0, sure = 0;
  O.forEach(function (c) {
    var is = T.ids(L, c.q).filter(function (x) { return !tt(x); }), was = c.before, own = c.group === "a" || c.group === "orbit-earth";
    if (own) sure++;
    if (is.indexOf("orbit-speed") >= 0) { given++; if (!own) outside.push([c.q, is]); }
    var a = was.filter(function (x) { return !/^hohmann-dv-alts?$/.test(x); }), b = is.filter(function (x) { return x !== "orbit-speed" && !/^hohmann-dv-alts?$/.test(x); });
    var lost = was.filter(function (x) { return /^hohmann-dv-alts?$/.test(x) && is.indexOf(x) < 0; });
    if (JSON.stringify(a) !== JSON.stringify(b) || (lost.length && is.indexOf("orbit-speed") < 0) || (is.indexOf("orbit-speed") < 0 && JSON.stringify(was) !== JSON.stringify(is))) bad.push([c.q, was, is]);
  });
  ok("orbit: " + O.length + " reviewers' questions keep the cards they had, but for orbit-speed in place of a Hohmann card", O.length >= 400 && !bad.length, bad.slice(0, 4));
  ok("orbit: orbit-speed is given to no question outside the reviewers' one-orbit groups", !outside.length, outside.slice(0, 4));
  ok("orbit: it is given to some of their " + sure + " one-orbit questions (" + given + "; the rest are misses, as before)", given >= 10, given);
  var M = { km: 1000, mile: 1609.344, m: 1 }, S = { "km/h": 1000 / 3600, mph: 1609.344 / 3600, "m/s": 1 }, U = { minutes: 60, hours: 3600, seconds: 1 };
  var harm = [], wrong = [], miss = 0, fit = 0, nots = 0, all = (L.assistCards || []);
  V.forEach(function (c) {
    var ids = T.ids(L, c.q), mine = ids.filter(tt);
    if (c.kind === "not") { nots++; if (mine.length) harm.push([c.q, mine]); return; }
    if (!mine.length) { miss++; return; }
    fit++;
    var card = all.filter(function (x) { return x.id === mine[0]; })[0], want = c.distance * M[c.dunit] / (c.speed * S[c.sunit]) / U[c.tunit], v = null;
    try { v = A.run(String(card.compose).replace(/\{distance\}/g, String(c.distance)).replace(/\{speed\}/g, String(c.speed))).value; } catch (e) { v = null; }
    if (mine.length !== 1 || ids[0] !== mine[0] || !(typeof v === "number" && Math.abs(v - want) <= 1e-9 * want) || String(card.out).indexOf(c.tunit) < 0) wrong.push([c.q, mine, v, want]);
  });
  ok("travel: none of the reviewer's " + nots + " questions that are not this sum gets a travel-time card", nots >= 130 && !harm.length, harm.slice(0, 4));
  ok("travel: each of the " + fit + " fitting questions given a card gets one, first, with the right line and unit (" + miss + " fitting questions get none: misses)", fit >= 20 && !wrong.length, wrong.slice(0, 4));
  console.log(fails ? fails + " REVIEW CARDS FAILURES (" + passes + " passed)" : "ALL REVIEW CARDS CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 300);
