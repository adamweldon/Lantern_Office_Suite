// library_prefetch.js -- acceptance test for order l1 (LIBRARY_PREFETCH): the library's requests sent ahead and side
// by side, a repeated address asked once in a lookup, and nothing that is found changed. Adam's line of 2026-12-09
// on the speed of the library; agent/orders/2026-12-13-prompt-library-music/s2-library.md. Written by the lead
// before any module code (the stand-in Kiwix is the sub-lead's); checks 2, 3 and 5 fail on the untouched 1.24.56.
//   The stand-in answers every request DELAY ms late from a fixed table; with FAIL on, every address whose hash
//   divides by 11 answers 500. The kept record (tests/fixtures/library_prefetch_baseline.json) is made from the
//   untouched source: `LANTERN_SRC=<1.24.56 source> node tests/library_prefetch.js --record`.
//   1. what a lookup returns (sources, more, prompt, morePrompt, query, book, detail) is 1.24.56's, with and
//      without failures, with {detail:true}, and with a medicine book on the shelf;
//   2. no address that answered is sent twice within one lookup (one that failed is asked again, as 1.24.56 does);
//   3. never more than 4 requests in flight, and at least 2 in 30 of the 40 lookups;
//   4. no more than 1.10 times 1.24.56's requests over the 40;
//   5. the 40 lookups at 60 ms a request take under 26 s (1.24.56: about 58 s);
//   6. the library's clock: the parts of a lookup add up to no more than the lookup;
//   7. what the ENGINE asks for, in order (seen at Lantern.libraryFetch), is what 1.24.56 asked the server;
//   8. no promise is left rejected; with the module taken out the page asks exactly as 1.24.56 did.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var RECORD = process.argv.indexOf("--record") >= 0, FIX = path.join(__dirname, "fixtures", "library_prefetch_baseline.json");
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var DATA = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "library_prefetch_qs.json"), "utf8"));
function scriptOf(html) { return html.match(/<script>\n([\s\S]*?)\n<\/script>/)[1]; }
var JS = scriptOf(inner);
// the page with the module taken out, markers and all (a droppable module)
var JS_DROPPED = JS.replace(/[^\n]*MODULE: LIBRARY_PREFETCH - START[\s\S]*?MODULE: LIBRARY_PREFETCH - END[^\n]*\n?/, "");
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
function sha(s) { return crypto.createHash("sha256").update(String(s), "utf8").digest("hex").slice(0, 24); }
function djb2(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; }
var unhandled = []; process.on("unhandledRejection", function (e) { unhandled.push(String(e && e.message || e).slice(0, 160)); });
var PAGE = "http://127.0.0.1:8080/", LIBH = "127.0.0.1:8081";
var MINI = "wikipedia_en_all_mini_2026-09", FULL = "wikipedia_en_all_nopic_2026-06", MED = "mdwiki_en_all_maxi_2024-06";
var TITLES = DATA.titles.filter(function (t) { return !/^Portal:/.test(t); });
var TLOW = {}; TITLES.forEach(function (t) { TLOW[t.toLowerCase()] = t; });
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
// an exact title for a term: any known title; any single word of 3+ letters (Wikipedia has most); a few made-up phrases
function exactTitle(term) {
  var t = term.toLowerCase();
  if (TLOW[t]) return TLOW[t];
  if (!/ /.test(t) && t.length >= 3 && !/^\d+$/.test(t) && !/^(did|happen|first|main)$/.test(t)) return cap(t);
  return null;
}
function entry(book, kind) {
  return "<entry><id>urn:" + book + "</id><title>" + (kind === "med" ? "WikiMed" : "Wikipedia") + "</title><name>" + book.replace(/_(mini|nopic|maxi)_\d{4}-\d{2}$/, "") +
    "</name><flavour>" + /_(mini|nopic|maxi)_/.exec(book)[1] + "</flavour><language>eng</language><articleCount>1000</articleCount>" +
    "<tags>_ftindex:yes</tags><link type=\"text/html\" href=\"/content/" + book + "\"/></entry>";
}
function catalog(SHELF) { return "<?xml version=\"1.0\" encoding=\"UTF-8\"?><feed xmlns=\"http://www.w3.org/2005/Atom\">" + entry(MINI) + entry(FULL) + (SHELF ? entry(MED, "med") : "") + "</feed>"; }
function words(s) { return String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean); }
function searchHits(pattern, n) {
  var ws = words(pattern), out = [];
  TITLES.forEach(function (t) { var tw = words(t); if (ws.every(function (w) { return tw.some(function (x) { return x.slice(0, 5) === w.slice(0, 5); }); })) out.push(t); });
  // a real full-text index finds articles whose TEXT holds the words: made-up ones, stable for the pattern
  for (var k = 1; out.length < n && k <= 20; k++) out.push(cap(ws.join(" ")) + " (topic " + k + ")");
  return out.slice(0, n);
}
function rss(book, ts) {
  return "<?xml version=\"1.0\" encoding=\"UTF-8\"?><rss version=\"2.0\"><channel><title>Search</title>" + ts.map(function (t) {
    return "<item><title>" + t.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</title><link>/content/" + book + "/A/" + encodeURIComponent(t.replace(/ /g, "_")) + "</link><description>" + t.replace(/&/g, "&amp;").replace(/</g, "&lt;") + " text</description></item>";
  }).join("") + "</channel></rss>";
}
function article(title) {
  var e = title.replace(/&/g, "&amp;").replace(/</g, "&lt;"), ws = words(title);
  return "<html><head><title>" + e + "</title></head><body><div id=\"mw-content-text\"><p>" + e + " is the subject of this article, about " + ws.join(" and ") +
    ". It was described in 1900 by several writers who studied it.</p><p>The " + e + " has a long history, and " + ws.join(", ") + " are discussed in many books and papers.</p></div></body></html>";
}
function resp(status, body, type) {
  return { ok: status >= 200 && status < 300, status: status, statusText: "", headers: { get: function () { return type || "application/json"; } },
    text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } };
}
function boot(js, o) {   // o: {delay, fail, shelf}
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: PAGE, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, log = [], inflight = 0, maxIn = 0, CATALOG = catalog(o.shelf);
  w.addEventListener("unhandledrejection", function (e) { unhandled.push("page: " + String(e.reason && e.reason.message || e.reason).slice(0, 160)); });
  function later(v) { inflight++; if (inflight > maxIn) maxIn = inflight; return new Promise(function (r) { setTimeout(function () { inflight--; r(v); }, o.delay); }); }
  w.fetch = function (u) {
    var x = new w.URL(String(u), PAGE);
    if (x.host !== LIBH) return Promise.resolve(x.pathname === "/health" ? resp(200, "{\"status\":\"ok\"}") : resp(404, "{}"));
    var p = x.pathname, q = x.searchParams, url = p + x.search;
    if (p === "/catalog/v2/entries") return later(resp(200, CATALOG, "application/atom+xml"));
    log.push(url);
    if (o.fail && djb2(url) % 11 === 0) return later(resp(500, "no"));
    if (p === "/suggest") {
      var term = String(q.get("term") || ""), ex = exactTitle(term), hits = [];
      if (ex) hits.push({ kind: "path", path: "A/" + ex.replace(/ /g, "_"), value: ex });
      hits.push({ kind: "path", path: "A/" + cap(term).replace(/ /g, "_") + "_(disambiguation)", value: cap(term) + " (disambiguation)" });
      hits.push({ kind: "pattern", value: term + " <b>containing</b>" });
      return later(resp(200, JSON.stringify(hits)));
    }
    if (p === "/search") return later(resp(200, rss(q.get("books.name"), searchHits(q.get("pattern"), parseInt(q.get("pageLength"), 10) || 8)), "application/rss+xml"));
    var m = /^\/raw\/([^\/]+)\/content\/A\/(.+)$/.exec(p);
    if (m) return later(resp(200, article(decodeURIComponent(m[2]).replace(/_/g, " ")), "text/html"));
    return later(resp(404, "x"));
  };
  w.eval(js);
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  // what the engine asks, seen at the hook (the hook is looked up at every call, so a wrapper put here is used)
  var asked = [], L = w.Lantern;
  if (typeof L.libraryFetch === "function") { var orig = L.libraryFetch; L.libraryFetch = function (url) { var x = new w.URL(String(url), PAGE); asked.push(x.pathname + x.search); return orig.apply(this, arguments); }; }
  return { w: w, L: L, log: log, asked: asked, hooked: typeof L.libraryFetch === "function", errs: errs, max: function () { var m = maxIn; maxIn = inflight; return m; } };
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var IDS = Object.keys(DATA.qs), SHELF_IDS = IDS.filter(function (id) { return /malaria|cholera|measles|dengue|typhoid|polio|vaccine|penicillin|insulin|blood/.test(id); }).slice(0, 5);
// one pass over some questions: per lookup the record's hash, the addresses sent, the most in flight, the clock
async function pass(js, o, ids, lopts) {
  var B = boot(js, o), LIB = B.L.library, out = [];
  for (var i = 0; i < 300 && !LIB.ready(); i++) await sleep(10);
  if (!LIB.ready()) throw new Error("the library did not come ready: " + B.errs.join("; "));
  var t0 = Date.now();
  for (var k = 0; k < ids.length; k++) {
    var Q = DATA.qs[ids[k]], n0 = B.log.length, a0 = B.asked.length, c0 = LIB.clock ? LIB.clock() : null; B.max();
    var res = await LIB.lookup(Q.q, Q.query || Q.q, lopts || {});
    await sleep(o.delay + 5);   // what was sent ahead and not used comes home before the next lookup is counted
    var c1 = LIB.clock ? LIB.clock() : null;
    var rec = { query: res.query, book: res.book, detail: res.detail,
      sources: (res.sources || []).map(function (s) { return [s.n, s.title, s.book, s.path, s.text]; }),
      more: (res.more || []).map(function (s) { return [s.n, s.title, s.path, s.text]; }), prompt: res.prompt, morePrompt: res.morePrompt };
    out.push({ id: ids[k], rec: sha(JSON.stringify(rec)), sent: B.log.slice(n0), asked: B.asked.slice(a0), max: B.max(),
      clock: c0 && c1 ? { lookup: c1.lookupMs - c0.lookupMs, parts: (c1.suggestMs - c0.suggestMs) + (c1.searchMs - c0.searchMs) + (c1.pageMs - c0.pageMs) + (c1.parseMs - c0.parseMs) + (c1.cutMs - c0.cutMs), lookups: c1.lookups - c0.lookups } : null });
  }
  return { rows: out, ms: Date.now() - t0 - ids.length * (o.delay + 5), hooked: B.hooked, errs: B.errs };
}
function recs(p) { return p.rows.map(function (r) { return r.rec; }); }
(async function () {
  var plain = await pass(JS, { delay: 60 }, IDS), failing = await pass(JS, { delay: 5, fail: true }, IDS);
  var detail = await pass(JS, { delay: 5 }, IDS.slice(0, 5), { detail: true }), shelf = await pass(JS, { delay: 5, shelf: true }, SHELF_IDS);
  if (RECORD) {
    fs.writeFileSync(FIX, JSON.stringify({ from: "lantern-1.24.56", ms: plain.ms, plain: recs(plain), sent: plain.rows.map(function (r) { return r.sent; }), failing: recs(failing),
      failingSent: failing.rows.map(function (r) { return r.sent; }), detail: recs(detail), shelf: recs(shelf), shelfIds: SHELF_IDS }) + "\n");
    console.log("recorded " + IDS.length + " lookups (" + plain.ms + " ms at 60 ms a request), " + SHELF_IDS.length + " with a medicine book"); process.exit(0);
  }
  var BASE = JSON.parse(fs.readFileSync(FIX, "utf8")), J = JSON.stringify;
  function differ(a, b, ids) { return ids.filter(function (id, i) { return a[i] !== b[i]; }); }
  ok("the hook is there: Lantern.libraryFetch", plain.hooked);
  ok("1. the 40 lookups return what 1.24.56 returned", !differ(recs(plain), BASE.plain, IDS).length, differ(recs(plain), BASE.plain, IDS));
  ok("1. ... and with one address in eleven failing", !differ(recs(failing), BASE.failing, IDS).length, differ(recs(failing), BASE.failing, IDS));
  ok("1. ... and with {detail:true} (5)", J(recs(detail)) === J(BASE.detail), recs(detail));
  ok("1. ... and with a medicine book on the shelf (" + SHELF_IDS.length + ")", SHELF_IDS.length >= 3 && J(SHELF_IDS) === J(BASE.shelfIds) && J(recs(shelf)) === J(BASE.shelf), recs(shelf));
  // (round 2, the lead's mend of its own check) an address that FAILED is asked again when the engine asks again, as 1.24.56 does: only an answer is reused
  var twice = [plain, failing].map(function (p, fi) { return p.rows.filter(function (r) { var seen = {}; return r.sent.some(function (u) { if (seen[u] && !(fi === 1 && djb2(u) % 11 === 0)) return true; seen[u] = 1; return false; }); }).map(function (r) { return r.id; }); });
  ok("2. no address that answered is sent twice within one lookup", !twice[0].length && !twice[1].length, twice);
  var over = plain.rows.filter(function (r) { return r.max > 4; }).map(function (r) { return r.id + ":" + r.max; }), side = plain.rows.filter(function (r) { return r.max >= 2; }).length;
  ok("3. never more than 4 requests in flight", !over.length && !failing.rows.some(function (r) { return r.max > 4; }), over);
  ok("3. at least 2 in flight in 30 of the 40 lookups", side >= 30, side);
  var was = BASE.sent.reduce(function (a, s) { return a + s.length; }, 0), now = plain.rows.reduce(function (a, r) { return a + r.sent.length; }, 0);
  ok("4. no more than 1.10 times 1.24.56\u2019s requests (" + was + ")", now <= Math.floor(was * 1.10), now);
  ok("5. the 40 lookups at 60 ms a request take under 26 s (1.24.56: " + BASE.ms + " ms)", plain.ms < 26000, plain.ms);
  var clk = plain.rows.filter(function (r) { return !r.clock || r.clock.parts > r.clock.lookup + 5 || r.clock.lookups !== 1; }).map(function (r) { return r.id + J(r.clock); });
  ok("6. the clock: a lookup\u2019s parts add up to no more than the lookup, and each lookup is counted once", !clk.length, clk.slice(0, 4));
  var seq = [[plain, BASE.sent], [failing, BASE.failingSent]].map(function (x) { return x[0].rows.filter(function (r, i) { return J(r.asked) !== J(x[1][i]); }).map(function (r) { return r.id; }); });
  ok("7. what the engine asks for, in order, is what 1.24.56 asked the server", plain.hooked && !seq[0].length && !seq[1].length, seq);
  var dropped = await pass(JS_DROPPED, { delay: 5, fail: true }, IDS.slice(0, 12));
  ok("8. with the module taken out the page asks the server exactly as 1.24.56 did (12 lookups, failures on)", JS_DROPPED.indexOf("MODULE: LIBRARY_PREFETCH") < 0 && dropped.rows.every(function (r, i) { return r.rec === BASE.failing[i] && J(r.sent) === J(BASE.failingSent[i]); }), dropped.rows.filter(function (r, i) { return r.rec !== BASE.failing[i]; }).map(function (r) { return r.id; }));
  await sleep(200);
  ok("8. no promise left rejected, no error in the page", !unhandled.length && !plain.errs.length && !failing.errs.length, unhandled.concat(plain.errs).slice(0, 4));
  var mod = /MODULE: LIBRARY_PREFETCH - START([\s\S]*?)MODULE: LIBRARY_PREFETCH - END/.exec(inner), body = mod ? mod[1] : "";
  ok("9. LIBRARY_PREFETCH is there, under 2,500 tokens (10,000 characters), ES5 and without async", !!mod && body.length <= 10000 && !/=>|\blet\s|\bconst\s|`|\basync\b|\bawait\b/.test(body), body.length);
  console.log(passes + " passed, " + fails + " failed");
  if (!fails) console.log("ALL LIBRARY PREFETCH CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL the test itself: " + (e && e.stack || e)); process.exit(1); });
