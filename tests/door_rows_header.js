// door_rows_header.js -- order d1 of the edit rows (2026-12-11, agent/orders/2026-12-11-cache-edit-rows/s2-edit-rows.md):
// a door's block is shown with the open thing's own name on its first line, and a refusal that carries its own line
// goes back without the door's list after it.
// The rows (tests/fixtures/bench_run_1.24.54_9b_doors.json): the 9B, on 1.24.52 and again on 1.24.54, wrote the first
// change where the guide showed "MAKE PDF EDIT: <what you are changing, in a few words>":
//     MAKE PDF EDIT: keep pages 1 2 3 4        MAKE PDF EDIT: move page 12 to 1
//     rotate pages 2 right                     number pages
//     END                                      END
// and the first line was taken for the block's name: the PDF kept its 12 pages, and nothing said why. Three reviews
// showed that no rule can tell a name from a change (QUEUE.md, 1.24.53), so the header is not read; what is SHOWN
// changes (design rule 1): "MAKE PDF EDIT: Pump manual.pdf", a line to copy, which Lantern fills (rule 4).
// What is NOT here: a model's reply to the new prompt. Every reply below was written to 1.24.54's.
// Usage: node tests/door_rows_header.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "bench_run_1.24.54_9b_doors.json"), "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 1500)); } }

B.boot(process.argv[2]).then(function (X) {
  var L = X.L, D = X.D, act = L.aiAct;
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b")).filter(function (q) { return /^door-/.test(q.id); });
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  function setup(it) { var us = (L.aiBenchSetup || []).map(function (f) { return f(it); }).filter(function (u) { return typeof u === "function"; }); return function () { us.forEach(function (u) { u(); }); }; }
  function try1(id, reply) {
    var it = item(id), u = setup(it), made = null, g;
    try { made = act.fromReply ? act.fromReply(reply, it.q) : act.build(reply, it.q); g = L.aiBench.grade(it, reply, { made: made }); } catch (e) { g = { pass: false, why: "threw " + e.message }; }
    u();
    return { pass: !!g.pass, why: String(g.why || ""), problems: (made && made.problems) || [], said: (made && made.plan && made.plan.said) || [] };
  }
  function prompt(id) { var it = item(id), u = setup(it), p = act.prompt(it.q); u(); return String(p); }
  function row(id) { return FX.rows.filter(function (r) { return r.id === id; })[0]; }
  var PH = "<what you are changing, in a few words>";

  ok("boot clean; the fixture holds the six rows and the 45 make rows that passed", X.errs.length === 0 && FX.rows.length === 6 && FX.passed.filter(function (p) { return p.guardNow; }).length === 45, X.errs);
  ok("...the two PDF rows as the 9B wrote them on 1.24.54 (set A), each one round", row("door-pdf-keep-turn").reply === "MAKE PDF EDIT: keep pages 1 2 3 4\nrotate pages 2 right\nEND" && row("door-pdf-front-number").reply === "MAKE PDF EDIT: move page 12 to 1\nnumber pages\nEND");
  ok("...what the 9B was shown: the guide's first line with the placeholder", /\\nMAKE PDF EDIT: <what you are changing, in a few words>\\n<one line for each change>\\nEND\\n/.test(FX.prompts[row("door-pdf-keep-turn").time.rounds[0].prompt]));

  // ---- what is shown: the thing's own name on the block's first line -----------------------------------------------
  [["door-pdf-keep-turn", "PDF EDIT", "Pump manual.pdf"], ["door-pdf-front-number", "PDF EDIT", "Pump manual.pdf"], ["door-pdf-delete-b", "PDF EDIT", "School report.pdf"],
   ["door-video-title-b", "VIDEO EDIT", "Wedding"], ["door-video-trim", "VIDEO EDIT", "Harvest"],
   ["door-sheet-sort-b", "SHEET EDIT", "Class marks"], ["door-sheet-add-row-b", "SHEET EDIT", "Class marks"], ["door-sheet-cost", "SHEET EDIT", "Shopping"]].forEach(function (c) {
    var p = prompt(c[0]);
    ok(c[0] + ": the block's first line is shown as MAKE " + c[1] + ": " + c[2] + ", and the placeholder is gone", p.indexOf("\nMAKE " + c[1] + ": " + c[2] + "\n<one line for each change>\nEND\n") >= 0 && p.indexOf(PH) < 0, p.slice(p.indexOf("MAKE " + c[1]), p.indexOf("MAKE " + c[1]) + 120));
  });
  // a name that reads whole as one of the door's lines is not shown there (it would be read as the change when the
  // block has no line under it): "changes to the PDF" in its place
  var dp = D.get("pdf"), back = D.stand("pdf", dp.fromSpec({ name: "delete pages 2", pages: ["One", "Two", "Three"] }));
  var pp = String(act.prompt("Turn page 1 of my PDF upside down."));
  back();
  ok("a PDF named “delete pages 2”: the first line is MAKE PDF EDIT: changes to the PDF", pp.indexOf("\nMAKE PDF EDIT: changes to the PDF\n") >= 0 && pp.indexOf("MAKE PDF EDIT: delete pages 2") < 0, pp.slice(pp.indexOf("MAKE PDF"), pp.indexOf("MAKE PDF") + 80));

  // ---- the block asked for again (a reply in words, no block): the same first line -------------------------------
  back = D.stand("pdf", dp.fromSpec({ name: "Pump manual.pdf", pages: ["a", "b", "c", "d", "e"] }));
  var nb = null;
  (L.chatNoBlock || []).forEach(function (f) { var r = null; try { r = f("Keep only the first four pages of my PDF.", "Done! I kept the first four pages.", { msgs: [] }); } catch (e) { r = null; } if (r && r.kind === "PDF EDIT") nb = r; });
  back();
  ok("a reply in words is asked for the block with its first line MAKE PDF EDIT: Pump manual.pdf", nb && nb.prompt.indexOf("Its first line is:\nMAKE PDF EDIT: Pump manual.pdf\nthen one line for each change, then END.") >= 0 && nb.prompt.indexOf(PH) < 0, nb);

  // ---- a refusal that carries its own line goes back without the door's list (design rule 3) ---------------------
  var sa = (L.aiActions || []).filter(function (a) { return a.id === "door-sheet"; })[0];
  var hint = sa && sa.fixHint({}, { problems: ["“sort B2:B6 by B down”: that would sort B2:B6 alone and leave the rest of each row where it is. To keep each row together the line is: sort A2:C6 by B down"] }, "Sort the pupils in my sheet by their Maths mark, lowest first.");
  ok("a problem that ends “the line is: ...” goes back alone: no list of the door's lines after it (the 9B's round 2 had the list)", hint && hint.length === 0, hint);
  var hint2 = sa && sa.fixHint({}, { problems: ["“frobnicate A1” is not a line Lantern can carry out here: each line is one of the lines listed"] }, "Sort the pupils in my sheet by their Maths mark, lowest first.");
  ok("...a problem with no line of its own still has the lines this question can use", hint2 && hint2.length >= 2 && hint2[0] === "The lines Lantern can carry out here for this:", hint2);

  // ---- what must NOT change -------------------------------------------------------------------------------------
  ["door-pdf-keep-turn", "door-pdf-front-number"].forEach(function (id) {
    var r = try1(id, row(id).reply);
    ok(id + ": the 9B's reply is read as before (its first line is the block's name, never guessed): it still fails, and nothing new is said", !r.pass && r.problems.length === 0 && r.said.length === 1, r);
  });
  ok("a block whose only line stands where its name goes is read there, as before (the 9B's “MAKE PDF EDIT: delete pages 4”)", try1("door-pdf-find", "MAKE PDF EDIT: delete pages 4\nEND").pass && try1("door-video-trim-b", "MAKE VIDEO EDIT: trim end 5\nEND").pass);
  ok("the same lines under the thing's name pass (what the new first line is for)", try1("door-pdf-keep-turn", "MAKE PDF EDIT: Pump manual.pdf\nkeep pages 1 2 3 4\nrotate pages 2 right\nEND").pass && try1("door-pdf-front-number", "MAKE PDF EDIT: Pump manual.pdf\nmove page 12 to 1\nnumber pages\nEND").pass);
  ok("the guide's old first line copied as it stands is still Lantern's own (not a change)", (function () { var r = try1("door-pdf-delete", "MAKE PDF EDIT: " + PH + "\ndelete pages 3,4,5\nEND"); return r.pass; })());
  var moved = [];
  FX.passed.forEach(function (p) {
    if (!p.guardNow) return;
    var r = try1(p.id, p.reply), same = r.pass === p.guardNow.pass && JSON.stringify(r.problems) === JSON.stringify(p.guardNow.problems) && JSON.stringify(r.said) === JSON.stringify(p.guardNow.said);
    if (!same) moved.push([p.id, p.file, r, p.guardNow]);
  });
  ok("every door reply that passed in the four runs (45 blocks of the 9B and the 35B) is read exactly as before", moved.length === 0, moved);

  console.log(passes + " passed, " + fails + " failed");
  if (fails) { console.log("DOOR ROWS HEADER CHECKS FAILED"); process.exit(1); }
  console.log("ALL DOOR ROWS HEADER CHECKS PASS");
  process.exit(0);
}).catch(function (e) { console.log("FAIL threw", e && e.stack); process.exit(1); });
