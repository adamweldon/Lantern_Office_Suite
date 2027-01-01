// review_answer_shown_1269.js -- a reviewer's questions on the ANSWER line a recipe card shows (AI_ANSWER_SHOWN), 2026-12-27.
// Replays tests/fixtures/review_1269_answer_shown/inputs.json, re-recorded after order a1b cut the rule to cards a closed
// grammar read whole. A row with a finding's letter (A to H, FINDINGS.md) was a false line or a part fit: it must show NO
// line. "silent" rows had a true line to show and show none: a cost, counted.
// Usage: node tests/review_answer_shown_1269.js [inner source]   (or LANTERN_INNER=...)
"use strict";
var fs = require("fs"), os = require("os"), path = require("path"), T = require("./cards_boot_1259.js");
var SRC = process.argv[2] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
var rows = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1269_answer_shown", "inputs.json"), "utf8"));
var SILENT = 194; // true lines not given: the known cost of the narrow rule
var page = fs.readFileSync(SRC, "utf8"), MOD = /\n\/\/ MODULE: AI_ANSWER_SHOWN - START[\s\S]*?\/\/ MODULE: AI_ANSWER_SHOWN - END\n/;
var bad = 0, n = { right: 0, silent: 0, wrong: 0 }, want = { right: 0, silent: 0, wrong: 0 }, found = {}, faults = [];
function ok(name, good, info) { if (!good) bad++; console.log((good ? "ok   " : "FAIL ") + name + (good || info === undefined ? "" : "   got: " + JSON.stringify(info).slice(0, 900))); }
function prompt(L, q, mode) { try { L.aiPrompt.setMode(mode); return L.assist.buildPrompt(q, L.assist.match(q)); } catch (e) { return "THROW " + e.message; } }
function shown(p) {
  var at = p.indexOf("\nRECIPE");
  return at < 0 ? [] : p.slice(at).split("\n\nQUESTION: ")[0].split("\n").filter(function (l) { return /^\s*ANSWER:/.test(l); }).map(function (l) { return l.trim(); });
}
ok("the module is in the page", MOD.test(page));
var tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "review-answer-")), "dropped.html");
fs.writeFileSync(tmp, page.replace(MOD, function () { return "\n"; }));
var w = T.boot(SRC), w0 = T.boot(tmp);
setTimeout(function () {
  var L = w.Lantern, L0 = w0.Lantern, moved = [], full = [], differ = [], after = [], digit = [];
  // (1.24.72) AI_CARD_FILLED stands over AI_ANSWER_SHOWN where a grammar reads the question whole: take it off to hold what is held here
  if (L.aiCardFilled) L.aiPrompt.assist = L.aiCardFilled.plain; if (L0.aiCardFilled) L0.aiPrompt.assist = L0.aiCardFilled.plain;
  rows.forEach(function (r) {
    var s = prompt(L, r.question, "short"), l = prompt(L, r.question, "library"), got = shown(s), same = JSON.stringify(got) === JSON.stringify(r.got), v;
    want[r.verdict]++;
    if (JSON.stringify(got) !== JSON.stringify(shown(l))) differ.push(r.id);
    if (prompt(L, r.question, "full") !== prompt(L0, r.question, "full")) full.push(r.id);
    if (!got.length && (s !== prompt(L0, r.question, "short") || l !== prompt(L0, r.question, "library"))) moved.push(r.id);
    if (got.some(function (x) { return /[0-9]/.test(x); })) digit.push(r.id);
    if (got.length && /\n\s*ANSWER:[^\n]*\n(?!- |\nQUESTION: )/.test(s.slice(0, s.indexOf("\n\nQUESTION: ") + 12))) after.push(r.id);
    v = r.expected === "none" ? (got.length ? "wrong" : "right") : !got.length ? "silent" : same ? "right" : "wrong";
    n[v]++;
    if (r.finding && got.length) found[r.finding] = (found[r.finding] || 0) + 1;
    if (r.verdict !== v || !same) faults.push([r.id, r.verdict + " -> " + v, r.question, got]);
  });
  var known = {}; rows.forEach(function (r) { if (r.finding) known[r.finding] = (known[r.finding] || 0) + 1; });
  Object.keys(known).sort().forEach(function (k) { ok("finding " + k + ": no false line still shown (" + known[k] + " rows)", !found[k], found[k]); });
  ok(n.silent + " silent, a true line missed (known cost: " + SILENT + ")", n.silent === SILENT, n.silent);
  ok("no right row has turned wrong", !faults.some(function (f) { return /^(?:right|silent) -> wrong/.test(f[1]); }), faults);
  ok("the counts: " + JSON.stringify(n) + ", wrong by finding " + Object.keys(known).sort().map(function (k) { return k + " " + (found[k] || 0) + "/" + known[k]; }).join(", "), !faults.length, faults);
  ok("the full prompt never moves (" + rows.length + " questions)", !full.length, full);
  ok("a prompt with no line shown is the prompt without the module", !moved.length, moved);
  ok("short and library show the same lines", !differ.length, differ);
  ok("no number in a line, nothing after it", !digit.length && !after.length, [digit, after]);
  console.log(bad ? bad + " FAILED" : "ALL REVIEW ANSWER SHOWN 1269 CHECKS PASS");
  process.exit(bad ? 1 : 0);
}, 300);
