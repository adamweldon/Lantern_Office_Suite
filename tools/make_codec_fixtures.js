// make_codec_fixtures.js -- the zstd fixtures for tests/zstd_decode.js, and the inputs every codec fixture is made from
// (the lead's check-writer, 2026-12-15; agent/orders/2026-12-15-reader/PLAN.md, section 6, "Acceptance checks").
//
//   node tools/make_codec_fixtures.js            writes tests/fixtures/zstd/*.zst and tests/fixtures/zstd/manifest.json
//   node tools/make_codec_fixtures.js --make '<spec json>'   writes one input's bytes to stdout (the xz maker uses it)
//   require("../tools/make_codec_fixtures.js")   { make(spec), sha256(bytes), rng(seed), inspectZstd(bytes), ... }
//
// Nothing here is random by the clock: every input is made by a named generator from its parameters and a seed
// (mulberry32), so a test makes the same bytes again from the manifest and checks them against the sha256 written
// here. Only the compressed files are committed; the originals are not (they are made again at test time).
// The compressor is Node's own zlib.zstdCompressSync (Node 22.15 and later). Every fixture is decompressed again
// here with zlib.zstdDecompressSync and compared with its original before it is written.
// inspectZstd reads only headers (frame, block, literals section, Huffman header byte, sequences section header): it
// is not a decoder. It says which parts of the format each fixture uses, so the manifest shows what is covered.
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto"), zlib = require("zlib");

// ---------- inputs ----------
function rng(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function words(r, n, letters, minLen, maxLen) {
  var v = [];
  for (var i = 0; i < n; i++) {
    var len = minLen + Math.floor(r() * (maxLen - minLen + 1)), w = [];
    for (var j = 0; j < len; j++) w.push(letters[Math.floor(r() * letters.length)]);
    v.push(w);
  }
  return v;
}
// text: words from a vocabulary picked with a skew, so it compresses as prose does.
//   kind "english": lower-case letters, capitals, commas, full stops, new lines (about 30 symbols in use);
//   kind "many": almost every byte value 32..255 plus tab and new line (more than 128 symbols: Huffman weights must
//                be FSE-compressed);
//   kind "few": four letters and a space (a few symbols: weights may be written directly).
function text(p) {
  var r = rng(p.seed), size = p.size, kind = p.kind || "english", out = Buffer.alloc(size), o = 0, letters, vocab, col = 0;
  if (kind === "english") letters = "etaoinshrdlucmfwypvbgkjqxz".split("").map(function (c) { return c.charCodeAt(0); });
  else if (kind === "few") letters = [97, 99, 103, 116];
  else { letters = []; for (var c = 33; c < 256; c++) if (c !== 127) letters.push(c); }
  vocab = words(r, kind === "few" ? 60 : kind === "many" ? 400 : 160, kind === "english" ? letters.slice(0, 20).concat(letters) : letters, kind === "few" ? 3 : 1, kind === "few" ? 9 : 11);
  var sentence = 0;
  while (o < size) {
    var w = vocab[Math.floor(Math.pow(r(), 3) * vocab.length)];
    for (var i = 0; i < w.length && o < size; i++) {
      var ch = w[i];
      if (kind === "english" && i === 0 && sentence === 0) ch -= 32;
      out[o++] = ch; col++;
    }
    sentence++;
    if (o >= size) break;
    if (kind === "english" && sentence > 6 + Math.floor(r() * 12)) { out[o++] = 46; sentence = 0; }
    else if (kind === "english" && r() < 0.06 && o < size) out[o++] = 44;
    if (o >= size) break;
    if (col > 72) { out[o++] = kind === "many" && r() < 0.3 ? 9 : 10; col = 0; } else { out[o++] = 32; }
  }
  return out;
}
// random: bytes drawn evenly from base .. base+range-1 (default 0..255)
function random(p) { var r = rng(p.seed), b = Buffer.alloc(p.size), n = p.range || 256, base = p.base || 0; for (var i = 0; i < p.size; i++) b[i] = base + Math.floor(r() * n); return b; }
// pieces: a pool of random bytes, then pieces of it (random start, length lo..hi) each after one separator byte:
// every sequence's literal is the separator (provokes RLE literals) and the matches reach back into the pool.
function pieces(p) {
  var r = rng(p.seed), pool = random({ seed: p.seed + 1, size: p.pool }), out = [pool], n = p.pool;
  while (n < p.size) { var len = p.lo + Math.floor(r() * (p.hi - p.lo + 1)), st = Math.floor(r() * (p.pool - len)); out.push(Buffer.from([p.sep])); out.push(pool.slice(st, st + len)); n += len + 1; }
  return Buffer.concat(out).slice(0, p.size);
}
// pattern: a short period repeated, with a random byte put in every `every` bytes: the sequences all have the same
// offset and nearly the same lengths (provokes RLE and repeat modes in the sequences section).
function pattern(p) {
  var r = rng(p.seed), b = Buffer.alloc(p.size), per = random({ seed: p.seed + 1, size: p.period });
  for (var i = 0; i < p.size; i++) b[i] = (p.every && i % p.every === p.every - 1) ? Math.floor(r() * 256) : per[i % p.period];
  return b;
}
var GEN = {
  empty: function () { return Buffer.alloc(0); },
  fill: function (p) { return Buffer.alloc(p.size, p.value || 0); },
  text: text,
  random: random,
  pattern: pattern,
  pieces: pieces,
  // far: a piece of text, a long gap of something else, and the same piece again (a match far back)
  far: function (p) { var t = text({ seed: p.seed, size: p.chunk }); return Buffer.concat([t, make(p.gap), t]); },
  // concat: several inputs one after the other
  concat: function (p) { return Buffer.concat(p.parts.map(make)); }
};
function make(spec) {
  if (!spec || !GEN[spec.gen]) throw new Error("no generator " + JSON.stringify(spec));
  return GEN[spec.gen](spec);
}
function sha256(b) { return crypto.createHash("sha256").update(b).digest("hex"); }

// ---------- what a zstd frame uses (headers only) ----------
function inspectZstd(buf) {
  var f = {}, p = 0, frames = 0;
  function add(k) { f[k] = (f[k] || 0) + 1; }
  function u32(i) { return (buf[i] | (buf[i + 1] << 8) | (buf[i + 2] << 16) | (buf[i + 3] << 24)) >>> 0; }
  while (p + 4 <= buf.length) {
    var magic = u32(p);
    if ((magic & 0xFFFFFFF0) >>> 0 === 0x184D2A50) { add("frame:skippable"); p += 8 + u32(p + 4); continue; }
    if (magic !== 0xFD2FB528) { add("frame:bad-magic"); break; }
    frames++; p += 4;
    var fhd = buf[p++], fcsFlag = fhd >> 6, single = (fhd >> 5) & 1, check = (fhd >> 2) & 1, did = fhd & 3;
    add(single ? "frame:single-segment" : "frame:window-descriptor");
    if (check) add("frame:checksum");
    if (did) add("frame:dictionary-id");
    if (!single) { var wd = buf[p++]; add("frame:windowLog=" + (10 + (wd >> 3))); }
    p += [0, 1, 2, 4][did];
    var fcsSize = fcsFlag === 0 ? (single ? 1 : 0) : [0, 2, 4, 8][fcsFlag];
    add("frame:fcs-bytes=" + fcsSize); p += fcsSize;
    for (;;) {
      if (p + 3 > buf.length) { add("frame:truncated"); return { frames: frames, features: f }; }
      var bh = buf[p] | (buf[p + 1] << 8) | (buf[p + 2] << 16), last = bh & 1, type = (bh >> 1) & 3, size = bh >>> 3;
      p += 3;
      add("block:" + ["raw", "rle", "compressed", "reserved"][type]);
      if (type === 1) { p += 1; } else if (type === 3) { return { frames: frames, features: f }; }
      else if (type === 0) { p += size; }
      else { inspectBlock(buf, p, p + size, add); p += size; }
      if (last) break;
    }
    if (check) p += 4;
  }
  return { frames: frames, features: f };
}
function inspectBlock(buf, p, end, add) {
  var b0 = buf[p], lt = b0 & 3, sf = (b0 >> 2) & 3, regen, comp, hs, streams;
  add("literals:" + ["raw", "rle", "compressed", "treeless"][lt]);
  if (lt < 2) {
    if (sf === 0 || sf === 2) { regen = b0 >> 3; hs = 1; } else if (sf === 1) { regen = (b0 >> 4) + (buf[p + 1] << 4); hs = 2; }
    else { regen = (b0 >> 4) + (buf[p + 1] << 4) + (buf[p + 2] << 12); hs = 3; }
    p += hs + (lt === 0 ? regen : 1);
  } else {
    streams = sf === 0 ? 1 : 4; hs = [3, 3, 4, 5][sf];
    var h = buf[p] + buf[p + 1] * 256 + buf[p + 2] * 65536 + (hs > 3 ? buf[p + 3] * 16777216 : 0) + (hs > 4 ? buf[p + 4] * 4294967296 : 0);
    var bits = [10, 10, 14, 18][sf];
    regen = Math.floor(h / 16) % Math.pow(2, bits); comp = Math.floor(h / Math.pow(2, 4 + bits)) % Math.pow(2, bits);
    add("literals:streams=" + streams);
    if (lt === 2) add(buf[p + hs] < 128 ? "huffman:fse-weights" : "huffman:direct-weights");
    p += hs + comp;
  }
  if (p >= end) { add("sequences:truncated"); return; }
  var s0 = buf[p], n;
  if (s0 === 0) { add("sequences:none"); return; }
  if (s0 < 128) { n = s0; p += 1; } else if (s0 < 255) { n = ((s0 - 128) << 8) + buf[p + 1]; p += 2; } else { n = buf[p + 1] + (buf[p + 2] << 8) + 0x7F00; p += 3; }
  add(n >= 0x7F00 ? "sequences:count-3-bytes" : n >= 128 ? "sequences:count-2-bytes" : "sequences:count-1-byte");
  var m = buf[p], names = ["predefined", "rle", "fse", "repeat"];
  add("LL:" + names[m >> 6]); add("OF:" + names[(m >> 4) & 3]); add("ML:" + names[(m >> 2) & 3]);
}

// ---------- the cases ----------
var T1K = { gen: "text", seed: 11, size: 1024 };
var T48K = { gen: "text", seed: 12, size: 48 * 1024 };
var T200K = { gen: "text", seed: 13, size: 200 * 1024 };
function zcases() {
  var c = [];
  function z(name, orig, params) { c.push({ name: name, original: orig, params: params }); }
  z("empty_l3", { gen: "empty" }, { level: 3 });
  z("one_byte_l3", { gen: "fill", size: 1, value: 65 }, { level: 3 });
  [1, 3, 9, 19, 22].forEach(function (l) { z("text1k_l" + l, T1K, { level: l }); });
  [3, 9, 19, 22].forEach(function (l) { z("text48k_l" + l, T48K, { level: l }); });
  z("text200k_l19", T200K, { level: 19 });
  z("text48k_l3_nochecksum", T48K, { level: 3, checksum: false });
  z("text48k_l1_nosize", T48K, { level: 1, contentSize: false });
  z("text24k_w10_l3", { gen: "text", seed: 14, size: 24 * 1024 }, { level: 3, windowLog: 10 });
  z("text32k_w12_l19_nosize", { gen: "text", seed: 15, size: 32 * 1024 }, { level: 19, windowLog: 12, contentSize: false });
  z("many_symbols_16k_l3", { gen: "text", seed: 21, size: 16 * 1024, kind: "many" }, { level: 3 });
  z("many_symbols_16k_l19", { gen: "text", seed: 22, size: 16 * 1024, kind: "many" }, { level: 19 });
  z("few_symbols_20k_l3", { gen: "text", seed: 23, size: 20 * 1024, kind: "few" }, { level: 3 });
  z("few_symbols_300_l3", { gen: "text", seed: 24, size: 300, kind: "few" }, { level: 3 });
  z("few_symbols_200_l19", { gen: "text", seed: 25, size: 200, kind: "few" }, { level: 19 });
  z("low16_8k_l3", { gen: "random", seed: 26, size: 8000, range: 16 }, { level: 3 });
  z("low16_8k_l19_mm7", { gen: "random", seed: 26, size: 8000, range: 16 }, { level: 19, minMatch: 7 });
  z("letters16_8k_l1_noseq", { gen: "random", seed: 27, size: 8000, range: 16, base: 65 }, { level: 1 });
  z("random_12k_l3", { gen: "random", seed: 31, size: 12 * 1024 }, { level: 3 });
  z("zeros_300k_l3", { gen: "fill", size: 300 * 1024, value: 0 }, { level: 3 });
  z("byte_x_200k_l19", { gen: "fill", size: 200 * 1024, value: 120 }, { level: 19 });
  z("pattern_p7_e64_l3", { gen: "pattern", seed: 41, size: 60000, period: 7, every: 64 }, { level: 3 });
  z("pattern_p300_e1000_l19", { gen: "pattern", seed: 42, size: 150000, period: 300, every: 1000 }, { level: 19 });
  z("pattern_p5_noise_l1", { gen: "pattern", seed: 43, size: 20000, period: 5, every: 9 }, { level: 1 });
  z("pattern_p13_e4_l19", { gen: "pattern", seed: 44, size: 131072, period: 13, every: 4 }, { level: 19 });
  z("mixed_blocks_l3", { gen: "concat", parts: [{ gen: "text", seed: 51, size: 12000 }, { gen: "random", seed: 52, size: 6000 }, { gen: "fill", size: 140000, value: 7 }, { gen: "text", seed: 53, size: 8000, kind: "many" }, { gen: "pattern", seed: 54, size: 12000, period: 11, every: 50 }] }, { level: 3 });
  z("mixed_blocks_l19", { gen: "concat", parts: [{ gen: "text", seed: 55, size: 12000, kind: "few" }, { gen: "random", seed: 56, size: 3000 }, { gen: "text", seed: 51, size: 12000 }, { gen: "fill", size: 5000, value: 0 }] }, { level: 19 });
  z("far_repeat_w21_l19", { gen: "far", seed: 61, chunk: 20000, gap: { gen: "fill", size: 700000, value: 0 } }, { level: 19, windowLog: 21 });
  z("far_repeat_ldm_w23_l3", { gen: "far", seed: 62, chunk: 16000, gap: { gen: "concat", parts: [{ gen: "fill", size: 1500000, value: 1 }, { gen: "text", seed: 63, size: 3000 }] } }, { level: 3, windowLog: 23, ldm: true });
  return c;
}
// joined, skippable and hand-patched cases are built from these frames by build() below.
// Made at test time (not committed): a 2 MiB text for the time check, and others too large to keep.
var TESTTIME = [
  { name: "text200k_l3", original: T200K, params: { level: 3 } },
  { name: "text200k_l1_nosize_nochecksum", original: T200K, params: { level: 1, contentSize: false, checksum: false } },
  { name: "pieces_300k_l3", original: { gen: "pieces", seed: 4, size: 300000, pool: 3000, lo: 10, hi: 24, sep: 121 }, params: { level: 3 } },
  { name: "pattern_p1_e4_128k_l19_mm3", original: { gen: "pattern", seed: 9, size: 131072, period: 1, every: 4 }, params: { level: 19, minMatch: 3, windowLog: 17 } },
  { name: "text2m_l3", original: { gen: "text", seed: 71, size: 2 * 1024 * 1024 }, params: { level: 3 }, timed: true },
  { name: "text2m_l19_w20", original: { gen: "text", seed: 72, size: 2 * 1024 * 1024 }, params: { level: 19, windowLog: 20 } },
  { name: "mixed2m_l9", original: { gen: "concat", parts: [{ gen: "text", seed: 73, size: 700000, kind: "many" }, { gen: "random", seed: 74, size: 300000 }, { gen: "fill", size: 600000, value: 0 }, { gen: "text", seed: 75, size: 497152 }] }, params: { level: 9 } }
];

function zcompress(buf, params) {
  var C = zlib.constants, p = {};
  p[C.ZSTD_c_compressionLevel] = params.level;
  p[C.ZSTD_c_checksumFlag] = params.checksum === false ? 0 : 1;
  if (params.windowLog) p[C.ZSTD_c_windowLog] = params.windowLog;
  if (params.contentSize === false) p[C.ZSTD_c_contentSizeFlag] = 0;
  if (params.ldm) p[C.ZSTD_c_enableLongDistanceMatching] = 1;
  if (params.minMatch) p[C.ZSTD_c_minMatch] = params.minMatch;
  return zlib.zstdCompressSync(buf, { params: p });
}
function zdecompress(buf) { return zlib.zstdDecompressSync(buf, { params: (function () { var o = {}; o[zlib.constants.ZSTD_d_windowLogMax] = 27; return o; })() }); }

function frameHeaderEnd(buf) {   // offset just after the frame header of the frame at 0
  var fhd = buf[4], single = (fhd >> 5) & 1, did = fhd & 3, fcsFlag = fhd >> 6;
  return 5 + (single ? 0 : 1) + [0, 1, 2, 4][did] + (fcsFlag === 0 ? (single ? 1 : 0) : [0, 2, 4, 8][fcsFlag]);
}

function build(outDir) {
  if (typeof zlib.zstdCompressSync !== "function") throw new Error("this Node has no zlib.zstdCompressSync (Node 22.15 or later is needed)");
  fs.mkdirSync(outDir, { recursive: true });
  fs.readdirSync(outDir).forEach(function (f) { if (/\.zst$/.test(f)) fs.unlinkSync(path.join(outDir, f)); });
  var man = { made: "node tools/make_codec_fixtures.js (" + process.version + ", zlib.zstdCompressSync)", note: "original: a generator spec for make() in tools/make_codec_fixtures.js; sha256 and length are the original's. expect ok: decodes to the original byte for byte. expect refuse: decode must throw an Error whose message matches `words` (a case-insensitive regular expression).", cases: [], testTime: [] , covered: {} };
  var frames = {};
  function write(name, bytes) { fs.writeFileSync(path.join(outDir, name + ".zst"), bytes); }
  function check(name, bytes, orig) {   // Node's zstdDecompressSync reads one frame only: joined cases check each part
    var back = zdecompress(bytes);
    if (!back.equals(orig)) throw new Error(name + ": the reference does not give the original back");
  }
  zcases().forEach(function (c) {
    var orig = make(c.original), comp = zcompress(orig, c.params);
    check(c.name, comp, orig);
    frames[c.name] = { comp: comp, orig: orig, spec: c.original };
    var ins = inspectZstd(comp);
    write(c.name, comp);
    man.cases.push({ name: c.name, file: c.name + ".zst", expect: "ok", original: c.original, length: orig.length, sha256: sha256(orig), params: c.params, compressed: comp.length, features: ins.features });
  });
  function joined(name, parts, origs, origSpec, note) {
    var comp = Buffer.concat(parts), orig = Buffer.concat(origs);   // each part was checked when it was made
    write(name, comp);
    man.cases.push({ name: name, file: name + ".zst", expect: "ok", original: origSpec, length: orig.length, sha256: sha256(orig), params: { note: note }, compressed: comp.length, features: inspectZstd(comp).features });
  }
  function skip(n, magicLow) { var b = Buffer.alloc(8 + n); b.writeUInt32LE((0x184D2A50 | magicLow) >>> 0, 0); b.writeUInt32LE(n, 4); for (var i = 0; i < n; i++) b[8 + i] = (i * 37 + 5) & 255; return b; }
  var a = frames.text1k_l3, b = frames.random_12k_l3, e = frames.empty_l3, t = frames.few_symbols_300_l3;
  joined("two_frames", [a.comp, b.comp], [a.orig, b.orig], { gen: "concat", parts: [a.spec, b.spec] }, "text1k_l3 then random_12k_l3");
  joined("three_frames_with_empty", [t.comp, e.comp, a.comp], [t.orig, e.orig, a.orig], { gen: "concat", parts: [t.spec, e.spec, a.spec] }, "few_symbols_300_l3, empty_l3, text1k_l3");
  joined("skippable_then_frame", [skip(23, 0), a.comp], [a.orig], a.spec, "a skippable frame (magic 0x184D2A50, 23 bytes) then text1k_l3");
  joined("skippables_around_frames", [skip(0, 0xF), a.comp, skip(5, 3), t.comp, skip(100, 7)], [a.orig, t.orig], { gen: "concat", parts: [a.spec, t.spec] }, "skippable (0x184D2A5F, empty), text1k_l3, skippable (0x184D2A53), few_symbols_300_l3, skippable (0x184D2A57)");
  joined("skippable_only", [skip(16, 1)], [], { gen: "empty" }, "one skippable frame and nothing else: decodes to no bytes");

  // hand-made frames: parts of the format no encoder here wrote (a compressed block of RLE literals and no
  // sequences, an 8-byte Frame_Content_Size, an empty last raw block, no content size and a 1 KiB window). Each is
  // decoded by the reference before it is kept.
  function hand(name, header, blocks, origSpec, note) {
    var parts = [Buffer.from([0x28, 0xB5, 0x2F, 0xFD]), Buffer.from(header)];
    blocks.forEach(function (bl, i) {
      var last = i === blocks.length - 1 ? 1 : 0, size = bl.type === 1 ? bl.size : bl.body.length, h = last | (bl.type << 1) | (size << 3);
      parts.push(Buffer.from([h & 255, (h >> 8) & 255, (h >> 16) & 255])); parts.push(bl.type === 1 ? Buffer.from([bl.value]) : bl.body);
    });
    var comp = Buffer.concat(parts), orig = make(origSpec);
    check(name, comp, orig);
    write(name, comp);
    man.cases.push({ name: name, file: name + ".zst", expect: "ok", original: origSpec, length: orig.length, sha256: sha256(orig), params: { note: note }, compressed: comp.length, features: inspectZstd(comp).features });
  }
  function rleLits(n, v) {   // literals section: RLE, then a sequences section of 0 sequences
    var h = n < 32 ? [1 | (n << 3)] : n < 4096 ? [1 | 4 | ((n & 15) << 4), n >> 4] : [1 | 12 | ((n & 15) << 4), (n >> 4) & 255, n >> 12];
    return Buffer.from(h.concat([v, 0]));
  }
  function rawLits(b) { var n = b.length, h = n < 32 ? [n << 3] : n < 4096 ? [4 | ((n & 15) << 4), n >> 4] : [12 | ((n & 15) << 4), (n >> 4) & 255, n >> 12]; return Buffer.concat([Buffer.from(h), b, Buffer.from([0])]); }
  hand("hand_fcs8_rle_literals", [0xE0, 244, 1, 0, 0, 0, 0, 0, 0], [{ type: 2, body: rleLits(500, 81) }], { gen: "fill", size: 500, value: 81 },
    "single segment, an 8-byte Frame_Content_Size (500), one compressed block: RLE literals (500 x 0x51), no sequences");
  hand("hand_window1k_raw_rle_rawlits_empty", [0x00, 0x00], [{ type: 0, body: make({ gen: "random", seed: 81, size: 1000 }) }, { type: 1, size: 1024, value: 90 }, { type: 2, body: rawLits(make({ gen: "random", seed: 82, size: 100 })) }, { type: 0, body: Buffer.alloc(0) }],
    { gen: "concat", parts: [{ gen: "random", seed: 81, size: 1000 }, { gen: "fill", size: 1024, value: 90 }, { gen: "random", seed: 82, size: 100 }] },
    "no content size, window 1 KiB (descriptor 0): a raw block, an RLE block of 1024, a compressed block of 100 raw literals and no sequences, an empty last raw block");
  hand("hand_rle_literals_70000", [0x80, 0x38, 0x70, 0x11, 0x01, 0x00], [{ type: 2, body: rleLits(70000, 81) }], { gen: "fill", size: 70000, value: 81 },
    "a 4-byte content size, window 128 KiB: one compressed block of 70000 RLE literals (a 3-byte literals header) and no sequences");

  // refusals: hand-patched from real frames
  function refuse(name, bytes, what, words, note) {
    write(name, bytes);
    man.cases.push({ name: name, file: name + ".zst", expect: "refuse", what: what, words: words, note: note, compressed: bytes.length });
  }
  var base = a.comp, he = frameHeaderEnd(base);
  // dictionary id: set Dictionary_ID_flag = 1 and put one byte (id 7) after the window descriptor / FHD
  (function () {
    var fhd = base[4], single = (fhd >> 5) & 1, at = 5 + (single ? 0 : 1);
    var out = Buffer.concat([base.slice(0, at), Buffer.from([7]), base.slice(at)]);
    out[4] = (fhd & 0xFC) | 1;
    refuse("dictionary_id", out, "dictionary", "dictionar", "text1k_l3 with Dictionary_ID_flag 1 and dictionary id 7 (a dictionary this decoder does not have)");
    var out4 = Buffer.concat([base.slice(0, at), Buffer.from([0x39, 0x30, 0, 0]), base.slice(at)]);
    out4[4] = (fhd & 0xFC) | 3;
    refuse("dictionary_id_4bytes", out4, "dictionary", "dictionar", "text1k_l3 with a 4-byte dictionary id 12345");
  })();
  (function () {
    var out = Buffer.from(base); out[he] = (out[he] & ~6) | 6;   // first block's type -> 3
    refuse("reserved_block_type", out, "reserved block type", "reserved", "text1k_l3 with its first block's Block_Type set to 3 (reserved)");
    var out2 = Buffer.from(base); out2[4] |= 8;
    refuse("reserved_header_bit", out2, "reserved bit in the frame header", "reserved", "text1k_l3 with the Reserved_bit (bit 3) of the Frame_Header_Descriptor set");
  })();
  (function () {
    var out = Buffer.from(base); out[0] = 0x29;
    refuse("bad_magic", out, "not a zstd frame", "magic|not (a )?zstd", "text1k_l3 with its first byte changed: 29 B5 2F FD");
    refuse("bad_magic_text", Buffer.from("this is plain text and not a zstd frame at all\n"), "not a zstd frame", "magic|not (a )?zstd", "plain text");
    var out3 = Buffer.concat([a.comp, Buffer.from([1, 2, 3, 4, 5, 6, 7, 8])]);
    refuse("junk_after_frame", out3, "bytes after the frame that are not a frame", "magic|not (a )?zstd", "text1k_l3 then 8 bytes that are not a frame");
  })();
  (function () {
    var big = frames.text48k_l19.comp, h2 = frameHeaderEnd(big);
    refuse("truncated_in_header", base.slice(0, 6), "truncated", "truncat|ends|end of|too short|incomplete|unexpected end|cut", "text1k_l3 cut after 6 bytes (inside the frame header)");
    refuse("truncated_in_block", big.slice(0, Math.floor(big.length / 2)), "truncated", "truncat|ends|end of|too short|incomplete|unexpected end|cut", "text48k_l19 cut in half (inside a compressed block)");
    refuse("truncated_block_header", big.slice(0, h2 + 2), "truncated", "truncat|ends|end of|too short|incomplete|unexpected end|cut", "text48k_l19 cut inside its first block header");
    var r = frames.text24k_w10_l3.comp, hr = frameHeaderEnd(r), bh = r[hr] | (r[hr + 1] << 8) | (r[hr + 2] << 16);
    if (bh & 1) throw new Error("text24k_w10_l3 has one block only");
    refuse("truncated_between_blocks", r.slice(0, hr + 3 + (((bh >> 1) & 3) === 1 ? 1 : (bh >>> 3))), "truncated", "truncat|ends|end of|too short|incomplete|unexpected end|cut", "text24k_w10_l3 cut just after its first block (not the last)");
    refuse("truncated_skippable", Buffer.concat([a.comp, skip(40, 2)]).slice(0, a.comp.length + 20), "truncated", "truncat|ends|end of|too short|incomplete|unexpected end|cut", "text1k_l3, then a skippable frame of 40 bytes cut after 12 of them");
  })();
  TESTTIME.forEach(function (c) {
    var orig = make(c.original);
    man.testTime.push({ name: c.name, original: c.original, length: orig.length, sha256: sha256(orig), params: c.params, timed: !!c.timed });
  });
  man.cases.forEach(function (c) { Object.keys(c.features || {}).forEach(function (k) { man.covered[k] = (man.covered[k] || 0) + 1; }); });
  var want = ["block:raw", "block:rle", "block:compressed", "literals:raw", "literals:rle", "literals:compressed", "literals:treeless", "literals:streams=1", "literals:streams=4", "huffman:direct-weights", "huffman:fse-weights", "sequences:none", "sequences:count-1-byte", "sequences:count-2-bytes", "sequences:count-3-bytes", "frame:skippable", "frame:single-segment", "frame:window-descriptor", "frame:checksum", "frame:fcs-bytes=0", "frame:fcs-bytes=1", "frame:fcs-bytes=2", "frame:fcs-bytes=4"];
  ["LL", "OF", "ML"].forEach(function (k) { ["predefined", "rle", "fse", "repeat"].forEach(function (m) { want.push(k + ":" + m); }); });
  man.notCovered = want.filter(function (k) { return !man.covered[k]; });
  fs.writeFileSync(path.join(outDir, "manifest.json"), manifestText(man));
  return man;
}

// one case a line, so a diff shows which case changed
function manifestText(man) {
  var keys = Object.keys(man).filter(function (k) { return !Array.isArray(man[k]); }), out = ["{"];
  keys.forEach(function (k) { out.push(" " + JSON.stringify(k) + ": " + JSON.stringify(man[k]) + ","); });
  ["cases", "testTime"].forEach(function (k, i) {
    out.push(" " + JSON.stringify(k) + ": [");
    man[k].forEach(function (c, j) { out.push("  " + JSON.stringify(c) + (j < man[k].length - 1 ? "," : "")); });
    out.push(" ]" + (i === 0 ? "," : ""));
  });
  out.push("}");
  return out.join("\n") + "\n";
}

module.exports = { rng: rng, make: make, sha256: sha256, inspectZstd: inspectZstd, manifestText: manifestText, zcompress: zcompress, GEN: GEN, TESTTIME: TESTTIME };

if (require.main === module) {
  var argv = process.argv.slice(2);
  if (argv[0] === "--make") { process.stdout.write(make(JSON.parse(argv[1]))); }
  else {
    var dir = argv[0] || path.join(__dirname, "..", "tests", "fixtures", "zstd");
    var m = build(dir), total = 0;
    fs.readdirSync(dir).forEach(function (f) { total += fs.statSync(path.join(dir, f)).size; });
    console.log(m.cases.length + " fixtures (" + m.cases.filter(function (c) { return c.expect === "ok"; }).length + " to decode, " + m.cases.filter(function (c) { return c.expect === "refuse"; }).length + " to refuse), " + m.testTime.length + " made at test time; " + total + " bytes in " + dir);
    console.log("covered: " + Object.keys(m.covered).sort().join(" "));
    console.log("NOT covered: " + (m.notCovered.join(" ") || "nothing"));
  }
}
