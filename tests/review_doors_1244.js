// review_doors_1244.js -- the independent reviews of the doors (1.24.44), replayed. Each reviewer had not seen the
// doors written, made inputs of its own (right ones above all) and said beforehand what should happen:
//   review 1 (tests/fixtures/review1_doors_1244.json): 348 questions a person might ask, with a film, a sheet or a PDF
//     open and with nothing open (a change, a look, or not the door's); 604 blocks as a small model might write them,
//     each with the result worked out beforehand as an expression over the plan; 117 LOOK arguments.
//   review 2 (tests/fixtures/review2_doors_1244.json): the doors used in a real browser on real things (its 121
//     scenarios are kept as it wrote them; what they found is mended and held by tests/browser/ai_doors_e2e.py and
//     tests/ai_doors.js), and 404 replies to the bench's door questions, right ones that must pass and wrong ones
//     that must fail.
//   review 3 (tests/fixtures/review3_doors_1244.json), on the build mended after the first two: questions, blocks,
//     LOOK arguments and bench replies of its own in the same shapes, and scenarios in the real tiles.
//   review 4 (tests/fixtures/review4_doors_1244.json), on the build mended after the third: the same shapes; its
//     keys in KEEP begin with "4:".
// Every input is replayed on today's Lantern. It must come out as the reviewer said, or be one of the KEEP entries
// (tests/fixtures/review_doors_1244_keep.js), each with why Lantern does otherwise; a KEEP that now agrees with the
// reviewer fails too (take it out). A review 3 input's key in KEEP begins with "3:".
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
  function word(x) { return x === "none" || !x ? "" : x; }
  var agree = [], stillOff = {};
  // questions, blocks and LOOK arguments of a review (R), as review 1 shaped them; tag: "" or "3:" before a KEEP key
  async function jsdomPart(R, name, tag) {
    function stand(nm) { var t = R.things[nm]; if (!t) throw new Error("no thing called " + nm + " in " + name); return D.stand(t.door, B.thing(L, t.door, t.spec)); }
    var off = [], guardOff = [], asked = R.asked || [], blocks = R.blocks || [], looks = R.looks || [];
    asked.forEach(function (a) {
      var d = D.get(a.door), closed = D.asked(d, a.q);
      var g = (L.aiGuards || []).some(function (f) { var r = f(a.q); return r && /I have changed nothing/.test(r) && r.indexOf(d.none) >= 0; });
      var back = stand(a.thing), opened = D.asked(d, a.q); back();
      // (a question written for a block, with the thing open: what it is read as with nothing open was not asked)
      var right = opened === word(a.want_open) && (a.want_closed === undefined || closed === word(a.want_closed));
      // the rule that answers with nothing open: only where the reviewer wanted a change of the person's own thing
      var gRight = !g || a.want_closed === undefined || word(a.want_closed) === "change";
      if (kept("asked", tag + a.q)) { if (right && gRight) agree.push(a.q); return; }
      if (!right) off.push([a.q, a.door, "open " + opened + " (wanted " + word(a.want_open) + ")", "closed " + closed + " (wanted " + word(a.want_closed) + ")"]);
      else if (!gRight) guardOff.push(a.q);
    });
    if (LIST) off.forEach(function (o) { console.log("ASKED  " + JSON.stringify(o)); });
    ok(name + ": " + asked.length + " questions are read as the reviewer said (a change, a look, or not the door's), open and closed, or are kept with reasons", !off.length, off.slice(0, 12).concat(off.length > 12 ? ["... " + off.length + " in all"] : []));
    ok(name + ": with nothing open the rule answers no question the reviewer said was not a change of the person's own thing", !guardOff.length, guardOff.slice(0, 20));
    var boff = [];
    blocks.forEach(function (b) {
      var back = stand(b.thing), made = null, right = false, why = "";
      // (review 4 says how the model's reply ended: "length" is a reply that ran out of room)
      var fin0 = L.ai ? L.ai.lastFinish : null; if (L.ai && b.finish !== undefined) L.ai.lastFinish = b.finish;
      try { made = act.build(b.reply, b.q); } catch (e) { why = "threw " + (e && e.message); }
      if (L.ai) L.ai.lastFinish = fin0;
      back();
      if (b.want === "ok") {
        if (!made) why = why || "no block read";
        else if (!made.ok) why = "refused: " + made.problems.join("; ");
        else { try { right = !!(new Function("plan", "return (" + b.check + ");"))(made.plan); } catch (e2) { why = "check threw " + e2.message; } if (!right && !why) why = "another result: " + JSON.stringify(made.plan.said); }
      } else {
        right = !made || !made.ok;
        if (!right) why = "accepted: " + JSON.stringify(made.plan && made.plan.said);
      }
      // (review 5: refusal_also_right: the line going back was written down beforehand as just as good; mine: the
      // reviewer's own expectation was wrong, and what Lantern did on its build is what was right)
      if (!right && b.refusal_also_right && made && !made.ok) right = true;
      if (b.mine && b.verdict === "right" && made) { right = made.ok === (b.got_ok === true); if (!right) why = "the reviewer found its own expectation wrong and Lantern right, and Lantern now does otherwise: " + (made.ok ? JSON.stringify(made.plan.said) : made.problems.join("; ")); }
      var key = tag + b.thing + " | " + b.reply;
      // (a reviewer may hold one input to two expectations that cannot both be met: it is kept while one of them is not)
      if (kept("blocks", key)) { if (right) agree.push(key); else stillOff[key] = true; return; }
      if (!right) boff.push([b.thing, b.reply, b.want, why]);
    });
    if (LIST) boff.forEach(function (o) { console.log("BLOCK  " + JSON.stringify(o)); });
    ok(name + ": " + blocks.length + " blocks give the result the reviewer worked out beforehand, or are refused where it said so, or are kept with reasons", !boff.length, boff.slice(0, 10).concat(boff.length > 10 ? ["... " + boff.length + " in all"] : []));
    var crashed = [], empty = [];
    for (var i = 0; i < looks.length; i++) {
      var lk = looks[i], back = stand(lk.thing), got = null;
      try { got = await L.aiDoorAct.look(lk.arg, lk.q); } catch (e) { crashed.push([lk.arg, e && e.message]); }
      back();
      if (got && !(got.prompt && /QUESTION: /.test(got.prompt))) empty.push(lk.arg);
    }
    ok(name + ": " + looks.length + " LOOK arguments each bring something back that ends with the question, and none throws", !crashed.length && !empty.length, [crashed, empty]);
    // what a review found wrong in LOOK, by what must now come back: [thing, argument, question, what the reply must hold]
    var LK = KEEP["looksNow" + tag.replace(":", "")] || [], lwrong = [];
    for (i = 0; i < LK.length; i++) {
      var t = LK[i], back2 = stand(t[0]), r = await L.aiDoorAct.look(t[1], t[2]); back2();
      if (!new RegExp(t[3]).test(r.prompt)) lwrong.push([t[1], r.prompt.slice(0, 260)]);
    }
    if (LK.length || !tag) ok(name + ": " + LK.length + " LOOK arguments it found answered wrongly now bring what it said they should", !lwrong.length, lwrong);
  }
  // replies to the bench's door questions, graded as the bench grades them: right ones pass, wrong ones fail
  function benchPart(R, name, tag) {
    var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b")), goff = [];
    (R.bench || []).forEach(function (b) {
      var item = Q.filter(function (q) { return q.id === b.id; })[0];
      if (!item) { goff.push([b.id, "no such question now"]); return; }
      var us = (L.aiBenchSetup || []).map(function (f) { return f(item); }).filter(function (u) { return typeof u === "function"; }), pass = false, why = "";
      try {
        if (item.cat === "make") { var g = L.aiBench.grade(item, b.reply, { made: act.build(b.reply, item.q) }); pass = g.pass; why = g.why; }
        else { why = item.check([{ final: b.reply, answerText: b.reply, notes: [], searches: [], commands: [] }]) || ""; pass = !why; }
      } catch (e) { why = "threw " + (e && e.message); }
      us.forEach(function (u) { u(); });
      var right = pass === (b.want === "pass"), key = tag + b.id + " | " + b.reply;
      if (kept("bench", key)) { if (right) agree.push(key); return; }
      if (!right) goff.push([b.id, b.reply, "wanted " + b.want, why]);
    });
    if (LIST) goff.forEach(function (o) { console.log("BENCH  " + JSON.stringify(o)); });
    ok(name + ": " + (R.bench || []).length + " replies to the bench's door questions are graded as the reviewer said (right ones pass, wrong ones fail), or are kept with reasons", !goff.length, goff.slice(0, 10).concat(goff.length > 10 ? ["... " + goff.length + " in all"] : []));
    ok(name + ": its " + (R.scenarios || []).length + " scenarios in the real tiles are kept as written", (R.scenarios || []).length > 0 && R.scenarios.every(function (s) { return s.name && s.steps && s.want && s.verdict; }));
  }
  var R1 = JSON.parse(fs.readFileSync(path.join(FX, "review1_doors_1244.json"), "utf8"));
  await jsdomPart(R1, "review 1", "");
  var f2 = path.join(FX, "review2_doors_1244.json"), f3 = path.join(FX, "review3_doors_1244.json");
  ok("review 2's fixture is here", fs.existsSync(f2));
  if (fs.existsSync(f2)) benchPart(JSON.parse(fs.readFileSync(f2, "utf8")), "review 2", "");
  if (fs.existsSync(f3)) { var R3 = JSON.parse(fs.readFileSync(f3, "utf8")); await jsdomPart(R3, "review 3", "3:"); benchPart(R3, "review 3", "3:"); }
  var f5 = path.join(FX, "review5_doors_1244.json");
  ok("review 5's fixture is here", fs.existsSync(f5));
  var f4 = path.join(FX, "review4_doors_1244.json");
  ok("review 4's fixture is here", fs.existsSync(f4));
  if (fs.existsSync(f4)) { var R4 = JSON.parse(fs.readFileSync(f4, "utf8")); await jsdomPart(R4, "review 4", "4:"); benchPart(R4, "review 4", "4:"); }
  // review 5 (tests/fixtures/review5_doors_1244.json), on the build mended after the fourth; its keys in KEEP begin with "5:"
  if (fs.existsSync(f5)) { var R5 = JSON.parse(fs.readFileSync(f5, "utf8")); await jsdomPart(R5, "review 5", "5:"); benchPart(R5, "review 5", "5:"); }
  var unused = [];
  ["asked", "blocks", "bench"].forEach(function (t) { Object.keys(KEEP[t] || {}).forEach(function (k) { if (!used[t + "|" + k]) unused.push(k.slice(0, 80)); if (!(KEEP[t][k] && String(KEEP[t][k]).length > 15)) unused.push("no reason: " + k.slice(0, 60)); }); });
  ok("every kept input is one of the reviewers' own and says why", !unused.length, unused.slice(0, 10));
  agree = agree.filter(function (k) { return !stillOff[k]; });
  ok("kept but now as the reviewer said (take them out of KEEP)", !agree.length, agree.slice(0, 10));
  ok("no door is left with a stand-in", !D.list().some(function (d) { return D.thing(d); }));
  console.log(n + " checks, " + fails + " failed");
  if (fails) process.exit(1);
  console.log("ALL DOOR REVIEW CHECKS PASS");
  process.exit(0);
}).catch(function (e) { console.log("FAIL  crashed: " + (e && e.stack)); process.exit(1); });
