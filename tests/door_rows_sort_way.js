// door_rows_sort_way.js -- order d3 of the edit rows (2026-12-11, agent/orders/2026-12-11-cache-edit-rows/s2-edit-rows.md),
// as round 3 left it (agent/orders/2026-12-11-cache-edit-rows/round3-taken-out.md, t3): only what is SHOWN changed.
// The sort line is shown with its way to fill (smallest first or largest first) and its meaning names both ways.
// The row (tests/fixtures/bench_run_1.24.54_9b_doors.json, set B): "Sort the pupils in my sheet by their Maths mark,
// lowest first." The guide showed "sort <cells> by <column letter>" under "(add the word down for largest first)":
// "down" was the only word of a way in front of the 9B, and it wrote it (its own name for the block said "ascending"):
//     sort B2:B6 by B down
// Lantern sent it back with "To keep each row together the line is: sort A2:C6 by B down" -- its own handed line kept
// the model's wrong way -- and the 9B wrote that line word for word, sorted largest first.
// Rounds 1 and 2 sent a way against the question's back; two reviewers (tests/fixtures/review_sort_way_1255.json,
// review2_sort_way_1255.json) found right replies sent back, and round 3 took that rule out. A line is read exactly
// as 1.24.54 read it: the two replies of the row are read so, and the row still fails (said below).
// What is NOT here: a model's reply to the new prompt.
// Usage: node tests/door_rows_sort_way.js [inner.html]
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
  function grade(it, reply) {
    var u = setup(it), made = null, g;
    try { made = act.fromReply ? act.fromReply(reply, it.q) : act.build(reply, it.q); g = L.aiBench.grade(it, reply, { made: made }); } catch (e) { g = { pass: false, why: "threw " + e.message }; }
    u();
    return { pass: !!g.pass, why: String(g.why || ""), problems: (made && made.problems) || [], said: (made && made.plan && made.plan.said) || [] };
  }
  function try1(id, reply) { return grade(item(id), reply); }
  // the sort-b sheet with a question of the test's own
  function tryQ(q, reply, rows) { var it = JSON.parse(JSON.stringify(item("door-sheet-sort-b"))); it.q = q; if (rows) it.open.spec.rows = rows; return grade(it, reply); }
  function prompt(id) { var it = item(id), u = setup(it), p = act.prompt(it.q); u(); return String(p); }
  function blk(lines) { return "MAKE SHEET EDIT: Class marks\n" + lines.join("\n") + "\nEND"; }
  var row = FX.rows.filter(function (r) { return r.id === "door-sheet-sort-b"; })[0];

  ok("boot clean; the row as the 9B wrote it, both rounds", X.errs.length === 0 && /\nsort B2:B6 by B down\n/.test(row.first) && /\nsort A2:C6 by B down\n/.test(row.reply) && /the line is: sort A2:C6 by B down$/.test(row.rejected), X.errs);
  ok("...and what it was shown: (add the word down for largest first)", /add the word down for largest first/.test(FX.prompts[row.time.rounds[0].prompt]));

  // ---- what is shown --------------------------------------------------------------------------------------------
  var p = prompt("door-sheet-sort-b");
  ok("the sort line is shown with its way to fill: sort <cells> by <column letter> <smallest first or largest first>", p.indexOf("\nsort <cells> by <column letter> <smallest first or largest first>\n") >= 0, p.slice(p.indexOf("Each change is"), p.indexOf("Each change is") + 300));
  ok("...its meaning above it names both ways, and the lone word down is not shown", /\nto put the rows of a range in order by one of its columns, smallest first \(A to Z for words\) or largest first:\nsort </.test(p) && !/add the word down/.test(p), p.slice(p.indexOf("Each change is"), p.indexOf("Each change is") + 300));

  // ---- the two replies of the row: read exactly as 1.24.54 (the row still fails) ---------------------------------
  var r1 = try1("door-sheet-sort-b", row.first);
  ok("round 1, sort B2:B6 by B down: back once as 1.24.54, rows kept whole, the model's way kept",
    !r1.pass && r1.problems.length === 1 && r1.problems[0] === "\u201csort B2:B6 by B down\u201d: that would sort B2:B6 alone and leave the rest of each row where it is. To keep each row together the line is: sort A2:C6 by B down", r1);
  var r2 = try1("door-sheet-sort-b", row.reply);
  ok("round 2, sort A2:C6 by B down (Lantern's own handed line of 1.24.54): done as written, largest first -- THE ROW STILL FAILS",
    !r2.pass && r2.problems.length === 0 && r2.said[0] === "Sorted A2:C6 by column B, largest first (Z to A for words)." && /A2 would hold Chidi, not Eli/.test(r2.why), r2);
  var r3 = try1("door-sheet-sort-b", blk(["sort A2:C6 by B smallest first"]));
  ok("the line written smallest first passes: A2 holds Eli", r3.pass && r3.said[0] === "Sorted A2:C6 by column B, smallest first (A to Z for words).", r3);
  // a way against the question's is read as written, as 1.24.54 (round 3)
  function asWritten(name, q, line, said) { var t = tryQ(q, blk([line])); ok(name, t.problems.length === 0 && t.said[0] === said, t); }
  asWritten("highest first and no word after the line: read as written, smallest first", "Sort the pupils in my sheet by their Maths mark, highest first.", "sort A2:D6 by B", "Sorted A2:D6 by column B, smallest first (A to Z for words).");
  asWritten("low to high against descending: read as written", "Sort my sheet by English, from low to high.", "sort A2:D6 by C descending", "Sorted A2:D6 by column C, largest first (Z to A for words).");
  asWritten("smallest first against highest first: read as written", "Sort the pupils in my sheet by their Maths mark, highest first.", "sort A2:D6 by B smallest first", "Sorted A2:D6 by column B, smallest first (A to Z for words).");
  asWritten("descending against lowest first: read as written", "Sort the pupils in my sheet by their Maths mark, lowest first.", "sort A2:D6 by B descending", "Sorted A2:D6 by column B, largest first (Z to A for words).");
  asWritten("up against highest first: read as written", "Sort the pupils in my sheet by their Maths mark, highest first.", "sort A2:D6 by B up", "Sorted A2:D6 by column B, smallest first (A to Z for words).");

  // ---- what must NOT change -------------------------------------------------------------------------------------
  function same(name, a, b) { ok(name, a.pass === b.pass && JSON.stringify(a.problems) === JSON.stringify(b.problems) && JSON.stringify(a.said) === JSON.stringify(b.said), [a, b]); }
  ok("the 9B's set A sort, dearest first and down, passes as before", try1("door-sheet-sort", "MAKE SHEET EDIT: Sort rows by price descending\nsort A1:D5 by C down\nEND").pass);
  ok("lowest first with no word, with lowest first, with ascending, with up: pass, smallest first", ["sort A2:D6 by B", "sort A2:C6 by B lowest first", "sort A2:D6 by B ascending", "sort A2:D6 by B up"].every(function (l) { var t = try1("door-sheet-sort-b", blk([l])); return t.pass && t.problems.length === 0; }));
  // a question that names no one way: the line is read as written, as today
  [["Sort the pupils in my sheet by their Maths mark.", "sort A2:D6 by B down"],
   ["Sort my sheet by Maths so the highest mark is at the top.", "sort A2:D6 by B down"],
   ["Sort my sheet by Maths with the lowest mark at the bottom.", "sort A2:D6 by B down"],
   ["Sort my sheet by Maths, lowest first, then by English highest first.", "sort A2:D6 by B down"],
   ["Sort my sheet by Maths; I want the highest first and the lowest last.", "sort A2:D6 by B down"],
   ["Sort the pupils in my sheet by their Maths mark, lowest first.", "sort A2:D6 by B smallest first or largest first"],
   // round 2 (the reviewer's right sorts that were sent back): a negation, best, most affordable, two sentences, the
   // way of another column, a way that is now
   ["Sort by Maths, but not descending.", "sort A2:D6 by B smallest first"],
   ["Sort by Maths. Not the highest first, the lowest.", "sort A2:D6 by B smallest first"],
   ["Sort by Maths, never lowest first.", "sort A2:D6 by B down"],
   ["Sort by Maths, best first.", "sort A2:D6 by B"],
   ["Sort by price, most affordable first.", "sort A2:D6 by B smallest first"],
   ["Sort by Maths. Highest first.", "sort A2:D6 by B"],
   ["Sort by name; the Maths column is already highest first.", "sort A2:D6 by A"],
   ["Sort by Maths; it is currently ascending and I want it the other way round.", "sort A2:D6 by B down"],
   ["Sort by Maths, highest first? No, ignore that.", "sort A2:D6 by B"],
   ["Sort by Maths, lowest first and then highest first.", "sort A2:D6 by B"]].forEach(function (c) {
    var t = tryQ(c[0], blk([c[1]]));
    ok("not sent back for the question's way: " + c[0] + " / " + c[1], !t.problems.some(function (x) { return /the question asks for/.test(x); }), t);
  });
  ok("two ways in one line still goes back as before (the line says two ways)", /the line says two ways/.test(tryQ("Sort the pupils in my sheet by their Maths mark, lowest first.", blk(["sort A2:D6 by B smallest first or largest first"])).problems.join(" ")));
  // oldest and youngest are the column's to decide, as before
  var ages = [["Name", "Age"], ["Ann", 9], ["Bo", 12], ["Cy", 7]];
  var ta = tryQ("Sort the children in my sheet by age, oldest first.", blk(["sort A2:B4 by B down"]), ages);
  ok("oldest first with down over ages: not sent back for its way", !ta.problems.some(function (x) { return /the question asks for/.test(x); }), ta);
  // round 2: the handed line is run first; one Lantern would refuse is not handed (the reviewer's case 238: a total row
  // under the range, whose SUM sorted largest first gives #REF!): the line is read as written, as 1.24.54
  var spend = [["Item", "Amount"], ["Rent", 650], ["Food", 210], ["Fuel", 95], ["Power", 120], ["Phone", 30], ["Total", "=SUM(B2:B6)"]];
  var tt = tryQ("Sort the spending by amount, largest first.", blk(["sort A2:B7 by B"]), spend);
  ok("a total row under the range: no line handed that Lantern refuses; read as 1.24.54", tt.problems.length === 0 && tt.said[0] === "Sorted A2:B7 by column B, smallest first (A to Z for words).", tt);
  // the wide sort with the right way: as before
  var tw = try1("door-sheet-sort-b", blk(["sort B2:B6 by B"]));
  ok("sort B2:B6 by B for lowest first: back as before, with A2:C6 and no way word", tw.problems.length === 1 && /To keep each row together the line is: sort A2:C6 by B$/.test(tw.problems[0]), tw);
  // both reviewers' cases: each comes out as the fixture says the untouched 1.24.54 did, but for the shown line's new
  // ending where a send-back quotes it
  function shown(x) { return String(x).replace(/The line: sort <cells> by <column letter>$/, "The line: sort <cells> by <column letter> <smallest first or largest first>"); }
  function build(spec, block, q) { var bk = D.stand("sheet", ds.fromSpec(spec)), m; try { m = act.build(block, q); } catch (e) { m = { problems: ["threw " + e.message] }; } bk(); return { ok: !!(m && m.ok), said: (m && m.plan && m.plan.said) || [], problems: (m && m.problems) || [] }; }
  var RV1 = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_sort_way_1255.json"), "utf8"));
  var RV2 = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_sort_way_1255.json"), "utf8"));
  var offR = [], nR = 0;
  RV1.cases.forEach(function (c) { nR++; var g = build(c.sheet, c.block, c.question), u = c.untouched, want = { ok: u.done, said: u.said, problems: u.sentBack.map(shown) }; if (JSON.stringify(g) !== JSON.stringify(want)) offR.push(["review1 " + c.n, g, want]); });
  RV2.cases.forEach(function (c) { nR++; var g = build(typeof c.sheet === "string" ? RV2.sheets[c.sheet] : c.sheet, c.block, c.question), u = c.untouched, want = { ok: u.ok, said: u.said || [], problems: (u.problems || []).map(shown) }; if (JSON.stringify(g) !== JSON.stringify(want)) offR.push(["review2 " + c.id, g, want]); });
  ok("both reviewers' " + nR + " cases (284 and 293) come out as the untouched 1.24.54 did", nR === 577 && offR.length === 0, offR.slice(0, 5));
  var moved = [];
  FX.passed.forEach(function (p2) {
    if (!p2.guardNow || !/^door-sheet-/.test(p2.id)) return;
    var t = try1(p2.id, p2.reply);
    if (t.pass !== p2.guardNow.pass || JSON.stringify(t.said) !== JSON.stringify(p2.guardNow.said) || JSON.stringify(t.problems) !== JSON.stringify(p2.guardNow.problems)) moved.push([p2.id, p2.file, t]);
  });
  ok("every sheet reply that passed in the four runs is read exactly as before", moved.length === 0, moved);
  // Apply runs the same lines on the real sheet with no question: no line is sent back then
  var back = D.stand("sheet", ds.fromSpec(item("door-sheet-sort-b").open.spec)), cmd = (ds.commands || []).filter(function (c) { return c.words === "sort"; })[0], applied = "";
  try { var w = ds.copy(D.thing(ds)); applied = cmd.run(w, { range: "A2:C6", col: "B", way: "down" }, { door: ds, thing: D.thing(ds), real: true }); } catch (e) { applied = "threw " + e.message; }
  back();
  ok("a line run on Apply (no question) is never sent back for its way", /^Sorted A2:C6 by column B, largest first/.test(String(applied)), applied);

  console.log(passes + " passed, " + fails + " failed");
  if (fails) { console.log("DOOR ROWS SORT WAY CHECKS FAILED"); process.exit(1); }
  console.log("ALL DOOR ROWS SORT WAY CHECKS PASS");
  process.exit(0);
}).catch(function (e) { console.log("FAIL threw", e && e.stack); process.exit(1); });
