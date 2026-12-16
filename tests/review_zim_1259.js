// review_zim_1259.js -- a reviewer's replay of the library's own ZIM reader (ZIM_SOURCE, ZIM_CLUSTER, ZIM_ARCHIVE,
// ZIM_TITLES; agent/orders/2026-12-15-reader/PLAN.md sections 2, 5, 6 and spec.md), with inputs the workers did not
// see. Written 2026-12-15 by a reviewer who did not write the modules (CLAUDE.md, "A new rule is tried by someone
// who did not write it").
//
// What it replays (fixtures in tests/fixtures/review_zim_1259/):
//   A. rv_small.zim.gz: a NEW-format ZIM made by python-libzim 4.1.0 (gen_new.py small): 404 hard titles (case-only
//      pairs, inner capitals, symbols, non-Latin, astral, NFC/NFD, very long, a shared 76-character prefix), redirects
//      (chains too), an item larger than a cluster, binary, empty and uncompressed items, zstd clusters. Every entry by
//      path and by index, the title order, titleLowerBound at and between titles and metadata are compared with
//      rv_small.ref.json, which python-libzim wrote from its own reading of the file.
//   B. OLD-format files rebuilt now by gen_old.py (Python standard library, tools/make_test_zims.py's build()):
//      rvo_xz (every title of cases.json; namespaces A, I, M, -; v0 list only; xz and stored clusters, empty titles),
//      rvo_xz_ext (extended clusters) and rvo_split (it, cut in 9 parts inside the header, the pointer list, a
//      directory entry, a cluster, a one-byte part), rvb_50k (50,000 titles). The same comparisons, against the
//      writer's reference (equal to python-libzim's reading when the review was made).
//   C. Lantern.zimTitles against brute force over each file's title list: exact for every title (lower-cased,
//      upper-cased, with underscores), suggest for every prefix of 1 to 6 characters, words for generated keyword
//      sets; misses counted by kind of title. A title equal to the phrase case-folded that is not found is a miss.
//      Per call: at most 200 titleLowerBound, 200 titleAt+direntAt, 8 findPath (spec.md).
//   D. Named smallest cases of the faults the review found (cases.json "named").
//   E. Hostile files (cases.json "hostile": patches of hostile_base.zim; and four 64 GiB files that are never in
//      memory): each step must resolve or reject with a plain Error (never TypeError/RangeError, never a synchronous
//      throw) within 5 s, no read of over 16 MiB, no unhandled rejection; a blob that is not in its cluster rejects.
//
// Usage: node tests/review_zim_1259.js [inner source]   (or LANTERN_SRC=...; default src/lantern.inner.html)
// Needs python3 (standard library) for B; python-libzim is not needed. Ends "ALL ZIM REVIEW CHECKS PASS".
"use strict";
var fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), zlib = require("zlib"), crypto = require("crypto");
var H = require("./lib/zim_harness.js");
var FXD = path.join(__dirname, "fixtures", "review_zim_1259");
// round2.md m4: ZIM_DIRENT (before ZIM_ARCHIVE) is needed by it; m5: ZIM_TITLES_WALK (before ZIM_TITLES) is used by it when present.
var M = H.load(["ZSTD_BITS", "ZSTD_HUF", "ZSTD_SEQ", "ZSTD_FRAME", "LZMA_RC", "LZMA_DEC", "XZ_STREAM", "ZIM_SOURCE", "ZIM_CLUSTER", "ZIM_DIRENT", "ZIM_ARCHIVE", "ZIM_TITLES_WALK", "ZIM_TITLES_MORE", "ZIM_TITLES"]);
var fails = 0, passes = 0, T0 = Date.now();
function ok(name, cond, info) {
  if (cond) { passes++; console.log("ok   " + name); }
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " -- " + (typeof info === "string" ? info : JSON.stringify(info)).slice(0, 700))); }
}
["ZIM_SOURCE", "ZIM_CLUSTER", "ZIM_DIRENT", "ZIM_ARCHIVE", "ZIM_TITLES_WALK", "ZIM_TITLES"].forEach(function (n) { if (M.missing.indexOf(n) >= 0) { console.log("ZIM REVIEW CHECKS FAILED: no module " + n); process.exit(1); } });
if (M.errors.length) { console.log("ZIM REVIEW CHECKS FAILED: " + M.errors.join("; ")); process.exit(1); }
var L = M.L, T = L.zimTitles;
console.log(H.decoders(L).line);
var unhandled = [];
process.on("unhandledRejection", function (e) { unhandled.push(String(e && e.message || e)); });
var CASES = JSON.parse(fs.readFileSync(path.join(FXD, "cases.json"), "utf8"));
function fold(s) { return String(s).toLowerCase(); }
function clean(s) { return String(s).replace(/_/g, " ").replace(/\s+/g, " ").trim(); }
function B(s) { return Buffer.from(s, "utf8"); }
function sha(u) { return crypto.createHash("sha256").update(Buffer.from(u.buffer, u.byteOffset, u.byteLength)).digest("hex"); }
function seq(list, fn) { var p = Promise.resolve(); list.forEach(function (x, i) { p = p.then(function () { return fn(x, i); }); }); return p; }
function lowerBound(bufs, q) { var lo = 0, hi = bufs.length; while (lo < hi) { var m = (lo + hi) >> 1; if (Buffer.compare(bufs[m], q) < 0) lo = m + 1; else hi = m; } return lo; }
// round2.md m5 fault 3: ruled a known gap, but ZIM_TITLES_WALK mended it (a table of capitals): these titles stay REQUIRED.
function kindOf(t, kinds) {
  if (/[\u0130\u03f4\u1f88-\u1ffc]/.test(t)) return "letters whose capital is not toUpperCase of the small (\u0130, \u03f4, \u1fbc)";
  if (/^List of members of the House/.test(t)) return "sharing 70+ characters with 7+ titles, inner capitals";
  if (/^List of /.test(t)) return "List of ...";
  var k = kinds[t];
  if (k === "case") return "case-only pairs and inner capitals (iPhone, NASA, the Beatles)";
  if (k === "symbol") return "symbols, digits, astral, NFC/NFD";
  if (/[^\x00-\x7f]/.test(t)) return "other non-ASCII";
  return "ordinary (" + (k || "generated") + ")";
}
var KINDS = {};
CASES.titles.forEach(function (t) { KINDS[t[0]] = t[2]; });

// Counts a titles call's demands on the archive.
function watch(A) {
  var c = { lb: 0, at: 0, fp: 0 }, w = Object.create(A);
  w.titleAt = function (k) { c.at++; return A.titleAt(k); };
  w.direntAt = function (k) { c.at++; return A.direntAt(k); };
  w.titleLowerBound = function (n, s) { c.lb++; return A.titleLowerBound(n, s); };
  w.findPath = function (n, s) { c.fp++; return A.findPath(n, s); };
  w.count = c; w.reset = function () { c.lb = c.at = c.fp = 0; };
  return w;
}

// ---- A and B: the archive against the references -------------------------------------------------------------
function checkNew(label, A, ref) {
  var bad = [], nC = 0, E = ref.entries.map(function (e) { return { path: e[0], title: e[1], redirect: e[2], mime: e[3], size: e[4], sha: e[5] }; });
  var byPath = {}; E.forEach(function (e) { byPath[e.path] = e; });
  function no(w) { bad.push(w); }
  return seq(E, function (e) {
    return A.findPath("C", e.path).then(function (d) {
      if (!d) return no("findPath " + e.path);
      if (d.title !== e.title) no("title " + e.path + ": " + d.title);
      var r = d.redirect != null ? A.direntAt(d.redirect).then(function (t) { if (t.path !== e.redirect) no("redirect " + e.path); }) : Promise.resolve(e.redirect ? no("not a redirect " + e.path) : 0);
      return r.then(function () { return A.content(d); }).then(function (c) {
        if (c.bytes.length !== e.size || sha(c.bytes).slice(0, 12) !== e.sha) no("content " + e.path);
        if (c.mimeType !== e.mime) no("mime " + e.path + " " + c.mimeType);
      });
    }).then(null, function (er) { no("threw on " + e.path + ": " + er.message); });
  }).then(function () {
    ok(label + ": every C entry by path: title, redirect target, mime, content (" + E.length + ")", !bad.length, bad.slice(0, 5));
    bad = []; var idx = [];
    for (var i = 0; i < A.header.entryCount; i++) idx.push(i);
    return seq(idx, function (i) { return A.direntAt(i).then(function (d) { if (d.index !== i) no("index " + i); if (d.ns === "C") { nC++; if (!byPath[d.path] || byPath[d.path].title !== d.title) no("direntAt " + i + " " + d.path); } }); });
  }).then(function () {
    ok(label + ": every entry by index (" + A.header.entryCount + "), C part equal to python-libzim's", !bad.length && nC === ref.cEntries, bad.slice(0, 5).concat(["C " + nC + "/" + ref.cEntries]));
    return titleOrder(label, A, ref.titleOrder.map(function (p) { return { path: p, title: byPath[p].title }; }));
  }).then(function () {
    return seq(Object.keys(ref.metadata), function (k) { return A.metadata(k).then(function (v) { if (v !== ref.metadata[k]) no("metadata " + k); }); });
  }).then(function () {
    return A.metadata("No_such_name").then(function (v) { ok(label + ": metadata equal, a missing name is null", !bad.length && v === null, bad.slice(0, 5)); });
  });
}
function titleOrder(label, A, order) {
  var bad = [];
  ok(label + ": titleCount " + A.titleCount + " = " + order.length, A.titleCount === order.length);
  return seq(order, function (t, k) { return A.titleAt(k).then(function (d) { if (d.path !== t.path) bad.push(k + " " + d.path); }); }).then(function () {
    ok(label + ": titleAt(k) in python-libzim's title order", !bad.length, bad.slice(0, 5));
    var bufs = order.map(function (t) { return B(t.title); }), qs = [], bad2 = [], worst = 0, src = A.source;
    order.forEach(function (t, k) { if (k % 3 === 0) qs.push(t.title, t.title + " ", t.title + "\u0000", t.title.slice(0, Math.max(1, t.title.length >> 1)), t.title + "\udbff\udfff"); });
    qs.push("", "\udbff\udfff", "\u00ff", "zzzz");
    return seq(qs, function (s) {
      return A.titleLowerBound(A.contentNs, s).then(function (k) { var want = lowerBound(bufs, B(s)); if (k !== want) bad2.push(JSON.stringify(s).slice(0, 50) + " " + k + "/" + want); });
    }).then(function () { ok(label + ": titleLowerBound at and between " + qs.length + " titles = brute force by UTF-8 bytes", !bad2.length, bad2.slice(0, 5)); });
  });
}
function checkOld(label, A, ref) {
  var bad = [];
  function no(w) { bad.push(w); }
  ["entryCount", "clusterCount", "pathPtrPos", "titleIdxPos", "clusterPtrPos", "mimeListPos", "mainPage", "checksumPos"].forEach(function (k) { if (A.header[k] !== ref.header[k]) no("header " + k); });
  if (JSON.stringify(A.mimeTypes) !== JSON.stringify(ref.mimeTypes)) no("mimeTypes");
  return seq(ref.entries, function (e, i) {
    return A.direntAt(i).then(function (d) {
      if (d.ns !== e.ns || d.path !== e.path || d.title !== e.title) no("direntAt " + i);
      if ((e.redirect == null) !== (d.redirect == null) || (d.redirect != null && d.redirect !== e.redirectIndex)) no("redirect " + i);
      return A.findPath(e.ns, e.path).then(function (f) { if (!f || f.index !== i) no("findPath " + e.path); return A.content(d); })
        .then(function (c) { if (e.sha256 && sha(c.bytes) !== e.sha256) no("content " + e.path); if (e.mimetype && c.mimeType !== e.mimetype) no("mime " + e.path); },
          function (er) { if (!e.loop) no("content " + e.path + ": " + er.message); });
    });
  }).then(function () {
    ok(label + ": every entry (" + ref.entries.length + ") by index and by path: namespace, path, title, redirect, mime, content", !bad.length, bad.slice(0, 5));
    return titleOrder(label, A, ref.titleOrder);
  }).then(function () {
    bad = [];
    return seq(Object.keys(ref.metadata), function (k) { return A.metadata(k).then(function (v) { if (v !== ref.metadata[k]) no(k); }); });
  }).then(function () { ok(label + ": metadata", !bad.length, bad); });
}

// ---- C: titles against brute force --------------------------------------------------------------------------------
function titlesBrute(label, A0, list, opt) {
  var A = watch(A0), F = list.map(function (x) { return fold(x.title); }), over = [], miss = {}, extra = [];
  function bounds(what) { var c = A.count; if (c.lb > 200 || c.at > 200 || c.fp > 8) over.push(what + " " + JSON.stringify(c)); }
  function addMiss(k, ex) { var m = miss[k] || (miss[k] = { n: 0, ex: [] }); m.n++; if (m.ex.length < 3) m.ex.push(ex); }
  var sample = list.filter(function (_, i) { return i % (opt.step || 1) === 0; });
  var forms = opt.forms || 3;
  return seq(sample, function (x) {
    var phrases = [fold(x.title), x.title.toUpperCase(), fold(x.title).replace(/ /g, "_")].slice(0, forms);
    return seq(phrases, function (ph) {
      A.reset();
      return H.within(5000, T.exact(A, ph), "exact").then(function (r) {
        bounds("exact " + ph);
        var q = fold(clean(ph)), got = r.map(function (d) { return d.path; });
        F.forEach(function (f, j) { if (f === q && got.indexOf(list[j].path) < 0) addMiss(kindOf(list[j].title, KINDS), list[j].title + " <- " + JSON.stringify(ph)); });
        r.forEach(function (d) { var t = d.title || d.path; if (fold(t) !== q && !(t === d.path && fold(clean(d.path)) === q)) extra.push(t + " for " + ph); });
      }, function (e) { addMiss("threw", ph + ": " + e.message); });
    });
  }).then(function () {
    var total = 0; Object.keys(miss).forEach(function (k) { total += miss[k].n; });
    ok(label + ": exact finds every title equal to the phrase case-folded (" + sample.length * forms + " phrases)", !total, miss);
    ok(label + ": exact returns only titles equal to the phrase case-folded", !extra.length, extra.slice(0, 5));
    if (opt.noSuggest) return;
    var terms = {}, smiss = {};
    list.forEach(function (x, i) { if (i % (opt.sugStep || 1)) return; var c = Array.from(fold(x.title)); for (var n = 1; n <= 6 && n <= c.length; n++) terms[c.slice(0, n).join("")] = x.title; });
    var tl = Object.keys(terms), bad = 0;
    return seq(tl, function (term) {
      A.reset();
      return H.within(5000, T.suggest(A, term, 10), "suggest").then(function (r) {
        bounds("suggest " + term);
        var ex = [], rest = [];
        F.forEach(function (f, j) { if (f === term) ex.push(list[j].path); else if (f.indexOf(term) === 0) rest.push(list[j].path); });
        var want = ex.concat(rest).slice(0, 10), got = r.map(function (d) { return d.path; });
        if (JSON.stringify(want) !== JSON.stringify(got)) { bad++; var k = kindOf(terms[term], KINDS), m = smiss[k] || (smiss[k] = { n: 0, ex: [] }); m.n++; if (m.ex.length < 3) m.ex.push(JSON.stringify(term) + " want " + want.slice(0, 3).join("|") + " got " + got.slice(0, 3).join("|")); }
      });
    }).then(function () { ok(label + ": suggest = brute force for every prefix of 1 to 6 characters (" + tl.length + " terms)", !bad, smiss); });
  }).then(function () {
    if (opt.noWords) return;
    var r2 = H.rng(17), fill = ["what", "is", "the", "how", "tall", "when", "who", "of", "in", "does"], sets = [];
    function toks(s) { return fold(s).split(/[^\p{L}\p{N}\p{M}\x27]+/u).filter(function (x) { return x; }); }
    for (var q = 0; q < (opt.words || 150); q++) {
      var w = [], m = 1 + Math.floor(r2() * 2);
      for (var z = 0; z < m; z++) { var tt = toks(list[Math.floor(r2() * list.length)].title); var a0 = Math.floor(r2() * tt.length); w = w.concat(tt.slice(a0, a0 + 1 + Math.floor(r2() * 3))); }
      if (r2() < 0.5) w.unshift(fill[Math.floor(r2() * fill.length)]);
      sets.push(w);
    }
    var wrong = [], order = [], incomplete = [];
    return seq(sets, function (ws) {
      A.reset();
      return H.within(5000, T.words(A, ws, 10), "words").then(function (r) {
        bounds("words " + ws.join(" "));
        var W = []; ws.forEach(function (x) { x = fold(x); if (W.indexOf(x) < 0) W.push(x); });
        var terms = W.slice(); for (var i = 0; i + 1 < W.length; i++) terms.push(W[i] + " " + W[i + 1]);
        function score(t) { var tk = toks(t); return W.filter(function (x) { return tk.indexOf(x) >= 0; }).length; }
        var per = {}, brute = [];
        F.forEach(function (f, j) { var hit = false; terms.forEach(function (t) { if (f.indexOf(t) === 0) { per[t] = (per[t] || 0) + 1; hit = true; } }); if (hit) brute.push(j); });
        var got = r.map(function (d) { return d.path; }), seen = {};
        r.forEach(function (d) { var f = fold(d.title || d.path); if (!terms.some(function (t) { return f.indexOf(t) === 0; }) || seen[d.path]) wrong.push(d.title + " for " + ws.join(" ")); seen[d.path] = 1; });
        if (r.length > 10) wrong.push("over n: " + ws.join(" "));
        for (var i2 = 1; i2 < r.length; i2++) if (score(r[i2].title) > score(r[i2 - 1].title)) { order.push(ws.join(" ") + ": " + r[i2 - 1].title + " before " + r[i2].title); break; }
        if (Object.keys(per).every(function (t) { return per[t] <= 60; })) {
          var sc = brute.map(function (j) { return score(list[j].title); }).sort(function (a, b) { return b - a; }), cut = sc.length <= 10 ? -1 : sc[9];
          var lost = brute.filter(function (j) { return score(list[j].title) > cut && got.indexOf(list[j].path) < 0; });
          if (lost.length) incomplete.push(ws.join(" ") + " lost " + list[lost[0]].title);
        }
      });
    }).then(function () {
      ok(label + ": words returns only titles starting with a word or 2-word run, each once, at most n (" + sets.length + " sets)", !wrong.length, wrong.slice(0, 4));
      ok(label + ": words ranks more whole words first", !order.length, order.slice(0, 4));
      ok(label + ": words keeps every title that outranks the 10th (where no term starts over 60 titles)", !incomplete.length, incomplete.slice(0, 4));
    });
  }).then(function () { ok(label + ": every call within 200 titleLowerBound, 200 titleAt+direntAt, 8 findPath", !over.length, over.slice(0, 3)); });
}

// an archive in memory, sorted by UTF-8 bytes, for the named cases (ZIM_TITLES uses only these members)
function memArchive(titles) {
  var t = titles.slice().sort(function (a, b) { return Buffer.compare(B(a), B(b)); });
  var D = t.map(function (x, i) { return { index: i, ns: "C", path: x.replace(/ /g, "_"), title: x, mime: 0, redirect: null }; }), TB = t.map(B);
  return { contentNs: "C", titleCount: D.length, id: "mem",
    titleAt: function (k) { return k >= 0 && k < D.length ? Promise.resolve(D[k]) : Promise.reject(new Error("no title")); },
    direntAt: function (k) { return k >= 0 && k < D.length ? Promise.resolve(D[k]) : Promise.reject(new Error("no entry")); },
    titleLowerBound: function (ns, s) { return Promise.resolve(lowerBound(TB, B(s))); },
    findPath: function (ns, p) { return Promise.resolve(D.filter(function (d) { return d.path === p; })[0] || null); } };
}

// ---- E: hostile files ------------------------------------------------------------------------------------------
function cls(e) { if (!(e instanceof Error)) return "a non-Error " + typeof e; if (e instanceof TypeError) return "TypeError"; if (e instanceof RangeError) return "RangeError"; return e.name === "Error" ? "Error" : e.name; }
var CUR = null;
function step5(fn) {
  return new Promise(function (res) {
    var done = false, t = setTimeout(function () { done = true; if (CUR) CUR.dead = true; res({ k: "TIMEOUT (5 s)" }); }, 5000), p;
    try { p = fn(); } catch (e) { clearTimeout(t); res({ k: "synchronous throw (" + cls(e) + ")", m: e && e.message }); return; }
    if (!p || typeof p.then !== "function") { clearTimeout(t); res({ k: "not a Promise" }); return; }
    p.then(function (v) { if (!done) { clearTimeout(t); res({ k: "ok", v: v }); } }, function (e) { if (!done) { clearTimeout(t); res({ k: cls(e), m: e && e.message }); } });
  });
}
function exercise(src) {
  var log = [], A; CUR = src;
  function step(what, fn) { if (src.dead) return Promise.resolve({ k: "skip" }); return step5(fn).then(function (r) { log.push([what, r.k, r.m || ""]); return r; }); }
  return step("open", function () { return L.zim.open(src); }).then(function (r) {
    if (r.k !== "ok") return log;
    A = r.v;
    var idx = []; for (var i = 0; i < Math.min(A.header.entryCount, 40); i++) idx.push(i);
    var tk = []; for (var k = 0; k < Math.min(A.titleCount, 40); k++) tk.push(k);
    return seq(idx, function (i) { return step("direntAt " + i, function () { return A.direntAt(i); }).then(function (r) { if (r.k === "ok") return step("content " + i, function () { return A.content(r.v); }); }); })
      .then(function () { return seq(tk, function (k) { return step("titleAt " + k, function () { return A.titleAt(k); }); }); })
      .then(function () { return step("findPath", function () { return A.findPath(A.contentNs, "Xz_03"); }); })
      .then(function () { return step("titleLowerBound", function () { return A.titleLowerBound(A.contentNs, "Stored"); }); })
      .then(function () { return step("metadata", function () { return A.metadata("Title"); }); })
      .then(function () { return step("exact", function () { return T.exact(A, "xz article 03"); }); })
      .then(function () { return step("suggest", function () { return T.suggest(A, "s", 5); }); })
      .then(function () { return step("words", function () { return T.words(A, ["stored", "article"], 5); }); })
      .then(function () { return log; });
  });
}
function counted(name, size, get) {
  return { name: name, size: size, n: 0, max: 0, dead: false, read: function (o, l) {
    this.n++; if (l > this.max) this.max = l;
    if (this.dead) return Promise.reject(new Error("source closed after a timeout"));
    if (!(o >= 0 && l >= 0 && o + l <= size)) return Promise.reject(new Error("read past the end"));
    if (l > 16777216) return Promise.reject(new Error("review: a read of " + l + " bytes refused"));
    return get(o, l);
  } };
}
function virtualFile(name) {
  var G = 68719476736, h = Buffer.alloc(400);
  function hdr(f) {
    h.fill(0); h.writeUInt32LE(72173914, 0); h.writeUInt16LE(5, 4); h.writeUInt32LE(f.n >>> 0, 24); h.writeUInt32LE(f.c, 28);
    [[32, f.pp], [40, f.ti], [48, f.cp], [56, 80], [72, G - 16]].forEach(function (x) { if (x[1] === null) h.writeBigUInt64LE(0xffffffffffffffffn, x[0]); else h.writeBigUInt64LE(BigInt(x[1]), x[0]); });
    h.writeUInt32LE(0xffffffff, 64); h.writeUInt32LE(0xffffffff, 68);
  }
  var fill;
  if (/strings never end/.test(name)) { hdr({ n: 1, c: 0, pp: 100, ti: null, cp: 108 }); Buffer.from("text/html\u0000\u0000", "latin1").copy(h, 80); h.writeBigUInt64LE(132n, 100); h[135] = 65; fill = function () { return 65; }; h.fill(65, 148); }
  else if (/MIME list/.test(name)) { hdr({ n: 1, c: 0, pp: 1000, ti: null, cp: 2000 }); h.fill(66, 80); fill = function () { return 66; }; }
  else if (/entryCount/.test(name)) { hdr({ n: 0xffffffff, c: 1000, pp: 4096, ti: 4096 + 8 * 4294967295, cp: 60e9 }); Buffer.from("text/html\u0000\u0000", "latin1").copy(h, 80); fill = function (x) { return (x * 2654435761 >>> 24) & 255; }; }
  else { hdr({ n: 1, c: 1, pp: 100, ti: null, cp: 108 }); Buffer.from("text/html\u0000\u0000", "latin1").copy(h, 80); h.writeBigUInt64LE(132n, 100); h.writeBigUInt64LE(256n, 108);
    Buffer.from([0, 0, 0, 65, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 120, 0, 120, 0]).copy(h, 132); h[256] = 4; fill = function () { return 0; }; }
  return counted(name + ".zim", G, function (o, l) {
    var out = new Uint8Array(l);
    for (var i = 0; i < l; i++) { var x = o + i; out[i] = x < h.length ? h[x] : fill(x); }
    return new Promise(function (res) { setImmediate(function () { res(out); }); });
  });
}
function patched(base, lay, rc) {
  var u = Buffer.from(base), Hh = lay.header;
  function where(a) {
    var k = a[0], i = a[1] || 0, add = a[2] || 0;
    return { header: 0, dirent: lay.direntOffsets[i], cluster: lay.clusterOffsets[i], pathPtr: Hh.pathPtrPos + 8 * i, titlePtr: Hh.titleIdxPos + 4 * i,
      clusterPtr: Hh.clusterPtrPos + 8 * i, mime: Hh.mimeListPos, end: base.length }[k] + add;
  }
  rc.patches.forEach(function (x) {
    var at = where(x[0]), v = x[2];
    if (x[1] === "u8") u[at] = v; else if (x[1] === "u16") u.writeUInt16LE(v, at); else if (x[1] === "u32") u.writeUInt32LE(v >>> 0, at);
    else if (x[1] === "u64") { u.writeUInt32LE(v % 4294967296 >>> 0, at); u.writeUInt32LE(Math.floor(v / 4294967296) % 4294967296 >>> 0, at + 4); }
    else if (x[1] === "hex") Buffer.from(v, "hex").copy(u, at);
  });
  if (rc.truncate != null) u = u.subarray(0, rc.truncate);
  var arr = new Uint8Array(u);
  return counted(rc.name + ".zim", arr.length, function (o, l) { return Promise.resolve(arr.slice(o, o + l)); });
}

// ---- the run -------------------------------------------------------------------------------------------------------
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "review-zim-1259-"));
function openBytes(name, buf) { return L.zim.open(L.zimSource.fromBytes(name, new Uint8Array(buf))); }
var main = Promise.resolve().then(function () {
  console.log("-- A. new format (python-libzim), stored");
  var buf = zlib.gunzipSync(fs.readFileSync(path.join(FXD, "rv_small.zim.gz")));
  var ref = JSON.parse(fs.readFileSync(path.join(FXD, "rv_small.ref.json"), "utf8"));
  return openBytes("rv_small.zim", buf).then(function (A) {
    return checkNew("rv_small", A, ref).then(function () {
      var byPath = {}; ref.entries.forEach(function (e) { byPath[e[0]] = e[1]; });
      return titlesBrute("rv_small titles", A, ref.titleOrder.map(function (p) { return { path: p, title: byPath[p] }; }), { words: 150 });
    });
  });
}).then(function () {
  console.log("-- B. old format (tools/make_test_zims.py build), made now");
  var r = cp.spawnSync("python3", [path.join(FXD, "gen_old.py"), "all", TMP, path.join(FXD, "cases.json"), path.join(__dirname, "..")], { encoding: "utf8" });
  if (r.status !== 0) { ok("gen_old.py made the old-format files", false, (r.stderr || "").slice(-400)); return; }
  function ref(n) { return JSON.parse(fs.readFileSync(path.join(TMP, n + ".ref.json"), "utf8")); }
  var rx = ref("rvo_xz"), re = ref("rvo_xz_ext");
  return openBytes("rvo_xz.zim", fs.readFileSync(path.join(TMP, "rvo_xz.zim"))).then(function (A) {
    return checkOld("rvo_xz", A, rx).then(function () { return titlesBrute("rvo_xz titles", A, rx.titleOrder, { forms: 1, sugStep: 4, words: 100 }); });
  }).then(function () { return openBytes("rvo_xz_ext.zim", fs.readFileSync(path.join(TMP, "rvo_xz_ext.zim"))).then(function (A) { return checkOld("rvo_xz_ext", A, re); }); })
    .then(function () {
      var sp = JSON.parse(fs.readFileSync(path.join(TMP, "rvo_split.json"), "utf8")), whole = fs.readFileSync(path.join(TMP, "rvo_xz_ext.zim"));
      var files = sp.parts.map(function (p) { return new File([fs.readFileSync(path.join(TMP, p))], p.toUpperCase().replace(".ZIMA", ".zimA")); });
      files.reverse(); files.push(files.shift());
      var srcs = L.zimSource.fromFiles(files);
      ok("rvo_split: 9 parts in shuffled order and mixed case make one source of the whole size", srcs.length === 1 && srcs[0].size === whole.length, srcs.map(function (s) { return [s.name, s.size]; }));
      var s = srcs[0], g = H.rng(5), bad = [], reads = [];
      for (var j = 0; j < 300; j++) { var o = Math.floor(g() * whole.length), l = Math.min(whole.length - o, Math.floor(g() * (j % 7 === 0 ? 300000 : 400))); reads.push([o, l]); }
      reads.push([sp.cuts[0] - 3, 10], [sp.cuts[5] - 1, 3], [whole.length - 9, 9]);
      return seq(reads, function (x) { return s.read(x[0], x[1]).then(function (b) { if (Buffer.compare(Buffer.from(b), whole.subarray(x[0], x[0] + x[1]))) bad.push(x); }); })
        .then(function () { ok("rvo_split: " + reads.length + " reads across the cuts equal the whole file", !bad.length, bad.slice(0, 4)); return L.zim.open(s); })
        .then(function (A) { return checkOld("rvo_split", A, re); });
    }).then(function () {
      var rb = ref("rvb_50k"), buf = fs.readFileSync(path.join(TMP, "rvb_50k.zim"));
      var src = H.counting(L.zimSource.fromBytes("rvb_50k.zim", new Uint8Array(buf)));
      return L.zim.open(src).then(function (A) {
        ok("rvb_50k: open() of 50,000 entries asks at most 256 KiB (" + src.counter.calls + " reads, " + src.counter.bytes + " bytes)", src.counter.bytes <= 262144, src.counter);
        return titleOrder("rvb_50k", A, rb.titleOrder).then(function () { return titlesBrute("rvb_50k titles", A, rb.titleOrder, { step: 167, forms: 1, noSuggest: true, words: 60 }); });
      });
    });
}).then(function () {
  console.log("-- D. the smallest cases of what the review found");
  return seq(CASES.named, function (c) {
    var A = memArchive(c.titles);
    if (c.suggest) return T.suggest(A, c.suggest, c.count).then(function (r) { ok(c.name, r.length === c.expectCount, "got " + r.length + " of " + c.expectCount); });
    return T.exact(A, c.phrase).then(function (r) {
      var got = r.map(function (d) { return d.title; }).sort(), want = c.expect.slice().sort();
      ok(c.name, JSON.stringify(got) === JSON.stringify(want), "phrase " + JSON.stringify(c.phrase) + " got " + JSON.stringify(got) + " want " + JSON.stringify(want));
    });
  }).then(function () {
    var base = fs.readFileSync(path.join(FXD, "hostile_base.zim"));
    return step5(function () { return L.zim.open({ name: "a.zim", size: base.length, read: function () { throw new Error("the disk went away"); } }); })
      .then(function (r) { ok("open() of a source whose read throws rejects (does not throw)", r.k === "Error", r.k); });
  });
}).then(function () {
  console.log("-- E. hostile files");
  var base = fs.readFileSync(path.join(FXD, "hostile_base.zim")), lay = JSON.parse(fs.readFileSync(path.join(FXD, "hostile_base.json"), "utf8"));
  var list = CASES.hostile.map(function (rc) { return { rc: rc, src: function () { return patched(base, lay, rc); } }; })
    .concat(CASES.hostileVirtual.map(function (n) { return { rc: { name: n }, src: function () { return virtualFile(n); } }; }));
  var plain = 0;
  return seq(list, function (x) {
    var src = x.src();
    return exercise(src).then(function (log) {
      var bad = log.filter(function (l) { return l[1] !== "ok" && l[1] !== "Error"; });
      var must = (x.rc.mustReject || []).filter(function (w) { return !log.some(function (l) { return l[0] === w && l[1] === "Error"; }); });
      var good = !bad.length && !must.length && src.max <= 16777216;
      if (good) { plain++; return; }
      ok("hostile: " + x.rc.name, false, (bad.length ? bad.slice(0, 2).map(function (l) { return l.join(": "); }).join("; ") + "; " : "") +
        (must.length ? "resolved where it should reject: " + must.join(", ") + "; " : "") + "largest read asked " + src.max + " bytes");
    });
  }).then(function () {
    ok("hostile: " + plain + " of " + list.length + " files resolved or rejected plainly within 5 s with bounded reads", plain === list.length);
    ok("no unhandled promise rejection", !unhandled.length, unhandled.slice(0, 3));
  });
});
main.then(null, function (e) { ok("the run itself", false, e && e.stack); }).then(function () {
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* left */ }
  console.log("\n" + passes + " passed, " + fails + " failed, " + Math.round((Date.now() - T0) / 1000) + " s");
  console.log(fails ? "ZIM REVIEW CHECKS FAILED: " + fails : "ALL ZIM REVIEW CHECKS PASS");
  process.exit(fails ? 1 : 0);
});
