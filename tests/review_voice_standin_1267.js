// review_voice_standin_1267.js -- a review of VOICE and VOICE_STANDIN by a reviewer who did not write them. The page is
// run in jsdom three ways: over a stand-in for a browser WITH voices (it checks its utterances, fires a browser's own
// events, can give its voices late), side by side with the page with the two modules cut out; over a browser with NO
// voice and a stand-in for its sound card; and with modules, sound or storage missing.
// What it gets wrong today is KNOWN by name: see tests/fixtures/review_1267_voice_standin/FINDINGS.md.
// Usage: node tests/review_voice_standin_1267.js [inner source] (default src/lantern.inner.html)
"use strict";
var J = require("jsdom"), fs = require("fs"), path = require("path");
var SRC = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var C = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1267_voice_standin", "cases.json"), "utf8"));
var KNOWN = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1267_voice_standin", "known.json"), "utf8"));
var pass = 0, fail = 0, still = 0, right = 0, seen = {}, uncaught = [], has = Object.prototype.hasOwnProperty;
function ok(name, cond, info) {
  if (seen[name]) { fail++; console.log("FAIL  two rows have one name: " + name); } seen[name] = 1;
  var k = has.call(KNOWN, name), rest = info === undefined ? "" : "  got " + JSON.stringify(info).slice(0, 360);
  if (k && cond) { right++; console.log("KNOWN NOW RIGHT  " + KNOWN[name] + " " + name); }
  else if (k) { still++; console.log("KNOWN " + KNOWN[name] + " " + name + rest); }
  else if (cond) pass++; else { fail++; console.log("FAIL  " + name + rest); }
}
// an error thrown in a timer of the page
process.on("uncaughtException", function (e) { uncaught.push(String(e && e.message || e)); });
function mod(n) { var a = SRC.indexOf("// MODULE: " + n + " - START\n"), b = SRC.indexOf("// MODULE: " + n + " - END\n"); return a < 0 || b < 0 ? "" : SRC.slice(a, b); }
var ALL = []; SRC.replace(/^\/\/ MODULE: (\w+) - START$/gm, function (m, n) { ALL.push(n); return m; });
var RES = ALL.filter(function (n) { return /^RES_/.test(n); }), OURS = ["VOICE", "VOICE_STANDIN"];
var PART = ALL.filter(function (n) { return ["CORE", "STORAGE", "LOCALE", "SHELL", "RESTORE_GROUPS", "LITERACY_DATA", "LITERACY", "WRITER_SPEAK", "TEMPLATES"].concat(OURS, RES).indexOf(n) >= 0 || /^WRITER_TEMPLATES/.test(n); });
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function until(f, ms) { var t = Date.now(); while (!f() && Date.now() - t < (ms || 12000)) await wait(5); return !!f(); }

// ---- a browser with voices. log: what its speech engine was given and what it was told
function device(w, voices, o) {
  o = o || {};
  var log = [], list = [], cur = null, q = [], paused = false, heard = [];
  w.voicesNow = voices.map(function (v) { return Object.freeze({ name: v[0], lang: v[1], localService: true, "default": false, voiceURI: v[0] }); });
  function U(text) { this.text = String(text); this.lang = ""; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; this.onstart = this.onend = this.onerror = this.onboundary = null; }
  function fire(u, t, e) { var f = u["on" + t]; if (f) f.call(u, Object.assign({ type: t, utterance: u, target: u }, e)); }
  function go() {
    if (cur || paused || !q.length) return;
    var u = cur = q.shift();
    log.push("speak " + JSON.stringify([u.text, u.voice && u.voice.name, u.lang, u.rate, u.pitch, u.volume]));
    setTimeout(function () { if (cur !== u) return; fire(u, "start"); if (cur !== u) return; fire(u, "boundary", { charIndex: 0, name: "word" }); }, 1);
    (function turn() { setTimeout(function () {
      if (cur !== u) return; if (paused) return turn();
      cur = null; if (o.fails && o.fails(u)) { log.push("failed"); fire(u, "error", { error: "synthesis-failed" }); } else { log.push("ended"); fire(u, "end"); } go();
    }, o.ms || 12); })();
  }
  var S = {
    speak: function (u) { if (!(u instanceof U)) throw new TypeError("parameter 1 is not of type SpeechSynthesisUtterance"); q.push(u); go(); },
    cancel: function () { var u = cur; q = []; cur = null; if (u) { log.push("cancelled"); setTimeout(function () { fire(u, o.endOnCancel ? "end" : "error", { error: "interrupted" }); }, 0); } },
    pause: function () { paused = true; log.push("pause"); }, resume: function () { if (paused) log.push("resume"); paused = false; go(); },
    getVoices: function () { return list.slice(); }, onvoiceschanged: null
  };
  Object.defineProperty(S, "speaking", { get: function () { return !!cur; } });
  Object.defineProperty(S, "pending", { get: function () { return !!q.length; } });
  Object.defineProperty(S, "paused", { get: function () { return paused; } });
  if (!o.noListener) { S.addEventListener = function (t, f) { heard.push([t, f]); }; S.removeEventListener = function (t, f) { heard = heard.filter(function (h) { return h[1] !== f; }); }; }
  function come() { list = w.voicesNow; var e = { type: "voiceschanged" }; if (S.onvoiceschanged) S.onvoiceschanged.call(S, e); heard.slice().forEach(function (h) { if (h[0] === "voiceschanged") h[1].call(S, e); }); }
  if (o.late) w.voicesCome = come; else list = w.voicesNow;
  w.speechSynthesis = S; w.SpeechSynthesisUtterance = U; w.deviceLog = log;
}
// ---- a sound card: each sentence lasts ms, and stands still while suspended
function sound(w, ms, name) {
  w.played = [];
  w[name || "AudioContext"] = function () {
    var c = this, held = []; c.state = "running"; c.destination = {};
    c.resume = function () { c.state = "running"; held.splice(0).forEach(function (f) { f(); }); return Promise.resolve(); };
    c.suspend = function () { c.state = "suspended"; return Promise.resolve(); };
    c.createGain = function () { var g = { gain: { value: 1 }, connect: function () {} }; c.last = g; return g; };
    c.createBuffer = function (n, l, r) { return { seconds: l / r, getChannelData: function () { return { set: function () {} }; } }; };
    c.createBufferSource = function () {
      var s = { connect: function () {} }, live = false; function end() { if (live) { live = false; if (s.onended) s.onended(); } }
      s.start = function () { live = true; w.played.push(+s.buffer.seconds.toFixed(3)); w.now = (w.now || 0) + 1; w.most = Math.max(w.most || 0, w.now); setTimeout(function () { if (c.state === "suspended") held.push(over); else over(); }, ms || 3); };
      function over() { if (live) w.now--; end(); }
      s.stop = function () { if (live) { w.now--; setTimeout(function () { end(); }, 0); live = true; } };
      return s;
    };
    w.card = c;
  };
}
// o: cut [modules], before(window), lang, store {}
function open(o) {
  o = o || {};
  var vc = new J.VirtualConsole(), p = { errs: [] };
  vc.on("jsdomError", function (e) { var m = String(e.detail && e.detail.message || e.message); if (!/Not implemented/.test(m)) p.errs.push(m.slice(0, 160)); });
  var d = new J.JSDOM("<!DOCTYPE html><body></body>", { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc }), w = p.w = d.window;
  // the short silence the engine leaves after each sentence (140 ms) is not waited for
  if (o.quick) { var timer = w.setTimeout; w.setTimeout = function (f, ms) { return timer.call(w, f, ms === 140 ? 1 : ms); }; }
  w.scrollTo = function () {}; Object.keys(o.store || {}).forEach(function (k) { w.localStorage.setItem("lantern." + k, JSON.stringify(o.store[k])); });
  if (o.before) o.before(w);
  w.eval(PART.filter(function (n) { return (o.cut || []).indexOf(n) < 0; }).map(mod).join("\n"));
  p.L = w.Lantern; if (o.lang) p.L.i18n = { get: function () { return o.lang; } };
  return p;
}
function none(o) { o = o || {}; if (!o.ms) o.quick = true; var b = o.before; o.before = function (w) { sound(w, o.ms); if (b) b(w); }; return open(o); }
// Writer's Read aloud over a page of text
function writer(p, text) {
  var d = p.w.document, pg = d.createElement("div"), host = d.createElement("div"); pg.textContent = text; d.body.appendChild(pg); d.body.appendChild(host);
  p.L.writerTools.filter(function (t) { return t.label === "Read aloud"; })[0].run({ page: pg, panel: function (x) { host.appendChild(x); } });
  var s = host.querySelectorAll("select");
  return { host: host, rate: s[0], voice: s[1], press: function (t) { var b = [].filter.call(host.querySelectorAll("button"), function (x) { return x.textContent.indexOf(t) >= 0; })[0]; if (b) b.click(); return !!b; }, now: function () { var n = host.querySelector(".lc-saynow"); return n ? n.textContent : ""; } };
}
function utter(p, text, set) { var u = new p.w.SpeechSynthesisUtterance(text), k; u.log = []; ["start", "end", "error", "boundary"].forEach(function (t) { u["on" + t] = function (e) { u.log.push(t); if (!e || e.type !== t) u.log.push("bad event"); }; }); for (k in set) u[k] = set[k]; return u; }
function over(u) { return u.log.indexOf("end") >= 0 || u.log.indexOf("error") >= 0; }
async function speak(p, text, set, ms) { var u = utter(p, text, set); p.w.speechSynthesis.speak(u); await until(function () { return over(u); }, ms || 12000); return u; }

(async function () {
  var p, q, u, w, i, k, r, a, b;

  // ==== 1. a device with voices: the same as without the two modules ==============================================
  async function both(name, dev, o, act) {
    var got = [];
    for (var cut of [OURS, []]) {
      var x = open({ cut: cut, lang: o.lang, before: function (w) { sound(w); device(w, dev, o); } }), extra = await act(x);
      await wait(o.settle || 30); got.push(JSON.stringify([x.w.deviceLog, extra, x.w.played.length, x.errs])); x.w.close();
    }
    ok("with voices, " + name, got[0] === got[1], got[0] === got[1] ? undefined : { before: got[0], now: got[1] });
  }
  var EN = C.devices[0][1];
  for (var dv of C.devices) {
    for (var lang of C.languages) await both("Writer reads a page: " + dv[0] + ", Lantern in " + lang, dv[1], { lang: lang }, async function (x) {
      var W = writer(x, C.text), first = W.voice.value, n = x.w.voicesNow.length, names = [].map.call(W.voice.options, function (z) { return z.text; }).slice(0, n);
      W.press("Read"); await until(function () { return W.now() === "Finished."; }, 12000); return [first, names, W.now()];
    });
    await both("Learn to Read's buttons: " + dv[0], dv[1], {}, async function (x) { for (var z of C.literacy) { x.L.literacyData.say(z[0], z[1]); await wait(60); } return x.L.literacyData.canSay; });
  }
  await both("Writer, the third voice and Quick", EN, {}, async function (x) { var W = writer(x, C.text); W.voice.value = "2"; W.rate.value = "1.2"; W.press("Read"); await until(function () { return W.now() === "Finished."; }, 12000); return W.now(); });
  await both("Writer, pause then resume", EN, { ms: 60 }, async function (x) { var W = writer(x, C.text), s = x.w.speechSynthesis, t = []; W.press("Read"); await wait(25); W.press("Pause"); t.push(s.paused, s.speaking, !!W.press("Resume")); await until(function () { return W.now() === "Finished."; }, 12000); return t.concat(W.now()); });
  await both("Writer, stop in the middle", EN, { ms: 60 }, async function (x) { var W = writer(x, C.text); W.press("Read"); await wait(25); W.press("Stop"); await wait(80); return [W.now(), x.w.speechSynthesis.speaking, x.w.speechSynthesis.pending]; });
  await both("a letter after the first is over", EN, {}, async function (x) { x.L.literacyData.say("B. ball."); await wait(50); x.L.literacyData.say("C. cat."); return 0; });
  await both("one sentence fails in the device's voice", EN, { fails: function (z) { return /red valve/.test(z.text); } }, async function (x) { var W = writer(x, C.text); W.press("Read"); await until(function () { return W.now() === "Finished."; }, 12000); return W.now(); });
  await both("voices that come late, Writer opened before them", EN, { late: true }, async function (x) { var W = writer(x, C.text); x.w.voicesCome(); var v = W.voice.options[W.voice.selectedIndex].text; W.press("Read"); await until(function () { return W.now() === "Finished."; }, 12000); return [v, W.now()]; });
  await both("voices that come late, no addEventListener (older Safari), Writer opened before them", EN, { late: true, noListener: true }, async function (x) { var W = writer(x, C.text); x.w.voicesCome(); return W.voice.options[W.voice.selectedIndex].text; });
  await both("voices that come late, the first letter tapped before them", EN, { late: true }, async function (x) { x.L.literacyData.say("A. apple."); setTimeout(x.w.voicesCome, 5); await wait(50); return 0; });
  await both("onvoiceschanged is called when the voices come", EN, { late: true }, async function (x) { var n = 0; x.w.speechSynthesis.onvoiceschanged = function () { n++; }; x.w.voicesCome(); return n; });
  await both("a listener taken away is not called", EN, { late: true }, async function (x) { var n = 0, f = function () { n++; }, s = x.w.speechSynthesis; s.addEventListener("voiceschanged", f); s.removeEventListener("voiceschanged", f); x.w.voicesCome(); return n; });
  await both("an utterance: instanceof, its usual values, its text", EN, {}, async function (x) { var z = new x.w.SpeechSynthesisUtterance("cat"); return [z instanceof x.w.SpeechSynthesisUtterance, z.text, z.lang, z.voice, z.rate, z.pitch, z.volume, z.onend]; });
  await both("lang, rate, pitch and volume with no voice named", EN, {}, async function (x) { var z = await speak(x, "hola", { lang: "es-ES", rate: 0.6, pitch: 1.4, volume: 0.3 }); return z.log; });
  await both("a failure is told as onerror", EN, { fails: function () { return true; } }, async function (x) { return (await speak(x, "cat")).log; });
  await both("cancel tells the one being read (onerror, as Chrome)", EN, { ms: 60 }, async function (x) { var z = utter(x, "cat"); x.w.speechSynthesis.speak(z); await wait(25); x.w.speechSynthesis.cancel(); await wait(20); return z.log; });
  await both("cancel tells the one being read (onend, as Firefox)", EN, { ms: 60, endOnCancel: true }, async function (x) { var z = utter(x, "cat"); x.w.speechSynthesis.speak(z); await wait(25); x.w.speechSynthesis.cancel(); await wait(20); return z.log; });
  await both("a queue of 12 keeps its order and its events", EN, { ms: 4 }, async function (x) { var z = [], j; for (j = 0; j < 12; j++) { z.push(utter(x, "word " + j)); x.w.speechSynthesis.speak(z[j]); } await until(function () { return z.every(over); }, 12000); return z.map(function (y) { return y.log.join(); }); });
  await both("cancel, then another at once", EN, { ms: 40 }, async function (x) { var s = x.w.speechSynthesis, z = utter(x, "one"), y = utter(x, "two"); s.speak(z); await wait(20); s.cancel(); s.speak(y); await until(function () { return over(y); }, 12000); return y.log; });
  await both("nothing is speaking, pending or paused at the start", EN, {}, async function (x) { var s = x.w.speechSynthesis; return [s.speaking, s.pending, s.paused]; });
  p = open({ before: function (w) { sound(w); device(w, EN); } });
  a = p.w.speechSynthesis.getVoices(); ok("with voices, the device's come first and Lantern's after", a.slice(0, 3).map(function (v) { return v.name; }).join() === "Alice,Bruno,Chidi" && a.length === 14 && a[3].name === "Lantern Warden", a.map(function (v) { return v.name; }));
  u = await speak(p, "The pump is on.", { voice: a[4] }); ok("with voices, one of Lantern's picked by name speaks through Lantern", p.w.played.length === 1 && !p.w.deviceLog.length && u.log.join() === "start,end", [p.w.played, p.w.deviceLog, u.log]);
  a = utter(p, "one", { voice: a[4] }); b = utter(p, "two"); p.w.speechSynthesis.speak(a); p.w.speechSynthesis.speak(b); await until(function () { return over(b); }); ok("with voices, Lantern's then the device's in one queue", p.w.played.length === 2 && p.w.deviceLog.length === 2 && a.log.join() === "start,end", [p.w.played, p.w.deviceLog]);
  ok("with voices, the engine stays asleep for a page read by the device's own voice", (function () { var x = open({ before: function (w) { sound(w); device(w, EN); } }); x.L.literacyData.say("cat"); return !x.L.resonance.speak; })());
  p = open({ before: function (w) { sound(w); device(w, EN); }, store: { "voice.id": "Bright" } }); p.L.literacyData.say("cat"); await wait(60);
  ok("the voice chosen under Read to me with (Lantern Bright) is the one Learn to Read uses, on a device with voices", p.w.played.length === 1 && !p.w.deviceLog.length, [p.w.played.length, p.w.deviceLog]);

  // ==== 2. a device with none =====================================================================================
  p = null; for (var c of C.spoken) {
    p = p || none(); p.w.played = []; u = utter(p, c[1]); p.w.speechSynthesis.speak(u); await until(function () { return over(u) || p.errs.length; }); if (p.errs.length) await wait(60); ok("no voice, is read and ends: " + c[0], u.log.join() === "start,end" && p.w.played.length > 0 && !p.errs.length, [u.log, p.w.played.length, p.errs]);
    if (p.errs.length || !over(u)) { p.w.close(); p = null; }
  }
  p = none(); for (c of C.silent) { p.w.played = []; u = await speak(p, c[1], {}, 12000); ok("no voice, nothing to say, and it ends: " + c[0], over(u) && !p.w.played.length, u.log); }
  u = await speak(p, 42); ok("no voice, a number for the text", p.w.played.length === 1 && over(u) && u.text === "42", u.log);
  a = []; for (i = 0; i < 40; i++) { a.push(utter(p, "Word " + i + ".")); (function (z, n) { z.onend = function () { z.log.push("end"); a.order = (a.order || []).concat(n); }; })(a[i], i); p.w.speechSynthesis.speak(a[i]); }
  ok("no voice, a queue waiting is pending", p.w.speechSynthesis.pending === true);
  await until(function () { return a.every(over); }, 20000); ok("no voice, a queue of 40 ends in order, each once", a.order && a.order.join() === a.map(function (z, n) { return n; }).join() && a.every(function (z) { return z.log.join() === "start,end"; }), a.order);
  ok("no voice, and then nothing is speaking or pending", !p.w.speechSynthesis.speaking && !p.w.speechSynthesis.pending); p.w.close();
  p = none({ ms: 80 }); a = [0, 1, 2].map(function (n) { return utter(p, "Word " + n); }); a.forEach(function (z) { p.w.speechSynthesis.speak(z); }); await until(function () { return a[0].log.length; });
  ok("no voice, speaking is true while it reads", p.w.speechSynthesis.speaking); p.w.speechSynthesis.cancel(); ok("no voice, cancel leaves nothing speaking or pending", !p.w.speechSynthesis.speaking && !p.w.speechSynthesis.pending); await wait(120);
  ok("no voice, after cancel the waiting ones are not read", p.w.played.length === 1 && a[1].log.length + a[2].log.length === 0, [p.w.played, a[1].log]);
  ok("no voice, cancel tells the one being read (onend or onerror)", over(a[0]), a[0].log);
  u = await speak(p, "again"); ok("no voice, speaking after a cancel works", u.log.join() === "start,end"); 
  u = utter(p, "The pump is on. The tap is shut."); p.w.speechSynthesis.speak(u); await until(function () { return u.log.length; }); p.w.speechSynthesis.pause(); a = p.w.played.length; await wait(200); ok("no voice, pause holds it", p.w.speechSynthesis.paused && p.w.speechSynthesis.speaking && !over(u) && p.w.played.length === a, u.log);
  p.w.speechSynthesis.resume(); await until(function () { return over(u); }, 12000); ok("no voice, resume goes on to the end", u.log.join() === "start,end" && !p.w.speechSynthesis.paused, u.log);
  u = utter(p, "The pump is on."); p.w.speechSynthesis.speak(u); await until(function () { return u.log.length; }); p.w.speechSynthesis.pause(); p.w.speechSynthesis.cancel(); u = await speak(p, "again"); ok("no voice, paused, cancelled, then another is read", u.log.join() === "start,end" && !p.w.speechSynthesis.paused, u.log);
  a = p.w.played.length; for (i = 0; i < 26; i++) p.L.literacyData.say(String.fromCharCode(65 + i) + ". test."); await wait(400); ok("no voice, 26 letters tapped in one breath: only the last is read", p.w.played.length === a + 2 || p.w.played.length === a + 1, p.w.played.length - a); p.w.close();
  p = none({ ms: 30 }); k = p.L.resonance.wake().play; r = []; p.L.resonance.play = function (t, o) { r.push([t, o]); return k(t, o); }; p.L.literacyData.say("cat", 0.45); await until(function () { return r.length; });
  ok("no voice, rate, pitch and volume are passed on", r[0][1].speed === 0.45 && r[0][1].pitch === 1 && r[0][1].volume === 1, r[0]);
  a = p.L.resonance.speak("cat", { voice: "Warden", speed: 0.45 }).seconds; b = p.L.resonance.speak("cat", { voice: "Warden", speed: 0.55 }).seconds; ok("Say it slowly (0.45) is as slow as asked: slower than 0.55", a > b * 1.05, [a, b]);
  p.w.close();
  p = none({ store: { "voice.id": "Bright" } }); r = []; k = p.L.resonance.wake().play; p.L.resonance.play = function (t, o) { r.push(o.voice); return k(t, o); }; p.L.literacyData.say("cat"); await until(function () { return r.length; });
  ok("the voice chosen under Read to me with (Lantern Bright) is the one Learn to Read uses, on a device with none", r[0] === "Bright", r); 
  a = writer(p, C.text); ok("the voice chosen under Read to me with is the one Writer opens with", /Bright/.test(a.voice.options[a.voice.selectedIndex].text), a.voice.options[a.voice.selectedIndex].text); p.w.close();
  // the sounds of every button of Learn to Read
  p = none(); r = p.L.resonance.wake(); var D = p.L.literacyData, F = C.phones;
  function said(t) { return r.readText(t).filter(function (x) { return x.p !== "SIL"; }).map(function (x) { return x.p; }).join(" ").replace(/ ?END$/, ""); }
  function same(got, want) { return want.split("|").indexOf(got) >= 0; }
  D.LETTERS.forEach(function (x) { var g = said(x[0] + "."); ok("Learn to Read, the letter " + x[0], same(g, F.letters[x[0]]), g); g = said(x[1] + "."); ok("Learn to Read, its word: " + x[1], same(g, F.keys[x[1]] || "?"), g); });
  D.FAMILIES.forEach(function (f) { f[1].forEach(function (x) { var g = said(x), n = F.onsets[x.charAt(0)] + " " + F.rimes[f[0]]; ok("Learn to Read, " + f[0] + ": " + x, g === n, [g, n]); }); });
  D.SIGHT.forEach(function (x) { var g = said(x); ok("Learn to Read, sight word: " + x, same(g, F.sight[x] || "?"), g); });
  for (c of D.SENTENCES) { p.w.played = []; u = await speak(p, c); ok("Learn to Read, sentence: " + c, u.log.join() === "start,end" && p.w.played.length === 1, u.log); }
  p.w.close();
  // Writer
  p = none(); a = writer(p, C.text); a.press("Read"); await until(function () { return a.now() === "Finished."; }); ok("no voice, Writer reads four sentences and says Finished", a.now() === "Finished." && p.w.played.length === 4, [a.now(), p.w.played.length]); p.w.close();
  p = none(); r = p.L.writerTemplates || []; p.w.close(); ok("Writer's letter templates were found", r.length > 10, r.length);
  // since the floor (agent/orders/2026-12-24-voice-floor/RULING.md) a template that holds a figure is refused whole, and the panel says so
  var hung = [], fine = 0, refused = 0, FIGURES = "Finished. This text has figures: read it on the screen.", fig, want;
  for (c of r) { p = none(); b = p.w.document.createElement("div"); b.innerHTML = c.html || (typeof c.body === "string" ? c.body : ""); [].forEach.call(b.querySelectorAll("p,h1,h2,h3,li,td,th,div"), function (x) { x.appendChild(p.w.document.createTextNode(". ")); });
    fig = /[\p{Nd}\p{Nl}\p{No}]/u.test(b.textContent); want = fig ? FIGURES : "Finished."; p.w.played = [];
    a = writer(p, b.textContent); a.press("Read"); await until(function () { return /^Finished/.test(a.now()) || p.errs.length; }, 30000); if (a.now() === want && (fig ? p.w.played.length === 1 : p.w.played.length > 1)) { if (fig) refused++; else fine++; } else hung.push(c.name + ": " + a.now() + " " + p.errs[0]); p.w.close(); }
  ok("no voice, Writer reads each of Lantern's own letter templates to the end; 8 of the 30 hold a figure and are refused whole, in the fixed sentence", !hung.length && fine === 22 && refused === 8, { wrong: hung.length, read: fine, refused: refused, first: hung.slice(0, 3) });
  p = none({ lang: "es" }); a = writer(p, C.foreign[0][2]); a.press("Read"); await until(function () { return a.now() === "Finished."; }); ok("no voice, Lantern in Spanish, a Spanish page in Writer: it is said that Lantern's voice reads English only", /English/.test(a.host.textContent), { panel: a.now(), heard: p.w.played.length }); p.w.close();
  for (c of C.foreign.slice(1)) { p = none(); u = await speak(p, c[2]); ok("no voice, " + c[0] + ", which it cannot read at all: told as onerror, not as read", u.log.indexOf("error") >= 0 && u.log.indexOf("end") < 0, [u.log, p.w.played.length]); p.w.close(); }
  u = null; p = none(); u = await speak(p, C.foreign[0][2], { lang: "es-ES" }); ok("no voice, an utterance marked es-ES is refused (onerror) or read in Spanish, not in English sounds", u.log.indexOf("error") >= 0, u.log); p.w.close();
  // two voices at once
  p = none({ ms: 80 }); u = utter(p, "The pump is on. The tap is shut."); p.w.speechSynthesis.speak(u); await until(function () { return u.log.length; }); p.L.voice.say("This is a reply."); await wait(30); ok("no voice, a reply read by Lantern.voice.say while a page is read: one voice at a time", p.w.most === 1, p.w.most); p.w.close();
  p = none({ ms: 80 }); p.L.voice.say("This is a reply. It is long."); await until(function () { return p.w.now; }); p.L.literacyData.say("cat"); await wait(60); ok("no voice, a letter tapped while Lantern.voice.say reads: one voice at a time", p.w.most === 1, p.w.most); p.w.close();
  p = none({ ms: 80, before: function (w) { w.navigator.mediaDevices = { getUserMedia: function () { return new Promise(function () {}); } }; } }); u = utter(p, "The pump is on. The tap is shut."); p.w.speechSynthesis.speak(u); await until(function () { return u.log.length; });
  p.L.voice.listen({}); await wait(5); ok("no voice, Lantern.voice.listen quiets a page that is being read (or it hears itself)", !p.w.speechSynthesis.speaking, p.w.speechSynthesis.speaking); p.w.close();

  // ==== 3. modules, sound or voices missing ========================================================================
  for (c of [["VOICE", ["VOICE"]], ["VOICE_STANDIN", ["VOICE_STANDIN"]], ["both", OURS], ["every RES_", RES], ["VOICE and every RES_", RES.concat(["VOICE"])]]) {
    p = full(c[1]); await wait(400); w = p.w; ok("cut " + c[0] + ": the whole page opens with no error", !p.errs.length && w.document.querySelectorAll(".tile").length > 20, p.errs);
    ok("cut " + c[0] + ": Learn to Read says what it said before", w.Lantern.literacyData.canSay === false && w.speechSynthesis === undefined, w.Lantern.literacyData.canSay);
    w.location.hash = "literacy"; await wait(120); ok("cut " + c[0] + ": the tile opens, to be read aloud together", /aloud together/.test(w.document.body.textContent) && !p.errs.length, p.errs); w.close();
  }
  p = full([]); await wait(400); ok("the whole page opens with no error, no voice and no sound card", !p.errs.length, p.errs); ok("the engine is asleep after the page has opened", !p.w.Lantern.resonance.speak); p.w.close();
  p = full([], function (w) { sound(w); device(w, EN); }); await wait(400); ok("the whole page opens with no error over a device with voices, which are not asked to speak", !p.errs.length && !p.w.deviceLog.length, p.errs); p.w.close();
  p = open({ before: function (w) { sound(w, 3, "webkitAudioContext"); } }); u = await speak(p, "cat"); ok("webkitAudioContext only (older Safari): it speaks", u.log.join() === "start,end" && p.w.played.length === 1, u.log); p.w.close();
  p = open({ before: function (w) { sound(w); device(w, []); } }); u = await speak(p, "cat"); ok("speechSynthesis there and no voice in it (Linux): it speaks", u.log.join() === "start,end" && p.w.played.length === 1, u.log); p.w.close();
  p = open({ before: function (w) { sound(w); device(w, EN); w.speechSynthesis.getVoices = function () { throw new Error("no"); }; } }); u = await speak(p, "cat"); ok("getVoices that throws: Lantern speaks", u.log.join() === "start,end", u.log); p.w.close();
  p = open(); ok("no voice and no sound at all: Learn to Read does not promise to speak", p.L.literacyData.canSay === false, p.L.literacyData.canSay);
  a = writer(p, C.text); a.press("Read"); await wait(80); ok("no voice and no sound at all: Writer says it cannot, not Finished", a.now() !== "Finished.", a.now());
  k = ""; try { p.L.voice.say("one"); p.L.voice.say("two"); } catch (e) { k = e.message; } ok("no sound at all: Lantern.voice.say twice does not throw", !k, k); p.w.close();
  uncaught = []; k = []; for (c of RES) { p = none({ cut: [c] }); u = p.w.SpeechSynthesisUtterance ? utter(p, "The pump is on.") : null; if (u) { p.w.speechSynthesis.speak(u); await until(function () { return over(u) || p.errs.length || uncaught.length; }, 12000); } if (p.errs.length || uncaught.length) k.push(c); uncaught = []; p.w.close(); }
  ok("each RES_ module cut alone: a tap is read or ends in onerror, with no uncaught error", !k.length, k);

  // ==== 4. VOICE itself ============================================================================================
  p = none(); r = p.L.voice;
  ok("names, with no voice: Lantern's 11", r.names().length === 11 && r.names()[0].id === "Warden"); ok("chosen, with nothing chosen", r.chosen() === "Warden");
  r.choose("Deep"); ok("a choice is kept", r.chosen() === "Deep" && p.w.localStorage.getItem("lantern.voice.id") === "\"Deep\""); r.choose("device:Gone"); ok("a device voice that is gone gives way", r.chosen() === "Warden", r.chosen());
  k = ""; try { r.choose(412); k = r.chosen(); } catch (e) { k = e.message; } ok("voice number 412 can be chosen", k === 412 || k === "412", k); r.choose("");
  a = r.clip("The pump is on."); ok("clip gives sound, words and their times", a.samples.length > 10000 && a.words.map(function (x) { return x.word; }).join(" ") === "The pump is on" && a.words[3].end <= a.seconds, a.words);
  a = r.captions("1\n00:00:01,000 --> 00:00:03,000\nThe river is rising.\n\n2\n00:00:06,000 --> 00:00:08,000\nMove up.\n"); ok("captions at their times", Math.abs(a.words[0].start - 1) < 0.2 && Math.abs(a.words[4].start - 6) < 0.2, a.words);
  a = r.captions("1\n00:00:01,000 --> 00:00:03,000\nNothing.\n\n", { voice: "device:Alice" }); ok("captions asked in a device voice use Lantern's", a.samples.length > 1000);
  k = ""; try { r.captions("1\n00:00:01,000 --> 00:00:03,000\n[door opens] Hello.\n"); } catch (e) { k = e.message; } ok("captions with a sound in brackets: [door opens]", !k, k);
  k = ""; try { r.clip("Dear [Name], thank you."); } catch (e) { k = e.message; } ok("clip of a text with a gap in brackets", !k, k);
  k = ""; try { a = r.say("Set [x] to 5."); await until(function () { return !r.speaking(); }, 12000); } catch (e) { k = e.message; } ok("say of a reply with a word in brackets", !k, k); r.stop();
  function ph(t) { return p.L.resonance.wake().pronounce(t).map(function (x) { return x.p; }).join(" "); }
  a = ph("valve"); r.fix("Valve", "B AO1 L"); ok("a correction is used and kept", ph("valve") === "B AO L" && JSON.parse(p.w.localStorage.getItem("lantern.voice.words")).valve === "B AO1 L", ph("valve"));
  r.fix("valve", ""); ok("a correction taken away is taken away at once", ph("valve") === a, ph("valve")); ok("a correction taken away is gone from the store", !("valve" in r.fixes()));
  r.fix("Don\u2019t", "B AO1 L"); ok("a correction typed with a curly apostrophe is used", ph("don't") === "B AO L", ph("don't"));
  k = ""; try { r.fix("pump", "XX YY"); } catch (e) { k = e.message; } ok("a sound that is none is refused and not kept", /Unknown sound/.test(k) && !("pump" in r.fixes()), k);
  [["a sum's answer", "ANSWER: 5 volts", "The answer is 5 volts"], ["a cited fact", "Boil it. [1][2, 3]", "Boil it. [1][2, 3]"], ["a source line", "Boil it.\nSOURCE: WHO", "Boil it.\n "], ["a drawing", "Here:\nMAKE CIRCUIT:\nR1 a b\nEND\nDone.", "Here:\n \nDone."], ["plain words", "Need help? Look up the valve.", "Need help? Look up the valve."], ["a warning in capitals", "NEED TO KNOW: turn off the power first.", "NEED TO KNOW: turn off the power first."]].forEach(function (x) { var g = r.plain(x[1]); ok("plain: " + x[0], g === x[2], g); });
  p.w.close();
  p = none({ store: { "voice.words": { valve: "ZZ", pump: "B AO1 L" } } }); p.L.voice.names(); ok("a kept correction from another version is passed over, the others stay", ph("pump") === "B AO L"); p.w.close();
  for (c of [["a list", [1, 2]], ["a text", "x"], ["a number", 7], ["null", null]]) { p = none({ store: { "voice.words": c[1], "voice.id": "", "voice.ear": "junk" } }); u = await speak(p, "cat", {}, 12000); ok("damaged store, voice.words is " + c[0] + ": it still speaks", u.log.join() === "start,end", u.log); p.w.close(); }
  p = none({ store: { "voice.id": 412 } }); k = ""; try { p.L.voice.chosen(); } catch (e) { k = e.message; } ok("damaged store, voice.id is a number: chosen does not throw", !k, k); p.w.close();

  // ==== 5. storage ================================================================================================
  p = none(); ["voice.id", "voice.words", "voice.ear"].forEach(function (x) { var g = p.L.backupGroups.label(x); ok("Backup has a name for " + x, g !== x, g); }); p.w.close();
  k = {}; mod("VOICE").replace(/\b[gs]et\(\x22([\w.]+)\x22/g, function (m, n) { k[n] = 1; return m; }); ok("VOICE writes three keys, no more", Object.keys(k).sort().join() === "voice.ear,voice.id,voice.words", Object.keys(k)); ok("VOICE_STANDIN keeps nothing", !/store|localStorage/.test(mod("VOICE_STANDIN")));
  p = none({ before: function (w) { w.Storage.prototype.setItem = function () { throw new Error("QuotaExceededError"); }; } }); k = ""; try { p.L.voice.choose("Deep"); p.L.voice.fix("valve", "B AO1 L"); k = p.L.voice.chosen() + ph("valve"); } catch (e) { k = e.message; } ok("storage refused: the choice and the correction last until the page is closed", k === "DeepB AO L", k); p.w.close();
  p = none({ cut: ["STORAGE"] }); u = await speak(p, "cat"); ok("no store at all: it speaks", u.log.join() === "start,end"); p.w.close();

  // ==== 6. the code rules =========================================================================================
  OURS.forEach(function (n) {
    var t = mod(n), code = t.replace(/^\s*\/\/.*$/gm, "");
    ok(n + ": ASCII only", !/[^\x00-\x7f]/.test(t)); ok(n + ": no arrow function, let, const, class, template or spread", !/=>|\b(?:let|const|class|async|await)\s|\x60|\.\.\./.test(code.replace(/"(?:[^"\\]|\\.)*"/g, "\"\"").replace(/\/\*.*?\*\//g, "")));
    ok(n + ": no quote inside a regex", !(code.match(/(?:replace|split|test|match)?\(?\/(?:[^\/\\\n]|\\.)+\/[gim]*/g) || []).some(function (x) { return /^(?:\w*\(?)\/[^*\/ ].*["'].*\/[gim]*$/.test(x) && !/"\s*[,)]/.test(x); }));
    ok(n + ": says what it depends on and exports", /^\/\/ Depends: /m.test(t) && /^\/\/ Exports: /m.test(t));
  });
  ok("VOICE_STANDIN's Depends names what it uses (Lantern.resonance)", !/L\.resonance/.test(mod("VOICE_STANDIN")) || /Depends:.*(RES_|resonance)/.test(mod("VOICE_STANDIN")));
  Object.keys(KNOWN).forEach(function (n) { if (!seen[n]) { fail++; console.log("FAIL  a KNOWN row that is not a row: " + n); } });
  console.log(pass + " right, " + still + " wrong and known, " + right + " known and now right, " + fail + " failed, of " + (pass + still + right + fail));
  if (!fail) console.log("ALL REVIEW VOICE STANDIN 1267 CHECKS PASS");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL  the review itself: " + e.stack); process.exit(1); });

// the whole page, with modules cut out
function full(cut, before) {
  var t = SRC, p = { errs: [] }, vc = new J.VirtualConsole(); cut.forEach(function (n) { var m = mod(n); t = t.replace(m, function () { return ""; }); });
  vc.on("jsdomError", function (e) { var m = String(e.detail && e.detail.message || e.message); if (!/Not implemented/.test(m)) p.errs.push(m.slice(0, 200)); });
  p.w = new J.JSDOM(t, { url: "https://example.org/", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc, beforeParse: function (w) { w.scrollTo = function () {}; if (before) before(w); } }).window; return p;
}
