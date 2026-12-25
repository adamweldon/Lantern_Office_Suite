// voice_floor_reading_1267.js -- the floor (1.24.67, 2026-12-24): Lantern's own voice speaks no figure. Since the second ruling
// (F2, 2026-12-25) it is all or nothing: when the whole of what was handed over (a text, a list, every cue, every line of a script, the
// document round a request) holds a figure, or a letter the voice has no sounds for, one fixed sentence is spoken and nothing else.
// The rulings: agent/orders/2026-12-24-voice-floor/RULING.md, F and F2; the names: PLAN-F.md. What is looked at is what reaches the synthesiser
// (R.synthesize, the one place where words become sound), whatever way the text came.
// Usage: node tests/voice_floor_reading_1267.js [inner source] [f1|f2|f3|all]      f2 holds f1's checks too; all: everything.
//        node tests/voice_floor_reading_1267.js <the page BEFORE the floor> record   writes the two fixtures (done 2026-12-24)
"use strict";
var K = require("./voice_kit_1267.js"), fs = require("fs"), path = require("path"), crypto = require("crypto");
var PART = process.argv[3] || "all", DIR = path.join(__dirname, "fixtures", "voice_floor_1267"), N = /\p{N}/u;
var FIX = "This text has figures: read it on the screen.", SAID = "this text has figures read it on the screen";
var FIXL = "This text has letters Lantern\u2019s voice cannot say: read it on the screen.", SAIDL = "this text has letters lantern's voice cannot say read it on the screen", WORDS = "To have a number said, write it in words.";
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
  bad = []; AM.forEach(function (t) { r = speak(A + " Give " + t + ". " + Z).slice(); if (!same(r, [SAID])) bad.push([t, r]); }); some("f1", "between two sentences: the fixed sentence once, and neither of the two", bad, AM.length);
  bad = []; AM.forEach(function (t) { r = speak(A + "\n\nGive " + t + " to her.\n\n" + Z).slice(); if (!same(r, [SAID])) bad.push([t, r]); }); some("f1", "a paragraph of its own: the ones before and after are not said either", bad, AM.length);
  // ---- 3. a figure anywhere in the text: [text, what is said]. F stands for the fixed sentence, L for the one about letters
  bad = []; var EDGE = [
    ["The answer is no. 5 mg is too much.", ["F"]], ["Give approx. 5 mg.", ["F"]], ["Give amoxicillin susp. Paracetamol 5 mg.", ["F"]], ["Inj. Atropine 5 mg", ["F"]], ["Take one tab. Aspirin 5 mg", ["F"]], ["Give at max. Dose 5 mg", ["F"]], ["Dr. Moyo gave 5 mg.", ["F"]], ["Store at max. temp. Above 38 throw it out.", ["F"]],
    ["Take two tablets\nof 500 mg", ["F"]], ["Give the child\n5 mg", ["F"]], ["5 mg\nis the dose", ["F"]], ["Dose:\n\n5 mg", ["F"]], ["Paracetamol\n\n5 mg", ["F"]], ["Give no more than\n\nThree of the 5 mg tablets", ["F"]], ["Dose\n- 5 mg", ["F"]], ["| Dose | Age |\n| --- | --- |\n| small | child |\n| 5 mg | adult |", ["F"]],
    ["Take it (Do not chew. Give 5 mg.) at night", ["F"]], ["\u201cWait. Give 5 mg.\u201d", ["F"]], ["```\nboil the water\ngive 5 mg\nstir it well\n```", ["F"]], ["Wait... Give 5 mg", ["F"]], ["give it. then 5 mg", ["F"]],
    ["Wash it. Give 5 mg.", ["F"]], ["Give 5 mg. Wash it.", ["F"]], ["Give 5 cups. Wash it.", ["F"]], ["Give 5 cups. Give 6 cups. Rest.", ["F"]], ["Give 5 cups. Rest. Give 6 cups.", ["F"]], ["Give 5 mg.\n\nGive 6 mg.\n\nGive 7 mg.", ["F"]], ["1. Wash.\n2. Rinse.\n3. Dry.", ["F"]],
    ["Is it hot? Add 5 mL.", ["F"]], ["STOP! Add 5 mL.", ["F"]], ["- wash your hands\n- give 5 mg\n- rest well", ["F"]], ["# Fever\n\nGive 5 mg.\n\nKeep her cool.", ["F"]], ["Take two tablets. Take 2 tablets.", ["F"]],
    ["Two tablets, half a cup, a third of it.", ["two tablets half a cup a third of it"]], ["[HH AH0 L OW1]", null], ["[AH0]", null], ["[=HH AH0 L OW1] is what she said", null], ["The [HH AH0 L OW1] is 5", ["F"]], ["Receptor [ER2] is here", ["F"]], ["Receptors [ER1 ER2] are found here.", ["F"]],
    ["Give Pot. Iodide 130 mg", ["F"]], ["The water is safe to drink\n\nAfter 30 minutes", ["F"]], ["ABOVE 50 VOLTS NEVER\n\nTOUCH THE CASE", ["F"]], ["Boil the water\nLet it cool\nGive 5 cups", ["F"]], ["Give 5 cups\nBoil the water\nLet it cool", ["F"]],
    ["What NOT to do in the first 10 minutes\n\n- Move the person\n- Give water\n- Pull out the knife", ["F"]], ["Never do these 3 things. Put butter on it. Burst the blister.", ["F"]], ["If the child is under 2, do not give it. Give it with milk.", ["F"]], ["Boil it.\n\n" + new Array(400).join("Then rest a while.\n\n") + "Page 9", ["F"]],
    ["Take \u4e94 tablets.", ["L"]], ["Boil the water. Take \u4e94 tablets. Rest.", ["L"]], ["\u0412\u043d\u0438\u043c\u0430\u043d\u0438\u0435. Boil it.", ["L"]], ["Boil it.\n\n\u0644\u0627 \u062a\u0634\u0631\u0628", ["L"]], ["Say \u092a\u093e\u0928\u0940 for water.", ["L"]], ["\u4e0d\u8981\u559d", ["L"]], ["Take \u4e94 of the 5 mg tablets.", ["F"]],
    ["Caf\u00e9 au lait for Zo\u00eb and S\u00f8ren.", null], ["\u2705 Boil it \ud83d\ude42", null]
  ];
  EDGE.forEach(function (e) { r = speak(e[0]).slice(); if (e[1] ? !same(r, e[1].map(function (y) { return y === "F" ? SAID : y === "L" ? SAIDL : y; })) : r.length !== 1 || r[0] === SAID || r[0] === SAIDL) bad.push([e[0], r]); }); some("f1", "a figure, or a letter with no sounds, anywhere in it: the fixed sentence and nothing else", bad, EDGE.length);
  // ---- 4. the reviewers' own rows: the fixed sentence, once, and nothing else
  var all = [], dup = {}; function take(l) { (l.rows || l).forEach(function (y) { var t = typeof y === "string" ? y : Array.isArray(y) ? y[0] : y.in !== undefined ? y.in : y.text; if (typeof t === "string" && !dup[t]) { dup[t] = 1; all.push(t); } }); }
  ["review3_1267_voice_reading/rows.json", "review2_1267_voice_reading/rows.json"].forEach(function (f) { take(JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", f), "utf8"))); });
  var fig = all.filter(function (t) { return N.test(t.replace(/\[=?[A-Z0-2 ]+\]/g, " ")); }); bad = [];
  fig.forEach(function (t) {
    var got = speak(t).slice(); if (!same(got, [SAID])) bad.push([t, got]);
  }); some("f1", "the second and third reviews' rows with a figure", bad, fig.length);
  // ---- 5. subtitles and scripts
  function cues(l) { return l.map(function (t, k) { return { start: k * 3, end: k * 3 + 3, text: t }; }); }
  bad = []; [[["Boil the water.", "Give 5 cups.", "Give 6 cups.", "Rest."], [SAID]], [["Give the child", "5 mg", "now."], [SAID]], [["Give the child a spoon", "Of 5 mg syrup."], [SAID]], [["Take one tab.", "Of 5 mg."], [SAID]], [["Wash it.", "Dry it."], ["wash it", "dry it"]]].forEach(function (c) { r = heard(function () { R.captions(cues(c[0]), {}); }).slice(); if (!same(r, c[1])) bad.push([c[0], r]); }); some("f1", "subtitles: a figure in one cue, and no cue is said", bad, 5);
  r = heard(function () { x = R.captions(cues(["Boil it well.", "Let it cool.", "Rest."])); }).slice(); check("f1", "  with no figure the words keep their times", x && x.words && x.words[0].start === 0 && x.words[x.words.length - 1].start >= 6, x && x.words && x.words.map(function (w) { return w.word + " " + w.start; }));
  r = heard(function () { x = R.captions([{ start: 1, end: 3, text: "Give 5 ml." }, { start: 604, end: 606, text: "Give 6 ml." }]); }).slice(); check("f1", "  two cues minutes apart: the sentence once, at the first, no cue told as late", same(r, [SAID]) && x.words[0].start >= 1 && x.words[0].start < 2 && !x.late.length, [r, x.words && x.words[0], x.late]);
  r = heard(function () { R.captions([{ start: 1, end: 3, text: "Never in the first 24 hours:" }, { start: 604, end: 606, text: "Give aspirin." }]); }).slice(); check("f1", "  a figure in the first cue silences the one minutes later", same(r, [SAID]), r);
  r = heard(function () { R.captions("1\n00:00:01,000 -> 00:00:03,000\nGive 5 ml.\n\n2\n00:00:04,000 --> 00:00:06,000\nRest.\n"); }).slice(); check("f1", "  a figure in a cue whose time cannot be read", same(r, [SAID]), r);
  r = heard(function () { R.captions(cues(["Boil it.", "Take \u4e94 now."])); }).slice(); check("f1", "  a letter with no sounds in one cue", same(r, [SAIDL]), r);
  r = heard(function () { x = R.script("MAYA: Boil it well.\nGUARD: Give 5 mg.\nMAYA: Give 6 mg.\nGUARD: Rest."); }).slice(); check("f1", "a script with a figure in one line: one clip, the fixed sentence", same(r, [SAID]) && x.length === 1 && x[0].text === FIX && x[0].who === "", [r, x.length]);
  r = heard(function () { R.script("MAYA: Give him\n5 mg of it\nGUARD: Go."); }).slice(); check("f1", "  and in a line that runs on with no name", same(r, [SAID]), r);
  bad = []; ["Children under 5:\nHalf a tablet.\nAdults:\nTwo tablets.", "Never under 12 years:\naspirin", "NURSE 2: Sit down.\nMAYA: Go."].forEach(function (t) { r = heard(function () { R.script(t); }).slice(); if (!same(r, [SAID])) bad.push([t, r]); }); some("f1", "  and in a name", bad, 3);
  r = heard(function () { x = R.script("MAYA: Boil it well.\nGUARD: Rest."); }).slice(); check("f1", "  with none, a clip a line as before", same(r, ["boil it well", "rest"]) && x.length === 2, r);
  // ---- 6. what is told: one count, the same as what was heard
  function out(t) { try { return R.leftOut(t); } catch (e) { return { say: "(stops) " + e.message }; } }
  x = out("Give 5 mg.\n\nBoil it.\n\nGive 6 mg. Give 7 mg."); check("f1", "leftOut says the sentence that is heard, and counts no parts", x.figures === 1 && x.count === 1 && x.all === false && x.say === FIX, x);
  x = out(["Boil it.", "Give 5 mg."]); check("f1", "  a list is one whole", x.figures === 1 && x.say === FIX, x); x = out("Boil it. \u4e0d\u8981\u559d."); check("f1", "  letters: the other sentence, and no figures", x.figures === 0 && x.count === 1 && x.all === false && x.say === FIXL, x); x = out("\u4e0d\u8981 5"); check("f1", "  both: the figures are told", x.all === false && x.say === FIX, x);
  x = out("Boil it \ud83d\ude42 well."); check("f1", "  with neither it is R.unread, word for word", x.count === 1 && same(x, R.unread("Boil it \ud83d\ude42 well.")), x);
  check("f1", "the fixed sentences, each in one place of the engine", R.floorLine === FIX && R.letterLine === FIXL && !N.test(FIX + FIXL) && K.res.map(K.mod).join("").split(FIX).length === 2, [R.floorLine, R.letterLine]);
  check("f1", "one place makes sound of words: R.synthesize is called once in the page (its own header names it too)", (K.src.match(/\.synthesize\(/g) || []).length === 2 && /R\.synthesize\(/.test(K.mod("RES_SPEAK")), K.src.match(/.{20}\.synthesize\(/g));
  // ---- 7. prose is spoken as it was
  var P = JSON.parse(fs.readFileSync(path.join(DIR, "prose_before.json"), "utf8")).rows; var NOW = { "\u4e0d\u8981\u559d": SAIDL, "\u0412\u043d\u0438\u043c\u0430\u043d\u0438\u0435. Boil it.": SAIDL, "Say [HH AH0 L OW1] to her.": SAID }; // the second ruling: letters; a stress figure in brackets beside words (write [=HH AH0 L OW1])
  bad = []; n = 0; P.forEach(function (y) { r = speak(y.text).slice(); if (NOW[y.text]) { n++; if (!same(r, [NOW[y.text]])) bad.push([y.text, r]); } else if (!same(r, y.says) || hash(R.phones) !== y.sounds) bad.push([y.text.slice(0, 80), r]); }); some("f1", "text with no figure: the same words and the same sounds as before", bad, P.length); check("f1", "  but for the three the second ruling holds back", n === 3, n);
  // ---- 8. the player, and the floor cut out
  p = open(); h = p.R.play("Boil the water. Give 5 cups. Give 6 cups. Rest."); r = await h.done; check("f1", "R.play: the fixed sentence once, and it ends well", r === true && !h.error && same(p.tape(), [SAID]), [r, p.tape()]);
  bad = []; for (i = 0; i < 6; i++) { x = [["Give the child", "take 5 mg"], ["Boil the water.", "Rest.", "Give 5 cups."], ["Under 12 years: never", "give aspirin."], ["Do not take more than", "2 tablets", "a day."], ["Give 5 mg.", "Give 6 mg."], ["Give 5 mg.", "Give \u4e94 now."]][i]; p.R.tape = []; r = await p.R.play(x).done; if (r !== true || !same(p.tape(), [SAID])) bad.push([x, r, p.tape()]); } some("f1", "R.play handed a list with a figure in one text or more: the fixed sentence once", bad, 6);
  p.R.tape = []; await p.R.play(["Boil it.", "Take \u4e94 now."]).done; r = p.tape().slice(); p.R.tape = []; await p.R.play(["Boil it.", "Rest."]).done; check("f1", "  a letter in one text; and a list with neither is read", same(r, [SAIDL]) && same(p.tape(), ["boil it", "rest"]), [r, p.tape()]);
  x = [p.R.speak("Boil it."), p.R.speak("Give 5 mg."), p.R.speak("Rest.")]; p.w.played.length = 0; p.R.tape = []; await p.R.play(x).done; check("f1", "  clips, one of them the fixed sentence: it alone is played, and not made again", p.w.played.length === 1 && !p.tape().length, [p.w.played, p.tape()]);
  x = new Array(60).join("wash the cloth and dry it, ") + "then give 5 mg"; p.R.tape = []; await p.R.play(x).done; check("f1", "a long line that the player cuts in parts: no part of it", same(p.tape(), [SAID]), p.tape());
  p = open({ only: MODS.filter(function (m) { return m !== "RES_FLOOR"; }) }); h = p.L.voice.say("Give 5 mg.", { voice: "Warden" }); r = await Promise.race([h.done, K.wait(3000)]); check("f1", "with RES_FLOOR cut out the page opens and the voice says nothing and why", K.all.indexOf("RES_FLOOR") >= 0 && !p.errs.length && r === false && !p.tape().length && h.error && /missing/.test(h.error.message), [r, p.tape(), h.error && h.error.message, p.errs]);
  if (K.all.indexOf("RES_FLOOR") >= 0) K.rules(["RES_FLOOR", "RES_SPEAK", "RES_PLAY"]); else check("f1", "RES_FLOOR is in the file", false, "no such module");
  // ---- 9. every way in
  p = open(); h = p.L.voice.say("Boil it well. Give 5 mg."); r = await h.done; check("f2", "Lantern.voice.say (Chat): the floor, and the handle tells", r === true && same(p.tape(), [SAID]) && h.unread.say === FIX && h.unread.count === 1, [p.tape(), h.unread]);
  p.R.tape = []; x = p.L.voice.clip("Give 5 mg."); check("f2", "Lantern.voice.clip (Save WAV)", same(p.tape(), [SAID]) && /figures/.test(x.unread.say), [p.tape(), x.unread]); p.R.tape = []; x = p.L.voice.captions(cues(["Give the child", "5 mg", "Rest."])); check("f2", "Lantern.voice.captions (Video): and what is told is what was heard", same(p.tape(), [SAID]) && x.unread.count === 1 && x.unread.say === FIX, [p.tape(), x.unread]);
  p.R.tape = []; x = p.L.voice.script("MAYA: Give 5 mg.\nGUARD: Go."); h = p.L.voice.play(x); await h.done; check("f2", "Lantern.voice.script and play (a cast)", same(p.tape(), [SAID]) && h.unread.count === 1 && h.unread.say === FIX, [p.tape(), h.unread]);
  p.R.tape = []; h = p.L.voice.sound("AH0"); await h.done; check("f2", "Lantern.voice.sound: sounds are no figures", p.tape().length === 1 && p.tape()[0] !== SAID, p.tape());
  r = await lent(p, ["Boil the water.", "Give 5 mg.", "Give 6 mg.", "Rest."]); check("f2", "the lent voice, requests that bring no whole: each is its own, and the sentence is not said twice together", r.over && same(r.tape, ["boil the water", SAID, "rest"]) && r.told.join() === "end,end,end,end", r); check("f2", "  and the line at the foot says so", p.note() === FIX, p.note());
  bad = []; [["Never in the first 24 hours:", "- aspirin", "- milk"], ["Boil the water.", "Rest.", "Page 9"], ["Boil the water.", "Give 5 mg.", "Rest.", "Give 6 mg."]].forEach(function (t) { bad.push(t); }); n = bad; bad = []; for (i = 0; i < n.length; i++) { r = await lent(p, n[i], n[i]); if (!same(r.tape, [SAID]) || p.note() !== FIX || r.told.some(function (y) { return y !== "end"; })) bad.push([n[i], r, p.note()]); } some("f2", "a document read piece by piece (Writer, u.near): a figure in any piece silences all of it, said once", bad, n.length);
  x = ["Boil it.", "Take \u4e94 now.", "Rest."]; r = await lent(p, x, x); check("f2", "  a letter in any piece: the other sentence, once, and no piece is told as read", same(r.tape, [SAIDL]) && p.note() === FIXL && r.told.join() === "error,error,error", [r, p.note()]); x = ["Boil it.", "Rest."]; r = await lent(p, x, x); check("f2", "  with neither it is read", same(r.tape, ["boil it", "rest"]), r);
  r = await lent(p, ["Give approx.", "5 mg is enough.", "Then rest."], ["Give approx.", " 5 mg is enough.", " Then rest."]); check("f2", "a request that brings what stands beside it (u.near): nothing but the fixed sentence", same(r.tape, [SAID]), r.tape); r = await lent(p, ["Page " + String(4 + 1) + " of it. Boil the water. Rest."]); check("f2", "a page of a PDF in one request", same(r.tape, [SAID]), r.tape);
  p.w.location.hash = "voice"; x = p.w.document.createElement("div"); p.w.document.body.appendChild(x); p.L.apps.voice.mount(x);
  function press(t) { [].filter.call(x.querySelectorAll("button"), function (b) { return b.textContent === t; })[0].click(); } function msg(k) { return x.querySelectorAll("p[aria-live]")[k].textContent; } var box = x.querySelectorAll("textarea");
  box[0].value = "Set it to 25 degrees."; p.R.tape = []; press("Save WAV"); check("f2", "the Voice tile, Save WAV: the file holds the fixed sentence, and the card says so and what to do", p.down.length === 1 && same(p.tape(), [SAID]) && /^Saved [\d.]+ seconds of speech\. /.test(msg(0)) && msg(0).slice(-(FIX + " " + WORDS).length) === FIX + " " + WORDS, [p.tape(), msg(0)]);
  p.R.tape = []; press("\u25b6 Play"); await K.wait(40); check("f2", "  Play", same(p.tape(), [SAID]) && msg(0) === FIX + " " + WORDS, [p.tape(), msg(0)]); box[0].value = "Boil it. Take \u4e94 now."; p.R.tape = []; press("\u25b6 Play"); await K.wait(40); check("f2", "  Play, a letter with no sounds: said so, and nothing about numbers", same(p.tape(), [SAIDL]) && msg(0) === FIXL, [p.tape(), msg(0)]); box[0].value = "Set it to twenty five degrees."; p.R.tape = []; press("Save WAV"); check("f2", "  the number in words is said as written", same(p.tape(), ["set it to twenty five degrees"]) && !/figures/.test(msg(0)), [p.tape(), msg(0)]);
  box[1].value = "1\n00:00:01,000 --> 00:00:03,000\nGive 5 mg.\n"; p.R.tape = []; press("Save voice track"); check("f2", "  Save voice track", same(p.tape(), [SAID]) && /figures/.test(msg(1)) && msg(1).slice(-(FIX + " " + WORDS).length) === FIX + " " + WORDS, [p.tape(), msg(1)]); box[2].value = "NURSE 2: Sit.\nGUARD: Go."; p.R.tape = []; p.down.length = 0; press("Save every line"); await K.wait(20); check("f2", "  Save every line: one file, the fixed sentence, and the card says so", same(p.tape(), [SAID]) && p.down.length === 1 && msg(2) === "Saved one file. " + FIX + " " + WORDS, [p.tape(), p.down.length, msg(2)]); p.R.tape = []; press("\u25b6 Play the scene"); await K.wait(60); check("f2", "  Play the scene", same(p.tape(), [SAID]) && msg(2) === FIX + " " + WORDS, [p.tape(), msg(2)]);
  if (K.all.indexOf("RES_FLOOR") >= 0) K.rules(["VOICE", "VOICE_STANDIN", "VOICE_TILE", "VOICE_TILE_CAST"]);
  // ---- 10. the device's own voices are handed what they were
  var DB = JSON.parse(fs.readFileSync(path.join(DIR, "device_before.json"), "utf8")).rows; p = open({ device: DEVICE }); r = await device_log(p); bad = Object.keys(DB).filter(function (t) { return !same(DB[t], r[t]); }); some("f2", "a device with voices: the same text, voice and count as before, and Lantern's own voice silent", bad.map(function (t) { return [t, DB[t], r[t]]; }), Object.keys(DB).length);
  // ---- 11. the help page
  x = K.mod("GUIDE_VOICE"); check("f3", "the help page no longer says that figures are read, says what is said instead, and what to do", !/is read as set it to|one colon fifty|four dash six/.test(x) && x.indexOf("figures") >= 0 && /in words/.test(x) && /Set it to 25/.test(x) === false, ""); if (PART === "f3" || PART === "all") K.rules(["GUIDE_VOICE"]);
  // ---- 12. Writer cuts a sentence in two before a figure: WRITER_SPEAK (the other sub-lead's) sends u.near
  check("w", "WRITER_SPEAK gives each request what stands beside it (u.near = {list, at})", /\.near\s*=/.test(K.mod("WRITER_SPEAK")), "not yet: PLAN-F.md, NEEDS FROM THE OTHER SUBSYSTEM");
});
