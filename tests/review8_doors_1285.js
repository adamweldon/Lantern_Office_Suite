// review8_doors_1285.js -- the eighth and ninth reviews of the doors, replayed. Doors lane, 2026-12-02.
// Four things were changed in the Sheets door for what the small models wrote on lantern-1.24.45 (tests/bench_1285.js):
//   A  a sort whose column is written as a cell ("by C1") is read as that column, and said;
//   B  a sort whose column is not among the cells to sort goes back with the line for this sheet, where Lantern is sure;
//   C  a cell and a number with no word before them ("C3 0.95") is "set C3 0.95";
//   D  the sentence about the empty cells under a heading goes only with a question about those cells.
// Two agents that had not seen them written tried them, each with inputs of its own, on the build before and after:
//   review 8: 865 inputs, 41 wrong, 54 debatable (tests/fixtures/review8_doors_1285.json), on the first draft;
//   review 9: 1,087 inputs, 41 wrong, 23 debatable (tests/fixtures/review9_doors_1285.json), on the build mended after 8.
// Each case holds what its reviewer saw (then) and what this Lantern gives (now, or "same"). Every input is run again
// here and must give what the fixture says; every one a reviewer called wrong is changed since, or kept below with
// its reason; every one called right that changed is a change of words only, or is listed below with its reason.
// The mends after review 9 have been tried by nobody else.
// Usage: node tests/review8_doors_1285.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
function fixture(name) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8")); }
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 2400)); } }

// a reviewer's wrong, kept as it is, each with why
var HEADROW = "as on lantern-1.24.45: a first row of the cells to sort that holds the very characters written for the column (a bin called A3) is taken for a heading. Not this change's; open";
var PLURAL = "the heading's word in the plural (costs) does not bring the sentence: costs is also what Rice now does, in a question that is not about the empty cells. Lost to being sure";
var MODELROWS = "the line handed back is the rows the model itself wrote, made whole and put under their headings. A last row among them that is a figure about the others, and that no sum shows (a mode, a pass mark, last term's), is the model's to leave out: Lantern cannot know it. Open";
var KEEP = { review8: { A27: HEADROW, A670: HEADROW, A671: HEADROW, D430: PLURAL, D836: PLURAL, D837: PLURAL, D838: PLURAL, D839: PLURAL },
  review9: { "B2-sum17-Mode": MODELROWS, "B3-sum0-Stddev": MODELROWS, "B3-sum1-Variance": MODELROWS, "B3-sum19-Share": MODELROWS, "B3-sum20-Mostcommon": MODELROWS, "B3-sum21-Middlevalue": MODELROWS, "B3-marks6-Pass": MODELROWS, "B3-marks8-Weighting": MODELROWS, "B3-marks9-Lastterm": MODELROWS } };
// a reviewer's right that gives something else now, each with why
var SAYS = "a cell of the sheet says those characters itself (a bin called C1): the line is treated as on lantern-1.24.45 and goes back (review 8 found Q2 45 typed under a heading Q2). The surer rule gives less";
var TOLD = "the top row of the cells to sort, named for the column, is sorted with the rest as before, and now said, with the line that would leave it on top (review 8: headings 2024 to 2026 sorted in and nothing said)";
var UNSURE = "no line is handed where a column of numbers has a gap in it, or the last row is the largest or the smallest of every column (review 9 found 31 summary rows sorted in by a handed line): the line goes back with its reason alone";
var STOP = "a full stop after the number is the sentence's and is dropped (review 8: C3 0.95. typed 0.95.)";
var LITTLE = "a heading that is a little word (In) names nothing by standing in a question (review 8: sort the rows in my sheet brought the sentence). Lost to being sure";
var MARKS = "quotation marks and dashes are not letters: the heading's word or the column's letter between them is found";
var CHANGED = { review8: { A23: SAYS, A24: SAYS, A25: SAYS, A669: SAYS, A673: SAYS, B153: SAYS, B154: SAYS, A38: TOLD, A44: TOLD, B177: UNSURE, C791: STOP, D809: LITTLE },
  review9: { "B-ledger-B2B5-A": UNSURE, "B2-grocHole-A2A5": UNSURE, "D3-q-colDq": MARKS } };
var COUNTS = { review8: [865, 770, 41, 54], review9: [1087, 1023, 41, 23] };

function norm(o) {
  var x = { ok: o.ok, said: o.said, cells: o.cells, gap: o.gap, threw: o.threw };
  x.problems = (o.problems || []).map(function (p) {
    p = p.replace("For the rows of the table, each kept whole, the line is:", "For those rows, each kept whole under their headings, the line is:");
    var m = /^(.*?): (.*) \(the lines after it were not tried\)$/.exec(p);
    return m && /the line is: /.test(p) ? m[1] + " (the lines after it were not tried): " + m[2] : p;
  });
  return JSON.stringify(x);
}
// 1.24.55: what the fixture says of an input is what its reviewer saw, in the words of 1.24.45. Two things were changed on purpose since,
// and the expected reply is read through them, so the reviewers' own text stays as they wrote it:
//   (2) the sort line is shown as "sort <cells> by <column letter> <smallest first or largest first>", so every send-back that quotes it ends so;
//   (4) add row / insert row are shown as "<what each cell holds, split by | >" (was "<its cells, split by | >"), so send-backs quoting them end so.
function since1255(w, c) {
  if (!w || typeof w !== "object") return w;
  var o = JSON.parse(JSON.stringify(w));
  if (!o.problems) return w;
  o.problems = o.problems.map(function (p) {
    p = p.replace(/The line: sort <cells> by <column letter>$/, "The line: sort <cells> by <column letter> <smallest first or largest first>");
    p = p.replace(/The line: add row <its cells, split by \| >$/, "The line: add row <what each cell holds, split by | >");
    p = p.replace(/The line: insert row <row number> <its cells, split by \| >$/, "The line: insert row <row number> <what each cell holds, split by | >");
    return p;
  });
  return o;
}
function key(o) { return JSON.stringify({ ok: o.ok, problems: o.problems, said: o.said, cells: o.cells || null, gap: o.gap || "", threw: o.threw }); }

B.boot(process.argv[2]).then(function (X) {
  var L = X.L, D = X.D, ds = D.get("sheet");
  function run(c) {
    var o = {};
    try {
      var th = ds.fromSpec({ title: c.title || "Sheet", rows: c.rows }), back = D.stand("sheet", th);
      try {
        var p = String(L.aiAct.prompt(c.question) || "") + "\n" + (L.chatSystem || []).map(function (f) { try { return f(c.question) || ""; } catch (e) { return ""; } }).join("\n");
        o.gap = (p.split("\n").filter(function (l) { return /nothing is typed yet/.test(l); })[0]) || "";
        if (c.reply != null) {
          var made = L.aiAct.fromReply ? L.aiAct.fromReply(c.reply, c.question) : L.aiAct.build(c.reply, c.question);
          o.ok = !!(made && made.ok); o.problems = (made && made.problems) || []; o.said = (made && made.plan && made.plan.said) || [];
          o.cells = made && made.ok && made.plan && made.plan.cells ? made.plan.cells : null;
          if (!made) o.problems = ["(no block was found in the reply)"];
        }
      } finally { back(); }
    } catch (e) { o.threw = String(e && e.message); }
    return JSON.parse(JSON.stringify(o));
  }
  ok("boot clean", X.errs.length === 0, X.errs);
  ["review8", "review9"].forEach(function (n) {
    var F = fixture(n + "_doors_1285.json"), by = { right: 0, wrong: 0, debatable: 0 }, off = [], wrongSame = [], rightChanged = [], handed = [], kept = 0, changed = 0;
    F.forEach(function (c) {
      by[c.verdict]++;
      var want = since1255(c.now === "same" ? c.then : c.now, c), got = run(c);
      if (key(got) !== key(want)) off.push([c.id, got, want]);
      var same = c.now === "same" || norm(c.then) === norm(c.now);
      if (c.verdict === "wrong") { if (KEEP[n][c.id]) kept++; else if (same) wrongSame.push(c.id); else changed++; }
      if (c.verdict === "wrong" && c.claim === "B" && !KEEP[n][c.id] && /the line is: sort/.test((got.problems || []).join(" "))) handed.push(c.id);
      if (c.verdict === "right" && !same && !CHANGED[n][c.id]) rightChanged.push(c.id);
      if (c.verdict === "right" && same && CHANGED[n][c.id]) rightChanged.push("listed, but the same: " + c.id);
    });
    ok(n + ": " + COUNTS[n][0] + " inputs; the reviewer called " + COUNTS[n][1] + " right, " + COUNTS[n][2] + " wrong and " + COUNTS[n][3] + " debatable", F.length === COUNTS[n][0] && by.right === COUNTS[n][1] && by.wrong === COUNTS[n][2] && by.debatable === COUNTS[n][3], [F.length, by]);
    ok(n + ": every input gives today what the fixture says of it", off.length === 0, off.map(function (x) { return [x[0], x[1].problems, x[2].problems]; }));
    ok(n + ": every input called wrong is changed since, or kept with its reason (" + Object.keys(KEEP[n]).length + " kept)", wrongSame.length === 0 && kept === Object.keys(KEEP[n]).length && changed + kept === COUNTS[n][2], [wrongSame, kept, changed]);
    ok(n + ": no line is handed any more in a sort the reviewer called wrong, but for the kept ones", handed.length === 0, handed);
    ok(n + ": every input called right gives what it gave then, a change of words only, or what is listed with its reason (" + Object.keys(CHANGED[n]).length + ")", rightChanged.length === 0, rightChanged);
    console.log(n + ": " + kept + " kept, " + changed + " changed since the review");
  });
  ok("no door is left with a stand-in, and Lantern made no errors", !D.list().some(function (d) { return D.thing(d); }) && X.errs.length === 0, X.errs);
  console.log(passes + fails + " checks, " + fails + " failed");
  console.log(fails ? "REVIEWS 8 AND 9 OF THE DOORS: FAILED" : "ALL DOOR REVIEW 8 AND 9 CHECKS PASS");
  process.exit(fails ? 1 : 0);
}).catch(function (e) { console.error(e); process.exit(1); });
