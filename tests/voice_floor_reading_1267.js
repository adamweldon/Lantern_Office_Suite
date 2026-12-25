// voice_floor_reading_1267.js -- the floor (1.24.67, 2026-12-24): Lantern's own voice speaks no figure. A sentence that holds one is
// not spoken, nor any part of it; a fixed sentence stands in its place, once for a run of them. The ruling: agent/orders/
// 2026-12-24-voice-floor/RULING.md, F; the design and the names: PLAN-F.md. What is looked at is what reaches the synthesiser
// (R.synthesize, the one place where words become sound), whatever way the text came.
// Usage: node tests/voice_floor_reading_1267.js [inner source] [f1|f2|f3|all]      f2 holds f1's checks too; all: everything.
//        node tests/voice_floor_reading_1267.js <the page BEFORE the floor> record   writes the two fixtures (done 2026-12-24)
"use strict";
var K = require("./voice_kit_1267.js"), fs = require("fs"), path = require("path"), crypto = require("crypto");
var PART = process.argv[3] || "all", DIR = path.join(__dirname, "fixtures", "voice_floor_1267"), N = /\p{N}/u;
var FIX = "A line with figures: read it on the screen.", SAID = "a line with figures read it on the screen";
var DEVICE = [["Alice", "en-US"], ["Otto", "de-DE"]];
function check(part, name, ok, info) { if (PART === "all" || PART === part || PART === "f2" && part === "f1") K.check("own", part + " " + name, ok, info); }
function some(part, name, bad, of) { check(part, name + " (" + of + ")", of > 0 && !bad.length, bad.length + " wrong: " + JSON.stringify(bad.slice(0, 3))); }
function norm(s) { return String(s).toLowerCase().replace(/[^a-z'\[\]]+/g, " ").trim(); }
// ---- the synthesiser listened to: R.tape is what it was handed, a string of words for each time; R.phones the sounds themselves
function listen(R) {
  R.wake(); R.tape = []; R.phones = [];
  R.synthesize = function (ph, o) {
    var w = [], on = null; ph.forEach(function (x) { if (!x.word) { on = null; return; } if (x.word !== on) w.push(x.word); on = x.word; });
    R.tape.push(norm(w.join(" "))); R.phones.push(ph.map(function (x) { return x.p + (x.stress || "") + (x.mark || ""); }).join(" "));
    return { samples: new Float32Array(160), rate: o && o.hz || 24000, events: ph.map(function (x, i) { return { type: "sound", i: i, p: x.p, word: x.word, start: i / 1e4, end: (i + 1) / 1e4 }; }) };
  };
  return R;
}
var R = listen(K.engine().resonance);
function heard(f) { R.tape = []; R.phones = []; try { f(); } catch (e) { R.tape.push("(stops) " + e.message); } return R.tape; }
function speak(t) { return heard(function () { R.speak(t); }); }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function hash(a) { return crypto.createHash("sha256").update(a.join("\n")).digest("hex").slice(0, 16); }
var MODS = K.res.concat(["VOICE", "VOICE_NOTE", "VOICE_STANDIN", "LITERACY_DATA", "VOICE_TILE", "VOICE_TILE_CAST", "VOICE_TILE_EAR"]), THEN = "window.Lantern.apps={};window.Lantern.register=function(i,a){window.Lantern.apps[i]=a;};";
function open(o) { o = o || {}; var p = K.page(o.only || MODS, { then: THEN, store: o.store, before: function (w) { K.sound(w); K.mic(w); if (o.device) K.device(w, o.device, { ms: 1 }); } }); if (p.L.resonance) p.R = listen(p.L.resonance); p.tape = function () { return p.R.tape; }; p.note = function () { var n = p.w.document.querySelector(".lv-note"); return n ? n.textContent : ""; }; return p; }
async function lent(p, texts, near, voice) {
  p.R.tape = []; var i = 0, over = false, told = [];
  (function next() { if (i >= texts.length) { over = true; return; } var u = new p.w.SpeechSynthesisUtterance(texts[i]); if (voice) u.voice = p.w.speechSynthesis.getVoices().filter(function (v) { return v.name === voice; })[0]; if (near) u.near = { list: near, at: i }; u.onend = u.onerror = function (e) { told.push(e.type); i++; next(); }; p.w.speechSynthesis.speak(u); })();
  await K.until(function () { return over; }, 8000); return { tape: p.tape(), told: told, over: over };
}
// ---- the two things that must stay as they were
function ours() { // Lantern's own sentences with no figure, out of the page's strings: every nth
  var out = [], seen = {}, m, re = /"((?:[^"\\\n]|\\.){50,700})"/g, t;
  while ((m = re.exec(K.src))) { try { t = JSON.parse("\"" + m[1].replace(/\\x([0-9a-f]{2})/gi, "\\u00$1").replace(/\\u002F/gi, "/").replace(/\\'/g, "'") + "\""); } catch (e) { continue; } t = t.replace(/<\/(?:p|li|h\d)>/g, "\n\n").replace(/<[^>]*>/g, "").trim(); if (N.test(t) || seen[t] || !/^[A-Z][a-z]+ [a-z]/.test(t) || !/[.!?]$/.test(t) || /[{}<>=;|\\]/.test(t) || t.split(/\s+/).length < 9) continue; seen[t] = 1; out.push(t); }
  var n = Math.max(1, Math.floor(out.length / 420)); return out.filter(function (x, i) { return i % n === 0; });
}
var HAND = ["Do not drink it.", "No. Stop!", "Take two tablets, then rest.", "Half a cup of sugar, a pinch of salt.", "Dr. Moyo said no.", "Boil the water; let it cool.", "STOP: the wire is live.", "- wash your hands\n- dry them\n- cover the pot", "# Fever\n\nGive water often.\n\nKeep the child cool.", "**Never** mix bleach and acid.", "*Wash it. Dry it.* Then rest.", "Is it safe? No! Leave it.", "Wait... then pour.", "Wait\u2026 then pour.", "He said \u201cgo home.\u201d So she did.", "Connect plus to plus.", "The + lead, then the - lead.", "either / or", "See https://example.org/water for more.", "```\nprint(x)\n```\nThat is the program.", "x-ray film", "a 'small' jar", "Fifty percent", "one\ntwo\nthree", "", "   ", "...", "\u4e0d\u8981\u559d", "\u0412\u043d\u0438\u043c\u0430\u043d\u0438\u0435. Boil it.", "\u274c Drink this", "Caf\u00e9 au lait.", "[HH AH0 L OW1]", "Say [HH AH0 L OW1] to her.", "[=SH]", "e.g. a goat, i.e. an animal, etc.", "p.m. and a.m.", "Row, row, row your boat", "I. Introduction", "Stage IV", "K\u00f6nig & Co.", "What?! No...", "rice\tbeans\toil", "The pump (a hand pump) works.", "Mix it: water, salt, sugar.", "\"Go,\" he said.", "It\u2019s dry.", "A/B switch", "Tea \u2013 hot \u2013 for all"];
function device() {
  return ["Give 5 mg.", "The answer is no. 5 mg is too much.", "Take 1 \u2013 500 mg tablet at 6:15 am.", "Boil it well. Add \u00bd tsp salt. Rest.", "Dose:\n\n5 mg", "- wash\n- give 2.5 mL\n- rest", "Mix 1:10, stir.", "\u0935 \u0966\u0967 kg", "Day 1 1/2 tablet", "Nothing to count here. Rest."].concat(HAND.filter(function (t) { return /\w/.test(t); }));
}
async function device_log(p) {
  var out = {}, t, i, h, D = device();
  for (i = 0; i < D.length; i++) {
    t = D[i]; p.w.deviceLog.length = 0; h = p.L.voice.say(t, { voice: "device:Alice" }); await Promise.race([h.done, K.wait(3000)]); var a = p.w.deviceLog.slice();
    p.w.deviceLog.length = 0; h = p.L.voice.say(t, { voice: "device:Otto", lang: "de" }); await Promise.race([h.done, K.wait(3000)]); var b = p.w.deviceLog.slice();
    p.w.deviceLog.length = 0; await lent(p, [t], null, "Alice"); out[t] = { say: a, unread: p.L.voice.say(t, { voice: "device:Alice" }).unread.say, german: b, lent: p.w.deviceLog.slice(), engine: p.tape().length }; p.L.voice.stop(); await K.wait(3);
  }
  return out;
}
if (PART === "record") {
  if (K.all.indexOf("RES_FLOOR") >= 0) { console.log("this page has the floor already: nothing recorded"); process.exit(1); }
  fs.mkdirSync(DIR, { recursive: true });
  var rows = HAND.concat(ours()).map(function (t) { var a = speak(t).slice(); return { text: t, says: a, sounds: hash(R.phones) }; });
  fs.writeFileSync(path.join(DIR, "prose_before.json"), JSON.stringify({ about: "What reached the synthesiser on the page before the floor (commit in PLAN-F.md), for text with no figure: the words of each sentence and a hash of its sounds. Written by tests/voice_floor_reading_1267.js record.", rows: rows }, null, 1) + "\n");
  device_log(open({ device: DEVICE })).then(function (o) { fs.writeFileSync(path.join(DIR, "device_before.json"), JSON.stringify({ about: "What a device with voices of its own was handed on the page before the floor, figures and all.", rows: o }, null, 1) + "\n"); console.log(rows.length + " texts and " + Object.keys(o).length + " for the device recorded"); process.exit(0); });
} else K.run("FLOOR READING", async function () {
  var bad, n, p, h, r, x, i, A = "Boil the water first.", Z = "Then let it rest.", a = "boil the water first", z = "then let it rest";
  // ---- 1. every character that is a figure, whatever the script (Unicode Nd, Nl, No), and the signs that hold one
  bad = []; n = 0; for (i = 0; i < 0x110000; i++) { if (i >= 0xd800 && i < 0xe000) continue; x = String.fromCodePoint(i); if (!N.test(x) && !/[0-9]/.test(i < 0x10000 && i > 127 ? x.normalize("NFKD") : "") && i !== 0x1f51f && i !== 0x1f4af) continue; n++; r = speak("Give " + x + " spoons now."); if (!same(r, [SAID])) bad.push("U+" + i.toString(16) + " " + r.join(" | ")); }
  some("f1", "every figure of every script holds its whole sentence back", bad, n);
  // ---- 2. a few hundred amounts, each alone, between two sentences, on a line of its own, and through play
  var AM = [], D = ["1", "2.5", "10", "0.5", "1/2", "\u00bd", "1\u00bd", "1 1/2", "...5", ".5", "0. 5", "1,000", "1\u202f500", "10^3", "10\u00b3", "\u0665", "\u096b", "\uff15", "\u2460", "\u2163"], U = [" mg", "mg", " mL every day", " tablets", " \u00b0C", "%", " V", ""];
  D.forEach(function (d) { U.forEach(function (u) { AM.push(d + u); }); });
  ["2-3 tablets", "2\u20133 tablets", "2 \u2013 500 mg", "10-<15 kg", "1:10", "6:15 am", "14:30 hrs", "every 4 - 6 hours", "-18 \u00b0C", "- 5 \u00b0C", "\u2212 5 V", "=> 38 \u00b0C", "\u2265 38 \u00b0C", "120/80 HR 72", "1 h 30 m", "3/4 drops", "5 \u00b5g", "5 mcg", "10 x 10", "H2SO4", "B12", "1st", "the 1990s", "24-12-2026", "+263 77 123", "$5", "\u00a35.50", "2 tsp.", "5 mg/kg/day", "10\u202620 mg", "2 of 500 mg", "p. 53", "(5 mg)", "[5 mg]", "\u201c5 mg\u201d", "5\ufe0f\u20e3 drops", "&frac12; cup", "v1.24.67", "10e-3 M", "0x1F", "\u33a1 5", "1OO mg", "https://example.org/p5", "`5 mg`", "**5 mg**", "*5* mg", "5!", "#5", "no. 5", "approx. 5 mg", "5 mg i.v. q.i.d. p.r.n.", "5 mg b.d. Give slowly"].forEach(function (t) { AM.push(t); });
  bad = []; AM.forEach(function (t) { r = speak("Give " + t).slice(); if (!same(r, [SAID])) bad.push([t, r]); }); some("f1", "a line with an amount: the fixed sentence and nothing else", bad, AM.length);
  bad = []; AM.forEach(function (t) { r = speak(A + " Give " + t + ". " + Z).slice(); if (r[0] !== a || r.indexOf(SAID) !== 1 || r.length > 3 || r.length === 3 && r[2] !== z) bad.push([t, r]); }); some("f1", "between two sentences: the first is said, then the fixed sentence, then the last or nothing", bad, AM.length);
  bad = []; AM.forEach(function (t) { r = speak(A + "\n\nGive " + t + " to her.\n\n" + Z).slice(); if (!/^\s*```/.test(t) && !same(r, [a, SAID, z])) bad.push([t, r]); }); some("f1", "a paragraph of its own: the ones before and after are said", bad, AM.length);
  // ---- 3. where a sentence ends: [text, what is said]. F stands for the fixed sentence
  bad = []; var EDGE = [
    ["The answer is no. 5 mg is too much.", ["F"]], ["Give approx. 5 mg.", ["F"]], ["Give amoxicillin susp. Paracetamol 5 mg.", ["F"]], ["Inj. Atropine 5 mg", ["F"]], ["Take one tab. Aspirin 5 mg", ["F"]], ["Give at max. Dose 5 mg", ["F"]], ["Dr. Moyo gave 5 mg.", ["F"]], ["Store at max. temp. Above 38 throw it out.", ["F"]],
    ["Take two tablets\nof 500 mg", ["F"]], ["Give the child\n5 mg", ["F"]], ["5 mg\nis the dose", ["F"]], ["Dose:\n\n5 mg", ["F"]], ["Paracetamol\n\n5 mg", ["F"]], ["Give no more than\n\nThree of the 5 mg tablets", ["F"]], ["Dose\n- 5 mg", ["F"]], ["| Dose | Age |\n| --- | --- |\n| small | child |\n| 5 mg | adult |", ["F"]],
    ["Take it (Do not chew. Give 5 mg.) at night", ["F"]], ["\u201cWait. Give 5 mg.\u201d", ["F"]], ["```\nboil the water\ngive 5 mg\nstir it well\n```", ["F"]], ["Wait... Give 5 mg", ["F"]], ["give it. then 5 mg", ["F"]],
    ["Wash it. Give 5 mg.", ["wash it", "F"]], ["Give 5 mg. Wash it.", ["F"]], ["Give 5 cups. Wash it.", ["F", "wash it"]], ["Give 5 cups. Give 6 cups. Rest.", ["F", "rest"]], ["Give 5 cups. Rest. Give 6 cups.", ["F", "rest", "F"]], ["Give 5 mg.\n\nGive 6 mg.\n\nGive 7 mg.", ["F"]], ["1. Wash.\n2. Rinse.\n3. Dry.", ["F"]],
    ["Is it hot? Add 5 mL.", ["is it hot", "F"]], ["STOP! Add 5 mL.", ["stop", "F"]], ["- wash your hands\n- give 5 mg\n- rest well", ["wash your hands", "F", "rest well"]], ["# Fever\n\nGive 5 mg.\n\nKeep her cool.", ["fever", "F", "keep her cool"]], ["Take two tablets. Take 2 tablets.", ["take two tablets", "F"]],
    ["Two tablets, half a cup, a third of it.", ["two tablets half a cup a third of it"]], ["[HH AH0 L OW1]", null], ["[AH0]", null], ["The [HH AH0 L OW1] is 5", ["F"]], ["Receptor [ER2] is here", ["F"]]
  ];
  EDGE.forEach(function (e) { r = speak(e[0]).slice(); if (e[1] ? !same(r, e[1].map(function (y) { return y === "F" ? SAID : y; })) : r.length !== 1 || r[0] === SAID) bad.push([e[0], r]); }); some("f1", "where a sentence ends, and where that is not sure", bad, EDGE.length);
  // ---- 4. the reviewers' own rows. A part said must be a whole clear part of the text, and never one that may run on into a figure
  var all = [], dup = {}; function take(l) { (l.rows || l).forEach(function (y) { var t = typeof y === "string" ? y : Array.isArray(y) ? y[0] : y.in !== undefined ? y.in : y.text; if (typeof t === "string" && !dup[t]) { dup[t] = 1; all.push(t); } }); }
  ["review3_1267_voice_reading/rows.json", "review2_1267_voice_reading/rows.json"].forEach(function (f) { take(JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", f), "utf8"))); });
  var fig = all.filter(function (t) { return N.test(t.replace(/\[=?[A-Z0-2 ]+\]/g, " ")); }); bad = [];
  fig.forEach(function (t) {
    var got = speak(t).slice(), parts = t.split(/(?<=[.!?]["'\u201d\u2019)*]*)\s+|\n+/).filter(function (y) { return /\S/.test(y); }), ok = got.indexOf(SAID) >= 0;
    got.forEach(function (g, k) { if (g === SAID) { if (got[k + 1] === SAID) ok = false; return; } if (!parts.some(function (y, j) { var next = parts[j + 1]; return !N.test(y) && (!next || !N.test(next) || /^["'\u201c\u2018(*\-\u2022# ]*[A-Z]|^[-*\u2022] /.test(next)) && speak(y).join(" ").indexOf(g) >= 0; })) ok = false; });
    if (!ok) bad.push([t, got]);
  }); some("f1", "the second and third reviews' rows with a figure", bad, fig.length);
  // ---- 5. subtitles and scripts
  function cues(l) { return l.map(function (t, k) { return { start: k * 3, end: k * 3 + 3, text: t }; }); }
  bad = []; [[["Boil the water.", "Give 5 cups.", "Give 6 cups.", "Rest."], ["boil the water", SAID, "rest"]], [["Give the child", "5 mg", "now."], [SAID]], [["Give the child a spoon", "Of 5 mg syrup."], [SAID]], [["Take one tab.", "Of 5 mg."], [SAID]], [["Wash it.", "Dry it."], ["wash it", "dry it"]]].forEach(function (c) { r = heard(function () { R.captions(cues(c[0]), {}); }).slice(); if (!same(r, c[1])) bad.push([c[0], r]); }); some("f1", "subtitles: no figure, and no part of a sentence that runs from one into the next", bad, 5);
  r = heard(function () { x = R.captions(cues(["Boil it well.", "Give 5 cups.", "Rest."])); }).slice(); check("f1", "  the words of the others keep their times", x && x.words && x.words[0].start === 0 && x.words[x.words.length - 1].start >= 6, x && x.words && x.words.map(function (w) { return w.word + " " + w.start; }));
  r = heard(function () { x = R.script("MAYA: Boil it well.\nGUARD: Give 5 mg.\nMAYA: Give 6 mg.\nGUARD: Rest."); }).slice(); check("f1", "a script: each line is a file, so each with a figure holds the fixed sentence", same(r, ["boil it well", SAID, SAID, "rest"]) && x.length === 4, r);
  r = heard(function () { R.script("MAYA: Give him\n5 mg of it\nGUARD: Go."); }).slice(); check("f1", "  a line that runs on with no name is one with the line before", r.indexOf("give him") < 0 && r[r.length - 1] === "go" && r[0] === SAID, r);
  // ---- 6. what is told: one count, the same as what was heard
  function out(t) { try { return R.leftOut(t); } catch (e) { return { say: "(stops) " + e.message }; } }
  x = out("Give 5 mg.\n\nBoil it.\n\nGive 6 mg. Give 7 mg."); check("f1", "leftOut counts the times the fixed sentence is heard, names the first, says to read it", x.figures === 2 && x.count === 2 && x.all === false && /^2 parts .*figures.*Give 5 mg/.test(x.say) && /screen/.test(x.say), x);
  x = out("Give 5 mg."); check("f1", "  one, in the singular", x.figures === 1 && /figures/.test(x.say) && !/parts/.test(x.say), x); x = out("Boil it. \u4e0d\u8981\u559d."); check("f1", "  with no figure it is R.unread, word for word", same(x, R.unread("Boil it. \u4e0d\u8981\u559d.")), x); x = out("\u4e0d\u8981 5"); check("f1", "  never all when there is something to hear", x.all === false && x.figures === 1, x);
  check("f1", "the fixed sentence, in one place", R.floorLine === FIX && !N.test(FIX) && K.src.split(FIX).length === 2, R.floorLine);
  check("f1", "one place makes sound of words: R.synthesize is called once in the page (its own header names it too)", (K.src.match(/\.synthesize\(/g) || []).length === 2 && /R\.synthesize\(/.test(K.mod("RES_SPEAK")), K.src.match(/.{20}\.synthesize\(/g));
  // ---- 7. prose is spoken as it was
  var P = JSON.parse(fs.readFileSync(path.join(DIR, "prose_before.json"), "utf8")).rows; bad = []; P.forEach(function (y) { r = speak(y.text).slice(); if (!same(r, y.says) || hash(R.phones) !== y.sounds) bad.push([y.text.slice(0, 80), r]); }); some("f1", "text with no figure: the same words and the same sounds as before", bad, P.length);
  // ---- 8. the player, and the floor cut out
  p = open(); h = p.R.play("Boil the water. Give 5 cups. Give 6 cups. Rest."); r = await h.done; check("f1", "R.play: the same, and it ends well", r === true && !h.error && same(p.tape(), ["boil the water", SAID, "rest"]), [r, p.tape()]);
  p.R.tape = []; r = await p.R.play(["Give the child", "take 5 mg"]).done; check("f1", "R.play handed a list of texts", p.tape().every(function (y) { return !/five|take/.test(y); }) && p.tape().indexOf(SAID) >= 0, p.tape());
  x = new Array(60).join("wash the cloth and dry it, ") + "then give 5 mg"; p.R.tape = []; await p.R.play(x).done; check("f1", "a long line that the player cuts in parts: no part of it", same(p.tape(), [SAID]), p.tape());
  p = open({ only: MODS.filter(function (m) { return m !== "RES_FLOOR"; }) }); h = p.L.voice.say("Give 5 mg.", { voice: "Warden" }); r = await Promise.race([h.done, K.wait(3000)]); check("f1", "with RES_FLOOR cut out the page opens and the voice says nothing and why", K.all.indexOf("RES_FLOOR") >= 0 && !p.errs.length && r === false && !p.tape().length && h.error && /missing/.test(h.error.message), [r, p.tape(), h.error && h.error.message, p.errs]);
  if (K.all.indexOf("RES_FLOOR") >= 0) K.rules(["RES_FLOOR", "RES_SPEAK", "RES_PLAY"]); else check("f1", "RES_FLOOR is in the file", false, "no such module");
  // ---- 9. every way in
  p = open(); h = p.L.voice.say("Boil it well. Give 5 mg."); r = await h.done; check("f2", "Lantern.voice.say (Chat): the floor, and the handle tells", r === true && same(p.tape(), ["boil it well", SAID]) && /figures/.test(h.unread.say) && h.unread.count === 1, [p.tape(), h.unread]);
  p.R.tape = []; x = p.L.voice.clip("Give 5 mg."); check("f2", "Lantern.voice.clip (Save WAV)", same(p.tape(), [SAID]) && /figures/.test(x.unread.say), [p.tape(), x.unread]); p.R.tape = []; x = p.L.voice.captions(cues(["Give the child", "5 mg", "Rest."])); check("f2", "Lantern.voice.captions (Video): and the count is of what was heard", p.tape().filter(function (y) { return y === SAID; }).length === 1 && x.unread.count === 1 && /figures/.test(x.unread.say), [p.tape(), x.unread]);
  p.R.tape = []; x = p.L.voice.script("MAYA: Give 5 mg.\nGUARD: Go."); h = p.L.voice.play(x); await h.done; check("f2", "Lantern.voice.script and play (a cast)", same(p.tape(), [SAID, "go"]) && h.unread.count === 1 && /figures/.test(h.unread.say), [p.tape(), h.unread]);
  p.R.tape = []; h = p.L.voice.sound("AH0"); await h.done; check("f2", "Lantern.voice.sound: sounds are no figures", p.tape().length === 1 && p.tape()[0] !== SAID, p.tape());
  r = await lent(p, ["Boil the water.", "Give 5 mg.", "Give 6 mg.", "Rest."]); check("f2", "the lent voice (Learn to Read, PDF, Writer): once for a run over several requests", r.over && same(r.tape, ["boil the water", SAID, "rest"]) && r.told.join() === "end,end,end,end", r); check("f2", "  and the line at the foot says so", /figures/.test(p.note()) && /Give 5 mg/.test(p.note()), p.note());
  r = await lent(p, ["Give approx.", "5 mg is enough.", "Then rest."], ["Give approx.", " 5 mg is enough.", " Then rest."]); check("f2", "a request that brings what stands beside it (u.near): no part of a sentence cut in two", same(r.tape, [SAID, "then rest"]), r.tape); r = await lent(p, ["Page " + String(4 + 1) + " of it. Boil the water. Rest."]); check("f2", "a page of a PDF in one request", same(r.tape, [SAID, "boil the water", "rest"]), r.tape);
  p.w.location.hash = "voice"; x = p.w.document.createElement("div"); p.w.document.body.appendChild(x); p.L.apps.voice.mount(x);
  function press(t) { [].filter.call(x.querySelectorAll("button"), function (b) { return b.textContent === t; })[0].click(); } function msg(k) { return x.querySelectorAll("p[aria-live]")[k].textContent; } var box = x.querySelectorAll("textarea");
  box[0].value = "Set it to 25 degrees."; p.R.tape = []; press("Save WAV"); check("f2", "the Voice tile, Save WAV: the file holds the fixed sentence, and the card says so and what to do", p.down.length === 1 && same(p.tape(), [SAID]) && /Saved/.test(msg(0)) && /figures/.test(msg(0)) && /words/.test(msg(0)), [p.tape(), msg(0)]);
  p.R.tape = []; press("\u25b6 Play"); await K.wait(40); check("f2", "  Play", same(p.tape(), [SAID]) && /figures/.test(msg(0)) && /words/.test(msg(0)), [p.tape(), msg(0)]); box[0].value = "Set it to twenty five degrees."; p.R.tape = []; press("Save WAV"); check("f2", "  the number in words is said as written", same(p.tape(), ["set it to twenty five degrees"]) && !/figures/.test(msg(0)), [p.tape(), msg(0)]);
  box[1].value = "1\n00:00:01,000 --> 00:00:03,000\nGive 5 mg.\n"; p.R.tape = []; press("Save voice track"); check("f2", "  Save voice track", same(p.tape(), [SAID]) && /figures/.test(msg(1)) && /words/.test(msg(1)), [p.tape(), msg(1)]); box[2].value = "MAYA: Give 5 mg.\nGUARD: Go."; p.R.tape = []; press("Save every line"); await K.wait(20); check("f2", "  Save every line", same(p.tape(), [SAID, "go"]) && /figures/.test(msg(2)) && /words/.test(msg(2)), [p.tape(), msg(2)]);
  if (K.all.indexOf("RES_FLOOR") >= 0) K.rules(["VOICE", "VOICE_STANDIN", "VOICE_TILE", "VOICE_TILE_CAST"]);
  // ---- 10. the device's own voices are handed what they were
  var DB = JSON.parse(fs.readFileSync(path.join(DIR, "device_before.json"), "utf8")).rows; p = open({ device: DEVICE }); r = await device_log(p); bad = Object.keys(DB).filter(function (t) { return !same(DB[t], r[t]); }); some("f2", "a device with voices: the same text, voice and count as before, and Lantern's own voice silent", bad.map(function (t) { return [t, DB[t], r[t]]; }), Object.keys(DB).length);
  // ---- 11. the help page
  x = K.mod("GUIDE_VOICE"); check("f3", "the help page no longer says that figures are read, says what is said instead, and what to do", !/is read as set it to|one colon fifty|four dash six/.test(x) && x.indexOf("figures") >= 0 && /in words/.test(x) && /Set it to 25/.test(x) === false, ""); if (PART === "f3" || PART === "all") K.rules(["GUIDE_VOICE"]);
  // ---- 12. Writer cuts a sentence in two before a figure: WRITER_SPEAK (the other sub-lead's) sends u.near
  check("w", "WRITER_SPEAK gives each request what stands beside it (u.near = {list, at})", /\.near\s*=/.test(K.mod("WRITER_SPEAK")), "not yet: PLAN-F.md, NEEDS FROM THE OTHER SUBSYSTEM");
});
