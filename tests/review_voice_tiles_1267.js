// review_voice_tiles_1267.js -- the first review of Lantern's voice in Chat, the Voice tile, its help page and its selftest
// (VOICE_CHAT, VOICE_TILE, GUIDE_VOICE, on VOICE and the RES_ engine), by a reviewer who did not write them. What needs a
// real browser (the microphone, sound, the Video tile, the modules cut out) is tests/browser/review_voice_tiles_1267.py.
// KNOWN rows were wrong when this was written: counted, not failing; the number is the finding's in FINDINGS.md. One that
// comes right is said. No model, no network, nobody's voice: the "speech" heard here is Lantern's own.
// Usage: node tests/review_voice_tiles_1267.js [inner source] (default src/lantern.inner.html)
"use strict";
var J = require("jsdom"), fs = require("fs"), path = require("path");
var D = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1267_voice_tiles", "inputs.json"), "utf8"));
var src = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var n = 0, fail = 0, known = 0, now = 0, seen = {};
// one input: right or wrong, and the finding it belongs to when it was wrong at the review
function row(name, right, finding, info) {
  n++;
  if (seen[name]) { fail++; console.log("FAIL two rows named " + name); } seen[name] = 1;
  if (right && finding) { now++; console.log("KNOWN NOW RIGHT (" + finding + ") " + name); }
  else if (!right && finding) { known++; console.log("KNOWN (" + finding + ") " + name + "  " + String(info === undefined ? "" : info).slice(0, 170)); }
  else if (!right) { fail++; console.log("FAIL " + name + "  " + String(JSON.stringify(info)).slice(0, 300)); }
}
function mod(name) { var a = src.indexOf("// MODULE: " + name + " - START\n"), b = src.indexOf("// MODULE: " + name + " - END\n"); if (a < 0 || b < 0) throw Error("no module " + name); return src.slice(a, b); }
var ENGINE = (src.match(/\/\/ MODULE: RES_\w+ - START/g) || []).map(function (s) { return s.split(" ")[2]; });
function open(names, before) {
  var vc = new J.VirtualConsole(), w = new J.JSDOM("<!DOCTYPE html><body></body>", { url: "https://example.org/", runScripts: "outside-only", virtualConsole: vc }).window, o = { w: w, down: [] };
  w.scrollTo = function () {};
  w.eval(["CORE", "STORAGE"].map(mod).join("\n") + "\n" + (before || "") + "\n" + names.map(mod).join("\n"));
  o.L = w.Lantern;
  o.L.download = function (name, blob) { o.down.push([name, blob]); };
  return o;
}
function said(L, t) { // the words the voice would say
  var R = L.resonance.wake();
  try { return R.sentences(t).map(function (s) { var a = [], p = null; R.readText(s).forEach(function (x) { if (!x.word) { p = null; return; } if (x.word !== p) a.push(x.word); p = x.word; }); return a.join(" "); }).join(" / ").toLowerCase(); }
  catch (e) { return "throws " + e.message; }
}
function text(L, words) { return words.map(function (x) { return x.word; }).join(" ").toLowerCase(); }

var o = open(ENGINE.concat(["VOICE"])), L = o.L, V = L.voice, R = L.resonance.wake();
// ---- Read aloud: what is said of a reply
D.read.forEach(function (r) {
  var s = said(L, V.plain(r[1]));
  row("read: " + r[0], r[2].every(function (x) { return s.indexOf(x) >= 0; }) && !r[3].some(function (x) { return (s + " ").indexOf(x) >= 0; }), D.known.read[r[0]], s);
});
// ---- sound files, read as a strict parser reads them
["Hello there.", "The pump is running. Close the valve.", "", "...!?", "word ".repeat(300)].forEach(function (t) {
  [8000, 24000, 48000].forEach(function (hz) {
    var c = V.clip(t, { hz: hz }), b = Buffer.from(c.wav()), bad = [];
    if (b.toString("latin1", 0, 4) !== "RIFF" || b.toString("latin1", 8, 16) !== "WAVEfmt " || b.toString("latin1", 36, 40) !== "data") bad.push("names");
    if (b.readUInt32LE(4) !== b.length - 8 || b.readUInt32LE(40) !== b.length - 44 || b.length !== 44 + 2 * c.samples.length) bad.push("sizes");
    if (b.readUInt32LE(16) !== 16 || b.readUInt16LE(20) !== 1 || b.readUInt16LE(22) !== 1 || b.readUInt32LE(24) !== hz || b.readUInt32LE(28) !== 2 * hz || b.readUInt16LE(32) !== 2 || b.readUInt16LE(34) !== 16) bad.push("format");
    if (Math.abs(c.seconds - c.samples.length / hz) > 1e-9 || /[a-z]/.test(t) !== c.samples.length > 0 || c.samples.some(function (x) { return x !== x; })) bad.push("samples");
    row("wav: " + JSON.stringify(t.slice(0, 20)) + " at " + hz, !bad.length, 0, bad);
  });
});
// ---- subtitles
D.captions.forEach(function (r) {
  var c, w, good, e0 = null;
  try { c = V.captions(r[1], { voice: "Warden" }); } catch (e) { e0 = e.message; }
  // since the floor (F2): a figure in any cue, and nothing of the track is spoken but the one fixed sentence
  if (r[2] === "figures") good = !e0 && text(L, c.words) === "this text has figures read it on the screen" && c.late.length === (r[3] || 0);
  else if (r[2] === "message") good = /time|long|hour/i.test(e0 || "") && !/array/i.test(e0 || "");
  else {
    w = c ? c.words : []; good = !e0 && (r[3] === null || c.late.length === r[3]) && (r[2].length || !c.samples.length);
    r[2].forEach(function (q) { if (!w.some(function (x) { return x.word.toLowerCase() === q[0] && (q[1] === null || Math.abs(x.start - q[1]) < 0.45); })) good = false; });
    if (/no blank|position/.test(r[0]) && w.some(function (x) { return /^(zero|an|eight)$/.test(x.word); })) good = false;
  }
  row("captions: " + r[0], !!good, D.known.captions[r[0]], e0 || (w || c.words).map(function (x) { return x.word + "@" + x.start.toFixed(1); }).join(" ") + " late " + c.late.length);
});
// ---- a cast
D.script.forEach(function (r) {
  var got, e0 = "";
  try { got = V.script(r[1], { cast: {} }).map(function (c) { return [c.who, text(L, c.words), typeof c.voice]; }); } catch (e) { e0 = e.message; got = [["threw"]]; }
  row("cast: " + r[0], got.length === r[2].length && got.every(function (g, i) { return g[0] === r[2][i][0] && g[1] === r[2][i][1] && (g[2] === "number" || g[2] === "string"); }), D.known.script[r[0]], e0 || JSON.stringify(got));
});
var two = V.script("MAYA: Hello.\nGUARD: Hello.\nMAYA: Hello.", { cast: {} });
row("cast: a name has its own voice, the same each time", two[0].voice === two[2].voice && two[0].voice !== two[1].voice, 0, two.map(function (c) { return c.voice; }));
// ---- corrections: kept under the word that was typed, or not kept
D.fix.forEach(function (r) {
  var a = JSON.stringify(V.fixes()), b, kept;
  try { V.fix(r[0], r[1]); } catch (e) { /* refused with a reason */ }
  b = V.fixes(); kept = JSON.stringify(b) !== a;
  row("correction: " + JSON.stringify(r[0]), r[2] ? kept && b[r[2]] === r[1] : !kept, D.known.fix[r[0]], Object.keys(b).join(" "));
});
var P = function (w) { return R.pronounce(w).map(function (x) { return x.p; }).join(" "); }, was = P("water");
V.fix("water", "W"); row("correction: used at once", P("water") === "W", 0, P("water"));
V.fix("water", ""); row("correction: taken out, the word is said as before", P("water") === was, 0, was + " is now " + P("water") + " until the page is closed");
// ---- the ear: what it would send by itself in Back and forth (every word 60% sure)
function hear(t, v, o2) { var c = V.clip(t, { voice: v, hz: 16000 }), x = new Float32Array(c.samples.length + 16000); x.set(c.samples, 8000); return R.hear(x, 16000, o2 || {}); }
function clear(h) { return !!h.words.length && h.words.every(function (w) { return w.sure >= 0.6; }); }
var right = 0, went = 0;
D.hear.forEach(function (t) { ["Warden", "Bright"].forEach(function (v) { var h = hear(t, v); if (h.text === t) { right++; if (clear(h)) went++; } row("back and forth: not sent misheard, " + v + ": " + t, h.text === t || !clear(h), 0, h.text); }); });
row("back and forth: a sentence heard right goes by itself", went > 0, 7, went + " of " + right + " sentences heard right were sure enough");
D.phrases.forEach(function (t) { var h = hear(t, 7, { words: ["battery", "volts", "charge", "current", "water", "boil"] }); row("back and forth: not sent misheard, voice 7: " + t, h.text === t || !clear(h), t === "hospital" ? 6 : 0, "\u201c" + h.text + "\u201d " + h.words.map(function (w) { return w.sure; })); });
var seed = 1, rnd = function () { seed = seed * 16807 % 2147483647; return seed / 1073741823.5 - 1; }, low = 0;
var NOISE = { hiss: function () { return 0.2 * rnd(); }, cough: function (t) { low += 0.3 * (rnd() - low); return low * Math.exp(-9 * t); }, hum: function (t) { return 0.2 * Math.sin(314 * t); }, clap: function (t) { return 0.6 * rnd() * Math.exp(-60 * t); }, whistle: function (t) { return 0.3 * Math.sin(9425 * t); }, knock: function (t) { var u = t % 0.3; return 0.5 * Math.sin(1131 * u) * Math.exp(-40 * u); }, bark: function (t) { var u = t % 0.4; return u < 0.2 ? 0.3 * Math.sin(6.283 * (500 - 600 * u) * u) + 0.2 * Math.sin(8168 * u) : 0; }, silence: function () { return 0; } };
Object.keys(NOISE).forEach(function (k) { var x = new Float32Array(32000), i, h; for (i = 0; i < 16000; i++) x[8000 + i] = NOISE[k](i / 16000); h = R.hear(x, 16000, {}); row("back and forth: a " + k + " is not sent", !clear(h), 0, h.text); });

// ---- Chat, with the ear and the voice stood in for
var c = open(ENGINE.concat(["VOICE", "VOICE_HEARD", "VOICE_CHAT"])), CL = c.L, doc = c.w.document;
var chat = (function () {
  var s = { sent: [], notes: [], read: [], got: null, opts: null, cancelled: 0 }, input = doc.createElement("input"), r = doc.createElement("div"), box = doc.createElement("div"), tool = CL.chatTools.filter(function (t) { return t.id === "talk"; })[0];
  s.input = input; s.box = box; r.appendChild(input); box.appendChild(r); doc.body.appendChild(box);
  s.capi = { input: input, send: function () { s.sent.push(input.value); }, note: function (t) { s.notes.push(t); }, node: function (e) { box.appendChild(e); }, status: function () {}, busy: function () { return false; } };
  CL.voice.listen = function (q) { s.opts = q; return { done: new Promise(function (ok, no) { s.ok = ok; s.no = no; }), stop: function () {}, cancel: function () { s.cancelled++; } }; };
  CL.voice.say = function (t) { s.read.push(t); return { done: Promise.resolve(true), stop: function () {} }; };
  var b = doc.createElement("button"); b.textContent = tool.label; r.appendChild(b);
  s.talk = function () { tool.run(s.capi); }; tool.init(s.capi); s.both = function () { return box.querySelector("input[type=checkbox]"); };
  s.view = function (f) { return CL.chatReplyViews.filter(function (v) { return v.id === "read aloud"; })[0].view({ final: f }, "a question"); };
  return s;
})();
function H(t, sure) { return { spoke: true, text: t, words: t ? t.split(" ").map(function (w) { return { word: w, sure: sure, others: ["other"] }; }) : [], sounds: "" }; }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms || 5); }); }
(async function () {
  await wait(5);
  chat.talk(); chat.ok(H("boil the water", 0.95)); await wait();
  row("talk: the words are put in the box and not sent", chat.input.value === "boil the water" && !chat.sent.length, 0, chat.sent);
  row("talk: the row of words can be named", /What was heard/.test((doc.querySelector(".vc-heard") || doc.body).getAttribute("aria-label") || ""), 0);
  var b = doc.querySelectorAll(".vc-heard button"); b[2].click(); row("talk: a tap changes the word", chat.input.value === "boil the other", 0, chat.input.value);
  b[2].click(); row("talk: the next tap takes it out", chat.input.value === "boil the", 0, chat.input.value); b[2].click(); row("talk: and the next puts it back", chat.input.value === "boil the water", 0, chat.input.value);
  chat.input.value = "boil the water for how long"; b[0].click(); row("talk: a tap keeps what the person typed", /for how long/.test(chat.input.value), 0, chat.input.value);
  chat.input.value = "My question about "; chat.talk(); chat.ok(H("the pump", 0.9)); await wait(); row("talk: words typed before Talk are kept", /My question/.test(chat.input.value), 0, chat.input.value);
  chat.talk(); chat.ok({ spoke: false, text: "", words: [] }); await wait(); row("talk: silence is said", /Nothing was heard/.test(chat.notes[chat.notes.length - 1]), 0);
  chat.talk(); chat.no({ name: "NotAllowedError", message: "Permission denied" }); await wait(); row("talk: a refused microphone is said, and what to do", /Allow it in the browser/.test(chat.notes[chat.notes.length - 1]), 0);
  chat.talk(); chat.no({ name: "NotFoundError", message: "Requested device not found" }); await wait(); row("talk: no microphone is said in plain words", /microphone/i.test(chat.notes[chat.notes.length - 1]), 0, chat.notes[chat.notes.length - 1]);
  row("talk: nothing was sent by any of it", !chat.sent.length, 0, chat.sent);
  // back and forth
  var k = chat.both(); k.checked = true; k.onchange(); chat.ok(H("can i drink this", 0.61)); await wait();
  row("back and forth: a sentence 61% sure is shown before it is sent", !chat.sent.length, 0, "sent at once: " + chat.sent.join("|"));
  chat.sent = []; chat.talk(); chat.ok(H("can i drink this", 0.4)); await wait(); row("back and forth: an unsure sentence is not sent", !chat.sent.length, 0, chat.sent);
  chat.talk(); chat.ok(H("", 0)); await wait(); row("back and forth: after a cough it listens again, or its tick goes", !k.checked, 0, "ticked, and nothing is listening");
  chat.talk(); k.checked = false; k.onchange(); row("back and forth: unticked, it stops listening", chat.cancelled > 0, 0, "the microphone stays on until a pause or 8 seconds"); chat.ok(H("", 0)); await wait();
  var v = chat.view("The answer is 5."); row("read aloud: a button under a reply", v && v.textContent === "Read aloud", 0); // since the floor (C2): there is always a button, and what it says then is that nothing can be read (this stand-in shows no reply)
  v = chat.view("=12/470"); if (v) v.click(); await wait(); row("read aloud: a button under a reply with nothing to say too, and it says so", v && v.textContent === "Read aloud" && chat.read.join() === "Nothing of this reply can be read aloud: see the screen.", 0, chat.read);
  row("likely words: the conversation's, the small words left out, no surprise from odd names", CL.voiceChat.likely(["the pump and the constructor __proto__ pump"]).join(" ") === "pump constructor proto", 0, CL.voiceChat.likely(["the pump and the constructor __proto__ pump"]));

  // ---- the ear file (each fresh, so one cannot spoil the next)
  var good = R.dataEar;
  function ear(name, t, take, finding) {
    var e = open(ENGINE.concat(["VOICE"])), r = "refused", s; e.L.resonance.wake(); s = e.L.voice.clip("stop", { hz: 16000 });
    try { e.L.voice.ear(t); r = "taken"; } catch (x) { /* refused */ }
    row("ear file: " + name, (r === "taken") === take && (take || !e.L.voice.earNote()), finding, r + (r === "taken" ? ", and hears " + JSON.stringify(e.L.resonance.hear(s.samples, 16000, {}).text) + " for \u201cstop\u201d" : ""));
    return e;
  }
  var HEAD = "Resonance ear 1\nt-test. A test.\n";
  ear("the one that came, as a file", HEAD + good + "\n", true, 0); ear("CRLF", HEAD.replace(/\n/g, "\r\n") + good + "\r\n", true, 0);
  ear("not an ear file", "Dear Sam,\nhello\nthere", false, 0); ear("hostile JSON", "{\"__proto__\":{\"x\":1},\"name\":\"<img src=x onerror=1>\"}", false, 0); ear("a heading only", HEAD, false, 0); ear("five letters for data", HEAD + "abcde", false, 0);
  ear("cut off half way", HEAD + good.slice(0, good.length >> 1), false, 0); ear("cut off nine tenths of the way", HEAD + good.slice(0, Math.floor(good.length * 0.9)), false, 0);

  // ---- the tile, in jsdom (no sound there)
  var t = open(ENGINE.concat(["VOICE", "VOICE_TILE", "VOICE_TILE_CAST", "VOICE_TILE_EAR", "GUIDE_VOICE"]), "window.Lantern.apps=window.Lantern.apps||{};window.Lantern.register=function(i,a){window.Lantern.apps[i]=a;};window.__guide={};window.Lantern.guide={add:function(i,n,s){window.__guide[i]=[n,s];}};window.Lantern.selftest={tests:[],add:function(n,f){this.tests.push([n,f]);}};");
  var ws = t.w.document.createElement("div"); t.w.document.body.appendChild(ws); t.L.apps.voice.mount(ws);
  function q(s) { return [].slice.call(ws.querySelectorAll(s)); } function press(x, i) { q("button").filter(function (e) { return e.textContent === x; })[i || 0].click(); }
  var names = q("button,select,textarea,input").filter(function (e) { return e.style.display !== "none"; }).map(function (e) { return e.getAttribute("aria-label") || e.textContent; });
  row("tile: every control has a name", names.length === 25 && names.every(Boolean), 0, names);
  row("tile: the script box is named for what it is, not by its example", !names.some(function (x) { return /Did you hear that/.test(x); }), 0, "\u201cMAYA: Did you hear that?...\u201d");
  row("tile: no two buttons with one name", q("button").filter(function (e) { return /Stop$/.test(e.textContent); }).length < 2, 0, "two called Stop");
  var area = q("textarea"), msg = function () { return q("p[aria-live]").map(function (e) { return e.textContent; }); };
  area[0].value = ""; press("Save WAV"); row("tile: nothing to save is said", /nothing to say/.test(msg()[0]) && !t.down.length, 0, msg()[0]);
  area[0].value = "Hello there."; press("Save WAV"); row("tile: Save WAV", t.down.length === 1 && t.down[0][0] === "hello-there.wav" && t.down[0][1].size > 10000, 0, t.down);
  area[1].value = "hello"; press("Save voice track"); row("tile: no times found is said", /No subtitle times/.test(msg()[1]) && t.down.length === 1, 0, msg()[1]);
  area[1].value = "1\n00:00:01,000 --> 00:00:03,000\nHello.\n\n2\n00:00:04 -> 00:00:06\nGoodbye.\n"; press("Save voice track"); row("tile: a cue it could not read is said", /1 (cue|line|subtitle)|not read|left out/i.test(msg()[1]), 0, msg()[1]);
  area[2].value = "<b>MAYA</b>: x\nCAPTAIN: go"; area[2].oninput(); row("tile: names from a script never become markup", !ws.querySelector("img,b") && q("select").some(function (e) { return e.getAttribute("aria-label") === "Voice for CAPTAIN"; }), 0);
  row("help page: it is there with its sections", t.w.__guide.voice && t.w.__guide.voice[1].length === 7, 0);
  row("help page: it says that Back and forth sends by itself", /by itself|sends? (?:it|what|the)/i.test(JSON.stringify(t.w.__guide.voice[1][5])), 0);
  var st = t.L.selftest.tests[0]; row("selftest: passes", st && st[1]() === true, 0);
  t.L.voice.fix("warm", "K OW1 L D"); row("selftest: a person's own correction does not fail it (Forge activates nothing while one fails)", st[1]() === true, 0, "fails after a correction to \u201cwarm\u201d");

  console.log(n + " inputs: " + (n - known - fail) + " right, " + known + " KNOWN wrong, " + now + " KNOWN now right, " + fail + " failing");
  if (fail) { process.exitCode = 1; console.log("REVIEW VOICE TILES 1267: " + fail + " FAILING"); } else console.log("ALL REVIEW VOICE TILES 1267 CHECKS PASS");
  process.exit(process.exitCode || 0);
})().catch(function (e) { console.log("FAIL it stopped: " + (e && e.stack)); process.exit(1); });
