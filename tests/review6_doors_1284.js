// review6_doors_1284.js -- the sixth and seventh reviews of the doors, replayed (doors lane, 2026-12-01).
// An agent that had not seen them written tried the six rules made from the small models' first runs on
// lantern-1.24.44 (tests/bench_1284.js): 724 inputs of its own, started from those models' rows, each with what a right
// Lantern does worked out beforehand (tests/fixtures/review6_doors_1284.json: want, what Lantern did then, its
// verdict). It found 78 wrong and 16 debatable. After the mends a second agent, which had seen neither the rules nor
// the mends written, tried them again: 478 inputs, 31 wrong and 8 debatable (review7_doors_1284.json). Those were
// mended too, and THOSE mends have been tried by nobody else. For each review this replay holds:
//   - every input it called right gives today what it gave then, or is listed in NOW (what it gives now, and why
//     that is still what the reviewer wanted);
//   - every input it called wrong gives something else today (mended), or is listed in KEEP with the reason;
//   - the debatable ones are listed in KEEP or NOW as well when they moved; nothing is asked of the others.
// Usage: node tests/review6_doors_1284.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info, null, 1).slice(0, 6000)); } }
// what the reviewer's own runner printed for a case (its scripts are not kept; this is the same reading)
function vstate(plan) {
  if (!plan || !plan.clips) return null;
  return { len: plan.len, order: plan.clips.map(function (c) { return c.name; }), muted: plan.clips.map(function (c) { return !!(c.sound[0] && c.sound[0].on === false); }),
    titles: (plan.titles || []).map(function (t) { return { name: t.name, start: t.start, end: t.end }; }) };
}
// (two PDFs of the review are said in words, as it wrote them down: 300 and 301 pages)
function spelled(t) {
  var m = /^(\d+) pages: .*on page (\d+)$/.exec(String(t.pages)), pages = [], i;
  if (!m) return t;
  for (i = 1; i <= +m[1]; i++) pages.push(i === +m[2] ? "the warranty" : "filler " + i);
  return { name: t.name, pages: pages };
}
function open(X, c) { if (c.door === "pdf" && typeof c.thing.pages === "string") c = { door: c.door, thing: spelled(c.thing) }; var d = X.D.get(c.door), th = c.door === "video" ? B.film(X.L, JSON.parse(JSON.stringify(c.thing))) : d.fromSpec(JSON.parse(JSON.stringify(c.thing))); return { th: th, back: X.D.stand(c.door, th), d: d }; }
function build(X, c) {
  var o = open(X, c), m, R = {};
  try { m = X.L.aiAct.build(c.input, c.question); } catch (e) { o.back(); return "THREW: " + e; }
  o.back();
  if (!m) return "refused: (no block found)";
  var p = m.plan || {};
  R.problems = m.problems || []; R.refused = R.problems.length > 0 || !m.plan || !(p.steps && p.steps.length);
  if (R.refused) return "refused: " + (R.problems[0] || "(nothing done)").slice(0, 330);
  var st = vstate(p), s = "steps: " + (p.steps || []).map(function (x) { return x.words + " " + JSON.stringify(x.args); }).join("; ").slice(0, 260);
  if (c.door === "video") s += " | film " + st.len + " s: " + st.order.join(", ") + " | silenced: " + st.order.filter(function (n, i) { return st.muted[i]; }).join(", ") + " | titles: " + JSON.stringify(st.titles);
  if (c.door === "pdf") s += " | pages: " + p.pages.join(",") + " | turned " + JSON.stringify(p.turned || {}) + " | stamps " + JSON.stringify(p.stamps || []);
  if (c.door === "sheet") s += " | cells " + JSON.stringify(p.cells || {}).slice(0, 700);
  return s;
}
function now(X, c) {
  var o, lines;
  if (c.kind === "block") return Promise.resolve(build(X, c));
  if (c.kind === "prompt") {
    o = open(X, c);
    var txt = (X.L.aiAct.prompt(c.question) || "") + "\n" + (X.L.chatSystem || []).map(function (f) { return f(c.question); }).join("\n"), direct = c.door === "pdf" ? X.L.aiDoorPdf.about(o.th, c.question) : [];
    o.back();
    lines = txt.split("\n").filter(function (l) { return /Lantern looked in the pages/.test(l); });
    return Promise.resolve(lines[0] || direct[0] || "(no sentence about words)");
  }
  if (c.kind === "describe") { o = open(X, c); lines = o.d.describe(o.th).concat(o.d.gaps ? o.d.gaps(o.th) : []); o.back(); return Promise.resolve(lines.filter(function (l) { return /nothing is typed yet/.test(l); }).join(" ") || "(no sentence)"); }
  o = open(X, c);
  return Promise.resolve(X.L.aiDoorAct.look(c.input, c.question)).then(function (v) { o.back(); return String((v && v.prompt) || "").replace(/\n+QUESTION:[\s\S]*$/, "").replace(/\n/g, " / ").slice(0, 300); });
}
function id(c, i) { return i + ":" + c.rule + ":" + c.kind + ":" + String(c.input || c.question).replace(/^MAKE \w+ EDIT: x\n/, "").replace(/\nEND$/, "").slice(0, 70); }

B.boot(process.argv[2]).then(async function (X) {
  // review(n, counts): one review's fixture and its list of what is kept and what has changed since
  async function review(n, total, wrong, debatable) {
    var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review" + n + "_doors_1284.json"), "utf8")), K = require("./fixtures/review" + n + "_doors_1284_keep.js");
    var cases = FX.cases, got = [], i, name = "review " + n + ": ";
    for (i = 0; i < cases.length; i++) got.push(await now(X, cases[i]));
    if (process.env.REVIEW_DUMP) fs.writeFileSync(process.env.REVIEW_DUMP + n + ".json", JSON.stringify(got, null, 1));
    var THEN = K.then, c = { right: 0, wrong: 0, debatable: 0 };
    cases.forEach(function (x) { c[x.verdict]++; });
    ok(name + total + " inputs, " + wrong + " called wrong and " + debatable + " debatable; what each gave at the time is kept", cases.length === total && c.wrong === wrong && c.debatable === debatable && THEN.length === total, c);
    var moved = [], still = [], stale = [];
    cases.forEach(function (x, k) {
      var key = id(x, k), same = got[k] === THEN[k];
      if (x.verdict === "right" && !same && !K.NOW[key]) moved.push([key, x.want, THEN[k], got[k]]);
      if (x.verdict === "right" && !same && K.NOW[key] && K.NOW[key][0] !== got[k]) moved.push([key, "NOW says", K.NOW[key][0], got[k]]);
      if (x.verdict === "wrong" && same && !K.KEEP[key]) still.push([key, x.want, got[k]]);
      if (x.verdict !== "right" && !same && K.KEEP[key]) stale.push(key);
      if (x.verdict === "right" && same && K.NOW[key]) stale.push(key);
    });
    ok(name + "every input the reviewer called right gives what it gave then, or what NOW says of it and why", !moved.length, moved.slice(0, 12));
    ok(name + "every input the reviewer called wrong gives something else now, or is kept with its reason", !still.length, still.slice(0, 12));
    ok(name + "nothing is listed that no longer needs listing", !stale.length, stale);
    ok(name + "every kept and every changed input says why", Object.keys(K.KEEP).every(function (k) { return String(K.KEEP[k]).length > 20; }) && Object.keys(K.NOW).every(function (k) { return String(K.NOW[k][1]).length > 20; }));
    console.log("review " + n + ": " + Object.keys(K.KEEP).length + " kept, " + Object.keys(K.NOW).length + " changed since the review");
  }
  await review(6, 724, 78, 16);
  await review(7, 478, 31, 8);
  ok("no door is left with a stand-in, and Lantern made no errors", !X.D.list().some(function (d) { return X.D.thing(d); }) && X.errs.length === 0, X.errs);
  console.log(passes + fails + " checks, " + fails + " failed");
  console.log(fails ? "REVIEWS 6 AND 7 OF THE DOORS: FAILED" : "ALL DOOR REVIEW 6 AND 7 CHECKS PASS");
  process.exit(fails ? 1 : 0);
}).catch(function (e) { console.error(e); process.exit(1); });
