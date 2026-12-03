// bench_1286.js -- a reply that ends on a LOOK line (the doors' rows of lantern-1.24.44, 1.24.45 and 1.24.46). Doors lane,
// 2026-12-03.
// Nine rows of the eighteen jobs end on a line that asks Lantern to look and on nothing else, two models, three versions:
//   the 0.8B (library): "LOOK: =B2+B3+B4+B5" on all three versions; "LOOK: page 1", then "LOOK: find wiring" twice;
//   the 0.8B (auto):    "LOOK: page 1" (1.24.44);
//   the 2B (library):   "LOOK: find diagram" (1.24.45), then "LOOK: page 9" (1.24.46), which the bench PASSED: the grader
//                       read the line as an answer that names page 9.
// Each is four replies of the same few tokens (a row's tokens are four times its line's): the model wrote the line, was
// shown what Lantern found, wrote the line again, was told "That is already above" twice, and Chat stopped looking. The
// person was then shown the line as the answer. Lantern knew what it had found each time.
// What changed: a last reply that holds LOOK lines and nothing else ends on what Lantern found, said as Lantern's, and
// never on the line (Lantern.chatLast, a hook where Chat's loop ends; AI_DOOR_ACT's lookEnd). What the AI wrote after
// LOOK: is said in its own words. A reply with a sentence of its own in it, or a sentence after LOOK:, stays the AI's.
// What is NOT here: a model's reply to anything. Whether a small model, shown the line less, would answer instead is for a
// run to say. The other door rows of 1.24.46 (tests/fixtures/door_rows_1286_*.json) have been read for this one thing only.
// Usage: node tests/bench_1286.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
function fixture(name) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8")); }
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 1800)); } }

B.boot(process.argv[2]).then(async function (X) {
  var L = X.L, D = X.D, DA = L.aiDoorAct;
  var JOBS = ["4b_auto", "4b_library", "2b_auto", "2b_library", "08b_auto", "08b_library"], VERS = ["1284", "1285", "1286"], R = {};
  VERS.forEach(function (v) { R[v] = {}; JOBS.forEach(function (j) { R[v][j] = fixture("door_rows_" + v + "_" + j + ".json"); }); });
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b")).filter(function (q) { return /^door-/.test(q.id); });
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  function setup(it) { var us = (L.aiBenchSetup || []).map(function (f) { return f(it); }).filter(function (u) { return typeof u === "function"; }); return function () { us.forEach(function (u) { u(); }); }; }
  function onlyLook(reply) { var ls = String(reply || "").split("\n").filter(function (l) { return /\S/.test(l); }); return ls.length > 0 && ls.every(function (l) { return /^[ \t*]*LOOK[ \t*]*:/.test(l); }); }
  // a turn through Chat with a model that writes these replies (the last one again when they run out); what a person
  // would be shown is kept: the AI's bubbles, Lantern's notes, the views
  async function turn(id, replies, o) {
    o = o || {};
    var it = item(id), u = o.noSetup ? function () {} : setup(it), k = 0, log = [], hist = o.hist || [], calls = [];
    var ui = { note: function (t) { log.push(["note", t]); }, reply: function (t) { log.push(["ai", t]); }, answer: function (t) { log.push(["answer", t]); },
      node: function (fn) { var n = fn(); if (n) log.push(["view", n.textContent, n]); }, tool: function () {}, status: function () {} };
    var q = o.q || (it.turns ? it.turns[it.turns.length - 1] : it.q), rec;
    try { rec = await L.CHAT.turn(hist, q, o.headless ? {} : ui, { headless: !!o.headless, call: function (m) { calls.push(m); var r = replies[Math.min(k++, replies.length - 1)]; return Promise.resolve(typeof r === "function" ? r(m) : r); } }); }
    finally { if (!o.keepOpen) u(); }
    var g = it.turns ? L.aiBench.grade(it, rec.final, { turns: [rec], text: rec.final }) : null;
    return { rec: rec, log: log, hist: hist, calls: calls, pass: g ? !!g.pass : null, why: g ? g.why : "", back: u };
  }
  var LEAD = /^The AI\u2019s last reply was only a line asking Lantern to look at the (video|sheet|PDF) open in the (Video|Sheets|PDF) tile/;

  // ---- the rows as they were ------------------------------------------------------------------------------------------
  var only = [];
  VERS.forEach(function (v) { JOBS.forEach(function (j) { R[v][j].doors.forEach(function (r) { if (onlyLook(r.reply)) only.push({ v: v, j: j, id: r.id, reply: r.reply, passed: !!r.passed, tokens: r.tokens, cat: r.cat }); }); }); });
  ok("boot clean; eighteen jobs of 17 door rows each, on 1.24.44, 1.24.45 and 1.24.46", X.errs.length === 0 && VERS.every(function (v) { return JOBS.every(function (j) { return R[v][j].doors.length === 17 && R[v][j].lantern === "1.24.4" + v.slice(3); }); }), X.errs);
  ok("door questions passed on 1.24.46: 15 and 17 of 17 by the 4B, 11 and 15 by the 2B, 11 and 6 by the 0.8B (75 of 102; 74 on 1.24.45)",
    JOBS.map(function (j) { return R["1286"][j].doors.filter(function (r) { return r.passed; }).length; }).join() === "15,17,11,15,11,6", JOBS.map(function (j) { return R["1286"][j].doors.filter(function (r) { return r.passed; }).length; }));
  ok("nine rows end on LOOK lines and nothing else: the 0.8B and the 2B, on every one of the three versions, all of them questions about the thing",
    only.map(function (r) { return r.v + " " + r.j + " " + r.id + " " + r.reply; }).join("; ") ===
      "1284 08b_auto door-look-pdf LOOK: page 1; 1284 08b_library door-look-sheet-sum LOOK: =B2+B3+B4+B5; 1284 08b_library door-look-pdf LOOK: page 1; " +
      "1285 2b_library door-look-pdf LOOK: find diagram; 1285 08b_library door-look-sheet-sum LOOK: =B2+B3+B4+B5; 1285 08b_library door-look-pdf LOOK: find wiring; " +
      "1286 2b_library door-look-pdf LOOK: page 9; 1286 08b_library door-look-sheet-sum LOOK: =B2+B3+B4+B5; 1286 08b_library door-look-pdf LOOK: find wiring" &&
    only.every(function (r) { return r.cat === "chat"; }), only);
  ok("...the same line by the same model on three versions (the sum) and on two (find wiring): about the question, and work", only.filter(function (r) { return r.j === "08b_library" && r.reply === "LOOK: =B2+B3+B4+B5"; }).length === 3 && only.filter(function (r) { return r.reply === "LOOK: find wiring"; }).length === 2);
  ok("...eight failed, and the ninth (the 2B, 1.24.46: LOOK: page 9) the bench passed, its grader reading the line as naming the page", only.filter(function (r) { return !r.passed; }).length === 8 && only.filter(function (r) { return r.passed; })[0].reply === "LOOK: page 9");
  ok("...each row\u2019s tokens are four replies of its line (20 to 48)", only.every(function (r) { return r.tokens >= 20 && r.tokens <= 48 && r.tokens % 4 === 0 || r.tokens === 23; }), only.map(function (r) { return r.tokens; }));

  // ---- the same rows now: what Lantern found, said as Lantern's, and never the line -----------------------------------
  var seenReply = {}, now = [];
  for (var i = 0; i < only.length; i++) {
    var r = only[i], t = await turn(r.id, [r.reply], { headless: true });
    now.push({ id: r.id, reply: r.reply, final: t.rec.final, pass: t.pass, why: t.why, rounds: t.rec.rounds, rec: t.rec, hist: t.hist });
  }
  ok("each is still four rounds (Chat looks, says \u201cThat is already above\u201d twice, and stops): nothing was changed in what the model is sent",
    now.every(function (n) { return n.rounds === 4; }), now.map(function (n) { return n.rounds; }));
  ok("each ends on Lantern\u2019s own words: who asked what, then what Lantern found, said to be Lantern\u2019s reading and not the AI\u2019s",
    now.every(function (n) { return LEAD.test(n.final) && / This is what Lantern found when it looked for this question\. It is Lantern\u2019s own reading, not the AI\u2019s:\n/.test(n.final) && n.rec.byLantern === true && n.rec.aiLast === n.reply; }), now.map(function (n) { return n.final; }));
  ok("...and never on the line: no LOOK anywhere in what the turn ends on, and what the AI asked for is in quotation marks",
    now.every(function (n) { return !/LOOK/.test(n.final) && n.final.indexOf("\u201c" + n.reply.replace(/^LOOK: /, "") + "\u201d") > 0; }), now.map(function (n) { return n.final; }));
  function fin(reply) { return now.filter(function (n) { return n.reply === reply; })[0]; }
  ok("find wiring: The word \u201cwiring\u201d is on page 9.", /:\nThe word \u201cwiring\u201d is on page 9\.$/.test(fin("LOOK: find wiring").final), fin("LOOK: find wiring").final);
  ok("find diagram: The word \u201cdiagram\u201d is on page 9.", /:\nThe word \u201cdiagram\u201d is on page 9\.$/.test(fin("LOOK: find diagram").final));
  ok("the sum: In this sheet, =B2+B3+B4+B5 gives 11.", /:\nIn this sheet, =B2\+B3\+B4\+B5 gives 11\.$/.test(fin("LOOK: =B2+B3+B4+B5").final));
  ok("page 9: the page\u2019s own words", /:\nPage 9 of 12 reads:\nWiring diagram for the motor\.$/.test(fin("LOOK: page 9").final), fin("LOOK: page 9").final);
  ok("page 1: the page\u2019s own words, which do not answer the question; Lantern says what it found and no more", /:\nPage 1 of 12 reads:\nPump manual\. Contents\.$/.test(fin("LOOK: page 1").final), fin("LOOK: page 1").final);
  ok("the bench\u2019s graders, on what the person is now shown: the word found and the sum pass (six rows that failed); page 1 does not, rightly",
    now.filter(function (n) { return /find (wiring|diagram)|=B2/.test(n.reply); }).every(function (n) { return n.pass; }) && now.filter(function (n) { return n.reply === "LOOK: page 1"; }).every(function (n) { return !n.pass; }),
    now.map(function (n) { return [n.reply, n.pass, n.why]; }));
  // (kept as it falls: the person is shown page 9 and its words, "Wiring diagram for the motor."; the grader wants a sentence
  // that says which page, and Lantern\u2019s text is not written to a grader)
  ok("...and LOOK: page 9, which the bench passed as a line, is graded on what Lantern read out: the grader does not take a page\u2019s heading for an answer, and the row fails",
    fin("LOOK: page 9").pass === false && fin("LOOK: page 9").why === "the answer names no page, not page 9 alone", [fin("LOOK: page 9").pass, fin("LOOK: page 9").why]);
  ok("what stays in the conversation in the line\u2019s place is what Lantern found, so the next question is not asked under a LOOK line",
    now.every(function (n) { var a = n.hist[n.hist.length - 1]; return a.role === "assistant" && !/LOOK/.test(a.content) && n.final.slice(-a.content.length) === a.content; }), now.map(function (n) { return n.hist[n.hist.length - 1]; }));

  // ---- what a person sees in Chat ------------------------------------------------------------------------------------
  var p1 = await turn("door-look-pdf", ["LOOK: find wiring"]);
  var views = p1.log.filter(function (e) { return e[0] === "view"; }), lastView = views[views.length - 1];
  ok("in Chat: the AI\u2019s four bubbles as it wrote them, then one view of Lantern\u2019s: who asked, and the finding in a box of its own",
    p1.log.filter(function (e) { return e[0] === "ai"; }).length === 4 && views.length === 1 && LEAD.test(lastView[1]) && !!lastView[2].querySelector(".physresult") &&
    lastView[2].querySelector(".physresult").textContent === "The word \u201cwiring\u201d is on page 9." && !p1.log.some(function (e) { return e[0] === "answer"; }), p1.log.map(function (e) { return e.slice(0, 2); }));
  ok("...and not the sentence that goes under an AI\u2019s own answer (\u201cThe AI answered from what Lantern showed it\u201d)", !p1.log.some(function (e) { return /The AI answered from what Lantern showed it/.test(e[1]); }));
  var p2 = await turn("door-look-pdf", ["LOOK: find wiring", "The wiring diagram is on page 9."]);
  ok("a model that answers after looking is as before: its own sentence, the note under it, nothing of Lantern\u2019s in its place",
    p2.rec.final === "The wiring diagram is on page 9." && !p2.rec.byLantern && p2.pass && p2.log.some(function (e) { return e[0] === "view" && /The AI answered from what Lantern showed it of the PDF/.test(e[1]); }), p2.log.map(function (e) { return e.slice(0, 2); }));

  // ---- only when the reply is LOOK lines and nothing else -------------------------------------------------------------
  // every other door row of the eighteen jobs, as the model ended it: the reply stays the AI's
  var others = [], touched = [];
  VERS.forEach(function (v) { JOBS.forEach(function (j) { R[v][j].doors.forEach(function (r) { if (!onlyLook(r.reply)) others.push({ v: v, j: j, id: r.id, reply: r.reply, passed: !!r.passed, cat: r.cat }); }); }); });
  others.forEach(function (r) { var it = item(r.id), u = setup(it), e = null; try { e = DA.lookEnd(it.q, { final: r.reply }, { msgs: [] }); } finally { u(); } if (e) touched.push(r); });
  ok("the other 297 door rows, 30 of them with a LOOK line among their words: none is ended by Lantern", others.length === 297 && others.filter(function (r) { return /^[ \t*]*LOOK[ \t*]*:/m.test(r.reply); }).length === 30 && touched.length === 0,
    [others.length, others.filter(function (r) { return /^[ \t*]*LOOK[ \t*]*:/m.test(r.reply); }).length, touched.slice(0, 3)]);
  // the questions about the thing among them, through Chat again: graded as the run graded them
  var looks = others.filter(function (r) { return r.cat === "chat"; }), moved = [];
  for (i = 0; i < looks.length; i++) {
    var key = looks[i].id + "\n" + looks[i].reply;
    if (seenReply[key] === undefined) { var tt = await turn(looks[i].id, [looks[i].reply], { headless: true }); seenReply[key] = { pass: tt.pass, final: tt.rec.final, by: !!tt.rec.byLantern }; }
    if (seenReply[key].pass !== looks[i].passed || seenReply[key].by || seenReply[key].final !== looks[i].reply.replace(/^\s+|\s+$/g, "")) moved.push([looks[i].v, looks[i].j, looks[i].id, looks[i].passed, seenReply[key].pass]);
  }
  ok("the 63 other answers to a question about the thing, written again every round: each ends as the model wrote it and is graded as the run graded it", looks.length === 63 && moved.length === 0, [looks.length, moved]);

  async function end(id, reply, o) { var t0 = await turn(id, [].concat(reply), Object.assign({ headless: true }, o || {})); return t0; }
  var st = ["LOOK: The wiring diagram is on page 9.", "LOOK: page 9 has the wiring diagram", "LOOK: it is on page 9", "look: page 9", "Look: page 9 is the one.", "LOOK at page 9", "Page 9.\nLOOK: page 9", "LOOK: page 9\nIt is page 9."], kept = [];
  for (i = 0; i < st.length; i++) { var e1 = await end("door-look-pdf", st[i]); if (e1.rec.final !== st[i] || e1.rec.byLantern) kept.push([st[i], e1.rec.final]); }
  ok("a sentence after LOOK: may be the AI\u2019s answer, and stays as it wrote it; so does the word not in capitals, and a reply with a line of its own", kept.length === 0, kept);
  var e2 = await end("door-look-sheet-sum", "LOOK: The total is 11.");
  ok("...on a sheet too (LOOK: The total is 11.)", e2.rec.final === "LOOK: The total is 11." && !e2.rec.byLantern);

  // ---- what Lantern did not find is said too ---------------------------------------------------------------------------
  var n1 = await end("door-look-pdf", "LOOK: find");
  ok("the head of a line with nothing after it is not surely a part to look at: it stays (review 11: \u201cLOOK: clip\u201d was answered \u201cthere is no clip in the film\u201d)", n1.rec.final === "LOOK: find" && !n1.rec.byLantern, n1.rec.final);
  var n2 = await end("door-look-pdf", "LOOK: <what you want to see>");
  ok("the instructions\u2019 own line copied with its < >: one round, and said to be that", n2.rec.rounds === 1 && /: \u201c<what you want to see>\u201d\. \u201c<what you want to see>\u201d is the instructions\u2019 own words, with nothing written in their place\. Ask again in other words, or look in the PDF tile\.$/.test(n2.rec.final) && !/LOOK/.test(n2.rec.final), n2.rec.final);
  var n3 = await end("door-look-pdf", "LOOK:");
  ok("LOOK: and nothing after it", /^The AI\u2019s last reply was only a line asking Lantern to look at the PDF open in the PDF tile, with nothing said to look at\./.test(n3.rec.final) && !/LOOK/.test(n3.rec.final), n3.rec.final);
  var n4 = await end("door-look-pdf", ["LOOK: page 1", "LOOK: page 2", "LOOK: page 3", "LOOK: page 4"]);
  ok("four pages asked for one after another: the three Lantern read are shown, and the fourth is said not to be",
    /tile: \u201cpage 4\u201d\. This is what Lantern found/.test(n4.rec.final) && /Page 1 of 12 reads:[\s\S]*Page 2 of 12 reads:[\s\S]*Page 3 of 12 reads:\nParts of the pump\.\nLantern looked at no more than that for this question, so \u201cpage 4\u201d is not shown\.$/.test(n4.rec.final) && !/Page 4 of/.test(n4.rec.final), n4.rec.final);
  var n5 = await end("door-look-pdf", "LOOK: page 9\nLOOK: page 10");
  ok("two LOOK lines in one reply: Chat runs the first; the second is said not to be shown", /: \u201cpage 9\u201d and \u201cpage 10\u201d\. [\s\S]*Page 9 of 12 reads:\nWiring diagram for the motor\.\nLantern looked at no more than that for this question, so \u201cpage 10\u201d is not shown\.$/.test(n5.rec.final), n5.rec.final);
  var n6 = await end("door-look-pdf", "LOOK: find gearbox");
  ok("a word no page has: Lantern\u2019s own sentence, without the hint that was for the model (the LOOK line to write next)", /:\nNo page has the word \u201cgearbox\u201d \(a page that is a picture cannot be searched\)\.$/.test(n6.rec.final) && !/LOOK/.test(n6.rec.final), n6.rec.final);
  var n7 = await end("door-look-pdf", "**LOOK:** page 9");
  ok("the word in bold is the word: the page is read (its stars were looked for as words before), and said without them", L.chatCommands.filter(function (c) { return c.id === "look"; })[0].test("**LOOK:** page 4") === "page 4" && /: \u201cpage 9\u201d\. [\s\S]*Page 9 of 12 reads:/.test(n7.rec.final), n7.rec.final);

  // ---- a change question that ends on LOOK ----------------------------------------------------------------------------
  var c1 = await turn("door-pdf-find", ["LOOK: find warranty"]);
  ok("asked for a change: Lantern says that no plan was written, what it found, and (as before) that nothing was changed",
    c1.rec.final === "The AI\u2019s last reply was only a line asking Lantern to look at the PDF open in the PDF tile: \u201cfind warranty\u201d. It wrote no plan for the change. This is what Lantern found when it looked for this question. It is Lantern\u2019s own reading, not the AI\u2019s:\nThe word \u201cwarranty\u201d is on page 4." &&
    c1.log.filter(function (e) { return e[0] === "view" && /Nothing in the PDF was changed/.test(e[1]); }).length === 1, [c1.rec.final, c1.log.map(function (e) { return e.slice(0, 2); })]);
  var c2 = await turn("door-sheet-change", ["MAKE SHEET EDIT: the price\nset C3 0.95\nEND"]);
  ok("a change question answered with its block is as before", !c2.rec.byLantern && !!c2.rec.made && c2.rec.made.ok === true, [c2.rec.final, c2.rec.made && c2.rec.made.problems]);
  var c3 = await turn("door-sheet-change", ["MAKE SHEET EDIT: the price\nfrobnicate C3\nEND", "LOOK: C3"]);
  ok("a plan Lantern sent back, answered only with LOOK: said to be a plan that could not be carried out, with no other after it, and nothing changed (review 10: nothing said so)",
    c3.rec.byLantern && /: \u201cC3\u201d\. The plan it wrote before that could not be carried out, and it wrote no other: nothing in the sheet was changed\. This is what Lantern found/.test(c3.rec.final) && !/wrote no plan for/.test(c3.rec.final), c3.rec.final);

  // ---- after review 10 (tests/review10_doors_1286.js replays its 932 cases) ---------------------------------------------
  var bareAns = ["LOOK: 750", "LOOK: 11", "LOOK: No", "LOOK: yes", "LOOK: none", "LOOK: 6 seconds", "LOOK: =SUM(B2:B5) = 11", "LOOK: =SUM(B2:B5) gives 11", "LOOK: B2:B5 (the Qty column)", "LOOK: E3: 530", "LOOK: page 3 -> wiring"], spoiled = [];
  for (i = 0; i < bareAns.length; i++) { var e3 = await end("door-look-sheet-sum", bareAns[i]); if (e3.rec.final !== bareAns[i] || e3.rec.byLantern) spoiled.push([bareAns[i], e3.rec.final]); }
  ok("what may be a bare answer after the word (a figure, a figure and its unit, yes or no, a formula with its result, a remark in brackets) stays as the AI wrote it", spoiled.length === 0, spoiled);
  var m1 = await end("door-look-pdf", "LOOK: page 99");
  ok("a page that is not there: what Lantern told the model is told to the person (it was dropped: \u201ccould show nothing\u201d)", m1.rec.byLantern && /own reading, not the AI\u2019s:\nThe PDF has 12 pages, numbered 1 to 12: a page asked for is not one of them\.$/.test(m1.rec.final), m1.rec.final);
  var m2 = await end("door-look-pdf", "LOOK: video clip 2");
  ok("a tile named in the line with nothing open in it: said (the end said Lantern had not looked, the note that it had)", m2.rec.byLantern && /:\nNo video is open in the Video tile\.$/.test(m2.rec.final) && !/did not look/.test(m2.rec.final), m2.rec.final);
  // ---- after review 11: only what the line\u2019s own < > asks for ----------------------------------------------------------
  var r11 = ["LOOK: page 9 wiring", "LOOK: page 9 here", "LOOK: page 9.5", "LOOK: find page 9", "LOOK: find the word wiring", "LOOK: find wiring page 9", "LOOK: page"], sp11 = [];
  for (i = 0; i < r11.length; i++) { var e4 = await end("door-look-pdf", r11[i]); if (e4.rec.final !== r11[i] || e4.rec.byLantern) sp11.push([r11[i], e4.rec.final]); }
  ok("after page, a number and no word; after find, plain words and no number: anything else may be the answer, and stays", sp11.length === 0, sp11);
  var s11 = ["LOOK: =11", "LOOK: =SUM(B2:B5) 11", "LOOK: =SUM(B2:B5) \u2192 11", "LOOK: =\u0022Oil\u0022", "LOOK: =TRUE", "LOOK: =2+5+3+1", "LOOK: =Qty", "LOOK: B2 5"], ss11 = [];
  for (i = 0; i < s11.length; i++) { var e5 = await end("door-look-sheet-sum", s11[i]); if (e5.rec.final !== s11[i] || e5.rec.byLantern) ss11.push([s11[i], e5.rec.final]); }
  ok("a formula that names no cell, or has anything standing after it, may be the answer, and stays (\u201c=25 gives 25\u201d was said as Lantern\u2019s own reading)", ss11.length === 0, ss11);
  var v11 = ["LOOK: clip 2 garden.mp4", "LOOK: clip 2 6 seconds", "LOOK: clip number 2", "LOOK: clips and sounds", "LOOK: clip"], sv11 = [];
  for (i = 0; i < v11.length; i++) { var e6 = await end("door-look-video", v11[i]); if (e6.rec.final !== v11[i] || e6.rec.byLantern) sv11.push([v11[i], e6.rec.final]); }
  ok("...and a clip\u2019s number with a word after it", sv11.length === 0, sv11);
  var g11 = await end("door-look-pdf", "LOOK: pages 1 to 6");
  ok("six pages asked for, four read: the person is told that only the first four are shown (the note went to the model alone)", g11.rec.byLantern && /Page 4 of 12 reads:[\s\S]*\(only the first 4 of the pages asked for are shown\)/.test(g11.rec.final) && !/Page 5 of/.test(g11.rec.final) && !/LOOK/.test(g11.rec.final), g11.rec.final);
  var m3 = await end("door-look-pdf", "LOOK: page 9\nLOOK: page 10");
  ok("two lines are \u201clines\u201d", /^The AI\u2019s last reply was only lines asking Lantern to look at the PDF/.test(m3.rec.final), m3.rec.final);

  // ---- the thing, the question and the turn it was found in -------------------------------------------------------------
  var itp = item("door-look-pdf"), up = setup(itp), hist2 = [];
  var a1 = await turn("door-look-pdf", ["LOOK: find wiring", "It is on page 9."], { hist: hist2, noSetup: true, headless: true });
  var a2 = await turn("door-look-pdf", ["LOOK: <its number>"], { hist: hist2, noSetup: true, headless: true });
  up();
  ok("the same question asked again in one conversation: what was found the first time is not said of the second (nothing was looked at in it)",
    a1.rec.final === "It is on page 9." && a2.rec.byLantern && !/wiring\u201d is on page 9/.test(a2.rec.final) && /nothing written in their place/.test(a2.rec.final), [a1.rec.final, a2.rec.final]);
  var nd = await turn("door-look-pdf", ["LOOK: find wiring"], { noSetup: true, headless: true });
  ok("with nothing open the turn is not the door\u2019s to end: as before", !nd.rec.byLantern, nd.rec.final);
  ok("a question that is no door\u2019s, ended on a line that begins LOOK: -- not touched", DA.lookEnd("What is the boiling point of water at sea level?", { final: "LOOK: page 3" }, { msgs: [] }) === null);
  ok("the hook is there for Chat to find, and Chat runs without it", Array.isArray(L.chatLast) && L.chatLast.indexOf(DA.lookEnd) >= 0);
  var held = L.chatLast; L.chatLast = undefined;
  var w0 = await end("door-look-pdf", "LOOK: find wiring"); L.chatLast = held;
  ok("...without the hook the turn ends as it did (the line)", w0.rec.final === "LOOK: find wiring" && !w0.rec.byLantern);

  console.log(passes + " passed, " + fails + " failed");
  console.log(fails ? "BENCH 1.24.46 LOOK ROW CHECKS FAILED" : "ALL BENCH 1.24.46 LOOK ROW CHECKS PASS");
  process.exit(fails ? 1 : 0);
}).catch(function (e) { console.log("ERROR", e && e.stack || e); process.exit(1); });
