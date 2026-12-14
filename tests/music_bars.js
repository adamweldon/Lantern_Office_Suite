// music_bars.js -- acceptance test for order m1 (AI_MUSIC_BARS): a music question that names a count of bars is
// shown an example of that many bars, with the count said above it. (As first written the order also changed what
// goes back for a short melody and its hint: taken out after two reviews, round 3; the guard holds that nothing a
// reply is told has moved.) agent/orders/2026-12-13-prompt-library-music/s3-music.md.
// Written by the lead before any module code; parts 1 to 4 fail on the untouched 1.24.56 source.
//   5. the guard: 425 kept replies to music questions, every model, passed or failed
//      (tests/fixtures/music_bars_rows.json, from the bench fixtures, Adam's runs in train/runs and GitHub's logs):
//      what Lantern says of each and the song it builds are 1.24.56's (tests/fixtures/music_bars_baseline.json, made
//      by `LANTERN_SRC=<1.24.56 source> node tests/music_bars.js --record`), but for the one line that offered
//      "or end the chords at bar"; every other prompt is 1.24.56's byte for byte.
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var B = require("./doors_boot.js");
var RECORD = process.argv.indexOf("--record") >= 0, FIX = path.join(__dirname, "fixtures", "music_bars_baseline.json");
var ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "music_bars_rows.json"), "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 900))); } }
function sha(s) { return crypto.createHash("sha256").update(String(s), "utf8").digest("hex").slice(0, 24); }
var EXTRA = ["Write a 4-bar riff in E minor.", "Compose a 6-bar tune in D major with chords.", "Play me a lullaby.", "Compose a 16-bar tune in C major with chords.",
  "Write a 12-bar tune in A major for guitar.", "Write a 32-bar song in F major with chords.", "Write a song about a chocolate bar.", "Compose a short tune in G major.",
  "Write a 2-bar ending in C major.", "Compose an 8 bar march in Bb major for trumpet.", "Compose an eight-bar tune in G major with chords."];
var WIDE = { 8: 1, 12: 1, 16: 1 };   // the counts the example is written out for
B.boot(process.env.LANTERN_SRC).then(function (X) {
  var L = X.L, Q = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
  function q(id) { return Q.filter(function (it) { return it.id === id; })[0].q; }
  var asked = Q.filter(function (it) { return it.cat === "make"; }).map(function (it) { return it.q; }).concat(EXTRA);
  function ex(p) { var i = p.lastIndexOf("For example:"); if (i < 0) return null; var b = p.slice(i).split("\nEND")[0], c = /\nchords ([^\n]*)/.exec(b), m = /\nmelody ([^\n]*)/.exec(b);
    return c && m ? { c: c[1].split("|").length, m: m[1].split("|").length, i: i, cl: c[1], ml: m[1] } : null; }
  function built(r) { var it = Q.filter(function (x) { return x.id === r.id; })[0], m = null; try { m = L.aiAct.build(r.text, it.q); } catch (e) { return { err: String(e.message) }; }
    return { problems: (m && m.problems) || [], text: m && m.plan ? String(m.plan.text) : null, bars: m && m.plan ? m.plan.bars : null, q: it.q }; }
  var act = L.aiActions.filter(function (a) { return a.id === "music"; })[0];
  function hint(r) { var it = Q.filter(function (x) { return x.id === r.id; })[0], m; try { m = L.aiAct.build(r.text, it.q); return (act.fixHint({ kind: "MUSIC", lines: [] }, m, it.q) || []).join("\n"); } catch (e) { return "ERR " + e.message; } }
  if (RECORD) {
    var rec = { from: "lantern-1.24.56", prompts: {}, rows: [] };
    asked.forEach(function (qq) { var p = String(L.aiAct.prompt(qq)), a = /The question asks for (\d+) bars/.exec(p); rec.prompts[qq] = { sha: sha(p), asks: a ? +a[1] : 0 }; });
    ROWS.forEach(function (r) { var b = built(r), branch = (b.problems || []).filter(function (x) { return /or end the chords at bar/.test(x); });
      rec.rows.push({ p: sha(JSON.stringify(b.problems || b.err)), t: sha(b.text), h: sha(hint(r)), branch: branch.length ? b.problems : undefined }); });
    fs.writeFileSync(FIX, JSON.stringify(rec) + "\n"); console.log("recorded " + asked.length + " prompts and " + ROWS.length + " rows"); process.exit(0);
  }
  var BASE = JSON.parse(fs.readFileSync(FIX, "utf8"));
  // 1 and 2: the example is as long as the question asks, and the count is said above it
  var wide = asked.filter(function (qq) { return WIDE[BASE.prompts[qq].asks]; }), rest = asked.filter(function (qq) { return !WIDE[BASE.prompts[qq].asks]; });
  var bad1 = wide.filter(function (qq) { var e = ex(String(L.aiAct.prompt(qq))), n = BASE.prompts[qq].asks; return !(e && e.c === n && e.m === n); });
  ok("1. the example has as many bars of chords and of melody as the question asks for (" + wide.length + " questions of 8, 12 or 16 bars)", wide.length >= 5 && !bad1.length, bad1.slice(0, 4));
  var bad2 = wide.filter(function (qq) { var p = String(L.aiAct.prompt(qq)), e = ex(p), n = BASE.prompts[qq].asks, at = p.indexOf("asks for " + n + " bars");
    return !(e && at >= 0 && at < e.i && p.indexOf("The question asks for " + n + " bars: write " + n + " bars between | in the chords line and " + n + " in the melody line, as the example below does, and end the tune on a note of its last chord.\nFor example:") >= 0 && p.indexOf("the example has 4") < 0 && p.indexOf("asks for " + n + " bars", at + 1) < 0); });
  ok("2. the count is said once, above the example, and not as “the example has 4”", !bad2.length, bad2.slice(0, 4));
  var e8 = ex(String(L.aiAct.prompt(q("make-music-original")))) || {};
  ok("2. the 8-bar example is the guide’s own four bars, twice (no new tune)", e8.cl === "F | Bb | C7 | F | F | Bb | C7 | F" && e8.ml === "F G A C | D - C B | A G F G | F - - r | F G A C | D - C B | A G F G | F - - r", [e8.cl, e8.ml]);
  // 3 and 4 (round 3): the send-back and its hint were built, failed two reviews (12 of 373 and 41 of 271 cases: no guard
  // told "an 8-bar tune" from "an 8-bar chord progression, no melody" or "a song with an 8-bar chorus") and were taken
  // out: the 4B's first reply is said and hinted exactly as 1.24.56 (the guard below holds every kept reply to that)
  var R1 = "MAKE MUSIC: Cheerful G major tune\nkey G major\ntempo 100\ntime 4/4\nstyle folk\nsound flute\nchords G | D | Em | C | G | D | Em | C\nmelody G A B E | F - E D | C D E G | F - - r\nEND";
  var ps = L.aiAct.build(R1, q("make-music-original")).problems.join("\n");
  ok("3. eight bars of chords over four of melody is said as 1.24.56 said it (the send-back was taken out)", /the chords go on 4 bars past the melody/.test(ps) && /or end the chords at bar 4/.test(ps) && !/asks for 8 bars/.test(ps), ps);
  // a copy of the longer example is still known as the guide's own
  var copy = "MAKE MUSIC: Morning walk\nkey F major\nstyle folk\nsound flute\nchords F | Bb | C7 | F | F | Bb | C7 | F\nmelody F G A C | D - C B | A G F G | F - - r | F G A C | D - C B | A G F G | F - - r\nEND";
  ok("the 8-bar example copied whole is still said to be the example in Lantern’s guide", /example in Lantern/.test(L.aiAct.build(copy, q("make-music-original")).problems.join("\n")), L.aiAct.build(copy, q("make-music-original")).problems);
  // 5: the guard
  var badP = rest.filter(function (qq) { return sha(String(L.aiAct.prompt(qq))) !== BASE.prompts[qq].sha; });
  ok("5. every other prompt is 1.24.56’s byte for byte (" + rest.length + ")", rest.length > 20 && !badP.length, badP.slice(0, 4));
  var moved = [], wrong = [];
  ROWS.forEach(function (r, i) {
    var b = built(r), base = BASE.rows[i], same = sha(JSON.stringify(b.problems || b.err)) === base.p;
    if (sha(b.text) !== base.t) wrong.push(i + " " + r.id + ": the song built differs");
    if (same) { if (sha(hint(r)) !== base.h) wrong.push(i + " " + r.id + ": the hint differs though nothing else does"); return; }
    if (!base.branch) { wrong.push(i + " " + r.id + ": said otherwise: " + JSON.stringify(b.problems).slice(0, 200)); return; }
    // only the line that offered the branch may differ, and only where the question's own count is the chords' count
    var n = BASE.prompts[b.q] ? BASE.prompts[b.q].asks : (/The question asks for (\d+) bars/.exec(String(L.aiAct.prompt(b.q))) || [0, 0])[1] | 0;
    var okRow = b.problems.length === base.branch.length && base.branch.every(function (line, k) {
      if (!/or end the chords at bar/.test(line)) return b.problems[k] === line;
      return b.problems[k] === line || (n === b.bars && new RegExp("asks for " + n + " bars").test(b.problems[k]) && !/end the chords at bar/.test(b.problems[k]));
    });
    if (okRow) moved.push(i); else wrong.push(i + " " + r.id + ": " + JSON.stringify(b.problems).slice(0, 260));
  });
  ok("5. the 425 kept replies: the song built and what is said are 1.24.56’s, but for the branch line (" + moved.length + " rows moved)", !wrong.length && moved.length === 0, wrong.slice(0, 5).concat(moved.slice(0, 5)));
  ok("no error in the page", !X.errs.length, X.errs.slice(0, 3));
  console.log(passes + " passed, " + fails + " failed");
  if (!fails) console.log("ALL MUSIC BARS CHECKS PASS");
  process.exit(fails ? 1 : 0);
});
