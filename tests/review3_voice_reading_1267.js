// review3_voice_reading_1267.js -- the third review of what Lantern's own voice makes of written text (1.24.67): every row
// of tests/fixtures/review3_1267_voice_reading/rows.json said again. node tests/review3_voice_reading_1267.js [inner source]
// A row that was right (SAME, NEUTRAL) must be right still. A row that was wrong the day it was reviewed (WRONG, DROPPED)
// is KNOWN: named and counted, no failure, until it is mended. A clumsy one (POOR) may change; it is named when it does.
// Since the second ruling of 2026-12-25 (agent/orders/2026-12-24-voice-floor/RULING.md, F2) the rules that read figures are
// in the page and not reached by the voice: a whole text with a figure, or a letter it cannot say, is one fixed sentence.
"use strict";
var fs = require("fs"), path = require("path");
var FILE = process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), SRC = fs.readFileSync(FILE, "utf8");
var F = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review3_1267_voice_reading", "rows.json"), "utf8"));
var pass = 0, fail = 0, known = 0, mended = 0, poor = 0, names = {};
function check(name, ok, info) { if (ok) pass++; else { fail++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + info)); } }
var ALL = []; SRC.replace(/^\/\/ MODULE: (RES_\w+) - START$/gm, function (m, n) { ALL.push(n); return m; });
function mod(n) { var a = SRC.indexOf("// MODULE: " + n + " - START\n"), b = SRC.indexOf("// MODULE: " + n + " - END"); return a < 0 || b < 0 ? "" : SRC.slice(a, b); }
function engine(without) {
  var win = { Lantern: {}, addEventListener: function () {} };
  new Function("window", ALL.concat(["VOICE"]).filter(function (n) { return n !== without; }).map(mod).join("\n"))(win);
  return win.Lantern.resonance.wake();
}
var LETTER = "EY|B IY|S IY|D IY|IY|EH F|JH IY|EY CH|AY|JH EY|K EY|EH L|EH M|EH N|OW|P IY|K Y UW|AA R|EH S|T IY|Y UW|V IY|D AH B AH L Y UW|EH K S|W AY|Z IY".split("|");
function said(R, t) {
  try {
    var o = [], c;
    R.sentences(t).forEach(function (s) { c = null; R.readText(s).forEach(function (x) { if (!x.word) { c = null; return; } if (!c) { c = { w: x.word, p: [] }; o.push(c); } c.p.push(x.p); }); });
    return o.map(function (c) { var w = c.w.toLowerCase().replace(/[^a-z]/g, ""); return w.length > 1 && w.split("").map(function (q) { return LETTER[q.charCodeAt(0) - 97]; }).join(" ") === c.p.join(" ") ? w.split("").join("-") : c.w.toLowerCase(); }).join(" ");
  } catch (e) { return "(stops) " + e.message; }
}
function norm(s) { return String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z']+/g, " ").replace(/hundred and /g, "hundred ").replace(/(thousand|million) and /g, "$1 ").replace(/metre/g, "meter").replace(/litre/g, "liter").replace(/\s+/g, " ").trim(); }
// [x] may be left out, (a|b) is either
function ways(p) {
  var h = /^([^()\[\]]*)([(\[])/.exec(p), d = 1, c = "", part = [], out = [], j; if (!h) return [p];
  for (j = h[0].length; j < p.length; j++) { var k = p[j]; if (k === "(" || k === "[") d++; if ((k === ")" || k === "]") && !--d) break; if (k === "|" && d === 1) { part.push(c); c = ""; } else c += k; }
  part.push(c); if (h[2] === "[") part.push("");
  var rest = ways(p.slice(j + 1)); part.forEach(function (q) { ways(q).forEach(function (a) { rest.forEach(function (r) { out.push(h[1] + a + r); }); }); }); return out;
}
function right(p, s) { return !!p && ways(p).some(function (a) { return norm(a) === norm(s); }); }
var R = engine();
F.rows.forEach(function (r) {
  var s = said(R, r.in), u = R.unread ? R.unread(r.in).count : 0;
  if (r.grade === "WRONG" || r.grade === "DROPPED") {
    if (right(r.right, s)) mended++; else { known++; (names[r.why] = names[r.why] || []).push(r.in.replace(/\n/g, " / ") + "  >>  " + s); }
  } else if (r.grade === "POOR") { poor++; if (s !== r.said) console.log("changed (was POOR): " + r.in + "  >>  " + s); }
  else check(r.grade + ": " + r.in, norm(s) === norm(r.said) && u >= r.unread || right(r.right, s), s + "   was: " + r.said);
});
F.own.forEach(function (r) { var s = said(R, r[0]); check("Lantern's own words: " + r[0].slice(0, 80), s === r[1], s); });
// 4,000 strings of figures, signs, units, letters and spaces: nothing stops; another figure is another reading, or is counted
var seed = 1267, SET = "0 1 2 3 5 7 10 25 100 250 1000 0.5 .5 1,000 - \u2212 \u2013 \u2014 \u2010 / + = * ~ < > \u2264 . ... \u2026 , : ; % ^ \\ _ | # ( ) [ ] ' \" $ \u00a3 \u00d7 \u00b1 \u2192 => -- \u00bd \u00b2 \u0436 mg g mL L V A mA \u00b0C \u00b0 \u03a9 \u00b5g m h am p.m. tablets Give of x a No. Day to".split(" "), SP = [" ", " ", "\u00a0", "\u2009", "\u202f", "\u200b", "\t", "\n", "\u00ad", ""];
function rnd(n) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 8) % n; }
var stops = 0, silent = 0, first = "";
for (var i = 0; i < 4000; i++) {
  var t = "", k = 2 + rnd(11), at = [], s; while (k--) t += SET[rnd(2) ? rnd(13) : rnd(SET.length)] + SP[rnd(SP.length)];
  s = said(R, t); if (/^\(stops\)/.test(s)) { stops++; first = first || t; }
  t.replace(/\d/g, function (m, p) { at.push(p); }); if (!at.length || R.unread && R.unread(t).count) continue;
  k = at[rnd(at.length)]; if (said(R, t.slice(0, k) + (+t[k] + 3) % 10 + t.slice(k + 1)) === s) { silent++; first = first || t; }
}
check("4,000 mixed strings: none stops the reading", stops === 0, first);
check("4,000 mixed strings: no figure is unsaid and uncounted", silent === 0, first);
"RES_SIGNS RES_NUMBERS RES_BETWEEN RES_MARKS RES_UNITS RES_FIGURES RES_UNREAD RES_TEXT RES_SPELL".split(" ").forEach(function (n) {
  var ok = true, e = ""; try { var Q = engine(n); if (n !== "RES_TEXT" && n !== "RES_SPELL") ok = !/^\(stops\)/.test(e = said(Q, "Give 5 mg/kg at -5 \u00b0C, 1:10.")); } catch (x) { ok = false; e = x.message; }
  check("without " + n + " nothing stops", ok, e);
});
Object.keys(names).forEach(function (w) { console.log("KNOWN (" + names[w].length + ") " + w); names[w].forEach(function (x) { console.log("    " + x); }); });
console.log(pass + " pass, " + fail + " fail, " + known + " known wrong today, " + mended + " mended since, " + poor + " clumsy");
if (!fail) console.log("ALL REVIEW3 VOICE READING 1267 CHECKS PASS");
// (2026-12-26) The whole run cut this output at 9,585 of its 11,867 characters, the last line with it: process.exit does not wait for a pipe. The exit waits for the writes now.
var exitCode = fail ? 1 : 0;
process.stdout.write("", function () { process.exit(exitCode); });
