// zim_harness.js -- shared by tests/zim_source.js, tests/zim_reader.js and tests/zim_titles.js (2026-12-15, the
// library's own reader: agent/orders/2026-12-15-reader/PLAN.md).
//
// The reader's modules need no page: each is cut out of the source by its "// MODULE: NAME - START" and
// "// MODULE: NAME - END" markers and run in this Node process, with `window` set to Node's global object and
// `window.Lantern` a fresh object. So a module sees Node's own Blob, File, TextDecoder and typed arrays (one realm:
// a Uint8Array the test makes is a Uint8Array to the module). A module the source does not have is reported as
// missing; the tests decide what is a stub.
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto"), cp = require("child_process");
var zlib = require("zlib");

var ROOT = path.join(__dirname, "..", "..");
var FX = path.join(ROOT, "tests", "fixtures", "zim");

function srcPath() {
  return process.argv[2] || process.env.LANTERN_SRC || path.join(ROOT, "src", "lantern.inner.html");
}

// Every module named, in the order the source has them. Returns { L, missing: [names], loaded: [names], errors }.
function load(names, opt) {
  opt = opt || {};
  var file = srcPath(), text = fs.readFileSync(file, "utf8");
  var found = [], missing = [];
  names.forEach(function (n) {
    var a = text.indexOf("// MODULE: " + n + " - START"), b = text.indexOf("// MODULE: " + n + " - END");
    if (a < 0 || b < a) missing.push(n); else found.push({ name: n, at: a, code: text.slice(a, b) });
  });
  found.sort(function (x, y) { return x.at - y.at; });
  var g = global;
  g.window = g;
  g.Lantern = {};
  if (opt.before) opt.before(g);
  var errors = [];
  found.forEach(function (m) {
    try { vm.runInThisContext(m.code, { filename: m.name }); } catch (e) { errors.push(m.name + ": " + (e && e.message)); }
  });
  return { L: g.Lantern, missing: missing, loaded: found.map(function (m) { return m.name; }), errors: errors, file: file };
}

function sha(bytes) { return crypto.createHash("sha256").update(Buffer.from(bytes.buffer ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength) : bytes)).digest("hex"); }

function fixture(name) { return fs.readFileSync(path.join(FX, name)); }
function json(name) { return JSON.parse(fs.readFileSync(path.join(FX, name), "utf8")); }

// A plain C4 source over a Buffer, with no cache of its own. Reading past the end rejects (the tests' decision,
// see tests/zim_source.js).
function plainSource(name, buf) {
  var u8 = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  return {
    name: name, size: u8.length,
    read: function (offset, length) {
      if (!(offset >= 0) || !(length >= 0) || offset + length > u8.length)
        return Promise.reject(new Error("read past the end of " + name + ": " + offset + "+" + length + " > " + u8.length));
      return Promise.resolve(u8.slice(offset, offset + length));
    }
  };
}

// Wraps a source and counts what is asked of it.
function counting(src) {
  var c = { calls: 0, bytes: 0, max: 0, log: [] };
  var w = {
    name: src.name, size: src.size, counter: c,
    read: function (o, l) {
      c.calls++; c.bytes += l; if (l > c.max) c.max = l; c.log.push([o, l]);
      return src.read(o, l);
    },
    reset: function () { c.calls = 0; c.bytes = 0; c.max = 0; c.log = []; }
  };
  return w;
}

// ---- decoders: Lantern's own when built, else stand-ins (Node's zstd, Python's lzma) ------------------------------
var ZSTD_SAMPLE = zlib.zstdCompressSync ? zlib.zstdCompressSync(Buffer.from("Lantern reads its own library. ".repeat(20))) : null;
function pyXz(input) {
  var r = cp.spawnSync("python3", ["-c", "import sys,lzma; sys.stdout.buffer.write(lzma.decompress(sys.stdin.buffer.read()))"],
    { input: Buffer.from(input.buffer ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength) : input), maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error("xz stand-in: " + String(r.stderr).slice(0, 200));
  return new Uint8Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.byteLength);
}
function builtOrNot(fn, sample) {
  if (typeof fn !== "function") return "missing";
  try { fn(sample); return "lantern"; } catch (e) { return /not built/.test(String(e && e.message)) ? "stub" : "lantern"; }
}
function decoders(L) {
  var xzSample = pyXzCompress(Buffer.from("x"));
  var z = builtOrNot(L.zstd && L.zstd.decode, ZSTD_SAMPLE), x = builtOrNot(L.xz && L.xz.decode, xzSample);
  var said = {};
  if (z !== "lantern") {
    if (!zlib.zstdDecompressSync) throw new Error("this Node has no zlib.zstdDecompressSync for the zstd stand-in");
    L.zstd = { decode: function (input) { var b = zlib.zstdDecompressSync(Buffer.from(input.buffer ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength) : input)); return new Uint8Array(b.buffer, b.byteOffset, b.byteLength); }, standIn: true };
    said.zstd = "stand-in";
  } else said.zstd = "lantern";
  if (x !== "lantern") { L.xz = { decode: function (input) { return pyXz(input); }, crc32: function () { return 0; }, standIn: true }; said.xz = "stand-in"; }
  else said.xz = "lantern";
  var line = said.zstd === said.xz ? "decoders: " + said.zstd : "decoders: zstd " + said.zstd + ", xz " + said.xz;
  return { zstd: said.zstd, xz: said.xz, line: line };
}
function pyXzCompress(buf) {
  var r = cp.spawnSync("python3", ["-c", "import sys,lzma; sys.stdout.buffer.write(lzma.compress(sys.stdin.buffer.read(), format=lzma.FORMAT_XZ))"], { input: buf });
  return new Uint8Array(r.stdout);
}

// The UTF-8 byte order of two strings (what libzim's titles and paths are sorted by).
function cmpBytes(a, b) { return Buffer.compare(Buffer.from(a, "utf8"), Buffer.from(b, "utf8")); }

// A synthetic old-format archive of n tiny entries, made at test time by tools/make_test_zims.py --big.
function bigZim(n) {
  var os = require("os");
  var f = path.join(os.tmpdir(), "lantern-big-" + n + "-" + process.pid + ".zim");
  var r = cp.spawnSync("python3", [path.join(ROOT, "tools", "make_test_zims.py"), "--big", String(n), f], { encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error("make_test_zims.py --big failed: " + (r.stderr || "").slice(-300));
  var info = JSON.parse(r.stdout);
  var buf = fs.readFileSync(f);
  try { fs.unlinkSync(f); } catch (e) { /* gone */ }
  info.buf = buf;
  return info;
}

// A seeded generator (mulberry32), so every run reads the same offsets.
function rng(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Promise with a deadline: a hung read is a failure, not a hang.
function within(ms, p, what) {
  return new Promise(function (res, rej) {
    var t = setTimeout(function () { rej(new Error("timed out after " + ms + " ms: " + what)); }, ms);
    Promise.resolve(p).then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
  });
}

var NEW_FIXTURES = ["wikipedia_en_climate_change_mini_2024-06", "wikipedia_en_all_mini_2026-09"];
var OLD_FIXTURES = ["old_xz", "old_xz_ext"];

module.exports = { ROOT: ROOT, FX: FX, srcPath: srcPath, load: load, sha: sha, fixture: fixture, json: json,
  plainSource: plainSource, counting: counting, decoders: decoders, cmpBytes: cmpBytes, bigZim: bigZim, rng: rng,
  within: within, NEW_FIXTURES: NEW_FIXTURES, OLD_FIXTURES: OLD_FIXTURES, pyXz: pyXz };
