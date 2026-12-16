// zstd_decode.js -- acceptance test for order R1 (ZSTD_BITS, ZSTD_HUF, ZSTD_SEQ, ZSTD_FRAME): Lantern reads zstd
// itself, so a ZIM file's clusters can be read in a page with no server (agent/orders/2026-12-15-reader/PLAN.md,
// sections 3 and 6; spec.md). Written by the lead's check-writer before any module code; fails on 1.24.58.
//
// The four modules are taken out of the source by their markers (// MODULE: NAME - START ... - END) and run, in the
// order the file has them, in a bare context of their own (node:vm) whose global is `window`, with
// `window.Lantern = {}` and nothing else: no page, no DOM. Only `Lantern.zstd.decode(input, sizeHint)` is judged;
// the helpers' shapes (Lantern.zstdBits, .zstdHuf, .zstdSeq) are checked to be there.
//   0. the modules are there, each under 10,000 characters, ES5 (acorn, ecmaVersion 5), each loads alone, and the
//      frame module without its helpers throws an Error or decodes (never hangs);
//   1. every original in tests/fixtures/zstd/manifest.json is made again by tools/make_codec_fixtures.js and has
//      the sha256 written there (a check of the generator, not of the decoder);
//   2. every fixture to decode gives its original byte for byte (one line each); the same with a sizeHint that is
//      right, too small and too large; from a subarray (byteOffset not 0); the decoder used again after a refusal;
//   3. every fixture to refuse throws an Error whose message matches the case's `words` (case-insensitive):
//        dictionary id       /dictionar/                       ("dictionary", "dictionaries")
//        reserved block type
//        or header bit       /reserved/
//        bad magic, junk     /magic|not (a )?zstd/             ("bad magic", "not a zstd frame", "not zstd")
//        truncated           /truncat|ends|end of|too short|incomplete|unexpected end|cut/
//      and none takes more than 2 s; a TypeError, ReferenceError or a thrown non-Error does not count;
//   4. 300 seeded corruptions of valid frames (cut short, bits flipped, bytes changed, put in, taken out) each throw
//      or return within 2 s, and what is returned is a Uint8Array no longer than 2 x the original + 4 MiB;
//   5. where zlib.zstdCompressSync exists (Node 22.15+): the manifest's cases made at test time (2 MiB and others
//      too large to keep) decode byte for byte, the 2 MiB text in under 1500 ms (the time is printed), and 60 seeded
//      random inputs of mixed kinds, levels and window sizes round-trip. Where it does not: SKIP, said.
// Usage: node tests/zstd_decode.js [inner source]   (or LANTERN_SRC=<an inner source>; default src/lantern.inner.html)
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm"), zlib = require("zlib");
var G = require(path.join(__dirname, "..", "tools", "make_codec_fixtures.js"));
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var FIX = path.join(__dirname, "fixtures", "zstd");
var MODS = ["ZSTD_BITS", "ZSTD_HUF", "ZSTD_SEQ", "ZSTD_FRAME"];
var TIME_LIMIT_MS = 1500, GUARD_MS = 2000;
var checks = 0, fails = 0;
function ok(name, cond, info) {
  checks++;
  if (cond) console.log("ok   " + name);
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " -- " + (typeof info === "string" ? info : JSON.stringify(info)).slice(0, 700))); }
}
function stop(line) { console.log("FAIL " + line); console.log("ZSTD CHECKS FAILED: " + (fails + 1) + " (of " + (checks + 1) + " checks; the rest were not run)"); process.exit(1); }
process.on("uncaughtException", function (e) { stop("the test itself stopped: " + (e && e.message || e)); });

// ---------- the modules ----------
var src;
try { src = fs.readFileSync(SRC, "utf8"); } catch (e) { stop("cannot read the source " + SRC + ": " + e.message); }
function moduleText(name) {
  var s = "// MODULE: " + name + " - START", e = "// MODULE: " + name + " - END", a = src.indexOf(s);
  if (a < 0) return null;
  if (src.indexOf(s, a + 1) >= 0) return { dup: true };
  var b = src.indexOf(e, a);
  if (b < 0) return null;
  return { text: src.slice(a, b + e.length), at: a };
}
var texts = {}, missing = [];
MODS.forEach(function (m) { var t = moduleText(m); if (!t || t.dup) missing.push(m + (t && t.dup ? " (two START markers)" : "")); else texts[m] = t; });
if (missing.length) stop("module" + (missing.length > 1 ? "s " : " ") + missing.join(", ") + " not in " + SRC + " (between // MODULE: NAME - START and // MODULE: NAME - END)");
var ORDER = MODS.slice().sort(function (a, b) { return texts[a].at - texts[b].at; });

function boot(names) {
  var ctx = vm.createContext({});
  vm.runInContext("var window = this, self = this; window.Lantern = {};", ctx);
  var errs = [];
  names.forEach(function (m) { try { vm.runInContext(texts[m].text, ctx, { filename: m, timeout: 5000 }); } catch (e) { errs.push(m + ": " + (e && e.message || e)); } });
  ctx.__errs = errs;
  return ctx;
}
var CALL = new vm.Script("__out = null; __out = (__hint === undefined ? window.Lantern.zstd.decode(__in) : window.Lantern.zstd.decode(__in, __hint));");
function decode(ctx, bytes, hint, ms, offset) {
  var off = offset || 0, U8 = vm.runInContext("Uint8Array", ctx), buf = new U8(bytes.length + off);
  buf.set(bytes, off);
  ctx.__in = off ? buf.subarray(off) : buf; ctx.__hint = hint;
  var t0 = process.hrtime.bigint();
  try { CALL.runInContext(ctx, { timeout: ms || GUARD_MS }); }
  catch (e) { return { error: e, timeout: !!(e && e.code === "ERR_SCRIPT_EXECUTION_TIMEOUT"), ms: Number(process.hrtime.bigint() - t0) / 1e6 }; }
  var out = ctx.__out, ms2 = Number(process.hrtime.bigint() - t0) / 1e6;
  ctx.__in = null; ctx.__out = null;
  if (Object.prototype.toString.call(out) !== "[object Uint8Array]") return { bad: "returned " + Object.prototype.toString.call(out) + ", not a Uint8Array", ms: ms2 };
  return { out: Buffer.from(out.buffer, out.byteOffset, out.byteLength), ms: ms2 };
}
function isError(e) { return !!e && typeof e === "object" && typeof e.message === "string" && Object.prototype.toString.call(e) === "[object Error]"; }
function plainError(e) { return isError(e) && !/^(TypeError|ReferenceError|SyntaxError)$/.test(e.name); }
function said(r) { return r.timeout ? "did not finish in " + GUARD_MS + " ms" : r.error ? "threw " + (isError(r.error) ? r.error.name + ": " + r.error.message : "a non-Error: " + String(r.error)) : r.bad ? r.bad : "returned " + r.out.length + " bytes"; }

// 0. there, small, ES5, droppable
var sizes = MODS.map(function (m) { return m + " " + texts[m].text.length; });
ok("0a. the four modules are there, each under 10,000 characters (" + sizes.join(", ") + ")", MODS.every(function (m) { return texts[m].text.length < 10000; }), sizes);
var acorn = null; try { acorn = require("acorn"); } catch (e) { acorn = null; }
if (!acorn) console.log("SKIP 0b. acorn is not installed (npm ci): ES5 syntax not checked here");
else {
  var es = [];
  MODS.forEach(function (m) { try { acorn.parse(texts[m].text, { ecmaVersion: 5 }); } catch (e) { es.push(m + ": " + e.message); } });
  ok("0b. each module parses as ES5 (no let, const, arrow, template, class)", !es.length, es);
}
var whole = boot(ORDER);
ok("0c. the modules load in the file's order without throwing", !whole.__errs.length, whole.__errs);
var L = whole.Lantern || {}, shape = [];
[["zstdBits", ["BackReader", "fseTable", "fseFromDefault", "fseRle"]], ["zstdHuf", ["readTree", "decode"]], ["zstdSeq", ["read"]], ["zstd", ["decode"]]].forEach(function (x) {
  x[1].forEach(function (f) { if (!L[x[0]] || typeof L[x[0]][f] !== "function") shape.push("Lantern." + x[0] + "." + f); });
});
ok("0d. the exports are there: Lantern.zstdBits, .zstdHuf, .zstdSeq, .zstd (PLAN.md section 3)", !shape.length, "missing: " + shape.join(", "));
if (!L.zstd || typeof L.zstd.decode !== "function") stop("Lantern.zstd.decode is not a function: nothing to test");

var man;
try { man = JSON.parse(fs.readFileSync(path.join(FIX, "manifest.json"), "utf8")); } catch (e) { stop("cannot read tests/fixtures/zstd/manifest.json: " + e.message); }
var good = man.cases.filter(function (c) { return c.expect === "ok"; }), bad = man.cases.filter(function (c) { return c.expect === "refuse"; });
var comp = {}; man.cases.forEach(function (c) { comp[c.name] = fs.readFileSync(path.join(FIX, c.file)); });
var first = good.filter(function (c) { return c.name === "text1k_l3"; })[0] || good[0];
var probe = decode(whole, comp[first.name]);
if (probe.error && isError(probe.error) && /not built/i.test(probe.error.message)) stop("Lantern.zstd is still the stub: decode threw \"" + probe.error.message + "\"");

var alone = [];
MODS.forEach(function (m) { var c = boot([m]); if (c.__errs.length) alone.push(c.__errs[0]); });
ok("0e. each module loads alone, with none of the others (rule 11: droppable)", !alone.length, alone);
var lone = [];
["ZSTD_BITS", "ZSTD_HUF", "ZSTD_SEQ"].forEach(function (m) {
  var c = boot(ORDER.filter(function (x) { return x !== m; })), r = decode(c, comp[first.name]);
  if (r.timeout || r.bad || (r.error && !isError(r.error))) lone.push("without " + m + ": " + said(r));
});
ok("0f. without any one helper, the frame module's decode throws an Error or decodes; it never hangs", !lone.length, lone);

// 1. the originals
var origs = {}, drift = [];
good.forEach(function (c) { var b = G.make(c.original); origs[c.name] = b; if (b.length !== c.length || G.sha256(b) !== c.sha256) drift.push(c.name); });
ok("1. the " + good.length + " originals made again by tools/make_codec_fixtures.js have the manifest's sha256", !drift.length, drift);

// 2. every fixture decodes
var slow = [];
good.forEach(function (c) {
  var r = decode(whole, comp[c.name]);
  if (r.ms > GUARD_MS / 2) slow.push(c.name + " " + Math.round(r.ms) + " ms");
  ok("2. " + c.name + " (" + c.compressed + " bytes) gives its " + c.length + " bytes", !!r.out && r.out.equals(origs[c.name]),
    r.out ? (r.out.length !== c.length ? "returned " + r.out.length + " bytes" : "returned " + r.out.length + " bytes, first difference at " + firstDiff(r.out, origs[c.name])) : said(r));
});
function firstDiff(a, b) { for (var i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return i; return Math.min(a.length, b.length); }
if (slow.length) console.log("note: slow decodes: " + slow.join(", "));
var hints = [];
good.forEach(function (c) {
  [c.length, 1, c.length * 2 + 100].forEach(function (h) { var r = decode(whole, comp[c.name], h); if (!r.out || !r.out.equals(origs[c.name])) hints.push(c.name + " hint " + h + ": " + said(r)); });
});
ok("2h. with a sizeHint right, too small (1) and too large, every fixture gives the same bytes", !hints.length, hints.slice(0, 6));
var subs = [];
good.forEach(function (c) { var r = decode(whole, comp[c.name], undefined, GUARD_MS, 13); if (!r.out || !r.out.equals(origs[c.name])) subs.push(c.name + ": " + said(r)); });
ok("2s. given as a subarray of a larger buffer (byteOffset 13), every fixture gives the same bytes", !subs.length, subs.slice(0, 6));
var again = [];
bad.forEach(function (c) {
  decode(whole, comp[c.name]);
  var r = decode(whole, comp[first.name]);
  if (!r.out || !r.out.equals(origs[first.name])) again.push("after " + c.name + ": " + said(r));
});
ok("2r. after each refusal the same decoder still decodes " + first.name + " right", !again.length, again);

// 3. refusals
bad.forEach(function (c) {
  var r = decode(whole, comp[c.name]), re = new RegExp(c.words, "i");
  ok("3. " + c.name + " is refused: " + c.what + " (" + c.note + ")", !!r.error && !r.timeout && plainError(r.error) && re.test(r.error.message),
    said(r) + (r.error && isError(r.error) && !re.test(r.error.message) ? "; the message should match /" + c.words + "/i" : ""));
});

// 4. fuzz
(function () {
  var r = G.rng(20261215), pool = good.filter(function (c) { return c.compressed <= 24000 && c.compressed > 0; }), probs = [], kinds = { returned: 0, Error: 0, other: 0 }, worst = 0;
  function pick(n) { return Math.floor(r() * n); }
  for (var i = 0; i < 300; i++) {
    var c = pool[pick(pool.length)], b = Buffer.from(comp[c.name]), how, m = pick(6), k, at;
    if (b.length < 2) { i--; continue; }
    if (m === 0) { at = pick(b.length); b = b.slice(0, at); how = "cut to " + at; }
    else if (m === 1) { how = "bits"; for (k = 0; k < 1 + pick(3); k++) { at = pick(b.length); b[at] ^= 1 << pick(8); how += " " + at; } }
    else if (m === 2) { at = 4 + pick(Math.min(20, b.length - 4) || 1); b[at] = pick(256); how = "header byte " + at + " = " + b[at]; }
    else if (m === 3) { at = pick(b.length); b = Buffer.concat([b.slice(0, at), Buffer.from([pick(256)]), b.slice(at)]); how = "byte put in at " + at; }
    else if (m === 4) { at = pick(b.length); b = Buffer.concat([b.slice(0, at), b.slice(at + 1 + pick(8))]); how = "bytes taken out at " + at; }
    else { at = pick(b.length); for (k = at; k < Math.min(b.length, at + 1 + pick(40)); k++) b[k] = m === 5 && k % 2 ? 0 : 255; how = "run overwritten at " + at; }
    var res = decode(whole, b), bound = 2 * c.length + 4 * 1024 * 1024;
    worst = Math.max(worst, res.ms || 0);
    if (res.timeout) probs.push("#" + i + " " + c.name + " " + how + ": did not finish in " + GUARD_MS + " ms");
    else if (res.bad) probs.push("#" + i + " " + c.name + " " + how + ": " + res.bad);
    else if (res.error && !isError(res.error)) probs.push("#" + i + " " + c.name + " " + how + ": threw a non-Error " + String(res.error).slice(0, 80));
    else if (res.out && res.out.length > bound) probs.push("#" + i + " " + c.name + " " + how + ": returned " + res.out.length + " bytes (bound " + bound + ")");
    if (res.out) kinds.returned++; else if (res.error && isError(res.error) && res.error.name === "Error") kinds.Error++; else kinds.other++;
  }
  console.log("note: fuzz outcomes: " + JSON.stringify(kinds) + " (other = TypeError, RangeError, ...: allowed here, but a plain Error says more); slowest " + Math.round(worst) + " ms");
  ok("4. 300 seeded corruptions of valid frames each throw an Error or return a sane Uint8Array within " + GUARD_MS + " ms", !probs.length, probs.slice(0, 8));
})();

// 5. made at test time
if (typeof zlib.zstdCompressSync !== "function") {
  console.log("SKIP 5. this Node (" + process.version + ") has no zlib.zstdCompressSync: the 2 MiB time check, the cases made at test time and the 60 round trips were not run");
} else {
  man.testTime.forEach(function (c) {
    var o = G.make(c.original);
    if (G.sha256(o) !== c.sha256) { ok("5. " + c.name + ": the original made again has the manifest's sha256", false); return; }
    var z = G.zcompress(o, c.params), r;
    if (c.timed) {
      decode(whole, z, undefined, 20000);
      var t = [decode(whole, z, undefined, 20000), decode(whole, z, undefined, 20000)];
      r = t[0].ms <= t[1].ms ? t[0] : t[1];
      console.log("time: " + c.name + " (" + o.length + " bytes from " + z.length + ") decoded in " + Math.round(r.ms) + " ms (the faster of two, after one to warm up; limit " + TIME_LIMIT_MS + " ms)");
      ok("5t. " + c.name + " decodes byte for byte in under " + TIME_LIMIT_MS + " ms (" + Math.round(r.ms) + " ms)", !!r.out && r.out.equals(o) && r.ms < TIME_LIMIT_MS, said(r) + ", " + Math.round(r.ms) + " ms");
    } else {
      r = decode(whole, z, undefined, 20000);
      ok("5. " + c.name + " (made at test time, " + z.length + " bytes) gives its " + o.length + " bytes; uses " + Object.keys(G.inspectZstd(z).features).filter(function (k) { return !/^frame:/.test(k); }).join(" "), !!r.out && r.out.equals(o), said(r));
    }
  });
  (function () {
    var r = G.rng(60601), probs = [], levels = [-5, -1, 1, 2, 3, 4, 6, 9, 12, 16, 19, 22], kinds = ["english", "many", "few"], seen = {};
    function pick(n) { return Math.floor(r() * n); }
    function input(depth) {
      var size = Math.floor(Math.exp(r() * Math.log(300000))), k = pick(depth ? 6 : 7), seed = 1000 + pick(1e6);
      if (k === 0) return { gen: "text", seed: seed, size: size, kind: kinds[pick(3)] };
      if (k === 1) return { gen: "random", seed: seed, size: Math.min(size, 60000), range: [256, 16, 4, 2][pick(4)] };
      if (k === 2) return { gen: "fill", size: size, value: pick(256) };
      if (k === 3) return { gen: "pattern", seed: seed, size: size, period: 1 + pick(400), every: pick(2) ? 0 : 2 + pick(200) };
      if (k === 4) return { gen: "pieces", seed: seed, size: Math.max(size, 2100), pool: 2000, lo: 4, hi: 4 + pick(40), sep: pick(256) };
      if (k === 5) return { gen: "text", seed: seed, size: pick(300), kind: kinds[pick(3)] };
      return { gen: "concat", parts: [input(1), input(1), input(1)] };
    }
    for (var i = 0; i < 60; i++) {
      var spec = input(0), p = { level: levels[pick(levels.length)] };
      if (pick(3) === 0) p.windowLog = 10 + pick(11);
      if (pick(4) === 0) p.checksum = false;
      if (pick(4) === 0) p.contentSize = false;
      if (pick(6) === 0) p.minMatch = 3 + pick(5);
      var o = G.make(spec), z = G.zcompress(o, p), res = decode(whole, z, pick(2) ? o.length : undefined, 20000);
      Object.keys(G.inspectZstd(z).features).forEach(function (k) { seen[k] = 1; });
      if (!res.out || !res.out.equals(o)) probs.push("#" + i + " " + JSON.stringify(spec).slice(0, 160) + " " + JSON.stringify(p) + ": " + said(res));
    }
    console.log("note: the round trips used " + Object.keys(seen).sort().join(" "));
    ok("5r. 60 seeded random inputs (mixed kinds, levels -5 to 22, window logs, with and without checksum and size) round-trip byte for byte", !probs.length, probs.slice(0, 5));
  })();
}

console.log(checks + " checks, " + fails + " failed (source: " + SRC + ")");
console.log(fails ? "ZSTD CHECKS FAILED: " + fails : "ALL ZSTD CHECKS PASS");
process.exit(fails ? 1 : 0);
