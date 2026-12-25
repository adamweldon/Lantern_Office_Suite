// review_voice_engine_1267.js -- a reviewer's inputs to the speech engine (RES_ modules, VOICE), replayed.
// The rows are in tests/fixtures/review_1267_voice_engine: say.json (what is written, what a careful person would
// read out, what the engine read on the day), words.json (how a word sounds in its sentence), more.json (captions,
// replies, the ear). FINDINGS.md there says what each finding is. A row wrong on the day is named in known.json:
// it is counted, not failed, and is said when it starts to pass. A row that was right and is wrong now fails.
// Plain node, no page, no network, nothing random.
// Usage: node tests/review_voice_engine_1267.js [inner.html]
// Since the second ruling of 2026-12-25 (agent/orders/2026-12-24-voice-floor/RULING.md, F2) the rules that read figures are
// in the page and not reached by the voice: a whole text with a figure, or a letter it cannot say, is one fixed sentence.
// The two caption rows with figures in more.json now want that sentence.
"use strict";
var fs = require("fs"), path = require("path"), DIR = path.join(__dirname, "fixtures", "review_1267_voice_engine");
var src = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
function data(n) { return JSON.parse(fs.readFileSync(path.join(DIR, n), "utf8")); }
var known = Object.create(null), used = 0, passed = 0, still = 0, now = [], fails = [], changed = [];
data("known.json").forEach(function (n) { known[n] = 1; });

// ---- the engine, taken out of the page
var code = "", re = /\/\/ MODULE: (RES_\w+|VOICE) - START\n([\s\S]*?)\/\/ MODULE: \1 - END/g, m;
while ((m = re.exec(src))) code += m[2] + "\n";
if (!code) { console.log("FAIL the speech engine is not in this file"); process.exit(1); }
var win = { Lantern: {}, addEventListener: function () {} };
new Function("window", code)(win);
var R = win.Lantern.resonance.wake(), V = win.Lantern.voice;

function row(name, ok, info) {
  if (ok && known[name]) { used++; now.push(name); }
  else if (ok) passed++;
  else if (known[name]) { used++; still++; }
  else fails.push(name + "   " + info);
}
// ---- what is said, as words; letters named one by one come out as "P-M"
var NAMES = "EY|B IY|S IY|D IY|IY|EH F|JH IY|EY CH|AY|JH EY|K EY|EH L|EH M|EH N|OW|P IY|K Y UW|AA R|EH S|T IY|Y UW|V IY|D AH B AH L Y UW|EH K S|W AY|Z IY".split("|");
function words(t) {
  var o = [], c = null;
  R.readText(t).forEach(function (x) { if (!x.word) { c = null; if (x.p === "PAUSE") o.push({ mark: "," }); if (x.p === "END") o.push({ mark: x.mark }); return; } if (!c) { c = { w: x.word, p: [] }; o.push(c); } c.p.push(x.p); });
  return o;
}
function said(t) {
  try {
    return words(t).map(function (c) {
      if (c.mark) return c.mark;
      var w = c.w.toLowerCase().replace(/[^a-z]/g, "");
      if (w.length > 1 && w.split("").map(function (q) { return NAMES[q.charCodeAt(0) - 97]; }).join(" ") === c.p.join(" ")) return w.toUpperCase().split("").join("-");
      return w.length === 1 && w !== "a" && w !== "i" ? w.toUpperCase() : c.w.toLowerCase();
    }).join(" ").replace(/ ([,.;:!?])/g, "$1");
  } catch (e) { return "(stops with an error) " + e.message; }
}
function norm(s) { return String(s).toLowerCase().replace(/[^a-z']+/g, " ").replace(/hundred and /g, "hundred ").replace(/\s+/g, " ").trim(); }
// the right readings: [x] may be left out, (a|b) is either
function all(p) {
  var h = /^([^()\[\]]*)([(\[])/.exec(p), d = 1, c = "", part = [], out = [], j; if (!h) return [p];
  for (j = h[0].length; j < p.length; j++) { var k = p[j]; if (k === "(" || k === "[") d++; if ((k === ")" || k === "]") && !--d) break; if (k === "|" && d === 1) { part.push(c); c = ""; } else c += k; }
  part.push(c); if (h[2] === "[") part.push("");
  var rest = all(p.slice(j + 1)); part.forEach(function (q) { all(q).forEach(function (a) { rest.forEach(function (r) { out.push(h[1] + a + r); }); }); }); return out;
}
function right(p, s) { var n = norm(s); return !/^\(stops with an error\)/.test(s) && all(p).some(function (a) { return norm(a) === n; }); }

// A1. every row by hand
var say = data("say.json");
say.forEach(function (r) { var s = said(r.text), n = "say " + JSON.stringify(r.text); row(n, right(r.right, s), "said: " + s + "   right: " + r.right); if (s !== r.today) changed.push(n + "   was: " + r.today + "   now: " + s); });
// A2. numbers made here, read by this file's own rule and by the engine's
var ONE = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), TEN = "x x twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
function spell(n) { if (n < 20) return ONE[n]; if (n < 100) return TEN[Math.floor(n / 10)] + (n % 10 ? " " + ONE[n % 10] : ""); if (n < 1000) return ONE[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + spell(n % 100) : ""); var u = n < 1e6 ? [1e3, " thousand"] : [1e6, " million"]; return spell(Math.floor(n / u[0])) + u[1] + (n % u[0] ? " " + spell(n % u[0]) : ""); }
var UNIT = [["mg", "milligrams"], ["g", "grams"], ["kg", "kilograms"], ["ml", "milliliters"], ["mL", "milliliters"], ["L", "liters"], ["\u00b0C", "degrees celsius"], ["V", "volts"], ["A", "amps"], ["min", "minutes"], ["hours", "hours"], ["%", "percent"], ["km/h", "kilometers per hour"], ["mg/kg", "milligrams per kilogram"]], made = 0, seed = 7;
function next(k) { seed = (seed * 48271) % 2147483647; return seed % k; }
for (var i = 0; i < 700; i++) {
  var u = UNIT[i % UNIT.length], big = [10, 100, 1000, 10000, 10000000][i % 5], n = 2 + next(big), dec = i % 3 === 0 ? String(1 + next(99)) : "", neg = i % 7 === 0;
  if (dec.length === 1 && i % 2) dec = "0" + dec;
  var num = String(n); if (i % 4 === 1) num = num.replace(/\B(?=(\d{3})+$)/g, ",");
  var t = "Take " + (neg ? "\u2212" : "") + num + (dec ? "." + dec : "") + (u[0] === "%" || i % 2 && /[a-z]/i.test(u[0]) && u[0] !== "hours" ? "" : " ").replace(/^ $/, " ") + u[0] + " now.";
  var want = "take " + (neg ? "minus " : "") + spell(n) + (dec ? " point " + dec.split("").map(function (d) { return ONE[+d]; }).join(" ") : "") + " " + u[1] + " now", g = said(t);
  made++; row("made " + JSON.stringify(t), norm(g) === norm(want), "said: " + g + "   right: " + want);
}
// A3. how a word sounds in its sentence (sounds joined, no stress)
data("words.json").forEach(function (r) { var w = words(r.text).filter(function (x) { return !x.mark; })[r.at], s = w ? w.p.join("") : ""; row("word " + JSON.stringify(r.text), r.right.indexOf(s) >= 0, "sounds: " + s + "   right: " + r.right.join(" or ")); });
// A4. captions, and a chat reply before it is read
var more = data("more.json");
more.captions.forEach(function (r) { var s; try { s = R.captions("1\n00:00:00,000 --> 00:00:09,000\n" + r.text + "\n").words.map(function (w) { return w.word; }).join(" "); } catch (e) { s = "(stops with an error) " + e.message; } row("caption " + JSON.stringify(r.text), right(r.right, s), "said: " + s); });
more.replies.forEach(function (r) { var s = V ? said(V.plain(r.text)) : "(no VOICE)"; row("reply " + JSON.stringify(r.text), right(r.right, s), "said: " + s); });
// A5. the engine as a machine
var a = R.speak("Boil the water for one minute."), b = R.speak("Boil the water for one minute.");
row("same text, same samples", a.samples.length > 20000 && a.samples.length === b.samples.length && a.samples.every(function (x, i) { return x === b.samples[i]; }), "");
["", "   ", "\n\n", null, undefined].forEach(function (x) { row("nothing to say: " + JSON.stringify(x), R.speak(x).samples.length === 0, ""); });
var quiet = R.play("one"); row("no sound output: play gives something that can be stopped", typeof quiet.stop === "function", "no stop()");
// ---- B. the ear, on sounds made here
function wave(f) { var x = new Float32Array(48000); for (var i = 0; i < x.length; i++) x[i] = f(i / 16000); return x; }
var SOUND = { silence: function () { return 0; }, hiss: function () { return (next(2000) - 1000) / 4000; }, hum: function (t) { return 0.3 * Math.sin(314.16 * t) + 0.1 * Math.sin(942.5 * t); }, siren: function (t) { return 0.3 * Math.sin(2 * Math.PI * (600 * t + 60 * Math.sin(3 * t))); }, motor: function (t) { var p = (t * (80 + 6 * Math.sin(2 * t))) % 1; return 0.4 * (p - 0.5) + (next(2000) - 1000) / 20000; }, dog: function (t) { var q = t % 0.8, p = (t * (350 - 300 * q)) % 1; return q < 0.18 ? 0.6 * (p - 0.5) * Math.sin(Math.PI * q / 0.18) : 0; } };
more.ear.forEach(function (r) {
  var x, h, o = r.words ? { words: r.words, only: true, single: true } : {};
  if (r.sound) { seed = 11; x = { samples: wave(SOUND[r.sound]), rate: 16000 }; } else x = R.speak(r.text, { voice: r.voice, speed: r.speed || 1 });
  h = R.hear(x.samples, x.rate, o);
  // a word that is not on the list, or no speech at all: nothing heard, or heard with less than .5
  var good = r.right !== undefined ? h.text === r.right : !h.words.some(function (w) { return w.sure >= 0.5; }) && (!r.sound || !h.text);
  row("ear " + (r.sound ? "sound " + r.sound : JSON.stringify(r.text) + " " + r.voice + (r.speed ? " speed " + r.speed : "")) + (r.words ? " of " + r.words : ""), good, "heard: " + h.text + " " + h.words.map(function (w) { return w.sure; }).join(" "));
});

if (process.env.KNOWN_OUT) fs.writeFileSync(process.env.KNOWN_OUT, JSON.stringify(fails.map(function (f) { return f.split("   ")[0]; }), null, 1) + "\n");
fails.forEach(function (f) { console.log("FAIL " + f); });
now.forEach(function (n) { console.log("KNOWN row now right (take it out of known.json): " + n); });
changed.slice(0, 40).forEach(function (c) { console.log("read differently from the day of the review: " + c); });
var unused = Object.keys(known).length - used;
if (unused) { console.log("FAIL " + unused + " name(s) in known.json match no row"); }
console.log(passed + " right, " + still + " known and still wrong, " + now.length + " known and now right, " + fails.length + " failed (" + say.length + " rows by hand, " + made + " numbers made here)");
if (fails.length || unused) process.exit(1);
console.log("ALL REVIEW VOICE ENGINE 1267 CHECKS PASS");
