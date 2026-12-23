// review2_codelab_tidy_1266.js -- the second review of Code Lab's Tidy (CODELAB_TIDY, CODELAB_TIDY_READ, 1.24.66), by a
// reviewer who did not write them. Every input is a right program. JavaScript is judged by acorn (every word, string,
// template and regular expression the same before and after), Structured Text and Arduino by the text itself: only the ends
// of lines may move, these programs are not refused, and Structured Text written tidy does not move. "It cannot tell
// whether this / divides" is a true refusal and passes. Then programs made at random. Faults still there are KNOWN.
// See tests/fixtures/review2_1266_codelab_tidy/FINDINGS.md.
// Usage: node tests/review2_codelab_tidy_1266.js [inner source] (default src/lantern.inner.html)
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm"), acorn = require("acorn");
var src = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var js = ["CODELAB_LANGS", "CODELAB_HIGHLIGHT", "CODELAB_TIDY_READ", "CODELAB_TIDY"].map(function (n) {
  var a = src.indexOf("// MODULE: " + n + " - START\n"), b = src.indexOf("// MODULE: " + n + " - END\n");
  if (a < 0 || b < 0) throw new Error("no module " + n);
  return src.slice(a, b);
}).join("\n");
var w = { Lantern: {}, document: { head: null } }; w.window = w; vm.createContext(w); vm.runInContext(js, w);
var L = w.Lantern, pass = 0, fail = 0, known = 0;
var KNOWN = [
  // (1, 2 and 3 of FINDINGS.md were mended on 2026-12-23: their nine rows must stay right)
  // 4: Structured Text, words that are not code
  "/* IF */", "c comments", "nested comment", "comment nested", "REGION with a block word in its name", "siemens region flat", "pragma",
  // 5: S= R= REF=
  "S= R=", "ref=",
  // 6: what nobody writes
  "old page comment -->", "-- before a regular expression", "of divided by a regular expression", "// carried on by a backslash"
];
function ok(name, why) {
  var k = KNOWN.indexOf(name) >= 0;
  if (!why) { pass++; if (k) console.log("KNOWN NOW RIGHT: " + name); }
  else if (k) { pass++; known++; console.log("  known: " + name + ": " + why); }
  else { fail++; console.log("FAIL: " + name + ": " + why); }
}
function words(s) {
  var r = null;
  ["script", "module"].some(function (t) {
    var k = [];
    try { acorn.parse(s, { ecmaVersion: 2022, sourceType: t, allowReturnOutsideFunction: true, onToken: k }); } catch (e) { return false; }
    r = JSON.stringify(k.map(function (x) { return [x.type.label, s.slice(x.start, x.end)]; }));
    return true;
  });
  return r;
}
function ends(s) { return s.split("\n").map(function (l) { return l.trim(); }).join("\n"); }
function judge(t, lang) {
  var r = L.codeTidy(t, lang), a;
  if (r.error) return r.text !== t || r.changed ? "refused, and changed" : /cannot tell/.test(r.error) && lang === "javascript" ? "" : "refused: " + r.error;
  if (ends(r.text) !== ends(t)) return "more than the ends of lines changed";
  if (L.codeTidy(r.text, lang).changed) return "a second Tidy moves it";
  if (lang === "javascript" && (a = words(t)) && a !== words(r.text)) return "the program is another one";
  if (lang === "st" && r.changed) return "a tidy program moved";
  return "";
}
JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1266_codelab_tidy", "inputs.json"), "utf8")).forEach(function (r) { ok(r.name, judge(r.text, r.lang)); });

// at random: the same programs each time
var x = 1266;
function R() { x = (x + 0x6D2B79F5) | 0; var t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function P(a) { return a[Math.floor(R() * a.length)]; }
function W() { return P([" ", " ", " ", " ", "", "\n      ", " /* c` */ ", " // ' `\n   ", "\t", " /* a\n    ` */ "]); }
var RX = ["/`/", "/[`/]/g", "/'/", "/\"/i", "/a/", "/\\//", "/[(]/", "/}/", "/{/", "/\\`/", "/[\\]`]/", "/(a|`)/", "/\\${/"];
function T(d) {
  var s = "`", n = Math.floor(R() * 4);
  while (n--) s += P(["x", "\n      if (a) {\n   y   \n }", "'", "\"", "/", "//", "/*", "}", "{", "$", "\\`", "\\\\", "\\${", "  \n\t", ")"]) + (d > 0 && R() < 0.5 ? "${" + W() + E(d - 1) + W() + "}" : "");
  return s + "`";
}
function E(d) {
  if (d <= 0) return P(["a", "b", "o", "$", "1", "2.5", "'`'", "\"it's\"", "this", "'}'", P(RX), T(0)]);
  var e = E(d - 1), g = R() < 0.5 ? E(d - 1) : "c", v = W();
  return P([e + v + "/" + W() + P(["2", "b", "(" + g + ")", "`x`.length"]), e + v + P(["+", "*", "<", "&&", "??", ","]) + W() + g, "(" + v + e + ")", "a[" + e + "]", "f(" + e + v + "," + g + ")", e + ".if", "o.while(" + e + ")", "{ a:" + v + e + " }", "[" + e + "," + v + g + "]",
    "function () {" + v + S(d - 1) + "}", "() =>" + v + "{" + S(d - 1) + "}", "typeof " + e, "!" + e, "a++", "a" + v + "=" + W() + e, "a ? " + e + v + ": " + g, T(d), "tag" + T(d)]);
}
function S(d) {
  if (d <= 0) return P(["a;", "", "b()\n", "return /`/;", "{ }"]);
  var s = S(d - 1), e = E(d - 1), v = W();
  return P(["a = " + e + P([";", "\n"]), "if" + v + "(" + e + ")" + W() + s, "for (;;)" + v + s, "{" + v + s + "}" + W() + S(d - 1), "return " + e + ";", s + v + S(d - 1), "function f() {" + s + "}" + v + S(d - 1), "if (a)" + v + "{" + s + "} else " + S(d - 1), "do " + s + v + "while (a)" + W() + S(d - 1),
    "try {" + s + "} catch (e) {" + S(d - 1) + "}" + v, "switch (a) { case " + e + ":" + v + s + " default: " + S(d - 1) + "}", "class A {" + v + "m() {" + s + "} p = " + e + "; }"]);
}
var made = 0, unsure = 0, i, t, y;
for (i = 0; i < 40000; i++) {
  t = S(2 + Math.floor(R() * 3)) + "\nvar T = `if (a) {\n      two   \n   }`;\n  var U = /`/;\n";
  if (t.length > 1500 || !words(t)) continue;
  made++; if (L.codeTidy(t, "javascript").error) unsure++;
  y = judge(t, "javascript");
  if (y) { fail++; console.log("FAIL (made): " + y + " " + JSON.stringify(t)); }
}
pass++; console.log("made at random: " + made + " right programs, " + unsure + " refused as unsure");
console.log(known + " known rows, " + fail + " failed");
if (fail) { console.log("REVIEW2 CODELAB_TIDY 1266 CHECKS FAILED"); process.exit(1); }
console.log("ALL REVIEW2 CODELAB_TIDY 1266 CHECKS PASS (" + pass + ")");
