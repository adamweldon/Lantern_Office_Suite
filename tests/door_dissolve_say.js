// door_dissolve_say.js -- order v1 of the two messages (2026-12-12, agent/orders/2026-12-12-messages/spec.md).
// The Video door's "dissolve <clip> <seconds>" names the clip that is blended INTO. A model that names the clip it
// blends FROM, where that clip has nothing before it, was told: "clip 2 has no clip right before it to blend from
// (the clips that have one: 3, 1); for the start of the film the line is fade in <seconds>." On 1.24.55 the 9B and
// the 4B then both wrote "fade in 2 2" and failed; the 35B wrote "dissolve 3 2" (Adam's runs of 2026-12-12;
// agent/LAB.md, L7: what a message offers last is what a small model writes). Now the message says what the line
// names (the clip blended INTO), which clips can be, and ends on the line's own form; "fade in" is not in it. A line
// with the numbers filled in by Lantern was built and tried by three reviewers; each found a film where it named the
// wrong clip, and it was taken out (agent/orders/2026-12-12-messages/spec.md). Lantern changes nothing by itself.
// The rows are kept in tests/fixtures/door_rows_1255_dissolve.json.
// Usage: node tests/door_dissolve_say.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "door_rows_1255_dissolve.json"), "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 1500)); } }

B.boot(process.argv[2]).then(function (X) {
  var L = X.L, D = X.D, act = L.aiAct;
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b")).filter(function (q) { return /^door-/.test(q.id); });
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  function setup(it) { var us = (L.aiBenchSetup || []).map(function (f) { return f(it); }).filter(function (u) { return typeof u === "function"; }); return function () { us.forEach(function (u) { u(); }); }; }
  function try1(id, reply) {
    var it = item(id), u = setup(it), made = null, g;
    try { made = act.fromReply ? act.fromReply(reply, it.q) : act.build(reply, it.q); g = L.aiBench.grade(it, reply, { made: made }); } catch (e) { g = { pass: false, why: "threw " + e.message }; }
    u();
    return { pass: !!g.pass, why: String(g.why || ""), problems: (made && made.problems) || [] };
  }
  // a film of the test's own, a question and a block's lines -> {ok, problems}
  function build(spec, q, lines) {
    var back = D.stand("video", B.film(L, spec)), m;
    try { m = act.build("MAKE VIDEO EDIT: " + spec.name + "\n" + lines.join("\n") + "\nEND", q); } catch (e) { m = { ok: false, problems: ["threw " + e.message] }; } finally { back(); }
    return { ok: !!m.ok, problems: (m.problems || []).map(String), plan: m.plan };
  }
  var THREE = { name: "Harvest", fps: 30, clips: [{ name: "street.mp4", len: 8 }, { name: "garden.mp4", len: 6, from: 2 }, { name: "market.mp4", len: 10 }], sounds: [{ name: "song.mp3", at: 0, len: 24 }] };
  var SHORT = { name: "Two", fps: 30, clips: [{ name: "long.mp4", len: 8 }, { name: "blink.mp4", len: 1 }] };
  var ALONE = { name: "One", fps: 30, clips: [{ name: "only.mp4", len: 9 }] };
  var FADE = /fade in/;
  function handed(p) { var m = /the line is: (dissolve \S+ [\d.]+)/.exec(p || ""); return m ? m[1] : ""; }

  // ---- the row, as three models wrote it ------------------------------------------------------------------------------
  var rows = FX.rows, it = item("door-video-swap-dissolve-b");
  ok("boot clean; the fixture is the row: one first reply from all three, one message, two that wrote fade in 2 2",
    X.errs.length === 0 && rows.length === 3 && rows.every(function (r) { return r.first === "MAKE VIDEO EDIT: Wedding\nmove 1 to 3\ndissolve 2 2\nEND" && /for the start of the film the line is fade in <seconds>\.\nReply with the corrected block only/.test(r.sent); }) &&
    rows.filter(function (r) { return !r.pass && /\nfade in 2 2\n/.test(r.reply); }).length === 2 && rows.filter(function (r) { return r.pass && /\ndissolve 3 2\n/.test(r.reply); }).length === 1 && it && it.q === rows[0].q, X.errs);
  var first = try1("door-video-swap-dissolve-b", rows[0].first), p = first.problems.join("\n");
  var FORM = /: dissolve names the clip that is blended into, from the clip before it \(the clips that have one: ([^)]*)\); the line is: dissolve <clip> <seconds>\.?$/;
  function clips(x) { var m = FORM.exec(x || ""); return m ? m[1] : null; }
  ok("the first reply is still sent back, with the reason", !first.pass && first.problems.length === 1 && /“dissolve 2 2”: clip 2 has no clip right before it to blend from/.test(p), first.problems);
  ok("...then what the line names, the clips that can be blended into (3, 1), and the line’s own form, last", clips(p) === "3, 1", p);
  ok("...and no word of fade in", !FADE.test(p), p);
  ok("no line with numbers of Lantern’s choosing is handed (tried in three rounds; each review found a film where it was the wrong clip)", handed(p) === "", p);
  ok("the 35B’s second reply passes as before", try1("door-video-swap-dissolve-b", rows.filter(function (r) { return r.pass; })[0].reply).pass);
  ok("the 9B’s and the 4B’s second reply (fade in 2 2) is still refused: Lantern mends nothing by itself", rows.filter(function (r) { return !r.pass; }).every(function (r) { return !try1("door-video-swap-dissolve-b", r.reply).pass; }));

  // ---- films of the test's own ------------------------------------------------------------------------------------------
  var GAP = { name: "Gap", fps: 30, clips: [{ name: "street.mp4", len: 8 }, { name: "garden.mp4", len: 6, at: 10 }, { name: "market.mp4", len: 10 }] };
  var OVER = { name: "Over", fps: 30, clips: [{ name: "hall.mp4", len: 12 }, { name: "logo.mp4", len: 3, at: 0, track: 2 }, { name: "badge.mp4", len: 3, at: 3, track: 2 }] };
  var m = build(THREE, "Blend the first clip into the second over 1 second.", ["dissolve 1 1"]);
  ok("the first clip named: the reason, the clips (2, 3), the form; no fade in", !m.ok && /clip 1 has no clip right before it to blend from/.test(m.problems[0]) && clips(m.problems[0]) === "2, 3" && !FADE.test(m.problems[0]), m.problems);
  m = build(THREE, "Blend the street into the garden over 1 second.", ["dissolve 2 1"]);
  ok("a right blend is done as before, and nothing is said against it", m.ok && m.problems.length === 0 && m.plan && m.plan.clips[1].dissolve === 1, m.problems);
  m = build(THREE, "Put the market first and blend the street into the garden over 1 second.", ["move 3 to 1", "dissolve 3 1"]);
  ok("names are as Lantern showed them, whatever the lines before did: after move 3 to 1 the clips that have one are 1 and 2", !m.ok && /clip 3 has no clip right before it/.test(m.problems.join("\n")) && clips(m.problems.join("\n")) === "1, 2", m.problems);
  m = build(THREE, "Blend the street into the garden over 1 second and mute the market.", ["dissolve 1 1", "mute 3"]);
  ok("with lines after it in the block: the line’s form is still the last thing said", !m.ok && clips(m.problems[0]) === "2, 3", m.problems);
  m = build(SHORT, "Blend the long clip into the short one over 6 seconds.", ["dissolve 1 6"]);
  ok("two clips: the one that has one before it is 2", !m.ok && clips(m.problems[0]) === "2" && handed(m.problems[0]) === "", m.problems);
  m = build(GAP, "Blend the street into the garden over 2 seconds.", ["dissolve 2 2"]);
  ok("(review 1) a clip with a gap before it: the same words", !m.ok && clips(m.problems[0]) === "3" && handed(m.problems[0]) === "", m.problems);
  m = build({ name: "Titled", fps: 30, titles: [{ text: "Our street", at: 0, len: 3 }], clips: [{ name: "street.mp4", len: 8, at: 3 }, { name: "garden.mp4", len: 6 }] }, "Blend the title into the street over 1 second.", ["dissolve 1 1"]);
  ok("(review 2) a title plays before the clip named: no line of Lantern’s choosing", !m.ok && handed(m.problems.join("\n")) === "" && clips(m.problems[0]) !== null, m.problems);
  m = build(OVER, "Blend the logo in over the hall over 1 second.", ["dissolve 2 1"]);
  ok("(review 3) a picture laid over the film’s first clip: no line of Lantern’s choosing", !m.ok && handed(m.problems.join("\n")) === "" && clips(m.problems.join("\n")) !== null, m.problems);
  m = build(ALONE, "Blend my clips together over 2 seconds.", ["dissolve 1 2"]);
  ok("one clip alone: the reason as before, and no fade in in it", !m.ok && /clip 1 has no clip right before it to blend from\.?$/.test(m.problems[0]) && !FADE.test(m.problems[0]), m.problems);
  m = build(THREE, "Blend the song into the film over 2 seconds.", ["dissolve s1 2"]);
  ok("a sound named: refused as before, with no fade in offered", !m.ok && m.problems.length === 1 && !FADE.test(m.problems[0]) && handed(m.problems[0]) === "", m.problems);
  ["Fade my video in over 2 seconds.", "Make my video fade in from black over 2 seconds at the start.", "Fade the street into the garden over 2 seconds.",
   "Crossfade from the first clip to the second over 2 seconds.", "Fade the music in over 2 seconds.", "Add a fade in between the street and the garden."].forEach(function (q) {
    var f = build(THREE, q, ["dissolve 1 2"]);
    ok("whatever the question says, the same words and no fade in: " + q, !f.ok && clips(f.problems[0]) === "2, 3" && !FADE.test(f.problems[0]), f.problems);
  });
  m = build(THREE, "Fade my video in over 2 seconds.", ["dissolve 2 2"]);
  ok("a blend that can be done is done as written, whatever the question", m.ok && m.problems.length === 0, m.problems);
  m = build(THREE, "Fade my video in over 2 seconds.", ["fade in 2"]);
  ok("fade in itself as before", m.ok && m.plan && m.plan.clips[0].fadeIn === 2, m.problems);

  console.log(passes + " passed, " + fails + " failed");
  console.log(fails ? "DOOR DISSOLVE SAY CHECKS FAILED" : "ALL DOOR DISSOLVE SAY CHECKS PASS");
  process.exit(fails ? 1 : 0);
}).catch(function (e) { console.log("FAIL threw", e && e.stack || e); console.log("DOOR DISSOLVE SAY CHECKS FAILED"); process.exit(1); });
