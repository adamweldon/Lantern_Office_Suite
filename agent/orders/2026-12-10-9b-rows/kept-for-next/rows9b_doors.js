// rows9b_doors.js -- the lead's acceptance test for the order "A change on a door block's header line, with lines under
// it, is the block's first line" (agent/orders/2026-12-10-9b-rows/d1-door-header.md), written from the order alone.
// The 9B on 1.24.52 wrote MAKE PDF EDIT: keep pages 1,2,3,4 / rotate pages 2 right, and MAKE PDF EDIT: move page 12 to 1 /
// number pages (tests/fixtures/bench_run_1.24.52_9B.json): the header was taken as the block's name, its change was
// dropped with nothing said, and the person was offered half of what they asked. Decided: with lines under it, a header
// that reads whole as a command of the door (R.titled) is the block's first line, and said; unless a line under it uses
// the same command, when the whole header is a name as before. Narrowed after review 1 (2026-12-10): also a name when a
// line under it does the same kind of change, the block has a problem with or without it, the lines under it would be
// said otherwise with it, or a line under it holds the text it types. Nothing else moves: every bench ideal, every header that
// is a name or restates a line below, the no-line-under-it path, joined blocks, and every real door reply of the small
// models (tests/fixtures/door_rows_*) but the five that now pass. What the untouched Lantern gave is kept in
// tests/fixtures/rows9b_doors_before.json (recorded before the change), and the "as today" checks compare with it.
// Usage: node tests/rows9b_doors.js [inner.html]   (or LANTERN_SRC=<inner.html>)
"use strict";
var path = require("path"), fs = require("fs"), crypto = require("crypto");
var B = require("./doors_boot.js");
var fails = 0, n = 0;
function ok(name, cond, info) {
  n++;
  if (cond) { console.log("PASS  " + name); return; }
  fails++; console.log("FAIL  " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 900)));
}
function fixture(name) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8")); }
var BEFORE = fixture("rows9b_doors_before.json"), ROWS9B = fixture("bench_run_1.24.52_9B.json");
var HEAD = /\(Lantern read th(is change|ese changes) from the block\u2019s first line, after MAKE /;
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function range(a, b) { var r = [], i; for (i = a; i <= b; i++) r.push(i); return r; }

// narrowed after review 1, 2026-12-10: three cases now read as the untouched Lantern reads them; that Lantern (the
// repository's src/lantern.inner.html) is booted beside the one tested, and those cases are compared with it.
var UNTOUCHED = path.join(__dirname, "..", "src", "lantern.inner.html");
B.boot(UNTOUCHED).then(function (S0) { return B.boot(process.argv[2] || process.env.LANTERN_SRC).then(function (X) { X.S0 = S0; return X; }); }).then(function (X) {
  var L = X.L, D = X.D, act = L.aiAct;
  ok("Lantern starts with no errors, and the three doors are there", X.errs.length === 0 && D && D.list().map(function (d) { return d.id; }).join() === "video,sheet,pdf", X.errs.slice(0, 2));
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b")).filter(function (q) { return /^door-/.test(q.id); });
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  function setup(it) { var us = (L.aiBenchSetup || []).map(function (f) { return f(it); }).filter(function (u) { return typeof u === "function"; }); return function () { us.forEach(function (u) { u(); }); }; }
  // try1(id, reply) -> the reply built and graded on the bench question's own stand-in
  function try1(id, reply) {
    var it = item(id), u = setup(it), m = null, g;
    try { m = act.build(reply, it.q); g = L.aiBench.grade(it, reply, { made: m }); } catch (e) { g = { pass: false, why: "threw " + e.message }; }
    u();
    var p = (m && m.plan) || {};
    return { pass: !!g.pass, why: String(g.why || ""), ok: !!(m && m.ok), problems: (m && m.problems) || [], said: p.said || [], steps: p.steps || [],
      pages: p.pages, turned: p.turned, stamps: p.stamps, cells: p.cells, clips: p.clips && p.clips.map(function (c) { return c.name; }), title: m && m.title, rounds: m && m.rounds };
  }
  // trySrc(id, reply) -> try1's fields on the untouched Lantern; asSrc(a, b) compares what a person and the model see
  function trySrc(id, reply) {
    var L0 = X.S0.L, Q0 = L0.aiBench.questions("a").concat(L0.aiBench.questions("b")), it = Q0.filter(function (q) { return q.id === id; })[0];
    var us = (L0.aiBenchSetup || []).map(function (f) { return f(it); }).filter(function (u) { return typeof u === "function"; }), m = null, g;
    try { m = L0.aiAct.build(reply, it.q); g = L0.aiBench.grade(it, reply, { made: m }); } catch (e) { g = { pass: false, why: "threw " + e.message }; }
    us.forEach(function (u) { u(); });
    var p = (m && m.plan) || {};
    return { pass: !!g.pass, why: String(g.why || ""), ok: !!(m && m.ok), problems: (m && m.problems) || [], said: p.said || [], steps: p.steps || [],
      pages: p.pages, turned: p.turned, stamps: p.stamps, cells: p.cells, clips: p.clips && p.clips.map(function (c) { return c.name; }), title: m && m.title, rounds: m && m.rounds };
  }
  function view(t) { return [t.pass, t.ok, t.problems, t.said, t.steps.map(function (x) { return x.words; }), t.pages, t.turned, t.stamps, t.cells, t.clips, t.title]; }
  function asSrc(id, reply) { var a = try1(id, reply), b = trySrc(id, reply); return { t: a, src: b, same: same(view(a), view(b)) }; }
  function nameOnly(t, header) { return t.title === header && !t.said.some(function (x) { return /first line/.test(x); }); }
  function nineB(id) { return ROWS9B.filter(function (r) { return r.id === id; })[0]; }

  // ---- 1. the 9B's keep and turn ------------------------------------------------------------------------------------
  var r1 = nineB("door-pdf-keep-turn");
  ok("the 9B's reply is the one the order names, and it failed on 1.24.52", r1 && r1.reply === "MAKE PDF EDIT: keep pages 1,2,3,4\nrotate pages 2 right\nEND" && !r1.pass, r1 && r1.reply);
  var t = try1("door-pdf-keep-turn", r1.reply);
  ok("1. keep pages 1,2,3,4 on the header, rotate under it: passes", t.pass, t.why);
  ok("1. ...pages 1 to 4 kept, page 2 turned right, and nothing else", same(t.pages, [1, 2, 3, 4]) && same(t.turned, { "2": 90 }) && t.ok && !t.problems.length, [t.pages, t.turned, t.problems]);
  ok("1. ...two sentences: the keep first, said to have been read from the first line after MAKE PDF EDIT:",
    t.said.length === 2 && /^Kept pages 1 to 4/.test(t.said[0]) && /read this change from the block\u2019s first line, after MAKE PDF EDIT:/.test(t.said[0]) && /^Turned page 2 a quarter turn to the right\.$/.test(t.said[1]), t.said);
  ok("1. ...the sentence is the order's own words, at the end of the first: (Lantern read this change from the block\u2019s first line, after MAKE PDF EDIT:, where a name usually stands.)",
    / \(Lantern read this change from the block\u2019s first line, after MAKE PDF EDIT:, where a name usually stands\.\)$/.test(t.said[0] || ""), t.said[0]);
  ok("1. ...nothing goes back to the model, and the plan keeps the header as its title (Apply's undo name)", t.ok && !t.problems.length && t.title === "keep pages 1,2,3,4", [t.problems, t.title]);

  // ---- 2. the 9B's last page to the front, numbered ---------------------------------------------------------------
  var r2 = nineB("door-pdf-front-number");
  ok("the 9B's second reply is the one the order names, and it failed on 1.24.52", r2 && r2.reply === "MAKE PDF EDIT: move page 12 to 1\nnumber pages\nEND" && !r2.pass, r2 && r2.reply);
  t = try1("door-pdf-front-number", r2.reply);
  ok("2. move page 12 to 1 on the header, number pages under it: passes", t.pass, t.why);
  ok("2. ...pages 12, 1 to 11, numbered", same(t.pages, [12].concat(range(1, 11))) && same(t.stamps, [{ numbers: true }]), [t.pages, t.stamps]);
  ok("2. ...the move said first, as read from the first line", t.said.length === 2 && /^Moved page 12 to place 1/.test(t.said[0]) && /read this change from the block\u2019s first line, after MAKE PDF EDIT:/.test(t.said[0]) && /^Numbered the pages/.test(t.said[1]), t.said);

  // ---- 3. Sheets ------------------------------------------------------------------------------------------------------
  // narrowed after review 1, 2026-12-10: fill and total are both writes, and the total's sentence would change with the fill done first, so the header is a name as today
  var c3 = asSrc("door-sheet-cost", "MAKE SHEET EDIT: fill D2:D5 =B2*C2\ntotal D2:D5 in D6\nEND"); t = c3.t;
  ok("3. Sheets: fill D2:D5 =B2*C2 on the header, total under it: as today (the header a name), the same as the untouched Lantern", c3.same && nameOnly(t, "fill D2:D5 =B2*C2"), [view(t), view(c3.src)]);

  // ---- 4. Video ------------------------------------------------------------------------------------------------------
  t = try1("door-video-order-fade", "MAKE VIDEO EDIT: move 3 to 1\nfade out 2\nEND");
  ok("4. Video: move 3 to 1 on the header, fade under it: passes, market.mp4 first", t.pass && same(t.clips, ["market.mp4", "street.mp4", "garden.mp4"]) && /after MAKE VIDEO EDIT:/.test(t.said[0]) && t.said.length === 2, [t.why, t.clips, t.said]);
  t = try1("door-video-swap-dissolve-b", "MAKE VIDEO EDIT: move 1 to 3\ndissolve 3 2\nEND");
  ok("4. Video (set B): move 1 to 3 on the header, dissolve under it: passes", t.pass && same(t.clips, ["vows.mp4", "dance.mp4", "arrival.mp4"]) && /after MAKE VIDEO EDIT:/.test(t.said[0]), [t.why, t.clips, t.said]);

  // ---- 5. unchanged: a header whose command is used below is a name, as today ----------------------------------------
  t = try1("door-video-trim", "MAKE VIDEO EDIT: trim start 5\ntrim start 3\nEND");
  ok("5. trim start 5 over trim start 3: the lines' own detail, as today (passes, one sentence, no first line)", t.pass && t.said.length === 1 && !/first line/.test(t.said[0]), t.said);
  t = try1("door-video-trim", "MAKE VIDEO EDIT: trim start 3\ntrim start 3\nEND");
  ok("5. trim start 3 over trim start 3: said exactly as today, nothing about a line written twice",
    same(t.said, ["Took the first 3 seconds off; the film is now 21 seconds long."]) && t.pass, t.said);
  t = try1("door-pdf-delete", "MAKE PDF EDIT: Delete pages 3 to 5\ndelete pages 3\nEND");
  ok("5. Delete pages 3 to 5 over delete pages 3: only page 3 out, as today", same(t.pages, [1, 2].concat(range(4, 12))) && same(t.said, ["Took out page 3; 11 pages left."]), [t.pages, t.said]);
  t = try1("door-pdf-delete", "MAKE PDF EDIT: Remove pages 3 to 5\ndelete pages 3 4 5\nEND");
  ok("5. the 4B's Remove pages 3 to 5 over delete pages 3 4 5: the line alone, as today", same(t.pages, [1, 2].concat(range(6, 12))) && same(t.said, ["Took out pages 3 to 5; 9 pages left."]), [t.pages, t.said]);
  t = try1("door-sheet-add-row-b", "MAKE SHEET EDIT: set A7 Femi\nset B7 81\nEND");
  ok("5. set A7 Femi over set B7 81 (the same command below): only B7 set, as today", t.cells && t.cells.B7 === "81" && !t.cells.A7 && t.said.length === 1 && !/first line/.test(t.said[0]), [t.cells && t.cells.A7, t.said]);
  var moved = [], failed = [], ideals = Q.filter(function (q) { return q.cat === "make"; });
  ideals.forEach(function (q) { var g = try1(q.id, q.ideal); if (!g.pass) failed.push([q.id, g.why]); if (!same(g.said, BEFORE.ideals[q.id])) moved.push([q.id, BEFORE.ideals[q.id], g.said]); });
  ok("5. every bench door ideal (" + ideals.length + ", sets A and B) passes, each said word for word as today", ideals.length === Object.keys(BEFORE.ideals).length && !failed.length && !moved.length, [failed, moved.slice(0, 3)]);

  // ---- 6. a header that is a name ------------------------------------------------------------------------------------
  t = try1("door-pdf-keep-turn", "MAKE PDF EDIT: First four pages\nkeep pages 1-4\nEND");
  ok("6. First four pages over keep pages 1-4: a name; nothing said of a first line", same(t.pages, [1, 2, 3, 4]) && same(t.said, ["Kept pages 1 to 4 and took the rest out; 4 pages left."]) && t.title === "First four pages", [t.said, t.title]);

  // ---- 7. a header change and a sentence under it ---------------------------------------------------------------------
  // narrowed after review 1, 2026-12-10: the block has a problem without the header (the sentence), so it is read exactly as before
  var c7 = asSrc("door-pdf-delete", "MAKE PDF EDIT: delete pages 2\nI removed the second page as asked.\nEND"); t = c7.t;
  ok("7. delete pages 2 on the header, a sentence under it: as today (the header a name, the sentence questioned), the same as the untouched Lantern", c7.same && nameOnly(t, "delete pages 2"), [view(t), view(c7.src)]);

  // ---- 8. a header change and a line that cannot be done --------------------------------------------------------------
  t = try1("door-pdf-keep-turn", "MAKE PDF EDIT: keep pages 1-4\nrotate pages 2 sideways\nEND");
  ok("8. keep pages 1-4 on the header, rotate pages 2 sideways under it: not ok, one problem naming that line, nothing done",
    !t.ok && t.problems.length === 1 && /\u201crotate pages 2 sideways\u201d/.test(t.problems[0]) && !t.said.length && !t.steps.length && !t.pass, [t.problems, t.said, t.steps.length]);

  // ---- the order's other points --------------------------------------------------------------------------------------
  // form changed in round 3, 2026-12-10: the header is read only when the question holds a word asking for a change of its kind;
  // "Remove pages 3 to 5 from my PDF" does not ask for numbering, so the block is read as the untouched Lantern reads it
  var c2 = asSrc("door-pdf-delete", "MAKE PDF EDIT: delete pages 2; number pages\nrotate pages 3 right\nEND"); t = c2.t;
  ok("a header that splits into two changes: read as src (the question does not ask for numbering)",
    c2.same && nameOnly(t, "delete pages 2; number pages"), [view(t), view(c2.src)]);
  // narrowed after review 1, 2026-12-10: a header that cannot be done gives the block a problem with it, so it is read as before: number pages done, nothing said of a first line
  var c15 = asSrc("door-pdf-delete", "MAKE PDF EDIT: delete pages 15\nnumber pages\nEND"); t = c15.t;
  ok("a header change that cannot be done: as today (number pages done, nothing said of a first line), the same as the untouched Lantern",
    c15.same && nameOnly(t, "delete pages 15") && same(t.steps.map(function (x) { return x.words; }), ["number pages"]) && t.ok, [view(t), view(c15.src)]);
  t = try1("door-video-trim", "MAKE VIDEO EDIT: trim start 3\nEND");
  ok("no line under the header: as today, with today's sentence", t.pass && same(t.said, ["Took the first 3 seconds off; the film is now 21 seconds long. (The block had no line under its first one: Lantern read this change from that first line, after MAKE VIDEO EDIT:.)"]), t.said);
  t = try1("door-pdf-delete", "MAKE PDF EDIT: First\ndelete pages 2\nEND\nMAKE PDF EDIT: number pages\nrotate pages 3 right\nEND");
  ok("joined blocks: the second block's header stays a name, as today", same(t.steps.map(function (s) { return s.words; }), ["delete pages", "rotate pages"]) && same(t.said, ["Took out page 2; 11 pages left.", "Turned page 3 a quarter turn to the right."]) && t.title === "First", [t.said, t.title]);

  // ---- 9. the real rows ------------------------------------------------------------------------------------------------
  var files = fs.readdirSync(path.join(__dirname, "fixtures")).filter(function (f) { return /^door_rows_.*\.json$/.test(f); }).sort(), now = {}, keys = [];
  files.forEach(function (f) {
    var F = fixture(f), job = f.replace(/^door_rows_|\.json$/g, "");
    F.doors.forEach(function (r) {
      var it = item(r.id);
      if (!it || it.cat !== "make") return;
      [["first", r.first], ["reply", r.reply]].forEach(function (x) {
        if (!x[1] || (x[0] === "reply" && r.first === r.reply)) return;
        var g = try1(r.id, x[1]), k = job + ":" + r.id + ":" + x[0];
        now[k] = { pass: g.pass, h: crypto.createHash("sha1").update(JSON.stringify([g.said, g.problems])).digest("hex").slice(0, 10) };
        keys.push(k);
      });
    });
  });
  var bk = Object.keys(BEFORE.rows), lost = [], won = [], changed = [];
  bk.forEach(function (k) {
    var b = BEFORE.rows[k], a = now[k];
    if (!a) { lost.push([k, "not replayed"]); return; }
    if (b.pass && !a.pass) lost.push(k);
    if (!b.pass && a.pass) won.push(k);
    if (b.pass === a.pass && b.h !== a.h) changed.push(k);
  });
  var FIVE = ["1284_08b_library:door-pdf-keep-turn:reply", "1284_08b_library:door-video-order-fade:reply", "1285_2b_auto:door-pdf-front-number:reply"];
  ok("9. the replies of the twelve door_rows jobs are the " + bk.length + " recorded before the change (" + files.length + " files)", files.length === 12 && keys.length === bk.length && bk.length === 250, [files.length, keys.length, bk.length]);
  ok("9. none that passed on the untouched Lantern fails now", !lost.length, lost);
  ok("9. the three rows of the small models the order names pass now: the 0.8B's keep and turn and order and fade, the 2B's last page first",
    FIVE.every(function (k) { return BEFORE.rows[k] && !BEFORE.rows[k].pass && now[k] && now[k].pass; }), FIVE.map(function (k) { return [k, BEFORE.rows[k], now[k]]; }));
  ok("9. ...and they are the only ones that moved (109 of 250 passed before, 112 now)", same(won.sort(), FIVE.slice().sort()) && Object.keys(now).filter(function (k) { return now[k].pass; }).length === 112, won);
  ok("9. no other reply's sentences or problems changed", !changed.length, changed);
  ok("9. the 9B's two rows pass on replay: five rows of five", [r1, r2].every(function (r) { return try1(r.id, r.reply).pass; }));
  var hd = FIVE.filter(function (k) { var p = k.split(":"), F = fixture("door_rows_" + p[0] + ".json"), r = F.doors.filter(function (x) { return x.id === p[1]; })[0], g = try1(p[1], r[p[2]]); return g.said.length && HEAD.test(g.said[0]); });
  ok("9. ...each of the three says it read the header's change", hd.length === 3, hd);

  ok("no door is left with a stand-in, and Lantern made no errors", !D.list().some(function (d) { return D.thing(d); }) && X.errs.length === 0, X.errs.slice(0, 3));
  console.log(n + " checks, " + fails + " failed");
  if (fails) { console.log("ROWS9B DOORS: FAILED"); process.exit(1); }
  console.log("ALL ROWS9B DOORS CHECKS PASS");
  process.exit(0);
}).catch(function (e) { console.log("FAIL  crashed: " + (e && e.stack)); process.exit(1); });
