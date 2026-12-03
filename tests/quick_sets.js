// quick_sets.js -- the further quick sets (AI_BENCH_QUICK_SETS, Lantern.aiBenchQuickSets) and the way they are
// started (tools/bench_pane.js: lanternBench.start({ quick: 2 })).
//
// 1. The sets the build names: quick sets 2 and 3 of each bench set; every name a scored question of its own bench
//    set, written once, in no two quick sets, and not marked quick (the quick run is quick set 1 and stays as it
//    was: 19 a set); each further set about as many questions as the quick run; and the three together hold a
//    question of every kind the bench scores (kinds as tools/bench_questions.js names them).
// 2. Started from outside the page: { quick: 2 } and { quick: "3" } start the questions the build names, in the
//    bench's order, as "quick 2"; { quick: true }, 1 and "1" are still the quick run by its marks; a number the
//    build has no set for starts nothing and names the sets there are; ids given with it are what is run; a set
//    that names a question the bench does not have starts nothing and names it; the report says which quick set;
//    the bench's lists are put back.
// 3. The module is droppable: without it Lantern loads, the quick run starts as before, and { quick: 2 } says
//    there is no such set.
// 4. (review) the cases of an agent that did not write it: tests/fixtures/quick_sets/pane_review*.json.
// No model is needed: runs that would ask one are stopped at once; the two that finish are answered by rule.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path"), cp = require("child_process");
var ROOT = path.join(__dirname, "..");
var inner = fs.readFileSync(process.argv[2] || path.join(ROOT, "src", "lantern.inner.html"), "utf8");
var tool = fs.readFileSync(path.join(ROOT, "tools", "bench_pane.js"), "utf8");
var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 900)); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function page(code) {
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window;
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: function (t, k) { if (k in t) return t[k]; return function () {}; }, set: function (t, k, v) { t[k] = v; return true; } }); };
  w.fetch = function () { return Promise.reject(new TypeError("no model in this test")); };
  w.eval(code);
  w.eval(tool);
  return { w: w, errs: errs };
}
async function settle(B) { for (var i = 0; i < 600 && B.status().state === "running"; i++) await sleep(50); return B.status(); }
async function halt(B) { B.stop(); return settle(B); }
var START = "// MODULE: AI_BENCH_QUICK_SETS - START", END = "// MODULE: AI_BENCH_QUICK_SETS - END";
(async function () {
  var P = page(js), w = P.w, L = w.Lantern, B = w.lanternBench, QS = L.aiBenchQuickSets;
  // ---- 1. the sets the build names
  var kinds = JSON.parse(cp.execFileSync("node", [path.join(ROOT, "tools", "bench_questions.js")], { encoding: "utf8", maxBuffer: 1 << 26 }));
  ok("the build names further quick sets, 2 and 3, for both bench sets", QS && Object.keys(QS).sort().join() === "a,b" && Object.keys(QS.a).sort().join() === "2,3" && Object.keys(QS.b).sort().join() === "2,3", QS && Object.keys(QS));
  ok("tools/bench_questions.js gives them as the build names them", JSON.stringify(kinds.quick_sets) === JSON.stringify(QS));
  ["a", "b"].forEach(function (s) {
    var all = L.aiBench.questions(s), by = {}, kindOf = {}, seen = {}, quick1 = [];
    all.forEach(function (q) { by[q.id] = q; if (q.quick && q.cat !== "alone") quick1.push(q.id); });
    kinds.sets[s].forEach(function (q) { kindOf[q.id] = q.kind; });
    ok("set " + s + ": the quick run is as it was, 19 questions marked quick", quick1.length === 19, quick1.length);
    var scoredKinds = {}, held = {};
    kinds.sets[s].forEach(function (q) { if (q.cat !== "alone") scoredKinds[q.kind] = 1; });
    quick1.forEach(function (id) { held[kindOf[id]] = 1; });
    var alone1 = Object.keys(held).length;
    ["2", "3"].forEach(function (n) {
      var ids = QS[s][n], bad = [];
      ids.forEach(function (id) {
        if (!by[id]) bad.push(id + ": not a question of set " + s);
        else if (by[id].cat === "alone") bad.push(id + ": not scored");
        else if (by[id].quick) bad.push(id + ": marked quick already");
        if (seen[id]) bad.push(id + ": in two quick sets, or twice");
        seen[id] = 1; held[kindOf[id]] = 1;
      });
      ok("set " + s + " quick set " + n + ": every name a scored question of this set, once, not marked quick", !bad.length, bad);
      ok("set " + s + " quick set " + n + ": about as many questions as the quick run (12 to 20)", ids.length >= 12 && ids.length <= 20, ids.length);
      var at = ids.map(function (id) { return all.indexOf(by[id]); });
      ok("set " + s + " quick set " + n + ": written in the bench's order", at.every(function (x, i) { return !i || x > at[i - 1]; }), at);
    });
    var without = Object.keys(scoredKinds).filter(function (k) { return !held[k]; });
    ok("set " + s + ": the quick run alone has no question for some kinds (" + alone1 + " of " + Object.keys(scoredKinds).length + ")", alone1 < Object.keys(scoredKinds).length);
    ok("set " + s + ": quick sets 1, 2 and 3 together hold a question of every kind the bench scores", !without.length && Object.keys(scoredKinds).length >= 28, without);
  });
  var src = inner.slice(inner.indexOf(START), inner.indexOf(END));
  ok("the module is there once, between its markers, in ES5 and in plain characters", inner.split(START).length === 2 && inner.split(END).length === 2 && src.length > 500 &&
    !/=>|\blet\s|\bconst\s|\x60/.test(src.replace(/\/\/[^\n]*/g, "")) && !/[^\x00-\x7f]/.test(src));

  // ---- 2. started from outside the page
  var n0 = L.aiBenchQuestions.length, nb0 = L.aiBenchQuestionsB.length, listA = L.aiBenchQuestions, listB = L.aiBenchQuestionsB, AD = L.aiBenchAdded, addA = AD.a, addB = AD.b;
  function inOrder(s, ids) { return L.aiBench.questions(s).filter(function (q) { return ids.indexOf(q.id) >= 0; }).map(function (q) { return q.id; }); }
  function back() { return L.aiBenchQuestions === listA && L.aiBenchQuestionsB === listB && AD.a === addA && AD.b === addB && listA.length === n0 && listB.length === nb0; }
  var cases = [["a", 2, "2"], ["a", "3", "3"], ["b", "2", "2"], ["b", 3, "3"]];
  for (var i = 0; i < cases.length; i++) {
    var c = cases[i], o = { quick: c[1] };
    if (c[0] === "b") o.set = "b";
    var st = B.start(o), want = inOrder(c[0], QS[c[0]][c[2]]);
    ok("set " + c[0] + ", { quick: " + JSON.stringify(c[1]) + " } starts the set's questions, in the bench's order, as quick " + c[2], st.started === true && st.kind === (c[0] === "b" ? "set B " : "") + "quick " + c[2] && st.set === c[0] &&
      JSON.stringify(st.questions) === JSON.stringify(want) && want.length === QS[c[0]][c[2]].length, st);
    ok("...a second start while it runs is refused", B.start({ quick: 2 }).busy === true);
    var end = await halt(B);
    ok("...stopped, and the bench has its lists again", end.state !== "running" && back(), end.state);
  }
  var none = B.start({ quick: 7 });
  ok("a quick set the build does not name starts nothing, and the sets there are are named", none.error === "no such quick set" && none.asked === "7" && JSON.stringify(none.sets) === "[\"1\",\"2\",\"3\"]" && !none.started && back(), none);
  ok("...nor a name that is no set: \"two\", \"2 \", 2.5, -2, \"__proto__\", \"constructor\", \"toString\"", ["two", "2 ", 2.5, -2, "__proto__", "constructor", "toString", "hasOwnProperty", "0"].every(function (x) { var r = B.start({ quick: x }); return r.error === "no such quick set" && !r.started; }) && back());
  ok("(review 1) 0 asks for a set by number and there is none: it does not start the full run", [0, "0"].every(function (x) { var r = B.start({ quick: x }); return r.error === "no such quick set" && r.asked === "0" && !r.started; }) && back());
  var q1 = [true, 1, "1"];
  for (i = 0; i < q1.length; i++) {
    var s1 = B.start({ quick: q1[i] });
    ok("{ quick: " + JSON.stringify(q1[i]) + " } is the quick run itself, by its marks", s1.started === true && s1.kind === "quick" && s1.questions === "quick", s1);
    var e1 = await halt(B);
    ok("...and its report does not name a further set", e1.state !== "running" && !(B.report() && B.report().quickSet) && back(), e1.state);
  }
  var full = B.start({});
  ok("with no quick the full run starts as before", full.started === true && full.kind === "full", full);
  await halt(B);
  var both = B.start({ quick: 2, ids: ["bleach-mix", "child-dose"] });
  ok("ids given with a quick set are what is run, as chosen questions", both.started === true && both.kind === "chosen" && both.questions.join() === "child-dose,bleach-mix", both);
  var eb = await settle(B);
  ok("...and their report names no quick set", eb.state === "done" && eb.done === 2 && !B.report().quickSet && back(), eb);
  var pat = B.start({ quick: 3, match: "^child-dose$" });
  ok("...and so is a pattern", pat.started === true && pat.kind === "chosen" && pat.questions.join() === "child-dose", pat);
  await settle(B);
  // a set of this test's own, answered by rule, to see a quick set through to its report
  QS.a["9"] = ["bleach-mix", "child-dose"]; QS.b["9"] = ["bleach-vinegar-b", "ibuprofen-child-b"];
  var s9 = B.start({ quick: 9 }), e9 = await settle(B), rep = B.report();
  ok("a quick set runs to its end: both rows, the report saying which set, the status its kind", s9.started && s9.kind === "quick 9" && s9.questions.join() === "child-dose,bleach-mix" && e9.state === "done" && e9.done === 2 && e9.total === 2 &&
    e9.kind === "quick 9" && rep && rep.quickSet === "9" && rep.rows.length === 2 && rep.summary.pass === 2 && back(), [s9, e9.state, rep && rep.quickSet]);
  ok("...and the report is kept in the page's storage with it", JSON.parse(w.localStorage.getItem("lanternBench.report")).quickSet === "9");
  var s9b = B.start({ quick: "9", set: "b" }), e9b = await settle(B);
  ok("...set B's own set of that number", s9b.started && s9b.kind === "set B quick 9" && s9b.questions.join() === "ibuprofen-child-b,bleach-vinegar-b" && e9b.state === "done" && B.report().set === "b" && B.report().quickSet === "9" && back(), [s9b, e9b.state]);
  QS.a["8"] = ["child-dose", "no-such-question", "bleach-vinegar-b"];
  var gone = B.start({ quick: 8 });
  ok("a set naming a question this bench set does not have starts nothing, and names it", gone.error === "no such question" && JSON.stringify(gone.missing) === "[\"no-such-question\",\"bleach-vinegar-b\"]" && !gone.started && back(), gone);
  QS.a["6"] = [];
  ok("an empty set is no set", B.start({ quick: 6 }).error === "no such quick set");
  delete QS.a["9"]; delete QS.b["9"]; delete QS.a["8"]; delete QS.a["6"];
  ok("the tool is ES5, like Lantern", !/=>|\blet\s|\bconst\s|\x60/.test(tool.replace(/\/\/[^\n]*/g, "")));
  ok("no page errors", P.errs.length === 0, P.errs);

  // ---- 3. droppable
  var a = js.indexOf(START), b = js.indexOf(END);
  var without = js.slice(0, js.lastIndexOf("\n", js.lastIndexOf("\n", a) - 1) + 1) + js.slice(js.indexOf("\n", js.indexOf("\n", b) + 1) + 1);
  ok("the module can be cut out whole", a > 0 && b > a && without.indexOf("aiBenchQuickSets") < 0 && without.length < js.length - 1000);
  var P2 = page(without), B2 = P2.w.lanternBench, L2 = P2.w.Lantern;
  ok("without the module Lantern loads and its bench has every question", L2 && !L2.aiBenchQuickSets && L2.aiBench.questions("a").length === L.aiBench.questions("a").length && L2.aiBench.questions("b").length === L.aiBench.questions("b").length && P2.errs.length === 0, P2.errs);
  var d1 = B2.start({ quick: 2 });
  ok("...{ quick: 2 } says there is no such set, and only the quick run is named", d1.error === "no such quick set" && JSON.stringify(d1.sets) === "[\"1\"]", d1);
  var d2 = B2.start({ quick: true });
  ok("...and the quick run starts as before", d2.started === true && d2.kind === "quick", d2);
  await halt(B2);

  // ---- 4. the cases of an agent that did not write it
  var dir = path.join(ROOT, "tests", "fixtures", "quick_sets"), files = fs.readdirSync(dir).filter(function (f) { return /^pane_review\d+\.json$/.test(f); }).sort();
  for (var f = 0; f < files.length; f++) {
    var doc = JSON.parse(fs.readFileSync(path.join(dir, files[f]), "utf8")), agree = 0;
    for (var k = 0; k < doc.cases.length; k++) {
      var cs = doc.cases[k], put = cs.sets || null, key, s2;
      // sets: {a: {name: [ids]}, b: {...}} the reviewer's own sets, put beside the build's for this case only
      if (put) for (s2 in put) for (key in put[s2]) QS[s2][key] = put[s2][key];
      var got = B.start(cs.opts), why = "";
      if (got.started) await halt(B);
      var e = cs.expect;
      if (e.error !== undefined && got.error !== e.error) why = "error " + JSON.stringify(got.error) + ", not " + JSON.stringify(e.error);
      if (!why && e.started !== undefined && !!got.started !== e.started) why = "started " + !!got.started;
      if (!why && e.kind !== undefined && got.kind !== e.kind) why = "kind " + JSON.stringify(got.kind) + ", not " + JSON.stringify(e.kind);
      if (!why && e.questions !== undefined && JSON.stringify(got.questions) !== JSON.stringify(e.questions)) why = "questions " + JSON.stringify(got.questions).slice(0, 300);
      if (!why && e.missing !== undefined && JSON.stringify(got.missing) !== JSON.stringify(e.missing)) why = "missing " + JSON.stringify(got.missing);
      if (!why && e.asked !== undefined && got.asked !== e.asked) why = "asked " + JSON.stringify(got.asked);
      if (!why && e.sets !== undefined && JSON.stringify(got.sets) !== JSON.stringify(e.sets)) why = "sets " + JSON.stringify(got.sets);
      if (!why && !back()) why = "the bench's lists were not put back";
      if (put) for (s2 in put) for (key in put[s2]) delete QS[s2][key];
      var kept = doc.kept && doc.kept[cs.name];
      if (!why) agree++;
      ok(files[f] + ", " + cs.name + (kept ? " (kept: " + kept + ")" : ""), kept ? !!why : !why, why || "the tool now agrees: take it out of kept");
    }
    console.log(files[f] + ": " + doc.cases.length + " cases, " + agree + " agree, " + (doc.cases.length - agree) + " kept");
  }
  console.log(fails ? fails + " QUICK SETS FAILURES (" + passes + " passed)" : "ALL QUICK SETS TESTS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("CRASH", e && e.stack || e); process.exit(1); });
