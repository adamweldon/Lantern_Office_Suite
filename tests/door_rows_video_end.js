// door_rows_video_end.js -- order d2 of the edit rows (2026-12-11, agent/orders/2026-12-11-cache-edit-rows/s2-edit-rows.md).
// 1.24.55 tried a line, "The film\u2019s last 3 seconds are from 44 to 47.", for a question that puts words on a film's
// last seconds (the bench row "Take the title off my video and put the words The End on its last 3 seconds.", where
// the 9B wrote "title \"The End\" at 42 for 3", a sum of its own). Two reviewers' questions found it said where it
// should not be (31 of the second reviewer's 159), so the rule was TAKEN OUT in round 3
// (agent/orders/2026-12-11-cache-edit-rows/round3-taken-out.md, t2). This test is now the guard: for every question of
// tests/fixtures/review_video_end_1255.json, tests/fixtures/review2_video_end_1255.json and of this test, Lantern says
// nothing about the film's last seconds; and the passing video rows of the 9B's bench run still read as before.
// Where a fixture's film cannot be rebuilt from its description, the test's own stand-in film is used.
// The cases are kept in those two fixtures and in the lists below.
// Usage: node tests/door_rows_video_end.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "bench_run_1.24.54_9b_doors.json"), "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 1500)); } }

B.boot(process.argv[2]).then(function (X) {
  var L = X.L, D = X.D, act = L.aiAct, dv = D.get("video");
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b")).filter(function (q) { return /^door-/.test(q.id); });
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  function setup(it) { var us = (L.aiBenchSetup || []).map(function (f) { return f(it); }).filter(function (u) { return typeof u === "function"; }); return function () { us.forEach(function (u) { u(); }); }; }
  function try1(id, reply) {
    var it = item(id), u = setup(it), made = null, g;
    try { made = act.fromReply ? act.fromReply(reply, it.q) : act.build(reply, it.q); g = L.aiBench.grade(it, reply, { made: made }); } catch (e) { g = { pass: false, why: "threw " + e.message }; }
    u();
    return { pass: !!g.pass, why: String(g.why || ""), problems: (made && made.problems) || [], said: (made && made.plan && made.plan.said) || [] };
  }
  function prompt(id) { var it = item(id), u = setup(it), p = act.prompt(it.q); u(); return String(p); }
  var WED = item("door-video-title-b").open.spec;
  function promptWith(spec, q) { var back = D.stand("video", B.film(L, spec)); var p = ""; try { p = String(act.prompt(q)); } finally { back(); } return p; }
  function seenWith(spec, q) { var back = D.stand("video", B.film(L, spec)); var s = []; try { s = D.seen(dv, D.thing(dv), q); } finally { back(); } return s.join("\n"); }
  var LAST = /The film’s last [\d.]+ seconds? (?:are|is) from/;
  var row = FX.rows.filter(function (r) { return r.id === "door-video-title-b"; })[0];

  ok("boot clean; the row as the 9B wrote it", X.errs.length === 0 && /\ntitle "The End" at 42 for 3\n/.test(row.reply) && /would show 42 to 45, not 44 to 47/.test(row.why), X.errs);
  ok("...and what it was shown: the film 47 seconds long, and no word of when its last 3 seconds are", /\\u201cWedding\\u201d, 47 seconds long|“Wedding”, 47 seconds long/.test(FX.prompts[row.time.rounds[0].prompt]) && !/last 3 seconds are/.test(FX.prompts[row.time.rounds[0].prompt]));

  // ---- not said ----------------------------------------------------------------------------------------------------
  [["door-video-trim-b", "a trim of the last 5 seconds (trim end 5 is the line; the 9B wrote it)"], ["door-video-order-fade", "a fade over the last 2 seconds (fade out 2 is the line)"],
   ["door-video-title", "words on the FIRST seconds"], ["door-video-keep-b", "a part kept by its times"], ["door-video-swap-dissolve-b", "a blend over 2 seconds"]].forEach(function (c) {
    ok("not said for " + c[1] + " (" + c[0] + ")", !LAST.test(prompt(c[0])));
  });
  ["Put the words The End on the last 3 seconds of clip 2 of my video.",
   "Put the words Bye on the last 3 seconds of the vows clip in my video.",
   "Put the words Bye on the last 3 seconds of dance.mp4 in my video.",
   "Put the words Bye on the last 3 seconds of the vows in my video.",
   "Put the words Bye on the last 60 seconds of my video.",
   "Fade my video out over the last 3 seconds.",
   "Take the last 3 seconds off my video.",
   "Mute the last 3 seconds of my video.",
   "Put the words The End on my video at 40 for 3 seconds."].forEach(function (q) {
    ok("not said: " + q, !LAST.test(seenWith(WED, q)), seenWith(WED, q));
  });
  // ---- round 2 (tests/fixtures/review_video_end_1255.json): said only where nothing else it could mean ---------------
  ["What words show on the last 3 seconds of my video?",
   "Does the title show on the last 3 seconds of my video?",
   "Put the words Bye on the last 3 seconds before the end credits.",
   "Trim 2 seconds off the end and then put the words Bye on the last 3 seconds.",
   "Take 5 seconds off the end of my video, then put the words The End on the last 3 seconds.",
   "Put the words Bravo over the song’s last 3 seconds of my video.",
   "Put the title Last 10 seconds to go on my video.",
   "Put the title Last 10 seconds to go at 10 for 3 seconds.",
   "Write me a caption idea for the last 3 seconds."].forEach(function (q) {
    ok("round 2, not said: " + q, !LAST.test(seenWith(WED, q)), seenWith(WED, q));
  });
  var tail = { name: "Tail", fps: 25, clips: [{ name: "a.mp4", len: 12 }], sounds: [{ name: "song.mp3", at: 0, len: 20 }] };
  ok("not said where sound plays on past the picture (the film's end is not one time)", !LAST.test(seenWith(tail, "Put the words The End on the last 3 seconds of my video.")), seenWith(tail, "Put the words The End on the last 3 seconds of my video."));
  ok("not said with nothing but the question about the film (a look)", !LAST.test(seenWith(WED, "What is on the last 3 seconds of my video?")));

  // ---- both reviewers' questions: nothing is said --------------------------------------------------------------------
  var R1 = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_video_end_1255.json"), "utf8")).cases;
  var R2 = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_video_end_1255.json"), "utf8")).cases;
  var said1 = [], said2 = [];
  R1.forEach(function (k) { var s = seenWith(WED, k.question); if (LAST.test(s)) said1.push([k.question, s]); });
  R2.forEach(function (k) { var s = seenWith(k.filmSpec || WED, k.question); if (LAST.test(s)) said2.push([k.question, s]); });
  ok("the first reviewer's " + R1.length + " questions: nothing said about the film's last seconds", R1.length > 100 && said1.length === 0, said1.slice(0, 3));
  ok("the second reviewer's " + R2.length + " questions (on their own films): nothing said", R2.length > 100 && said2.length === 0, said2.slice(0, 3));
  ok("...and the door has no about() of its own for the Video door", !LAST.test(prompt("door-video-title-b")));

  // ---- what must NOT change -----------------------------------------------------------------------------------------
  var r = try1("door-video-title-b", row.reply);
  ok("the 9B's reply is read as written: “at 42” puts the words at 42, and the bench still fails it (no number of the model's is mended)", !r.pass && /42 to 45/.test(r.why) && r.problems.length === 0, r);
  ok("the right lines pass: at 44 for 3, and at end for 3", try1("door-video-title-b", "MAKE VIDEO EDIT: Wedding\nremove t1\ntitle \"The End\" at 44 for 3\nEND").pass && try1("door-video-title-b", "MAKE VIDEO EDIT: x\nremove t1\ntitle \"The End\" at end for 3\nEND").pass);
  var moved = [];
  FX.passed.forEach(function (p2) {
    if (!p2.guardNow || !/^door-video-/.test(p2.id)) return;
    var t = try1(p2.id, p2.reply);
    if (t.pass !== p2.guardNow.pass || JSON.stringify(t.said) !== JSON.stringify(p2.guardNow.said) || JSON.stringify(t.problems) !== JSON.stringify(p2.guardNow.problems)) moved.push([p2.id, p2.file, t]);
  });
  ok("every video reply that passed in the four runs is read exactly as before", moved.length === 0, moved);
  ok("the other doors' prompts are untouched by it (a sheet, a PDF)", !LAST.test(prompt("door-sheet-sort-b")) && !LAST.test(prompt("door-pdf-keep-turn")));

  console.log(passes + " passed, " + fails + " failed");
  if (fails) { console.log("DOOR ROWS VIDEO END CHECKS FAILED"); process.exit(1); }
  console.log("ALL DOOR ROWS VIDEO END CHECKS PASS");
  process.exit(0);
}).catch(function (e) { console.log("FAIL threw", e && e.stack); process.exit(1); });
