// review_card_filled_1272.js -- the review of order h1 of 2026-12-31 (AI_CARD_READ, AI_CARD_FILLED), replayed: a reviewer's own
// questions, each answer worked from the numbers put into it (tests/fixtures/review_1272_card_filled/; FINDINGS.md says what
// each letter is). Right rows are held. A row known wrong is listed by its letter: it may be mended, it does not fail.
//   N  a line, where given, gives the reviewer's number and unit; right rows that are read today stay read
//   X  no line for a question that asks something else     P  prompts that must not move
//   S  the two lines copied, through Lantern.assist.solve   V  other ways to copy them     D  droppable
// Usage: node tests/review_card_filled_1272.js [candidate inner source]
"use strict";
var fs = require("fs"), os = require("os"), path = require("path"), T = require("./cards_boot_1259.js");
var SRC = process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), DIR = path.join(__dirname, "fixtures", "review_1272_card_filled");
var page = fs.readFileSync(SRC, "utf8"), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "rev-card-filled-"));
var rows = JSON.parse(fs.readFileSync(path.join(DIR, "inputs.json"), "utf8")), others = JSON.parse(fs.readFileSync(path.join(DIR, "others.json"), "utf8"));
var MODES = ["short", "library", "full"], held = 0, fails = 0, known = {};
function ok(good, name, info) { if (good) { held++; return; } fails++; console.log("FAIL " + name + "   " + JSON.stringify(info).slice(0, 600)); }
function wrong(letter, q) { (known[letter] = known[letter] || []).push(q); }
function near(a, b) { return typeof a === "number" && Math.abs(a - b) <= 1e-9 * Math.abs(b); }
function without(name) {
  var re = new RegExp("\\n// MODULE: " + name + " - START[\\s\\S]*?// MODULE: " + name + " - END\\n"), f = path.join(TMP, name + ".html");
  ok(re.test(page), "the module is there: " + name, SRC);
  fs.writeFileSync(f, page.replace(re, function () { return "\n"; }));
  return f;
}
function prompt(L, q, mode) { L.aiPrompt.setMode(mode); return L.assist.buildPrompt(q, L.assist.match(q)); }
function two(text) { return text.split("\n").slice(-2); }
function shown(L, o) { return L.assist.finalAnswer(o.parsed.answer, o.run.value, o.run.steps).text; }
function ask(L, q, reply) { return L.assist.solve(q, { lookup: false, call: async function (m) { return reply(String(m[0].content)); } }); }
// the reply as written, or as Lantern reads it first (Lantern.aiRead), is not told apart here: solve is given it as it is
var WAYS = {
  fence: function (a) { return "```\n" + a.join("\n") + "\n```"; },
  swapped: function (a) { return a[1] + "\n" + a[0]; },
  twice: function (a) { return a.concat(a).join("\n"); },
  "the whole prompt": function (a, t) { return t; },
  "the last five lines": function (a, t) { return t.split("\n").slice(-5).join("\n"); }
};
var w = T.boot(SRC), wf = T.boot(without("AI_CARD_FILLED")), wr = T.boot(without("AI_CARD_READ"));
setTimeout(async function () {
  var L = w.Lantern, F = wf.Lantern, R = wr.Lantern, i, x, g, o, text, num, n = { lines: 0 }, k, kinds = {};
  if (!L.aiCardRead || !L.aiCardFilled) { console.log("FAIL Lantern.aiCardRead or Lantern.aiCardFilled is not in " + SRC); process.exit(1); }
  for (i = 0; i < rows.length; i++) {
    x = rows[i]; g = L.aiCardRead.read(x.q);
    MODES.forEach(function (m) {
      var is = prompt(L, x.q, m), base = prompt(F, x.q, m);
      ok((is !== base) === (!!g && m !== "full"), "P " + m + ": " + x.q, !!g);
      if (i % 5 === 0) ok(prompt(R, x.q, m) === base, "D without AI_CARD_READ, " + m + ": " + x.q);
    });
    if (x.set === "near") {
      if (!g) held++;
      else if (/somebody else/.test(x.why)) wrong("A", x.q);
      else ok(false, "X a line for what is not the grammar's question: " + x.q, g);
      continue;
    }
    // (no line for a question with a bare 1 is finding B's cut, and as good)
    if (!g) { ok(x.set === "odd" || /(?:^|[^\d.])1(?![\d.])/.test(x.q), "N a plain question no longer read: " + x.q); continue; }
    n.lines++;
    ok(x.answer !== null && near(g.value, x.answer) && near(L.assist.run(g.line).value, x.answer), "N the number: " + x.q, [x.answer, g]);
    ok(x.unit === "days" || /^(?:hours|minutes|seconds)$/.test(x.unit) ? g.say === "{result} " + x.unit || (near(x.answer, 1) && g.say === "{result} " + x.unit.slice(0, -1)) : g.say === "The cost is {result}." || g.say === "The cost is {result} " + x.unit + ".", "N the unit: " + x.q, [x.unit, g.say]);
    text = prompt(L, x.q, "short");
    var f = L.assist.fmtResult(g.value);
    ok(two(text).join("\n") === g.line + "\nANSWER: " + (/^[\d.]+$/.test(f) ? g.say.split("{result}").join(f) : g.say) && !/\{(?!result\})|->/.test(text), "S the prompt's end: " + x.q, two(text));
    o = await ask(L, x.q, function (t) { return two(t).join("\n"); });
    num = parseFloat(shown(L, o).replace(/^The cost is |\.$/g, ""));
    ok(near(o.run.value, x.answer) && Math.abs(num - x.answer) <= 5.1e-5 * x.answer, "S the number a person reads: " + x.q, [x.answer, shown(L, o)]);
    if (o.rounds !== 1 || o.flags.length) { if (/(?:^|[^\d.])1(?![\d.])/.test(g.line) && /by 1, which changes nothing/.test(o.flags[0])) wrong("B", x.q); else ok(false, "S questioned: " + x.q, [o.rounds, o.flags]); }
    else {
      held++;
      // other ways to copy: five questions of each kind
      kinds[x.kind] = (kinds[x.kind] || 0) + 1;
      if (kinds[x.kind] <= 5) for (k in WAYS) { o = await ask(L, x.q, function (t) { return WAYS[k](two(t), t); }); ok(o.rounds === 1 && !o.flags.length && near(o.run.value, x.answer), "V " + k + ": " + x.q, [o.rounds, o.flags, o.run.value]); }
    }
    if (/^The cost/.test(g.say) && Math.abs(num - x.answer) >= 0.01) wrong("C", x.q);
    if (g.say === "The cost is {result}." && /, in [a-z]+\?$/.test(x.q)) wrong("D", x.q);
    if (near(g.value, 1) && / (?:hours|minutes|seconds|days)$/.test(g.say)) wrong("E", x.q);
  }
  others.forEach(function (q) { ok(L.aiCardRead.read(q) === null, "X " + q); MODES.forEach(function (m) { var b = prompt(F, q, m); ok(prompt(L, q, m) === b && prompt(R, q, m) === b, "P " + m + ": " + q); }); });
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(rows.length + " questions and " + others.length + " of other kinds; " + n.lines + " right questions given a line");
  ["A", "B", "C", "D", "E"].forEach(function (a) { console.log("known wrong, finding " + a + ": " + (known[a] || []).length + (known[a] ? "   e.g. " + JSON.stringify(known[a][0]) : "")); });
  if (!fails) console.log("ALL REVIEW CARD FILLED CHECKS PASS (" + held + ")");
  else console.log(fails + " failed, " + held + " held");
  process.exit(fails ? 1 : 0);
}, 300);
