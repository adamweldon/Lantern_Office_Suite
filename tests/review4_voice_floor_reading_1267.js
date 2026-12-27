// review4_voice_floor_reading_1267.js -- the fourth review of what Lantern's own voice makes of written text (1.24.67): the
// floor, "no sentence that holds a figure is spoken". Every row of tests/fixtures/review4_1267_voice_floor_reading/inputs.json
// said again and compared with what it must be. node tests/review4_voice_floor_reading_1267.js [inner source]
// RIGHT must be right still. OVER (a sentence with no figure left out) may say more or less, never a part of a sentence with a
// figure, and never without the fixed sentence. A row named in known.json was wrong the day it was reviewed: it passes while it
// is wrong in the same way, is counted when mended, and fails when it is wrong in another way. OUTSIDE rows (letters that look
// like numbers: the rule does not name them) are only printed when they change.
// Since the second ruling of 2026-12-25 (agent/orders/2026-12-24-voice-floor/RULING.md, F2) the rules that read figures are
// in the page and not reached by the voice: a whole text with a figure, or a letter it cannot say, is one fixed sentence.
// So a row whose whole input holds a figure must give the fixed sentence and nothing else, whatever inputs.json asked.
"use strict";
var K = require("./voice_kit_1267.js"), fs = require("fs"), path = require("path"), DIR = path.join(__dirname, "fixtures", "review4_1267_voice_floor_reading");
var rows = JSON.parse(fs.readFileSync(path.join(DIR, "inputs.json"), "utf8")).rows, KNOWN = JSON.parse(fs.readFileSync(path.join(DIR, "known.json"), "utf8")).wrong;
var FIX = "this text has figures read it on the screen", pass = 0, fail = 0, known = {}, mended = [], changed = 0, why = {};
Object.keys(KNOWN).forEach(function (w) { KNOWN[w].forEach(function (id) { why[id] = w; }); });
function check(name, ok, info) { if (ok) pass++; else { fail++; console.log("FAIL " + name + "   got: " + info); } }
function norm(s) { return String(s).toLowerCase().normalize("NFKC").replace(/[\u2019\u2018]/g, "'").replace(/[^\p{L}\p{N}']+/gu, " ").replace(/(^|\s)'+|'+(\s|$)/g, " ").replace(/\s+/g, " ").trim(); }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
// ---- does the whole of what a row hands over hold a figure? This file's own rule, not the page's. Times of subtitles are none
function figured(r) {
  var t = [].concat(r.text).map(function (x) { return typeof x === "string" ? x : x.text; }).join("\n");
  if (r.path === "srt") t = t.replace(/^(\d+|[\d:.,]+ *-+> *[\d:.,]+.*)$/gm, "");
  // as the ruling lists them: a sign that is made of a figure (a squared unit) is one, and the picture "ten"
  return /\p{N}|\ud83d\udd1f/u.test(t + " " + t.normalize("NFKD"));
}
// ---- what is handed to the synthesiser, a string of words for each time; the fixed sentence is F
var p = K.page(K.res.concat(["VOICE"]), { before: function (w) { K.sound(w); } }), R = p.L.resonance; R.wake();
R.synthesize = function (ph, o) {
  var w = [], on = null; ph.forEach(function (x) { if (!x.word) { on = null; return; } if (x.word !== on) w.push(x.word); on = x.word; });
  w = w.join(" "); R.tape.push(norm(w) === FIX ? "F" : w);
  return { samples: new Float32Array(160), rate: o && o.hz || 24000, events: ph.map(function (x, i) { return { type: "sound", i: i, p: x.p, word: x.word, start: i / 1e4, end: (i + 1) / 1e4 }; }) };
};
async function say(r) {
  R.tape = [];
  try {
    if (r.path === "speak") R.speak(r.text);
    else if (r.path === "who") return R.who(r.text);
    else if (r.path === "clip") await R.play(R.speak(r.text)).done;
    else if (r.path === "list" || r.path === "play") await R.play(r.text).done;
    else if (r.path === "script") R.script(r.text, r.options || {});
    else R.captions(r.path === "srt" ? r.text : r.text.map(function (t, k) { return { start: k * 3, end: k * 3 + 3, text: t }; }), r.options || {});
  } catch (e) { R.tape.push("(stops) " + e.message); }
  return r.path === "speak" ? R.tape : R.tape.map(function (x) { return x === "F" ? x : norm(x); }).filter(Boolean);
}
// ---- a text in parts, each to be heard, not heard, or either: what is wrong with what was said. whole: nothing may be missing
function wrong(parts, tape, whole) {
  var last = -1, told = false, used = parts.map(function () { return 0; }), i, k, out = "";
  function held(a, b) { for (k = a; k < b; k++) if (parts[k][0] === "not heard") return true; return false; }
  tape.forEach(function (x) {
    if (x === "F") { told = true; return; }
    var n = norm(x), at = -1; if (!n) return;
    for (i = Math.max(last, 0); i < parts.length && at < 0; i++) if (parts[i][0] !== "not heard" && (" " + norm(parts[i][1]) + " ").indexOf(" " + n + " ") >= 0) at = i;
    if (at < 0) { out = out || "said: " + x; return; }
    if (held(last + 1, at) && !told) out = out || "no fixed sentence before: " + x;
    used[at] += n.split(" ").length; last = at; told = false;
  });
  if (held(last + 1, parts.length) && !told) out = out || "no fixed sentence at the end";
  if (whole) parts.forEach(function (q, j) { if (q[0] === "heard" && used[j] < norm(q[1]).split(" ").length) out = out || "not said: " + q[1]; });
  return out;
}
(async function () {
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], got = (await say(r)), name = r.id + " " + r.path + " " + JSON.stringify(r.text).slice(0, 90), was = same(got, r.said), bad;
    got = r.path === "who" ? got : got.slice();
    if (r.path === "speak") bad = wrong(r.required, got, r.grade === "RIGHT"); else bad = same(got, r.required) ? "" : "not as required";
    // the second ruling: with a figure anywhere, only the fixed sentence, whatever the row asked for on the day
    if (r.path !== "who" && figured(r)) check(r.grade + ": " + name, same(got, ["F"]), JSON.stringify(got));
    // overruled by the ruling of 2026-12-26 (1.24.68, order k1): a pill is a figure (finding H), so the row is refused
    else if (r.id === "a487") check("ruled 2026-12-26 (finding H: a pill is a figure): " + name, same(got, ["F"]), JSON.stringify(got));
    else if (r.grade === "OUTSIDE") { if (!was) { changed++; console.log("changed (outside the rule): " + name + "  >>  " + JSON.stringify(got)); } }
    else if (why[r.id]) { if (was) { known[why[r.id]] = (known[why[r.id]] || 0) + 1; pass++; } else if (!bad) { mended.push(r.id); pass++; } else check(r.grade + " wrong in another way: " + name, false, JSON.stringify(got)); }
    // a short form is said in full (doctor, for example): the same words as the day it was read by a person are right too
    else check(r.grade + ": " + name, was || !bad || r.grade === "OVER" && r.path !== "speak" && got.indexOf("F") >= 0, bad + " " + JSON.stringify(got));
  }
  // 20,000 mixed strings: a figure anywhere is the fixed sentence, none is said, and never twice in a row
  var seed = 77, W = "take give two never drops pack sun ill off cup dose a the with water ml mg tab caps . . . , ; : ! ? ( ) \" \u201c \u201d * ** _ - \u2022 # > | \x60 \x60\x60\x60 5 \u00bd 2.5 \u2461 Paracetamol Under Take Do not Rest \n \n \n\n".split(" "), n = 0, first = "";
  function rnd(k) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 8) % k; }
  for (i = 0; i < 20000; i++) {
    var t = "", k = 3 + rnd(18), a; while (k--) t += W[rnd(W.length)] + (rnd(4) ? " " : ""); R.tape = []; try { R.speak(t); } catch (e) { R.tape.push("(stops)"); } a = R.tape;
    if ((/\p{N}/u.test(t) ? !same(a, ["F"]) : a.indexOf("F") >= 0) || a.some(function (x) { return /\p{N}|^\(stops/u.test(x); })) { n++; first = first || JSON.stringify(t); }
  }
  check("20,000 mixed strings: with a figure only the fixed sentence, without one never it", n === 0, n + " " + first);
  Object.keys(known).sort().forEach(function (w) { console.log("KNOWN (" + known[w] + ") " + w); });
  console.log(pass + " pass, " + fail + " fail, " + Object.keys(known).reduce(function (s, w) { return s + known[w]; }, 0) + " known wrong today, " + mended.length + " mended since" + (mended.length ? " (" + mended.join(" ") + ")" : "") + ", " + changed + " outside the rule changed");
  if (!fail) console.log("ALL REVIEW4 VOICE FLOOR READING 1267 CHECKS PASS");
  process.exit(fail ? 1 : 0);
})();
