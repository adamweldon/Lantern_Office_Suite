// voice_floor_mic_1267.js -- orders m1 and m2 (1.24.67, the floor): the microphone says what is so and is let go by itself; a
// voice of the device that never begins is told; Writer says what was not read; the line at the foot covers no warning.
// Findings 5 to 9, 13, 15 and 16 of tests/fixtures/review3_1267_voice_chat/FINDINGS.md; PLAN-C.md, parts 4 and 5, in
// agent/orders/2026-12-24-voice-floor. The whole page in jsdom; stand-ins for the microphone, the sound card and the device's
// voices; the ear's words stood in for. Nothing was heard by ear. Two minutes and a half.
// Usage: node tests/voice_floor_mic_1267.js [inner source] [m1|m2|own|all]   m1, m2: that order's rows only
"use strict";
var WHO = /^m[12]$/.test(process.argv[3] || "") ? process.argv[3] : ""; if (WHO) process.argv[3] = "own";
var M = require("./review3_voice_lib.js"), K = M.K, wait = K.wait, until = M.until, NONE = "Nothing of this reply can be read aloud: see the screen.";
function row(who, name, ok, info) { if (!WHO || WHO === who) K.check("own", name, ok, info); }
// one still block of sound: the microphone is open and the card gives sound
function still(w) { w.hearing(0.13, false); }
function open(w) { var b = w.boxes[w.boxes.length - 1]; return w.live() === 1 && !!b && !!b.onaudioprocess; }
async function talk() {
  var s = await M.page(null, { mute: true }), w = s.w, x, t, i; await s.chat(); s.queue = ["The pump is on."];
  var press = function () { s.press(/^(?:Talk|Stop)$/); }, face = function () { return s.buttons(/^(?:Talk|Stop)$/)[0].textContent; }, line = function () { return s.log().nextSibling.textContent; };
  var own = w.navigator.mediaDevices, pend = [], ask = own.getUserMedia; function hold() { own.getUserMedia = function () { return new Promise(function (ok, no) { pend.push(function () { ask.call(own).then(ok, no); }); }); }; } function grant() { pend.splice(0).forEach(function (f) { f(); }); }
  // ---- 6. the browser still asks
  hold(); press(); await wait(150); row("m1", "6. the browser has not answered: the line does not say \u201cListening\u201d", !/Listening/.test(line()) && /microphone/i.test(line()), line());
  press(); await wait(60); row("m1", "6. Stop then: Talk is over at once", face() === "Talk" && line() === "", [face(), line()]); row("m1", "6.   and it is said", /Nothing was heard|not on/i.test(s.last()), s.last());
  grant(); await wait(80); row("m1", "6.   a microphone allowed after that is off again", !w.live(), w.live());
  press(); await wait(40); x = face(); grant(); await until(function () { return open(w); }, 3000); row("m1", "6. allowed, and no sound has come yet: still not \u201cListening\u201d", x === "Stop" && !/Listening/.test(line()), line());
  still(w); await wait(20); row("m1", "6. the first sound: now it says that it listens", /Listening\u2026 speak, then pause/.test(line()), line());
  own.getUserMedia = ask; await s.speak(); await until(function () { return /can i drink/.test(s.input().value); }, 4000); row("m1", "held: what was said is in the box, not sent, the microphone off", /can i drink this/.test(s.input().value) && !w.live() && !s.asked.length && face() === "Talk", [s.input().value, w.live(), s.asked.length]); s.type("");
  hold(); s.tick().click(); await wait(40); press(); await wait(60); row("m1", "6. Back and forth, Stop while the browser asks: the tick goes, with that reason", !s.tick().checked && /you pressed Stop/.test(s.last()) && face() === "Talk", [s.tick().checked, s.last(), face()]); grant(); await wait(60); row("m1", "6.   and no microphone stays", !w.live(), w.live()); own.getUserMedia = ask;
  // ---- 7. the sound card stands still
  press(); await until(function () { return open(w); }); t = Date.now(); await until(function () { return !w.live(); }, 11000); x = Date.now() - t; row("m1", "7. a microphone that gives no sound is let go within 9 seconds, not before 4", !w.live() && x > 4000 && x < 9000, [w.live(), x]);
  await wait(40); row("m1", "7.   the button is Talk again and the reason is given", face() === "Talk" && /no sound (?:came|comes)|gave no sound/i.test(s.last()), [face(), s.last()]); if (face() === "Stop") press(); await wait(40);
  s.tick().click(); await until(function () { return open(w); }); await until(function () { return !s.tick().checked; }, 11000); row("m1", "7. Back and forth: off, with that reason", !s.tick().checked && /Back and forth is off/.test(s.last()) && /no sound/i.test(s.last()) && !w.live(), s.last()); if (s.tick().checked) s.tick().click(); await wait(20);
  press(); await until(function () { return open(w); }); w.hearing(1, true); await until(function () { return !w.live(); }, 11000); row("m1", "7. sound that stops half way: let go too", !w.live(), w.live()); if (w.live()) press(); await wait(60); s.type("");
  press(); await until(function () { return open(w); }); for (i = 0; i < 7; i++) { still(w); await wait(1000); } row("m1", "held: a card that gives sound, 7 seconds with no word: it listens on", w.live() === 1 && face() === "Stop", [w.live(), face()]); if (face() === "Stop") press(); await wait(60);
  // ---- 8. a typed question sent while it listens
  s.type(""); x = s.asked.length; press(); await until(function () { return open(w); }); still(w); s.delay = 60; s.input().value = "how long"; s.press(/^Send$/); await wait(30); row("m1", "8. a question sent while Talk listens: the microphone is off at once", !w.live() && face() === "Talk", [w.live(), face()]); await s.idle(); row("m1", "8.   the question went as it was typed, once", s.asked.length === x + 1 && s.input().value === "", [s.asked.length - x, s.input().value]); s.delay = 0; if (face() === "Stop") press(); await wait(40);
  // ---- 5. a button under every reply
  await s.fresh(); s.says.length = 0; t = await s.ask("what now", "..."); x = t.nodes.filter(function (y) { return /vc-read/.test(y.className); }); row("m1", "5. a reply with no word in it: a button all the same", x.length === 1, x.length); if (x[0]) x[0].click(); row("m1", "5.   and it says that nothing can be read", s.says.join() === NONE, s.says);
  t = await s.ask("what do you need", "**NEED**: the number of hens"); row("m1", "5. NEED in bold: a button", t.nodes.filter(function (y) { return /vc-read/.test(y.className); }).length === 1);
  row("m1", "Talk: no error on the page", !s.errs.length, s.errs); await s.home(); await wait(50);
  // ---- the Voice tile's own ear
  own.getUserMedia = ask; w.location.hash = "voice"; await until(function () { return s.buttons(/^Listen$/).length; }); var go = s.buttons(/^Listen$/)[0], card = go.parentNode.parentNode, told = function () { return card.textContent; };
  hold(); go.click(); await wait(60); row("m1", "6. the Voice tile, the browser still asks: it does not say \u201cSpeak\u201d", !/Speak, then pause/.test(told()) && /microphone/i.test(card.querySelector("[aria-live]").textContent), card.querySelector("[aria-live]").textContent); go.click(); await wait(60); row("m1", "6.   Stop then: over at once", go.textContent === "Listen", go.textContent); grant(); await wait(60); row("m1", "6.   and a microphone allowed after that is off", !w.live(), w.live());
  own.getUserMedia = ask; if (go.textContent !== "Listen") { go.click(); await wait(60); } go.click(); await until(function () { return open(w); }); still(w); await wait(10); row("m1", "6. the Voice tile, the first sound: it says \u201cSpeak, then pause.\u201d", /Speak, then pause/.test(told())); await until(function () { return !w.live(); }, 11000); await wait(30); row("m1", "7. the Voice tile: a card that stops is told and the microphone let go", !w.live() && go.textContent === "Listen" && /no sound/i.test(told()), [w.live(), go.textContent]);
  if (go.textContent === "Stop") go.click(); s.close();
}
// ---- 9. a voice of the device that never begins. speak(u, S): what the stand-in device does with a sentence
async function device() {
  async function one(speak, text) {
    var stops = 0 /* since the last sentence was given */, s = await M.page(null, { device: M.VOICES, before: function (x) { x.speechSynthesis.speak = function (u) { stops = 0; speak(u); }; x.speechSynthesis.cancel = function () { stops++; }; } }), t = Date.now(), h = s.V.say(text), r;
    r = await Promise.race([h.done.then(String), wait(13500).then(function () { return "nothing"; })]); return { r: r, t: Date.now() - t, e: h.error && h.error.message || "", stops: function () { return stops; }, h: h, s: s };
  }
  function fire(u, t, ms) { setTimeout(function () { if (u["on" + t]) u["on" + t]({ type: t, utterance: u }); }, ms); }
  var a = await one(function () {}, "Give 5 mL. Then rest."); row("m1", "9. a voice of the device that never begins: given up between 5 and 10 seconds, with the reason", a.r === "false" && a.t > 5000 && a.t < 10000 && /did not (?:begin|start)/.test(a.e), a.r + " " + a.t + " " + a.e); row("m1", "9.   and the device is told to stop", a.stops() >= 1, a.stops()); row("m1", "9.   nothing is speaking any more", !a.s.V.speaking());
  await a.s.chat(); await a.s.ask("how much", "Boil it."); a.s.press(/^Read aloud$/); await until(function () { return a.s.buttons(/^Read aloud$/).length; }, 11000); row("m1", "9. in Chat: the button comes back, with the reason", a.s.buttons(/^Read aloud$/).length === 1 && /did not (?:begin|start)/.test(a.s.last()), a.s.last()); a.s.close();
  a = await one(function (u) { fire(u, "start", 4000); fire(u, "end", 4300); }, "Boil it."); row("m1", "held: a voice that begins after 4 seconds is waited for", a.r === "true", a.r + " " + a.e); a.s.close();
  a = await one(function (u) { fire(u, "start", 5); fire(u, "end", 11500); }, "A long sentence."); row("m1", "held: a sentence of 11 seconds is not cut", a.r === "true" && !a.stops(), a.r + " " + a.e); a.s.close();
  var turn = 0; a = await one(function (u) { fire(u, "end", ++turn === 1 ? 20 : 11000); }, "One. A second that is long."); row("m1", "held: a device that tells ends and no beginnings: once an end is told, a long sentence is not cut", a.r === "true", a.r + " " + a.e); a.s.close();
}
// ---- Writer, open with its panel
async function writer(s, html) {
  var D = s.w.Lantern.writerDocs; D.open(D.create("A page", html)); await until(function () { return s.d.querySelector(".page.print-area") && s.buttons(/^Read aloud$/).length; }); s.press(/^Read aloud$/); s.w.getSelection().removeAllRanges();
  s.press(/^\u25b6 Read$/); await until(function () { return /^Finished|^Nothing/.test(s.d.querySelector(".lc-saynow").textContent); }, 25000); return s.d.querySelector(".lc-saynow").textContent;
}
async function rest() {
  var s = await M.page(null, { before: function (x) { var A = x.AudioContext; x.AudioContext = function () { A.call(this); this.state = "suspended"; this.currentTime = 0; this.resume = function () { return new Promise(function () {}); }; this.createBufferSource = function () { return { connect: function () {}, start: function () {}, stop: function () {} }; }; }; } });
  var t = await writer(s, "<p>Boil it. Then rest. Call me.</p>"); row("m2", "15. Writer when the sound never starts: it says how many were not read", /3 sentences could not be read aloud/.test(t), t); s.close();
  s = await M.page(null, { device: M.VOICES, how: { fails: function (u) { return /Then/.test(u.text); } } }); t = await writer(s, "<p>Boil it. Then rest. Call me.</p>"); row("m2", "15. a device\u2019s voice that fails at one sentence of three", /1 sentence could not be read aloud/.test(t), t);
  s.w.location.hash = "home"; await wait(50); t = await writer(s, "<p>Boil it. Rest. Call me.</p>"); row("m2", "held: all read: \u201cFinished.\u201d and no more", t === "Finished.", t);
  s.w.deviceLog.length = 0; s.w.location.hash = "home"; await wait(50); t = await writer(s, "<p>Boil it. \u041d\u0435 \u043f\u0435\u0439\u0442\u0435 \u0435\u0451. Call me.</p>"); row("m2", "13. a Russian sentence given to an English voice: it is said that it may not have been read", /^Finished\. 1 sentence is in other letters than this voice\u2019s language/.test(t) && /may not have (?:been )?read/.test(t), t); row("m2", "held:   the voice is handed it all the same", /\u041d\u0435/.test(s.w.deviceLog.join()), s.w.deviceLog); s.close();
  // ---- 16. the line at the foot. jsdom has no layout: rectangles are given here, by class. A window of 360 by 600
  var p = K.page(["VOICE_NOTE"], { before: function (w) {
    w.Element.prototype.getBoundingClientRect = function () { var top = 0, h = 0, c = this.className || ""; if (/lv-note/.test(c)) { top = parseFloat(this.style.top) || 0; h = 40; } else if (this.getAttribute("data-top")) { top = +this.getAttribute("data-top"); h = +this.getAttribute("data-high"); } return { left: 0, right: 360, width: h ? 360 : 0, top: top, bottom: top + h, height: h }; };
    Object.defineProperty(w.document.documentElement, "clientHeight", { value: 600 });
  } }), d = p.w.document;
  function put(c, text, top) { d.body.innerHTML = ""; var e = d.createElement("p"); e.className = c; e.textContent = text; e.setAttribute("data-top", top); e.setAttribute("data-high", 50); d.body.appendChild(e); p.L.voiceNote.hide(); p.L.voiceNote.show("2 words could not be read aloud."); var n = d.querySelector(".lv-note"), y = parseFloat(n.style.top); return n.style.position === "fixed" ? [y, y + 40] : [n.style.position]; }
  [["la-own", "\u25e6 From the AI\u2019s own knowledge. Check it before you rely on it."], ["danger", "\u26a0 Check it before you use it."], ["muted", "\u26a0 Lantern computed nothing for this answer."], ["physresult", "Give it slowly."]].forEach(function (x) { var y = put(x[0], x[1], 550); row("m2", "16. the line at the foot does not lie over: " + x[0], y.length === 2 && (y[1] <= 550 || y[0] >= 600), y); });
  var y = put("muted", "An ordinary line.", 550); row("m2", "held: over an ordinary line it lies at the foot, as before", y[0] === 560, y); p.L.voiceNote.hide(); p.w.close();
}
K.run("FLOOR MIC", async function () {
  if (WHO !== "m2") { await talk(); await device(); } if (WHO !== "m1") await rest();
  if (WHO !== "m2") { K.rules(["RES_MIC", "RES_LENT", "VOICE_CHAT", "VOICE_TILE_EAR"]); var t = K.mod("VOICE_CHAT").replace(/^\s*\/\/.*$/gm, ""); row("m1", "VOICE_CHAT works no words out of the model\u2019s text for the voice: no answerText, no plain, no {result}", !/answerText|\.plain\b|result\|ans/.test(t), (t.match(/answerText|\.plain\b|result\|ans/g) || []).join(" ")); }
  if (WHO !== "m1") K.rules(["WRITER_SPEAK", "VOICE_NOTE"]);
});
