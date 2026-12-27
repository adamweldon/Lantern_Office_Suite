// seams_k1_floor_1268.js -- order k1 (agent/orders/2026-12-26-seams): the floor refuses control characters, a bare keycap,
// half signs, pictures that count, and asks again of the joined text. RES_FLOOR.
// Usage: node tests/seams_k1_floor_1268.js [inner source]
"use strict";
var K = require("./voice_kit_1267.js"), pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log("ok   " + name); } else { fail++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + JSON.stringify(info).slice(0, 300))); } }
K.check = function (part, name, ok, info) { check(name, ok, info); };
var FIX = "This text has figures: read it on the screen.", FIXL = "This text has letters Lantern\u2019s voice cannot say: read it on the screen.";
function norm(s) { return String(s).toLowerCase().replace(/\u2019/g, "'").replace(/[^a-z' ]+/g, " ").replace(/\s+/g, " ").trim(); }
var SAID = norm(FIX), SAIDL = norm(FIXL);
// what reaches the synthesiser, as words; no sound is made
function listen(R) {
  R.wake(); R.tape = [];
  R.synthesize = function (ph, o) {
    var w = [], on = null; ph.forEach(function (x) { if (!x.word) { on = null; return; } if (x.word !== on) w.push(x.word); on = x.word; });
    R.tape.push(norm(w.join(" ")));
    return { samples: new Float32Array(16), rate: o && o.hz || 24000, events: ph.map(function (x, i) { return { type: "sound", i: i, p: x.p, word: x.word, start: i / 1e5, end: (i + 1) / 1e5 }; }) };
  };
  return R;
}
// the engine alone, with a sound card and play's own timers held, so that E.drain() runs them at once
var due = [];
global.AudioContext = function () { this.state = "running"; this.currentTime = 0; this.destination = {}; this.createGain = function () { return { gain: {}, connect: function () {} }; }; this.createBuffer = function () { return { getChannelData: function () { return { set: function () {} }; } }; }; this.createBufferSource = function () { var s = { connect: function () {}, start: function () { due.push(function () { s.onended(); }); }, stop: function () {} }; return s; }; };
var win = { Lantern: {}, addEventListener: function () {}, AudioContext: global.AudioContext };
new Function("window", "self", "setTimeout", "clearTimeout", K.res.concat(["VOICE"]).map(K.mod).join("\n"))(win, win, function (f, ms) { if (ms < 1000) due.push(f); return 1; }, function () {});
var E = listen(win.Lantern.resonance);
E.drain = function () { var n = 0; while (due.length && n++ < 5000) due.shift()(); due.length = 0; };
var MODS = K.res.concat(["VOICE", "VOICE_NOTE", "VOICE_STANDIN", "LITERACY_DATA", "COMPOSE_TEXT", "COMPOSE_DOM", "WRITER_SPEAK_TOLD", "WRITER_SPEAK"]);
var P = K.page(MODS, { before: function (w) { K.sound(w, 1); K.mic(w); } });
listen(P.L.resonance);
function srt(t) { return "1\n00:00:01,000 --> 00:00:03,000\nBoil it.\n\n2\n00:00:04,000 --> 00:00:06,000\n" + t + "\n"; }
var WAYS = {
  speak: function (t) { E.speak(t, { hz: 8000 }); },
  play: function (t) { E.play(t, { hz: 8000 }); E.drain(); },
  list: function (t) { E.play(["Boil it.", t, "Rest."]); E.drain(); },
  script: function (t) { E.script("MAYA: " + t, { hz: 8000 }); },
  cue: function (t) { E.captions([{ start: 1, end: 2, text: "Boil it." }, { start: 3, end: 4, text: t }], { hz: 8000 }); },
  srt: function (t) { E.captions(srt(t), { hz: 8000 }); }
};
function engine(way, t) { E.tape = []; try { WAYS[way](t); } catch (e) { return "(stops) " + e.message; } return E.tape.join(" | "); }
async function say(t) { var R = P.L.resonance, h; R.tape = []; h = P.L.voice.say(t); await Promise.race([h.done, K.wait(8000)]); await K.wait(1); return R.tape.join(" | "); }
async function writer(t) {
  var w = P.w, d = w.document, R = P.L.resonance, page = d.createElement("div"), p = d.createElement("p"), panel, tool, now;
  p.textContent = t; page.appendChild(p); d.body.appendChild(page); R.tape = []; w.getSelection().removeAllRanges();
  tool = P.L.writerTools.filter(function (x) { return x.label === "Read aloud"; })[0];
  tool.run({ page: page, panel: function (x) { panel = x; d.body.appendChild(x); } });
  [].filter.call(panel.querySelectorAll("button"), function (b) { return b.textContent === "\u25b6 Read"; })[0].click(); now = panel.querySelector(".lc-saynow");
  await K.until(function () { return /^(Finished|Nothing)/.test(now.textContent) && !w.speechSynthesis.speaking && !w.speechSynthesis.pending; }, 8000);
  tool.run({}); panel.remove(); page.remove(); return R.tape.join(" | ");
}
async function every(t) { var out = {}, k; for (k in WAYS) out[k] = engine(k, t); out["voice.say"] = await say(t); out.writer = await writer(t); return out; }
// need: "figures" | "letters" | "read". refused: ways in where a "read" row must be refused for its figures all the same.
async function row(name, t, need, refused) {
  var no = E.refuses(t), got = await every(t), bad = {}, k, want = need === "figures" ? FIX : need === "letters" ? FIXL : "";
  if (no !== want) bad.refuses = no;
  for (k in got) if (refused && refused.indexOf(k) >= 0) { if (got[k] !== SAID) bad[k] = got[k]; }
    else if (need === "read" ? !got[k] || got[k].indexOf(SAID) >= 0 || got[k].indexOf(SAIDL) >= 0 || /^\(stops\)/.test(got[k]) : got[k] !== norm(want)) bad[k] = got[k];
  check(name + " [" + need + "]", !Object.keys(bad).length, bad);
}
function u(cp) { var h = cp.toString(16).toUpperCase(); return "U+" + (h.length < 4 ? ("000" + h).slice(-4) : h); }
async function main() {
  var i, cp, t;
  K.rules(["RES_FLOOR"]);
  await row("control: a plain sentence", "Boil the water, then let it rest.", "read");
  await row("control: a digit", "Give the child 5 mL now.", "figures");
  // ---- K: control characters
  var CTL = [0x0005, 0x0000, 0x0001, 0x0008, 0x000e, 0x001f, 0x007f, 0x0080, 0x0085, 0x0096, 0x009f];
  for (i = 0; i < CTL.length; i++) {
    t = "Give the child " + String.fromCharCode(CTL[i]) + " mL now";
    check("K " + u(CTL[i]) + " R.letters is true", E.letters(t) === true, E.letters(t));
    await row("K " + u(CTL[i]) + " in a line", t, "letters");
  }
  await row("K white space kept: tab, CR, LF, VT, FF", "Boil it.\tRest.\r\nStir.\u000bWait.\u000cEat.", "read");
  // ---- K: the bare keycap
  await row("K keycap after a space", "Give the child \u20e3 mL", "letters");
  await row("K keycap after a letter", "a\u20e3", "letters");
  await row("K keycap at the start", "\u20e3 now", "letters");
  await row("K keycap after a space and U+FE0F", "Press \ufe0f\u20e3", "letters");
  await row("K keycap on #", "Press #\ufe0f\u20e3 now", "read");
  await row("K keycap on *", "Press *\u20e3 now", "read");
  await row("K keycap on a digit", "5\ufe0f\u20e3", "figures");
  // ---- H: half and quarter signs
  var HALF = [];
  function range(a, b) { for (var c = a; c <= b; c++) HALF.push(c); }
  range(0x25d0, 0x25d7); range(0x25dc, 0x25e1); range(0x25f4, 0x25f7); HALF.push(0x2bca, 0x2bcb, 0x2580, 0x2584, 0x2589, 0x258c, 0x258e, 0x2590, 0x2594, 0x259f, 0x1f313, 0x1f317);
  for (i = 0; i < HALF.length; i++) await row("H " + u(HALF[i]), "Take " + String.fromCodePoint(HALF[i]) + " tablet at night", "figures");
  // ---- H, G: one picture is enough
  var ONE = [0x1f48a, 0x1f4a7, 0x1f944, 0x1f489, 0x1f947, 0x1f948, 0x1f949, 0x1f522, 0x1f3b1, 0x2673, 0x2674, 0x2675, 0x2676, 0x2677, 0x2678, 0x2679];
  for (i = 0; i < ONE.length; i++) await row("G " + u(ONE[i]) + " alone", "Take " + String.fromCodePoint(ONE[i]) + " now", "figures");
  var NOT = [0x1f4c5, 0x1f4c6, 0x267b, 0x2672, 0x267a, 0x1f3c5];
  for (i = 0; i < NOT.length; i++) await row("G " + u(NOT[i]) + " alone", "Use " + String.fromCodePoint(NOT[i]) + " now", "read");
  // ---- H: the same picture twice in a row
  var CLAP = "\u{1f44f}";
  var TWICE = [["two clapping hands", CLAP + CLAP], ["clapping hands with a space", CLAP + " " + CLAP], ["clapping hands, a tab between", CLAP + "\t" + CLAP],
    ["clapping hands, a no-break space between", CLAP + "\u00a0" + CLAP], ["clapping hands, 8 spaces between", CLAP + "        " + CLAP],
    ["clapping hands in two skin tones", CLAP + "\u{1f3fb}" + CLAP + "\u{1f3fe}"], ["a heart with and without U+FE0F", "\u2764\ufe0f\u2764"],
    ["circles filled, filled, empty", "\u25cf\u25cf\u25cb"], ["three stars", "\u2605\u2605\u2605"], ["U+25B6 twice", "\u25b6\u25b6"], ["U+274C twice", "\u274c\u274c"], ["U+2757 twice", "\u2757\u2757"],
    ["two warning signs", "\u26a0\ufe0f\u26a0\ufe0f"], ["full blocks twice", "\u2588\u2588"], ["light shades twice", "\u2591\u2591"], ["the same flag twice", "\u{1f1fa}\u{1f1f8}\u{1f1fa}\u{1f1f8}"]];
  for (i = 0; i < TWICE.length; i++) await row("H " + TWICE[i][0], "Give " + TWICE[i][1] + " drops", "figures");
  var ASREAD = [["the flag of Barbados", "\u{1f1e7}\u{1f1e7}"], ["the flag of the USA", "\u{1f1fa}\u{1f1f8}"], ["two different flags", "\u{1f1fa}\u{1f1f8}\u{1f1eb}\u{1f1f7}"],
    ["a family with two men", "\u{1f468}\u200d\u{1f468}\u200d\u{1f466}"], ["two different faces", "\u{1f600}\u{1f622}"], ["one warning sign", "\u26a0\ufe0f"], ["one heart", "\u2764\ufe0f"], ["one star", "\u2605"], ["one full block", "\u2588"],
    ["clapping hands, 9 spaces between", CLAP + "         " + CLAP]];
  // The cue reader squeezes spaces to one, so by a cue or an .SRT the nine spaces are one: the same text as the row
  // "with a space" above, which must be refused. There the whole track is refused (safe); every other way in reads it.
  for (i = 0; i < ASREAD.length; i++) await row("H not moving: " + ASREAD[i][0], "Well done " + ASREAD[i][1] + " do not drink", "read", ASREAD[i][0] === "clapping hands, 9 spaces between" ? ["cue", "srt"] : null);
  var LINES = [["a bullet circle on every line", "\u25cf Boil it.\n\u25cf Stir it."], ["a ticked box on every line", "\u2611 Salt\n\u2611 Water"], ["squares on two lines", "\u25a0\n\u25a0 Stir."],
    ["notes of music", "\u266a\u266a la la"], ["a drawn line", "Boil it.\n\u2500\u2500\u2500\u2500\nRest."], ["two arrows", "Go \u2192\u2192 on"], ["ellipses and bullets", "Wait\u2026\u2026 then \u2022\u2022 go"]];
  for (i = 0; i < LINES.length; i++) await row("H not moving: " + LINES[i][0], LINES[i][1], "read");
  // ---- O: asked again of the very strings that are read
  function obj(first, then) { var n = 0; return { toString: function () { return n++ ? then : first; } }; }
  function speak(a) { E.tape = []; try { E.speak(a); } catch (e) { return "(stops) " + e.message; } return E.tape.join(" | "); }
  var h = speak(new Error("Give the child this. 5 mL now.")); check("O an Error handed to speak: only the fixed sentence, once", h === SAID, h);
  h = speak(obj("Give the child this. 5 mL now.", "Give the child this. 5 mL now.")); check("O an object with its own toString: only the fixed sentence, once", h === SAID, h);
  h = speak(obj("Boil it.", "Give 5 mL")); check("O a toString that changes: no figure is handed over", h === "boil it" || h === SAID, h);
  // ---- not moving: the shape of floor, and speed
  var f = JSON.stringify(E.floor(["Boil it.", "Rest."]));
  check("floor of two plain texts: shape and strings of 1.24.67", f === JSON.stringify([{ say: ["Boil it."], held: 0, line: "", clear: "Boil it." }, { say: ["Rest."], held: 0, line: "", clear: "Rest." }]), f);
  [["60,000 characters of hands joined by U+200D", "\u{1f44f}" + "\u200d\u{1f44f}".repeat(20000)], ["60,000 spaces after one hand", "\u{1f44f}" + " ".repeat(60000) + "x"]].forEach(function (x) {
    var at = Date.now(), r = E.refuses(x[1]), ms = Date.now() - at; check(x[0] + ": answered in under a second", ms < 1000 && typeof r === "string", ms + " ms");
  });
}
main().catch(function (e) { check("the test ran to its end", false, String(e && e.stack)); }).then(function () {
  process.exitCode = fail ? 1 : 0;
  process.stdout.write(pass + " pass, " + fail + " fail\n" + (fail ? "" : "ALL SEAMS K1 FLOOR 1268 CHECKS PASS\n"), function () { process.exit(process.exitCode); });
});
