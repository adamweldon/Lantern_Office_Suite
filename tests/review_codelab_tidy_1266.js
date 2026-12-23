// review_codelab_tidy_1266.js -- the review of Code Lab's Tidy (order k4, module CODELAB_TIDY), by a reviewer who did not
// write it. Programs a person rightly writes (tests/fixtures/review_1266_codelab_tidy/*_right.txt), hard cases (hard.json),
// programs made at random here (Arduino, Structured Text, JavaScript templates read back by acorn), and real JavaScript of
// node_modules. For each: nothing but spaces and tabs at the ends of lines may differ, a second Tidy is still, a right
// program is not refused. KNOWN rows are wrong today and left (FINDINGS.md beside the inputs): printed, not failing.
// Usage: node tests/review_codelab_tidy_1266.js [inner source] (default src/lantern.inner.html)
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var DIR = path.join(__dirname, "fixtures", "review_1266_codelab_tidy"), pass = 0, fail = 0, known = [], right = [];
var src = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var js = ["CODELAB_LANGS", "CODELAB_HIGHLIGHT", "CODELAB_TIDY_READ", "CODELAB_TIDY"].map(function (n) {
  var a = src.indexOf("// MODULE: " + n + " - START\n"), b = src.indexOf("// MODULE: " + n + " - END\n");
  return a < 0 ? "" : src.slice(a, b);
}).join("\n");
var w = { Lantern: {}, document: { head: null } }; w.window = w; vm.createContext(w); vm.runInContext(js, w);
var L = w.Lantern, acorn = null;
try { acorn = require("acorn"); } catch (e) { console.log("(no acorn here: the JavaScript programs are not read back)"); }
if (!L.codeTidy) { console.log("FAIL  Lantern.codeTidy is not in the file"); process.exit(1); }
function ok(name, good, got) {
  if (/^KNOWN /.test(name)) { if (good) { right.push(name); console.log("KNOWN NOW RIGHT  " + name.slice(6)); } else known.push(name.slice(6)); return; }
  if (good) pass++; else { fail++; console.log("FAIL  " + name + "\n" + String(typeof got === "string" ? got : JSON.stringify(got)).slice(0, 900)); }
}
function edges(s) { return s.split("\n").map(function (l) { return l.replace(/^[ \t]+|[ \t]+(?=\r?$)/g, ""); }).join("\n"); }
// what holds for every text, right or not
function sound(t, lang, r) { return edges(r.text) === edges(t) && (r.error ? r.text === t && !r.changed : !L.codeTidy(r.text, lang).changed); }

// 1. right programs. RESTYLED: right in a style that is not Tidy's (cases at the edge, 4 spaces, GNU and Whitesmiths braces
// ...): moved, on purpose; only sound. KNOWN: refused, though right. All others must come back letter for letter.
var RESTYLED = ["case with a brace on its own line", "case labels at the edge of the switch", "class, access words one in (Google)", "class, access words two in",
  "table with the numbers four in", "extern C, the names at the edge", "commented-out lines at the edge", "two closers on a line",
  "GNU braces", "Whitesmiths braces", "else if on two lines", "a comment of several lines", "comma first", "two declared, the first an object", "ternary with objects",
  "ternary with functions (Prettier)", "immediately called, its body at the edge", "switch, cases at the edge", "in, of, instanceof at the end of a line", "case, labels at the edge"];
var KNOWN = ["#else that gives a second way after a brace opened in the first", "#if 0 around words", "#if 0 around the old first line of a block"];
["arduino", "javascript", "st"].forEach(function (lang) {
  fs.readFileSync(path.join(DIR, lang + "_right.txt"), "utf8").split(/^### /m).slice(1).forEach(function (x) {
    var i = x.indexOf("\n"), name = x.slice(0, i), t = x.slice(i + 1), r = L.codeTidy(t, lang), k = KNOWN.indexOf(name) >= 0;
    ok(lang + ", only the ends of lines, and twice is once: " + name, sound(t, lang, r), r);
    ok((k ? "KNOWN " : "") + lang + ", a right program " + (RESTYLED.indexOf(name) >= 0 ? "is not refused: " : "stays as it is: ") + name,
      !r.error && (RESTYLED.indexOf(name) >= 0 || r.text === t), r.error || r.text);
    if (/\\\n/.test(t)) return;   // (a string carried on, with CRLF: hard.json)
    var c = L.codeTidy(t.replace(/\n/g, "\r\n"), lang);
    ok(lang + ", the same with CRLF: " + name, c.error === r.error && c.text.replace(/\r\n/g, "\n") === r.text, c);
  });
});

// 2. hard cases
JSON.parse(fs.readFileSync(path.join(DIR, "hard.json"), "utf8")).forEach(function (h) {
  var r = L.codeTidy(h.text, h.lang);
  if (h.line) ok(h.name, r.line === h.line && r.text === h.text && !r.changed && /Mend that first, then Tidy\.$/.test(r.error), r);
  else ok(h.name, !r.error && r.text === (h.same ? h.text : h.want) && L.codeTidy(r.text, h.lang).changed === 0, r);
});

// 3. made at random
var seed = 11;
function R(n) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % n; }
function P(a) { return a[R(a.length)]; }
function into(u, l) { return l.map(function (x) { return x ? u + x : x; }); }
function many(f, d) { var o = [], n = 1 + R(3); while (n--) o = o.concat(f(d)); return o; }
function cond() { return P(["a", "b > 3", "c", "x[i] == 2", "s == \"if (\"", "k == '{'"]); }
function ino(d) {   // one statement of Arduino, as Tidy stands it; own: braces on lines of their own
  if (d <= 0 || !R(3)) return P([["a();"], ["x = b ? 1 : 2;"], ["foo(1,", "    b);"], ["// note {"], ["/* two", "   lines { */"], ["x[i] = '}';  // }"], ["if (a) b(); else c();"], ["while (!Serial);"], ["y = a +", "    b;"], ["{ int t = 1; f(t); }"], ["#ifdef X", "a();", "#endif"].slice(1, 2), ["s = \"a \\", " b\";"]]);
  var own = d > 9, b = function () { return into("  ", many(ino, own ? 10 + R(d - 9) : d - 1)); }, open = function (h) { return own ? [h, "{"] : [h + " {"]; };
  if (own && d === 10) return ["a();"];
  switch (R(7)) {
    case 0: return open("if (" + cond() + ")").concat(b(), ["}"]);
    case 1: return own ? ["if (a)", "{"].concat(b(), ["}", "else", "{"], b(), ["}"]) : ["if (a) {"].concat(b(), ["} else if (" + cond() + ") {"], b(), ["} else {"], b(), ["}"]);
    case 2: return open("for (int i = 0; i < 3; i++)").concat(b(), ["}"]);
    case 3: return ["if (" + cond() + ")", "  a();", "else", "  for (;;)", "    b();"];
    case 4: return open("switch (k)").concat(["  case 1:"], into("    ", many(ino, own ? 10 : 0)), ["    break;", "  case 'x': c(); break;", "  default:", "    d();", "}"]);
    case 5: return own ? ["do", "{"].concat(b(), ["} while (a);"]) : ["do {"].concat(b(), ["} while (a);"]);
    default: return ["on([]() {"].concat(into("  ", many(ino, 1)), ["});"]);
  }
}
function st(d) {   // one statement of Structured Text
  var I = "    ", b = function () { return into(I, many(st, d - 1).concat(["z := 1;"])); };
  if (d <= 0 || !R(3)) return P([["a := b > 3;"], ["T1(IN := a, PT := T#1s);"], ["// IF"], ["(* CASE", "   two *)"], ["b := 'it$'s : END_IF';"], ["IF a THEN b := 1; END_IF;"], ["c := a +", "     b;"], ["if a then b := 1; end_if;"]]);
  switch (R(6)) {
    case 0: return ["IF a THEN"].concat(b(), ["ELSIF b THEN  // x"], b(), ["ELSE"], b(), ["END_IF;"]);
    case 1: return ["FOR i := 1 TO 10 BY 2 DO"].concat(b(), ["END_FOR;"]);
    case 2: return ["WHILE a AND (b OR c) DO"].concat(b(), ["END_WHILE;"]);
    case 3: return ["REPEAT"].concat(b(), ["UNTIL a END_REPEAT;"]);
    case 4: return ["CASE n OF", I + "0, 1:"].concat(into(I, b()), [I + "2..5: a := 1;", I + "Mode.Run:"], into(I, b()), R(2) ? ["ELSE"].concat(b()) : [], ["END_CASE;"]);
    default: return ["IF a", "    AND b", "THEN"].concat(b(), ["END_IF;"]);
  }
}
var n = { arduino: 0, st: 0, javascript: 0 }, bad = { arduino: "", st: "", javascript: "" };
function keep(lang, t, r) { if (r.text !== t || r.error) bad[lang] = bad[lang] || t + "\n=>\n" + (r.error || r.text); n[lang]++; }
for (var i = 0; i < 1500; i++) {
  var own = i % 3 === 0, t = (own ? ["void loop()", "{"] : ["void loop() {"]).concat(into("  ", many(ino, own ? 12 : 3)), ["}", ""]).join("\n").replace(/^ +( b";)$/gm, "$1");
  keep("arduino", t, L.codeTidy(t, "arduino"));
  t = ["VAR_INPUT", "    a : BOOL;", "END_VAR", ""].concat(many(st, 3)); if (R(2)) t = ["PROGRAM p"].concat(R(2) ? t : into("    ", t), ["END_PROGRAM"]); t = t.join("\n");
  keep("st", t, L.codeTidy(t, "st"));
}
function tpl(d) {
  var s = "`", k = 1 + R(4), E = function () { return d > 0 && R(2) ? P([tpl(d - 1), "f({ a: " + tpl(d - 1) + " })", "l.map(function (x) {\n return " + tpl(d - 1) + ";\n })", "l.map((x) => " + tpl(d - 1) + ").join(\"{\")"]) : P(["a", "b.c", "a ? \"}\" : '{'", "f(1)"]); };
  while (k--) s += P(["x", "{", "}", "'", "\"", "//", "/*", "\\`", "\\${", "$", "\n   ", "   \n", "\t\n\t", "${" + E() + "}", "${ " + E() + "\n  }"]);
  return s + "`";
}
function ast(t) { try { return JSON.stringify(acorn.parse(t, { ecmaVersion: 2022, sourceType: "module", allowReturnOutsideFunction: true, allowHashBang: true }), function (k, v) { return k === "start" || k === "end" ? undefined : v; }); } catch (e) { return null; } }
var ref = 0;
for (i = 0; acorn && i < 4000; i++) {
  t = "function f() {\n" + P(["", "   ", "\t"]) + "var a = " + tpl(2) + ";  \n" + P(["", "      "]) + "return b(" + tpl(2) + ", " + P(["/[{(]/", "/\\//g", "1 / 2", "/`/"]) + ");\n}\n";
  var a = ast(t), r = L.codeTidy(t, "javascript"); if (a === null) continue;
  n.javascript++; if (r.error) ref++;
  if (!sound(t, "javascript", r) || ast(r.text) !== a) bad.javascript = bad.javascript || t + "\n=>\n" + r.text;
}
["arduino", "st"].forEach(function (g) { ok(n[g] + " " + g + " programs made at random, standing right: none is moved or refused", n[g] > 1000 && !bad[g], bad[g]); });
if (acorn) { ok(n.javascript + " JavaScript programs of templates in templates: the parser reads the same program after Tidy", n.javascript > 1000 && !bad.javascript, bad.javascript);
  console.log("(refused though right, templates in templates: " + ref + " of " + n.javascript + ")"); }

// 4. real JavaScript: node_modules of this repository
var files = [], root = path.join(__dirname, "..", "node_modules");
(function walk(d, k) { var l; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; } l.forEach(function (e) { var p = path.join(d, e.name); if (e.isDirectory() && k < 8) walk(p, k + 1); else if (/\.js$/.test(e.name)) files.push(p); }); })(root, 0);
var real = 0, wrong = "", refused = [];
files.slice(0, 1200).forEach(function (f) {
  var t = fs.readFileSync(f, "utf8"), r, a; if (!t || t.length > 150000 || t.length / t.split("\n").length > 100) return;
  r = L.codeTidy(t, "javascript"); real++; if (r.error) refused.push(f);
  if (!sound(t, "javascript", r)) wrong = wrong || f;
  if (acorn && r.changed && (a = ast(t)) !== null && ast(r.text) !== a) wrong = wrong || "the program differs: " + f;
});
if (real) ok(real + " real files: the same program, only the ends of lines, none refused", !wrong && !refused.length, wrong || refused);

// 5. 5,000 lines
t = "void f() {\n" + "if (a) {\nb();\n}\n".repeat(1666) + "}\n"; var ms = Date.now(); r = L.codeTidy(t, "arduino"); ms = Date.now() - ms;
ok("5,000 lines in under 2 seconds", r.changed === 4998 && ms < 2000, [r.changed, ms]);

console.log("known rows, wrong today and left: " + known.length + (known.length ? "\n  " + known.join("\n  ") : ""));
if (fail) { console.log(fail + " FAILED, " + pass + " passed"); process.exit(1); }
console.log("ALL REVIEW CODELAB_TIDY 1266 CHECKS PASS (" + pass + ")");
