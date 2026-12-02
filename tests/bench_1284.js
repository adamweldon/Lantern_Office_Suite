// bench_1284.js -- the doors' first runs with the small models (lantern-1.24.44), replayed. Doors lane, 2026-12-01.
// The run (46484583124): six jobs, the 0.8B, the 2B and the 4B each with the prompt setting "auto" and "library"
// (tests/fixtures/door_rows_1284_{08b,2b,4b}_{auto,library}.json: the failed rows, and all 17 door rows of each job,
// passed or not). No model had answered a door question before. Of 17 door questions: the 4B passed 14 and 13, the
// 2B 10 and 10, the 0.8B 6 and 2. What the rows showed, and what was changed for it:
//   - both questions that name a PDF's page by what it is about failed in all six jobs: the instructions showed
//     LOOK: page <its number> and never LOOK: find. Lantern now says with the question which pages hold its words;
//   - the 4B wrote a clip as the list shows it ("mute 1 street.mp4", "volume s1 song.mp3 -12"), twice, and both went
//     back. Read now as the number, with the name held to it;
//   - the 2B and the 0.8B wrote the change on the block's first line with no line under it (eight rows). Read there;
//   - they left their own values inside the guide's < > ("delete rows <4>", "<fade out 2>"). The marks are taken off;
//   - "sort C by C down" went back with another sheet's cells ("such as A2:D9"). It goes back with this sheet's line;
//   - asked to fill the Cost column, whose empty cells stood in no line shown, four jobs filled A1:A5 or A1:D5. The
//     empty cells under a heading are now named.
// What is NOT here: a model's reply to the new instructions. Every reply below was written to 1.24.44's.
// Usage: node tests/bench_1284.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
function fixture(name) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8")); }
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 1800)); } }

B.boot(process.argv[2]).then(function (X) {
  var L = X.L, D = X.D, act = L.aiAct, RD = L.aiDoorRead;
  var JOBS = ["4b_auto", "4b_library", "2b_auto", "2b_library", "08b_auto", "08b_library"], R = {};
  JOBS.forEach(function (j) { R[j] = fixture("door_rows_1284_" + j + ".json"); });
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b")).filter(function (q) { return /^door-/.test(q.id); });
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  function setup(it) { var us = (L.aiBenchSetup || []).map(function (f) { return f(it); }).filter(function (u) { return typeof u === "function"; }); return function () { us.forEach(function (u) { u(); }); }; }
  function door(j, id) { return R[j].doors.filter(function (r) { return r.id === id; })[0]; }
  // try1(id, reply) -> {pass, why, problems, said}: the reply read by today's Lantern on the question's stand-in
  function try1(id, reply) {
    var it = item(id), u = setup(it), made = null, g;
    try { made = act.fromReply ? act.fromReply(reply, it.q) : act.build(reply, it.q); g = L.aiBench.grade(it, reply, { made: made }); } catch (e) { g = { pass: false, why: "threw " + e.message }; }
    u();
    return { pass: !!g.pass, why: String(g.why || ""), problems: (made && made.problems) || [], said: (made && made.plan && made.plan.said) || [] };
  }
  function prompt(id) { var it = item(id), u = setup(it), p = it.cat === "make" ? act.prompt(it.q) : (L.chatSystem || []).map(function (f) { try { return f(it.q) || ""; } catch (e) { return ""; } }).join("\n"); u(); return p; }
  function blk(kind, lines, title) { return "MAKE " + kind + ": " + (title || "the change") + "\n" + lines.join("\n") + "\nEND"; }

  // ---- the run as it was ------------------------------------------------------------------------------------------
  ok("boot clean; the six jobs of the run: 125, 119, 84, 91, 66 and 47 of 134, each with its 17 door rows", X.errs.length === 0 &&
    JOBS.map(function (j) { return R[j].summary.pass; }).join() === "125,119,84,91,66,47" && JOBS.every(function (j) { return R[j].summary.n === 134 && R[j].doors.length === 17 && R[j].lantern === "1.24.44"; }),
    [X.errs, JOBS.map(function (j) { return R[j].summary.pass; })]);
  ok("door questions failed: 3 and 4 of 17 by the 4B, 7 and 7 by the 2B, 11 and 15 by the 0.8B", JOBS.map(function (j) { return R[j].doors.filter(function (r) { return !r.passed; }).length; }).join() === "3,4,7,7,11,15");
  ok("the minutes of each job are kept (118, 149, 67, 143, 29, 27), and its processor", JOBS.map(function (j) { return R[j].summary.minutes; }).join() === "118,149,67,143,29,27" && JOBS.every(function (j) { return /EPYC|XEON/i.test(R[j].processor); }));
  ok("both questions that name a page by what it is about failed in all six jobs, and no reply of the run holds LOOK: find",
    JOBS.every(function (j) { return !door(j, "door-pdf-find").passed && !door(j, "door-look-pdf").passed; }) &&
    !JOBS.some(function (j) { return R[j].doors.some(function (r) { return /LOOK:\s*find/i.test(String(r.first || "") + String(r.reply || "")); }); }));
  ok("...what they did instead: looked at page 1 (three jobs), asked the person (NEED), took out the last page",
    JOBS.filter(function (j) { return /LOOK: page 1(?!\d)/.test([door(j, "door-pdf-find").first || "", door(j, "door-pdf-find").reply, door(j, "door-look-pdf").reply].join("\n")); }).length === 3 &&
    /NEED: page number of the warranty page/.test(door("4b_auto", "door-pdf-find").reply) && /delete pages 12/.test(door("2b_auto", "door-pdf-find").reply));

  // ---- a PDF: the pages that hold the question's words are said with it ----------------------------------------
  var pf = prompt("door-pdf-find"), pl = prompt("door-look-pdf");
  ok("a change that names a page by a word: the word's page is said, and LOOK: find is shown beside LOOK: page", /Lantern looked in the pages for the words of the question: \u201cwarranty\u201d is on page 4\./.test(pf) && /LOOK: page <its number>/.test(pf) && /\nLOOK: find <the word>/.test(pf), pf.slice(300, 900));
  ok("a question about a page: each of its words with its page", /\u201cwiring\u201d is on page 9; \u201cdiagram\u201d is on page 9\./.test(pl) && /LOOK: find <the word>/.test(pl), pl.slice(0, 500));
  ok("...and in set B, whose pages nobody wrote the rule from (it knows no answer: it looks the words up)", /\u201ctimetable\u201d is on page \d+\./.test(prompt("door-pdf-find-b")) && /\u201cfees\u201d is on page \d+\./.test(prompt("door-look-pdf-b")));
  ok("a question with page numbers and no such word says nothing more", !/Lantern looked in the pages/.test(prompt("door-pdf-delete")) && !/Lantern looked in the pages/.test(prompt("door-pdf-front-number")) && !/Lantern looked in the pages/.test(prompt("door-pdf-keep-turn")));
  var PA = L.aiDoorPdf, dp = D.get("pdf");
  function pdf(pages) { return dp.fromSpec({ name: "Book.pdf", pages: pages }); }
  var book = pdf(["Fees and how to pay. The fee is due in May.", "Feeding the hens. Feed twice a day.", "Timetable for term 2.", "A warranty\u2019s terms.", "Notes on the warranty.", "More on the warranty.", "Warranty again.", "Index"]);
  ok("a word is found whole, with s or \u2019s after it or without its plural s: fees is on the page that says fee, never on the one that says feed",
    PA.about(book, "Which page is about fees?").join() === "Lantern looked in the pages for the words of the question: \u201cfees\u201d is on page 1.", PA.about(book, "Which page is about fees?"));
  ok("a word on more than three pages tells no page from another, and is not said; nor is a word on none", PA.about(book, "Take the warranty page out").length === 0 && PA.about(book, "Which page has the boiler?").length === 0, PA.about(book, "Take the warranty page out"));
  ok("the words that name the PDF, its pages and what to do are not looked for", PA.about(pdf(["Move the first page to the front and number it", "Other"]), "Move the last page of my PDF to the front and number the pages.").length === 0);
  ok("what is to be put ON the pages is not looked for in them (a stamp's words, words in quotes)", PA.about(pdf(["Draft of the plan", "Final", "Third"]), "Stamp DRAFT across every page of my PDF").length === 0 && PA.about(pdf(["Draft of the plan", "Final", "Third"]), "Put \u201cdraft\u201d on page 2 of my PDF").length === 0);
  ok("the page Lantern named is not the AI's alone: an answer that gives it is vouched for", (function () { var it = item("door-look-pdf"), u = setup(it), v = D.vouches(it.q, "The wiring diagram is on page 9."), v2 = D.vouches(it.q, "It is on page 37."); u(); return v === true && v2 === false; })());
  ok("a real PDF whose words are not read yet says nothing (it is never guessed)", PA.about({ pdf: { count: 3, pages: [{}, {}, {}] }, name: "x.pdf" }, "Which page is about fees?").length === 0);

  // ---- the Video door: a clip written as the list shows it ---------------------------------------------------------
  var q4 = [door("4b_auto", "door-video-quiet"), door("4b_library", "door-video-quiet")];
  ok("the 4B, both jobs: mute 1 street.mp4 first, then volume s1 song.mp3 -12, and each went back", q4.every(function (r) { return !r.passed && /mute 1 street\.mp4/.test(r.first) && /volume s1 song\.mp3 -12/.test(r.reply) && /there is no s1 song\.mp3 in the film: it has .* s1 song\.mp3/.test(r.why); }));
  ok("...all four replies are read now, and pass", q4.every(function (r) { return try1(r.id, r.first).pass && try1(r.id, r.reply).pass; }), q4.map(function (r) { return [try1(r.id, r.first), try1(r.id, r.reply)]; }));
  var t1 = try1("door-video-quiet", blk("VIDEO EDIT", ["mute 1 garden.mp4"]));
  ok("a number and a name that do not agree go back, and nothing is guessed", !t1.pass && /clip 1 is street\.mp4, not garden\.mp4: write the one you mean, by its number alone/.test(t1.problems.join()), t1);
  t1 = try1("door-video-quiet", blk("VIDEO EDIT", ["volume s1 street.mp4 -12"]));
  ok("...nor a sound's number with a clip's name", !t1.pass && /s1 is song\.mp3, not street\.mp4/.test(t1.problems.join()), t1);
  ok("the name without its ending, and a move written the same way", try1("door-video-order-fade", blk("VIDEO EDIT", ["move 3 market.mp4 to 1", "fade out 2"])).pass && try1("door-video-remove", blk("VIDEO EDIT", ["remove 2 garden.mp4"])).pass);

  // ---- the change written on the block's first line ---------------------------------------------------------------
  var T = [["2b_library", "door-video-trim", true], ["08b_auto", "door-video-remove", true], ["08b_library", "door-video-remove", true], ["08b_auto", "door-video-order-fade", true], ["08b_auto", "door-sheet-row", true], ["2b_library", "door-sheet-sort", false], ["08b_library", "door-pdf-front-number", false], ["08b_auto", "door-pdf-front-number", false]];
  ok("eight rows of the 2B and the 0.8B: the change after MAKE ...: and no line under it, each answered \u201cthe block has no change in it\u201d",
    T.every(function (x) { var r = door(x[0], x[1]); return !r.passed && /^MAKE [A-Z]+ EDIT: \S/.test(r.reply) && /the block has no change in it/.test(r.why) && r.reply.split("\n").filter(function (l) { return l.replace(/\s+/g, "") && !/^END$/.test(l.replace(/\s+/g, "")); }).length === 1; }),
    T.map(function (x) { return door(x[0], x[1]).reply; }));
  ok("...five of them are the right change, read now from that line, and pass", T.filter(function (x) { return x[2]; }).every(function (x) { return try1(x[1], door(x[0], x[1]).reply).pass; }), T.map(function (x) { return [x[1], try1(x[1], door(x[0], x[1]).reply).why]; }));
  t1 = try1("door-video-trim", door("2b_library", "door-video-trim").reply);
  ok("...and the plan says where the change was read from", /Lantern read this change from that first line, after MAKE VIDEO EDIT:/.test(t1.said.join()), t1.said);
  t1 = try1("door-pdf-front-number", door("08b_auto", "door-pdf-front-number").reply);
  ok("a first line of three sentences is three lines, done as written (the 0.8B's own: page 12 to 1, then page 1 to 12)", !t1.pass && t1.said.length === 3 && /these changes/.test(t1.said[0]), t1);
  t1 = try1("door-sheet-change", door("08b_library", "door-sheet-change").reply);
  ok("a first line that is a name, with no line under it, is refused as before", !t1.pass && /the block has no change in it/.test(t1.problems.join()), t1);
  ok("...so are \u201cShorter start\u201d, the guide's own first line, and a row to add with no cells split off", [["door-video-trim", "MAKE VIDEO EDIT: Shorter start\nEND"], ["door-video-trim", "MAKE VIDEO EDIT: <what you are changing, in a few words>\nEND"], ["door-sheet-add-row-b", "MAKE SHEET EDIT: Add row for the new pupil\nEND"]].every(function (x) { var t = try1(x[0], x[1]); return !t.pass && t.problems.length === 1 && !t.said.length; }));
  ok("a block that has lines keeps its first line as its name, whatever that says", (function () { var t = try1("door-video-trim", "MAKE VIDEO EDIT: trim start 5\ntrim start 3\nEND"); return t.pass && t.said.length === 1 && !/first line/.test(t.said[0]); })());
  ok("a first line that does not read whole is no change (words left over)", !try1("door-video-trim", "MAKE VIDEO EDIT: trim start 3 and make it nice\nEND").said.length);

  // ---- the model's own values inside the guide's < > --------------------------------------------------------------
  var of2 = door("2b_auto", "door-video-order-fade");
  ok("the 2B wrote <move market.mp4 to place 1> and <fade out 2> as its lines; they are read now, and pass", /^<move market\.mp4 to place 1>$/m.test(of2.first) && /^<fade out 2>$/m.test(of2.first) && try1(of2.id, of2.first).pass, try1(of2.id, of2.first));
  ok("the 0.8B's delete rows <4> is delete rows 4", /delete rows <4>/.test(door("08b_auto", "door-sheet-row").reply) && try1("door-sheet-row", blk("SHEET EDIT", ["delete rows <4>"])).pass);
  t1 = try1("door-video-quiet", door("08b_auto", "door-video-quiet").first);
  ok("the guide's own < > left in a line still goes back (volume <music> <decibels>)", !t1.pass && /put your own value where/.test(t1.problems.join()), t1.problems);
  function sheetLine(l) { var ds = D.get("sheet"); return RD.line(ds, l); }
  ok("a formula's < and > are its own: =IF(B2<5,C2>3) is typed as written", (function () { var r = sheetLine("set D2 =IF(B2<5,1,0)*IF(C2>3,1,0)"); return r.cmd && JSON.stringify(r.args).indexOf("=IF(B2<5,1,0)*IF(C2>3,1,0)") >= 0; })(), sheetLine("set D2 =IF(B2<5,1,0)*IF(C2>3,1,0)"));
  ok("words to type keep their marks (set A7 scores <3 and> 2 are low); a bare number in marks loses them (set C3 <0.95>)", (function () { var a = sheetLine("set A7 scores <3 and> 2 are low"), b = sheetLine("set C3 <0.95>"); return a.cmd && JSON.stringify(a.args).indexOf("scores <3 and> 2 are low") >= 0 && b.cmd && JSON.stringify(b.args).indexOf("<") < 0 && JSON.stringify(b.args).indexOf("0.95") >= 0; })(), [sheetLine("set A7 scores <3 and> 2 are low"), sheetLine("set C3 <0.95>")]);
  ok("marks inside a title's quotes are the title's", (function () { var r = RD.line(D.get("video"), "title \x22Top <3 of 10>\x22 at 0 for 4"); return r.cmd && JSON.stringify(r.args).indexOf("Top <3 of 10>") >= 0; })());

  // ---- sort: a column where the rows go -----------------------------------------------------------------------------
  var s4 = door("4b_library", "door-sheet-sort"), s2 = door("2b_auto", "door-sheet-sort");
  ok("the 4B wrote sort C by C down and the 2B sort C; each was sent another sheet's cells (such as A2:D9)", /sort C by C down/.test(s4.first) && /such as A2:D9/.test(s4.rejected) && /^sort C$/m.test(s2.reply) && /such as A2:D9/.test(s2.why));
  t1 = try1("door-sheet-sort", s4.first);
  ok("...it goes back now with the line for this sheet, and that line passes", !t1.pass && /For the rows of the table, each kept whole, the line is: sort A2:D5 by C down$/.test(t1.problems[0]) && try1("door-sheet-sort", blk("SHEET EDIT", ["sort A2:D5 by C down"])).pass, t1.problems);
  t1 = try1("door-sheet-sort", s2.reply);
  ok("...with no way written the line has none, and what the word down does is said before it, never after", /The word down after the line puts the largest first\. For the rows of the table, each kept whole, the line is: sort A2:D5 by C$/.test(t1.problems[0]), t1.problems);
  function sortOn(rows, line) { var ds = D.get("sheet"), back = D.stand("sheet", ds.fromSpec({ title: "T", rows: rows })), r = RD.line(ds, line); back(); return r; }
  ok("where Lantern is not sure which rows are the table's, the line goes back as before: a total under them, all words, a gap",
    [[["Item", "Price"], ["Bread", 2], ["Rice", 1], ["Total", "=SUM(B2:B3)"]], [["Ann", "Lee"], ["Bob", "Kay"], ["Cy", "Moe"]], [["Item", "Price"], ["Bread", 2], ["Rice", ""], ["Oil", 4]]].every(function (rows) { var r = sortOn(rows, "sort B by B"); return r.problem && !/the line is: sort/.test(r.problem); }));
  ok("...and a sort written with its rows is read as it always was", (function () { var r = sortOn([["Item", "Price"], ["Bread", 2], ["Rice", 1]], "sort A2:B3 by B down"); return !!r.cmd && !r.problem; })());

  // ---- a heading with nothing under it ------------------------------------------------------------------------------
  var pc = prompt("door-sheet-cost");
  ok("four jobs of six filled A1:A5 or A1:D5 for the Cost column, whose empty cells no line showed", ["2b_auto", "08b_auto"].every(function (j) { return /fill A1:A5 =B1\*C1/.test(door(j, "door-sheet-cost").reply); }) && /fill A1:D5 =B1\*C1/.test(door("2b_library", "door-sheet-cost").reply) && /set A1:D5 = B1\*C1/.test(door("08b_library", "door-sheet-cost").reply));
  ok("...they are named now: under the heading Cost (D1) the cells D2:D5 are empty", /\nA5 Oil \| B5 1 \| C5 4\nUnder the heading \u201cCost\u201d \(D1\) nothing is typed yet: the cells D2:D5 are empty\.\n/.test(pc), pc.slice(300, 900));
  ok("a sheet with every column filled says no such thing", (function () { var ds = D.get("sheet"); return !/nothing is typed yet/.test(ds.gaps(ds.fromSpec({ title: "T", rows: [["Item", "Price"], ["Bread", 2], ["Rice", 1]] })).join("\n")); })());

  // ---- the guard: what passed still passes --------------------------------------------------------------------------
  var guard = [], lost = [], n = 0, now = 0, then = 0;
  JOBS.forEach(function (j) {
    R[j].doors.forEach(function (r) {
      var it = item(r.id);
      if (!it || it.cat !== "make") return;
      [r.first, r.reply].forEach(function (t, k) {
        if (!t || (k === 1 && r.first === r.reply)) return;
        var g = try1(r.id, t); n++; if (g.pass) now++;
        if (k === 1 && r.passed && /^[ \t*]*MAKE\s+[A-Z]/m.test(t)) { then++; guard.push(r.id); if (!g.pass) lost.push([j, r.id, g.why]); }
      });
    });
  });
  ok("every reply that passed in the run and holds its block passes today (" + guard.length + ")", guard.length >= 30 && !lost.length, lost);
  ok("of the 128 replies to a change question in the six jobs (first replies and last), 39 passed as 1.24.44 read them, 52 passed as 1.24.45 did, and 53 pass now (the 2B's C3 0.95)", n === 128 && now === 53, [n, now]);
  ok("no door is left with a stand-in, and Lantern made no errors", !D.list().some(function (d) { return D.thing(d); }) && X.errs.length === 0, X.errs);
  console.log(passes + fails + " checks, " + fails + " failed");
  console.log(fails ? "BENCH 1.24.44 DOOR ROWS: FAILED" : "ALL BENCH 1.24.44 DOOR ROW CHECKS PASS");
  process.exit(fails ? 1 : 0);
}).catch(function (e) { console.error(e); process.exit(1); });
