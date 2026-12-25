// review2_voice_reading_1267.js -- the second reviewer's rows for what Lantern's own voice says for what is written
// (RES_SIGNS, RES_NUMBERS, RES_UNREAD, RES_TEXT). Written by someone who did not write the rules; the rows were made before
// the modules were read (src "first") or while trying to break them (src "probe"). FINDINGS.md beside the rows says the rest.
// A row wrong on the day of the review is KNOWN, counted under its finding, and does not fail; one that has come right is printed.
// Usage: node tests/review2_voice_reading_1267.js [inner source]
// Since the second ruling of 2026-12-25 (agent/orders/2026-12-24-voice-floor/RULING.md, F2) the rules that read figures are
// in the page and not reached by the voice: a whole text with a figure, or a letter it cannot say, is one fixed sentence.
"use strict";
var fs = require("fs"), path = require("path");
var SRC = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1267_voice_reading", "rows.json"), "utf8"));
var pass = 0, fail = 0, known = 0, came = 0, by = {}, FOUR = ["RES_SIGNS", "RES_NUMBERS", "RES_UNREAD", "RES_TEXT"].concat(["RES_FIGURES", "RES_UNITS", "RES_MARKS", "RES_BETWEEN"].filter(function (n) { return SRC.indexOf("// MODULE: " + n + " - START\n") >= 0; }));
function check(name, ok, info) { if (ok) pass++; else { fail++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + info)); } }
function mod(n) { var a = SRC.indexOf("// MODULE: " + n + " - START\n"), b = SRC.indexOf("// MODULE: " + n + " - END"); return a < 0 || b < 0 ? "" : SRC.slice(a, b); }
function engine(cut) {
  var names = [], w = { Lantern: {}, addEventListener: function () {} };
  SRC.replace(/^\/\/ MODULE: (\w+) - START$/gm, function (m, n) { if ((/^RES_/.test(n) || n === "VOICE") && n !== cut) names.push(n); return m; });
  new Function("window", names.map(mod).join("\n"))(w);
  return w.Lantern.resonance.wake();
}
var NAMES = "EY|B IY|S IY|D IY|IY|EH F|JH IY|EY CH|AY|JH EY|K EY|EH L|EH M|EH N|OW|P IY|K Y UW|AA R|EH S|T IY|Y UW|V IY|D AH B AH L Y UW|EH K S|W AY|Z IY".split("|");
// the words said; letters named one by one come out apart
function said(R, t) {
  var o = [], c;
  R.sentences(t).forEach(function (s) { c = null; R.readText(s).forEach(function (x) { if (!x.word) { c = null; return; } if (!c) { c = { w: x.word, p: [] }; o.push(c); } c.p.push(x.p); }); });
  return o.map(function (c) { var w = c.w.toLowerCase().replace(/[^a-z]/g, ""); return w.length > 1 && w.split("").map(function (q) { return NAMES[q.charCodeAt(0) - 97]; }).join(" ") === c.p.join(" ") ? w.split("").join(" ") : c.w.toLowerCase(); }).join(" ");
}
// spelling, "and" after a hundred, a half or one half, one milligram or milligrams: no difference in meaning
function norm(s) {
  return String(s).toLowerCase().replace(/\u2019/g, "'").replace(/o'clock/g, "o clock").replace(/[^a-z'\u00c0-\u024f]+/g, " ").replace(/\blitre/g, "liter").replace(/metre(s?)\b/g, "meter$1").replace(/\b(a|one) half\b/g, "half").replace(/\b(a|one) quarter\b/g, "quarter").replace(/\b(zero|oh) point/g, "point")
    .replace(/\b(hundred|thousand) and (?=(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|\w+ty)\b)/g, "$1 ").replace(/\b(milligram|kilogram|gram|microgram|milliliter|liter|teaspoon|tablespoon|amp|ampere|volt|watt|inch|foot|meter|millimeter|centimeter|minute|hour)\b/g, function (m) { return m === "inch" ? "inches" : m === "foot" ? "feet" : m + "s"; }).replace(/\s+/g, " ").trim();
}
// [x] may be left out, (a|b) is either
function ways(p) {
  var h = /^([^()\[\]]*)([(\[])/.exec(p), d = 1, c = "", part = [], out = [], j, k; if (!h) return [p];
  for (j = h[0].length; j < p.length; j++) { k = p[j]; if (k === "(" || k === "[") d++; if ((k === ")" || k === "]") && !--d) break; if (k === "|" && d === 1) { part.push(c); c = ""; } else c += k; }
  part.push(c); if (h[2] === "[") part.push("");
  var rest = ways(p.slice(j + 1)); part.forEach(function (q) { ways(q).forEach(function (a) { rest.forEach(function (r) { out.push(h[1] + a + r); }); }); }); return out;
}
function right(p, s) { var n = norm(s); return s === p || ways(p).some(function (a) { return norm(a) === n; }); }
function show(t) { return JSON.stringify(t).replace(/[^\x20-\x7e]/g, function (c) { return "\\u" + ("000" + c.charCodeAt(0).toString(16)).slice(-4); }); }

// ---- 1. the rows
var R = engine();
ROWS.forEach(function (r) {
  var s, u, ok; try { s = said(R, r.text); u = R.unread(r.text).count; } catch (e) { s = "(stops) " + e.message; }
  ok = right(r.right, s);
  if (r.known) {
    if (/^\(stops\)/.test(s)) check(show(r.text) + " stops", false, s);
    else if (ok) { came++; console.log("KNOWN has come right (" + (r.finding ? "finding " + r.finding : "poor") + "): " + show(r.text) + "   " + s); }
    else { known++; var k = r.finding ? "finding " + r.finding : "poor, clumsy only"; by[k] = by[k] || { n: 0, g: r.grade }; by[k].n++; }
  } else check("says " + show(r.text), ok && (r.unread === undefined || u === r.unread || !u), s + "   right: " + r.right + (r.unread ? "   counted " + u : ""));
});
Object.keys(by).forEach(function (k) { console.log("KNOWN " + k + ": " + by[k].n + " rows, " + by[k].g); });

// ---- 2. made-up strings: nothing stops, and no figure goes unsaid and uncounted (change one: what is said must change)
var seed = 7; function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; } function pick(a) { return a[rnd() * a.length | 0]; }
var UN = "mg g kg ml mL L mcg \u00b5g \u03bcg IU % \u00b0C \u00b0F A mA V kV mV W mW MW kWh \u03a9 k\u03a9 \u2126 mm cm m km ft in lb oz h min s am pm tsp tbsp x C F K psi".split(" "), SG = "- \u2013 \u2014 \u2212 \u2010 \u2011 + = / : . , ; ( ) [ ] < > \u2264 \u2265 \u2260 \u00b1 \u00d7 \u00f7 ~ \u2248 ^ * # & @ $ \u00a3 \u20ac ' \" \u2032 \u2033 \u2192 _ | \\ ` ! ? \u00b7 \u2026 \u00b2 \u00b3 \u2070 \u00b9 \u207b \u2082 \u00bd \u00bc \u2153 { } %".split(" "), WD = "take the at to in of a no not No. step dose ratio mix every B x I and or per day hours tablets \u0436\u0438 \u00e9t\u00e9 \u6c34 \ud83d\ude00".split(" "), SP = [" ", " ", " ", "", "", "", "\u00a0", "\u2009", "\u202f", "\n"];
function both(t) { return said(R, t) + "|" + R.unread(t).count; }
var stops = [], quiet = [], slow = [], N = 4000, i, j, t, n, r, a, b, t0;
for (i = 0; i < N; i++) {
  t = ""; n = 1 + rnd() * (i % 20 ? 9 : 60) | 0;
  while (n--) { r = rnd(); t += (r < .42 ? String(rnd() < .15 ? rnd() * 1e6 | 0 : rnd() * (rnd() < .5 ? 10 : 200) | 0) : r < .62 ? pick(UN) : r < .85 ? pick(SG) : pick(WD)) + pick(SP); }
  t = t.slice(0, 200); t0 = Date.now();
  try { a = both(t); } catch (e) { stops.push(show(t) + " " + e.message); continue; }
  // a busy machine is slow once; a slow rule is slow three times
  if (Date.now() - t0 > 200) { for (j = 0, b = 1e9; j < 3; j++) { t0 = Date.now(); both(t); b = Math.min(b, Date.now() - t0); } if (b > 200) slow.push(b + " ms " + show(t)); }
  if (t.length < 40) for (j = 0; j < t.length; j++) if (/\d/.test(t[j])) { try { b = both(t.slice(0, j) + (t[j] === "7" ? "8" : "7") + t.slice(j + 1)); } catch (e) { stops.push(show(t) + " " + e.message); break; } if (a === b) { quiet.push(show(t) + " " + a); break; } }
}
check("no made-up string stops the reading (" + N + ")", !stops.length, stops.slice(0, 3).join(" ; "));
check("no figure of a made-up string goes unsaid and uncounted", !quiet.length, quiet.slice(0, 3).join(" ; "));
check("no 200 characters take over 200 ms", !slow.length, slow.slice(0, 3).join(" ; "));

// ---- 3. the rules of a module
FOUR.forEach(function (n) {
  var m = mod(n), code = m.replace(/^\s*\/\/.*$/gm, "").replace(/"(?:[^"\\\n]|\\.)*"/g, "S");
  check(n + ": there, ASCII, ES5, under 10,000 characters", m && m.length < 10000 && !/[^\x00-\x7f]/.test(m) && !/=>|\b(?:let|const)\s+\w|\x60/.test(code), m.length);
  var q = []; code.replace(/(?:[(,=:\[!&|?;{}]|return)\s*\/((?:[^\/\\\n\[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+)\/[gimuy]*/g, function (x, re) { if (/["']/.test(re)) q.push(re.slice(0, 60)); return x; });
  check(n + ": no quote character in a regex literal", !q.length, q.join(" ; "));
  var bad = "";
  try { var C = engine(n); ROWS.forEach(function (r, i) { if (i % 9) return; if (C.sentences && C.readText) C.sentences(r.text).forEach(function (s) { C.readText(s); }); if (C.unread) C.unread(r.text); }); } catch (e) { bad = e.message; }
  check(n + " cut out: nothing stops", !bad, bad);
});

console.log(ROWS.length + " rows; " + pass + " pass, " + fail + " fail, " + known + " KNOWN, " + came + " KNOWN come right");
if (!fail) console.log("ALL REVIEW2 VOICE READING 1267 CHECKS PASS");
process.exit(fail ? 1 : 0);
