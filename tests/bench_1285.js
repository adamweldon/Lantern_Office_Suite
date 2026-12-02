// bench_1285.js -- the doors' second runs with the small models (lantern-1.24.45), read and replayed. Doors lane, 2026-12-02.
// The run (46665465118): six jobs, the 0.8B, the 2B and the 4B each with the prompt setting "auto" and "library"
// (tests/fixtures/door_rows_1285_{08b,2b,4b}_{auto,library}.json: the failed rows, and all 17 door rows of each job,
// passed or not). The first replies any model gave to what 1.24.45 changed in the doors' instructions. Of 17 door
// questions the 4B passed 14 and 16 (14 and 13 on 1.24.44), the 2B 12 and 14 (10 and 10), the 0.8B 12 and 6 (6 and 2).
// What the list asked of the rows:
//   - did the PDF questions pass with the page said? "Take the page about the warranty out": five jobs of six (none
//     before). "Which page has the wiring diagram": four of six; the other two wrote the new line, LOOK: find, and no answer;
//   - did the 2B and the 0.8B fill D2:D5 once the empty cells were named? One job of four (the 2B, library);
//   - did "sort C by C down" come back as the handed line? No model wrote it again. The 4B wrote sort D1:D5 by C1 down
//     in both jobs, the cells the new sentence had just named, and the sort passed in no job (one before);
//   - what did the two more lines cost in minutes? Nothing that can be seen: on the same processor the 2B's 17 door
//     rows took 5.5 and then 5.7 minutes, the 4B's 8.4 and then 8.2.
// What was changed for it (each from two jobs or two versions), and tried by reviews 8 and 9 (tests/review8_doors_1285.js):
//   - the sentence about empty cells goes only with a question about those cells;
//   - a cell written for the column to sort by ("by C1", "by C5") is that column, and said;
//   - a sort whose column is not among its cells goes back with the line for this sheet, where Lantern is sure;
//   - "C3 0.95" (the 2B, three jobs of four on two versions) is set C3 0.95.
// What is NOT here: a model's reply to these changes. Every reply below was written to 1.24.45's instructions.
// Usage: node tests/bench_1285.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
function fixture(name) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8")); }
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 1800)); } }

B.boot(process.argv[2]).then(function (X) {
  var L = X.L, D = X.D, act = L.aiAct, RD = L.aiDoorRead;
  var JOBS = ["4b_auto", "4b_library", "2b_auto", "2b_library", "08b_auto", "08b_library"], R = {}, R0 = {};
  JOBS.forEach(function (j) { R[j] = fixture("door_rows_1285_" + j + ".json"); R0[j] = fixture("door_rows_1284_" + j + ".json"); });
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b")).filter(function (q) { return /^door-/.test(q.id); });
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  function setup(it) { var us = (L.aiBenchSetup || []).map(function (f) { return f(it); }).filter(function (u) { return typeof u === "function"; }); return function () { us.forEach(function (u) { u(); }); }; }
  function door(j, id, old) { return (old ? R0 : R)[j].doors.filter(function (r) { return r.id === id; })[0]; }
  function try1(id, reply) {
    var it = item(id), u = setup(it), made = null, g;
    try { made = act.fromReply ? act.fromReply(reply, it.q) : act.build(reply, it.q); g = L.aiBench.grade(it, reply, { made: made }); } catch (e) { g = { pass: false, why: "threw " + e.message }; }
    u();
    return { pass: !!g.pass, why: String(g.why || ""), problems: (made && made.problems) || [], said: (made && made.plan && made.plan.said) || [] };
  }
  function prompt(id) { var it = item(id), u = setup(it), p = it.cat === "make" ? act.prompt(it.q) : (L.chatSystem || []).map(function (f) { try { return f(it.q) || ""; } catch (e) { return ""; } }).join("\n"); u(); return p; }
  function blk(lines) { return "MAKE SHEET EDIT: the change\n" + lines.join("\n") + "\nEND"; }
  function passed(id, old) { return JOBS.filter(function (j) { return door(j, id, old).passed; }).length; }
  var ds = D.get("sheet");
  function on(rows, reply, question) { var back = D.stand("sheet", ds.fromSpec({ title: "T", rows: rows })), made, p; try { made = act.build(reply, question || "Change my sheet as I say."); p = String(act.prompt(question || "Change my sheet as I say.") || "") + "\n" + (L.chatSystem || []).map(function (f) { try { return f(question || "") || ""; } catch (e) { return ""; } }).join("\n"); } finally { back(); } return { ok: !!(made && made.ok), problems: (made && made.problems) || [], said: (made && made.plan && made.plan.said) || [], cells: made && made.plan && made.plan.cells, prompt: String(p || "") }; }
  var SHOP = [["Item", "Qty", "Price", "Cost"], ["Bread", 2, 1.5, ""], ["Rice", 5, 0.8, ""], ["Beans", 3, 1.2, ""], ["Oil", 1, 4, ""]];

  // ---- the run as it was ------------------------------------------------------------------------------------------
  ok("boot clean; the six jobs of the run: 125, 122, 85, 96, 74 and 51 of 134, each with its 17 door rows", X.errs.length === 0 &&
    JOBS.map(function (j) { return R[j].summary.pass; }).join() === "125,122,85,96,74,51" && JOBS.every(function (j) { return R[j].summary.n === 134 && R[j].doors.length === 17 && R[j].lantern === "1.24.45"; }), JOBS.map(function (j) { return R[j].summary.pass; }));
  ok("door questions passed: 14 and 16 of 17 by the 4B, 12 and 14 by the 2B, 12 and 6 by the 0.8B (74 of 102; 55 on 1.24.44)",
    JOBS.map(function (j) { return R[j].doors.filter(function (r) { return r.passed; }).length; }).join() === "14,16,12,14,12,6" && JOBS.reduce(function (n, j) { return n + R0[j].doors.filter(function (r) { return r.passed; }).length; }, 0) === 55);
  ok("the minutes of each job (199, 154, 71, 111, 59, 63) and its processor; two jobs ran on the processor they had on 1.24.44",
    JOBS.map(function (j) { return R[j].summary.minutes; }).join() === "199,154,71,111,59,63" && JOBS.filter(function (j) { return R[j].processor === R0[j].processor; }).join() === "4b_library,2b_auto");
  function doorMin(F) { return Math.round(F.doors.reduce(function (n, r) { return n + (r.ms || 0); }, 0) / 6000) / 10; }
  ok("...and on those two the 17 door rows took no longer with the page and the empty cells said: 8.4 then 8.2 minutes, 5.5 then 5.7",
    doorMin(R0["4b_library"]) === 8.4 && doorMin(R["4b_library"]) === 8.2 && doorMin(R0["2b_auto"]) === 5.5 && doorMin(R["2b_auto"]) === 5.7, [doorMin(R0["4b_library"]), doorMin(R["4b_library"]), doorMin(R0["2b_auto"]), doorMin(R["2b_auto"])]);

  // ---- the PDF questions, with the page said ----------------------------------------------------------------------
  ok("the page about the warranty: no job passed on 1.24.44, five of six with the page said", passed("door-pdf-find", true) === 0 && passed("door-pdf-find") === 5);
  ok("...the 4B (auto) asked the person for the page number again, in nearly the words of its 1.24.44 reply", /NEED: the page number of the warranty page/.test(door("4b_auto", "door-pdf-find").reply) && /NEED: page number of the warranty page/.test(door("4b_auto", "door-pdf-find", true).reply));
  ok("which page has the wiring diagram: none before, four of six now", passed("door-look-pdf", true) === 0 && passed("door-look-pdf") === 4);
  ok("...the other two (the 2B and the 0.8B, library) wrote the line 1.24.45 began to show, LOOK: find, with the page already said, and their row ends on it",
    door("2b_library", "door-look-pdf").reply === "LOOK: find diagram" && door("08b_library", "door-look-pdf").reply === "LOOK: find wiring" && !JOBS.some(function (j) { return R0[j].doors.some(function (r) { return /LOOK:\s*find/i.test(String(r.first || "") + String(r.reply || "")); }); }));

  // ---- the empty cells, named ---------------------------------------------------------------------------------------
  ok("fill in the Cost column: the 2B (library) filled D2:D5 for the first time; the 2B (auto) and the 0.8B still did not (three jobs of six pass; two before)",
    passed("door-sheet-cost", true) === 2 && passed("door-sheet-cost") === 3 && door("2b_library", "door-sheet-cost").passed && /fill D2:D/.test(door("2b_library", "door-sheet-cost").reply) && /fill A1:D5 =B1\*C1/.test(door("2b_auto", "door-sheet-cost").reply));
  var s4a = door("4b_auto", "door-sheet-sort"), s4l = door("4b_library", "door-sheet-sort");
  ok("sort by price: the 4B wrote sort D1:D5 by C1 down in both jobs, the cells the sentence had just named (A1:D5 by C, and C by C, on 1.24.44); no job passed (one before)",
    passed("door-sheet-sort", true) === 1 && passed("door-sheet-sort") === 0 && [s4a, s4l].every(function (r) { return /^sort D1:D5 by C1 down$/m.test(r.first); }) && /sort A1:D5 by C down/.test(door("4b_auto", "door-sheet-sort", true).reply) && /sort C by C down/.test(door("4b_library", "door-sheet-sort", true).first));
  var pc = prompt("door-sheet-cost"), ps = prompt("door-sheet-sort"), pch = prompt("door-sheet-change"), pr = prompt("door-sheet-row");
  ok("the sentence goes with the question that names the heading, as before", /\nUnder the heading “Cost” \(D1\) nothing is typed yet: the cells D2:D5 are empty\.\n/.test(pc), pc.slice(300, 900));
  ok("...and no longer with a sort by price, a price to change (Rice now costs 0.95) or a row to take out", !/nothing is typed yet/.test(ps) && !/nothing is typed yet/.test(pch) && !/nothing is typed yet/.test(pr) && /A5 Oil \| B5 1 \| C5 4/.test(ps));
  function gap(q, rows) { return (on(rows || SHOP, "", q).prompt.split("\n").filter(function (l) { return /nothing is typed yet/.test(l); })[0]) || ""; }
  ok("a question that speaks of filling in, of what is empty, or of column D brings it; so does the word in quotation marks",
    [["Fill in what is left in my sheet"], ["Type the missing figures into my sheet"], ["Put qty times price in column D of my sheet"], ["Work out “cost” in my sheet"]].every(function (x) { return /\(D1\)/.test(gap(x[0])); }), [gap("Fill in what is left in my sheet"), gap("Put qty times price in column D of my sheet")]);
  ok("a heading that is a little word is not named by a question that only uses the word (In, in “sort the rows in my sheet”)",
    gap("Sort the rows in my sheet by date", [["Date", "What", "Out", "In"], ["2026-01-03", "Rent", 450, ""], ["2026-01-05", "Seed", 38.5, ""], ["2026-01-09", "Feed", 60, ""]]) === "");
  ok("of two empty headings the one the question names is said, alone", (function () { var g = gap("Add notes to my sheet", [["Item", "Price", "Cost", "Notes"], ["Bread", 1.5, "", ""], ["Rice", 0.8, "", ""], ["Oil", 4, "", ""]]); return /“Notes” \(D1\)/.test(g) && !/Cost/.test(g); })());

  // ---- sort: a cell written for the column; a column that is not among the cells ---------------------------------
  var t1 = try1("door-sheet-sort", s4a.first);
  ok("the 4B's line went back with “no heading of the range says C1” and came again wrong; it goes back now with the line for this sheet, and that line passes",
    /no heading of the range says “C1”/.test(s4a.rejected) && !s4a.passed && !t1.pass && /column C is not one of the range’s own, D to D\. For those rows, each kept whole under their headings, the line is: sort A2:D5 by C down$/.test(t1.problems[0]) && try1("door-sheet-sort", blk(["sort A2:D5 by C down"])).pass, t1.problems);
  ok("...so does its second line in the library job (sort D1:D5 by C down), and the 0.8B's sort A2:A5 by C1 of two versions, with no way where it wrote none",
    /the line is: sort A2:D5 by C down$/.test(try1("door-sheet-sort", s4l.reply).problems[0]) && /sort <A2:A5> by <C1>/.test(door("08b_library", "door-sheet-sort").reply) && /sort A2:A5 by C1/.test(door("08b_library", "door-sheet-sort", true).reply) && /the line is: sort A2:D5 by C$/.test(try1("door-sheet-sort", door("08b_library", "door-sheet-sort").reply).problems[0]));
  var s2 = door("2b_auto", "door-sheet-sort");
  t1 = try1("door-sheet-sort", s2.reply);
  ok("the 2B's sort A1:D5 by C5 down is the right sort with a cell where the letter goes: read now, said, and passes", !s2.passed && /sort A1:D5 by C5 down/.test(s2.reply) && t1.pass && /\(C5 is a cell: it was read as its column, C\.\)/.test(t1.said.join(" ")), t1);
  var o = on([["Bin", "Part", "Qty"], ["C1", "Nut", 40], ["A3", "Bolt", 12], ["B2", "Pin", 7]], blk(["sort A1:C4 by C1"]));
  ok("where a cell of the sheet says those characters itself (a bin called C1) nothing is read into them: the line goes back as it did", !o.ok && /no heading of the range says “C1”/.test(o.problems[0]), o);
  o = on([["Crop", 2024, 2025, 2026], ["Maize", 30, 28, 35], ["Beans", 12, 15, 11], ["Yam", 20, 22, 19]], blk(["sort A1:D4 by D1"]));
  ok("the top row of the cells to sort, named for the column and not known for headings, is sorted with the rest and that is said, with the line that leaves it on top", o.ok && /Row 1 \(.*\) was sorted with the rest: if it is a row of headings, the line is sort A2:D4 by D\./.test(o.said[0]), o.said);
  ok("no line is handed where Lantern is not sure of the table: a total under the rows, an average under another word, a last row with a gap among its numbers, rows that are not the table's",
    [[[["Item", "Qty", "Cost"], ["Seed", 4, 12], ["Tools", 2, 45], ["Fence", 6, 30], ["Total", 12, 87]], "sort A2:A5 by C down"],
     [[["Item", "Qty", "Cost"], ["Seed", 4, 12], ["Tools", 2, 45], ["Fence", 6, 30], ["Water", 1, 8], ["Av.", 3.3, 23.8]], "sort A2:A6 by C down"],
     [[["Item", "Qty", "Cost"], ["Seed", 4, 12], ["Tools", 2, 45], ["Fence", 6, 30], ["Water", 1, 8], ["Dearest", "", 45]], "sort A2:A6 by C down"],
     [SHOP, "sort D2:D3 by C down"]].every(function (x) { var r = on(x[0], blk([x[1]])); return !r.ok && /is not one of the range’s own/.test(r.problems[0]) && !/the line is/.test(r.problems[0]); }));
  o = on(SHOP, blk(["sort D1:D5 by C1 down", "set A6 Tea"]));
  ok("nothing stands after a line handed back: the note that the lines after it were not tried comes before the reason", /^“sort D1:D5 by C1 down” \(the lines after it were not tried\): .*the line is: sort A2:D5 by C down$/.test(o.problems[0]), o.problems);

  // ---- a cell and a number ------------------------------------------------------------------------------------------
  var c2 = [door("2b_library", "door-sheet-change", true), door("2b_auto", "door-sheet-change"), door("2b_library", "door-sheet-change")];
  ok("the 2B wrote C3 0.95 under its block's first line in three jobs of four on two versions; each went back, and each came again as copy C3 to C3",
    c2.every(function (r) { return !r.passed && /^C3 0\.95$/m.test(r.first) && /“C3 0\.95” is not a line Lantern can carry out here/.test(r.rejected) && /^copy C3 to C3$/im.test(r.reply); }));
  ok("...the line is read now: the first of the three replies passes; the other two hold another line that still goes back (the change said again in < >; a LOOK line under the change)",
    try1("door-sheet-change", c2[0].first).pass && [c2[1], c2[2]].every(function (r) { var t = try1("door-sheet-change", r.first); return !t.pass && t.problems.length === 1 && !/C3 0\.95/.test(t.problems[0]); }), c2.map(function (r) { return try1("door-sheet-change", r.first); }));
  function line(l, rows) { var back = D.stand("sheet", ds.fromSpec({ title: "T", rows: rows || SHOP })), r = RD.line(ds, l); back(); return r; }
  ok("a number as it is written: a decimal, a minus, thousands in threes, a percent; a full stop after it is the sentence's", ["C3 0.95", "C3 -4", "C3 1,250.5", "C3 5%", "c3 .5"].every(function (l) { var r = line(l); return r.cmd && !r.problem; }) && on(SHOP, blk(["C3 0.95."])).cells.C3 === "0.95", on(SHOP, blk(["C3 0.95."])));
  ok("not a date, a list, words, or a line of the sheet as Lantern showed it", ["C3 12.05.2026", "C3 1,2,3", "C3 0,95", "A2 Bread", "A2 Bread | B2 2 | C2 1.5", "C3 5 kg"].every(function (l) { return !!line(l).problem; }), ["C3 12.05.2026", "C3 1,2,3", "C3 0,95", "A2 Bread", "A2 Bread | B2 2 | C2 1.5", "C3 5 kg"].map(function (l) { return line(l).problem; }));
  ok("nor a cell's name that the sheet itself says (Q2 under a heading Q2, M8 beside an M8 nut), nor a cell far from the cells in use",
    !!line("Q2 45", [["Region", "Q1", "Q2"], ["North", 10, 40], ["South", 25, 15]]).problem && !!line("M8 40", [["Part", "Qty"], ["M8 nut", 30], ["M6 bolt", 12]]).problem && !!line("K9 3").problem && !line("D6 14.6").problem);

  // ---- the guard: what passed still passes --------------------------------------------------------------------------
  var guard = [], lost = [], n = 0, now = 0;
  JOBS.forEach(function (j) {
    R[j].doors.forEach(function (r) {
      var it = item(r.id);
      if (!it || it.cat !== "make") return;
      [r.first, r.reply].forEach(function (t, k) {
        if (!t || (k === 1 && r.first === r.reply)) return;
        var g = try1(r.id, t); n++; if (g.pass) now++;
        if (k === 1 && r.passed) { guard.push(r.id); if (!g.pass) lost.push([j, r.id, g.why]); }
      });
    });
  });
  ok("every reply to a change question that passed in the run passes today (" + guard.length + ")", guard.length === 55 && !lost.length, lost);
  ok("of the 122 replies to a change question in the six jobs (first replies and last), 55 passed as 1.24.45 read them and 56 pass now: the changes are to what a model is shown and sent back, which only a run can try", n === 122 && now === 56, [n, now]);
  ok("no door is left with a stand-in, and Lantern made no errors", !D.list().some(function (d) { return D.thing(d); }) && X.errs.length === 0, X.errs);
  console.log(passes + fails + " checks, " + fails + " failed");
  console.log(fails ? "BENCH 1.24.45 DOOR ROWS: FAILED" : "ALL BENCH 1.24.45 DOOR ROW CHECKS PASS");
  process.exit(fails ? 1 : 0);
}).catch(function (e) { console.error(e); process.exit(1); });
