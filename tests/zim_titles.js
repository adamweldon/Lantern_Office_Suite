// zim_titles.js -- acceptance test for order R5 (ZIM_TITLES): finding articles by title in a ZIM file without
// kiwix-serve (agent/orders/2026-12-15-reader/PLAN.md, section 5 items 1 to 3, section 6; spec.md).
// Written by a check-writer before any module code; it fails on a source without ZIM_TITLES or with its stub.
//
//   Lantern.zimTitles = { exact(archive, phrase) -> Promise<[dirent]>, suggest(archive, term, count) -> Promise<[dirent]>,
//                         words(archive, words, n) -> Promise<[dirent]> }
//
// It runs over the real archive (Lantern.zim.open on tests/fixtures/zim) when the source's ZIM_ARCHIVE is built, else
// over tests/lib/fake_zim_archive.js (an in-memory archive made from the fixtures' JSON); the line "archive: ..."
// says which. Titles are compared as libzim compares them, by UTF-8 bytes; "case-folded" here is
// String.prototype.toLowerCase.
//
// Decisions this test makes where the plan is silent (the workers are told them):
//   T1. exact(archive, phrase): every title-list entry whose title, case-folded, equals the phrase case-folded, with
//       "_" in the phrase read as a space (so "mount_everest" finds "Mount Everest"); also the entry at the path form
//       of the phrase (spaces as "_", first letter capital) when it exists, even if it is not in the title list (a
//       redirect that is not a front article). Every dirent returned has a title equal to the phrase in that sense;
//       none twice; a redirect is returned as itself (its own path and title, mime -1), not followed. Order: not
//       checked.
//   T2. suggest(archive, term, count): exactly the brute force over the title list: the titles whose case-folded form
//       starts with the term case-folded, those equal to it first, then the rest in title-list order, cut to count.
//   T3. words(archive, words, n): `words` is an ARRAY of words (lower case). The result is every title-list entry
//       whose title, case-folded, starts with one of the words or with a run of two of them joined by a space, each
//       once, at most n (checked here where the fixture has no more than n such titles and no word starts more than
//       60), ranked: a title that holds more of the words as whole words never comes after one that holds fewer.
//   T4. Bounds, for every call: at most 200 titleAt and direntAt calls together, at most 200 titleLowerBound calls,
//       at most 8 findPath calls, on the fixtures and on an archive of 50,000 titles.
// Usage: node tests/zim_titles.js [inner source]   (or LANTERN_SRC=...)
"use strict";
var H = require("./lib/zim_harness.js"), F = require("./lib/fake_zim_archive.js");
// round2.md m4: ZIM_DIRENT (before ZIM_ARCHIVE) is needed by it; m5: ZIM_TITLES_WALK (before ZIM_TITLES) is used by it when present.
var M = H.load(["ZSTD_BITS", "ZSTD_HUF", "ZSTD_SEQ", "ZSTD_FRAME", "LZMA_RC", "LZMA_DEC", "XZ_STREAM", "ZIM_CLUSTER", "ZIM_DIRENT", "ZIM_ARCHIVE", "ZIM_TITLES_WALK", "ZIM_TITLES_MORE", "ZIM_TITLES"]);
var fails = 0, passes = 0;
function ok(name, cond, info) {
  if (cond) { passes++; console.log("ok   " + name); }
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 600))); }
}
if (M.missing.indexOf("ZIM_TITLES_WALK") >= 0) { console.log("ZIM TITLES CHECKS FAILED: the source has no module ZIM_TITLES_WALK"); process.exit(1); } // round2.md m5
if (M.missing.indexOf("ZIM_TITLES") >= 0) { console.log("ZIM TITLES CHECKS FAILED: the source has no module ZIM_TITLES"); process.exit(1); }
if (M.errors.length) { console.log("ZIM TITLES CHECKS FAILED: a module threw when loaded: " + M.errors.join("; ")); process.exit(1); }
var L = M.L, T = L.zimTitles;
if (!T || typeof T.exact !== "function" || typeof T.suggest !== "function" || typeof T.words !== "function") { console.log("ZIM TITLES CHECKS FAILED: Lantern.zimTitles is missing exact, suggest or words"); process.exit(1); }
function W(p, what) { return H.within(10000, p, what || "a call"); }
function settle(p) { return Promise.resolve().then(p).then(function (v) { return { ok: true, v: v }; }, function (e) { return { ok: false, e: e }; }); }
function fold(s) { return s.toLowerCase(); }

// Counts what a titles call asks of the archive.
function watched(a) {
  var c = { titleAt: 0, direntAt: 0, titleLowerBound: 0, findPath: 0 }, w = Object.create(a);
  ["titleAt", "direntAt", "titleLowerBound", "findPath"].forEach(function (k) { w[k] = function () { c[k]++; return a[k].apply(a, arguments); }; });
  ["id", "source", "header", "mimeTypes", "newScheme", "contentNs", "titleCount", "hasFulltext"].forEach(function (k) { w[k] = a[k]; });
  w.content = function () { return a.content.apply(a, arguments); };
  w.metadata = function () { return a.metadata.apply(a, arguments); };
  w.count = c;
  w.reset = function () { c.titleAt = c.direntAt = c.titleLowerBound = c.findPath = 0; };
  return w;
}
var overs = [];
function call(a, what, fn) {
  a.reset();
  return W(fn(), what).then(function (r) {
    var c = a.count;
    if (c.titleAt + c.direntAt > 200 || c.titleLowerBound > 200 || c.findPath > 8) overs.push({ call: what, count: JSON.parse(JSON.stringify(c)) });
    return r;
  });
}
function paths(r) { return (r || []).map(function (d) { return d && d.path; }); }

var FX = [
  { json: "wikipedia_en_climate_change_mini_2024-06.json", file: "wikipedia_en_climate_change_mini_2024-06.zim",
    words: [["carbon", "dioxide"], ["greenhouse", "gas"], ["ice", "age"], ["sea", "level", "rise"], ["ocean", "acidification"], ["climate", "change"],
      ["el", "ni\u00f1o"], ["kelvin"], ["c"], ["methane", "emissions"], ["water", "vapour"], ["1815", "eruption"], ["\u00e5ngstr\u00f6m"], ["coral", "bleaching", "albedo"]] },
  { json: "wikipedia_en_all_mini_2026-09.json", file: "wikipedia_en_all_mini_2026-09.zim",
    words: [["mount", "everest"], ["electrical", "conductivity"], ["moon", "landing"], ["insulin"], ["open", "insulin", "project"], ["season"], ["silver", "metal"], ["everest"]] },
  { json: "old_xz.json", file: "old_xz.zim", words: [["water"], ["chain", "one"], ["salt"], ["loop", "a"], ["water", "vapour", "steam"]] }
];

function openAll(real) {
  return Promise.all(FX.map(function (fx) {
    var J = H.json(fx.json);
    if (!real) return { fx: fx, J: J, a: watched(F.fromJson(J)) };
    return W(L.zim.open(H.plainSource(fx.file, H.fixture(fx.file))), "open " + fx.file).then(function (a) { return { fx: fx, J: J, a: watched(a) }; });
  }));
}

(async function () {
  // the real archive when built, else the fake
  var real = false;
  if (M.missing.indexOf("ZIM_ARCHIVE") < 0 && M.missing.indexOf("ZIM_DIRENT") < 0 && M.missing.indexOf("ZIM_CLUSTER") < 0 && L.zim && typeof L.zim.open === "function") {
    H.decoders(L);
    var t = await settle(function () { return W(L.zim.open(H.plainSource("old_xz.zim", H.fixture("old_xz.zim")))); });
    real = t.ok && !!t.v && typeof t.v.titleAt === "function";
  }
  console.log("archive: " + (real ? "lantern (ZIM_ARCHIVE)" : "stand-in (tests/lib/fake_zim_archive.js)"));
  var books = await openAll(real);
  var probe = await settle(function () { return W(T.exact(books[1].a, "insulin")); });
  if (probe.ok && Array.isArray(probe.v) && probe.v.length === 0) { console.log("ZIM TITLES CHECKS FAILED: ZIM_TITLES is still a stub (exact finds nothing for a title the book has)"); process.exit(1); }

  for (var b = 0; b < books.length; b++) {
    var a = books[b].a, J = books[b].J, TO = J.titleOrder, tag = J.file;
    // 1. exact, every title in three cases
    var miss = [], wrong = [], dup = [];
    for (var i = 0; i < TO.length; i++) {
      var forms = [fold(TO[i].title), TO[i].title, TO[i].title.toUpperCase()];
      for (var f = 0; f < forms.length; f++) {
        var r = await settle(function () { return call(a, "exact " + forms[f], function () { return T.exact(a, forms[f]); }); });
        if (!r.ok || !Array.isArray(r.v)) { miss.push([forms[f], r.ok ? r.v : String(r.e && r.e.message)]); continue; }
        var want = TO.filter(function (x) { return fold(x.title) === fold(forms[f]); }).map(function (x) { return x.path; });
        var got = paths(r.v);
        want.forEach(function (p) { if (got.indexOf(p) < 0) miss.push([forms[f], "lacks " + p, got]); });
        r.v.forEach(function (d) { if (!d || fold(d.title) !== fold(forms[f].replace(/_/g, " "))) wrong.push([forms[f], d && d.title]); });
        if (got.length !== got.filter(function (p, k) { return got.indexOf(p) === k; }).length) dup.push([forms[f], got]);
      }
    }
    ok(tag + ": T1 exact() finds each of " + TO.length + " titles given in lower case, in its own case and in upper case (titles that differ only in case: both)", !miss.length, miss.slice(0, 4));
    ok(tag + ": T1 every title exact() gives equals the phrase case-folded, none twice", !wrong.length && !dup.length, { wrong: wrong.slice(0, 4), dup: dup.slice(0, 2) });
    // 2. suggest: brute force
    var terms = {};
    TO.forEach(function (x) { var s = Array.from(x.title); for (var n = 1; n <= 4 && n <= s.length; n++) terms[s.slice(0, n).join("")] = 1; });
    var none = ["qqq", "xyz", "zz", "\u00e6", "\u00df", "bb", "jj", "vv", "kk", "ww", "yy", "uu", "0", "9", "2", "-", "(", "~", "\u4e00", "\u03c9\u03c9",
      "aaa", "eee", "iii", "ooo", "carbonx", "glaciers", "ice ages", "mount everests", "1816", "1815x", "c3", "co3", "water vapor", "\ud83c\udf0e", "\uff24",
      "loop c", "chain four", "zinc oxide", "\u00e9cumes", "nacl2"];
    var noneTerms = none.filter(function (x) { return !TO.some(function (y) { return fold(y.title).indexOf(fold(x)) === 0; }); });
    var sb = [], counts = [10, 3];
    var allTerms = Object.keys(terms).map(function (x) { return [x, fold(x), x.toUpperCase()]; }).reduce(function (p, q) { return p.concat(q); }, []).concat(noneTerms);
    for (i = 0; i < allTerms.length; i++) {
      for (var ci = 0; ci < counts.length; ci++) {
        var term = allTerms[i], cnt = counts[ci], ft = fold(term);
        var exactFirst = TO.filter(function (x) { return fold(x.title) === ft; }).concat(TO.filter(function (x) { return fold(x.title) !== ft && fold(x.title).indexOf(ft) === 0; }));
        var wantS = exactFirst.slice(0, cnt).map(function (x) { return x.path; });
        var gs = await settle(function () { return call(a, "suggest " + term, function () { return T.suggest(a, term, cnt); }); });
        if (!gs.ok || JSON.stringify(paths(gs.v)) !== JSON.stringify(wantS)) sb.push([term, cnt, gs.ok ? paths(gs.v) : String(gs.e && gs.e.message), wantS]);
      }
    }
    ok(tag + ": T2 suggest() equals the brute force for " + allTerms.length + " terms (1 to 4 letters of every title, as written, lower and upper case; " + noneTerms.length + " that match nothing), count 10 and 3", !sb.length, sb.slice(0, 4));
    // 3. words
    var wb = [], rk = [];
    var WS = books[b].fx.words;
    for (i = 0; i < WS.length; i++) {
      var ws = WS[i], runs = ws.slice();
      for (var k = 0; k + 1 < ws.length; k++) runs.push(ws[k] + " " + ws[k + 1]);
      var wantW = TO.filter(function (x) { return runs.some(function (w) { return fold(x.title).indexOf(fold(w)) === 0; }); }).map(function (x) { return x.path; }).sort();
      var gw = await settle(function () { return call(a, "words " + ws.join(" "), function () { return T.words(a, ws, 50); }); });
      if (!gw.ok || !Array.isArray(gw.v)) { wb.push([ws, gw.ok ? gw.v : String(gw.e && gw.e.message)]); continue; }
      var gp = paths(gw.v);
      if (JSON.stringify(gp.slice().sort()) !== JSON.stringify(wantW)) wb.push([ws, gp, wantW]);
      var score = function (d) { var tok = fold(d.title).split(/[^0-9a-z\u00c0-\uffff']+/); return ws.filter(function (w) { return tok.indexOf(fold(w)) >= 0; }).length; };
      for (k = 1; k < gw.v.length; k++) if (score(gw.v[k]) > score(gw.v[k - 1])) rk.push([ws, gw.v[k - 1].title, gw.v[k].title]);
    }
    ok(tag + ": T3 words() gives every title that starts with a word or a run of two, each once, for " + WS.length + " sets of words", !wb.length, wb.slice(0, 3));
    ok(tag + ": T3 words() never ranks a title holding more of the words below one holding fewer", !rk.length, rk.slice(0, 3));
    var cut = await settle(function () { return call(a, "words c n=2", function () { return T.words(a, ["c", "a", "m"], 2); }); });
    ok(tag + ": T3 words() gives at most n", cut.ok && Array.isArray(cut.v) && cut.v.length <= 2, cut.ok ? paths(cut.v) : String(cut.e));
  }

  // 4. particular cases
  var A = books[0].a, B = books[1].a, O = books[2].a;
  async function ex(a, p) { var r = await settle(function () { return call(a, "exact " + p, function () { return T.exact(a, p); }); }); return r.ok ? r.v : []; }
  var co2 = await ex(A, "co2");
  ok("T1 a redirect is found by its own title and kept as itself: exact(\"co2\") gives CO2 (mime -1, title CO2)", co2.some(function (d) { return d.path === "CO2" && d.title === "CO2" && d.mime === -1; }), co2);
  var ev = await ex(B, "everest");
  ok("T1 exact(\"everest\") gives the redirect Everest as itself", ev.some(function (d) { return d.path === "Everest" && d.title === "Everest" && d.mime === -1; }), ev);
  var me = await ex(B, "mount_everest"), me2 = await ex(B, "Mount_Everest"), me3 = await ex(B, "MOUNT EVEREST");
  ok("T1 path forms: exact(\"mount_everest\"), (\"Mount_Everest\") and (\"MOUNT EVEREST\") find Mount Everest", [me, me2, me3].every(function (r) { return paths(r).indexOf("Mount_Everest") >= 0; }), [paths(me), paths(me2), paths(me3)]);
  var ice = await ex(A, "ice age");
  ok("T1 titles that differ only in case: exact(\"ice age\") gives both Ice age and Ice Age", paths(ice).sort().join() === "Ice_Age,Ice_age", paths(ice));
  var nf = await ex(A, "methane emission");
  ok("T1 a redirect that is not a front article is found by its path form: exact(\"methane emission\") gives Methane_emission", paths(nf).indexOf("Methane_emission") >= 0, paths(nf));
  var em = await ex(A, "\ud83c\udf0d earth"), cjk = await ex(A, "\u6c17\u5019\u5909\u52d5"), fw = await ex(A, "\uff43\uff4f\uff12 (fullwidth)"), gr = await ex(A, "\u03b8\u03b5\u03c1\u03bc\u03bf\u03ba\u03c1\u03b1\u03c3\u03af\u03b1");
  ok("UTF-8 order: the emoji, Japanese, fullwidth (lower case) and Greek titles are found", paths(em)[0] === "\ud83c\udf0d_Earth" && paths(cjk)[0] === "\u6c17\u5019\u5909\u52d5" && paths(fw)[0] === "\uff23\uff2f\uff12_(fullwidth)" && paths(gr).length === 1, [paths(em), paths(cjk), paths(fw), paths(gr)]);
  var ems = await settle(function () { return call(A, "suggest emoji", function () { return T.suggest(A, "\ud83c", 5); }); });
  ok("suggest() of half an emoji (a lone surrogate) gives nothing and does not throw", ems.ok && Array.isArray(ems.v), ems.ok ? paths(ems.v) : String(ems.e));
  var nacl = await ex(O, "nacl"), rust = await ex(O, "rust"), zinc = await ex(O, "ZINC");
  ok("old format: exact(\"nacl\") finds NaCl, exact(\"rust\") the entry with no title of its own, exact(\"ZINC\") the title zinc", paths(nacl)[0] === "Sodium_chloride" && paths(rust)[0] === "Rust" && paths(zinc)[0] === "Zinc", [paths(nacl), paths(rust), paths(zinc)]);
  var noth = await ex(A, "no such title here"), emp = await ex(A, "");
  ok("exact() of a phrase no title has, and of \"\", gives []", Array.isArray(noth) && !noth.length && Array.isArray(emp) && !emp.length, [paths(noth), paths(emp)]);
  var sw = await settle(function () { return call(B, "words mount everest", function () { return T.words(B, ["mount", "everest"], 10); }); });
  ok("T3 words([\"mount\", \"everest\"]) ranks Mount Everest (both words) above Mount (one)", sw.ok && paths(sw.v).indexOf("Mount_Everest") >= 0 && paths(sw.v).indexOf("Mount_Everest") < paths(sw.v).indexOf("Mount"), sw.ok ? paths(sw.v) : String(sw.e));

  // 5. a big archive: every call stays bounded
  var big;
  if (real) {
    try { var info = H.bigZim(50000); big = watched(await W(L.zim.open(H.plainSource("big.zim", info.buf)), "open big")); } catch (e) { ok("the 50,000-title archive opens", false, String(e && e.message)); }
  } else big = watched(F.big(50000));
  if (big) {
    var e1 = await settle(function () { return call(big, "big exact", function () { return T.exact(big, "article 012345"); }); });
    ok("50,000 titles: exact(\"article 012345\") finds it", e1.ok && e1.v.length === 1 && e1.v[0].title === "Article 012345", e1.ok ? e1.v.map(function (d) { return d.title; }) : String(e1.e));
    var s1 = await settle(function () { return call(big, "big suggest", function () { return T.suggest(big, "article", 10); }); });
    var want10 = []; for (i = 0; i < 10; i++) want10.push("Article 00000" + i);
    ok("50,000 titles: suggest(\"article\", 10) gives the first ten in title order", s1.ok && JSON.stringify(s1.v.map(function (d) { return d.title; })) === JSON.stringify(want10), s1.ok ? s1.v.map(function (d) { return d.title; }) : String(s1.e));
    var s2 = await settle(function () { return call(big, "big suggest none", function () { return T.suggest(big, "articles", 10); }); });
    ok("50,000 titles: suggest(\"articles\") gives []", s2.ok && s2.v.length === 0, s2.ok ? s2.v.length : String(s2.e));
    var w1 = await settle(function () { return call(big, "big words", function () { return T.words(big, ["article", "031337"], 20); }); });
    ok("50,000 titles: words([\"article\", \"031337\"], 20) puts Article 031337 first and gives at most 20", w1.ok && w1.v.length <= 20 && w1.v[0] && w1.v[0].title === "Article 031337", w1.ok ? w1.v.slice(0, 3).map(function (d) { return d.title; }) : String(w1.e));
  }
  ok("T4 no call asked more than 200 titleAt/direntAt, 200 titleLowerBound or 8 findPath of the archive", !overs.length, overs.slice(0, 5));

  console.log(passes + " checks passed, " + fails + " failed");
  console.log(fails ? "ZIM TITLES CHECKS FAILED: " + fails : "ALL ZIM TITLES CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL " + (e && e.stack || e)); console.log("ZIM TITLES CHECKS FAILED: threw"); process.exit(1); });
