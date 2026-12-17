// review_sheet_1260.js -- reviewer "sheet" (2026-12-16), replayed: order h1, the line handed for a total that names
// rows. Written by someone who did not write the change. 545 sheets of the reviewer's own
// (tests/fixtures/review_1260_sheet/inputs.json: gen.js beside it writes inputs_raw.json, and --record adds the problems
// the untouched 1.24.59 gives each; findings on the candidate in FINDINGS.md there). Every line handed is put back and
// the sheet made again: it must be accepted with the reviewer's value; every other message as on 1.24.59.
//   node tests/review_sheet_1260.js            the replay, from the repository root, on src/lantern.inner.html
//   node tests/review_sheet_1260.js --record   re-adds 1.24.59's problems to inputs.json (the page of git
//                                              lantern-1.24.59 or origin/lantern-1.24.59; done once, the baseline)
// One line per wrong case; ends "ALL SHEET REVIEW CHECKS PASS" only when none is wrong (exit 1 otherwise).
"use strict";
var fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
var HERE = path.join(__dirname, "fixtures", "review_1260_sheet");
var rec = process.argv.indexOf("--record") >= 0;
var repo = path.join(__dirname, "..");
function oldSrc() {
  var refs = ["lantern-1.24.59", "origin/lantern-1.24.59"];
  for (var i = 0; i < refs.length; i++) {
    try { var s = cp.execFileSync("git", ["-C", repo, "show", refs[i] + ":src/lantern.inner.html"], { maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString(); if (s) return s; } catch (e) { }
  }
  return "";
}
var src = path.join(repo, "src", "lantern.inner.html");
if (rec) {
  var OLD = oldSrc();
  if (!OLD) { console.log("1.24.59 is not in git here (lantern-1.24.59 or origin/lantern-1.24.59): fetch it (git fetch origin lantern-1.24.59) to record"); process.exit(1); }
  src = path.join(os.tmpdir(), "review_sheet_1260_" + process.pid + ".html"); fs.writeFileSync(src, OLD);
}
var JSDOM = require("jsdom").JSDOM;
var VirtualConsole = require("jsdom").VirtualConsole;
function boot(file) {
  var inner = fs.readFileSync(file, "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new VirtualConsole(); vc.on("jsdomError", function () {});
  var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window; w.HTMLCanvasElement.prototype.getContext = function () { return null; }; w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
  w.eval(js); return w;
}
var w = boot(src);
if (rec) { try { fs.unlinkSync(src); } catch (e) { } }
setTimeout(function () {
  var L = w.Lantern;
  function made(rows) {
    try { var b = L.aiAct.find("MAKE SHEET: Test\n" + rows.join("\n") + "\nEND")[0]; var r = L.aiSheet.table(b); return { problems: (r.problems || []).map(String), values: r.plan ? r.plan.values : null }; }
    catch (e) { return { problems: ["THROW " + e.message], values: null }; }
  }
  if (rec) {
    var raw = JSON.parse(fs.readFileSync(path.join(HERE, "inputs_raw.json"), "utf8"));
    raw.forEach(function (c) { c.base = made(c.rows).problems; });
    fs.writeFileSync(path.join(HERE, "inputs.json"), JSON.stringify(raw, null, 1));
    console.log("recorded " + raw.length); process.exit(0);
  }
  var cases = JSON.parse(fs.readFileSync(path.join(HERE, "inputs.json"), "utf8"));
  var wrong = 0, stats = { line_ok: 0, safe_miss: 0, base_ok: 0, either_line: 0, either_base: 0 };
  function bad(c, why, info) { wrong++; console.log("WRONG " + c.id + " [" + c.expect + " " + c.tags.join(",") + "] " + why + "\n   rows: " + JSON.stringify(c.rows) + "\n   " + JSON.stringify(info)); }
  function putRows(rows0, cell, line) {
    var col = cell.charCodeAt(0) - 65, r = parseInt(cell.slice(1), 10) - 1, rows = rows0.slice(), cells = rows[r].split(" | ");
    cells[col] = line; rows[r] = cells.join(" | "); return rows;
  }
  function putBack(c, line) {
    var col = c.cell.charCodeAt(0) - 65, r = parseInt(c.cell.slice(1), 10) - 1, rows = c.rows.slice(), cells = rows[r].split(" | ");
    cells[col] = line; rows[r] = cells.join(" | "); return made(rows);
  }
  cases.forEach(function (c) {
    var got = made(c.rows).problems;
    var handsAll = got.filter(function (x) { return /\bwrite [A-Z]+\d+ as =/.test(x) && /names rows, not columns/.test(x); });
    var hands = handsAll.filter(function (x) { return x.indexOf(c.cell + " (") === 0; });
    var otherCells = handsAll.filter(function (x) { return hands.indexOf(x) < 0; }).map(function (x) { return x.split(" ")[0]; });
    var same = JSON.stringify(got) === JSON.stringify(c.base);
    // any line handed: put it back, it must be accepted and give my value
    var handOk = null;
    hands.forEach(function (h) {
      var m = /write ([A-Z]+\d+) as (=[\s\S]*)$/.exec(h), rowsB = c.rows;
      handsAll.forEach(function (h2) { var m2 = /write ([A-Z]+\d+) as (=[\s\S]*)$/.exec(h2); if (m2[1] !== m[1]) rowsB = putRows(rowsB, m2[1], m2[2]); });
      var r2 = putBack({ cell: m[1], rows: rowsB }, m[2]);
      var about = r2.problems.filter(function (x) { return x.indexOf(m[1] + " ") === 0; });
      var v = r2.values ? r2.values[m[1]] : undefined;
      var valOk = c.value === "text" ? true : (typeof c.value === "number" && Math.abs(Number(v) - c.value) <= 1e-9 * Math.max(1, Math.abs(c.value)));
      handOk = { line: m[2], cell: m[1], refused: about, value: v, mine: c.value, ok: !about.length && valOk && c.expect !== "base" && m[2] === c.line && m[1] === c.cell };
    });
    if (c.expect === "base") {
      if (!same) return bad(c, hands.length ? "a line handed where none should be" : "a message changed from 1.24.59", { got: got, base: c.base, handed: handOk });
      stats.base_ok++; return;
    }
    if (!hands.length) {
      if (same) { if (c.expect === "line") stats.safe_miss++; else stats.either_base++; return; }
      return bad(c, "no line, and the messages changed from 1.24.59", { got: got, base: c.base });
    }
    if (hands.length > 1) return bad(c, "more than one line", got);
    if (!handOk.ok) return bad(c, "the handed line is wrong (mine: " + c.cell + " as " + c.line + " = " + c.value + ")", handOk);
    // the rest as on 1.24.59, less the 'not a column' problems about this cell
    var rest = c.base.filter(function (x) { return !([c.cell].concat(otherCells).some(function (cc) { return x.indexOf(cc + " (") === 0; }) && /which is not a column/.test(x)); });
    var gotRest = got.filter(function (x) { return handsAll.indexOf(x) < 0; });
    if (JSON.stringify(rest) !== JSON.stringify(gotRest)) return bad(c, "other problems changed", { got: got, base: c.base });
    if (got.some(function (x) { return x.indexOf(c.cell + " (") === 0 && /not a column/.test(x); })) return bad(c, "still 'not a column'", got);
    if (c.expect === "line") stats.line_ok++; else stats.either_line++;
  });
  console.log(cases.length + " cases; " + JSON.stringify(stats));
  console.log(wrong ? wrong + " WRONG" : "ALL SHEET REVIEW CHECKS PASS");
  process.exit(wrong ? 1 : 0);
}, 300);
