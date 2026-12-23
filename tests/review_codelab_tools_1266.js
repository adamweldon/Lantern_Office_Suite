// review_codelab_tools_1266.js -- a review of Code Lab's parts list and bracket reader (CODELAB_TOOLS, 1.24.66) by a
// reviewer who did not write them. Programs a learner writes, by hand (tests/fixtures/review_1266_codelab_tools/
// cases.json: what is right was written down before the reader was asked), and 1,600 programs put together from pieces,
// whose parts and bracket partners are known because they were put there. What it says wrong today is a KNOWN row, by
// name; see FINDINGS.md beside the cases.
// Usage: node tests/review_codelab_tools_1266.js [inner source] (default src/lantern.inner.html)
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm"), root = path.join(__dirname, "..");
var text = fs.readFileSync(process.argv[2] || path.join(root, "src", "lantern.inner.html"), "utf8");
var CASES = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1266_codelab_tools", "cases.json"), "utf8"));
var js = ["CODELAB_LANGS", "CODELAB_HIGHLIGHT", "CODELAB_PARTS", "CODELAB_TOOLS"].map(function (n) {
  var a = text.indexOf("// MODULE: " + n + " - START\n"), b = text.indexOf("// MODULE: " + n + " - END\n");
  return a < 0 ? "" : text.slice(a, b);
}).join("\n");
var win = { Lantern: {} }; win.window = win; win.document = null; vm.createContext(win); vm.runInContext(js, win);
var L = win.Lantern, pass = 0, fail = 0, known = 0, right = 0;
var KNOWN = [
  "isr by its macro: parts",
  "typedef struct: parts",
  "packed struct (ESP-NOW): parts",
  "nested if in else: line 1 {",
  "nested if in else: line 13 }",
  "comment opened on a # line: parts",
  "digit separators: line 2 begin(",
  "missing ; before setup: parts",
  "blynk and other macros: parts",
  "constructor after an inner struct: parts",
  "js, second of a list: parts",
  "st, name on the next line: parts"
];
var seen = {};
function ok(name, good, got) {
  var k = KNOWN.indexOf(name) >= 0; seen[name] = 1;
  if (k && good) { right++; console.log("KNOWN NOW RIGHT  " + name); } else if (k) known++;
  else if (good) pass++; else { fail++; console.log("FAIL  " + name + "  got " + JSON.stringify(got)); }
}
if (!L.codeOutline || !L.codeBracket) { console.log("FAIL  CODELAB_TOOLS is not in the page"); process.exit(1); }
function outline(s, lang) { return Array.prototype.map.call(L.codeOutline(s, lang), function (x) { return x.name + " " + x.line; }).join(", "); }

CASES.forEach(function (c) {
  var s = c.src.join("\n"), got = outline(s, c.lang);
  ok(c.name + ": parts", got === c.parts.join(", "), got);
  c.at.forEach(function (r) {   // [line, words ending at the bracket, partner's line; 0 none, null says nothing]
    var before = c.src.slice(0, r[0] - 1).join("\n").length + (r[0] > 1 ? 1 : 0), i = c.src[r[0] - 1].indexOf(r[1]);
    var x = L.codeBracket(s, c.lang, before + i + r[1].length);
    ok(c.name + ": line " + r[0] + " " + r[1], i >= 0 && (x ? x.line : null) === r[2], x && x.line);
  });
});

// make(seed, lang) -> {src, parts: ["name line"], pairs: [[open, close]], dead: [places of brackets that are only letters]}
// the partners and the parts are known because the program is put together from them, not read back out of it
function make(seed, lang) {
  var s = "", pairs = [], dead = [], parts = [], used = 0, x = seed * 7919 + 17;
  function R(n) { x = (x * 1103515245 + 12345) % 2147483648; return Math.floor(x / 65536) % n; }
  function pick(a) { return a[R(a.length)]; }
  function p(t) { s += t; }
  function dull(t) { for (var i = 0; i < t.length; i++) if ("(){}[]".indexOf(t.charAt(i)) >= 0) dead.push(s.length + i); s += t; }
  function pair(o, f, c) { var a = s.length; p(o); f(); pairs.push([a, s.length]); p(c); }
  function line() { return s.split("\n").length; }
  function name() { return pick(["read", "open", "valve", "pump", "level", "tick", "blink", "sum", "show", "motor"]) + (++used); }
  function part(n) { parts.push(n + " " + line()); p(n); }
  function pad(d) { p(new Array(d + 1).join(lang === "python" ? "    " : "  ")); }
  var ino = lang === "arduino", js = lang === "javascript", py = lang === "python", st = lang === "st";
  var words = ["{", "}", "(", ")", "[(", "})", "a (b", "x] {", "ok", "void f() {", "function g() {", "def h():"];
  var SQ = "'", BQ = String.fromCharCode(96);
  function str() {
    var w = pick(words), q = st ? SQ : ino ? "\"" : pick(["\"", SQ, js ? BQ : "\""]);
    dull(q + w + (st ? "" : pick(["", "\\" + q, "\\\\", "\\n", q === SQ ? "\"" : SQ, "//", "/*", "#"])) + q);
  }
  function odd() {
    if (ino) dull(pick(["'{'", "'}'", "'('", "')'", "'['", "'\\''", "'\"'", "'\\\\'"]));
    else if (js) dull(pick(["/[(]/", "/\\{/g", "/['\"{]/", "/\\/\\//", "/[/)]/", "/^\\(\\d+\\)$/"]));
    else str();
  }
  function note(d) {
    var w = pick(words.concat(["don't", "it's (here", "say \"hi"]));
    if (R(4)) return;
    if (py) dull(" # " + w); else if (st) dull(pick([" (* " + w.replace(/[()]/g, "{") + " *)", " // " + w]));
    else dull(pick([" // " + w, " /* " + w + " */", " /* " + w + "\n   " + w + " */"]));
  }
  function call(f) { p(pick(["go", "max", "map"])); pair("(", f, ")"); }
  function expr(d) {
    var k = R(d > 2 ? 3 : 8);
    if (k === 0) p(String(R(99))); else if (k === 1) p(pick(["a", "b", "count"])); else if (k === 2) str();
    else if (k === 3) call(function () { expr(d + 1); p(", "); expr(d + 1); });
    else if (k === 4) { p("v"); pair("[", function () { p(pick(["i", "0"])); }, "]"); }
    else if (k === 5) { pair("(", function () { expr(d + 1); p(pick([" + ", " / ", " - "].concat(st ? [] : [" * "]))); expr(d + 1); }, ")"); }
    else if (k === 6) call(function () { odd(); });
    else if (js && R(2)) { call(function () { p(pick(["function ()", "() =>", "x =>"]).replace(/\(\)/, "")); var arrow = /=>$/.test(s), one = / x =>$|\(x =>$/.test(s);
      if (!arrow) pair("(", function () { }, ")"); else if (!one) { s = s.replace(/ ?=>$/, ""); pair("(", function () { }, ")"); p(" =>"); }
      p(" "); pair("{", function () { p(" return "); expr(d + 1); p("; "); }, "}"); }); }
    else if (py && R(2)) pair("{", function () { str(); p(": "); expr(d + 1); }, "}");
    else p("7");
  }
  function block(d, f) {   // a body in braces, in either style
    if (R(3) === 0) { note(d); p("\n"); pad(d); } else p(" ");
    pair("{", function () { note(d); p("\n"); f(); pad(d); }, "}"); note(d); p("\n");
  }
  function cond() { pair("(", function () { p("a < "); expr(1); }, ")"); }
  function stmts(d) {
    for (var n = 1 + R(4); n > 0; n--) {
      var k = R(d > 3 ? 3 : 6);
      if (ino && R(12) === 0) dull(pick(["#ifdef DEBUG {\n#endif\n", "#define X(a) { a; }\n", "#define Y(a) { \\\n  a(\n"]));
      pad(d);
      if (k < 2 || !(ino || js)) { p(st ? "x := " : py ? "x = " : pick(["x = ", "return ", ""]) ); if (/\n\s*$/.test(s)) call(function () { expr(0); }); else expr(0); if (!py) p(";"); note(d); p("\n"); }
      else if (k === 2) { p(ino ? "int t = " : "var t = "); expr(0); p(";"); note(d); p("\n"); }
      else if (k === 3) { p("if "); cond(); block(d, function () { stmts(d + 1); }); if (R(2)) { pad(d); p("else"); if (R(2)) { p(" if "); cond(); } block(d, function () { stmts(d + 1); }); } }
      else if (k === 4) { p(pick(["while ", "switch "])); cond(); block(d, function () { stmts(d + 1); }); }
      else if (js && R(2)) { func(d); }
      else { p("for "); pair("(", function () { p(ino ? "int i = 0; i < max" : "var i = 0; i < max"); pair("(", function () { p("a"); }, ")"); p("; i++"); }, ")"); block(d, function () { stmts(d + 1); }); }
    }
  }
  function func(d, owner) {
    var n = name();
    if (ino) {
      p(pick(["void ", "int ", "const char *", "static inline int ", "std::vector<int> ", "unsigned long ", "bool\n"])); part(owner ? owner + "::" + n : n);
      pair("(", function () { p(pick(["", "int a", "int a, char *b", "const String &s, int n = 3", "int v"])); if (/int v$/.test(s)) pair("[", function () { }, "]"); }, ")");
      block(d, function () { stmts(d + 1); });
    } else if (js) {
      var k = R(5);
      p(["function ", "async function ", "var ", "const ", "let "][k]); part(n);
      if (k > 1) p(pick([" = function ", " = ", " = async "]));
      var arrow = !/function $/.test(s) && k > 1;
      pair("(", function () { p(pick(["", "a", "a, b", "a, b = 2"])); }, ")"); if (arrow) p(" =>");
      if (arrow) p(" "); if (arrow) { pair("{", function () { p("\n"); stmts(d + 1); pad(d); }, "}"); } else block(d, function () { stmts(d + 1); });
      if (k > 1) { s = s.replace(/\n$/, ""); p("\n;\n"); }
    } else if (py) {
      pad(d); if (R(4) === 0) { p("@deco"); pair("(", function () { str(); }, ")"); p("\n"); pad(d); }
      p(pick(["def ", "def ", "async def "])); part(n); pair("(", function () { p(pick(["self", "a, b=2", ""])); }, ")"); p(":"); note(d); p("\n");
      if (R(3) === 0) { pad(d + 1); dull("\"\"\"Don't (\n def no(): {\n\"\"\""); p("\n"); }
      stmts(d + 1); if (d < 2 && R(4) === 0) func(d + 1);
    } else {
      var w = pick(["FUNCTION", "PROGRAM", "FUNCTION_BLOCK"]), c = R(3); p((c ? w : w.toLowerCase()) + " "); part(n); if (w === "FUNCTION") p(" : INT"); note(0); p("\n");
      p("VAR\n  v : ARRAY"); pair("[", function () { p("0..9"); }, "]"); p(" OF INT;\nEND_VAR\n"); stmts(1); p("END_" + w + "\n");
    }
  }
  function klass() {
    var n = "K" + (++used);
    p(ino ? pick(["class ", "struct "]) : "class "); part(n);
    if (ino) { p(pick(["", " : public Base"])); p(" "); pair("{", function () { p("\n public:\n  "); part(n); pair("(", function () { p("int p"); }, ")"); p(" : _p"); pair("(", function () { p("p"); }, ")"); block(1, function () { stmts(2); }); p("  "); func(1); p("  int _p;\n"); }, "}"); p(";\n"); func(0, n); }
    else if (js) { p(" "); pair("{", function () { p("\n  go"); pair("(", function () { }, ")"); block(1, function () { stmts(2); }); }, "}"); p("\n"); }
    else { p(":\n"); func(1); }
  }
  if (ino) { dull("#include <Servo.h>\n#define LED (13\n"); p("int pins"); pair("[", function () { }, "]"); p(" = "); pair("{", function () { p("1, 2"); }, "}"); p(";\nint early"); pair("(", function () { p("int a"); }, ")"); p(";\n"); }
  for (var n = 2 + R(4); n > 0; n--) { if (!st && R(4) === 0) klass(); else func(0); note(0); p("\n"); }
  return { src: s, parts: parts, pairs: pairs, dead: dead };
};

["arduino", "javascript", "python", "st"].forEach(function (lang) {
  var badParts = [], badPairs = [], badDead = [], badSay = [], pairs = 0;
  for (var k = 1; k <= 400; k++) {
    var g = make(k, lang), real = {}, all, cut, m;
    if (outline(g.src, lang) !== g.parts.join(", ")) badParts.push(k);
    g.pairs.forEach(function (q) {
      var x = L.codeBracket(g.src, lang, q[0] + 1), y = L.codeBracket(g.src, lang, q[1] + 1); pairs++;
      real[q[0]] = real[q[1]] = 1;
      if (!x || x.other !== q[1] || x.line !== g.src.slice(0, q[1]).split("\n").length || !y || y.other !== q[0] || y.line !== g.src.slice(0, q[0]).split("\n").length) badPairs.push([k, q[0]]);
    });
    g.dead.forEach(function (q) { var x = L.codeBracket(g.src, lang, q + 1); if (x && x.at === q) badDead.push([k, q]); });
    // one bracket taken out: what is said at a bracket and at its partner agrees
    all = Object.keys(real).map(Number); cut = all[(k * 31) % all.length]; m = g.src.slice(0, cut) + g.src.slice(cut + 1);
    all.forEach(function (p, i) {
      if (i % 3 || p === cut) return;
      var x = L.codeBracket(m, lang, (p > cut ? p - 1 : p) + 1), y = x && x.other >= 0 ? L.codeBracket(m, lang, x.other + 1) : null;
      if (x && x.other >= 0 && (!y || y.other !== x.at)) badSay.push([k, p]);
    });
  }
  ok("400 made programs, " + lang + ": every part, and nothing else", !badParts.length, badParts.slice(0, 5));
  ok("400 made programs, " + lang + ": every bracket's other half", pairs > 2000 && !badPairs.length, [pairs, badPairs.slice(0, 5)]);
  ok("400 made programs, " + lang + ": brackets in strings and comments are letters", !badDead.length, badDead.slice(0, 5));
  ok("400 made programs, " + lang + ": one bracket gone, both halves still say the same", !badSay.length, badSay.slice(0, 5));
});
KNOWN.forEach(function (n) { if (!seen[n]) { fail++; console.log("FAIL  the known row is no longer made: " + n); } });
console.log("known rows, still wrong: " + known + "; now right: " + right);
console.log(fail ? fail + " REVIEW CODELAB_TOOLS 1266 FAILURES (" + pass + " right)" : "ALL REVIEW CODELAB_TOOLS 1266 CHECKS PASS (" + pass + ")");
process.exit(fail ? 1 : 0);
