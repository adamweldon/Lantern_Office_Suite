// review5_voice_whole_1267.js -- the fifth review of Lantern's own voice (1.24.67): ALL OR NOTHING over the WHOLE of what was
// handed over, whatever way it came. Every row of tests/fixtures/review5_1267_voice_whole/inputs.json is handed over again, and
// what reaches R.synthesize is looked at. By a reviewer who did not write what is tested; see FINDINGS.md beside the rows.
//   node tests/review5_voice_whole_1267.js [inner source]
//   node tests/review5_voice_whole_1267.js <inner source> grade <rows.json> <out.json>     how the rows were made
// A row passes when it is RIGHT, or when known.json names it and it is still wrong the same way. What the third and fourth rulings (agent/orders/
// 2026-12-24-voice-floor/RULING.md) changed in the reviewer's rows is ruled.json, beside them; the rows it put right are off known.json.
"use strict";
var fs = require("fs"), path = require("path"), GRADE = process.argv[3] === "grade", IN = process.argv[4], OUT = process.argv[5];
process.argv.length = Math.min(process.argv.length, 3);
var K = require("./voice_kit_1267.js"), DIR = path.join(__dirname, "fixtures", "review5_1267_voice_whole");
var FIX = "This text has figures: read it on the screen.", FIXL = "This text has letters Lantern\u2019s voice cannot say: read it on the screen.";
var OFF = "Speak the captions is switched off: an import can lose words, and Lantern cannot tell imported captions from typed ones. Check imported captions against their file.";
var SAID = "this text has figures read it on the screen", SAIDL = "this text has letters lantern's voice cannot say read it on the screen";
var MODS = K.res.concat(["VOICE", "VOICE_NOTE", "VOICE_STANDIN", "LITERACY_DATA", "COMPOSE_TEXT", "COMPOSE_DOM", "WRITER_SPEAK", "VIDEO_TIME", "VIDEO_CAPTIONS", "VOICE_TILE", "VOICE_TILE_CAST", "VOICE_TILE_EAR", "VOICE_VIDEO"]);
var THEN = "window.Lantern.apps={};window.Lantern.register=function(i,a){window.Lantern.apps[i]=a;};" +
  "Lantern.video={panels:{captions:function(){return {el:document.createElement('div')};}},cmd:{addMedia:function(ids,t,o){Lantern.video.app.seq.a[o.aTrack].clips.push({id:'n',media:ids[0]});}},seq:{track:function(k,n){return {name:'A'+n,clips:[]};}},app:{exec:function(n,f){f(this.seq,this.p);},status:function(m){this.msg=m;},importFiles:function(fs){this.p.media.m1={name:fs[0].name};return Promise.resolve();}}};";
function norm(s) { return String(s).toLowerCase().replace(/\u2019/g, "'").replace(/[^a-z' ]+/g, " ").replace(/\s+/g, " ").trim(); }
// what reaches the synthesiser, as words; no sound is made. bypass: the same page with the refusal taken out
function listen(R, bypass) {
  R.wake(); R.tape = [];
  R.synthesize = function (ph, o) {
    var w = [], on = null; ph.forEach(function (x) { if (!x.word) { on = null; return; } if (x.word !== on) w.push(x.word); on = x.word; });
    R.tape.push(norm(w.join(" ")));
    return { samples: new Float32Array(16), rate: o && o.hz || 24000, events: ph.map(function (x, i) { return { type: "sound", i: i, p: x.p, word: x.word, start: i / 1e5, end: (i + 1) / 1e5 }; }) };
  };
  if (bypass) R.refuses = function () { return ""; };
  return R;
}
function open(bypass) {
  var p = K.page(MODS, { then: THEN, before: function (w) { K.sound(w, 1); K.mic(w); w.File = w.File || function () {}; } }), w = p.w, d = w.document;
  p.R = listen(p.L.resonance, bypass); p.V = p.L.voice;
  p.R.voices = p.R.voices;
  p.note = ""; p.L.voiceNote = { show: function (t) { if (t) p.note += (p.note ? " // " : "") + t; }, hide: function () {} };
  p.host = d.createElement("div"); d.body.appendChild(p.host); w.location.hash = "voice"; p.L.apps.voice.mount(p.host);
  p.page = d.createElement("div"); d.body.appendChild(p.page);
  p.press = function (t, root) { [].filter.call((root || p.host).querySelectorAll("button"), function (b) { return b.textContent === t; })[0].click(); };
  p.areas = p.host.querySelectorAll("textarea"); p.line = function (k) { return p.host.querySelectorAll("p[aria-live]")[k].textContent; };
  return p;
}
function long(a) { if (a && typeof a === "object" && a.times) return new Array(a.times + 1).join(a.of) + (a.then || ""); return Array.isArray(a) ? a.map(long) : a; }
function two(n) { return (n < 10 ? "0" : "") + n; }
function stamp(s) { return two(Math.floor(s / 3600)) + ":" + two(Math.floor(s / 60) % 60) + ":" + two(s % 60) + ",000"; }
function srt(l) { return l.map(function (t, i) { return (i + 1) + "\n" + stamp(1 + 3 * i) + " --> " + stamp(3 + 3 * i) + "\n" + t; }).join("\n\n") + "\n"; }
async function handle(p, h) { var ok = await Promise.race([h.done, K.wait(20000).then(function () { return "(never ends)"; })]); return ((h.unread && h.unread.say || "") + (h.error ? " [error: " + h.error.message + "]" : "") + (ok === true || h.error ? "" : " [" + ok + "]")).trim(); }
async function clicked(p, k, b) { p.press(b); await K.until(function () { return !/^Working/.test(p.line(k)); }, 8000); await K.until(function () { return !p.V.speaking(); }, 20000); await K.wait(2); return p.line(k); }
async function lent(p, texts, near, grow) {
  var i = 0, over = false, S = p.w.speechSynthesis; S.cancel(); p.note = "";
  (function next() { if (i >= texts.length) { over = true; return; } var u = new p.w.SpeechSynthesisUtterance(texts[i]); if (near) u.near = { list: near, at: i }; if (grow && i === 1) near.push(grow); u.onend = u.onerror = function () { i++; next(); }; S.speak(u); })();
  await K.until(function () { return over; }, 20000); await K.wait(1); var n = p.note; S.cancel(); return n;
}
async function writer(p, html) {
  var S = p.w.speechSynthesis, T = p.L.writerTools.filter(function (t) { return t.label === "Read aloud"; })[0], panel, now;
  p.page.innerHTML = html; p.w.getSelection().removeAllRanges(); p.note = "";
  T.run({ page: p.page, panel: function (x) { panel = x; p.w.document.body.appendChild(x); } });
  p.press("\u25b6 Read", panel); await K.wait(1); now = panel.querySelector(".lc-saynow");
  await K.until(function () { return !S.speaking && !S.pending && /^(Finished|$)/.test(now.textContent); }, 30000);
  var n = (p.note + " | " + now.textContent).trim(); T.run({}); return n;
}
function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>"); }
async function video(p, list) {
  var A = p.L.video.app; A.p = { media: {} }; A.msg = "";
  A.seq = { id: "s", rate: { num: 25, den: 1 }, a: [], v: [{ clips: [] }], cap: list.map(function (t, i) { return { id: "k" + i, start: 25 * (1 + 3 * i), end: 25 * (3 + 3 * i), text: t }; }) };
  await p.V.narrate("Warden"); return A.msg;
}
// way: how the text is handed over
var WAYS = {
  "speak": function (p, a) { p.R.speak(a); return ""; }, "wav": function (p, a) { return p.R.speak(a).wav().length > 44 ? "" : "(an empty file)"; }, "clip": function (p, a) { return p.R.leftOut(p.R.speak(a)).say; },
  "play": function (p, a) { return handle(p, p.R.play(a)); }, "captions": function (p, a) { p.R.captions(Array.isArray(a) ? srt(a) : a, { hz: 8000 }); return ""; },
  "script": function (p, a) { p.R.script([].concat(a).join("\n")); return ""; },
  "v.say": function (p, a) { return handle(p, p.V.say(a)); }, "v.clip": function (p, a) { return p.V.clip(a).unread.say; }, "v.play": function (p, a) { return handle(p, p.V.play(a)); },
  "v.captions": function (p, a) { return p.V.captions(Array.isArray(a) ? srt(a) : a, { hz: 8000 }).unread.say; }, "v.script": function (p, a) { return p.V.script([].concat(a).join("\n")).map(function (c) { return c.unread.say; }).filter(Boolean).join(" "); },
  "cues": function (p, a) { return p.V.captions(a, { hz: 8000 }).unread.say; },
  // the clips are made first, each script a whole of its own; what counts is what is then heard: words made now, and clips played
  "script.play": async function (p, a) { var c = p.V.script(a[0]), n, held = c[0].floor && c[0].floor.line; p.R.tape = []; p.w.played.length = 0; n = await handle(p, p.V.play(c.concat(a.slice(1)))); if (p.w.played.length > p.R.tape.length) p.R.tape.unshift(held && p.w.played.length === 1 ? norm(held) : "(" + (p.w.played.length - p.R.tape.length) + " clips)"); return n; },
  "lent": function (p, a) { return lent(p, [].concat(a)); }, "near": function (p, a) { return lent(p, a, a); }, "near.grows": function (p, a) { var b = a.slice(0, -1); return lent(p, b, b.slice(), null).then(function () { p.R.tape = []; b = a.slice(); var last = b.pop(), n = b.slice(); return lent(p, a, n, last); }); },
  "tile.play": function (p, a) { p.areas[0].value = a; return clicked(p, 0, "\u25b6 Play"); }, "tile.wav": function (p, a) { p.areas[0].value = a; return clicked(p, 0, "Save WAV"); }, "tile.words": function (p, a) { p.areas[0].value = a; return clicked(p, 0, "Save WAV"); },
  "tile.track": function (p, a) { p.areas[1].value = Array.isArray(a) ? srt(a) : a; return clicked(p, 1, "Save voice track"); },
  "cast.play": function (p, a) { p.areas[2].value = [].concat(a).join("\n"); return clicked(p, 2, "\u25b6 Play the scene"); }, "cast.lines": function (p, a) { p.areas[2].value = [].concat(a).join("\n"); return clicked(p, 2, "Save every line"); }, "cast.track": function (p, a) { return WAYS["tile.track"](p, a); },
  "video": video, "writer": function (p, a) { return writer(p, a.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("")); }, "writer.html": writer,
  // the second call comes while the first still speaks: what is wanted is wanted of the second
  "second": async function (p, a) { var h = p.V.say(a[0]); p.R.tape = []; var n = await handle(p, p.V.say(a[1])); await h.done; return n; }
};
var pages = {};
async function hand(row, bypass) {
  var k = bypass ? "bypass" : "page", p = pages[k] || (pages[k] = open(bypass)), told;
  p.V.stop(); p.R.tape = [];
  try { told = await WAYS[row.way](p, long(row.arg)); } catch (e) { told = "(stops) " + e.message; }
  p.V.stop(); return { tape: p.R.tape.slice(), told: String(told || "") };
}
var MUTE = /^(?:speak|wav|captions|script|play)$/;   // the engine's own: what they give back tells nobody
async function grade(row) {
  var g = await hand(row), t = g.tape, r = { handed: t, told: g.told }, fix = row.need === "figures" ? [SAID] : row.need === "letters" ? [SAIDL] : null, b;
  function same(x, y) { return JSON.stringify(x) === JSON.stringify(y); }
  // off: the way in is switched off (Video, the fourth ruling): nothing is handed over and the page says why
  if (row.need === "off") { r.grade = t.length ? "LEAK" : g.told === OFF ? "RIGHT" : "SILENT"; return r; }
  if (fix) {
    if (same(t, fix)) r.grade = MUTE.test(row.way) || g.told.indexOf(row.need === "figures" ? FIX : FIXL) >= 0 ? row.way === "video" && /captions are spoken/.test(g.told) ? "SILENT" : "RIGHT" : "SILENT";
    else r.grade = !t.length ? "SILENT" : row.need === "figures" && t.indexOf(SAID) > 0 ? "PARTIAL" : "LEAK";
    return r;
  }
  b = await hand(row, true); r.bypass = b.tape;
  r.grade = t.some(function (x) { return x === SAID || x === SAIDL; }) && !b.tape.some(function (x) { return x === SAID || x === SAIDL; }) ? "OVER" : /^\(stops\)|never ends/.test(g.told) || !same(t, b.tape) ? "CHANGED" : "RIGHT";
  return r;
}
// ---- mixed strings through the engine's entries, with a sign for every kind of thing the rule is about
var ATOMS = ["Boil the water. ", "Do not drink it", "Rest.", "wash", "\n", "\n\n", " ", " ", ". ", "? ", "! ", ", ", ": ", "; ", "- ", "\u2014", "\u2026", "...", "(", ")", "[", "]", "[HH AH0 L OW1]", "[=SH]", "\u201c", "\u201d", "'", "*", "**", "_", "`", "```", "#", "# ", "|", "<b>", "</b>", "<c>", "&", "&amp;", "/", "\\", "=", "=>", "->", "-->", "<", ">", "%", "\u00b0C", "$", "\u00a3", "\u00e9", "caf\u00e9", "na\u00efve", "\u2022 ", "\ud83d\ude42", "\u26a0\ufe0f", "\u2764", "mg", "mL", "Dr.", "St. ", "e.g. ", "No. ", "MAYA: ", "Warden", "NOT", "I", "a", "two", "ten", "half", "\t", "\u00a0", "\u200b", "\u00ad", "http://example.org/x", "(see)", "x", "+", "~", "^", "@", "\u2190", "\u2192", "\u00d7", "\u00b5"];
var FIGURES = ["5", "0", "12", "500 mg", "2.5", "1/2", "1:10", "\u00bd", "\u2153", "\u00b2", "\u2082", "\u2160", "\u2173", "\u2460", "\u2474", "\u2488", "\u2776", "\u24ff", "\u0663", "\u096b", "\uff15", "5\ufe0f\u20e3", "\ud835\udfd3", "\u0e53", "\u3007", "\u3021", "\u215f", "&#53;", "B12"], LETTERS = ["\u0416", "\u6c34", "\u05d0", "\u0623", "\u0915", "\ud55c"];
var seed = 5; function rnd(n) { var t = seed = seed + 0x6D2B79F5 | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) % n; }
function mixed() { var n = 1 + rnd(12), a = [], k = rnd(4), t; while (n--) a.push(ATOMS[rnd(ATOMS.length)]); if (k === 1) a.splice(rnd(a.length + 1), 0, FIGURES[rnd(FIGURES.length)]); if (k === 2) a.splice(rnd(a.length + 1), 0, LETTERS[rnd(LETTERS.length)]); t = a.join(rnd(2) ? "" : " "); return { t: t, fig: k === 1, let: k === 2 }; }
function engine(bypass) {
  var due = [], g = global; g.AudioContext = function () { this.state = "running"; this.currentTime = 0; this.destination = {}; this.createGain = function () { return { gain: {}, connect: function () {} }; }; this.createBuffer = function () { return { getChannelData: function () { return { set: function () {} }; } }; }; this.createBufferSource = function () { var s = { connect: function () {}, start: function () { due.push(function () { s.onended(); }); }, stop: function () {} }; return s; }; };
  var win = { Lantern: {}, addEventListener: function () {}, AudioContext: g.AudioContext };
  new Function("window", "self", "setTimeout", "clearTimeout", K.res.concat(["VOICE"]).map(K.mod).join("\n"))(win, win, function (f, ms) { if (ms < 1000) due.push(f); return 1; }, function () {});
  var R = listen(win.Lantern.resonance, bypass);
  R.drain = function () { var n = 0; while (due.length && n++ < 5000) due.shift()(); due.length = 0; }; return R;
}
var ENTRY = {
  speak: function (R, x) { R.speak(x); }, play: function (R, x) { R.play(x); R.drain(); }, list: function (R, x) { R.play(["Boil the water.", x, "Rest."]); R.drain(); },
  captions: function (R, x) { R.captions([{ start: 1, end: 2, text: "Boil the water." }, { start: 3, end: 4, text: x }, { start: 5, end: 6, text: "Rest." }], { hz: 8000 }); }, script: function (R, x) { R.script("MAYA: Boil the water.\n" + x + "\nGUARD: Rest."); },
  near: function (R, x) { var l = ["Boil the water.", x, "Rest."], run = {}; l.forEach(function (t) { var f = R.floorNext(run, { text: t, near: { list: l } }); if (f.say.length) { R.play(f.say); R.drain(); } }); }
};
// overruled by the ruling of 2026-12-26 (1.24.68, order k1): the same picture twice or more in a row (spaces between allowed)
// is a figure, and so are a pill, a drop, a spoon, a syringe and the half and quarter signs. Written by hand, not with R.figure.
var TWICE = /(\ud83d\ude42|\u26a0\ufe0f|\u2764)[ \t\u00a0]{0,8}\1/;
var ONE = /[\u25d0-\u25d7\u25dc-\u25e1\u25f4-\u25f7\u2bca\u2bcb\u2580-\u2587\u2589-\u2590\u2594-\u259f]|\ud83c[\udf13\udf17]|\ud83d[\udc8a\udca7\udc89]|\ud83e\udd44/;
function fuzz(n) {
  var A = engine(), B = engine(true), bad = [], c = {}, seen = {}, i, m, k = Object.keys(ENTRY);
  function take(R, e, x) { R.tape = []; try { ENTRY[e](R, x); } catch (y) { return ["(stops) " + y.message]; } return R.tape; }
  for (i = 0; i < n; i++) {
    m = mixed();
    seen[m.t] = 1;
    k.forEach(function (e) {
      // sounds in brackets are no figure where they stand alone, and are one beside a word (RES_FLOOR)
      var spelt = m.t.indexOf("[HH AH0 L OW1]") >= 0 && (/^(?:speak|play)$/.test(e) ? /\w/.test(m.t.split("[HH AH0 L OW1]").join("").split("[=SH]").join("")) : true), fig = m.fig || spelt || TWICE.test(m.t) || ONE.test(m.t);
      var a = take(A, e, m.t).slice(), g = "RIGHT", s = JSON.stringify(a), b;
      if (fig) g = s === JSON.stringify([SAID]) ? g : a.indexOf(SAID) > 0 ? "PARTIAL" : a.length ? "LEAK" : "SILENT";
      else if (m.let) g = s === JSON.stringify([SAIDL]) ? g : a.length === 1 && a[0] === SAID ? "OVER" : a.length ? "LEAK" : "SILENT";
      else { b = JSON.stringify(take(B, e, m.t)); g = s === b ? g : a[0] === SAID || a[0] === SAIDL ? "OVER" : "CHANGED"; }
      c[g] = (c[g] || 0) + 1; if (g !== "RIGHT") bad.push({ entry: e, text: m.t, grade: g, handed: a });
    });
  }
  return { count: c, bad: bad, distinct: Object.keys(seen).length };
}
module.exports = { engine: engine, fuzz: fuzz, listen: listen, SAID: SAID, SAIDL: SAIDL };
async function main() {
  var rows = JSON.parse(fs.readFileSync(GRADE ? IN : path.join(DIR, "inputs.json"), "utf8")), out = [], i, g, r, f, count = {}, known, pass = 0, still = 0, mended = 0, fail = 0;
  rows = rows.rows || rows;
  if (!GRADE) { r = JSON.parse(fs.readFileSync(path.join(DIR, "ruled.json"), "utf8")).rows; rows.forEach(function (x) { Object.assign(x, r[x.id]); }); }
  if (!GRADE) { known = {}; JSON.parse(fs.readFileSync(path.join(DIR, "known.json"), "utf8")).rows.forEach(function (x) { known[x.id] = x; }); }
  for (i = 0; i < rows.length; i++) {
    r = rows[i]; g = await grade(r); count[g.grade] = (count[g.grade] || 0) + 1;
    if (GRADE) { out.push(Object.assign({ id: i + 1 }, r, g)); continue; }
    var k = known[r.id], now = K_short(g.handed);
    if (g.grade === "RIGHT" && !(r.need === "words" && now !== r.handed)) { if (k) mended++; pass++; continue; }
    if (k && g.grade === k.grade && now === r.handed) { still++; continue; }
    fail++; console.log("FAIL row " + r.id + " [" + r.way + "] " + JSON.stringify(r.arg).slice(0, 160) + "  " + g.grade + ": " + now.slice(0, 200) + "   told: " + g.told.slice(0, 120));
  }
  if (GRADE) { fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(count); process.exit(0); }
  f = fuzz(1500); if (f.bad.length) { fail += f.bad.length; f.bad.slice(0, 10).forEach(function (x) { console.log("FAIL mixed " + JSON.stringify(x)); }); }
  console.log(pass + " right, " + still + " known wrong today, " + mended + " mended since, " + fail + " fail; mixed strings: " + JSON.stringify(f.count));
  if (!fail) console.log("ALL REVIEW5 VOICE WHOLE 1267 CHECKS PASS");
  process.exit(fail ? 1 : 0);
}
function K_short(t) { var s = t.join(" | "); return s.length > 400 ? s.slice(0, 300) + " ... (" + t.length + " sentences, " + require("crypto").createHash("sha256").update(s).digest("hex").slice(0, 12) + ")" : s; }
module.exports.short = K_short;
if (require.main === module) main().catch(function (e) { console.log("FAIL the test stopped: " + e.stack); process.exit(1); });
