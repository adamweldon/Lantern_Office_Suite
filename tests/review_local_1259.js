// review_local_1259.js -- a reviewer's replay for LIBRARY_LOCAL (contracts C1, C2, C3 of
// agent/orders/2026-12-15-reader/PLAN.md section 6 and "The answerer" in spec.md beside it), written 2026-12-15 by a
// reviewer who had not seen the module written. Its inputs are its own: tests/fixtures/review_local_1259/ (books made
// by make_books.py there, the questions in cases.json); nothing of tests/library_local.js's cases is reused, only its
// way of loading the page (JSDOM, the page's ZIM modules, stand-in decoders when the page's own cannot decode).
//
// Usage: node tests/review_local_1259.js [src/lantern.inner.html]   (or LANTERN_SRC=...)
//        add --full (or REVIEW_FULL=1) for all 200 questions through both the reader and the stand-in Kiwix server
//        and 200 lookups in a row; the default runs a representative part in under 3 minutes.
//
// Checks: a "FAIL (A)" line is the module not doing what the contract says (class A). "RECORD (B)" lines are what the
// contract says today where a person would call the result wrong; they never fail the run. Ends
// "ALL LOCAL REVIEW CHECKS PASS" when every class A check passes. REVIEW_PARTS=1,2,... runs only those parts.
// Part 6 compares with 1.24.58 (git origin/lantern-1.24.58, or REVIEW_OLD_SRC=<file>); skipped when neither is there.
//
// Findings on the first run (2026-12-15, the module as integrated that day), class A, each a FAIL below:
//  - x() escapes & < > " but not the characters XML 1.0 cannot carry (C0 controls, U+FFFE, U+FFFF): ONE book whose
//    M/Title holds one makes the catalog unparseable and every book disappears ("the library server has no books");
//    that book's every search answer fails too (its <book><title>), and an article title with one fails its search.
//  - books opened while the first detect() at the earlier default is still waiting (a Kiwix address that is slow to
//    refuse): open()'s detect() goes to Kiwix too, both fail, nothing detects again: ready() stays false with books
//    open (a file page's LIBRARY_STARTER retries; an http page does not).
//  - a book whose file name holds "?" ("what?.zim") or a %XX ("a%41.zim") is listed but never read: route() cuts
//    "raw/what?/content/P" at the "?" (400), and raw() decodes the id once more than suggest/search do (404).
// The reviewer's mends that make it pass (tried on a copy, 9,964 characters): x() also turns
// /[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g into U+FFFD; route() matches raw|content on the address before its "?"
// is cut ([^?]+ for the path) and raw() tries book(id) before book(dc(id)); the onChange listener detects again (at most
// twice running) when a detect leaves the library not ready while books are open and the endpoint is the reader's.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path"), zlib = require("zlib"), cp = require("child_process");
var args = process.argv.slice(2), FULL = args.indexOf("--full") >= 0 || process.env.REVIEW_FULL === "1";
args = args.filter(function (a) { return a !== "--full"; });
var SRC = args[0] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var JS = fs.readFileSync(SRC, "utf8").match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
if (JS.indexOf("// MODULE: LIBRARY_LOCAL - START") < 0) { console.log("LIBRARY_LOCAL is missing from " + SRC); process.exit(1); }
var FX = path.join(__dirname, "fixtures", "review_local_1259");
var BOOKS = JSON.parse(fs.readFileSync(path.join(FX, "books.json"), "utf8"));
var CASES = JSON.parse(fs.readFileSync(path.join(FX, "cases.json"), "utf8"));
var A = "lrv_wiki_en_all_mini_2026-12", B = "lrv_mdwiki_en_all_maxi_2026-12", C = "lrv_handbook_en_all_maxi_2026-12", D = "lrv_old_en_all_maxi_2026-12", EVIL = "lrv_evil";
var NORMAL = [A, B, C, D], EP = "lantern-library:/", KIWIX = "http://127.0.0.1:8081/";
var BYTES = {};
NORMAL.concat([EVIL, "lrv_titles"]).forEach(function (id) { BYTES[id] = fs.readFileSync(path.join(FX, id + ".zim")); });

function P(p) { return String(p).split("/").map(encodeURIComponent).join("/"); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function settle(p) { return Promise.resolve(p).then(function (v) { return { v: v }; }, function (e) { return { e: e || new Error("rejected with nothing") }; }); }
function within(p, ms) { return Promise.race([settle(p), sleep(ms).then(function () { return { hung: true }; })]); }
async function poll(fn, ms) { var t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (fn()) return true; } catch (e) { } await sleep(20); } return false; }
var fails = 0, passes = 0, records = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL (A)", name, info === undefined ? "" : JSON.stringify(info).slice(0, 600)); } }
function rec(name, info) { records++; console.log("RECORD (B)", name, info === undefined ? "" : JSON.stringify(info).slice(0, 600)); }
function note(s) { console.log("  " + s); }
var unhandled = [];
process.on("unhandledRejection", function (e) { unhandled.push(String(e && e.message || e).slice(0, 120)); });

// ---------------------------------------------------------------- the articles, as the stand-in Kiwix serves them
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function page(t, text) {   // make_books.py's html()
  return "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>" + esc(t) + "</title></head><body><div id=\"mw-content-text\">" +
    text.split("\n").map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div></body></html>";
}
var ARTS = {};
Object.keys(BOOKS).forEach(function (id) {
  var b = BOOKS[id], m = ARTS[id] = {};
  b.articles.forEach(function (a) { m[a.path] = { path: a.path, title: a.title, text: a.text, low: (a.title + " " + a.text).toLowerCase() }; });
  if (b.big) {
    var paras = []; for (var i = 0; i < 30000; i++) paras.push("Paragraph " + i + " of the very large article about grain storage; keep grain dry and cool.");
    m[b.big] = { path: b.big, title: b.bigTitle, text: paras.join("\n"), low: "" };
  }
  b.redirects.forEach(function (r) { m[r.path] = { path: r.path, title: r.title, redirect: r.target }; });
});
function resp(status, body, type) {
  return Promise.resolve({ ok: status < 400, status: status, headers: { get: function () { return type; } }, text: function () { return Promise.resolve(body); } });
}
function kiwix(u, K) {
  if (!K.up) return Promise.reject(new TypeError("Failed to fetch"));
  var ids = K.ids || NORMAL, has = function (b) { return ids.indexOf(b) >= 0; }, sp = u.searchParams;
  if (u.pathname === "/catalog/v2/entries") {
    return resp(200, "<?xml version=\"1.0\" encoding=\"UTF-8\"?><feed xmlns=\"http://www.w3.org/2005/Atom\">" + ids.map(function (id) {
      var b = BOOKS[id];
      return "<entry><id>urn:" + id + "</id><title>" + esc(b.title) + "</title><language>eng</language><name>" + esc(b.name) + "</name><flavour>" + b.flavour +
        "</flavour><tags>_ftindex:yes</tags><articleCount>" + b.articles.length + "</articleCount><link type=\"text/html\" href=\"/content/" + id + "\" /></entry>";
    }).join("") + "</feed>", "application/atom+xml");
  }
  if (u.pathname === "/suggest") {
    var sb = sp.get("content"), term = (sp.get("term") || "").toLowerCase(), cnt = +sp.get("count") || 10;
    if (!has(sb)) return resp(200, "[]", "application/json");
    var all = Object.keys(ARTS[sb]).map(function (k) { return ARTS[sb][k]; }).filter(function (a) { return a.title.toLowerCase().indexOf(term) === 0; })
      .sort(function (x, y) { return (x.title.toLowerCase() === term ? 0 : 1) - (y.title.toLowerCase() === term ? 0 : 1) || (x.title < y.title ? -1 : 1); });
    return resp(200, JSON.stringify(all.slice(0, cnt).map(function (a) { return { value: a.title, label: a.title, kind: "path", path: P(a.path) }; })), "application/json");
  }
  if (u.pathname === "/search") {
    var bn = sp.get("books.name");
    if (!has(bn)) return resp(400, "<error>No such book</error>", "application/xml");
    var words = (sp.get("pattern") || "").toLowerCase().split(/\s+/).filter(Boolean);
    var hits = Object.keys(ARTS[bn]).map(function (k) { return ARTS[bn][k]; }).filter(function (a) { return !a.redirect && a.low && words.every(function (w) { return a.low.indexOf(w) >= 0; }); });
    return resp(200, "<?xml version=\"1.0\" encoding=\"UTF-8\"?><rss version=\"2.0\"><channel><title>Search</title>" + hits.slice(0, +sp.get("pageLength") || 25).map(function (a) {
      return "<item><title>" + esc(a.title) + "</title><link>/content/" + bn + "/" + P(a.path) + "</link><description>" + esc(a.text.slice(0, 100)) + "</description><book><title>" + esc(BOOKS[bn].title) + "</title></book></item>";
    }).join("") + "</channel></rss>", "application/rss+xml");
  }
  var m = /^\/raw\/([^\/]+)\/content\/(.+)$/.exec(u.pathname);
  if (m && has(m[1])) {
    var p = m[2].split("/").map(decodeURIComponent).join("/"), a = ARTS[m[1]][p], n = 0;
    while (a && a.redirect && n++ < 10) a = ARTS[m[1]][a.redirect];
    if (a && !a.redirect) return resp(200, page(a.title, a.text), "text/html");
  }
  return resp(404, "not found", "text/html");
}

// ---------------------------------------------------------------- a page (tests/library_local.js's loading)
async function boot(js, o) {
  o = o || {};
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: o.url || "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, log = { all: [], kiwix: [], lib: [], errs: errs };
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  var K = o.kiwix || { up: false };
  w.fetch = function (url, opts) {
    var sig = opts && opts.signal;
    if (sig) return new Promise(function (res, rej) {
      function ab() { var e = new Error("The operation was aborted."); e.name = "AbortError"; rej(e); }
      if (sig.aborted) return ab();
      sig.addEventListener("abort", ab);
      send(url).then(res, rej);
    });
    return send(url);
  };
  function send(url) {
    url = String(url && url.url || url);
    log.all.push(url);
    if (/^lantern-library:/i.test(url)) { log.lib.push(url); return Promise.reject(new TypeError("Failed to fetch")); }
    var u; try { u = new w.URL(url); } catch (e) { return Promise.reject(new TypeError("Failed to fetch")); }
    if (u.port === "8081") {
      log.kiwix.push(url);
      if (K.slow) return sleep(K.slow).then(function () { return kiwix(u, K); });
      return kiwix(u, K);
    }
    if (/\/v1\/models$/.test(url)) return resp(200, JSON.stringify({ data: [{ id: "scripted" }] }), "application/json");
    return Promise.reject(new TypeError("Failed to fetch"));
  }
  await sleep(10);
  w.eval(js);
  if (!o.nowait) {
    await sleep(80);
    await poll(function () { return w.Lantern.library.state.checked; }, 3000);
  }
  return { w: w, L: w.Lantern, log: log, K: K, dom: dom };
}
var decoderNote = "";
function decoders(pg) {
  var w = pg.w, L = pg.L, U8 = w.eval("Uint8Array"), used = [];
  function nb(x) { return Buffer.from(x.buffer, x.byteOffset, x.byteLength); }
  var sample = Buffer.from(new Array(40).join("Lantern reads its library. ")), zok = false, xok = false;
  try { var zo = L.zstd && L.zstd.decode(new U8(zlib.zstdCompressSync(sample))); zok = !!zo && nb(zo).equals(sample); } catch (e) { }
  if (!zok) { L.zstd = L.zstd || {}; L.zstd.decode = function (i) { return new U8(zlib.zstdDecompressSync(nb(i))); }; used.push("zstd"); }
  var xz = cp.spawnSync("python3", ["-c", "import sys,lzma;sys.stdout.buffer.write(lzma.compress(sys.stdin.buffer.read(),format=lzma.FORMAT_XZ))"], { input: sample });
  try { var xo = L.xz && L.xz.decode(new U8(xz.stdout)); xok = !!xo && nb(xo).equals(sample); } catch (e) { }
  if (!xok) {
    L.xz = L.xz || {};
    L.xz.decode = function (i) { var r = cp.spawnSync("python3", ["-c", "import sys,lzma;sys.stdout.buffer.write(lzma.decompress(sys.stdin.buffer.read()))"], { input: nb(i), maxBuffer: 64 << 20 }); return new U8(r.stdout); };
    used.push("xz");
  }
  var line = used.length ? "decoders: stand-in for " + used.join(", ") : "decoders: the page's own";
  if (line !== decoderNote) { decoderNote = line; console.log(line); }
}
// src(pg, id, o): a source for book id; o.name (file name), o.delay (ms per read), o.pull ({down: bool}: reads reject while down)
function src(pg, id, o) {
  o = o || {};
  var s = pg.L.zimSource.fromBytes(o.name || id + ".zim", new (pg.w.eval("Uint8Array"))(BYTES[id]));
  if (o.delay || o.pull || o.count) {
    var r0 = s.read.bind(s);
    s.read = function (off, len) {
      if (o.count) o.count.n++;
      if (o.pull && o.pull.down) return Promise.reject(new Error("the file could not be read"));
      return o.delay ? sleep(o.delay).then(function () { return r0(off, len); }) : r0(off, len);
    };
  }
  return s;
}
async function readerPage(ids, o) {
  var pg = await boot(JS, o);
  decoders(pg);
  var r = await within(pg.L.libraryLocal.open(ids.map(function (id) { return src(pg, id); })), 20000);
  await poll(function () { return pg.L.library.state.checked && pg.L.library.state.endpoint === EP; }, 3000);
  await poll(function () { return pg.L.library.ready(); }, 3000);
  pg.opened = r;
  return pg;
}
function titles(r) { return (r && r.sources || []).map(function (s) { return s.title; }); }
function judge(r, want) {
  var t = titles(r);
  return !t.length ? "none" : want.indexOf(t[0]) >= 0 ? "right" : t.some(function (x) { return want.indexOf(x) >= 0; }) ? "later" : "wrong";
}

var PARTS = (process.env.REVIEW_PARTS || "1,2,3,4,5,6").split(",");
function part(n) { return PARTS.indexOf(String(n)) >= 0; }
(async function () {
  var T0 = Date.now();
  // ============================================================ 1. lookups: the reader against the stand-in Kiwix
  console.log("== 1. lookups");
  var rp = await readerPage(NORMAL, {});
  var L = rp.L, LIB = L.library, ll = L.libraryLocal;
  ok("four books open, no errors", rp.opened.v && rp.opened.v.books.length === 4 && rp.opened.v.errors.length === 0, rp.opened);
  ok("the reader is the endpoint and ready", LIB.endpoint() === EP && LIB.ready(), LIB.state);
  var kp = await boot(JS, { kiwix: { up: true } });
  ok("the stand-in Kiwix is ready", kp.L.library.ready() && kp.L.library.endpoint() === KIWIX, kp.L.library.state);
  var qs = CASES.named.map(function (c) { return c.concat("named"); }).concat(CASES.unnamed.map(function (c) { return c.concat("unnamed"); }));
  if (!FULL) qs = qs.filter(function (c, i) { return i % 4 === 0; });
  if (!part(1)) qs = qs.slice(0, 4);
  var tally = {}, diffs = [], wrongReader = [], captured = [], fx0 = ll.fetchText;
  ll.fetchText = function (url, ms) { var c = { url: String(url) }, p = fx0.apply(this, arguments); captured.push(c); Promise.resolve(p).then(function (v) { c.res = v; }, function () { }); return p; };
  for (var i = 0; i < qs.length; i++) {
    var q = qs[i], rr = await settle(LIB.lookup(q[0])), rk = await settle(kp.L.library.lookup(q[0]));
    var jr = rr.e ? "error" : judge(rr.v, q[1]), jk = rk.e ? "error" : judge(rk.v, q[1]), key = q[3] + "/" + q[2];
    tally[key] = tally[key] || { n: 0, reader: {}, kiwix: {} };
    tally[key].n++; tally[key].reader[jr] = (tally[key].reader[jr] || 0) + 1; tally[key].kiwix[jk] = (tally[key].kiwix[jk] || 0) + 1;
    if (jr === "error") ok("lookup never rejects: " + q[0], false, String(rr.e && rr.e.message));
    if (FULL && q[3] === "named" && jr !== "right") note("named not right: " + q[0] + " | reader " + jr + " " + JSON.stringify(titles(rr.v).slice(0, 3)) + " | kiwix " + jk);
    if (jr === "wrong") wrongReader.push([q[0], titles(rr.v).slice(0, 2), jk]);
    if (jr !== jk) diffs.push([q[3] + "/" + q[2], q[0], "reader " + jr + " " + JSON.stringify(titles(rr.v).slice(0, 2)), "kiwix " + jk + " " + JSON.stringify(titles(rk.v).slice(0, 2))]);
    // every source the reader gives opens again at its own url (the address a person's link reads)
    if (!rr.e && rr.v) for (var s = 0; s < rr.v.sources.length; s++) {
      var su = rr.v.sources[s].url, ro = await settle(ll.fetchText(su, 10000));
      if (ro.e || !/<title>/.test(ro.v)) ok("a source's url opens: " + su, false, ro.e && ro.e.message);
    }
  }
  console.log("questions: " + qs.length + " (" + (FULL ? "all" : "every fourth") + ")");
  Object.keys(tally).sort().forEach(function (k) { note(k + " n=" + tally[k].n + " reader " + JSON.stringify(tally[k].reader) + " kiwix " + JSON.stringify(tally[k].kiwix)); });
  note("differ (" + diffs.length + "):"); diffs.forEach(function (d) { note("  " + d.join(" | ")); });
  note("reader WRONG first (" + wrongReader.length + "):"); wrongReader.forEach(function (d) { note("  " + JSON.stringify(d)); });
  var named = Object.keys(tally).filter(function (k) { return /^named/.test(k); }).reduce(function (a, k) { return a + (tally[k].reader.right || 0); }, 0);
  var namedN = Object.keys(tally).filter(function (k) { return /^named/.test(k); }).reduce(function (a, k) { return a + tally[k].n; }, 0);
  note("named: reader right first " + named + " of " + namedN);
  ll.fetchText = fx0;

  console.log("lookups took " + Math.round((Date.now() - T0) / 1000) + " s");

  // ============================================================ 2. addresses
  if (part(2)) {
  console.log("== 2. addresses");
  // 2a. the engine's own: replay every address the engine sent through the reader during part 1
  var bad400 = [], kinds = {}, differ = 0;
  for (var c1 = 0; c1 < captured.length; c1++) {
    var u1 = captured[c1].url, k1 = /^lantern-library:\/(catalog|suggest|search|raw)/.exec(u1), again = await settle(ll.fetchText(u1, 10000));
    var st1 = again.e ? String(again.e.message) : "ok";
    kinds[(k1 ? k1[1] : "?") + " " + st1] = (kinds[(k1 ? k1[1] : "?") + " " + st1] || 0) + 1;
    if (/400/.test(st1)) bad400.push(u1);
    if (captured[c1].res !== undefined && again.v !== captured[c1].res) differ++;
  }
  note("engine's own addresses replayed: " + captured.length + " " + JSON.stringify(kinds));
  ok("no address the engine built is answered 400", bad400.length === 0, bad400.slice(0, 5));
  ok("the same address answers the same twice", differ === 0, differ);
  // 2b. odd addresses: [url (after EP), expect: "ok" | 404 | 400 | "ok|404" ..., test of the text]
  function has(t) { return function (s) { return s.indexOf(t) >= 0; }; }
  function sugHas(v) { return function (s) { try { return JSON.parse(s).some(function (x) { return x.value === v; }); } catch (e) { return false; } }; }
  function rssHas(v) { return function (s) { var d = new rp.w.DOMParser().parseFromString(s, "application/xml"); return Array.prototype.some.call(d.getElementsByTagName("title"), function (t) { return t.textContent === v; }); }; }
  function titleIs(v) { return function (s) { var d = new rp.w.DOMParser().parseFromString(s, "text/html"); return d.title === v; }; }
  var ODD = [
    ["catalog/v2/entries?count=200", "ok", has("<entry>")], ["catalog/v2/entries", "ok", has("</feed>")],
    ["Catalog/v2/entries", "400|404"], ["catalog/v2/entries/", "ok"],
    ["suggest?content=" + A + "&term=c%2B%2B&count=5", "ok", sugHas("C++")], ["suggest?content=" + A + "&term=c++&count=5", "ok"],
    ["suggest?content=" + A + "&term=100%25&count=5", "ok", sugHas("100% renewable energy")], ["suggest?content=" + A + "&term=%&count=5", "ok|400"],
    ["suggest?content=" + A + "&term=%E0%A4%A&count=5", "ok|400"],
    ["suggest?content=" + A + "&term=at%26t&count=5", "ok", sugHas("AT&T")], ["suggest?content=" + A + "&term=AT&T&count=5", "ok"],
    ["suggest?content=" + A + "&term=c%23&count=5", "ok", sugHas("C#")], ["suggest?content=" + A + "&term=ac%2Fdc&count=5", "ok", sugHas("AC/DC")],
    ["suggest?content=" + A + "&term=ohm's%20law&count=5", "ok", sugHas("Ohm's law")], ["suggest?content=" + A + "&term=%22weird&count=5", "ok", sugHas("\"Weird Al\" Yankovic")],
    ["suggest?content=" + A + "&term=z%C3%BCrich&count=5", "ok", sugHas("Z\u00fcrich")], ["suggest?content=" + A + "&term=ZURICH&count=5", "ok", sugHas("Zurich")],
    ["suggest?content=" + A + "&term=the&count=5", "ok", sugHas("The")], ["suggest?content=" + A + "&term=list%20of%20the%20very&count=5", "ok", has("List of the very long")],
    ["suggest?content=" + A + "&term=&count=5", "400|ok"], ["suggest?content=" + A + "&count=5", "400"], ["suggest?term=ohm&count=5", "400"],
    ["suggest?content=" + A + "&term=ohm&count=0", "ok"], ["suggest?content=" + A + "&term=ohm&count=-1", "ok"], ["suggest?content=" + A + "&term=ohm&count=1e9", "ok"],
    ["suggest?content=" + A + "&term=ohm&count=abc", "ok"], ["suggest?content=" + B + "&content=" + A + "&term=malaria", "ok", sugHas("Malaria")],
    ["suggest?content=nobook&term=x", "404"], ["suggest?content=my%20book&term=x", "404"],
    ["search?books.name=" + A + "&pattern=ohm+law&format=xml&pageLength=5", "ok", rssHas("Ohm's law")],
    ["search?books.name=" + A + "&pattern=ohm%20law&format=xml&pageLength=0", "ok"], ["search?books.name=" + A + "&pattern=ohm&format=xml&pageLength=-3", "ok"],
    ["search?books.name=nobook&pattern=x", "404"], ["search?books.name=" + A + "&pattern=", "400"], ["search?books.name=" + A + "&pattern=%20%20", "400"],
    ["search?books.name=" + A + "&pattern=c%2B%2B", "ok"], ["search?books.name=" + A + "&pattern=%", "ok|400"],
    ["raw/" + A + "/content/Ohm's_law", "ok", titleIs("Ohm's law")], ["raw/" + A + "/content/Ohm%27s_law", "ok", titleIs("Ohm's law")],
    ["raw/" + A + "/content/AT%26T", "ok", titleIs("AT&T")], ["raw/" + A + "/content/AT&T", "ok", titleIs("AT&T")],
    ["raw/" + A + "/content/C%2B%2B", "ok", titleIs("C++")], ["raw/" + A + "/content/C++", "ok", titleIs("C++")],
    ["raw/" + A + "/content/C%23", "ok", titleIs("C#")], ["raw/" + A + "/content/AC/DC", "ok", titleIs("AC/DC")], ["raw/" + A + "/content/AC%2FDC", "ok", titleIs("AC/DC")],
    ["raw/" + A + "/content/100%25_renewable_energy", "ok", titleIs("100% renewable energy")], ["raw/" + A + "/content/100%_renewable_energy", "ok|404"],
    ["raw/" + A + "/content/%22Weird_Al%22_Yankovic", "ok", titleIs("\"Weird Al\" Yankovic")], ["raw/" + A + "/content/What%3F_(film)", "ok", titleIs("What? (film)")],
    ["raw/" + A + "/content/Who_Are_You%3F", "ok", titleIs("Who Are You?")], ["raw/" + A + "/content/Z%C3%BCrich", "ok", titleIs("Z\u00fcrich")],
    ["raw/" + A + "/content/Zurich", "ok", titleIs("Z\u00fcrich")], ["raw/" + A + "/content/Everest", "ok", titleIs("Mount Everest")],
    ["raw/" + A + "/content/Chain_one", "ok", titleIs("Gold")], ["raw/" + A + "/content/" + P("List of the very long titles that an encyclopedia may give to one article about the rivers, lakes, mountains, deserts and forests of a country, written out in full so that the title passes two hundred and fifty bytes and a reader must read on to the end of the entry, which is a long way off".replace(/ /g, "_")), "ok", has("very long title")],
    ["raw/" + A + "/content/", "400|404"], ["raw/" + A + "/content/../M/Title", "404"], ["raw/" + A + "/content/Kenya/", "404|ok"],
    ["raw/" + A + "/content/Ohm%2527s_law", "404"], ["raw/" + A + "/content/M/Title", "404"], ["raw/" + A + "/content/M/Counter", "404"], ["raw/" + A + "/content/Counter", "404"],
    ["raw/" + A + "/content/X/fulltext/xapian", "404"], ["raw/" + A + "/content/X/title/xapian", "404"], ["raw/" + D + "/content/M/Title", "404"], ["raw/" + D + "/content/Title", "404"],
    ["raw/nobook/content/Kenya", "404"], ["raw/" + A + "/content/Kenya?x=1&y", "ok", titleIs("Kenya")], ["content/" + A + "/Kenya", "ok", titleIs("Kenya")],
    ["raw/" + A + "/content/Kenya#History", "ok|404"], ["raw/" + encodeURIComponent(A) + "/content/Kenya", "ok"], ["raw/" + A + "/Kenya", "400|404"],
    ["raw/" + D + "/content/Wrought_iron", "ok", titleIs("Iron")], ["raw/" + A + "/content/I/pixel.png", "ok|404"], ["raw/" + D + "/content/pixel.png", "404|ok"],
    ["nonsense", "400"], ["", "400"], ["/catalog/v2/entries", "ok|400"], ["suggest/?content=" + A + "&term=x", "400|ok"]];
  var oddN = 0;
  for (var o1 = 0; o1 < ODD.length; o1++) {
    var od = ODD[o1], url = EP + od[0], sync = null, p1;
    try { p1 = ll.fetchText(url, 5000); } catch (e) { sync = e; }
    if (sync) { ok("never throws: " + od[0], false, String(sync)); continue; }
    var got = await within(p1, 15000), st = got.hung ? "hung" : got.e ? (/library answered (\d+)/.exec(String(got.e.message)) || [0, "other:" + got.e.message])[1] : "ok";
    oddN++;
    var want = String(od[1]).split("|");
    ok("address " + od[0].slice(0, 90) + " -> " + od[1], want.indexOf(st) >= 0 && (st !== "ok" || !od[2] || od[2](got.v)), { got: st, text: got.v ? String(got.v).slice(0, 160) : undefined });
    if (st !== "ok" && got.e && !(got.e instanceof rp.w.Error || got.e instanceof Error)) ok("rejects with an Error: " + od[0], false, typeof got.e);
    if (FULL && st === "ok" && /count=|pageLength=/.test(od[0])) note(od[0] + " -> " + (/^\[/.test(got.v) ? JSON.parse(got.v).length + " items" : (got.v.match(/<item>/g) || []).length + " items"));
    if (FULL && /pixel/.test(od[0])) note(od[0] + " -> " + st + (got.v ? " " + got.v.length + " chars, starts " + JSON.stringify(got.v.slice(0, 8)) : ""));
  }
  var c1e9 = await settle(ll.fetchText(EP + "suggest?content=" + A + "&term=s&count=1e9", 5000));
  if (!c1e9.e && JSON.parse(c1e9.v).length < 5) rec("count=1e9 is read by parseInt as 1 (kiwix-serve and the default give more); harmless for the engine, which sends count=5", JSON.parse(c1e9.v).length);
  // other ways in: not a string, another scheme, upper case
  var others = [[null, "400"], [undefined, "400"], [123, "400"], [{}, "400"], ["http://127.0.0.1:8081/catalog/v2/entries", "400"],
    ["Lantern-Library:/catalog/v2/entries", "ok"], ["LANTERN-LIBRARY:/suggest?content=" + A + "&term=kenya", "ok"], ["lantern-library://x", "400"], ["lantern-library:", "400"]];
  for (var o2 = 0; o2 < others.length; o2++) {
    var thr = null, p2; try { p2 = ll.fetchText(others[o2][0], 3000); } catch (e) { thr = e; }
    var g2 = thr ? { e: thr } : await within(p2, 6000), s2 = thr ? "threw" : g2.hung ? "hung" : g2.e ? (/library answered (\d+)/.exec(String(g2.e.message)) || [0, "other"])[1] : "ok";
    ok("fetchText(" + JSON.stringify(others[o2][0]) + ") -> " + others[o2][1], s2 === others[o2][1], s2);
  }
  ok("answers() is true only for the reader's addresses", ll.answers("lantern-library:/x") && ll.answers("LANTERN-LIBRARY:/x") && !ll.answers("http://127.0.0.1:8081/") &&
    !ll.answers("lantern-library") && !ll.answers(null) && !ll.answers({ toString: function () { return EP; } }), "");
  // the 3 MB article
  var tb = Date.now(), big = await within(ll.fetchText(EP + "raw/" + D + "/content/" + P(BOOKS[D].big), 10000), 20000);
  ok("a 3 MB article is read whole in time", big.v && big.v.length > 2500000 && /Paragraph 29999 /.test(big.v), big.e ? String(big.e.message) : big.hung ? "hung" : big.v.length);
  note("3 MB article: " + (big.v ? big.v.length : 0) + " characters in " + (Date.now() - tb) + " ms");
  note("odd addresses tried: " + oddN + " + " + others.length);

  // ============================================================ 3. what it writes reads back
  }
  if (part(3)) {
  console.log("== 3. XML and JSON");
  var ep3 = await boot(JS, {}); decoders(ep3);
  var ep3b = await boot(JS, {}); decoders(ep3b);
  await ep3b.L.libraryLocal.open([src(ep3b, A), src(ep3b, C, { name: "a<b>&\"c'd ]]>.zim" })]);
  await poll(function () { return ep3b.L.library.ready(); }, 3000); await sleep(200);
  ok("a book id with < > & \" ' ]]> reads back exactly from the catalog", ep3b.L.library.state.books.some(function (b) { return b.id === "a<b>&\"c'd ]]>"; }), ep3b.L.library.state.books.map(function (b) { return b.id; }));
  var lr3 = await settle(ep3b.L.library.lookup("How is compost made?"));
  ok("... and is read by a lookup", lr3.v && titles(lr3.v)[0] === "Compost", lr3.e ? lr3.e.message : titles(lr3.v));
  var o3 = await within(ep3.L.libraryLocal.open([src(ep3, EVIL), src(ep3, A), src(ep3, C)]), 20000);
  await poll(function () { return ep3.L.library.state.endpoint === EP && ep3.L.library.state.checked; }, 3000); await sleep(200);
  var bk3 = ep3.L.library.state.books;
  function xmlSafe(s) { return String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, ""); }
  ok("a book whose metadata holds characters XML cannot carry does not hide the others: the catalog lists 3 books", bk3.length === 3, { books: bk3.map(function (b) { return b.id; }), error: ep3.L.library.state.error, opened: o3.v && o3.v.books.length });
  var evilRow = bk3.filter(function (b) { return b.id === EVIL; })[0];
  ok("the evil book's title reads back (characters XML cannot carry dropped or replaced, nothing else changed)", evilRow && (evilRow.title === xmlSafe(BOOKS[EVIL].title) || evilRow.title.replace(/\ufffd/g, "") === xmlSafe(BOOKS[EVIL].title)), evilRow && evilRow.title);
  var ll3 = ep3.L.libraryLocal;
  var sr0 = await settle(ll3.fetchText(EP + "search?books.name=" + EVIL + "&pattern=plain&format=xml&pageLength=10", 5000));
  var d0 = sr0.v ? new ep3.w.DOMParser().parseFromString(sr0.v, "application/xml") : null;
  ok("a search of the book with the odd metadata parses (its <book><title> is the book's title)", d0 && !d0.getElementsByTagName("parsererror").length && d0.getElementsByTagName("item").length === 1, sr0.v && sr0.v.slice(0, 300));
  // the odd titles in a book whose metadata is plain
  var ep3t = await boot(JS, {}); decoders(ep3t);
  await ep3t.L.libraryLocal.open([src(ep3t, "lrv_titles")]); await poll(function () { return ep3t.L.library.ready(); }, 3000);
  ll3 = ep3t.L.libraryLocal; ep3 = ep3t; var EV = "lrv_titles";
  for (var e3 = 0; e3 < BOOKS[EVIL].articles.length; e3++) {
    var at = BOOKS[EVIL].articles[e3], term = at.title.split(" ")[0];
    var sg = await settle(ll3.fetchText(EP + "suggest?content=" + EV + "&term=" + encodeURIComponent(at.title) + "&count=5", 5000));
    var sv = []; try { sv = JSON.parse(sg.v); } catch (e) { }
    ok("suggest JSON gives the title exactly: " + JSON.stringify(at.title), sv.some(function (x) { return x.value === at.title; }), sg.e ? String(sg.e.message) : sg.v);
    var sr = await settle(ll3.fetchText(EP + "search?books.name=" + EV + "&pattern=" + encodeURIComponent(term) + "&format=xml&pageLength=10", 5000));
    var dd = sr.v ? new ep3.w.DOMParser().parseFromString(sr.v, "application/xml") : null, perr = dd && dd.getElementsByTagName("parsererror").length;
    var its = dd ? Array.prototype.map.call(dd.getElementsByTagName("item"), function (it) { return it.getElementsByTagName("title")[0].textContent; }) : [];
    ok("search RSS parses and gives the title (XML-safe form): " + JSON.stringify(at.title), !perr && its.indexOf(xmlSafe(at.title)) >= 0 || its.some(function (t) { return t.replace(/\ufffd/g, "") === xmlSafe(at.title); }), { perr: perr, items: its, text: sr.v && sr.v.slice(0, 200) });
  }
  // lone surrogates and U+FFFE through JSON and XML escaping (the reader's own writers, not a ZIM)
  var lone = await settle(ll3.fetchText(EP + "suggest?content=" + EV + "&term=%ED%A0%80&count=5", 5000));
  ok("a term that is a lone surrogate's bytes does not throw", !lone.e || /400|404/.test(lone.e.message), lone.e && lone.e.message);

  // ============================================================ 4. C2: the address after each order of events
  }
  if (part(4)) {
  console.log("== 4. C2");
  async function detects(pg, n) { var out = []; for (var i = 0; i < n; i++) { await pg.L.library.detect(); out.push(pg.L.library.ready() ? pg.L.library.endpoint() : "-"); } return out; }
  // 4a. Kiwix answering, books opened: Kiwix stays first
  var p4 = await boot(JS, { kiwix: { up: true } }); decoders(p4);
  await p4.L.libraryLocal.open([src(p4, A)]); await sleep(150); await p4.L.library.detect();
  ok("Kiwix answering: it stays the endpoint with a book open", p4.L.library.endpoint() === KIWIX && p4.L.library.ready(), p4.L.library.state.endpoint);
  var kq = p4.log.kiwix.length; await p4.L.library.lookup("What is the capital of Kenya?");
  ok("Kiwix answering: a lookup asks Kiwix", p4.log.kiwix.length > kq, p4.log.kiwix.length - kq);
  // 4b. Kiwix stops: at most two detect() bring the reader in
  p4.K.up = false;
  var d4 = await detects(p4, 2);
  ok("Kiwix stops: the reader is in after at most two detect()", d4[1] === EP, d4);
  // 4c. Kiwix answers again
  p4.K.up = true;
  var d4c = await detects(p4, 3);
  // round2.md m7 change 4 (was a B record): standing in for a failed default, the reader asks its catalog every 5 s; when it answers, Kiwix is used again.
  // The page's own clock runs (no fake timers): the test waits for the 5-second ask, at most 7 s.
  var back4c = d4c[2] === KIWIX || await poll(function () { return p4.L.library.ready() && p4.L.library.endpoint() === KIWIX; }, 7000);
  ok("Kiwix answers again while a book is open: within one 5-second ask (round2.md m7, 4) Kiwix is the endpoint again", back4c, { detects: d4c, now: p4.L.library.endpoint(), ready: p4.L.library.ready() });
  // the same after one slow catalog answer at page open (the starter's kiwix-serve still starting)
  var p4s = await boot(JS, { kiwix: { up: true, slow: 5600 }, nowait: true }); decoders(p4s);
  await sleep(300); await p4s.L.libraryLocal.open([src(p4s, A)]);
  await sleep(6500); p4s.K.slow = 0; var d4s = await detects(p4s, 3);
  // round2.md m7 change 4 (was a B record): "and when the page gets focus again": a focus event asks the failed default at once
  var back4s = d4s[2] === KIWIX;
  if (!back4s) { p4s.w.dispatchEvent(new p4s.w.Event("focus")); back4s = await poll(function () { return p4s.L.library.ready() && p4s.L.library.endpoint() === KIWIX; }, 2000); }
  ok("one slow first answer (5.6 s > the 5 s catalog limit), then Kiwix quick: the page getting focus asks again and Kiwix is the endpoint (round2.md m7, 4)", back4s, { detects: d4s, now: p4s.L.library.endpoint(), ready: p4s.L.library.ready() });
  // 4d. books opened before the first detect at Kiwix has failed (Kiwix not running, slow to refuse)
  var p4r = await boot(JS, { kiwix: { up: false, slow: 1500 }, nowait: true }); decoders(p4r);
  await sleep(200); await p4r.L.libraryLocal.open([src(p4r, A)]);
  await sleep(3500);
  ok("books opened while the first detect() at a dead Kiwix is still waiting: the reader is in once both have settled (C2: open() leads to a detect() that finds the books)", p4r.L.library.ready() && p4r.L.library.state.endpoint === EP,
    { ready: p4r.L.library.ready(), endpoint: p4r.L.library.endpoint(), stateEndpoint: p4r.L.library.state.endpoint, error: p4r.L.library.state.error });
  // 4e. a typed address set, then removed
  var p4t = await readerPage([A], {});
  await p4t.L.library.setEndpoint("http://127.0.0.1:9999");
  ok("a typed address wins over the reader", p4t.L.library.endpoint() === "http://127.0.0.1:9999/" && !p4t.L.library.ready(), p4t.L.library.endpoint());
  await p4t.L.library.setEndpoint("");
  var d4t = [p4t.L.library.ready() ? p4t.L.library.endpoint() : "-"].concat(await detects(p4t, 1));
  ok("typed address removed: the reader is back within two detect()", d4t.indexOf(EP) >= 0, d4t);
  // 4f. close one, close all, close an unknown id, open twice, onChange
  var seen4 = []; p4t.L.libraryLocal.onChange(function (b) { seen4.push(b.length); });
  await p4t.L.libraryLocal.open([src(p4t, C)]); await sleep(150);
  ok("two books: the catalog lists two", p4t.L.library.state.books.length === 2, p4t.L.library.state.books.length);
  await p4t.L.libraryLocal.open([src(p4t, C)]); await sleep(150);
  ok("the same file opened twice is one book", p4t.L.libraryLocal.books().length === 2 && p4t.L.library.state.books.length === 2, p4t.L.libraryLocal.books().map(function (b) { return b.id; }));
  p4t.L.libraryLocal.close("no such book"); p4t.L.libraryLocal.close(C); await sleep(150);
  ok("close(one): one book left, the catalog says so", p4t.L.libraryLocal.books().length === 1 && p4t.L.library.state.books.length === 1, p4t.L.library.state.books.length);
  p4t.L.libraryLocal.close(); await sleep(150);
  ok("close(): no book, not ready, Kiwix's address again", p4t.L.libraryLocal.books().length === 0 && !p4t.L.library.ready() && p4t.L.library.endpoint() === KIWIX, p4t.L.library.endpoint());
  ok("onChange told of each change", seen4.length >= 3, seen4);
  var fr = await settle(p4t.L.libraryLocal.fetchText(EP + "raw/" + A + "/content/Kenya", 3000));
  ok("after close(), the closed book's address is 404", fr.e && /404/.test(fr.e.message), fr.e ? fr.e.message : "resolved");
  // 4g. a bad file among good ones, two sources with the same id, a file with no name
  var U8 = p4t.w.eval("Uint8Array"), junk = p4t.L.zimSource.fromBytes("junk.zim", new U8(4096)), empty = p4t.L.zimSource.fromBytes("empty.zim", new U8(0));
  var trunc = p4t.L.zimSource.fromBytes("cut.zim", new U8(BYTES[A].subarray(0, 5000)));
  var og = await within(p4t.L.libraryLocal.open([junk, src(p4t, A), empty, trunc, src(p4t, B, { name: "same.zim" }), src(p4t, C, { name: "same.zim" })]), 20000);
  // round2.md m7 change 5: two files with the same id in one open(): the one not kept gets an errors row too (3 bad files + 1 = 4 rows)
  ok("bad files among good: the good open, each bad one is an error row {name, message}, and one more for the same-id file not kept", og.v && og.v.books.length >= 2 && og.v.errors.length === 4 &&
    og.v.errors.every(function (e) { return typeof e.name === "string" && typeof e.message === "string" && e.message; }), og.v ? og.v.errors : og.e || "hung");
  var dupRow = og.v ? og.v.errors.filter(function (e) { return e.name === "same.zim"; }) : [];
  ok("round2.md m7, 5: the extra row names the file (same.zim) and says the other file of that id was kept", dupRow.length === 1 && /same/i.test(dupRow[0].message) && /kept|instead|other|already/i.test(dupRow[0].message), og.v ? og.v.errors : "none");
  var same = p4t.L.libraryLocal.books().filter(function (b) { return b.id === "same"; });
  ok("two files with the same id: one book of that id", same.length === 1, same.length);
  // round2.md m7, 5 (was a B record): open() reports the id once among its books
  ok("two files with the same id in one open(): open() reports that id once among the books opened", og.v && og.v.books.filter(function (b) { return b.id === "same"; }).length === 1, og.v && og.v.books.map(function (b) { return b.id; }));
  // 4h. open while a lookup is in flight
  var p4l = await readerPage([A], {}), lk = p4l.L.library.lookup("What is the capital of Kenya?");
  await p4l.L.libraryLocal.open([src(p4l, C)]);
  var lr = await within(lk, 15000);
  ok("a lookup in flight while a book is opened still settles with its sources", lr.v && lr.v.sources.length > 0, lr.hung ? "hung" : lr.e ? lr.e.message : titles(lr.v));
  // 4i. odd file names as book ids: the engine reads the book by its id
  var NAMES = ["my book.zim", "x#y.zim", "\u00dcn\u00efc\u00f6de.zim", "UPPER.ZIM", "a&b.zim", "what?.zim", "a%41.zim", "part.zimaa"];
  for (var n4 = 0; n4 < NAMES.length; n4++) {
    var pn = await boot(JS, {}); decoders(pn);
    await pn.L.libraryLocal.open([src(pn, C, { name: NAMES[n4] })]);
    await poll(function () { return pn.L.library.ready(); }, 3000);
    var lr4 = await settle(pn.L.library.lookup("How is compost made?"));
    var idn = pn.L.libraryLocal.books().map(function (b) { return b.id; })[0];
    ok("a book from the file " + JSON.stringify(NAMES[n4]) + " (id " + JSON.stringify(idn) + ") is read by a lookup", lr4.v && titles(lr4.v)[0] === "Compost", lr4.e ? lr4.e.message : titles(lr4.v));
    pn.dom.window.close();
  }

  // ============================================================ 5. time limits and load
  }
  if (part(5)) {
  console.log("== 5. time limits and load");
  var p5 = await boot(JS, {}); decoders(p5);
  var pull = { down: false }, cnt = { n: 0 };
  await p5.L.libraryLocal.open([src(p5, A, { pull: pull, count: cnt }), src(p5, D, { delay: 0 })]);
  await poll(function () { return p5.L.library.ready(); }, 3000);
  // slow reads: open a slow copy of C and ask with a short ms
  var slowSrc = src(p5, C, { delay: 300, name: "slow.zim" }); await p5.L.libraryLocal.open([slowSrc]);
  var t5 = Date.now(), sl = await within(p5.L.libraryLocal.fetchText(EP + "raw/slow/content/Compost", 150), 5000), took = Date.now() - t5;
  ok("ms honoured while a slow read is in flight: AbortError near 150 ms", sl.e && sl.e.name === "AbortError" && took < 290, { took: took, e: sl.e && [sl.e.name, sl.e.message], hung: sl.hung });
  p5.L.libraryLocal.close("slow"); await sleep(100);
  if (FULL) {   // how long a lookup takes when every read of the file takes 20 ms (a slow card or network share)
    var p5d = await boot(JS, {}); decoders(p5d); var cd = { n: 0 };
    await p5d.L.libraryLocal.open([src(p5d, A, { delay: 20, count: cd })]); await poll(function () { return p5d.L.library.ready(); }, 5000);
    var td = Date.now(), ld = await within(p5d.L.library.lookup("What is the capital of Fiji?"), 120000);
    note("a lookup with 20 ms a read: " + (Date.now() - td) + " ms, " + cd.n + " reads, first source " + (ld.v ? titles(ld.v)[0] : ld.hung ? "hung" : "error"));
    p5d.dom.window.close();
  }
  // the stick pulled out midway, then back
  var before = await settle(p5.L.libraryLocal.fetchText(EP + "raw/" + A + "/content/Kenya", 5000));
  pull.down = true;
  var during = await within(p5.L.libraryLocal.fetchText(EP + "raw/" + A + "/content/Ghana_never_cached_x", 5000), 8000);
  var during2 = await within(p5.L.libraryLocal.fetchText(EP + "raw/" + A + "/content/Tonga", 5000), 8000);
  var dl = await within(p5.L.library.lookup("What is the capital of Fiji?"), 15000);
  ok("stick pulled: reads reject plainly (no hang), a lookup still settles", !during.hung && !during2.hung && !!(during2.e) && !dl.hung && !dl.e, { d: during.e && during.e.message, d2: during2.e && during2.e.message, lookup: dl.hung ? "hung" : dl.e ? dl.e.message : titles(dl.v) });
  pull.down = false;
  var after = await within(p5.L.libraryLocal.fetchText(EP + "raw/" + A + "/content/Tonga", 5000), 8000);
  var al = await within(p5.L.library.lookup("What is the capital of Fiji?"), 15000);
  ok("stick back: the same reads work again", before.v && after.v && /Tonga/.test(after.v) && al.v && titles(al.v)[0] === "Fiji", { after: after.e && after.e.message, lookup: al.v && titles(al.v) });
  // 20 at once
  var QS20 = CASES.named.slice(0, 20).map(function (c) { return c[0]; });
  var seq = []; for (var q5 = 0; q5 < QS20.length; q5++) seq.push(titles(await p5.L.library.lookup(QS20[q5]))[0]);
  var par = await within(Promise.all(QS20.map(function (q) { return p5.L.library.lookup(q); })), 60000);
  ok("20 lookups at once all settle with the same first sources as one by one", par.v && par.v.every(function (r, i) { return titles(r)[0] === seq[i]; }), par.hung ? "hung" : par.e ? par.e.message : par.v.map(function (r, i) { return [titles(r)[0], seq[i]]; }).filter(function (x) { return x[0] !== x[1]; }));
  // many in a row: memory and reads
  // (the old book holds the 3 MB article: one read of it parsed in JSDOM keeps about 110 MB whoever answers it, Kiwix
  // too -- the engine's parse in JSDOM, not the reader -- so it is closed here and the reader's own reads of it are
  // measured below without a parse)
  p5.L.libraryLocal.close(D); await sleep(100);
  var nRow = FULL ? 200 : 60, all = CASES.named.concat(CASES.unnamed);
  if (global.gc) global.gc();
  var h0 = process.memoryUsage().heapUsed, r0 = cnt.n, hm = [];
  for (var q6 = 0; q6 < nRow; q6++) {
    await p5.L.library.lookup(all[q6 % all.length][0]);
    if (q6 % 50 === 49) { if (global.gc) global.gc(); hm.push(Math.round((process.memoryUsage().heapUsed - h0) / 1048576)); }
  }
  if (global.gc) global.gc();
  var grow = (process.memoryUsage().heapUsed - h0) / 1048576;
  note(nRow + " lookups in a row: heap " + (grow >= 0 ? "+" : "") + grow.toFixed(1) + " MB (" + (global.gc ? "after gc" : "no gc: node --expose-gc for a firm number") + ", by 50: " + JSON.stringify(hm) + "), source reads of the encyclopedia " + (cnt.n - r0) + " (" + Math.round((cnt.n - r0) / nRow) + " a lookup)");
  ok(nRow + " lookups in a row do not grow the heap past 100 MB", grow < 100, grow);
  await p5.L.libraryLocal.open([src(p5, D)]); await sleep(100);
  if (global.gc) global.gc();
  var hb = process.memoryUsage().heapUsed;
  for (var q7 = 0; q7 < (FULL ? 30 : 10); q7++) await p5.L.libraryLocal.fetchText(EP + "raw/" + D + "/content/" + P(BOOKS[D].big), 10000);
  if (global.gc) global.gc();
  var gb = (process.memoryUsage().heapUsed - hb) / 1048576;
  note((FULL ? 30 : 10) + " reads of the 3 MB article (no parse): heap " + gb.toFixed(1) + " MB");
  ok("reading the 3 MB article again and again does not grow the heap past 100 MB", gb < 100, gb);

  // ============================================================ 6. no book open: nothing differs from before
  }
  if (part(6)) {
  console.log("== 6. no book open, Kiwix answering: the requests and sources of the source under test and of 1.24.58");
  var OLD = process.env.REVIEW_OLD_SRC || "";
  if (!OLD) { try { OLD = cp.execSync("git -C " + JSON.stringify(path.join(__dirname, "..")) + " show origin/lantern-1.24.58:src/lantern.inner.html", { maxBuffer: 64 << 20 }).toString(); } catch (e) { OLD = ""; } }
  else OLD = fs.readFileSync(OLD, "utf8");
  if (!OLD) note("1.24.58 is not reachable (git origin/lantern-1.24.58 or REVIEW_OLD_SRC): part 6 skipped");
  else {
    var OJS = OLD.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
    var Q6 = CASES.named.filter(function (c, i) { return i % 5 === 0; }).concat(CASES.unnamed.filter(function (c, i) { return i % 5 === 0; })).map(function (c) { return c[0]; }).slice(0, FULL ? 40 : 16);
    async function run6(js, slow) {
      var pg = await boot(js, { kiwix: { up: true } }); await pg.L.library.detect();
      var out = [];
      for (var i = 0; i < Q6.length; i++) { var r = await pg.L.library.lookup(Q6[i]); out.push((r && r.sources || []).map(function (s) { return [s.title, s.url, s.text.length]; })); }
      pg.dom.window.close();
      return { req: pg.log.kiwix, src: out };
    }
    var nw = await run6(JS), od6 = await run6(OJS);
    note("1.24.58 and this source: " + od6.req.length + " and " + nw.req.length + " requests to Kiwix for " + Q6.length + " questions");
    var firstDiff = -1; for (var r6 = 0; r6 < Math.max(nw.req.length, od6.req.length); r6++) if (nw.req[r6] !== od6.req[r6]) { firstDiff = r6; break; }
    ok("no book open: the requests to Kiwix are the same, address for address and in order (" + nw.req.length + ")", firstDiff < 0, firstDiff < 0 ? "" : [firstDiff, nw.req[firstDiff], od6.req[firstDiff]]);
    ok("no book open: the sources are the same for " + Q6.length + " questions", JSON.stringify(nw.src) === JSON.stringify(od6.src), "");
    var pl = await boot(JS, {}), po = await boot(OJS, {});
    ok("no book open, no Kiwix: the same requests at page open", JSON.stringify(pl.log.kiwix) === JSON.stringify(po.log.kiwix) && pl.L.library.ready() === po.L.library.ready(), [pl.log.kiwix, po.log.kiwix]);
  }

  }
  console.log("unhandled rejections: " + unhandled.length + (unhandled.length ? " " + JSON.stringify(unhandled.slice(0, 5)) : ""));
  ok("no unhandled rejection", unhandled.length === 0, unhandled.slice(0, 5));
  console.log("time " + Math.round((Date.now() - T0) / 1000) + " s; passes " + passes + ", fails " + fails + ", records (B) " + records);
  if (fails) { console.log("LOCAL REVIEW: " + fails + " check(s) FAIL"); process.exit(1); }
  console.log("ALL LOCAL REVIEW CHECKS PASS");
  process.exit(0);
})().catch(function (e) { console.log("CRASH", e && e.stack || e); process.exit(2); });
