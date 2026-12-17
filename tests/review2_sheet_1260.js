"use strict";
// review2_sheet_1260.js -- reviewer "sheet2" (2026-12-16), the second review of order h1 (the line handed for a formula
// that names rows), replayed. Written by someone who did not write the change. 722 sheets of the reviewer's own
// (tests/fixtures/review2_1260_sheet/inputs.json, made by gen.js beside it with each outcome decided first; findings on
// the candidate in FINDINGS.md there), on src/lantern.inner.html and the untouched 1.24.59 (git lantern-1.24.59 or
// origin/lantern-1.24.59). Not in npm test: the handed line was taken out after its second review (2026-12-17,
// agent/orders/2026-12-16-rows-join/taken-out/); a new try must pass this first.
// Usage, from the repository root: node tests/review2_sheet_1260.js
// One line per wrong case; ends "ALL SHEET2 REVIEW CHECKS PASS" only when none is wrong (exit 1 otherwise).
var path = require("path"), fs = require("fs"), os = require("os"), cp = require("child_process");
var repo = path.join(__dirname, "..");
var T = require("./cards_boot.js");
var cases = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1260_sheet", "inputs.json"), "utf8"));
// the page of 1.24.59 from git, as the newest replays take it
function oldSrc() {
  var refs = ["lantern-1.24.59", "origin/lantern-1.24.59"];
  for (var i = 0; i < refs.length; i++) {
    try { var s = cp.execFileSync("git", ["-C", repo, "show", refs[i] + ":src/lantern.inner.html"], { maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString(); if (s) return s; } catch (e) { }
  }
  return "";
}
var OLD = oldSrc();
if (!OLD) { console.log("WRONG 1.24.59 is not in git here (lantern-1.24.59 or origin/lantern-1.24.59): fetch it (git fetch origin lantern-1.24.59) to compare with it"); console.log("1 WRONG"); process.exit(1); }
var OLDF = path.join(os.tmpdir(), "review2_sheet_1260_" + process.pid + ".html");
fs.writeFileSync(OLDF, OLD);
var wc = T.boot(path.join(repo, "src", "lantern.inner.html")), wb = T.boot(OLDF);
try { fs.unlinkSync(OLDF); } catch (e) { }
function block(c, rows) {
  var lines = rows.map(function (r) { return c.fmt === "md" ? "| " + r.join(" | ") + " |" : r.join(c.fmt === "tab" ? "\t" : " | "); });
  if (c.fmt === "md") lines.splice(1, 0, "|" + rows[0].map(function () { return "---"; }).join("|") + "|");
  return lines;
}
function run(L, lines) {
  try { var b = L.aiAct.find("MAKE SHEET: Test\n" + lines.join("\n") + "\nEND")[0]; var r = L.aiSheet.table(b);
    return { problems: (r.problems || []).map(String), cells: r.plan ? r.plan.cells : null, values: r.plan ? r.plan.values : null, summary: r.summary || null }; }
  catch (e) { return { problems: ["THROW " + e.message], cells: null, values: null }; }
}
var HAND = /^([A-Z]+[0-9]+) \(([\s\S]*)\) names rows, not columns: write ([A-Z]+[0-9]+) as ([\s\S]*)$/;
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function near(a, b) { if (typeof b === "number") return typeof a === "number" && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)); return String(a) === String(b); }
setTimeout(function () {
  var LC = wc.Lantern, LB = wb.Lantern, bad = 0, harm = 0, safe = 0, handedN = 0, out = [], stats = {};
  var side = 0; function wrong(kind, c, msg) { bad++; if (kind === "HARMFUL") harm++; if (kind === "SIDE") side++; console.log(kind + " " + c.id + ": " + msg); }
  cases.forEach(function (c) {
    var lines = block(c, c.rows), C = run(LC, lines), B = run(LB, lines);
    var st = stats[c.fam] = stats[c.fam] || { n: 0, handed: 0, safe: 0 }; st.n++;
    if (!same(C.cells, B.cells) || !same(C.values, B.values) || C.summary !== B.summary) wrong("DIFF", c, "table()'s cells/values/summary differ from 1.24.59");
    var hands = C.problems.map(function (p) { return HAND.exec(p); }).filter(Boolean);
    if (!hands.length) {
      if (!same(C.problems, B.problems)) wrong("DIFF", c, "no line handed but the messages differ: " + JSON.stringify(C.problems) + " vs 1.24.59 " + JSON.stringify(B.problems));
      if (c.expect === "line") { safe++; st.safe++; }
      return;
    }
    handedN++; st.handed++;
    var said = hands.map(function (h) { return h[3] + " as " + h[4]; }).join("; ");
    if (c.expect === "base") wrong("HARMFUL", c, "a line handed where none should be (" + (c.why || c.note || "") + "): " + said + "  | sheet: " + lines.join(" / "));
    if (c.expect === "line") Object.keys(c.lines).forEach(function (cell) {
      var h = hands.filter(function (x) { return x[3] === cell; })[0];
      if (h && h[4] !== c.lines[cell]) wrong("HARMFUL", c, cell + " handed " + h[4] + ", expected " + c.lines[cell]);
    });
    hands.forEach(function (h) { if (h[1] !== h[3]) wrong("HARMFUL", c, "message about " + h[1] + " names " + h[3]); if (c.expect === "line" && !(h[3] in c.lines)) wrong("HARMFUL", c, "a line for " + h[3] + " not expected: " + h[4]); });
    // the other messages: those of 1.24.59 less its "not a column" ones about the handed cells
    var handedCells = hands.map(function (h) { return h[3]; });
    var others = C.problems.filter(function (p) { return !HAND.test(p); });
    var baseOthers = B.problems.filter(function (p) { return !handedCells.some(function (x) { return p.indexOf(x + " (") === 0 && /which is not a column/.test(p); }); });
    if (B.problems.length < 6 && !same(others, baseOthers)) wrong("DIFF", c, "other messages differ: " + JSON.stringify(others) + " vs 1.24.59 " + JSON.stringify(baseOthers));
    // every handed line put back
    var rows = c.rows.map(function (r) { return r.slice(); });
    hands.forEach(function (h) { var cl = h[3].charCodeAt(0) - 65, rn = +h[3].slice(1) - 1; while (rows[rn].length <= cl) rows[rn].push(""); rows[rn][cl] = h[4]; });
    var P = run(LC, block(c, rows)), PB = run(LB, block(c, rows));
    var before = C.problems.concat(B.problems);
    var cut = C.problems.length >= 6;
    P.problems.forEach(function (p) {
      if (cut && HAND.test(p)) return;   // a line for a cell whose message was cut at six: not new
      if (handedCells.some(function (x) { return p.indexOf(x + " (") === 0; })) wrong("HARMFUL", c, "the handed line is refused: " + p + "  | " + said);
      else if (before.indexOf(p) < 0) wrong("HARMFUL", c, "a new problem once the line is written: " + p + "  | " + said);
    });
    if (!P.problems.some(function (p) { return HAND.test(p); }) && !same(P.problems, PB.problems)) wrong("DIFF", c, "the sheet with the lines in reads differently on 1.24.59: " + JSON.stringify(P.problems) + " vs " + JSON.stringify(PB.problems));
    if (c.values) handedCells.forEach(function (x) {
      if (!(x in c.values)) return;
      if (!near(P.values[x], c.values[x])) wrong("HARMFUL", c, x + " = " + JSON.stringify(P.values[x]) + " with the line " + said + ", expected " + c.values[x]);
    });
    if (c.down) Object.keys(c.down).forEach(function (x) {
      if (!near(P.values[x], c.down[x])) wrong("SIDE", c, "with the line in, " + x + " (" + P.cells[x] + ") = " + JSON.stringify(P.values[x]) + ", expected " + c.down[x] + "; problems then: " + JSON.stringify(P.problems) + "  | " + said + "  | sheet: " + lines.join(" / "));
    });
    if (c.after) out.push(c.id + " after the line: " + JSON.stringify(Object.keys(c.after).map(function (k) { return k + "=" + P.values[k] + " (was " + C.values[k] + ")"; })));
  });
  out.forEach(function (x) { console.log("note " + x); });
  console.log(JSON.stringify(stats));
  console.log(cases.length + " inputs; " + handedN + " with a line handed; " + harm + " harmful; " + side + " side effects; " + (bad - harm - side) + " other differences; " + safe + " safe misses");
  console.log(bad ? bad + " SHEET2 REVIEW PROBLEMS" : "ALL SHEET2 REVIEW CHECKS PASS");
  process.exit(bad ? 1 : 0);
}, 300);
