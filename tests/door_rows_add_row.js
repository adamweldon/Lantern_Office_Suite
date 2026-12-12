// door_rows_add_row.js -- order d4 of the edit rows (2026-12-11, agent/orders/2026-12-11-cache-edit-rows/s2-edit-rows.md):
// a new row's cells are shown as what they hold. ROUND 3 (round3-taken-out.md, t4): the reading of a cell name written
// in front of a new row ("add row A7 | Femi | 81 | 64") is TAKEN OUT: 27 values were wrongly taken off in the second
// review. Such a line is typed as written, exactly as 1.24.54 did. So the bench row below STILL FAILS ("A7 would hold
// A7, not Femi"); the only change from 1.24.54 is the two shown lines.
// The row (tests/fixtures/bench_run_1.24.54_9b_doors.json, set B): "Add a new pupil to the bottom of my sheet: Femi,
// with 81 in Maths and 64 in English." Shown "add row <its cells, split by | >", the 9B wrote
//     add row A7 | Femi | 81 | 64
// and Lantern typed "A7" into A7 and Femi, 81, 64 one column over (64 under Total).
// A7 is the cell the new row starts in: what else can it be? A value of the sheet that looks like a cell's name (a
// bin called A7, a heading Q2, an M8 nut: review 8 of the doors). So it is read only on a sheet where no cell holds
// such a value; else the line is typed as written, as today. Round 2 (after review): only the name alone before the
// first |, unquoted, and only when the question holds no cell-like name (seat A2, paper A4, road A40); the send-back
// for another row's cell is taken out, and such a line is typed as written, as 1.24.54 did.
// What is NOT here: a model's reply to the new prompt.
// Usage: node tests/door_rows_add_row.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "bench_run_1.24.54_9b_doors.json"), "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 1500)); } }

B.boot(process.argv[2]).then(function (X) {
  var L = X.L, D = X.D, act = L.aiAct, ds = D.get("sheet");
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b")).filter(function (q) { return /^door-/.test(q.id); });
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  function setup(it) { var us = (L.aiBenchSetup || []).map(function (f) { return f(it); }).filter(function (u) { return typeof u === "function"; }); return function () { us.forEach(function (u) { u(); }); }; }
  function try1(id, reply) {
    var it = item(id), u = setup(it), made = null, g;
    try { made = act.fromReply ? act.fromReply(reply, it.q) : act.build(reply, it.q); g = L.aiBench.grade(it, reply, { made: made }); } catch (e) { g = { pass: false, why: "threw " + e.message }; }
    u();
    return { pass: !!g.pass, why: String(g.why || ""), problems: (made && made.problems) || [], said: (made && made.plan && made.plan.said) || [] };
  }
  // a sheet of the test's own: what the block leaves in its cells
  function onSheet(rows, q, lines) {
    var back = D.stand("sheet", ds.fromSpec({ title: "Mine", rows: rows })), made = null, cells = null;
    try { made = act.build("MAKE SHEET EDIT: Mine\n" + lines.join("\n") + "\nEND", q); cells = made && made.plan ? made.plan.cells || null : null; } finally { back(); }
    return { problems: (made && made.problems) || [], said: (made && made.plan && made.plan.said) || [], cells: cells };
  }
  function prompt(id) { var it = item(id), u = setup(it), p = act.prompt(it.q); u(); return String(p); }
  function blk(lines) { return "MAKE SHEET EDIT: Class marks\n" + lines.join("\n") + "\nEND"; }
  var row = FX.rows.filter(function (r) { return r.id === "door-sheet-add-row-b"; })[0];
  var MARKS = item("door-sheet-add-row-b").open.spec.rows, QA = "Add a new pupil to the bottom of my sheet: Femi, with 81 in Maths and 64 in English.";

  ok("boot clean; the row as the 9B wrote it", X.errs.length === 0 && /\nadd row A7 \| Femi \| 81 \| 64\n/.test(row.reply) && row.why === "A7 would hold A7, not Femi", X.errs);
  ok("...and what it was shown: add row <its cells, split by | >", /add row <its cells, split by \| >/.test(FX.prompts[row.time.rounds[0].prompt]));

  // ---- what is shown --------------------------------------------------------------------------------------------
  var p = prompt("door-sheet-add-row-b");
  ok("add row is shown as add row <what each cell holds, split by | >", p.indexOf("\nadd row <what each cell holds, split by | >\n") >= 0 && p.indexOf("<its cells, split by | >") < 0, p.slice(p.indexOf("Each change is"), p.indexOf("Each change is") + 500));
  ok("...and insert row, where it is listed, the same way", p.indexOf("insert row <row number> <what each cell holds, split by | >") >= 0, p.slice(p.indexOf("Lantern can also carry out"), p.indexOf("Lantern can also carry out") + 400));

  // ---- the row's reply --------------------------------------------------------------------------------------------
  // round 3: the 9B's `add row A7 | Femi | 81 | 64` types A7 into A7 again, as 1.24.54: the row still fails, and that is known
  var r = try1("door-sheet-add-row-b", row.reply);
  ok("the 9B's reply is typed as written (A7 in A7, Femi in B7): the bench row still fails, as 1.24.54", !r.pass && r.problems.length === 0 &&
    r.said[0] === "Put a new row in row 7: A7 A7 | B7 Femi | C7 81 | D7 64." && !/did not type it/.test(r.said.join(" ")), r);
  // round 3: no case is read now: every name in front is typed as written, as 1.24.54 did
  [["add row A7: Femi | 81 | 64", "a colon after the name", "Put a new row in row 7: A7 A7: Femi | B7 81 | C7 64."],
   ["add row A7 Femi | 81 | 64", "a space after the name", "Put a new row in row 7: A7 A7 Femi | B7 81 | C7 64."],
   ["add row A7 = Femi | 81 | 64", "an = after the name", null],
   ["add row A7:C7 | Femi | 81 | 64", "the new row's cells as a range", "Put a new row in row 7: A7 A7:C7 | B7 Femi | C7 81 | D7 64."],
   ["add row A8 | Femi | 81 | 64", "the name of another row's cell (no longer sent back)", "Put a new row in row 7: A7 A8 | B7 Femi | C7 81 | D7 64."],
   ["add row \x22A7\x22 | Femi | 81 | 64", "the name in quotation marks", "Put a new row in row 7: A7 A7 | B7 Femi | C7 81 | D7 64."]].forEach(function (c) {
    var t = try1("door-sheet-add-row-b", blk([c[0]]));
    ok("typed as written, as 1.24.54, with " + c[1] + ": " + c[0], t.problems.length === 0 && !/did not type it/.test(t.said.join(" ")) && (c[2] === null || t.said[0] === c[2]), t);
  });
  var ti = try1("door-sheet-add-row-b", blk(["insert row 7 A7 | Femi | 81 | 64"]));
  ok("round 3: insert row 7 with A7 in front: typed as written, as 1.24.54", ti.problems.length === 0 && !/did not type it/.test(ti.said.join(" ")) && /A7 \| B\d+ Femi/.test(ti.said[0]), ti);

  // ---- what must NOT change -------------------------------------------------------------------------------------
  function same(name, a, b) { ok(name, JSON.stringify(a) === JSON.stringify(b), [a, b]); }
  var plain = try1("door-sheet-add-row-b", blk(["add row Femi | 81 | 64"]));
  ok("add row Femi | 81 | 64 passes as before, nothing more said", plain.pass && plain.said[0] === "Put a new row in row 7: A7 Femi | B7 81 | C7 64.", plain);
  // sheets whose cells hold values like a cell's name: typed as written, as today
  var BINS = [["Bin", "Item", "Qty"], ["A4", "bolts", 30], ["A5", "nuts", 40], ["A6", "washers", 25]];
  var tb = onSheet(BINS, "Add a row to my sheet: bin A5 holds 12 screws.", ["add row A5 | screws | 12"]);
  ok("a parts sheet with bins A4 to A6: add row A5 | screws | 12 is typed as written (A5 is a bin)", tb.problems.length === 0 && tb.said[0] === "Put a new row in row 5: A5 A5 | B5 screws | C5 12.", tb);
  var tb2 = onSheet(BINS, "Add a row to my sheet: bin A5 holds 12 screws.", ["add row A8 | screws | 12"]);
  ok("...and the name of another row's cell is typed too, not sent back, on such a sheet", tb2.problems.length === 0 && /^Put a new row in row 5: A5 A8 \| B5 screws \| C5 12\.$/.test(tb2.said[0]), tb2);
  var NUTS = [["Part", "Qty"], ["M8 nut", 40], ["M6 bolt", 12]];
  var tn = onSheet(NUTS, "Add a row to my sheet: 20 M10 washers.", ["add row A4 M10 washer | 20"]);
  ok("a sheet of M8 nuts: add row A4 M10 washer | 20 is typed as written", tn.problems.length === 0 && /^Put a new row in row 4: A4 A4 M10 washer \| B4 20\.$/.test(tn.said[0]), tn);
  var QS = [["Name", "Q1", "Q2"], ["Ann", 3, 4]];
  var tq = onSheet(QS, "Add Bo to my sheet with 5 and 6.", ["add row A3 | Bo | 5 | 6"]);
  ok("headings Q1 and Q2 (values like a cell's name): typed as written", tq.problems.length === 0 && /^Put a new row in row 3: A3 A3 \|/.test(tq.said[0]), tq);
  // round 2: a question that names a cell, or no question at all: typed as written
  var SEATS = [["Seat", "Guest"]];
  var ts = onSheet(SEATS, "Put Mrs Okafor in seat A2", ["add row A2 | Mrs Okafor"]);
  ok("a question that names the cell (seat A2): add row A2 | Mrs Okafor is typed as written", ts.problems.length === 0 && ts.said[0] === "Put a new row in row 2: A2 A2 | B2 Mrs Okafor.", ts);
  var MK = [["Name", "Maths", "English"], ["Ann", 70, 65]];
  var tz = onSheet(MK, "", ["add row A3 | Femi | 81 | 64"]);
  ok("no question: nothing is taken off", tz.problems.length === 0 && tz.said[0] === "Put a new row in row 3: A3 A3 | B3 Femi | C3 81 | D3 64.", tz);
  // Apply runs the lines without the question: it must do what the copy did
  var backA = D.stand("sheet", ds.fromSpec({ title: "Mine", rows: MK })), mA = act.build("MAKE SHEET EDIT: Mine\nadd row A3 | Femi | 81 | 64\nEND", QA), stA = mA.tryApply(), nowA = D.thing(ds), cA = (nowA && nowA.doc ? nowA.doc : nowA || {}).cells || {};
  backA();
  ok("round 3: the bench question's line is typed as written, and Apply puts the same: A3 A3, B3 Femi, C3 81, D3 64", !/did not type it/.test(mA.plan.said.join(" ")) && stA.done && cA.A3 === "A3" && cA.B3 === "Femi" && cA.C3 === "81" && cA.D3 === "64", [mA.plan.said, stA, cA]);
  var one = try1("door-sheet-add-row-b", blk(["add row A7"]));
  ok("add row A7 and nothing else: as today (nothing left would be a row)", JSON.stringify(one.said) === JSON.stringify(["Put a new row in row 7: A7 A7."]) || one.problems.length > 0, one);
  var moved = [];
  FX.passed.forEach(function (p2) {
    if (!p2.guardNow || !/^door-sheet-/.test(p2.id)) return;
    var t = try1(p2.id, p2.reply);
    if (t.pass !== p2.guardNow.pass || JSON.stringify(t.said) !== JSON.stringify(p2.guardNow.said) || JSON.stringify(t.problems) !== JSON.stringify(p2.guardNow.problems)) moved.push([p2.id, p2.file, t]);
  });
  ok("every sheet reply that passed in the four runs is read exactly as before", moved.length === 0, moved);

  // ---- round 3: both reviewers' fixtures: every case comes out as the untouched 1.24.54 did -------------------------
  // Only the shown line's new text may differ, where a send-back quotes it. A case that cannot be replayed is counted
  // and printed, never skipped silently.
  function fixText(x) { return String(x).split("<its cells, split by | >").join("<what each cell holds, split by | >"); }
  function cellsEq(want, got) { var k; got = got || {}; for (k in want) if (String(got[k]) !== String(want[k])) return false; return true; }
  function sameCells(a, b) { var ka = Object.keys(a || {}).sort(), kb = Object.keys(b || {}).sort(); return JSON.stringify(ka) === JSON.stringify(kb) && cellsEq(a, b); }
  function replayCase(label, title, spec, q, block, u, full) {
    var back, made = null, cells = null, bad = null;
    if (!spec) { return "no sheet"; }
    try { back = D.stand("sheet", ds.fromSpec(Array.isArray(spec) ? { title: title, rows: spec } : { title: title, cells: spec.cells || spec })); } catch (e) { return "sheet not made: " + e.message; }
    try { made = act.build(block, q); cells = made && made.plan ? made.plan.cells || null : null; } catch (e) { bad = "threw " + e.message; } finally { back(); }
    if (bad) return bad;
    var gotProblems = (made && made.problems) || [], gotSaid = (made && made.plan && made.plan.said) || [];
    var wp = (u.problems || []).map(fixText), ws = (u.said || []).map(fixText);
    if (JSON.stringify(gotProblems) !== JSON.stringify(wp)) return { diff: "problems", got: gotProblems, want: wp };
    if (JSON.stringify(gotSaid) !== JSON.stringify(ws)) return { diff: "said", got: gotSaid, want: ws };
    if (full) { if (u.cells && !sameCells(cells, u.cells)) return { diff: "cells", got: cells, want: u.cells }; }
    else if (u.newRow && !cellsEq(u.newRow, cells)) return { diff: "newRow", got: cells, want: u.newRow };
    return null;
  }
  var R1 = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_add_row_1255.json"), "utf8")).cases;
  var R2 = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_add_row_1255.json"), "utf8")).rows;
  var cant = [], differ = [], done1 = 0, done2 = 0, res;
  R1.forEach(function (c) {
    res = replayCase("r1 " + c.n, "Mine", c.sheetCells, c.question, c.block, c.untouched, false);
    if (res === null) done1++; else if (typeof res === "string") cant.push(["r1 " + c.n, res]); else differ.push(["r1 " + c.n, c.verdict, res]);
  });
  R2.forEach(function (c) {
    res = replayCase("r2 " + c.id, (c.sheet && c.sheet.title) || "Mine", c.sheet && (c.sheet.rows || { cells: c.sheet.cells }), c.question, c.block, c.untouched, true);
    if (res === null) done2++; else if (typeof res === "string") cant.push(["r2 " + c.id, res]); else differ.push(["r2 " + c.id, c.verdict, res]);
  });
  console.log("fixtures replayed: first reviewer " + done1 + " of " + R1.length + " as 1.24.54; second reviewer " + done2 + " of " + R2.length + " as 1.24.54; cannot be replayed: " + cant.length + "; differ: " + differ.length);
  cant.forEach(function (c) { console.log("  cannot replay", c[0], JSON.stringify(c[1]).slice(0, 200)); });
  ok("both reviewers' fixtures: every case comes out as the untouched 1.24.54 did (but for the shown line's new text)", differ.length === 0, differ.slice(0, 3));
  ok("...and every case could be replayed (the count of those that could not is printed above)", cant.length === 0, cant.slice(0, 5));

  console.log(passes + " passed, " + fails + " failed");
  if (fails) { console.log("DOOR ROWS ADD ROW CHECKS FAILED"); process.exit(1); }
  console.log("ALL DOOR ROWS ADD ROW CHECKS PASS");
  process.exit(0);
}).catch(function (e) { console.log("FAIL threw", e && e.stack); process.exit(1); });
