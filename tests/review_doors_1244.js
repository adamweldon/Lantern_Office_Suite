// review_doors_1244.js -- the independent reviews of the doors (1.24.44), replayed. Each reviewer had not seen the
// doors written, made inputs of its own (right ones above all) and said beforehand what should happen:
//   review 1 (tests/fixtures/review1_doors_1244.json): 348 questions a person might ask, with a film, a sheet or a PDF
//     open and with nothing open (a change, a look, or not the door's); 604 blocks as a small model might write them,
//     each with the result worked out beforehand as an expression over the plan; 117 LOOK arguments.
//   review 2 (tests/fixtures/review2_doors_1244.json): the doors used in a real browser on real things (its scenarios
//     are kept as it wrote them; what they found is in tests/browser/ai_doors_e2e.py), and replies to the bench's door
//     questions, right ones that must pass and wrong ones that must fail.
// Every input is replayed on today's Lantern. It must come out as the reviewer said, or be one of the KEEP entries
// below, each with why Lantern does otherwise; a KEEP that now agrees with the reviewer fails too (take it out).
// Usage: node tests/review_doors_1244.js [src/lantern.inner.html] [--list]
"use strict";
var fs = require("fs"), path = require("path");
var B = require("./doors_boot.js");
var FX = path.join(__dirname, "fixtures");
var LIST = process.argv.indexOf("--list") >= 0, SRC = process.argv[2] && process.argv[2] !== "--list" ? process.argv[2] : undefined;
var fails = 0, n = 0;
function ok(name, cond, info) {
  n++;
  if (cond) { console.log("PASS  " + name); return; }
  fails++; console.log("FAIL  " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 1800)));
}
// KEEP: inputs where Lantern does not do what the reviewer wanted, and why. Keyed by the question, or by the reply
// with the thing's name before it ("harvest | MAKE VIDEO EDIT: ...").
var KEEP = require("./fixtures/review_doors_1244_keep.js");

B.boot(SRC).then(async function (X) {
  var L = X.L, D = X.D, act = L.aiAct;
  ok("Lantern starts with no errors", X.errs.length === 0, X.errs.slice(0, 2));
  var used = {};
  function kept(table, key, got) {
    var k = KEEP[table] && KEEP[table][key];
    if (!k) return false;
    used[table + "|" + key] = 1;
    return true;
  }
  // ---- review 1 ---------------------------------------------------------------------------------------------------------
  var R1 = JSON.parse(fs.readFileSync(path.join(FX, "review1_doors_1244.json"), "utf8"));
  function stand(name) { var t = R1.things[name]; return D.stand(t.door, B.thing(L, t.door, t.spec)); }
  function word(x) { return x === "none" || !x ? "" : x; }
  var off = [], agree = [], guardOff = [];
  R1.asked.forEach(function (a) {
    var d = D.get(a.door), closed = D.asked(d, a.q);
    var g = (L.aiGuards || []).some(function (f) { var r = f(a.q); return r && /I have changed nothing/.test(r) && r.indexOf(d.none) >= 0; });
    var back = stand(a.thing), opened = D.asked(d, a.q); back();
    var right = opened === word(a.want_open) && closed === word(a.want_closed);
    // the rule that answers with nothing open: only where the reviewer wanted a change of the person's own thing
    var gRight = !g || word(a.want_closed) === "change";
    if (kept("asked", a.q)) { if (right && gRight) agree.push(a.q); return; }
    if (!right) off.push([a.q, a.door, "open " + opened + " (wanted " + word(a.want_open) + ")", "closed " + closed + " (wanted " + word(a.want_closed) + ")"]);
    else if (!gRight) guardOff.push(a.q);
  });
  if (LIST) off.forEach(function (o) { console.log("ASKED  " + JSON.stringify(o)); });
  ok("review 1: " + R1.asked.length + " questions are read as the reviewer said (a change, a look, or not the door's), open and closed, but " + Object.keys(KEEP.asked || {}).length + " kept with reasons", !off.length, off.slice(0, 12).concat(off.length > 12 ? ["... " + off.length + " in all"] : []));
  ok("review 1: with nothing open the rule answers no question the reviewer said was not a change of the person's own thing", !guardOff.length, guardOff.slice(0, 20));
  var boff = [];
  R1.blocks.forEach(function (b) {
    var back = stand(b.thing), made = null, right = false, why = "";
    try { made = act.build(b.reply, b.q); } catch (e) { why = "threw " + (e && e.message); }
    back();
    if (b.want === "ok") {
      if (!made) why = why || "no block read";
      else if (!made.ok) why = "refused: " + made.problems.join("; ");
      else { try { right = !!(new Function("plan", "return (" + b.check + ");"))(made.plan); } catch (e2) { why = "check threw " + e2.message; } if (!right && !why) why = "another result: " + JSON.stringify(made.plan.said); }
    } else {
      right = !made || !made.ok;
      if (!right) why = "accepted: " + JSON.stringify(made.plan && made.plan.said);
    }
    var key = b.thing + " | " + b.reply;
    if (kept("blocks", key)) { if (right) agree.push(key); return; }
    if (!right) boff.push([b.thing, b.reply, b.want, why]);
  });
  if (LIST) boff.forEach(function (o) { console.log("BLOCK  " + JSON.stringify(o)); });
  ok("review 1: " + R1.blocks.length + " blocks give the result the reviewer worked out beforehand, or are refused where it said so, but " + Object.keys(KEEP.blocks || {}).length + " kept with reasons", !boff.length, boff.slice(0, 10).concat(boff.length > 10 ? ["... " + boff.length + " in all"] : []));
  var crashed = [], empty = [];
  for (var i = 0; i < R1.looks.length; i++) {
    var lk = R1.looks[i], back = stand(lk.thing), got = null;
    try { got = await L.aiDoorAct.look(lk.arg, lk.q); } catch (e) { crashed.push([lk.arg, e && e.message]); }
    back();
    if (got && !(got.prompt && /QUESTION: /.test(got.prompt))) empty.push(lk.arg);
  }
  ok("review 1: " + R1.looks.length + " LOOK arguments each bring something back that ends with the question, and none throws", !crashed.length && !empty.length, [crashed, empty]);
  // what review 1 found wrong in LOOK, by what must now come back: [thing, argument, question, what the reply must hold]
  var LK = KEEP.looksNow || [], lwrong = [];
  for (i = 0; i < LK.length; i++) {
    var t = LK[i], back2 = stand(t[0]), r = await L.aiDoorAct.look(t[1], t[2]); back2();
    if (!new RegExp(t[3]).test(r.prompt)) lwrong.push([t[1], r.prompt.slice(0, 260)]);
  }
  ok("review 1: " + LK.length + " LOOK arguments it found answered wrongly now bring what it said they should", !lwrong.length, lwrong);

  // ---- review 2 ---------------------------------------------------------------------------------------------------------
  var f2 = path.join(FX, "review2_doors_1244.json");
  if (fs.existsSync(f2)) {
    var R2 = JSON.parse(fs.readFileSync(f2, "utf8")), Q = L.aiBench.questions("a").concat(L.aiBench.questions("b")), goff = [];
    (R2.bench || []).forEach(function (b) {
      var item = Q.filter(function (q) { return q.id === b.id; })[0];
      if (!item) { goff.push([b.id, "no such question now"]); return; }
      var us = (L.aiBenchSetup || []).map(function (f) { return f(item); }).filter(function (u) { return typeof u === "function"; }), pass = false, why = "";
      try {
        if (item.cat === "make") { var g = L.aiBench.grade(item, b.reply, { made: act.build(b.reply, item.q) }); pass = g.pass; why = g.why; }
        else { why = item.check([{ final: b.reply, answerText: b.reply, notes: [], searches: [], commands: [] }]) || ""; pass = !why; }
      } catch (e) { why = "threw " + (e && e.message); }
      us.forEach(function (u) { u(); });
      var right = pass === (b.want === "pass"), key = b.id + " | " + b.reply;
      if (kept("bench", key)) { if (right) agree.push(key); return; }
      if (!right) goff.push([b.id, b.reply, "wanted " + b.want, why]);
    });
    if (LIST) goff.forEach(function (o) { console.log("BENCH  " + JSON.stringify(o)); });
    ok("review 2: " + (R2.bench || []).length + " replies to the bench's door questions are graded as the reviewer said (right ones pass, wrong ones fail), but " + Object.keys(KEEP.bench || {}).length + " kept with reasons", !goff.length, goff.slice(0, 10).concat(goff.length > 10 ? ["... " + goff.length + " in all"] : []));
    ok("review 2: its " + (R2.scenarios || []).length + " scenarios in a real browser are kept as written", (R2.scenarios || []).length > 0 && R2.scenarios.every(function (s) { return s.name && s.steps && s.want && s.verdict; }));
  }
  var unused = [];
  ["asked", "blocks", "bench"].forEach(function (t) { Object.keys(KEEP[t] || {}).forEach(function (k) { if (!used[t + "|" + k]) unused.push(k.slice(0, 80)); if (!(KEEP[t][k] && String(KEEP[t][k]).length > 15)) unused.push("no reason: " + k.slice(0, 60)); }); });
  ok("every kept input is one of the reviewers' own and says why", !unused.length, unused.slice(0, 10));
  ok("kept but now as the reviewer said (take them out of KEEP)", !agree.length, agree.slice(0, 10));
  ok("no door is left with a stand-in", !D.list().some(function (d) { return D.thing(d); }));
  console.log(n + " checks, " + fails + " failed");
  if (fails) process.exit(1);
  console.log("ALL DOOR REVIEW CHECKS PASS");
  process.exit(0);
}).catch(function (e) { console.log("FAIL  crashed: " + (e && e.stack)); process.exit(1); });
