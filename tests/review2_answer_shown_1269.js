// review2_answer_shown_1269.js -- a second reviewer's inputs on AI_ANSWER_SHOWN (a recipe card's own ANSWER line in the
// short and library prompts), 2026-12-27. Replays tests/fixtures/review2_1269_answer_shown/inputs.json.
// Rows: prompt (which line a question gets in a mode, against the page without the module), reply (the card's line
// and its ANSWER line copied, through assist.solve), slip (what a small model may do with the new words). Known wrong
// today, by finding: A the rule's own words copied behind the line, B another sum under the shown unit, D the card's
// right line questioned for a 1 (so without the module too). missed = a true line not given: a cost, not a fault.
// Usage: node tests/review2_answer_shown_1269.js [inner source]   (or LANTERN_INNER=...)
"use strict";
var fs = require("fs"), path = require("path"), os = require("os");
var T = require("./cards_boot_1259.js");
var SRC = process.argv[2] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
var DIR = path.join(__dirname, "fixtures", "review2_1269_answer_shown");
var rows = JSON.parse(fs.readFileSync(path.join(DIR, "inputs.json"), "utf8"));
// finding A was mended by order a1c (the rule sentence now ends with its own words, not a line to copy): A 5 -> 0.
var KNOWN = { A: 0, B: 3, D: 4 }, MISSED = 374;
var LINE = { h: "ANSWER: {result} hours", m: "ANSWER: {result} minutes", s: "ANSWER: {result} seconds", d: "ANSWER: {result} days", c: "ANSWER: The cost is {result}." };
var cand = fs.readFileSync(SRC, "utf8"), MOD = /\n\/\/ MODULE: AI_ANSWER_SHOWN - START[\s\S]*?\/\/ MODULE: AI_ANSWER_SHOWN - END\n/;
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "answer-shown-r2-")), CUT = path.join(TMP, "dropped.html");
fs.writeFileSync(CUT, cand.replace(MOD, function () { return "\n"; }));
var w = T.boot(SRC), w0 = T.boot(CUT), wrong = 0, right = 0, missed = 0, known = {};
function prompt(L, r) { L.aiPrompt.setMode(r.mode); return L.assist.buildPrompt(r.q, L.assist.match(r.q)); }
function answers(p) { return p.split("\n").filter(function (l) { return /^\s*ANSWER:/.test(l); }).map(function (l) { return l.trim(); }); }
function code(p, p0) {
  var was = answers(p0), now = answers(p).filter(function (x) { var i = was.indexOf(x); if (i >= 0) { was.splice(i, 1); return false; } return true; });
  if (!now.length) return p === p0 ? "n" : "moved without a line";
  return now.map(function (x) { for (var k in LINE) if (LINE[k] === x) return k; return x; }).join("+");
}
function bad(r, got) { wrong++; console.log("FAIL " + r.id + " " + r.mode + " " + r.q + "   want " + r.expected + "   got " + JSON.stringify(got).slice(0, 300)); }
async function solve(L, r) {
  L.aiPrompt.setMode(r.mode);
  var n = 0, o = await L.assist.solve(r.q, { lookup: false, call: async function () { n++; return r.reply; } });
  var v = o.run ? o.run.value : null;
  return { asked: n > 1 || (o.flags || []).length > 0, value: v, text: L.assist.finalAnswer(r.reply.split("ANSWER: ")[1], v).text };
}
setTimeout(async function () {
  var L = w.Lantern, L0 = w0.Lantern, i, r, g, s;
  // (1.24.72) AI_CARD_FILLED stands over AI_ANSWER_SHOWN where a grammar reads the question whole: take it off to hold what is held here
  if (L.aiCardFilled) L.aiPrompt.assist = L.aiCardFilled.plain; if (L0.aiCardFilled) L0.aiPrompt.assist = L0.aiCardFilled.plain;
  if (!MOD.test(cand)) { wrong++; console.log("FAIL the module is not in the page"); }
  for (i = 0; i < rows.length; i++) {
    r = rows[i];
    if (r.kind === "prompt") {
      g = code(prompt(L, r), prompt(L0, r));
      if (g === r.expected || (r.expected === "T" && /^[hms]$/.test(g))) { if (r.verdict === "missed") console.log("mended " + r.id + " " + r.q); right++; }
      else if (g === "n" && r.verdict === "missed") missed++;
      else bad(r, g);
      continue;
    }
    if (r.finding === "A") { s = { ok: prompt(L, r).indexOf("ANSWER line, {result} left as it is") < 0 }; }
    else {
      s = await solve(L, r);
      s.ok = r.kind === "slip" ? s.asked : !s.asked && Math.abs(s.value - r.expected) <= 1e-6 * r.expected && !/[{}?]/.test(s.text);
    }
    if (s.ok) { right++; if (r.finding) console.log("mended " + r.id + " finding " + r.finding); }
    else if (r.finding) known[r.finding] = (known[r.finding] || 0) + 1;
    else bad(r, s);
  }
  console.log(rows.length + " inputs: " + right + " right, " + missed + " true lines not given, known wrong " + JSON.stringify(known) + ", " + wrong + " wrong");
  Object.keys(KNOWN).forEach(function (k) { if ((known[k] || 0) !== KNOWN[k]) { wrong++; console.log("FAIL finding " + k + ": " + (known[k] || 0) + " rows, " + KNOWN[k] + " when written (fewer: mended, change the count)"); } });
  if (missed !== MISSED) { wrong++; console.log("FAIL " + missed + " true lines not given, " + MISSED + " when written"); }
  fs.unlinkSync(CUT); fs.rmdirSync(TMP);
  if (!wrong) console.log("ALL REVIEW2 ANSWER SHOWN 1269 CHECKS PASS");
  process.exit(wrong ? 1 : 0);
}, 500);
