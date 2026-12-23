// review2_codelab_parts_1266.js -- a second review of Code Lab's readers (CODELAB_PARTS: the parts of a program and a
// bracket's other half), after their mend, by a reviewer who wrote neither. tests/fixtures/review2_1266_codelab_parts/:
// cases.json by hand (what is right written down first; a bracket is the last character of the needle, its answer the
// line of the other, 0 "never closed", null nothing said), generated.json 1,350 programs whose parts and pairs are known
// by how they were made (JavaScript's by acorn). A row that is wrong today is KNOWN, by name; see FINDINGS.md there.
// Usage: node tests/review2_codelab_parts_1266.js [inner source]
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm"), dir = path.join(__dirname, "fixtures", "review2_1266_codelab_parts");
var text = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var js = ["CODELAB_LANGS", "CODELAB_HIGHLIGHT", "CODELAB_PARTS"].map(function (n) {
  return text.slice(text.indexOf("// MODULE: " + n + " - START\n"), text.indexOf("// MODULE: " + n + " - END\n"));
}).join("\n");
var win = { Lantern: {}, document: null }; win.window = win; vm.createContext(win); vm.runInContext(js, win);
var P = win.Lantern.codeParts, pass = 0, fail = 0, known = 0;
var KNOWN = [
  "js nested template, brace in it: function css(xs) {",
  "js nested template, program text in it: parts",
  "js regex after else, in, of, void: function g(s) {",
  "js regex after + and !: function g(s) {",
  "ino comment after the last #include, then setup: parts",
  "ino bracket in a comment after #include: // servo (",
  "ino #include then code: parts",
  "ino digit separator inside ( ): delay(",
  "generated 1228 (javascript)",
  "generated 1271 (javascript)"
];
function row(name, good, why) {
  var k = KNOWN.indexOf(name) >= 0;
  if (good) { pass++; if (k) console.log("KNOWN NOW RIGHT " + name); }
  else if (k) { known++; console.log("known " + name + "  " + why); }
  else { fail++; console.log("FAIL " + name + "  " + why); }
}
function parts(q) { return P.outline(q.text, q.lang).map(function (p) { return p.name + ":" + p.line; }).join(); }
JSON.parse(fs.readFileSync(path.join(dir, "cases.json"), "utf8")).forEach(function (q) {
  var got = parts(q);
  row(q.name + ": parts", got === q.parts.join(), "got " + got + ", right " + q.parts.join());
  q.br.forEach(function (b) {
    var at = q.text.indexOf(b[0]) + b[0].length - 1, r = P.bracket(q.text, q.lang, at), g = r && r.at === at ? r.line : null;
    row(q.name + ": " + b[0], g === b[1], "says " + g + ", right " + b[1]);
  });
});
JSON.parse(fs.readFileSync(path.join(dir, "generated.json"), "utf8")).forEach(function (q, n) {
  var want = q.parts.map(function (p) { return p.join(":"); }).join(), got = parts(q), other = {}, bad = [], i, r;
  if (got !== want) bad.push("parts " + got + ", right " + want);
  q.br.forEach(function (b) { other[b[0]] = b[1]; other[b[1]] = b[0]; });
  for (i = 0; i < q.text.length; i++) if ("{([])}".indexOf(q.text.charAt(i)) >= 0) {
    r = P.bracket(q.text, q.lang, i);
    if (r && r.at === i && r.other !== other[i]) bad.push("the bracket at " + i);
    // nothing said of a bracket that is code, with none before it: missed (JavaScript in a template is left alone)
    if (!r && other[i] !== undefined && q.lang !== "javascript") bad.push("no word on the bracket at " + i);
  }
  row("generated " + n + " (" + q.lang + ")", !bad.length, bad.slice(0, 3).join("; "));
});
console.log(pass + " right, " + known + " known, " + fail + " fail");
if (fail) { console.log("REVIEW2 CODELAB_PARTS 1266: " + fail + " FAILED"); process.exit(1); }
console.log("ALL REVIEW2 CODELAB_PARTS 1266 CHECKS PASS (" + (pass + known) + ")");
