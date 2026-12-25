// voice_core_1267.js -- order v3 (1.24.67): the one place Lantern asks for speech, the microphone, corrections, and what
// a reply's own text is read as. VOICE, RES_MIC, RES_SPELL, RES_REPLY. The rulings: agent/orders/2026-12-23-voice/PLAN.md, part 3.
// jsdom with a stand-in sound card, microphone and ear: no real sound. Usage: node tests/voice_core_1267.js [inner source] [own|all]
"use strict";
var K = require("./voice_kit_1267.js"), NAMES = K.res.concat(["VOICE"]);
function open(o) { o = o || {}; return K.page(NAMES, { store: o.store, before: function (w) { if (!o.mute) K.sound(w, o.ms || 3); K.mic(w); if (o.device) K.device(w, o.device, o); if (o.before) o.before(w); } }); }
function safe(f) { try { return f(); } catch (e) { return { threw: String(e && e.message || e) }; } }
async function done(h) { if (!h || !h.done) return { threw: h && h.threw || "no done" }; var r = await Promise.race([h.done.then(function (x) { return { v: x }; }, function (e) { return { rejected: e.message }; }), K.wait(4000).then(function () { return { never: true }; })]); return r; }
K.run("CORE", async function () {
  var p = open(), V = p.L.voice, R = p.L.resonance.wake(), h, r, a, b, c, k;
  // ---- an error in making speech is told, never thrown, never silence for good
  k = R.speak; R.speak = function () { throw new Error("the sum went wrong"); };
  h = safe(function () { return V.say("The pump is on."); }); r = await done(h);
  K.check("own", "say: an error in the engine: done resolves false, h.error has the reason, nothing is thrown", r.v === false && h.error && /went wrong|could not be read/.test(h.error.message), [r, h.error && h.error.message, h.threw]);
  K.check("own", "  and nothing is speaking after it", !V.speaking()); R.speak = k;
  k = R.play; R.play = function () { throw new Error("no player"); }; h = safe(function () { return V.say("The pump is on."); }); r = await done(h); R.play = k;
  K.check("own", "say: an error in the player is told the same way, and there is a stop()", r.v === false && !!h.error && typeof h.stop === "function", [r, h.threw]);
  h = V.say("The pump is on."); r = await done(h); K.check("own", "say: read whole: true, and no error", r.v === true && !h.error, [r, h.error]);
  h = V.say("The pump is on. The tap is shut."); V.stop(); r = await done(h); K.check("own", "say: stopped: false, and no error", r.v === false && !h.error, [r, h.error]);
  // ---- no sound at all
  a = open({ mute: true }); h = safe(function () { return a.L.voice.say("One."); }); b = safe(function () { return a.L.voice.say("Two."); }); r = await done(b);
  K.check("own", "no sound on the device: say twice, no throw, both told", !h.threw && !b.threw && r.v === false && b.error && /no sound/i.test(b.error.message), [h.threw, b.threw, r, b.error && b.error.message]);
  K.check("own", "V.silent() says so", /^There is no sound on this device/.test(safe(function () { return a.L.voice.silent(); })), safe(function () { return a.L.voice.silent(); }));
  K.check("own", "V.silent() is empty where there is sound", safe(function () { return V.silent(); }) === "", safe(function () { return V.silent(); }));
  c = open({ mute: true, device: [["Alice", "en-US"]] }); K.check("own", "V.silent() is empty with a device voice and no sound card", safe(function () { return c.L.voice.silent(); }) === "");
  h = c.L.voice.say("Hello."); r = await done(h); K.check("own", "  and the device's voice reads", r.v === true && c.w.deviceLog.length === 1, [r, c.w.deviceLog]);
  // ---- one voice: V.hush is a list of functions called before Lantern speaks or listens
  var hushed = 0; (V.hush = V.hush || []).push(function () { hushed++; }); V.say("One."); K.check("own", "say hushes the others first", hushed === 1, hushed); V.stop(); K.check("own", "stop does not (it would call itself round)", hushed === 1, hushed);
  hushed = 0; h = V.listen({}); K.check("own", "listen hushes the others first", hushed === 1, hushed); h.cancel(); await K.wait(5);
  V.hush.push(function () { throw new Error("a bad one"); }); r = await done(safe(function () { return V.say("Two."); })); K.check("own", "one that fails does not stop the speech", r.v === true, r); V.hush.pop();
  // ---- clips made already (the scene of the Voice tile)
  a = V.clip("One."); b = V.clip("Two."); p.w.most = 0; h = safe(function () { return V.play([a, b]); }); K.check("own", "V.play(clips) sounds and is known to V.speaking()", !h.threw && V.speaking(), h.threw); c = safe(function () { return V.play([a, b]); }); r = await done(c); await K.wait(20);
  K.check("own", "  played again: the first is stopped, never two at once", r.v === true && p.w.most === 1 && (await done(h)).v === false, [r, p.w.most]);
  // ---- what could not be read goes with what was made
  R.unread = function (t) { return /Q/.test(t) ? { count: 2, first: "Q", say: "THE SENTENCE", all: false } : { count: 0, first: "", say: "", all: false }; };
  a = [V.clip("Q one."), V.captions("1\n00:00:01,000 --> 00:00:03,000\nQ one.\n"), V.script("Q one.", { cast: {} })[0], V.say("Q one.")]; K.check("own", "clip, captions, each line of a script, and say carry .unread", a.every(function (x) { return x && x.unread && x.unread.say === "THE SENTENCE"; }), a.map(function (x) { return x && x.unread; })); V.stop();
  a = V.clip("One."); K.check("own", "  with nothing left out it is there and empty", a.unread && a.unread.count === 0 && a.unread.say === "", a.unread);
  // ---- a language that is not English
  h = V.say("La bomba funciona.", { lang: "es-ES" }); r = await done(h); K.check("own", "marked Spanish, no Spanish voice: not read with English sounds, and said", r.v === false && h.error && /English/.test(h.error.message), [r, h.error && h.error.message]);
  a = open({ device: [["Alice", "en-US"], ["Lucia", "es-ES"]] }); h = a.L.voice.say("La bomba funciona.", { lang: "es-ES" }); r = await done(h); K.check("own", "marked Spanish, with a Spanish voice on the device: that one reads", r.v === true && /Lucia/.test(a.w.deviceLog[0] || ""), a.w.deviceLog);
  // ---- which voice
  K.check("own", "V.picked() is empty until somebody chooses", safe(function () { return V.picked(); }) === "", safe(function () { return V.picked(); }));
  V.choose("Bright"); K.check("own", "V.picked() is the choice", safe(function () { return V.picked(); }) === "Bright", safe(function () { return V.picked(); }));
  V.choose(412); a = safe(function () { return V.chosen(); }); K.check("own", "voice number 412 can be chosen, and speaks", String(a) === "412" && !safe(function () { return V.say("One."); }).threw, a); V.stop(); V.choose("");
  [412, { a: 1 }, ["x"], true].forEach(function (v) { var q = open({ store: { "voice.id": v } }), g = safe(function () { return q.L.voice.chosen(); }); K.check("own", "a damaged store, voice.id is " + JSON.stringify(v) + ": chosen does not throw", !g.threw, g.threw); });
  // ---- corrections
  function ph(w) { return R.pronounce(w).map(function (x) { return x.p; }).join(" "); }
  a = ph("valve"); V.fix("valve", "B AO1 L"); b = ph("valve"); V.fix("valve", ""); K.check("own", "a correction is used at once, and gone at once when it is taken away", b === "B AO L" && ph("valve") === a, [a, b, ph("valve")]);
  V.fix("Don\u2019t", "B AO1 L"); K.check("own", "a curly apostrophe is the straight one", V.fixes()["don't"] === "B AO1 L" && ph("don't") === "B AO L", V.fixes()); V.fix("don't", "");
  V.fix("Caf\u00e9", "K AE0 F EY1"); K.check("own", "caf\u00e9 is kept whole, and is what cafe is said as (the reading takes the accent off)", V.fixes()["caf\u00e9"] === "K AE0 F EY1" && !V.fixes().caf && ph("cafe") === "K AE F EY", V.fixes()); V.fix("caf\u00e9", "");
  V.fix("3M", "TH R IY1 AA1 M"); K.check("own", "3M is kept whole, never as the letter m", V.fixes()["3m"] && !V.fixes().m && ph("m") === "EH M", V.fixes()); K.check("own", "R.ownWords() lists the corrected words", String(safe(function () { return R.ownWords(); })) === "3m", safe(function () { return R.ownWords(); })); V.fix("3M", "");
  k = JSON.stringify(V.fixes()); a = V.fix("New York", "N UW1"); K.check("own", "two words: refused, with a sentence", typeof a === "string" && /one word/i.test(a) && JSON.stringify(V.fixes()) === k, [a, V.fixes()]);
  a = V.fix("\u6c34", "SH W EY1"); b = V.fix("a.*(", "AH0"); c = V.fix("__proto__", "P R OW1"); K.check("own", "no letters it can say, or signs in it: refused, with a sentence", [a, b, c].every(function (x) { return typeof x === "string" && x.length > 10; }) && JSON.stringify(V.fixes()) === k, [a, b, c, V.fixes()]);
  K.check("own", "a word it keeps: fix gives \u201c\u201d", V.fix("gauge", "G EY1 JH") === "" && V.fix("gauge", "") === ""); a = safe(function () { return V.fix("pump", "XX YY"); }); K.check("own", "held: a sound that is none still throws Unknown sound", /Unknown sound/.test(a && a.threw), a);
  // ---- V.sound: letters said to be sounds
  k = R.play; a = []; R.play = function (t, o) { a.push(t); return k(t, o); }; r = safe(function () { return V.sound("K AE1 T"); }); await done(r); c = safe(function () { return V.sound("[QQ]"); }); b = await done(c); R.play = k;
  K.check("own", "V.sound plays sounds, and tells of one that is none", !r.threw && a.length >= 1 && (b.v === false && c.error && /Unknown sound/.test(c.error.message)), [a, b, c && c.threw]);
  // ---- a reply's text
  function plain(name, t, want, part) { var g = V.plain(t).replace(/\s+/g, " ").trim(); K.check(part || "own", "plain: " + name, want instanceof RegExp ? want.test(g) : g === want, g); }
  plain("a line that begins NEED in capitals", "NEED TO KNOW: turn off the power first.", "NEED TO KNOW: turn off the power first.");
  plain("NEED a doctor", "NEED a doctor now", "NEED a doctor now");
  plain("Lantern's own lines go", "NEED: the voltage\nLOOKUP: iron\nSOURCE: 1\nQUOTE [2] \u201cboil it\u201d\nBoil it.", "Boil it.");
  plain("a block of code, and what follows it", "Use this:\n```python\nx = 1\n\nprint(x)\n```\nNever run it on a live pump.", /^Use this: ?\.? ?A block of code, not read\. Never run it on a live pump\.$/);
  plain("a fence that is never closed", "Use this:\n```\nx = 1\n\nprint(x)", /^Use this: ?\.? ?A block of code, not read\.$/);
  plain("a block with no END", "Here.\nMAKE DRAWING:\ncircle 100 100 40 brown\ncircle 100 60 20 brown", "Here.");
  plain("a block with END inside it", "MAKE TURTLE:\nTO SQUARE :S\nREPEAT 4 [FD :S RT 90]\nEND\nSQUARE 50\nEND\nThat draws a square.", "That draws a square.");
  plain("two blocks", "One.\nMAKE DRAWING:\ncircle 1 2 3\nEND\nTwo.\nMAKE SHEET:\na,b\nEND\nThree.", "One. Two. Three.");
  plain("a sum's line goes, an amount after an equals sign stays", "=12/470*1000\n= 5 mg", /^= ?5 mg$/);
  plain("a mark that is a picture is left for the reading to name", "\ud83d\udeab Drink it", "\ud83d\udeab Drink it");
  plain("held: the answer line", "ANSWER: 5 volts", "The answer is 5 volts"); plain("held: a cited fact", "Boil it. [1][2, 3]", "Boil it. [1][2, 3]");
  // ---- the microphone
  function ear(q) { q.L.resonance.wake().helper = function () { return { hear: function () { return Promise.resolve({ text: "stop", words: [{ word: "stop", sure: 0.9, others: [] }], sounds: "", note: "" }); }, close: function () {} }; }; }
  p = open(); V = p.L.voice; ear(p); h = V.listen({}); await K.wait(10); a = p.w.live(); p.leave("home"); await K.wait(10); r = await done(h);
  K.check("own", "leaving a tile turns the microphone off", a === 1 && p.w.live() === 0, [a, p.w.live()]); K.check("own", "  and what was heard is not given: done resolves with cancelled true", r.v && r.v.cancelled === true && r.v.spoke === false && r.v.text === "", r);
  h = V.listen({}); a = V.listen({}); await K.wait(10); K.check("own", "listening twice: one microphone", p.w.live() === 1, p.w.live()); K.check("own", "  the first is told it was cancelled", ((await done(h)).v || {}).cancelled === true); a.cancel(); await K.wait(5); K.check("own", "cancel turns it off", p.w.live() === 0);
  h = V.listen({}); h.cancel(); await K.wait(10); K.check("own", "cancelled before the microphone came: off, and told", p.w.live() === 0 && ((await done(h)).v || {}).cancelled === true, p.w.live());
  h = V.listen({}); await K.wait(10); p.w.hearing(1, false); p.w.hearing(2, true); p.w.hearing(2, false); r = await done(h); K.check("own", "two seconds of speech: heard, not cut", r.v && r.v.text === "stop" && r.v.cut === false && r.v.spoke === true, r);
  h = V.listen({ wait: 60 }); await K.wait(10); p.w.hearing(12, false); p.w.hearing(14, true); p.w.hearing(2, false); r = await done(h); K.check("own", "waiting is not counted in the 20 seconds", r.v && r.v.cut === false && r.v.clip.samples.length / r.v.clip.rate > 13.5, r.v && [r.v.cut, r.v.clip && r.v.clip.samples.length / 16000]);
  h = V.listen({}); await K.wait(10); p.w.hearing(26, true); r = await done(h); K.check("own", "speech longer than 20 seconds: cut is true", r.v && r.v.cut === true && p.w.live() === 0, r.v && r.v.cut);
  p.w.micMode = "NotFoundError"; r = await done(V.listen({})); K.check("own", "no microphone: said in plain words", /no microphone/i.test(r.rejected || ""), r);
  p.w.micMode = "NotAllowedError"; h = V.listen({}); r = await h.done.then(function () { return ""; }, function (e) { return e.name; }); K.check("own", "held: refused keeps its name", r === "NotAllowedError", r);
  a = open({ mute: true }); r = await done(a.L.voice.listen({})); await K.wait(5); K.check("own", "a microphone and no sound engine: told, and the microphone is let go", !!r.rejected && a.w.live() === 0, [r, a.w.live()]);
  // ---- with others' work
  p = open(); h = safe(function () { return p.L.voice.say("Dear [Name], thank you."); }); r = await done(h); K.check("all", "say: a word in brackets is read", r.v === true && !h.error, [r, h.error && h.error.message]);
  var R2 = p.L.resonance.wake(), made = R2.synthesize, given = []; R2.synthesize = function (ph, o) { given.push(ph.map(function (x) { return x.word; }).filter(function (x, i, a) { return x && x !== a[i - 1]; }).join(" ")); return made(ph, o); };
  h = safe(function () { return p.L.voice.say("\u4e0d\u8981\u559d"); }); await done(h); R2.synthesize = made; K.check("all", "say: a script it cannot read is told of", h.unread && h.unread.say === "This text has letters Lantern\u2019s voice cannot say: read it on the screen." && given.length === 1 && K.norm(given[0]) === K.norm(h.unread.say.replace("\u2019", "'")), [h.unread, given]);
  K.rules(["VOICE", "RES_MIC", "RES_SPELL", "RES_REPLY"]);
});
