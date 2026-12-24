// voice_kit_1267.js -- what the eight acceptance tests of the voice mends (1.24.67, agent/orders/2026-12-23-voice) share:
// the engine taken out of the page, what it says as words, a page in jsdom with a stand-in sound card, a stand-in
// microphone and a stand-in device voice. Not a test. Each test: node tests/voice_<area>_1267.js [inner source] [own|all]
// own: the rows one order can pass with only its own modules changed. all (the default): also those that need the others'.
"use strict";
var fs = require("fs"), path = require("path"), J = require("jsdom");
var K = module.exports = {}, FILE = process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html");
var SRC = K.src = fs.readFileSync(FILE, "utf8"), PART = process.argv[3] || "all", pass = 0, fail = 0, later = 0, seen = {};
K.fixture = function (d, n) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1267_voice_" + d, n), "utf8")); };
K.check = function (part, name, ok, info) {
  if (seen[name]) { fail++; console.log("FAIL two checks are named " + name); } seen[name] = 1;
  if (part === "all" && PART !== "all") { later++; return; }
  if (ok) pass++; else { fail++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + (typeof info === "string" ? info : JSON.stringify(info))).slice(0, 330)); }
};
K.end = function (area) {
  console.log(pass + " pass, " + fail + " fail" + (later ? ", " + later + " left for the merged page" : ""));
  if (!fail) console.log("ALL VOICE " + area + " 1267 CHECKS PASS");
  process.exit(fail ? 1 : 0);
};
K.run = function (area, f) { process.on("uncaughtException", function (e) { K.check("own", "an error nobody caught: " + String(e && e.message).slice(0, 90), false); }); process.on("unhandledRejection", function (e) { K.check("own", "a rejection nobody caught: " + String(e && e.message).slice(0, 90), false); }); f().then(function () { K.end(area); }, function (e) { K.check("own", "the test ran to its end", false, String(e && e.stack)); K.end(area); }); };
K.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
K.until = async function (f, ms) { var t = Date.now(); while (!f() && Date.now() - t < (ms || 6000)) await K.wait(5); return !!f(); };
K.mod = function (n) { var a = SRC.indexOf("// MODULE: " + n + " - START\n"), b = SRC.indexOf("// MODULE: " + n + " - END"); return a < 0 || b < 0 ? "" : SRC.slice(a, b); };
K.all = []; SRC.replace(/^\/\/ MODULE: (\w+) - START$/gm, function (m, n) { K.all.push(n); return m; });
K.res = K.all.filter(function (n) { return /^RES_/.test(n); });
// the rules of the classic script, for the modules an order owns
K.rules = function (names) {
  names.forEach(function (n) {
    var t = K.mod(n), code = t.replace(/^\s*\/\/.*$/gm, "");
    K.check("own", n + ": in the file, filled in, under 10,000 characters, ASCII, ES5", t && !/filled in by its owner/.test(t) && t.length < 10000 && !/[^\x00-\x7f]/.test(t) && !/=>|\b(?:let|const)\s+\w+\s*=|\x60/.test(code.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, "0")), t ? t.length + " characters" + (/filled in by its owner/.test(t) ? ", still a stub" : "") : "not in the file");
  });
};
// ---- the engine alone
K.engine = function (change) {
  var win = { Lantern: {}, addEventListener: function () {} };
  new Function("window", K.res.concat(["VOICE"]).map(K.mod).join("\n"))(win);
  return win.Lantern;
};
var NAMES = "EY|B IY|S IY|D IY|IY|EH F|JH IY|EY CH|AY|JH EY|K EY|EH L|EH M|EH N|OW|P IY|K Y UW|AA R|EH S|T IY|Y UW|V IY|D AH B AH L Y UW|EH K S|W AY|Z IY".split("|");
// what is said, as words; letters named one by one come out joined by hyphens
K.said = function (R, t) {
  try {
    var o = [], c = null;
    (R.sentences(t).length ? R.sentences(t) : []).forEach(function (s) { c = null; R.readText(s).forEach(function (x) { if (!x.word) { c = null; return; } if (!c) { c = { w: x.word, p: [] }; o.push(c); } c.p.push(x.p); }); });
    return o.map(function (c) { var w = c.w.toLowerCase().replace(/[^a-z]/g, ""); return w.length > 1 && w.split("").map(function (q) { return NAMES[q.charCodeAt(0) - 97]; }).join(" ") === c.p.join(" ") ? w.split("").join("-") : c.w.toLowerCase(); }).join(" ");
  } catch (e) { return "(stops) " + e.message; }
};
K.norm = function (s) { return String(s).toLowerCase().replace(/[^a-z']+/g, " ").replace(/hundred and /g, "hundred ").replace(/\s+/g, " ").trim(); };
// [x] may be left out, (a|b) is either
K.ways = function ways(p) {
  var h = /^([^()\[\]]*)([(\[])/.exec(p), d = 1, c = "", part = [], out = [], j; if (!h) return [p];
  for (j = h[0].length; j < p.length; j++) { var k = p[j]; if (k === "(" || k === "[") d++; if ((k === ")" || k === "]") && !--d) break; if (k === "|" && d === 1) { part.push(c); c = ""; } else c += k; }
  part.push(c); if (h[2] === "[") part.push("");
  var rest = ways(p.slice(j + 1)); part.forEach(function (q) { ways(q).forEach(function (a) { rest.forEach(function (r) { out.push(h[1] + a + r); }); }); }); return out;
};
K.right = function (pattern, s) { return !/^\(stops\)/.test(s) && K.ways(pattern).some(function (a) { return K.norm(a) === K.norm(s); }); };
// ---- a sound card: each clip lasts ms. w.played: seconds of each clip begun; w.now: how many sound now; w.most: the most at once
K.sound = function (w, ms) {
  w.played = []; w.now = 0; w.most = 0; w.boxes = [];
  w.AudioContext = function () {
    var c = this, held = []; c.state = "running"; c.destination = {}; c.sampleRate = 16000;
    c.resume = function () { c.state = "running"; held.splice(0).forEach(function (f) { f(); }); return Promise.resolve(); };
    c.suspend = function () { c.state = "suspended"; return Promise.resolve(); };
    c.createGain = function () { return { gain: { value: 1 }, connect: function () {} }; };
    c.createMediaStreamSource = function () { return { connect: function () {}, disconnect: function () {} }; };
    c.createScriptProcessor = function () { var b = { connect: function () {}, disconnect: function () {}, onaudioprocess: null }; w.boxes.push(b); return b; };
    c.createBuffer = function (n, l, r) { return { seconds: l / r, getChannelData: function () { return { set: function () {} }; } }; };
    c.createBufferSource = function () {
      var s = { connect: function () {} }, live = false;
      function over() { if (!live) return; live = false; w.now--; if (s.onended) s.onended(); }
      s.start = function () { live = true; w.played.push(+s.buffer.seconds.toFixed(2)); w.now++; w.most = Math.max(w.most, w.now); setTimeout(function () { if (c.state === "suspended") held.push(over); else over(); }, ms || 3); };
      s.stop = function () { if (live) { live = false; w.now--; setTimeout(function () { if (s.onended) s.onended(); }, 0); } };
      return s;
    };
  };
};
// ---- a microphone: w.live() is how many of its tracks are on. w.micMode: "ok", or an error's name
K.mic = function (w) {
  var tracks = []; w.micMode = "ok"; w.micAsked = 0;
  w.live = function () { return tracks.filter(function (t) { return t.on; }).length; };
  Object.defineProperty(w.navigator, "mediaDevices", { configurable: true, value: { getUserMedia: function () { w.micAsked++; if (w.micMode !== "ok") { var e = new Error(w.micMode === "NotFoundError" ? "Requested device not found" : "Permission denied"); e.name = w.micMode; return Promise.reject(e); } var t = { on: true, stop: function () { t.on = false; } }; tracks.push(t); return Promise.resolve({ getTracks: function () { return [t]; } }); } } });
  // one box of 2,048 samples at 16,000 a second (0.128 s), loud or still, into the last microphone opened
  w.hearing = function (seconds, loud) { var b = w.boxes[w.boxes.length - 1], n = Math.round(seconds / 0.128), x = new Float32Array(2048), i; for (i = 0; i < x.length; i++) x[i] = loud ? (i % 40 < 20 ? 0.3 : -0.3) : 0.0001; for (i = 0; i < n && b && b.onaudioprocess; i++) b.onaudioprocess({ inputBuffer: { getChannelData: function () { return x; } } }); };
};
// ---- a browser with voices: voices [[name, lang]]; o.late (they come with w.voicesCome()), o.noListener, o.fails(u), o.ms, o.endOnCancel
K.device = function (w, voices, o) {
  o = o || {};
  var list = [], cur = null, q = [], paused = false, heard = [], log = w.deviceLog = [], own = voices.map(function (v) { return Object.freeze({ name: v[0], lang: v[1], localService: true, voiceURI: v[0] }); });
  function U(t) { this.text = String(t); this.lang = ""; this.voice = null; this.rate = this.pitch = this.volume = 1; this.onstart = this.onend = this.onerror = this.onboundary = null; }
  function fire(u, t, e) { var f = u["on" + t]; if (f) f.call(u, Object.assign({ type: t, utterance: u }, e)); }
  function go() { if (cur || paused || !q.length) return; var u = cur = q.shift(); log.push([u.text, u.voice && u.voice.name, u.lang].join("|")); setTimeout(function () { if (cur === u) fire(u, "start"); }, 1); setTimeout(function () { if (cur !== u) return; cur = null; if (o.fails && o.fails(u)) fire(u, "error", { error: "synthesis-failed" }); else fire(u, "end"); go(); }, o.ms || 12); }
  var S = { speak: function (u) { if (!(u instanceof U)) throw new TypeError("not of type SpeechSynthesisUtterance"); q.push(u); go(); }, cancel: function () { var u = cur; q = []; cur = null; if (u) setTimeout(function () { fire(u, o.endOnCancel ? "end" : "error", { error: "interrupted" }); }, 0); }, pause: function () { paused = true; }, resume: function () { paused = false; go(); }, getVoices: function () { return list.slice(); }, onvoiceschanged: null };
  Object.defineProperty(S, "speaking", { get: function () { return !!cur; } }); Object.defineProperty(S, "pending", { get: function () { return !!q.length; } }); Object.defineProperty(S, "paused", { get: function () { return paused; } });
  if (!o.noListener) { S.addEventListener = function (t, f) { heard.push([t, f]); }; S.removeEventListener = function (t, f) { heard = heard.filter(function (h) { return h[1] !== f; }); }; }
  w.voicesCome = function () { list = own; var e = { type: "voiceschanged" }; if (S.onvoiceschanged) S.onvoiceschanged.call(S, e); heard.slice().forEach(function (h) { if (h[0] === "voiceschanged") h[1].call(S, e); }); };
  if (!o.late) list = own;
  w.speechSynthesis = S; w.SpeechSynthesisUtterance = U;
};
// ---- a page of the modules named, in the file's order. o: before(w), then (text run after CORE and STORAGE), store {}, html
K.page = function (names, o) {
  o = o || {};
  var vc = new J.VirtualConsole(), p = { errs: [], down: [] };
  vc.on("jsdomError", function (e) { var m = String(e.detail && e.detail.message || e.message); if (!/Not implemented/.test(m)) p.errs.push(m.slice(0, 200)); });
  var w = p.w = new J.JSDOM("<!DOCTYPE html><body></body>", { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc }).window;
  w.scrollTo = function () {}; Object.keys(o.store || {}).forEach(function (k) { w.localStorage.setItem("lantern." + k, JSON.stringify(o.store[k])); });
  if (o.before) o.before(w);
  w.eval(["CORE", "STORAGE"].map(K.mod).join("\n") + "\n" + (o.then || "") + "\n" + K.all.filter(function (n) { return names.indexOf(n) >= 0 && n !== "CORE" && n !== "STORAGE"; }).map(K.mod).join("\n"));
  p.L = w.Lantern; p.L.download = function (n, b) { p.down.push([n, b]); };
  p.leave = function (h) { w.location.hash = h || "home"; w.dispatchEvent(new w.Event("hashchange")); };
  return p;
};
