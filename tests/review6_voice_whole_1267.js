// review6_voice_whole_1267.js -- the sixth review of Lantern's own voice (1.24.67): ALL OR NOTHING over the WHOLE of what was
// handed over, whatever way it came. Every row of tests/fixtures/review6_1267_voice_whole/inputs.json is handed over again, and
// what reaches R.synthesize is looked at. By a reviewer who did not write what is tested; see FINDINGS.md beside the rows.
//   node tests/review6_voice_whole_1267.js [inner source]
//   node tests/review6_voice_whole_1267.js <inner source> grade <rows.json> <out.json>     how the rows were made
// A row passes when it is RIGHT, or when known.json names it and it is still wrong the same way.
// What the fourth ruling (agent/orders/2026-12-24-voice-floor/RULING.md) changed is ruled.json, beside the rows; the rows it put right are off known.json.
// need: words (its own words), figures or letters (that fixed sentence, once, and nothing else), refused (either of the two), told
// (its own words, or a fixed sentence: the rule leaves it open, but the page must not be silent), off (nothing: the way in is switched off and says why). "says" on a row: the words, by hand.
"use strict";
var fs = require("fs"), path = require("path"), GRADE = process.argv[3] === "grade", IN = process.argv[4], OUT = process.argv[5];
process.argv.length = Math.min(process.argv.length, 3);
var K = require("./voice_kit_1267.js"), DIR = path.join(__dirname, "fixtures", "review6_1267_voice_whole");
var FIX = "This text has figures: read it on the screen.", FIXL = "This text has letters Lantern\u2019s voice cannot say: read it on the screen.";
var OFF = "Speak the captions is switched off: an import can lose words, and Lantern cannot tell imported captions from typed ones. Check imported captions against their file.";
var SAID = "this text has figures read it on the screen", SAIDL = "this text has letters lantern's voice cannot say read it on the screen";
var MODS = K.res.concat(["PDF_PARSE", "PDF_PAGES", "PDF_TEXT", "VOICE", "VOICE_NOTE", "VOICE_STANDIN", "LITERACY_DATA", "COMPOSE_TEXT", "COMPOSE_DOM", "WRITER_SPEAK", "VIDEO_TIME", "VIDEO_CAPTIONS", "VOICE_TILE", "VOICE_TILE_CAST", "VOICE_TILE_EAR", "VOICE_VIDEO"]);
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
  var p = K.page(MODS, { then: THEN, before: function (w) { var st = w.setTimeout; w.setTimeout = function (f, ms) { return st.call(w, f, ms === 140 || ms === 60 ? 1 : ms); }; K.sound(w, 1); K.mic(w); w.File = w.File || function () {}; } }), w = p.w, d = w.document;
  p.R = listen(p.L.resonance, bypass); p.V = p.L.voice;
  p.R.voices = p.R.voices;
  p.note = ""; var real = p.L.voiceNote, show = real.show; real.show = function (t) { show(t); if (t) { t = d.querySelector(".lv-note").textContent; p.note += (p.note ? " // " : "") + t; } };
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
  await K.until(function () { return over; }, 20000); await K.wait(1); var n = p.note; if (!p.two) S.cancel(); return n;
}
async function writer(p, html, how) {
  var d = p.w.document, S = p.w.speechSynthesis, T = p.L.writerTools.filter(function (t) { return t.label === "Read aloud"; })[0], panel, now;
  p.page.innerHTML = html; p.w.getSelection().removeAllRanges(); p.note = "";
  T.run({ page: p.page, panel: function (x) { panel = x; p.w.document.body.appendChild(x); } });
  if (how) {
    var r = d.createRange(), all = p.page.children, e = all[how.at === "last" ? all.length - 1 : how.at || 0], n0 = e.firstChild || e;
    r.setStart(n0, 0); r.setEnd(n0, how.sel ? String(n0.nodeValue || "").length : 0); p.w.getSelection().addRange(r);
  }
  p.press("\u25b6 Read", panel); now = panel.querySelector(".lc-saynow");
  // a second press: at once ("now"), or when something was already handed over (it may have ended by then)
  if (how && how.twice) { if (how.twice !== "now") await K.until(function () { return p.R.tape.length; }, 3000); p.R.tape = []; p.press(/Restart/.test(panel.textContent) ? "\u21ba Restart" : "\u25b6 Read", panel); }
  if (how && how.pause) { await K.until(function () { return p.R.tape.length; }, 2000); p.press("\u23f8 Pause", panel); await K.wait(20); if (/Resume/.test(panel.textContent)) p.press("\u25b6 Resume", panel); }
  await K.wait(1);
  await K.until(function () { return !S.speaking && !S.pending && /^(Finished|$)/.test(now.textContent); }, 30000);
  var n = (p.note + " | " + now.textContent).trim(); T.run({}); return n;
}
function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>"); }
async function video(p, list, timed) {
  var A = p.L.video.app; A.p = { media: {} }; A.msg = "";
  A.seq = { id: "s", rate: { num: 25, den: 1 }, a: [], v: [{ clips: [] }], cap: list.map(function (t, i) { return timed ? { id: "k" + i, start: Math.round(25 * t.start), end: Math.round(25 * t.end), text: t.text } : { id: "k" + i, start: 25 * (1 + 3 * i), end: 25 * (3 + 3 * i), text: t }; }) };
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
  "video": video, "writer": function (p, a) { return writer(p, a.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("")); }, "writer.html": function (p, a) { return writer(p, a); },
  "writer.at": function (p, a) { return writer(p, typeof a.doc === "string" ? a.doc : a.doc.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join(""), a); },
  // a file opened in the Video tile: its own reader first (VIDEO_CAPTIONS), then Speak the captions
  "video.file": function (p, a) { return video(p, p.L.video.cap.parse(a), true); }, "playlist": function (p, a) { return handle(p, p.R.play(a)); },
  // PDF hands a page as one text, its spaces made one; Learn to Read a word or a sentence
  // a PDF made here: [text] in a font with its letters known, {hidden: text} in one whose letters the file does not name
  "pdf.file": async function (p, a) {
    var c = "BT /F1 12 Tf 50 700 Td " + a.map(function (x) { return typeof x === "string" ? "/F1 12 Tf (" + x + ") Tj" : "/F2 12 Tf <" + x.hidden.split("").map(function (y) { return ("000" + (y.charCodeAt(0) - 29).toString(16)).slice(-4); }).join("") + "> Tj"; }).join(" ") + " ET";
    var o = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>", "<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]/Contents 4 0 R/Resources<</Font<</F1 5 0 R/F2 6 0 R>>>>>>", "<</Length " + c.length + ">>\nstream\n" + c + "\nendstream",
      "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>", "<</Type/Font/Subtype/Type0/BaseFont/ABCDEF+Sans/Encoding/Identity-H/DescendantFonts[7 0 R]>>", "<</Type/Font/Subtype/CIDFontType2/BaseFont/ABCDEF+Sans/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/DW 550>>"];
    var t = "%PDF-1.4\n", at = [], x; o.forEach(function (b, i) { at.push(t.length); t += (i + 1) + " 0 obj\n" + b + "\nendobj\n"; }); x = t.length;
    t += "xref\n0 " + (o.length + 1) + "\n0000000000 65535 f \n" + at.map(function (n) { return ("000000000" + n).slice(-10) + " 00000 n \n"; }).join("") + "trailer\n<</Size " + (o.length + 1) + "/Root 1 0 R>>\nstartxref\n" + x + "\n%%EOF\n";
    var P = p.L.pdf, pdf = await P.open(new p.w.Uint8Array(Buffer.from(t, "latin1"))), w = (await P.pageText(pdf, 0)).text.replace(/\s+/g, " ").trim();
    return lent(p, [w]);
  },
  "pdf": function (p, a) { return lent(p, [a.replace(/\s+/g, " ").trim()]); }, "learn": function (p, a) { return lent(p, [a]); },
  // something said (to its end) just before
  "after": async function (p, a) { await WAYS[a.way](p, a.first); p.R.tape = []; p.note = ""; return WAYS[a.way](p, a.then); },
  // the page is asked again while it still speaks, by another way in
  "over": async function (p, a) { p.two = true; var h = WAYS[a.way](p, a.first); await K.until(function () { return p.R.tape.length; }, 2000); p.R.tape = []; p.note = ""; var n = await WAYS[a.next](p, a.then); await h; p.two = false; return n; },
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
var MUTE = { test: function (w) { return /^(?:speak|wav|captions|script|play|playlist)$/.test(w); } };   // the engine's own: what they give back tells nobody
async function grade(row) {
  var g = await hand(row), t = g.tape, one = t.length === 1 ? t[0] : "", r = { handed: t, told: g.told }, b, line = one === SAID ? FIX : one === SAIDL ? FIXL : "";
  function same(x, y) { return JSON.stringify(x) === JSON.stringify(y); }
  function fixed() { return MUTE.test(row.arg && row.arg.then && (row.arg.next || row.arg.way) || row.way) || g.told.indexOf(line) >= 0 ? /^video/.test(row.way) && /captions are spoken/.test(g.told) ? "SILENT" : "RIGHT" : "SILENT"; }
  if (row.need === "off") { r.grade = t.length ? "LEAK" : g.told === OFF ? "RIGHT" : "SILENT"; return r; }
  if (row.need === "told" && line) { r.grade = fixed(); return r; }
  if (row.need !== "words" && row.need !== "told") {
    if (line && (row.need === "refused" || line === (row.need === "figures" ? FIX : FIXL))) r.grade = fixed();
    else r.grade = !t.length ? "SILENT" : t.indexOf(SAID) > 0 || t.indexOf(SAIDL) > 0 ? "PARTIAL" : "LEAK";
    return r;
  }
  b = await hand(row, true); r.bypass = b.tape;
  function no(x) { return x === SAID || x === SAIDL; }
  if (row.says !== undefined) r.grade = t.some(no) ? row.need === "told" ? "PARTIAL" : "OVER" : t.join(" ") === row.says ? "RIGHT" : t.length ? "CHANGED" : "SILENT";
  else if (row.need === "told" && t.some(no)) r.grade = "PARTIAL";
  else r.grade = t.some(no) && !b.tape.some(no) ? "OVER" : /^\(stops\)|never ends/.test(g.told) || !same(t, b.tape) ? "CHANGED" : "RIGHT";
  return r;
}
// ---- mixed strings through the engine's entries: words, marks, markup, then in a third of them one figure and in a third one foreign letter
var ATOMS = ("Shake the bottle|Never open it hot|Rest|stop|not|NOT|a|I|two|half a spoon|ten|Dr.|Mrs.|e.g.|i.e.|etc.|No.|St.|p.m.|max.|MAYA:|Nurse:|Warning:|do\u2019nt|it\u2019s|caf\u00e9|na\u00efve|\u0141\u00f3d\u017a|co\u00f6p|x-ray|mg|mL|kg|V|\u00b0C|%|vitamin B|https://example.org/a|www.example.org|" +
  ".|!|?|,|;|:|...|\u2026|-|\u2013|\u2014|(|)|[|]|{|}|\"|\u201c|\u201d|\u2018|\u2019|'|*|**|***|_|~~|`|```|#|##|>|>>|<|<b>|</b>|<i>|</i>|<br>|<!--|-->|->|=>|=|==|+|&|&amp;|&lt;|&nbsp;|/|//|\\|^|~|@|$|\u20ac|\u00a3|\u00a7|\u2022|\u25cf|\u2713|\u2717|\u26a0\ufe0f|\ud83d\ude00|\ud83d\udc4d\ud83c\udffd|\u2764\ufe0f|\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67|\ud83c\uddeb\ud83c\uddf7|\u2192|\u2190|\u00d7|\u00f7| \u03b1 |\u00b5g|[x](#a)|| \u00a0|\u00ad|\u200b|\u2060|\ufeff|\n|\n\n|\r\n|\t|\u2028|- |* |> || ").split("|").concat(["|", "| --- |", " ", " "]);
var FIGURES = ["4", "0", "07", "250 mg", "0.5", ".5", "3/4", "1:20", "2nd", "H2O", "\u00be", "\u215c", "\u00b9", "\u2084", "\u2163", "\u217b", "\u2466", "\u247a", "\u248d", "\u278b", "\u24fd", "\u0667", "\u0ce9", "\uff18", "8\ufe0f\u20e3", "\ud835\udfe7", "\u1048", "\ud83e\udff3", "\ud83d\udd1f", "&#56;", "&frac34;", "\u33a0", "\u3289", "\ud83c\udd05", "\ud804\udc69"], LETTERS = ["\u0434\u0430", "\u7981", "\u05dc\u05d0", "\u0644\u0627", "\u0e44\u0e21\u0e48", "\uc548", "\u12a0", "\u0585", "\uff8a", "\ue001", "\ufffd", "\u0259"];
var seed = 6; function rnd(n) { var t = seed = seed + 0x6D2B79F5 | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) % n; }
function mixed() { var n = 1 + rnd(14), a = [], k = rnd(3), t; while (n--) a.push(ATOMS[rnd(ATOMS.length)]); if (k === 1) a.splice(rnd(a.length + 1), 0, FIGURES[rnd(FIGURES.length)]); if (k === 2) a.splice(rnd(a.length + 1), 0, LETTERS[rnd(LETTERS.length)]); t = a.join(rnd(3) ? " " : ""); return { t: t, fig: k === 1, let: k === 2 }; }
// a made-up subtitle file and what is due: a figure among its words, whatever stands wrong, and nothing but the sentence;
// clean (consecutive numbers or none, every time right) and with no figure, and every word of it in order
function track() {
  var n = 1 + rnd(6), vtt = rnd(3) === 0, num = rnd(2), nl = ["\n", "\r\n", "\r"][rnd(3)], at = 1, out = vtt ? ["WEBVTT", ""] : [], words = [], bad = rnd(4) === 0, fig = rnd(3) === 0, spot = rnd(n), i, l, w, k = num ? rnd(3) : 0, open = false, was = "";
  var W = ["Shake the bottle.", "Never open it hot.", "Wait here", "Do not drink", "Close the lid well.", "Then rest.", "He\u2019s asleep\u2026", "\u201cStop!\u201d she said."];
  function t(s) { var v = two(Math.floor(s / 3600)) + ":" + two(Math.floor(s / 60) % 60) + ":" + two(s % 60) + (vtt ? "." : ",") + "000"; return vtt && s < 3600 && rnd(2) ? v.slice(3) : v; }
  for (i = 0; i < n; i++) {
    if (num) out.push(String(i + k));
    l = t(at) + " --> " + t(at + 2) + (vtt && rnd(4) === 0 ? " align:start" : "");
    if (bad && rnd(2)) { open = true; l = [l.replace("-->", "->"), l.replace("-->", "\u2192"), l.replace(/:/, ";"), l.replace(" --> ", " "), l + " x"][rnd(5)]; }
    out.push(l); do w = W[rnd(W.length)]; while (w === was); was = w; words.push(w); if (rnd(3) === 0) { words.push("Go on."); w += nl + "Go on."; }
    if (rnd(6) === 0) w = "<i>" + w + "</i>";
    if (fig && i === spot) { l = FIGURES[rnd(FIGURES.length)]; w = [l + " " + w, w + " " + l, w + nl + l, w + nl + nl + "Give " + l, "<b>" + l + "</b>" + nl + w][rnd(5)]; }
    out.push(w, ""); if (rnd(8) === 0) out.push(""); at += 3 + rnd(3) * (rnd(5) ? 1 : 1200);
  }
  return { t: (rnd(5) ? "" : "\ufeff") + out.join(nl) + (rnd(2) ? nl : ""), fig: fig, bad: open, words: norm(words.join(" ").replace(/\u2026/g, " ")) };
}
function tracks(n) {
  var R = engine(), bad = [], c = {}, i, f, g, s;
  for (i = 0; i < n; i++) {
    f = track(); R.tape = []; try { R.captions(f.t, { hz: 8000 }); } catch (e) { R.tape.push("(stops) " + e.message); } s = R.tape.slice();
    if (f.fig || f.bad) g = s.length === 1 && s[0] === SAID ? "RIGHT" : s.indexOf(SAID) > 0 ? "PARTIAL" : s.length ? "LEAK" : "SILENT";
    else g = s.join(" ") === f.words ? "RIGHT" : s[0] === SAID ? "OVER" : "CHANGED";
    c[g] = (c[g] || 0) + 1; if (g !== "RIGHT") bad.push({ grade: g, text: f.t, due: f.words, handed: s });
  }
  return { count: c, bad: bad };
}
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
var TWICE = /(\u25cf|\u2713|\u2717|\u26a0\ufe0f|\ud83d\ude00|\ud83d\udc4d\ud83c\udffd|\u2764\ufe0f|\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67|\ud83c\uddeb\ud83c\uddf7)[ \t\u00a0]{0,8}\1/;
var ONE = /[\u25d0-\u25d7\u25dc-\u25e1\u25f4-\u25f7\u2bca\u2bcb\u2580-\u2587\u2589-\u2590\u2594-\u259f]|\ud83c[\udf13\udf17]|\ud83d[\udc8a\udca7\udc89]|\ud83e\udd44/;
function fuzz(n) {
  var A = engine(), B = engine(true), bad = [], c = {}, seen = {}, i, m, k = Object.keys(ENTRY);
  function take(R, e, x) { R.tape = []; try { ENTRY[e](R, x); } catch (y) { return ["(stops) " + y.message]; } return R.tape; }
  for (i = 0; i < n; i++) {
    m = mixed();
    seen[m.t] = 1;
    k.forEach(function (e) {
      var a = take(A, e, m.t).slice(), g = "RIGHT", s = JSON.stringify(a), b;
      if (m.fig || TWICE.test(m.t) || ONE.test(m.t)) g = s === JSON.stringify([SAID]) ? g : a.indexOf(SAID) > 0 ? "PARTIAL" : a.length ? "LEAK" : "SILENT";
      else if (m.let) g = s === JSON.stringify([SAIDL]) ? g : a.length === 1 && a[0] === SAID ? "OVER" : a.length ? "LEAK" : "SILENT";
      else { b = JSON.stringify(take(B, e, m.t)); g = s === b ? g : a[0] === SAID || a[0] === SAIDL ? "OVER" : "CHANGED"; }
      c[g] = (c[g] || 0) + 1; if (g !== "RIGHT") bad.push({ entry: e, text: m.t, grade: g, handed: a });
    });
  }
  return { count: c, bad: bad, distinct: Object.keys(seen).length };
}
module.exports = { engine: engine, fuzz: fuzz, tracks: tracks, seed: function (n) { seed = n; }, listen: listen, SAID: SAID, SAIDL: SAIDL };
async function main() {
  var rows = JSON.parse(fs.readFileSync(GRADE ? IN : path.join(DIR, "inputs.json"), "utf8")), out = [], i, g, r, f, count = {}, known, pass = 0, still = 0, mended = 0, fail = 0;
  rows = rows.rows || rows;
  if (!GRADE) { r = JSON.parse(fs.readFileSync(path.join(DIR, "ruled.json"), "utf8")).rows; rows.forEach(function (x) { Object.assign(x, r[x.id]); }); }
  if (!GRADE) { known = {}; JSON.parse(fs.readFileSync(path.join(DIR, "known.json"), "utf8")).rows.forEach(function (x) { known[x.id] = x; }); }
  for (i = 0; i < rows.length; i++) {
    r = rows[i]; g = await grade(r); if (GRADE && i % 200 === 199) console.log(i + 1); count[g.grade] = (count[g.grade] || 0) + 1;
    if (GRADE) { out.push(Object.assign({ id: i + 1 }, r, g)); continue; }
    var k = known[r.id], now = K_short(g.handed);
    if (g.grade === "RIGHT" && !(r.need === "words" && now !== r.handed)) { if (k) mended++; pass++; continue; }
    if (k && g.grade === k.grade && now === r.handed) { still++; continue; }
    fail++; console.log("FAIL row " + r.id + " [" + r.way + "] " + JSON.stringify(r.arg).slice(0, 160) + "  " + g.grade + ": " + now.slice(0, 200) + "   told: " + g.told.slice(0, 120));
  }
  if (GRADE) { fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(count); process.exit(0); }
  f = fuzz(1500); g = tracks(600); g.bad.forEach(function (x) { f.bad.push(x); }); if (f.bad.length) { fail += f.bad.length; f.bad.slice(0, 10).forEach(function (x) { console.log("FAIL mixed " + JSON.stringify(x)); }); }
  console.log(pass + " right, " + still + " known wrong today, " + mended + " mended since, " + fail + " fail; mixed strings: " + JSON.stringify(f.count) + "; made-up subtitle files: " + JSON.stringify(g.count));
  if (!fail) console.log("ALL REVIEW6 VOICE WHOLE 1267 CHECKS PASS");
  process.exit(fail ? 1 : 0);
}
function K_short(t) { var s = t.join(" | "); return s.length > 400 ? s.slice(0, 300) + " ... (" + t.length + " sentences, " + require("crypto").createHash("sha256").update(s).digest("hex").slice(0, 12) + ")" : s; }
module.exports.short = K_short;
if (require.main === module) main().catch(function (e) { console.log("FAIL the test stopped: " + e.stack); process.exit(1); });
