// review_codecs_1259.js -- an outside review of the zstd and xz readers (ZSTD_BITS, ZSTD_HUF, ZSTD_SEQ, ZSTD_FRAME;
// LZMA_RC, LZMA_DEC, XZ_STREAM), written by a reviewer who did not write them, from inputs of its own.
// The recipes are in tests/fixtures/review_codecs_1259/cases.json; every input is made again here (seeded generators
// over tests/fixtures/kiwix, compressed now with Node's zlib zstd, Python's lzma and the xz tool), or is a small
// hand-built frame kept there as base64. What is judged:
//   A. zstd round trips (levels -7..22, window logs, strategies, long-distance matching, checksum/size/dict-id flags,
//      streaming with flushes, frames in a row with a skippable frame): the original, byte for byte;
//   B. xz round trips (Python lzma with custom LZMA2 filters: lc/lp/pb/dict/mode/nice/mf/depth, every check type;
//      the xz tool with blocks, threads, several streams, stream padding): the original, byte for byte;
//   C. every length 0..300 of several kinds, through both;
//   D. 16 MiB and larger: right, under 150 ms per MiB of output, no allocation over 512 MiB;
//   E. hand-built zstd frames and F. hand-built xz files: what libzstd / liblzma accept gives the same bytes; what they
//      refuse for a structural fault is refused with a plain Error ("either" cases may also give the right bytes);
//   G. seeded corruptions of zstd frames and xz files: a plain Error within 1 s, or bytes that are right; never a
//      TypeError/RangeError, a hang, an allocation over 512 MiB, or wrong bytes where the reference finds a structural
//      fault (a wrong XXH64 / CRC64 / SHA-256 alone is not judged: the modules skip those by design);
//   H. size hints (huge, fractional, negative, a string): right bytes and no allocation over 512 MiB.
// Every typed-array allocation the modules make is watched (a Proxy on the constructors in their own vm context): one
// over 512 MiB is stopped and counted as a fault. Ends "ALL CODEC REVIEW CHECKS PASS" or "CODEC REVIEW CHECKS FAILED".
// Usage: node tests/review_codecs_1259.js [inner source]   (or LANTERN_SRC=...; default src/lantern.inner.html)
//        REVIEW_QUICK=1 for fewer cases.
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm"), zlib = require("zlib"), crypto = require("crypto"),
  cp = require("child_process"), os = require("os");
var REPO = path.join(__dirname, "..");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(REPO, "src", "lantern.inner.html");
var CASES = path.join(__dirname, "fixtures", "review_codecs_1259", "cases.json");
var ALLOC_LIMIT = 512 * 1024 * 1024, MS_PER_MIB = 150, QUICK = !!process.env.REVIEW_QUICK;

// ---------------- seeded generators (also used by the recipe builder) ----------------
function rng(seed) {
  var a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
var corpusCache = null, linesCache = null, wordsCache = null;
function corpus() {
  if (corpusCache) return corpusCache;
  var dir = path.join(REPO, "tests", "fixtures", "kiwix");
  var names = fs.readdirSync(dir).filter(function (n) { return /\.(html|json|xml)$/.test(n); }).sort();
  corpusCache = Buffer.concat(names.map(function (n) { return fs.readFileSync(path.join(dir, n)); }));
  return corpusCache;
}
function gen(spec) {
  var r = rng(spec.seed), n = spec.len, out = Buffer.alloc(n), i, j;
  function ri(k) { return Math.floor(r() * k); }
  switch (spec.kind) {
    case "html": {
      if (!linesCache) linesCache = corpus().toString("latin1").split("\n");
      var L = linesCache, o = 0;
      while (o < n) {
        var st = ri(L.length), run = 1 + ri(40);
        for (j = 0; j < run && o < n; j++) {
          var s = L[(st + j) % L.length] + "\n";
          if (r() < 0.2) s = s.replace(/[a-z]{4,}/, function (w) { return w.split("").reverse().join("") + ri(1000); });
          o += out.write(s, o, "latin1");
        }
      }
      return out;
    }
    case "random": for (i = 0; i < n; i++) out[i] = ri(256); return out;
    case "slice": { var c = corpus(), off = ri(Math.max(1, c.length - n)); for (i = 0; i < n; i++) out[i] = c[(off + i) % c.length]; return out; }
    case "runs": { i = 0; while (i < n) { var b = ri(256), k = 1 + ri(r() < 0.1 ? 300000 : 500); for (j = 0; j < k && i < n; j++) out[i++] = b; } return out; }
    case "skew": {
      var kk = spec.k, w = [], tot = 0;
      for (j = 0; j < kk; j++) { w.push(spec.geo ? Math.pow(spec.geo, j) : 1); tot += w[j]; }
      var cum = [], acc = 0; for (j = 0; j < kk; j++) { acc += w[j] / tot; cum.push(acc); }
      for (i = 0; i < n; i++) { var u = r(), s2 = 0; while (s2 < kk - 1 && u > cum[s2]) s2++; out[i] = (spec.base || 0) + s2 & 255; }
      return out;
    }
    case "farrep": {
      var d = spec.dist;
      for (i = 0; i < Math.min(d, n); i++) out[i] = ri(256);
      for (i = d; i < n; i++) out[i] = r() < (spec.noise || 0.0005) ? ri(256) : out[i - d];
      return out;
    }
    case "mixed": {
      var o2 = 0;
      while (o2 < n) {
        var len = Math.min(n - o2, 1 + ri(r() < 0.2 ? 200000 : 5000)), t = ri(4), piece;
        if (t === 0) piece = gen({ kind: "html", seed: ri(1e9), len: len });
        else if (t === 1) piece = gen({ kind: "random", seed: ri(1e9), len: len });
        else if (t === 2) piece = gen({ kind: "runs", seed: ri(1e9), len: len });
        else { piece = Buffer.alloc(len); if (o2 > 0) { var from = ri(o2); for (j = 0; j < len; j++) piece[j] = out[from + (j % (o2 - from))]; } }
        piece.copy(out, o2); o2 += len;
      }
      return out;
    }
    case "lits": {
      i = 0;
      while (i < n) {
        var a = ri(r() < 0.1 ? 70000 : 30); for (j = 0; j < a && i < n; j++) out[i++] = ri(256);
        var m = 3 + ri(r() < 0.1 ? 140000 : 40), dist = 1 + ri(Math.max(1, Math.min(i, r() < 0.5 ? 64 : 1 << 20)));
        for (j = 0; j < m && i < n; j++, i++) out[i] = i - dist >= 0 ? out[i - dist] : 0;
      }
      return out;
    }
    case "reps": {
      var ds = [1 + ri(50), 51 + ri(500), 600 + ri(5000)];
      for (i = 0; i < Math.min(6000, n); i++) out[i] = ri(256);
      while (i < n) {
        var la = r() < 0.5 ? 0 : 1 + ri(3); for (j = 0; j < la && i < n; j++) out[i++] = ri(256);
        var dd = ds[ri(3)] + (r() < 0.05 ? -1 : 0), mm = 3 + ri(20);
        for (j = 0; j < mm && i < n; j++, i++) out[i] = out[i - dd];
      }
      return out;
    }
    case "words": {
      if (!wordsCache) { var seen = {}; wordsCache = []; corpus().toString("latin1").replace(/[A-Za-z]{2,14}/g, function (x) { if (!seen[x]) { seen[x] = 1; wordsCache.push(x); } return x; }); }
      var W = wordsCache, o3 = 0, tags = ["<p>", "</p>\n", "<a href=\"./", "\">", "</a> ", "<b>", "</b> ", ", ", ". "];
      while (o3 < n) { var s3 = r() < 0.12 ? tags[ri(tags.length)] : W[Math.floor(Math.pow(r(), 3) * W.length)] + " "; o3 += out.write(s3, o3, "latin1"); }
      return out;
    }
    case "zero": return out;
    default: throw new Error("unknown kind " + spec.kind);
  }
}
function sha(b) { return crypto.createHash("sha256").update(b).digest("hex"); }

// ---------------- compressors ----------------
var C = zlib.constants;
function zParams(p) { var o = {}; Object.keys(p || {}).forEach(function (k) { o[C[k]] = p[k]; }); return o; }
function zstdCompress(x, comp) {
  var params = zParams(comp.params), mode = comp.mode || "sync";
  if (mode === "pledged") return Promise.resolve(zlib.zstdCompressSync(x, { params: params, pledgedSrcSize: x.length }));
  if (mode === "sync") return Promise.resolve(zlib.zstdCompressSync(x, { params: params }));
  if (mode === "frames") {
    var parts = [], o = 0, k = comp.chunks, i;
    for (i = 0; i < k; i++) {
      var e = i === k - 1 ? x.length : Math.min(x.length, o + Math.floor(x.length / k));
      parts.push(zlib.zstdCompressSync(x.subarray(o, e), { params: params }));
      if (i === 0) { var sk = Buffer.alloc(13); sk.writeUInt32LE(0x184D2A5A, 0); sk.writeUInt32LE(5, 4); parts.push(sk); }
      o = e;
    }
    return Promise.resolve(Buffer.concat(parts));
  }
  return new Promise(function (res, rej) {
    var z = zlib.createZstdCompress({ params: params }), bufs = [], k2 = comp.chunks, o2 = 0, j = 0;
    z.on("data", function (d) { bufs.push(d); }); z.on("end", function () { res(Buffer.concat(bufs)); }); z.on("error", rej);
    (function next() {
      if (j >= k2) { z.end(); return; }
      var e2 = j === k2 - 1 ? x.length : Math.min(x.length, o2 + Math.floor(x.length / k2));
      z.write(x.subarray(o2, e2)); o2 = e2; j++;
      z.flush(C.ZSTD_e_flush, next);
    })();
  });
}
var PY_BATCH = [
  "import sys, json, lzma",
  "jobs = json.load(open(sys.argv[1]))",
  "for j in jobs:",
  "    d = open(j['in'], 'rb').read()",
  "    if j['op'] == 'compress':",
  "        f = dict(j['f']); f['id'] = lzma.FILTER_LZMA2",
  "        if 'mf' in f: f['mf'] = getattr(lzma, 'MF_' + f['mf'])",
  "        if 'mode' in f: f['mode'] = getattr(lzma, 'MODE_' + f['mode'])",
  "        if 'preset' in f and j.get('extreme'): f['preset'] |= lzma.PRESET_EXTREME",
  "        fmt = lzma.FORMAT_RAW if j.get('raw') else lzma.FORMAT_XZ",
  "        kw = {} if j.get('raw') else {'check': getattr(lzma, 'CHECK_' + j['check'])}",
  "        open(j['out'], 'wb').write(lzma.compress(d, format=fmt, filters=[f], **kw))",
  "    else:",
  "        try:",
  "            open(j['out'], 'wb').write(lzma.decompress(d, format=lzma.FORMAT_XZ)); j['ok'] = True",
  "        except Exception as e:",
  "            j['ok'] = False; j['msg'] = str(e)",
  "json.dump(jobs, open(sys.argv[2], 'w'))"
].join("\n");
var TMP = null, havePy = null, haveXz = null;
function tmp() { if (!TMP) TMP = fs.mkdtempSync(path.join(os.tmpdir(), "review-codecs-")); return TMP; }
function pyOk() { if (havePy === null) { var r = cp.spawnSync("python3", ["-c", "import lzma"]); havePy = r.status === 0; } return havePy; }
function xzOk() { if (haveXz === null) { var r = cp.spawnSync("xz", ["--version"]); haveXz = r.status === 0; } return haveXz; }
// jobs: [{op: "compress"|"decompress", data: Buffer, f, check, extreme, raw}] -> Buffers (or {ok,msg,out})
function pyBatch(jobs) {
  var d = tmp(), list = jobs.map(function (j, i) {
    var inp = path.join(d, "in" + i), out = path.join(d, "out" + i);
    fs.writeFileSync(inp, j.data);
    return { op: j.op, in: inp, out: out, f: j.f, check: j.check, extreme: j.extreme, raw: j.raw };
  });
  var jf = path.join(d, "jobs.json"), rf = path.join(d, "res.json"), sf = path.join(d, "batch.py");
  fs.writeFileSync(jf, JSON.stringify(list)); fs.writeFileSync(sf, PY_BATCH);
  var r = cp.spawnSync("python3", ["-I", sf, jf, rf], { maxBuffer: 1 << 26 });
  if (r.status) throw new Error("python3 lzma batch failed: " + String(r.stderr).slice(-400));
  var res = JSON.parse(fs.readFileSync(rf, "utf8"));
  return res.map(function (j) {
    var out = fs.existsSync(j.out) ? fs.readFileSync(j.out) : null;
    try { fs.unlinkSync(j.in); if (out) fs.unlinkSync(j.out); } catch (e) { /* ignore */ }
    return j.op === "compress" ? out : { ok: j.ok, msg: j.msg, out: out };
  });
}
function xzTool(x, comp) {
  var k = comp.streams || 1, parts = [], o = 0, args = comp.args.map(function (a) {
    var m = /^--block-size=(\d+)$/.exec(a); return m && x.length / +m[1] > 3000 ? "--block-size=" + Math.ceil(x.length / 3000) : a;
  });
  for (var i = 0; i < k; i++) {
    var e = i === k - 1 ? x.length : Math.min(x.length, o + Math.floor(x.length / k));
    var rr = cp.spawnSync("xz", args, { input: x.subarray(o, e), maxBuffer: 1 << 30 });
    if (rr.status) throw new Error("xz " + args.join(" ") + ": " + String(rr.stderr).slice(-200));
    parts.push(rr.stdout); if (comp.pad) parts.push(Buffer.alloc(comp.pad));
    o = e;
  }
  return Buffer.concat(parts);
}
function xzRef(b, ignoreCheck) {
  var r = cp.spawnSync("xz", ["-dc", "-q", "-q"].concat(ignoreCheck ? ["--ignore-check"] : []), { input: b, maxBuffer: 1 << 30 });
  return r.status ? { ok: false, msg: String(r.stderr).trim() || "exit " + r.status } : { ok: true, out: r.stdout };
}
function zRef(b) { try { return { ok: true, out: zlib.zstdDecompressSync(b, { params: { [C.ZSTD_d_windowLogMax]: 31 } }) }; } catch (e) { return { ok: false, msg: e.message }; } }

// recipe-built inputs (too large to keep as base64)
function u32(n) { var b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return b; }
function build(rec) {
  if (rec.build === "zstd_fcs_skippable") { // a frame whose 8-byte content size is rec.fcs, 5 raw bytes, then a skippable frame
    var f = Buffer.alloc(8); f.writeBigUInt64LE(BigInt(rec.fcs));
    return Buffer.concat([u32(0xFD2FB528), Buffer.from([0xC0, 0x50]), f, Buffer.from([5 << 3 | 1, 0, 0]), Buffer.from("hello"), u32(0x184D2A50), u32(rec.skip), Buffer.alloc(rec.skip)]);
  }
  if (rec.build === "zstd_raw_block") // one last raw block of rec.size bytes (7s) under window descriptor rec.wd
    return Buffer.concat([u32(0xFD2FB528), Buffer.from([0x00, rec.wd, (rec.size << 3 | 1) & 255, (rec.size >> 5) & 255, (rec.size >> 13) & 255]), Buffer.alloc(rec.size, 7)]);
  if (rec.build === "zstd_of") return zlib.zstdCompressSync(gen(rec.gen), { params: zParams(rec.params) });
  if (rec.build === "xz_of") return pyBatch([{ op: "compress", data: gen(rec.gen), f: rec.f, check: rec.check }])[0];
  throw new Error("unknown build " + rec.build);
}

if (process.env.REVIEW_CODECS_LIB) { module.exports = { gen: gen, rng: rng, sha: sha, zstdCompress: zstdCompress, pyBatch: pyBatch, xzTool: xzTool, xzRef: xzRef, zRef: zRef, build: build, corpus: corpus }; return; }

// ---------------- the modules ----------------
var checks = 0, fails = 0, skips = 0, failNames = [];
function ok(name, cond, info) {
  checks++;
  if (cond) { if (!QUIET) console.log("ok   " + name); return true; }
  fails++; failNames.push(name);
  console.log("FAIL " + name + (info === undefined ? "" : " -- " + String(typeof info === "string" ? info : JSON.stringify(info)).slice(0, 600)));
  return false;
}
var QUIET = false;
function skip(line) { skips++; console.log("SKIP " + line); }
var src;
try { src = fs.readFileSync(SRC, "utf8"); } catch (e) { console.log("FAIL cannot read " + SRC + ": " + e.message); console.log("CODEC REVIEW CHECKS FAILED"); process.exit(1); }
function moduleText(name) {
  var s = "// MODULE: " + name + " - START", e = "// MODULE: " + name + " - END", a = src.indexOf(s);
  if (a < 0) return null;
  var b = src.indexOf(e, a);
  return b < 0 ? null : src.slice(a, b + e.length);
}
var MODS = ["ZSTD_BITS", "ZSTD_HUF", "ZSTD_SEQ", "ZSTD_FRAME", "LZMA_RC", "LZMA_DEC", "XZ_STREAM"];
var missing = MODS.filter(function (m) { return !moduleText(m); });
if (missing.length) { console.log("FAIL modules not in " + SRC + ": " + missing.join(", ")); console.log("CODEC REVIEW CHECKS FAILED: 1"); process.exit(1); }
var ctx = vm.createContext({});
vm.runInContext(
  "var window = this, self = this; window.Lantern = {}; this.__maxAlloc = 0; this.__allocFault = null;" +
  "['Uint8Array','Uint16Array','Int32Array','Uint32Array','Int16Array','Float64Array','ArrayBuffer'].forEach(function (n) {" +
  "  var T = this[n], G = this; var P = new Proxy(T, { construct: function (t, args, nt) {" +
  "    var a0 = args[0], bytes = typeof a0 === 'number' ? a0 * (T.BYTES_PER_ELEMENT || 1) : 0;" +
  "    if (bytes > G.__maxAlloc) G.__maxAlloc = bytes;" +
  "    if (bytes > " + ALLOC_LIMIT + ") { G.__allocFault = n + '(' + a0 + ')'; throw new Error('allocation over 512 MiB stopped by the test: ' + n + '(' + a0 + ')'); }" +
  "    return Reflect.construct(t, args, nt === P ? t : nt); } }); this[n] = P; }, this);", ctx);
MODS.forEach(function (m) { vm.runInContext(moduleText(m), ctx, { filename: m }); });
var CALL = { zstd: new vm.Script("__out = null; __out = window.Lantern.zstd.decode(__in, __hint);"), xz: new vm.Script("__out = null; __out = window.Lantern.xz.decode(__in, __hint);") };
function run(which, bytes, hint, ms) {
  var U8 = vm.runInContext("Uint8Array", ctx), buf = new U8(bytes.length);
  buf.set(bytes); ctx.__in = buf; ctx.__hint = hint; ctx.__maxAlloc = 0; ctx.__allocFault = null;
  var t0 = process.hrtime.bigint();
  try { CALL[which].runInContext(ctx, { timeout: ms || 5000 }); }
  catch (e) {
    var t = Number(process.hrtime.bigint() - t0) / 1e6; ctx.__in = null;
    if (e && e.code === "ERR_SCRIPT_EXECUTION_TIMEOUT") return { kind: "timeout", ms: t, say: "did not finish in " + (ms || 5000) + " ms" };
    if (ctx.__allocFault) return { kind: "alloc", ms: t, say: "tried to allocate " + ctx.__allocFault };
    var name = e && e.constructor && e.constructor.name, plain = Object.prototype.toString.call(e) === "[object Error]" && name === "Error";
    return { kind: plain ? "error" : "nonplain", msg: e && e.message, ms: t, maxAlloc: ctx.__maxAlloc, say: (plain ? "Error: " : (name || typeof e) + ": ") + (e && e.message) };
  }
  var out = ctx.__out; ctx.__in = null; ctx.__out = null;
  var t2 = Number(process.hrtime.bigint() - t0) / 1e6;
  if (Object.prototype.toString.call(out) !== "[object Uint8Array]") return { kind: "bad", ms: t2, say: "returned " + Object.prototype.toString.call(out) };
  var b = Buffer.from(out.buffer, out.byteOffset, out.byteLength);
  return { kind: "ok", out: b, ms: t2, maxAlloc: ctx.__maxAlloc, say: "returned " + b.length + " bytes" };
}
function firstDiff(a, b) { for (var i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return i; return Math.min(a.length, b.length); }
function sayRight(r, x) { return r.kind !== "ok" ? r.say : r.out.length !== x.length ? "returned " + r.out.length + " bytes, not " + x.length : "first wrong byte at " + firstDiff(r.out, x); }

var cases;
try { cases = JSON.parse(fs.readFileSync(CASES, "utf8")); } catch (e) { console.log("FAIL cannot read " + CASES + ": " + e.message); console.log("CODEC REVIEW CHECKS FAILED: 1"); process.exit(1); }
var hasZstd = typeof zlib.zstdCompressSync === "function";
var drift = 0;
function original(c) { var x = gen(c.gen); if (c.sha && (sha(x) !== c.sha || x.length !== c.len)) drift++; return x; }

(async function main() {
  var t0 = Date.now();
  // A. zstd round trips
  if (!hasZstd) skip("A, C, D(zstd), E(part), G(zstd): this Node has no zlib.zstdCompressSync (Node 22.15+ has)");
  else {
    var bad = [], n = 0, list = cases.zstd_rt.filter(function (c, i) { return !QUICK || i % 3 === 0; });
    for (var i = 0; i < list.length; i++) {
      var c = list[i], x = original(c), z;
      try { z = await zstdCompress(x, c.comp); } catch (e) { skip("A " + c.id + ": this zlib refused the parameters: " + e.message); continue; }
      var r = run("zstd", z, c.hint, 20000); n++;
      if (!(r.kind === "ok" && r.out.equals(x))) bad.push(c.id + " (" + c.gen.kind + " " + c.gen.len + ", " + JSON.stringify(c.comp) + "): " + sayRight(r, x));
    }
    ok("A. " + n + " zstd round trips (every level, window, strategy, flag, streaming, frames in a row) give the original", !bad.length, bad.join("; "));
    // C. zstd: every length 0..300
    cases.sweeps.filter(function (s) { return s.codec === "zstd"; }).forEach(function (s) {
      var wrong = [];
      for (var len = s.from; len <= s.to; len++) {
        var x2 = gen({ kind: s.kind, seed: s.seed + len, len: len, k: s.k, geo: s.geo });
        var z2 = zlib.zstdCompressSync(x2, { params: zParams(s.params) }), r2 = run("zstd", z2);
        if (!(r2.kind === "ok" && r2.out.equals(x2))) wrong.push(len + ": " + sayRight(r2, x2));
      }
      ok("C. zstd " + s.id + ": every length " + s.from + ".." + s.to + " round trips", !wrong.length, wrong.slice(0, 5).join("; "));
    });
  }
  // B. xz round trips
  if (!pyOk()) skip("B (Python part), C (xz), D (xz): python3 with lzma is not here");
  else {
    var pyList = cases.xz_rt.filter(function (c, i) { return c.comp.tool === "py" && (!QUICK || i % 3 === 0); });
    var xs = pyList.map(original);
    var outs = pyBatch(pyList.map(function (c, i) { return { op: "compress", data: xs[i], f: c.comp.f, check: c.comp.check, extreme: c.comp.extreme }; }));
    var badB = [];
    pyList.forEach(function (c, i) { var r = run("xz", outs[i], c.hint, 20000); if (!(r.kind === "ok" && r.out.equals(xs[i]))) badB.push(c.id + " (" + JSON.stringify(c.comp) + "): " + sayRight(r, xs[i])); });
    ok("B. " + pyList.length + " xz round trips from Python lzma (custom LZMA2 filters, every check type) give the original", !badB.length, badB.join("; "));
    cases.sweeps.filter(function (s) { return s.codec === "xz"; }).forEach(function (s) {
      var xs2 = [], lens = [];
      for (var len = s.from; len <= s.to; len++) { lens.push(len); xs2.push(gen({ kind: s.kind, seed: s.seed + len, len: len, k: s.k, geo: s.geo })); }
      var o2 = pyBatch(xs2.map(function (x) { return { op: "compress", data: x, f: s.f, check: s.check }; })), wrong = [];
      xs2.forEach(function (x, i) { var r = run("xz", o2[i]); if (!(r.kind === "ok" && r.out.equals(x))) wrong.push(lens[i] + ": " + sayRight(r, x)); });
      ok("C. xz " + s.id + ": every length " + s.from + ".." + s.to + " round trips", !wrong.length, wrong.slice(0, 5).join("; "));
    });
  }
  if (!xzOk()) skip("B (xz tool part), F (reference), G (xz): the xz tool is not here");
  else {
    var toolList = cases.xz_rt.filter(function (c, i) { return c.comp.tool === "xz" && (!QUICK || i % 3 === 0); }), badT = [];
    toolList.forEach(function (c) { var x = original(c), z = xzTool(x, c.comp), r = run("xz", z, c.hint, 20000); if (!(r.kind === "ok" && r.out.equals(x))) badT.push(c.id + " (" + JSON.stringify(c.comp) + "): " + sayRight(r, x)); });
    ok("B. " + toolList.length + " xz round trips from the xz tool (blocks, threads, several streams, padding, check types) give the original", !badT.length, badT.join("; "));
  }
  // D. big
  cases.big.forEach(function (c) {
    if (QUICK && !c.quick) return;
    if (c.codec === "zstd" && !hasZstd) return skip("D " + c.id + ": no zstd in this zlib");
    if (c.codec === "xz" && !pyOk()) return skip("D " + c.id + ": no python3 lzma");
    var x = original(c), z = c.codec === "zstd" ? zlib.zstdCompressSync(x, { params: zParams(c.params) }) : pyBatch([{ op: "compress", data: x, f: c.f, check: c.check }])[0];
    var r = run(c.codec, z, undefined, 60000), mib = x.length / 1048576, per = r.ms / mib;
    console.log("note D " + c.id + ": " + (z.length) + " -> " + x.length + " bytes in " + Math.round(r.ms) + " ms (" + per.toFixed(1) + " ms per MiB), largest allocation " + ((r.maxAlloc || 0) / 1048576).toFixed(1) + " MiB");
    ok("D. " + c.id + " (" + mib.toFixed(0) + " MiB) gives the original, under " + MS_PER_MIB + " ms per MiB, no allocation over 512 MiB",
      r.kind === "ok" && r.out.equals(x) && per <= MS_PER_MIB, r.kind === "ok" && r.out.equals(x) ? Math.round(per) + " ms per MiB" : sayRight(r, x));
  });
  // E/F/H. hand-built inputs and size hints
  function judge(label, which, rec) {
    var b;
    try { b = typeof rec.b64 === "string" ? Buffer.from(rec.b64, "base64") : build(rec); } catch (e) { return skip(label + ": cannot build: " + e.message); }
    var r = run(which, b, rec.hint === "2^40" ? Math.pow(2, 40) : rec.hint, 5000), want = rec.expect, good, why = r.say;
    if (r.kind === "nonplain" || r.kind === "timeout" || r.kind === "alloc" || r.kind === "bad") good = false;
    else if (want === "refuse") good = r.kind === "error";
    else if (want === "either") good = r.kind === "error" || (r.kind === "ok" && sha(r.out) === rec.sha && r.out.length === rec.len);
    else good = r.kind === "ok" && sha(r.out) === rec.sha && r.out.length === rec.len;
    if (good && r.ms > 1000) { good = false; why = "took " + Math.round(r.ms) + " ms"; }
    if (r.maxAlloc > ALLOC_LIMIT) { good = false; why += "; allocated " + r.maxAlloc; }
    ok(label + " " + rec.name + ": " + (want === "refuse" ? "refused with a plain Error" : want === "either" ? "refused or the right bytes" : "the right " + rec.len + " bytes") + (rec.why ? " (" + rec.why + ")" : ""), good, why);
  }
  cases.zstd_hand.forEach(function (rec) { if (!hasZstd && rec.build) return; judge("E. zstd", "zstd", rec); });
  cases.xz_hand.forEach(function (rec) { if (!pyOk() && rec.build) return; judge("F. xz", "xz", rec); });
  cases.hints.forEach(function (rec) { if ((rec.codec === "zstd" && !hasZstd) || (rec.codec === "xz" && !pyOk())) return; judge("H. " + rec.codec, rec.codec, rec); });
  // G. corruptions found in the campaign, kept
  cases.corrupt_kept.forEach(function (rec) { judge("G. " + rec.codec + " kept", rec.codec, rec); });
  // G. seeded corruptions made now
  function mutate(c, r, other, kinds) {
    var ri = function (k) { return Math.floor(r() * k); }, b = Buffer.from(c), t = ri(kinds), i, n;
    switch (t) {
      case 0: n = 1 + ri(3); for (i = 0; i < n; i++) b[ri(b.length)] ^= 1 << ri(8); return b;
      case 1: b[ri(b.length)] = ri(256); return b;
      case 2: return b.subarray(0, ri(b.length));
      case 3: i = ri(b.length); return Buffer.concat([b.subarray(0, i), Buffer.from([ri(256)]), b.subarray(i)]);
      case 4: i = ri(b.length); n = 1 + ri(8); return Buffer.concat([b.subarray(0, i), b.subarray(i + n)]);
      case 5: i = ri(b.length); return Buffer.concat([b.subarray(0, i), other.subarray(ri(other.length))]);
      case 6: i = Math.min(b.length - 1, 4 + ri(14)); b[i] ^= 1 << ri(8); return b;
      case 7: i = ri(b.length); n = ri(256); var v = ri(256); for (var k = i; k < Math.min(b.length, i + n); k++) b[k] = v; return b;
      default: n = 4 + ri(10); for (i = 0; i < n; i++) b[ri(b.length)] ^= 1 << ri(8); return b;
    }
  }
  var G = cases.corrupt_seeded;
  if (hasZstd) {
    var tally = { tried: 0, refused: 0, right: 0, checksumOnly: 0 }, faults = [], prevC = null;
    for (var s = G.zstd.first; s < G.zstd.first + (QUICK ? 8 : G.zstd.bases); s++) {
      var rr = rng(s * 31 + 17), ri = function (k) { return Math.floor(rr() * k); };
      var kinds = ["html", "random", "runs", "skew", "lits", "reps", "mixed", "slice", "words"];
      var spec = { kind: kinds[ri(kinds.length)], seed: s, len: rr() < 0.4 ? ri(400) : ri(40000), k: [2, 16, 256][ri(3)], geo: [0, 0.5, 0.7][ri(3)] };
      var chk = rr() < 0.25 ? 1 : 0, p = { ZSTD_c_compressionLevel: [1, 3, 9, 19, 22, -3][ri(6)], ZSTD_c_checksumFlag: chk };
      if (rr() < 0.3) p.ZSTD_c_windowLog = 10 + ri(18);
      var x = gen(spec), z = zlib.zstdCompressSync(x, { params: zParams(p) }), mr = rng(s * 97 + 5);
      for (var k = 0; k < G.zstd.perBase; k++) {
        var m = mutate(z, mr, prevC || z, 9), R = run("zstd", m, undefined, 3000); tally.tried++;
        if (R.kind === "error" && R.ms <= 1000) { tally.refused++; continue; }
        if (R.kind !== "ok" && R.kind !== "error") { faults.push("base " + s + " mutation " + k + ": " + R.say + " [" + m.toString("base64").slice(0, 120) + "]"); continue; }
        if (R.ms > 1000) { faults.push("base " + s + " mutation " + k + ": took " + Math.round(R.ms) + " ms"); continue; }
        var ref = zRef(m);
        if (ref.ok ? R.out.equals(ref.out) : R.out.equals(x)) { tally.right++; continue; }
        if (!ref.ok && m.length > 8 && (m[4] & 4)) { var st = Buffer.from(m.subarray(0, m.length - 4)); st[4] &= ~4; var r2 = zRef(st); if (r2.ok && r2.out.equals(R.out)) { tally.checksumOnly++; continue; } }
        faults.push("base " + s + " mutation " + k + ": returned " + R.out.length + " wrong bytes; libzstd " + (ref.ok ? "gave " + ref.out.length + " other bytes" : "refused: " + ref.msg) + (m.length <= 600 ? " [b64 " + m.toString("base64") + "]" : ""));
      }
      prevC = z;
    }
    console.log("note G zstd: " + JSON.stringify(tally) + " (checksumOnly: wrong bytes that only the skipped XXH64 would catch)");
    ok("G. " + tally.tried + " seeded zstd corruptions: a plain Error within 1 s, or right bytes (never wrong bytes libzstd refuses, never a TypeError/RangeError/hang/huge allocation)", !faults.length, faults.slice(0, 6).join("; "));
  }
  if (pyOk() && xzOk()) {
    var tx = { tried: 0, refused: 0, right: 0, checkOnly: 0 }, fx = [], prevX = null, baseJobs = [], bases = [];
    for (var s2 = G.xz.first; s2 < G.xz.first + (QUICK ? 6 : G.xz.bases); s2++) {
      var r3 = rng(s2 * 41 + 3), ri3 = function (k) { return Math.floor(r3() * k); };
      var kinds3 = ["html", "random", "runs", "skew", "lits", "reps", "mixed", "slice", "words"];
      var spec3 = { kind: kinds3[ri3(kinds3.length)], seed: s2, len: r3() < 0.4 ? ri3(400) : ri3(30000), k: [2, 16, 256][ri3(3)], geo: [0, 0.5, 0.7][ri3(3)] };
      var ck = ["NONE", "CRC32", "CRC64", "SHA256"][ri3(4)], f = { preset: ri3(10) };
      if (r3() < 0.4) { f.lc = ri3(3); f.lp = ri3(2); f.pb = ri3(5); }
      var x3 = gen(spec3); bases.push({ s: s2, x: x3, check: ck }); baseJobs.push({ op: "compress", data: x3, f: f, check: ck });
    }
    var zs = pyBatch(baseJobs);
    bases.forEach(function (bse, bi) {
      var z3 = zs[bi], mr3 = rng(bse.s * 53 + 9);
      for (var k3 = 0; k3 < G.xz.perBase; k3++) {
        var m3 = mutate(z3, mr3, prevX || z3, 9), R3 = run("xz", m3, undefined, 3000); tx.tried++;
        if (R3.kind === "error" && R3.ms <= 1000) { tx.refused++; continue; }
        if (R3.kind !== "ok" && R3.kind !== "error") { fx.push("base " + bse.s + " mutation " + k3 + ": " + R3.say); continue; }
        if (R3.ms > 1000) { fx.push("base " + bse.s + " mutation " + k3 + ": took " + Math.round(R3.ms) + " ms"); continue; }
        var ref3 = xzRef(m3);
        if (ref3.ok ? R3.out.equals(ref3.out) : R3.out.equals(bse.x)) { tx.right++; continue; }
        if (!ref3.ok) { var ig = xzRef(m3, true); if (ig.ok && ig.out.equals(R3.out)) { tx.checkOnly++; continue; } }
        fx.push("base " + bse.s + " mutation " + k3 + " (check " + bse.check + "): returned " + R3.out.length + " wrong bytes; xz " + (ref3.ok ? "gave other bytes" : "refused: " + ref3.msg) + (m3.length <= 600 ? " [b64 " + m3.toString("base64") + "]" : ""));
      }
      prevX = z3;
    });
    console.log("note G xz: " + JSON.stringify(tx) + " (checkOnly: wrong bytes only a skipped CRC64/SHA-256, or no check at all, would catch)");
    ok("G. " + tx.tried + " seeded xz corruptions: a plain Error within 1 s, or right bytes (never wrong bytes liblzma refuses for structure, never a TypeError/RangeError/hang/huge allocation)", !fx.length, fx.slice(0, 6).join("; "));
  }
  if (drift) console.log("note: " + drift + " regenerated inputs differ from the sha256 in cases.json (tests/fixtures/kiwix changed?); they were still judged against what was made now");
  try { if (TMP) fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* ignore */ }
  console.log("time: " + Math.round((Date.now() - t0) / 1000) + " s; checks " + checks + ", skipped parts " + skips);
  if (fails) { console.log("failed: " + failNames.join(" | ").slice(0, 3000)); console.log("CODEC REVIEW CHECKS FAILED: " + fails + " (of " + checks + ")"); process.exit(1); }
  console.log("ALL CODEC REVIEW CHECKS PASS");
})().catch(function (e) { console.log("FAIL the test itself stopped: " + (e && e.stack || e)); console.log("CODEC REVIEW CHECKS FAILED"); process.exit(1); });
