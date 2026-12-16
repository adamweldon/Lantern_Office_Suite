// zim_source.js -- acceptance test for order R3 (ZIM_SOURCE): the library's files as sources the reader can read a
// range of without loading the file (agent/orders/2026-12-15-reader/PLAN.md, section 6, contract C4; spec.md).
// Written by a check-writer before any module code; it fails on a source without ZIM_SOURCE or with its stub.
//
//   source = { name, size, read(offset, length) -> Promise<Uint8Array> }
//   Lantern.zimSource = { fromFiles(files) -> [source], fromBytes(name, bytes) -> source }
//
// Decisions this test makes where the plan is silent (the workers are told them):
//   D1. read(offset, length) resolves to a Uint8Array of exactly `length` bytes. Reading past the end
//       (offset + length > size), a negative offset or a negative length REJECTS with an Error; it never gives a
//       short read (a reader of a cut-off file must learn it, not get fewer bytes). length 0 at any offset from 0 to
//       size resolves to an empty Uint8Array.
//   D2. A source's `name` is the file name as given for one file ("old_xz.zim"); for split parts it is the base name
//       with ".zim" ("old_xz_ext.zim" from old_xz_ext.zimaa ...). So a book id is always `name` without ".zim".
//   D3. fromFiles takes an array or an array-like (a FileList). It keeps "*.zim" and "*.zim[a-z][a-z]" (the
//       extension case-insensitively: "BOOK.ZIM" is kept) and ignores every other file. One call may hold several
//       books; each gives one source (the order of the sources is not checked).
//   D4. A split book with a part missing (a gap in aa, ab, ac ...; the first part missing counts) does NOT make
//       fromFiles throw: the book still gives a source, and every read() of it rejects with an Error whose message
//       names the missing file ("old_xz_ext.zimab"). The other books of the same call are unaffected. (So
//       LIBRARY_LOCAL's open() can report it as one failed book.) A missing LAST part cannot be seen and is not tested.
//   D5. A file object is read with file.slice(a, b).arrayBuffer() when the slice has arrayBuffer, else with a
//       FileReader (readAsArrayBuffer; onload / onerror), the global FileReader looked up at read time.
//   D6. The block cache: 64 KiB blocks; 100 reads inside one block, one after another OR all at once (before the
//       first has resolved), cost exactly one slice of the file; a read across two blocks costs at most two; the
//       cache holds at most 32 MiB (512 blocks), least recently used out, which this test sees as: after 3,200
//       blocks were read, re-reading the last 700 in reverse finds at most 512 of them without a new slice. No single
//       slice is larger than 1 MiB for small reads.
// Usage: node tests/zim_source.js [inner source]   (or LANTERN_SRC=...)
"use strict";
var H = require("./lib/zim_harness.js");
var M = H.load(["ZIM_SOURCE"]);
var fails = 0, passes = 0;
function ok(name, cond, info) {
  if (cond) { passes++; console.log("ok   " + name); }
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 500))); }
}
if (M.missing.length) { console.log("ZIM SOURCE CHECKS FAILED: the source has no module " + M.missing.join(", ")); process.exit(1); }
if (M.errors.length) { console.log("ZIM SOURCE CHECKS FAILED: the module threw when loaded: " + M.errors.join("; ")); process.exit(1); }
var S = M.L.zimSource;
var probe = null;
try { probe = S && typeof S.fromBytes === "function" ? S.fromBytes("probe.zim", new Uint8Array(4)) : null; } catch (e) { probe = null; }
if (!probe || typeof probe.read !== "function") { console.log("ZIM SOURCE CHECKS FAILED: ZIM_SOURCE is still a stub (Lantern.zimSource.fromBytes gives no source)"); process.exit(1); }

var W = function (p) { return H.within(10000, p, "a read"); };
function u8(buf) { return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength); }
function same(a, b) { return a && b && a.length === b.length && Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.length), Buffer.from(b.buffer, b.byteOffset, b.length)) === 0; }
function rejects(p) { return Promise.resolve().then(function () { return p(); }).then(function (v) { return { ok: true, v: v }; }, function (e) { return { ok: false, e: e }; }); }

// 300 seeded reads of a source against the bytes it should give; returns the bad ones.
function randomReads(src, bytes, seed, cuts) {
  var r = H.rng(seed), asks = [], i;
  for (i = 0; i < 300; i++) {
    var o = Math.floor(r() * bytes.length), l = Math.floor(r() * Math.min(3000, bytes.length - o + 1));
    if (i % 10 === 0) l = 0;
    if (i % 17 === 0 && o + 4096 <= bytes.length) l = 4096;
    asks.push([o, l]);
  }
  (cuts || []).forEach(function (c) { [[c - 1, 2], [c - 30, 60], [c, 1], [c - 1, 1], [Math.max(0, c - 200), 400]].forEach(function (a) { if (a[0] >= 0 && a[0] + a[1] <= bytes.length) asks.push(a); }); });
  asks.push([0, 0], [0, 80], [bytes.length, 0], [bytes.length - 16, 16], [0, bytes.length]);
  var bad = [];
  return asks.reduce(function (p, a) {
    return p.then(function () {
      return W(src.read(a[0], a[1])).then(function (got) {
        if (!(got instanceof Uint8Array) || !same(got, bytes.subarray(a[0], a[0] + a[1]))) bad.push({ at: a, len: got && got.length });
      }, function (e) { bad.push({ at: a, threw: String(e && e.message) }); });
    });
  }, Promise.resolve()).then(function () { return { bad: bad, n: asks.length }; });
}

// A file-like object: only name, size and slice().arrayBuffer() (or, with noAB, a slice FileReader must read).
// `gen(pos)` gives the byte at pos (no memory held for a big one); `bytes` the content of a small one.
function fakeFile(name, size, bytes, opt) {
  opt = opt || {};
  var f = { name: name, size: size, slices: 0, sliceBytes: 0, maxSlice: 0 };
  f.slice = function (a, b) {
    a = a === undefined ? 0 : a; b = b === undefined ? size : Math.min(b, size); if (b < a) b = a;
    f.slices++; f.sliceBytes += b - a; if (b - a > f.maxSlice) f.maxSlice = b - a;
    var make = function () {
      if (bytes) return bytes.slice(a, b).buffer;
      var out = new Uint8Array(b - a), k;
      for (k = 0; k < out.length; k++) out[k] = opt.gen(a + k);
      return out.buffer;
    };
    var s = { size: b - a, _make: make };
    if (!opt.noAB) s.arrayBuffer = function () { return Promise.resolve(make()); };
    return s;
  };
  return f;
}
var readerUses = 0;
function FakeFileReader() { this.result = null; this.onload = null; this.onerror = null; this.onloadend = null; }
FakeFileReader.prototype.readAsArrayBuffer = function (blob) {
  var me = this; readerUses++;
  setTimeout(function () {
    try { me.result = blob._make(); } catch (e) { me.error = e; if (me.onerror) me.onerror({ target: me }); return; }
    var ev = { target: me };
    if (me.onload) me.onload(ev);
    if (me.onloadend) me.onloadend(ev);
  }, 0);
};
FakeFileReader.prototype.addEventListener = function (t, fn) { if (t === "load") this.onload = fn; else if (t === "error") this.onerror = fn; else if (t === "loadend") this.onloadend = fn; };

var oldZim = u8(H.fixture("old_xz.zim")), extZim = u8(H.fixture("old_xz_ext.zim"));
var ext = H.json("old_xz_ext.json").split;
var parts = ext.parts.map(function (n) { return { name: n, bytes: u8(H.fixture(n)) }; });
var newZim = u8(H.fixture("wikipedia_en_climate_change_mini_2024-06.zim"));

(async function () {
  // 1. fromBytes
  var s = S.fromBytes("wikipedia_en_climate_change_mini_2024-06.zim", newZim);
  ok("1a. fromBytes gives { name, size, read }", s && s.name === "wikipedia_en_climate_change_mini_2024-06.zim" && s.size === newZim.length && typeof s.read === "function", s && { name: s.name, size: s.size });
  var rr = await randomReads(s, newZim, 1);
  ok("1b. fromBytes: " + rr.n + " seeded reads (offsets, lengths 0 to 4,096, the start, the end, the whole file) equal the bytes", !rr.bad.length, rr.bad.slice(0, 5));
  var past = await rejects(function () { return s.read(newZim.length - 5, 10); });
  var neg = await rejects(function () { return s.read(-1, 4); });
  var far = await rejects(function () { return s.read(newZim.length + 100, 1); });
  ok("1c. D1: a read past the end, after the end, or at a negative offset rejects with an Error (no short read)",
    !past.ok && past.e instanceof Error && !neg.ok && neg.e instanceof Error && !far.ok && far.e instanceof Error,
    { past: past.ok ? (past.v && past.v.length) : String(past.e), neg: neg.ok ? "resolved" : String(neg.e), far: far.ok ? "resolved" : String(far.e) });
  var z0 = await rejects(function () { return s.read(newZim.length, 0); });
  ok("1d. D1: length 0 at the very end resolves to an empty Uint8Array", z0.ok && z0.v instanceof Uint8Array && z0.v.length === 0, z0.ok ? z0.v && z0.v.length : String(z0.e));

  // 2. Node's own File objects
  var srcs = S.fromFiles([new File([oldZim], "old_xz.zim")]);
  ok("2a. fromFiles([File old_xz.zim]) gives one source named old_xz.zim with its size", Array.isArray(srcs) && srcs.length === 1 && srcs[0].name === "old_xz.zim" && srcs[0].size === oldZim.length, srcs && srcs.map && srcs.map(function (x) { return [x.name, x.size]; }));
  if (srcs && srcs[0]) { rr = await randomReads(srcs[0], oldZim, 2); ok("2b. a File source: " + rr.n + " seeded reads equal the file", !rr.bad.length, rr.bad.slice(0, 5)); }
  else ok("2b. a File source reads", false);
  var blobs = S.fromFiles({ length: 1, 0: new File([newZim], "wikipedia_en_climate_change_mini_2024-06.zim"), item: function (i) { return this[i]; } });
  ok("2c. D3: an array-like (a FileList) is taken too", blobs && blobs.length === 1 && blobs[0].size === newZim.length);

  // 3. objects with only slice().arrayBuffer()
  var ff = fakeFile("old_xz.zim", oldZim.length, oldZim);
  srcs = S.fromFiles([ff]);
  ok("3a. an object with only name, size and slice().arrayBuffer() gives a source", srcs && srcs.length === 1 && srcs[0].size === oldZim.length);
  if (srcs && srcs[0]) { rr = await randomReads(srcs[0], oldZim, 3); ok("3b. and its " + rr.n + " seeded reads equal the file", !rr.bad.length, rr.bad.slice(0, 5)); }
  else ok("3b. it reads", false);

  // 4. FileReader where a slice has no arrayBuffer
  global.FileReader = FakeFileReader;
  var nf = fakeFile("old_xz.zim", oldZim.length, oldZim, { noAB: true });
  srcs = S.fromFiles([nf]);
  rr = srcs && srcs[0] ? await randomReads(srcs[0], oldZim, 4) : { bad: ["no source"], n: 0 };
  ok("4. D5: a slice without arrayBuffer is read through the page's FileReader (used " + readerUses + " times), and " + rr.n + " reads equal the file", !rr.bad.length && readerUses > 0, rr.bad.slice(0, 5));
  delete global.FileReader;

  // 5. split parts, given shuffled, as Files and as plain objects
  var shuffled = [parts[2], parts[0], parts[1]];
  srcs = S.fromFiles(shuffled.map(function (p) { return new File([p.bytes], p.name); }));
  ok("5a. D2: three parts given as .zimac, .zimaa, .zimab give ONE source named old_xz_ext.zim of the joined size",
    srcs && srcs.length === 1 && srcs[0].name === "old_xz_ext.zim" && srcs[0].size === extZim.length, srcs && srcs.map && srcs.map(function (x) { return [x.name, x.size]; }));
  if (srcs && srcs[0]) {
    rr = await randomReads(srcs[0], extZim, 5, ext.cuts);
    ok("5b. " + rr.n + " seeded reads of the joined parts (across both cuts, at 0, at the end, of the whole) equal the whole file", !rr.bad.length, rr.bad.slice(0, 5));
    past = await rejects(function () { return srcs[0].read(extZim.length - 3, 4); });
    ok("5c. D1: a read past the end of the last part rejects with an Error", !past.ok && past.e instanceof Error, past.ok ? past.v && past.v.length : "");
  } else { ok("5b. split parts read", false); ok("5c.", false); }
  srcs = S.fromFiles([parts[1], parts[2], parts[0]].map(function (p) { return fakeFile(p.name, p.bytes.length, p.bytes); }));
  if (srcs && srcs.length === 1) { rr = await randomReads(srcs[0], extZim, 6, ext.cuts); ok("5d. the same parts as plain file objects: " + rr.n + " reads equal the whole file", !rr.bad.length, rr.bad.slice(0, 5)); }
  else ok("5d. the same parts as plain file objects give one source", false, srcs && srcs.length);

  // 6. a missing part
  var thrown = null, gap = null;
  try { gap = S.fromFiles([new File([parts[0].bytes], parts[0].name), new File([parts[2].bytes], parts[2].name), new File([oldZim], "old_xz.zim")]); } catch (e) { thrown = e; }
  ok("6a. D4: a book with its middle part missing does not make fromFiles throw, and the other book is still there",
    !thrown && gap && gap.length === 2 && gap.some(function (x) { return x.name === "old_xz.zim"; }), thrown ? String(thrown.message) : gap && gap.map(function (x) { return x.name; }));
  var broken = gap && gap.filter(function (x) { return x.name === "old_xz_ext.zim"; })[0];
  var br = broken ? await rejects(function () { return broken.read(0, 80); }) : { ok: true };
  ok("6b. D4: every read of that book rejects with an Error that names old_xz_ext.zimab", !br.ok && br.e instanceof Error && /old_xz_ext\.zimab/.test(br.e.message), br.ok ? "resolved" : String(br.e && br.e.message));
  var good = gap && gap.filter(function (x) { return x.name === "old_xz.zim"; })[0];
  rr = good ? await randomReads(good, oldZim, 7) : { bad: ["none"], n: 0 };
  ok("6c. the other book of that call reads as it should", !rr.bad.length, rr.bad.slice(0, 3));
  gap = null; thrown = null;
  try { gap = S.fromFiles([new File([parts[1].bytes], parts[1].name), new File([parts[2].bytes], parts[2].name)]); } catch (e) { thrown = e; }
  br = gap && gap[0] ? await rejects(function () { return gap[0].read(0, 80); }) : { ok: true };
  ok("6d. D4: with the FIRST part missing, a read rejects naming old_xz_ext.zimaa", !thrown && !br.ok && /old_xz_ext\.zimaa/.test(String(br.e && br.e.message)), thrown ? String(thrown.message) : br.ok ? "resolved" : String(br.e && br.e.message));

  // 7. two books and other files in one call
  srcs = S.fromFiles([new File([parts[1].bytes], parts[1].name), new File(["x"], "notes.txt"), new File([oldZim], "old_xz.zim"),
    new File([parts[0].bytes], parts[0].name), new File(["GGUF"], "Qwen3.5-4B-Q4_K_M.gguf"), new File([parts[2].bytes], parts[2].name),
    new File(["x"], "old_xz.zim.txt"), new File(["x"], "readme")]);
  var names = (srcs || []).map(function (x) { return x.name; }).sort();
  ok("7a. D3: a .zim and a split book with a .txt, a .gguf and others in one call give exactly two sources", names.join() === "old_xz.zim,old_xz_ext.zim", names);
  srcs = S.fromFiles([new File([oldZim], "OLD_XZ.ZIM")]);
  ok("7b. D3: the extension is matched in any case (BOOK.ZIM from a FAT stick)", srcs && srcs.length === 1 && srcs[0].name === "OLD_XZ.ZIM", srcs && srcs.map && srcs.map(function (x) { return x.name; }));
  ok("7c. fromFiles of nothing ZIM gives []", (function () { var r = S.fromFiles([new File(["x"], "a.gguf")]); return Array.isArray(r) && r.length === 0; })());

  // 8. the block cache
  var size = 1 << 20, gen = function (p) { return (p * 31 + 7) & 255; };
  var cf = fakeFile("cache.zim", size, null, { gen: gen }), cs = S.fromFiles([cf])[0];
  var want = function (o, l) { var out = new Uint8Array(l); for (var k = 0; k < l; k++) out[k] = gen(o + k); return out; };
  var r8 = H.rng(8), badc = 0, k;
  cf.slices = 0;
  for (k = 0; k < 100; k++) { var o = 65536 + Math.floor(r8() * 65000), l = 1 + Math.floor(r8() * 500); if (!same(await W(cs.read(o, l)), want(o, l))) badc++; }
  ok("8a. D6: 100 small reads one after another inside one 64 KiB block cost exactly one slice of the file (" + cf.slices + ")", cf.slices === 1 && !badc, { slices: cf.slices, bad: badc });
  cf.slices = 0;
  var all = [];
  for (k = 0; k < 100; k++) { (function (o, l) { all.push(cs.read(o, l).then(function (g) { if (!same(g, want(o, l))) badc++; })); })(3 * 65536 + Math.floor(r8() * 65000), 1 + Math.floor(r8() * 500)); }
  await W(Promise.all(all));
  ok("8b. D6: 100 small reads asked all at once inside another block cost exactly one slice (" + cf.slices + ")", cf.slices === 1 && !badc, { slices: cf.slices, bad: badc });
  cf.slices = 0;
  var g2 = await W(cs.read(5 * 65536 - 100, 200)), n2 = cf.slices;
  await W(cs.read(5 * 65536 - 50, 20)); await W(cs.read(5 * 65536 + 10, 20));
  ok("8c. D6: a read across two blocks costs at most two slices, and reads inside either cost none after (" + n2 + ", then " + (cf.slices - n2) + ")",
    same(g2, want(5 * 65536 - 100, 200)) && n2 <= 2 && cf.slices === n2, { first: n2, after: cf.slices - n2 });

  // 9. a 200 MiB file: the cache keeps at most 512 blocks (32 MiB)
  var BIG = 200 * 1024 * 1024, NB = BIG / 65536;
  var bf = fakeFile("big.zim", BIG, null, { gen: gen }), bs = S.fromFiles([bf])[0];
  badc = 0;
  for (k = 0; k < NB; k++) { var bo = k * 65536 + 1000; if (!same(await W(bs.read(bo, 100)), want(bo, 100))) badc++; }
  var before = bf.slices, hits = 0;
  for (k = NB - 1; k >= NB - 700; k--) { var s0 = bf.slices; var bo2 = k * 65536 + 2000; if (!same(await W(bs.read(bo2, 50)), want(bo2, 50))) badc++; if (bf.slices === s0) hits++; }
  ok("9a. D6: after " + NB + " blocks of a 200 MiB file, re-reading the last 700 finds " + hits + " still cached: at most 512 (32 MiB), and at least 1", hits <= 512 && hits >= 1 && !badc, { hits: hits, bad: badc });
  ok("9b. the 200 MiB file was never read whole, nor in a slice over 1 MiB (largest " + bf.maxSlice + " bytes; " + before + " slices for " + NB + " blocks)", bf.maxSlice <= 1048576 && before <= NB + 2, { max: bf.maxSlice, slices: before });

  console.log(passes + " checks passed, " + fails + " failed");
  console.log(fails ? "ZIM SOURCE CHECKS FAILED: " + fails : "ALL ZIM SOURCE CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL " + (e && e.stack || e)); console.log("ZIM SOURCE CHECKS FAILED: threw"); process.exit(1); });
