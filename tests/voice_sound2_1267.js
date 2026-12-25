// voice_sound2_1267.js -- order r3 (1.24.67, round two): sound that never starts, one voice to a tap, what Writer does not read, and
// the line at the foot. RES_PLAY, VOICE_STANDIN, VOICE_NOTE, VOICE, WRITER_SPEAK. The rulings: agent/orders/2026-12-24-voice-round2/PLAN.md,
// part 3. jsdom with a stand-in sound card, a stand-in device voice and a clock of the card's own; where the line stands on a
// narrow screen is tests/browser/review2_voice_chat_1267.py. Usage: node tests/voice_sound2_1267.js [inner source] [own|all]
// Since the floor (agent/orders/2026-12-24-voice-floor/RULING.md, F2) a page with one letter Lantern's voice cannot say is not read at all: one
// fixed sentence is said and shown, and Writer counts every sentence of it. The rows of part 3 want that.
"use strict";
var LETTERS = "This text has letters Lantern\u2019s voice cannot say: read it on the screen.";
var K = require("./voice_kit_1267.js"), LONG = 15000, refusals = 0, OWN = ["RES_PLAY", "VOICE_STANDIN", "VOICE_NOTE", "VOICE", "WRITER_SPEAK"];
var WHY = /^The sound did not start on this device: nothing was read aloud\./;
// a sound card as in the kit, then changed: card(c, w)
function open(o) { o = o || {}; return K.page((o.names || K.res.filter(function (n) { return n !== o.cut; }).concat(["VOICE", "VOICE_STANDIN", "VOICE_NOTE"])).concat(o.more || []), { before: function (w) { K.sound(w, o.ms || 3); K.mic(w); if (o.card) { var A = w.AudioContext; w.AudioContext = function () { A.call(this); o.card(this, w); }; } if (o.device) K.device(w, o.device, o); } }); }
function until(f, ms) { return K.until(f, ms || LONG); }
async function ended(h, ms) { var t = Date.now(), v = await Promise.race([h.done, K.wait(ms || LONG).then(function () { return "nothing"; })]); return { v: v, e: h.error ? h.error.message : "", s: (Date.now() - t) / 1000 }; }
function utter(p, t, set) { var u = new p.w.SpeechSynthesisUtterance(t), k; u.log = []; ["start", "end", "error"].forEach(function (e) { u["on" + e] = function (x) { u.log.push(e + (e === "error" ? " " + x.error : "")); if (e !== "start" && u.then) u.then(); }; }); for (k in set) u[k] = set[k]; return u; }
function over(u) { return u.log.some(function (x) { return /^(end|error)/.test(x); }); }
function line(p) { var n = p.w.document.querySelector(".lv-note"); return n && n.style.display !== "none" ? n.textContent : ""; }
// the browser holds the card: suspended for good, resume() refused or never answered, nothing begun is heard
function held(refused) { return function (c) { var f = c.createBufferSource; c.state = "suspended"; c.currentTime = 0; c.resume = function () { return refused ? Promise.reject(new Error("not allowed to start, " + ++refusals)) : new Promise(function () {}); }; c.createBufferSource = function () { var s = f(); s.start = function () {}; return s; }; }; }
// a card with a clock of its own, that runs from its making
function clock(c) { var t = Date.now(); Object.defineProperty(c, "currentTime", { get: function () { return (Date.now() - t) / 1000; } }); }
K.run("SOUND2", async function () {
  var p, r, h, u, v, a, b, i, t, all;
  // ---- 1. sound that never starts is told, in a stated time (5 seconds; the checks allow 15)
  var still = open({ card: function (c) { var f = c.createBufferSource; c.currentTime = 0; c.createBufferSource = function () { var s = f(); s.start = function () {}; return s; }; } });
  var made = open({ card: held(true) }), four = open({ card: held(true) }), us = ["One.", "Two.", "Three.", "Four."].map(function (x) { return utter(four, x); }); us.forEach(function (x) { four.w.speechSynthesis.speak(x); });
  all = await Promise.all([true, false].map(async function (refused) {
    var p = open({ card: held(refused) }), out = {}; out.say = await ended(p.L.voice.say("One. Two.")); out.busy = p.L.voice.speaking(); return { p: p, out: out };
  }).concat([ended(made.L.voice.play([{ samples: new Float32Array(1600), rate: 16000, words: [], text: "x" }])), ended(still.L.voice.say("One.")), until(function () { return us.every(over); })]));
  all.slice(0, 2).forEach(function (x, i) { var n = i ? "resume() never answered" : "resume() refused"; K.check("own", n + ": say ends, with the reason", x.out.say.v === false && WHY.test(x.out.say.e) && x.out.say.s < 15, x.out.say); K.check("own", "  " + n + ": nothing is left speaking", !x.out.busy && x.out.say.v === false, x.out.busy); });
  r = all[2]; K.check("own", "play of a made clip: the same", r.v === false && WHY.test(r.e) && r.s < 15, r);
  r = all[3]; K.check("own", "a card that says it runs and whose clock stands still: told", r.v === false && WHY.test(r.e) && r.s < 15, r);
  p = four; K.check("own", "the lent voice: each of a queue is told an error, all within 15 seconds", us.every(function (x) { return /^error/.test(x.log[x.log.length - 1]) && x.log.indexOf("end") < 0; }), us.map(function (x) { return x.log.join(); })); K.check("own", "  and the reason stands on the page", WHY.test(line(p)), line(p)); K.check("own", "  nothing is left speaking", us.every(over) && !p.w.speechSynthesis.speaking && !p.w.speechSynthesis.pending);
  // what is slow is not dead
  p = open({ card: function (c) { var f = c.createBufferSource, wait = [], t0 = 0; c.state = "suspended"; Object.defineProperty(c, "currentTime", { get: function () { return t0 ? (Date.now() - t0) / 1000 : 0; } }); c.resume = function () { return new Promise(function (ok) { setTimeout(function () { if (!t0) { t0 = Date.now(); c.state = "running"; wait.splice(0).forEach(function (g) { g(); }); } ok(); }, 2500); }); }; c.createBufferSource = function () { var s = f(), go = s.start; s.start = function () { if (c.state === "running") go(); else wait.push(go); }; return s; }; } }); r = await ended(p.L.voice.say("One. Two.")); K.check("own", "held: a card that takes 2.5 seconds to start: all is read", r.v === true && p.w.played.length === 2, [r, p.w.played.length]);
  p = open({ ms: 8000, card: clock }); a = ended(p.L.voice.say("A long one.")); b = open({ ms: 8000 }); b = ended(b.L.voice.say("A long one.")); r = [await a, await b]; K.check("own", "held: a clip of 8 seconds is heard to its end, with a clock and with none", r[0].v === true && r[1].v === true, r);
  p = open({ ms: 30, card: clock }); h = p.L.voice.say("One. Two. Three."); await until(function () { return p.w.played.length === 1; }); h.pause(); await K.wait(7000); a = p.w.played.length; h.resume(); r = await ended(h); K.check("own", "held: paused for 7 seconds is not given up", a === 1 && r.v === true && p.w.played.length === 3, [a, r, p.w.played.length]);
  // ---- 2. one voice reads what one tap asked for
  function many(p, n) { var by = [], us = [], i; for (i = 0; i < n; i++) us.push(utter(p, "Sentence " + (i + 1) + ".")); us.forEach(function (u) { u.onstart = function () { u.log.push("start"); by.push(p.w.deviceLog.some(function (x) { return x.indexOf(u.text) === 0; }) ? "device" : "Lantern"); if (by.length === 1 && p.come) p.w.voicesCome(); }; }); return { by: by, us: us }; }
  p = open({ device: [["Alice", "en-US"]], late: 1, ms: 60 }); p.come = true; r = many(p, 5); r.us.forEach(function (u) { p.w.speechSynthesis.speak(u); }); await until(function () { return r.us.every(over); }); K.check("own", "voices that come after the first sentence: Lantern reads the queue to its end", r.by.join() === "Lantern,Lantern,Lantern,Lantern,Lantern", r.by);
  p.come = false; r = many(p, 2); p.w.deviceLog.length = 0; await K.wait(60); r.us.forEach(function (u) { p.w.speechSynthesis.speak(u); }); await until(function () { return r.us.every(over); }); K.check("own", "  the next tap is the device's", r.by.join() === "device,device", r.by);
  p = open({ device: [["Alice", "en-US"]], late: 1, ms: 60 }); p.come = true; r = many(p, 5); r.us.forEach(function (u, i) { u.then = function () { if (r.us[i + 1]) p.w.speechSynthesis.speak(r.us[i + 1]); }; }); p.w.speechSynthesis.speak(r.us[0]); await until(function () { return r.us.every(over); }); K.check("own", "  the same for a tile that asks for the next sentence when one ends (Writer)", r.by.join() === "Lantern,Lantern,Lantern,Lantern,Lantern", r.by);
  p = open({ device: [["Alice", "en-US"]], late: 1, ms: 300 }); p.come = true; r = many(p, 3); r.us.forEach(function (u) { p.w.speechSynthesis.speak(u); }); await until(function () { return r.by.length === 1; }); p.w.speechSynthesis.cancel(); p.come = false; r = many(p, 1); p.w.deviceLog.length = 0; p.w.speechSynthesis.speak(r.us[0]); await until(function () { return over(r.us[0]); }); K.check("own", "  after a cancel the next one is the device's", r.by.join() === "device", r.by);
  p = open({ device: [["Alice", "en-US"]], late: 1, ms: 20 }); r = many(p, 3); r.us.forEach(function (u) { p.w.speechSynthesis.speak(u); }); await K.wait(800); p.w.voicesCome(); await until(function () { return r.us.every(over); }); K.check("own", "held: voices that come before anything is read: the device reads it all", r.by.join() === "device,device,device", r.by);
  p = open({ device: [["Alice", "en-US"], ["Rosa", "es-ES"]], ms: 20 }); a = p.w.speechSynthesis.getVoices(); u = utter(p, "One.", { voice: a[0] }); v = utter(p, "Dos.", { voice: a[1] }); p.w.speechSynthesis.speak(u); p.w.speechSynthesis.speak(v); await until(function () { return over(u) && over(v); }); K.check("own", "held: on a device with voices a voice named for each is used", p.w.deviceLog.join() === "One.|Alice|,Dos.|Rosa|", p.w.deviceLog);
  // ---- 3. Writer says what it could not read
  function writer(html, o) {
    var p = open(Object.assign({ more: ["WRITER_SPEAK"], ms: 40 }, o)), d = p.w.document, pg = d.createElement("div"), panel; pg.textContent = html; d.body.appendChild(pg);
    var show = p.L.voiceNote.show; p.notes = []; p.L.voiceNote.show = function (t) { if (t) p.notes.push(t); return show(t); };
    p.L.writerTools.filter(function (t) { return t.label === "Read aloud"; })[0].run({ page: pg, panel: function (e) { panel = e; d.body.appendChild(e); } });
    [].filter.call(panel.querySelectorAll("button"), function (b) { return /Read$/.test(b.textContent); })[0].click();
    p.now = function () { return panel.querySelector(".lc-saynow").textContent; }; p.reads = function () { return !/^Sentence/.test(p.now()); }; return p;
  }
  p = writer("\u041d\u0435 \u043f\u0435\u0439\u0442\u0435 \u0432\u043e\u0434\u0443. Boil it first. \u0416\u0434\u0438\u0442\u0435. Then drink."); await until(function () { return p.w.played.length && p.reads(); }); await K.wait(60);
  K.check("own", "Writer, two sentences of four in another script: the line at the foot says once that the page is not read, with no count", p.notes.length === 1 && p.notes[0] === LETTERS && line(p) === LETTERS, [p.notes, line(p)]); K.check("own", "  the panel does not say only Finished", p.now() === "Finished. " + LETTERS, p.now()); K.check("own", "  nothing of the page is read, only the one fixed sentence", p.w.played.length === 1, p.w.played.length);
  p = writer("\u6c34\u8981\u716e\u6cb8\u3002"); await until(function () { return p.reads(); }, 15000); await K.wait(60); K.check("own", "Writer, a page in Chinese: said at the foot and in the panel, and only the one fixed sentence sounds", p.notes.length === 1 && line(p) === LETTERS && p.now() === "Finished. " + LETTERS && p.w.played.length === 1, [p.notes, line(p), p.now(), p.w.played.length]);
  p = writer("Boil it first. Then drink."); await until(function () { return p.w.played.length === 2 && p.reads(); }); await K.wait(60); K.check("own", "held: Writer, all read: Finished., and no line", p.now() === "Finished." && !line(p), [p.now(), line(p)]);
  // ---- 4. the line at the foot goes away
  p = open(); p.L.voiceNote.show("Something was not read."); a = line(p); t = Date.now(); await until(function () { return !line(p); }); K.check("own", "the line goes by itself, after 12 seconds and not before 10", /Something/.test(a) && !line(p) && Date.now() - t > 9900, [(Date.now() - t) / 1000, line(p)]);
  p.L.voiceNote.show("First."); await K.wait(3000); p.L.voiceNote.show("Second."); p.L.voiceNote.show("Second."); K.check("own", "held: a second sentence takes the place of the first, one line", p.w.document.querySelectorAll(".lv-note").length === 1 && line(p) === "Second.", line(p));
  a = p.w.document.querySelector(".lv-note"); if (a) a.dispatchEvent(new p.w.MouseEvent("click", { bubbles: true })); K.check("own", "a tap on it takes it away", !line(p), line(p));
  p = open(); u = utter(p, "Hola.", { lang: "es-ES" }); p.w.speechSynthesis.speak(u); await until(function () { return over(u); }); a = line(p); await K.wait(60); u = utter(p, "Fine now."); p.w.speechSynthesis.speak(u); await until(function () { return over(u); }); K.check("own", "the line goes when the next tap is read whole", /English only/.test(a) && !line(p), [a, line(p)]);
  p.L.voiceNote.show("Left."); p.leave(); await K.wait(30); K.check("own", "held: it goes when the tile is left", !line(p));
  // ---- 5. cut out alone
  p = open({ cut: "RES_PLAY" }); r = await ended(p.L.voice.say("Hi.")); K.check("own", "without RES_PLAY the reason is in words for a person", r.v === false && r.e && !/is not a function|undefined/.test(r.e), r);
  p = open({ names: K.res.concat(["VOICE", "VOICE_STANDIN"]) }); u = utter(p, "Hola.", { lang: "es-ES" }); p.w.speechSynthesis.speak(u); await until(function () { return over(u); }); K.check("own", "held: without VOICE_NOTE the lent voice still tells the tile", u.log.join() === "error language-unavailable", u.log);
  K.rules(OWN);
});
