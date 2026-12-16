// zim_reader.js -- acceptance test for order R4 (ZIM_CLUSTER, ZIM_ARCHIVE): Lantern opens a ZIM file itself
// (agent/orders/2026-12-15-reader/PLAN.md, sections 2 and 6, contract C5; spec.md). Needs ZIM_SOURCE for the split
// file only. Written by a check-writer before any module code; it fails on a source without the modules or with
// their stubs.
//
//   Lantern.zim.open(source) -> Promise<archive>
//   archive = { id, source, header, mimeTypes, newScheme, contentNs, titleCount, hasFulltext,
//               direntAt(i), findPath(ns, path), titleAt(k), titleLowerBound(ns, title), content(dirent), metadata(name) }
//   dirent  = { index, mime, mimeType, ns, path, title, cluster, blob, redirect }
//   Lantern.zimCluster.open(source, header) -> { blob(cluster, blob) -> Promise<Uint8Array>, kind(cluster) -> Promise<{comp, extended}> }
//
// Fixtures: tests/fixtures/zim (README.md there): python-libzim's zstd and stored files, and the old-format xz,
// extended and split files of tools/make_test_zims.py; each entry is compared with the fixture's JSON.
//
// Decisions this test makes where the plan is silent (the workers are told them):
//   D1. archive.id is source.name without ".zim" (a split book's source is named "<base>.zim": tests/zim_source.js).
//   D2. archive.header has the fields of the JSON's header: magic, major, minor, uuid (32 lower-case hex digits),
//       entryCount, clusterCount, pathPtrPos, titleIdxPos (null when all ones), clusterPtrPos, mimeListPos,
//       mainPage (null when all ones), layoutPage (likewise), checksumPos.
//   D3. titleCount, hasFulltext, newScheme, contentNs, mimeTypes are plain values, not Promises. titleCount is the
//       v1 listing's length when the file has one (front articles only), else the number of contentNs entries in
//       the v0 title list. titleAt(k) for 0 <= k < titleCount resolves to the k-th of those dirents in title order;
//       titleLowerBound(contentNs, title) resolves to the first k whose title is not below `title` in UTF-8 byte
//       order (titleCount when none). hasFulltext: the file has X/fulltext/xapian (or old Z/fulltextIndex/xapian).
//   D4. A dirent's title is the path when the stored title is empty. mime is the MIME list's number, -1 for a
//       redirect (-2 link target, -3 deleted). mimeType is the MIME string for content entries (not checked for a
//       redirect). redirect is the target's ENTRY INDEX (a number) for a redirect, null for every other entry.
//       cluster and blob are numbers for content entries.
//   D5. findPath(ns, path) resolves to the dirent, or to null when there is none (it does not reject).
//       metadata(name) resolves to the M entry's text (UTF-8), or null when there is none.
//   D6. content(dirent) follows redirects (at most 10 hops) and resolves { dirent: the final dirent, mimeType, bytes:
//       Uint8Array }; a loop or a chain over 10 rejects with an Error (here within 5 seconds).
//   D7. zimCluster's kind(k) resolves { comp: the low 4 bits of the cluster's first byte, extended: bool }.
//   D8. Without Lantern.zstd (or Lantern.xz), reading an article of such a cluster rejects with an Error whose
//       message says the page cannot read zstd (or xz): /cannot read/ and /zstd/ (or /xz/). Looked up at call time.
//   D9. open() refuses with an Error: a file under 80 bytes, a wrong magic number, a major version other than 5 or 6,
//       and a header whose pointer lists or checksum lie past the end of the file.
//   D10. Reads (counted on the source handed to open): a cold findPath (a new archive, right after open) on a file
//       of n entries makes at most ceil(2 log2 n) + 6 reads, none over 64 KiB; on a synthetic file of 50,000 entries
//       (made now by tools/make_test_zims.py --big) open() reads at most 256 KiB in all, and one findPath
//       at most ceil(2 log2 n) + 6 reads and one titleLowerBound at most ceil(3 log2 n) + 6 (a v0 step reads the
//       title pointer, the path pointer and the entry), none over 256 KiB, under 2 MiB in all. No pointer list is
//       ever read whole.
// Decoders: Lantern's own zstd and xz when the source has them built; else stand-ins (Node's zlib.zstdDecompressSync,
// Python's lzma through python3), said on the "decoders:" line.
// Usage: node tests/zim_reader.js [inner source]   (or LANTERN_SRC=...)
"use strict";
var H = require("./lib/zim_harness.js");
// round2.md m4: ZIM_DIRENT (before ZIM_ARCHIVE) is needed by it.
var M = H.load(["ZSTD_BITS", "ZSTD_HUF", "ZSTD_SEQ", "ZSTD_FRAME", "LZMA_RC", "LZMA_DEC", "XZ_STREAM", "ZIM_SOURCE", "ZIM_CLUSTER", "ZIM_DIRENT", "ZIM_ARCHIVE"]);
var fails = 0, passes = 0;
function ok(name, cond, info) {
  if (cond) { passes++; console.log("ok   " + name); }
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 600))); }
}
var need = ["ZIM_CLUSTER", "ZIM_DIRENT", "ZIM_ARCHIVE"].filter(function (n) { return M.missing.indexOf(n) >= 0; });
if (need.length) { console.log("ZIM READER CHECKS FAILED: the source has no module " + need.join(", ")); process.exit(1); }
if (M.errors.length) { console.log("ZIM READER CHECKS FAILED: a module threw when loaded: " + M.errors.join("; ")); process.exit(1); }
var L = M.L;
var stubC = !L.zimCluster || typeof L.zimCluster.open !== "function" || (function () { try { return L.zimCluster.open(H.plainSource("x.zim", Buffer.alloc(100)), {}) == null; } catch (e) { return false; } })();
if (stubC) { console.log("ZIM READER CHECKS FAILED: ZIM_CLUSTER is still a stub (Lantern.zimCluster.open gives nothing)"); process.exit(1); }
if (!L.zim || typeof L.zim.open !== "function") { console.log("ZIM READER CHECKS FAILED: ZIM_ARCHIVE is still a stub (no Lantern.zim.open)"); process.exit(1); }
var DEC = H.decoders(L);
console.log(DEC.line);

function W(p, what) { return H.within(5000, p, what || "a call"); }
function settle(p) { return Promise.resolve().then(p).then(function (v) { return { ok: true, v: v }; }, function (e) { return { ok: false, e: e }; }); }
function u8(buf) { return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength); }
var HEAD = ["magic", "major", "minor", "uuid", "entryCount", "clusterCount", "pathPtrPos", "titleIdxPos", "clusterPtrPos", "mimeListPos", "mainPage", "layoutPage", "checksumPos"];

function sourcesFor(fx) {
  if (fx.split) {
    var S = L.zimSource;
    if (!S || typeof S.fromFiles !== "function") return null;
    var parts = H.json("old_xz_ext.json").split.parts;
    var got = S.fromFiles([parts[1], parts[2], parts[0]].map(function (n) { return new File([H.fixture(n)], n); }));
    return got && got[0] ? got[0] : null;
  }
  return H.plainSource(fx.file, H.fixture(fx.file));
}

async function checkFixture(fx) {
  var J = H.json(fx.json), tag = fx.label, src = sourcesFor(fx);
  if (!src) { ok(tag + ": a source for the split parts (Lantern.zimSource.fromFiles, ZIM_SOURCE)", false, "ZIM_SOURCE missing or a stub"); return; }
  var op = await settle(function () { return W(L.zim.open(src), "open " + tag); });
  ok(tag + ": Lantern.zim.open resolves to an archive", op.ok && op.v, op.ok ? typeof op.v : String(op.e && op.e.message));
  if (!op.ok || !op.v) return;
  var a = op.v, base = fx.file.replace(/\.zim$/, "");
  ok(tag + ": D1 id " + base, a.id === base, a.id);
  var hb = HEAD.filter(function (k) { return a.header == null || a.header[k] !== J.header[k]; });
  ok(tag + ": D2 header fields equal the reference", !hb.length, hb.map(function (k) { return [k, a.header && a.header[k], J.header[k]]; }));
  ok(tag + ": MIME list, newScheme " + J.newScheme + ", contentNs " + J.contentNs + ", hasFulltext " + !!fx.fulltext,
    JSON.stringify(a.mimeTypes) === JSON.stringify(J.mimeTypes) && a.newScheme === J.newScheme && a.contentNs === J.contentNs && a.hasFulltext === !!fx.fulltext,
    { mimeTypes: a.mimeTypes, newScheme: a.newScheme, contentNs: a.contentNs, hasFulltext: a.hasFulltext });
  // every entry: its dirent and its content
  var bad = [], badc = [], loops = [], i;
  for (i = 0; i < J.entries.length; i++) {
    var e = J.entries[i], r = await settle(function () { return W(a.direntAt(e.index), "direntAt"); });
    if (!r.ok || !r.v) { bad.push({ i: i, err: r.ok ? "nothing" : String(r.e && r.e.message) }); continue; }
    var d = r.v, why = [];
    if (d.index !== e.index) why.push("index " + d.index);
    if (d.ns !== e.ns) why.push("ns " + d.ns);
    if (d.path !== e.path) why.push("path " + d.path);
    if (d.title !== e.title) why.push("title " + d.title);
    if (d.mime !== e.mime) why.push("mime " + d.mime);
    if (e.mime >= 0 && d.mimeType !== e.mimetype) why.push("mimeType " + d.mimeType);
    if (e.mime >= 0 && (d.cluster !== e.cluster || d.blob !== e.blob)) why.push("cluster/blob " + d.cluster + "/" + d.blob);
    if (e.mime === -1 ? d.redirect !== e.redirectIndex : d.redirect !== null) why.push("redirect " + d.redirect);
    if (why.length) bad.push({ path: e.ns + "/" + e.path, why: why });
    if (e.loop) {
      var lr = await settle(function () { return H.within(5000, a.content(d), "loop"); });
      if (lr.ok || !(lr.e instanceof Error) || /timed out/.test(lr.e.message)) loops.push({ path: e.path, got: lr.ok ? "resolved" : String(lr.e && lr.e.message) });
      continue;
    }
    if (e.sha256 == null) continue;
    var c = await settle(function () { return W(a.content(d), "content " + e.path); });
    if (!c.ok || !c.v || !(c.v.bytes instanceof Uint8Array)) { badc.push({ path: e.path, err: c.ok ? "no bytes" : String(c.e && c.e.message) }); continue; }
    var fin = e.final || e.path, fe = J.entries.filter(function (x) { return x.path === fin && x.ns === (e.final ? J.contentNs : e.ns); })[0];
    if (H.sha(c.v.bytes) !== e.sha256 || c.v.bytes.length !== e.size) badc.push({ path: e.path, size: c.v.bytes.length, want: e.size });
    else if (!c.v.dirent || c.v.dirent.path !== fin || (fe && c.v.mimeType !== fe.mimetype)) badc.push({ path: e.path, final: c.v.dirent && c.v.dirent.path, mimeType: c.v.mimeType });
  }
  ok(tag + ": D4 all " + J.entries.length + " entries (direntAt): index, ns, path, title, mime, mimeType, cluster, blob, redirect", !bad.length, bad.slice(0, 4));
  ok(tag + ": D6 content() of every entry, redirects followed, equals the reference (sha256, size, final dirent, mime type)", !badc.length, badc.slice(0, 4));
  if (J.entries.some(function (e) { return e.loop; })) ok(tag + ": D6 the redirect loop Loop_A -> Loop_B -> Loop_A rejects with an Error (not a hang)", !loops.length, loops);
  // metadata
  var mb = [];
  for (var k in J.metadata) { var mv = await settle(function () { return W(a.metadata(k)); }); if (!mv.ok || mv.v !== J.metadata[k]) mb.push([k, mv.ok ? mv.v : String(mv.e)]); }
  var none = await settle(function () { return W(a.metadata("No_such_metadata")); });
  ok(tag + ": D5 metadata (" + Object.keys(J.metadata).length + " names) equal, and an absent name gives null", !mb.length && none.ok && none.v === null, { bad: mb, absent: none.ok ? none.v : String(none.e) });
  // titles
  var TO = J.titleOrder;
  var sorted = TO.every(function (t, j) { return j === 0 || H.cmpBytes(TO[j - 1].title, t.title) <= 0; });
  ok(tag + ": (fixture) its title order is sorted by UTF-8 bytes", sorted);
  ok(tag + ": D3 titleCount " + TO.length, a.titleCount === TO.length, a.titleCount);
  var tb = [];
  for (i = 0; i < TO.length; i++) { var t = await settle(function () { return W(a.titleAt(i)); }); if (!t.ok || !t.v || t.v.path !== TO[i].path || t.v.title !== TO[i].title) tb.push([i, t.ok ? t.v && t.v.title : String(t.e)]); }
  ok(tag + ": D3 titleAt(k) for every k gives the file's title order", !tb.length, tb.slice(0, 5));
  var probes = [""].concat(TO.map(function (t) { return t.title; }), TO.map(function (t) { return t.title.toLowerCase(); }), TO.map(function (t) { return t.title.slice(0, 2); }),
    TO.map(function (t) { return t.title + " "; }), ["\uffff", "\ud83c\udf0e", "~", "Zz", "A", "a", "0"]);
  var lb = [];
  for (i = 0; i < probes.length; i++) {
    var want = 0; while (want < TO.length && H.cmpBytes(TO[want].title, probes[i]) < 0) want++;
    var got = await settle(function () { return W(a.titleLowerBound(J.contentNs, probes[i])); });
    if (!got.ok || got.v !== want) lb.push([probes[i].slice(0, 30), got.ok ? got.v : String(got.e), want]);
  }
  ok(tag + ": D3 titleLowerBound for " + probes.length + " titles and probes equals a brute force by UTF-8 bytes", !lb.length, lb.slice(0, 5));
  // paths
  var pb = [];
  for (i = 0; i < J.entries.length; i++) {
    var en = J.entries[i], f = await settle(function () { return W(a.findPath(en.ns, en.path)); });
    if (!f.ok || !f.v || f.v.index !== en.index) pb.push([en.ns + "/" + en.path, f.ok ? f.v && f.v.index : String(f.e)]);
  }
  ok(tag + ": findPath finds every one of " + J.entries.length + " entries in every namespace", !pb.length, pb.slice(0, 5));
  var paths = J.entries.map(function (e) { return e.path; }), C = J.contentNs;
  var absent = ["", "zzz", "Nothing_here", " ", "/", C + "/" + paths[0], paths[0] + "x", paths[0] + "/", "_" + paths[0]];
  J.entries.forEach(function (e) { if (absent.length < 30 && e.ns === C) { var lw = e.path.toLowerCase(); if (paths.indexOf(lw) < 0) absent.push(lw); } });
  J.entries.forEach(function (e) { if (absent.length < 30 && e.ns === C) absent.push(e.path.slice(0, -1) + "\u0000"); });
  var ab = [];
  for (i = 0; i < 30 && i < absent.length; i++) { var g = await settle(function () { return W(a.findPath(C, absent[i])); }); if (!g.ok || g.v !== null) ab.push([absent[i], g.ok ? g.v && g.v.path : String(g.e)]); }
  var wrongNs = await settle(function () { return W(a.findPath("M", J.entries.filter(function (e) { return e.ns === C; })[0].path)); });
  ok(tag + ": D5 findPath of 30 absent paths (and a content path in M) gives null", !ab.length && wrongNs.ok && wrongNs.v === null, ab.slice(0, 5));
  if (J.header.mainPage != null) {
    var mp = await settle(function () { return W(a.direntAt(J.header.mainPage)); });
    ok(tag + ": the header's main page is an entry (" + (mp.ok && mp.v && mp.v.path) + ")", mp.ok && mp.v && (mp.v.path === "Main_Page" || mp.v.path === "mainPage"));
  }
  // the cluster module on its own
  var CL = L.zimCluster.open(src, a.header), kb = [], bb = [];
  for (i = 0; i < J.clusters.length; i++) { var kd = await settle(function () { return W(CL.kind(i)); }); if (!kd.ok || !kd.v || kd.v.comp !== J.clusters[i].compression || kd.v.extended !== J.clusters[i].extended) kb.push([i, kd.ok ? kd.v : String(kd.e)]); }
  ok(tag + ": D7 zimCluster kind() of " + J.clusters.length + " clusters: " + J.clusters.map(function (c) { return c.compression + (c.extended ? "+ext" : ""); }).join(", "), !kb.length, kb);
  var ce = J.entries.filter(function (e) { return e.mime >= 0 && e.sha256; });
  for (i = 0; i < ce.length; i++) { var bl = await settle(function () { return W(CL.blob(ce[i].cluster, ce[i].blob)); }); if (!bl.ok || !(bl.v instanceof Uint8Array) || H.sha(bl.v) !== ce[i].sha256) bb.push([ce[i].path, bl.ok ? bl.v && bl.v.length : String(bl.e)]); }
  ok(tag + ": zimCluster blob(c, b) of " + ce.length + " content entries equals the reference", !bb.length, bb.slice(0, 4));
}

async function bounds() {
  // cold findPath on the fixtures
  var fx = [["wikipedia_en_climate_change_mini_2024-06.zim", "wikipedia_en_climate_change_mini_2024-06.json"], ["old_xz.zim", "old_xz.json"]];
  for (var f = 0; f < fx.length; f++) {
    var J = H.json(fx[f][1]), buf = H.fixture(fx[f][0]), n = J.entries.length, lim = Math.ceil(2 * Math.log2(n)) + 6, worst = { calls: 0, max: 0 };
    var sample = J.entries.filter(function (e, i) { return i % Math.max(1, Math.floor(n / 10)) === 0; });
    for (var s = 0; s < sample.length; s++) {
      var src = H.counting(H.plainSource(fx[f][0], buf)), a = await W(L.zim.open(src));
      src.reset();
      var d = await W(a.findPath(sample[s].ns, sample[s].path));
      if (!d || d.path !== sample[s].path) worst.wrong = sample[s].path;
      if (src.counter.calls > worst.calls) worst.calls = src.counter.calls;
      if (src.counter.max > worst.max) worst.max = src.counter.max;
    }
    ok("D10 " + fx[f][0] + " (" + n + " entries): a cold findPath makes at most " + lim + " reads of at most 64 KiB (worst " + worst.calls + " reads, largest " + worst.max + " bytes)",
      worst.calls <= lim && worst.max <= 65536 && !worst.wrong, worst);
  }
  // a synthetic file of 50,000 entries
  var big;
  try { big = H.bigZim(50000); } catch (e) { ok("D10 the synthetic 50,000-entry file could be made", false, String(e.message)); return; }
  var N = big.entries, LIM = Math.ceil(2 * Math.log2(N)) + 6, B = big.buf;
  var bs = H.counting(H.plainSource("big.zim", B));
  var ba = await settle(function () { return H.within(20000, L.zim.open(bs), "open big"); });
  ok("D10 the 50,000-entry file opens reading at most 256 KiB in all (" + bs.counter.bytes + " bytes in " + bs.counter.calls + " reads)", ba.ok && bs.counter.bytes <= 262144, ba.ok ? bs.counter : String(ba.e && ba.e.message));
  if (!ba.ok) return;
  var worst2 = { calls: 0, max: 0, bytes: 0 }, wrong = [];
  var picks = ["P000000", "P049999", "P012345", "P031337", "P025000", "P0", "P999999", "Q"];
  for (var p = 0; p < picks.length; p++) {
    var cs = H.counting(H.plainSource("big.zim", B)), ca = await W(L.zim.open(cs));
    cs.reset();
    var dd = await W(ca.findPath("A", picks[p]));
    var exists = /^P0[0-4]\d{4}$/.test(picks[p]);
    if (exists ? !(dd && dd.path === picks[p]) : dd !== null) wrong.push([picks[p], dd && dd.path]);
    ["calls", "max", "bytes"].forEach(function (k) { if (cs.counter[k] > worst2[k]) worst2[k] = cs.counter[k]; });
  }
  ok("D10 50,000 entries: a cold findPath (8 paths, 3 absent) is right and makes at most " + LIM + " reads, none over 256 KiB, under 2 MiB (worst " + worst2.calls + " reads, " + worst2.bytes + " bytes, largest " + worst2.max + ")",
    !wrong.length && worst2.calls <= LIM && worst2.max <= 262144 && worst2.bytes < 2097152, { wrong: wrong, worst: worst2 });
  var worst3 = { calls: 0, max: 0, bytes: 0 }, wrong3 = [], LIM3 = Math.ceil(3 * Math.log2(N)) + 6;
  var tprobes = [["Article 012345", 12345], ["Article 000000", 0], ["Article 049999", 49999], ["Article 05", 50000], ["", 0], ["Article 0312", 31200]];
  for (p = 0; p < tprobes.length; p++) {
    var ts = H.counting(H.plainSource("big.zim", B)), ta = await W(L.zim.open(ts));
    ts.reset();
    var k = await W(ta.titleLowerBound("A", tprobes[p][0]));
    if (k !== tprobes[p][1]) wrong3.push([tprobes[p][0], k, tprobes[p][1]]);
    ["calls", "max", "bytes"].forEach(function (kk) { if (ts.counter[kk] > worst3[kk]) worst3[kk] = ts.counter[kk]; });
  }
  ok("D10 50,000 entries: a cold titleLowerBound (v0 list) is right and makes at most " + LIM3 + " reads, none over 256 KiB, under 2 MiB (worst " + worst3.calls + " reads, " + worst3.bytes + " bytes)",
    !wrong3.length && worst3.calls <= LIM3 && worst3.max <= 262144 && worst3.bytes < 2097152, { wrong: wrong3, worst: worst3 });
  var t0 = await W(ba.v.titleAt(31337));
  ok("D3 50,000 entries: titleAt(31337) is \"Article 031337\" and titleCount is 50,000", t0 && t0.title === "Article 031337" && ba.v.titleCount === 50000, { title: t0 && t0.title, count: ba.v.titleCount });
}

async function refusals() {
  var good = H.fixture("wikipedia_en_climate_change_mini_2024-06.zim"), J = H.json("wikipedia_en_climate_change_mini_2024-06.json");
  function variant(fn) { var b = Buffer.from(good); fn(b); return b; }
  var cases = [
    ["a file of 40 bytes", good.subarray(0, 40)],
    ["a file of 79 bytes", good.subarray(0, 79)],
    ["a file cut inside its path pointer list", good.subarray(0, J.header.pathPtrPos + 10)],
    ["a wrong magic number", variant(function (b) { b[0] = 0x5A; b[1] = 0x49; b[2] = 0x4D; b[3] = 0x05; })],
    ["major version 4", variant(function (b) { b.writeUInt16LE(4, 4); })],
    ["major version 7", variant(function (b) { b.writeUInt16LE(7, 4); })],
    ["an empty file", Buffer.alloc(0)]
  ];
  var bad = [];
  for (var i = 0; i < cases.length; i++) {
    var r = await settle(function () { return W(L.zim.open(H.plainSource("bad.zim", cases[i][1])), "open " + cases[i][0]); });
    if (r.ok || !(r.e instanceof Error) || !r.e.message || /timed out/.test(r.e.message)) bad.push([cases[i][0], r.ok ? "opened" : String(r.e && r.e.message)]);
  }
  ok("D9 open() refuses with a plain Error: " + cases.map(function (c) { return c[0]; }).join("; "), !bad.length, bad);
}

async function noDecoder() {
  var keep = L.zstd;
  delete L.zstd;
  var a = await W(L.zim.open(H.plainSource("wikipedia_en_climate_change_mini_2024-06.zim", H.fixture("wikipedia_en_climate_change_mini_2024-06.zim"))));
  var d = await W(a.findPath("C", "Albedo"));
  var r = await settle(function () { return W(a.content(d)); });
  L.zstd = keep;
  ok("D8 with Lantern.zstd absent, reading a zstd article rejects with an Error that says the page cannot read zstd", !r.ok && r.e instanceof Error && /zstd/i.test(r.e.message) && /cannot read/i.test(r.e.message), r.ok ? "resolved" : String(r.e && r.e.message));
  var r2b = await settle(async function () {
    var a2 = await W(L.zim.open(H.plainSource("wikipedia_en_climate_change_mini_2024-06.zim", H.fixture("wikipedia_en_climate_change_mini_2024-06.zim"))));
    return W(a2.content(await W(a2.findPath("C", "Albedo"))));
  });
  ok("D8 with Lantern.zstd back, the same article reads (decoders are looked up at call time)", r2b.ok && r2b.v && r2b.v.bytes && r2b.v.bytes.length === 906, r2b.ok ? r2b.v && r2b.v.bytes && r2b.v.bytes.length : String(r2b.e && r2b.e.message));
  keep = L.xz;
  delete L.xz;
  var o = await W(L.zim.open(H.plainSource("old_xz.zim", H.fixture("old_xz.zim"))));
  var od = await W(o.findPath("A", "Water"));
  var r2 = await settle(function () { return W(o.content(od)); });
  L.xz = keep;
  ok("D8 with Lantern.xz absent, reading an xz article rejects with an Error that says the page cannot read xz", !r2.ok && r2.e instanceof Error && /xz/i.test(r2.e.message) && /cannot read/i.test(r2.e.message), r2.ok ? "resolved" : String(r2.e && r2.e.message));
}

(async function () {
  var fixtures = [
    { label: "new zstd (a)", file: "wikipedia_en_climate_change_mini_2024-06.zim", json: "wikipedia_en_climate_change_mini_2024-06.json", fulltext: true },
    { label: "new stored (b)", file: "wikipedia_en_all_mini_2026-09.zim", json: "wikipedia_en_all_mini_2026-09.json" },
    { label: "old xz", file: "old_xz.zim", json: "old_xz.json" },
    { label: "old xz extended", file: "old_xz_ext.zim", json: "old_xz_ext.json" },
    { label: "old xz extended, split in three", file: "old_xz_ext.zim", json: "old_xz_ext.json", split: true }
  ];
  var r0 = await settle(function () { return W(L.zim.open(H.plainSource("old_xz.zim", H.fixture("old_xz.zim")))); });
  if (!r0.ok && /not built/.test(String(r0.e && r0.e.message))) { console.log("ZIM READER CHECKS FAILED: ZIM_ARCHIVE is still a stub (" + r0.e.message + ")"); process.exit(1); }
  for (var i = 0; i < fixtures.length; i++) await checkFixture(fixtures[i]);
  await refusals();
  await noDecoder();
  await bounds();
  console.log(DEC.line);
  console.log(passes + " checks passed, " + fails + " failed");
  console.log(fails ? "ZIM READER CHECKS FAILED: " + fails : "ALL ZIM READER CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL " + (e && e.stack || e)); console.log("ZIM READER CHECKS FAILED: threw"); process.exit(1); });
