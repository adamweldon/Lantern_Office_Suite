// review2_titles_1259.js -- the second review of the library reader's title lookup (ZIM_TITLES_WALK, ZIM_TITLES:
// Lantern.zimTitles.exact / suggest / words), 2026-12-16, by a reviewer who did not write them and did not see the
// first reviewers' cases. Rules: agent/orders/2026-12-15-reader/PLAN.md sections 5 and 6 (C3, C5), spec.md,
// round2.md m5 and m7 (per call at most 200 titleAt+direntAt, 200 titleLowerBound, 8 findPath; titles under the
// prefix walked so far that fit the titleAt budget left are read whole; when the budget runs out the result still
// holds what the plain casings found, and nothing wrong).
//
// Usage: node tests/review2_titles_1259.js [src/lantern.inner.html]   (or LANTERN_SRC=...)
//
// The title list: tests/fixtures/review2_titles_1259/gen.js makes about 509,000 entries with the shape of English
// Wikipedia from seed 1259 (41% redirects, many in other casings, without accents, with "-" for an en dash;
// "List of ..." 120,000; "History of", "United States", "2010 in", "1990-91 ... season", "John ...", "St.", "The ...",
// "X (y)"; iPhone, eBay, pH, WHO/Who, IT/It, US/Us, AT&T, Greek, Cyrillic, U+0130, U+212A, astral letters, a title
// of 200+ bytes, DISPLAYTITLE pairs with the same title text at two paths). It is served by an in-memory archive
// (contract C5, every entry in the title listing in UTF-8 byte order) that counts its calls; brute force over the
// same list is the reference. cases.json holds the 300 questions of the reviewer's own (keywords by
// LIBRARY_ENGINE's own LIB.keywords, cut out of the same source) and the suggest terms.
//
// FAIL lines are class (A): wrong or missed where the title IS the phrase case-folded, a bound broken, a rule of
// round2.md m5/m7 not kept. "RECORDED (B)" lines follow the rules but a person would call the result wrong; they
// never fail. On the candidate of 2026-12-16 this test FAILS on two (A) findings:
//   A1 words(): the budget runs out walking the single words letter by letter (no read-whole, no jump), so the
//      2-word runs, expanded last from the words' leaves, come back empty: "How high is Mount Steadtonton?" ->
//      words(["high","mount","steadtonton"]) has no "Mount Steadtonton" (titleLowerBound 196); 130 of 1,080 keyword
//      sets are ranked worse than the rule applied in full, 129 of them with the budget spent.
//   A2 suggest() with a count above about 60: keep = 2 * count leaves no room to read a range whole and no jump, the
//      walk runs out and gives NOTHING: suggest(a, "list of members of the senate from loma", 80) -> [] (7 titles
//      start with it, one equal). LIBRARY_LOCAL accepts count up to 100 (C3); Lantern itself asks 5.
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(ROOT, "src", "lantern.inner.html");
var FX = path.join(__dirname, "fixtures", "review2_titles_1259");
var G = require(path.join(FX, "gen.js")), CASES = JSON.parse(fs.readFileSync(path.join(FX, "cases.json"), "utf8"));
var T0 = Date.now(), fails = 0, passes = 0, recorded = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 1200)); } }
function rec(name, info) { recorded++; console.log("RECORDED (B)", name, info === undefined ? "" : JSON.stringify(info).slice(0, 900)); }
function note(s) { console.log("  " + s); }

// ---- the modules, cut out of the source by their markers and run here (window = global)
var text = fs.readFileSync(SRC, "utf8");
function cut(n) { var a = text.indexOf("// MODULE: " + n + " - START"), b = text.indexOf("// MODULE: " + n + " - END"); return a < 0 || b < a ? null : text.slice(a, b); }
global.window = global; global.Lantern = {};
var missing = [];
["ZIM_TITLES_WALK", "ZIM_TITLES_MORE", "ZIM_TITLES"].forEach(function (n) { var c = cut(n); if (c == null) { if (n !== "ZIM_TITLES_MORE") missing.push(n); } else vm.runInThisContext(c, { filename: n }); });
ok("ZIM_TITLES_WALK and ZIM_TITLES are in " + SRC, !missing.length, missing);
var Z = global.Lantern.zimTitles, W = global.Lantern.zimTitlesWalk;
if (!Z || typeof Z.exact !== "function") { console.log("Lantern.zimTitles is missing: nothing to review"); process.exit(1); }
// LIB.keywords as LIBRARY_ENGINE has it (else a stand-in: lower case, words of 2+ letters, no stop words)
var LIB = {};
(function () {
  var e = cut("LIBRARY_ENGINE"), a = e ? e.indexOf("var STOP = {};") : -1, b = e ? e.indexOf("function parseHits") : -1;
  try { if (a >= 0 && b > a) new Function("LIB", e.slice(a, b))(LIB); } catch (x) { LIB = {}; }
  if (typeof LIB.keywords !== "function") {
    note("LIB.keywords not found in the source: a stand-in is used");
    LIB.keywords = function (t) { return String(t).toLowerCase().split(/[^0-9a-zÀ-ɏ]+/).filter(function (w) { return w.length > 1 && !/^(the|of|in|is|what|who|how|a|an|me|tell|give|was|does|did|made|about|where|when)$/.test(w); }).slice(0, 6); };
  }
})();

// ---- the capitals table: built on first use, not at load
(function () {
  if (!W || typeof W.variants !== "function") { note("no Lantern.zimTitlesWalk: ZIM_TITLES walks without it"); return; }
  var t = process.hrtime(); var v = W.variants(["k"], 0); var d = process.hrtime(t);
  note("capitals table built on first use in " + (d[0] * 1e3 + d[1] / 1e6).toFixed(1) + " ms (Node); variants of k: " + JSON.stringify(v.map(function (x) { return x[0]; })));
  ok("U+212A (Kelvin sign) is a variant of k", v.some(function (x) { return x[0] === "K"; }));
})();

// ---- an in-memory C5 archive over a list of {path, title, to}, counting its calls
function archive(entries) {
  var ents = entries.map(function (e) { return { path: e.path, title: e.title, to: e.to, pb: Buffer.from(e.path, "utf8"), tb: Buffer.from(e.title, "utf8") }; });
  ents.sort(function (x, y) { return Buffer.compare(x.pb, y.pb); });
  var byPath = new Map();
  ents.forEach(function (e, i) { e.index = i; byPath.set(e.path, i); });
  ents.forEach(function (e) { e.redirect = e.to != null && byPath.has(e.to) ? byPath.get(e.to) : null; });
  var order = ents.map(function (e, i) { return i; }).sort(function (x, y) { return Buffer.compare(ents[x].tb, ents[y].tb) || Buffer.compare(ents[x].pb, ents[y].pb); });
  var C = { at: 0, dirent: 0, lb: 0, fp: 0 };
  function d(e) { return { index: e.index, mime: e.to != null ? -1 : 0, mimeType: e.to != null ? null : "text/html", ns: "C", path: e.path, title: e.title, cluster: e.to != null ? null : 0, blob: e.to != null ? null : e.index, redirect: e.redirect }; }
  return {
    id: "review2", source: null, header: { entryCount: ents.length }, mimeTypes: ["text/html"], newScheme: true, contentNs: "C", titleCount: order.length, hasFulltext: false,
    ents: ents, order: order, C: C, reset: function () { C.at = C.dirent = C.lb = C.fp = 0; },
    direntAt: function (i) { C.dirent++; return i >= 0 && i < ents.length ? Promise.resolve(d(ents[i])) : Promise.reject(new Error("no entry " + i)); },
    titleAt: function (k) { C.at++; return k >= 0 && k < order.length ? Promise.resolve(d(ents[order[k]])) : Promise.reject(new Error("no title " + k)); },
    titleLowerBound: function (ns, t) {
      C.lb++;
      var b = Buffer.from(String(t), "utf8"), lo = 0, hi = order.length;
      while (lo < hi) { var m = (lo + hi) >> 1; if (Buffer.compare(ents[order[m]].tb, b) < 0) lo = m + 1; else hi = m; }
      return Promise.resolve(lo);
    },
    findPath: function (ns, p) { C.fp++; return Promise.resolve(ns === "C" && byPath.has(p) ? d(ents[byPath.get(p)]) : null); },
    content: function () { return Promise.reject(new Error("no content")); },
    metadata: function () { return Promise.resolve(null); }
  };
}
function brute(a) {
  var eq = new Map(), arr = [];
  a.order.forEach(function (i, k) { var f = a.ents[i].title.toLowerCase(); if (!eq.has(f)) eq.set(f, []); eq.get(f).push(k); arr.push([f, k]); });
  arr.sort(function (x, y) { return x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1]; });
  var keys = arr.map(function (x) { return x[0]; });
  function lower(s) { var lo = 0, hi = keys.length; while (lo < hi) { var m = (lo + hi) >> 1; if (keys[m] < s) lo = m + 1; else hi = m; } return lo; }
  return {
    eq: function (p) { return eq.get(p) || []; },
    prefix: function (p) { var out = []; for (var j = lower(p); j < keys.length && keys[j].indexOf(p) === 0; j++) out.push(arr[j][1]); return out.sort(function (x, y) { return x - y; }); },
    count: function (p) { var j = lower(p), n = 0; while (j < keys.length && keys[j].indexOf(p) === 0) { j++; n++; } return n; }
  };
}
function within(a) { var c = a.C; return c.lb <= 200 && c.at + c.dirent <= 200 && c.fp <= 8; }
function spent(a) { return a.C.lb >= 196 || a.C.at >= 196; }
function clean(s) { return s.replace(/_/g, " ").replace(/\s+/g, " ").trim(); }

(async function () {
  var w = G.make(CASES.seed, CASES.articles), a = archive(w.entries), B = brute(a), R = G.rng(77);
  var reds = a.ents.filter(function (e) { return e.to != null; }).length;
  note("title list: " + a.ents.length + " entries, " + (100 * reds / a.ents.length).toFixed(0) + "% redirects, built in " + (Date.now() - T0) + " ms");

  // ---- 1. exact: the special titles and their redirects, and 4,000 titles of the list, lower-cased as the engine
  // sends them; on a quarter also as written, with underscores, with a double space and a trailing space, and with a
  // leading "the " (found only when such a title exists)
  var forms = [["engine", function (t) { return t.toLowerCase(); }], ["as written", function (t) { return t; }],
    ["underscores", function (t) { return t.toLowerCase().replace(/ /g, "_"); }], ["double space", function (t) { return t.toLowerCase().replace(/ /, "  ") + " "; }],
    ["leading the", function (t) { return "the " + t.toLowerCase(); }]];
  var sample = [];
  w.special.forEach(function (s) { sample.push(s[0]); s[1].forEach(function (r) { sample.push(r); }); });
  while (sample.length < 4000) sample.push(a.ents[a.order[Math.floor(R() * a.order.length)]].title);
  var ex = { calls: 0, wrong: [], miss: [], over: [], spent: 0, worst: { lb: 0, at: 0, fp: 0 } };
  for (var i = 0; i < sample.length; i++) {
    for (var f = 0; f < forms.length; f++) {
      if (f && i % 4) continue;
      var q = forms[f][1](sample[i]), p = clean(q).toLowerCase(), want = B.eq(p).map(function (k) { return a.order[k]; });
      a.reset();
      var r = await Z.exact(a, q); ex.calls++;
      if (!within(a)) ex.over.push([q, a.C]);
      if (spent(a)) ex.spent++;
      ["lb", "at", "fp"].forEach(function (k) { if (a.C[k] > ex.worst[k]) ex.worst[k] = a.C[k]; });
      r.forEach(function (d) { if (String(d.title).toLowerCase() !== p) ex.wrong.push([q, d.title, d.path]); });
      var got = r.map(function (d) { return d.index; }), lost = want.filter(function (x) { return got.indexOf(x) < 0; });
      if (lost.length) ex.miss.push([forms[f][0], q, lost.map(function (x) { return a.ents[x].title; }).slice(0, 3), r.map(function (d) { return d.title; }).slice(0, 3), a.C.lb, a.C.at]);
    }
  }
  note("exact: " + ex.calls + " calls; budget spent in " + ex.spent + "; most in one call: titleLowerBound " + ex.worst.lb + ", titleAt " + ex.worst.at + ", findPath " + ex.worst.fp);
  ok("exact: never an entry whose title is not the phrase case-folded", !ex.wrong.length, ex.wrong.slice(0, 5));
  ok("exact: every title equal to the phrase case-folded is found (" + ex.calls + " phrases)", !ex.miss.length, { n: ex.miss.length, first: ex.miss.slice(0, 5) });
  ok("exact: within 200 titleAt+direntAt, 200 titleLowerBound, 8 findPath a call", !ex.over.length, ex.over.slice(0, 3));

  // ---- 2. suggest, count 5 and 10, 1,500 terms (whole titles, whole words, cut anywhere) against brute force:
  // the first `count` titles that start with the term case-folded, those equal to it first, then in listing order
  var R2 = G.rng(91), terms = [];
  while (terms.length < 1500) {
    var t = a.ents[a.order[Math.floor(R2() * a.order.length)]].title.toLowerCase(), c = Array.from(t), u = R2(), n;
    if (u < 0.3) n = c.length;
    else if (u < 0.6) { var sp = []; c.forEach(function (x, j) { if (x === " ") sp.push(j); }); n = sp.length ? sp[Math.floor(R2() * sp.length)] : c.length; }
    else n = 1 + Math.floor(R2() * c.length);
    terms.push(c.slice(0, n).join("").replace(/ $/, ""));
  }
  terms = terms.concat(CASES.suggestOther, ["a", "l", "list of", "j", "s", "st.", "19", "w", "who", "it", "us", "i", "é", "k"]);
  async function suggestCheck(p, count) {
    var all = B.prefix(p), eqs = all.filter(function (k) { return a.ents[a.order[k]].title.toLowerCase() === p; });
    var want = eqs.concat(all.filter(function (k) { return eqs.indexOf(k) < 0; })).slice(0, count).map(function (k) { return a.order[k]; });
    a.reset();
    var r = await Z.suggest(a, p, count), got = r.map(function (d) { return d.index; });
    return { want: want, got: got, r: r, within: within(a), spent: spent(a), eqOk: eqs.slice(0, count).every(function (k) { return got.indexOf(a.order[k]) >= 0; }),
      prefixOk: r.every(function (d) { return d.title.toLowerCase().indexOf(p) === 0; }) };
  }
  var sg = { bad: [], eq: [], over: [], wrong: [], spent: 0 };
  for (i = 0; i < terms.length; i++) {
    var cnt = i % 2 ? 5 : 10, s = await suggestCheck(terms[i], cnt);
    if (!s.within) sg.over.push(terms[i]);
    if (s.spent) sg.spent++;
    if (!s.prefixOk || s.got.length > cnt) sg.wrong.push(terms[i]);
    if (!s.eqOk) sg.eq.push([terms[i], cnt, s.r.map(function (d) { return d.title; })]);
    if (JSON.stringify(s.got) !== JSON.stringify(s.want)) sg.bad.push([terms[i], cnt, s.r.map(function (d) { return d.title; }).slice(0, 4), s.want.map(function (x) { return a.ents[x].title; }).slice(0, 4)]);
  }
  note("suggest: " + terms.length + " terms at count 5 and 10; budget spent in " + sg.spent);
  ok("suggest: only titles that start with the term, at most count", !sg.wrong.length, sg.wrong.slice(0, 5));
  ok("suggest: the titles equal to the term always among the answers", !sg.eq.length, sg.eq.slice(0, 5));
  ok("suggest: the same answers in the same order as brute force", !sg.bad.length, { n: sg.bad.length, first: sg.bad.slice(0, 4) });
  ok("suggest: within the bounds", !sg.over.length, sg.over.slice(0, 5));

  // ---- 3. (A2) suggest with a count C3 allows (LIBRARY_LOCAL takes up to 100) for long "List of" terms
  var big = [];
  for (i = 0; i < CASES.suggestLong.length; i++) {
    var cc = [60, 80, 100][i % 3], sb = await suggestCheck(CASES.suggestLong[i], cc);
    if (!sb.eqOk || sb.got.length < sb.want.length) big.push([CASES.suggestLong[i], cc, sb.got.length + " of " + sb.want.length, sb.spent ? "budget spent" : ""]);
  }
  ok("A2 suggest: a count of 60 to 100 still gives the titles that start with a long term, the equal one first (" + CASES.suggestLong.length + " terms)", !big.length, { n: big.length, first: big.slice(0, 4) });

  // ---- 4. words: 300 questions of the reviewer's own; LIB.keywords; the full set and the sets minus one word, as
  // LIBRARY_ENGINE sends them. (A1) the result is never ranked worse than the rule applied in full (each word and
  // each 2-word run: the first 60 titles that start with it, in listing order; ranked by words held, fewer others).
  var SPLIT = /[^0-9a-zÀ-￿\x27]+/;
  function tokens(t) { return t.toLowerCase().split(SPLIT).filter(function (x) { return x; }); }
  function score(ws, idx) { var tok = tokens(a.ents[idx].title), s = ws.filter(function (x) { return tok.indexOf(x) >= 0; }).length; return s * 1000 - (tok.length - s); }
  function rule(ws, n) {
    var ks = [], terms = ws.slice();
    for (var j = 1; j < ws.length; j++) terms.push(ws[j - 1] + " " + ws[j]);
    terms.forEach(function (t) { B.prefix(t).slice(0, 60).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); }); });
    return ks.map(function (k) { return { i: a.order[k], k: k, s: score(ws, a.order[k]) }; }).sort(function (x, y) { return y.s - x.s || x.k - y.k; }).slice(0, n).map(function (x) { return x.i; });
  }
  var wd = { sets: 0, worse: [], spentWorse: 0, over: [], spent: 0, by: {} };
  for (i = 0; i < CASES.questions.length; i++) {
    var Q = CASES.questions[i], ws = LIB.keywords(Q[1]), sets = [ws];
    for (var j = 0; j < ws.length && sets.length < 5; j++) sets.push(ws.filter(function (x, y) { return y !== j; }));
    var tgt = a.ents.filter(function (e) { return e.title === Q[2] && e.to == null; })[0];
    for (var k = 0; k < sets.length; k++) {
      if (!sets[k].length) continue;
      a.reset(); wd.sets++;
      var rr = await Z.words(a, sets[k], 10), got = rr.map(function (d) { return d.index; });
      if (!within(a)) wd.over.push([sets[k], a.C]);
      if (spent(a)) wd.spent++;
      var full = rule(sets[k], 10), wsK = sets[k];
      var worse = full.some(function (x, y) { return y >= got.length || score(wsK, x) > score(wsK, got[y]); });
      if (worse) { wd.worse.push([Q[1], sets[k].join(" "), "lacks: " + full.filter(function (x) { return got.indexOf(x) < 0; }).map(function (x) { return a.ents[x].title; }).slice(0, 2).join(" | "), "lb " + a.C.lb]); if (spent(a)) wd.spentWorse++; }
      if (k === 0) {
        var st = wd.by[Q[0]] = wd.by[Q[0]] || [0, 0, 0];
        st[0]++; if (tgt && got.indexOf(tgt.index) >= 0) st[1]++; if (tgt && full.indexOf(tgt.index) >= 0) st[2]++;
      }
    }
  }
  note("words: " + wd.sets + " keyword sets; budget spent in " + wd.spent);
  ok("words: within the bounds", !wd.over.length, wd.over.slice(0, 3));
  ok("A1 words: never ranked worse than the rule applied in full (" + wd.sets + " sets; " + wd.spentWorse + " of those that are have the budget spent)", wd.worse.length <= 5, { n: wd.worse.length, first: wd.worse.slice(0, 4) });
  // Ruled by the lead (round3.md n5; 2026-12-16): the rule in full reads the first 60 titles of EVERY word; three words of
  // big families are 180 titles before the walk, more than the 196 a call may read, so a few sets (3 of 1,080 after round 3,
  // 127 before) must rank below the rule in full while the budget stands. The budget stands. More than 5 is a fault again.
  var smallest = await (async function () {   // the smallest case of A1 found: three keywords, a big family each
    a.reset(); var r3 = await Z.words(a, ["high", "mount", "steadtonton"], 10);
    return { has: r3.some(function (d) { return d.title === "Mount Steadtonton"; }), lb: a.C.lb, first: r3.slice(0, 3).map(function (d) { return d.title; }) };
  })();
  ok("A1 words([high, mount, steadtonton]) holds Mount Steadtonton (the title equal to the run \x22mount steadtonton\x22)", smallest.has, smallest);

  // ---- 5. (B) recorded: what a person would call wrong though the rules are kept
  var lines = Object.keys(wd.by).map(function (k) { return k + " " + wd.by[k][1] + "/" + wd.by[k][0] + " (rule in full " + wd.by[k][2] + ")"; });
  rec("words: the article a person expects in the top 10, by kind of question", lines.join("; "));
  a.reset(); var wat = await Z.words(a, ["water"], 10);
  if (!wat.some(function (d) { return d.title === "Water"; }))
    rec("words([water]): the article Water is not in the top 10: the 60 a word are read in byte order, so the capitalised and ALL-CAPS families (WATER ARMY, Water Act ...) fill them before the title equal to the word; read the equal title (exact) and the word + \x22 (\x22 first", wat.slice(0, 4).map(function (d) { return d.title; }));
  a.reset(); var his = await Z.words(a, LIB.keywords("Tell me the history of Kelvara."), 10);
  rec("words for \x22history of X\x22, \x22The X Y\x22, \x22List of ...\x22: the keywords drop of/the/list, so no term is a prefix of the title; with the joiners (w1 of w2, w1 in w2, the w1 w2) read first, 20/20 of each kind come into the top 10 (brute force)", his.slice(0, 3).map(function (d) { return d.title; }));
  a.reset(); var ord = await Z.words(a, ["steadtonton", "mount"], 10);
  rec("words: the 2-word runs follow the order of the keywords only (steadtonton mount finds no \x22Mount Steadtonton\x22)", ord.slice(0, 3).map(function (d) { return d.title; }));

  console.log((Date.now() - T0) + " ms; " + passes + " passed, " + fails + " failed, " + recorded + " recorded (B)");
  if (fails) { console.log("TITLES REVIEW 2: " + fails + " CHECK" + (fails > 1 ? "S" : "") + " FAIL"); process.exit(1); }
  console.log("ALL TITLES REVIEW 2 CHECKS PASS");
})().catch(function (e) { console.log("FAIL the replay itself:", e && e.stack || e); process.exit(1); });
