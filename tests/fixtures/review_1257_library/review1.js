// review.js -- an outside review of LIBRARY_PREFETCH (order l1). Differential: the same stand-in Kiwix, the same seed,
// the base page (1.24.56) against the page given, lookup by lookup; every record compared whole.
//   node review.js <inner source path> [--only=c1,c3a,...] [--quick]
// Writes cases.json (and summary.json) next to this file. Base page: env BASE or ../base_1.24.56.html.
"use strict";
var LS = "/home/claude/lantern_office_suite";
var JSDOM = require(LS + "/node_modules/jsdom").JSDOM, VirtualConsole = require(LS + "/node_modules/jsdom").VirtualConsole;
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var CAND_PATH = process.argv[2];
if (!CAND_PATH) { console.log("usage: node review.js <inner source path> [--only=c1,c2] [--quick]"); process.exit(2); }
var BASE_PATH = process.env.BASE || path.join(__dirname, "..", "base_1.24.56.html");
var ONLY = (process.argv.filter(function (a) { return /^--only=/.test(a); })[0] || "").replace("--only=", "").split(",").filter(Boolean);
var QUICK = process.argv.indexOf("--quick") >= 0;
var DATA = JSON.parse(fs.readFileSync(LS + "/tests/fixtures/library_prefetch_qs.json", "utf8"));
function scriptOf(html) { return html.match(/<script>\n([\s\S]*?)\n<\/script>/)[1]; }
var BASE_JS = scriptOf(fs.readFileSync(BASE_PATH, "utf8")), CAND_JS = scriptOf(fs.readFileSync(CAND_PATH, "utf8"));
var DROP_JS = CAND_JS.replace(/[^\n]*MODULE: LIBRARY_PREFETCH - START[\s\S]*?MODULE: LIBRARY_PREFETCH - END[^\n]*\n?/, "");
var J = JSON.stringify;
function sha(s) { return crypto.createHash("sha256").update(String(s), "utf8").digest("hex").slice(0, 16); }
function hrand(s) { var h = crypto.createHash("sha256").update(String(s), "utf8").digest(); return h.readUInt32BE(0) / 4294967296; }
var unhandled = []; process.on("unhandledRejection", function (e) { unhandled.push(String(e && e.message || e).slice(0, 160)); });
var PAGE = "http://127.0.0.1:8080/", LIBH = "127.0.0.1:8081";
var MINI = "wikipedia_en_all_mini_2026-09", FULL = "wikipedia_en_all_nopic_2026-06", MED = "mdwiki_en_all_maxi_2024-06";

// ---------- questions: the 40 of the fixture, and 40 of mine ----------
var FIX = Object.keys(DATA.qs).map(function (id) { var x = DATA.qs[id]; return { id: id, q: x.q, query: x.query }; });
var MINE = [
  ["m-long", "Which rivers flow through the largest cities of eastern Europe and northern Asia?", "rivers cities eastern europe northern asia largest"],
  ["m-plural", "How do vaccines protect children from measles and polio infections?", "vaccines measles polio infections children"],
  ["m-stoponly", "What is it?", "what is it"],
  ["m-emptyq", "Where is Mount Everest?", ""],
  ["m-digits", "What happened in 1969 during Apollo 11?", "1969 apollo 11"],
  ["m-repeatwords", "malaria malaria malaria treatment", "malaria malaria treatment treatment"],
  ["m-same", "Who invented the battery?", "Who invented the battery?"],
  ["m-unicode", "What is the population of São Paulo and Zürich?", "são paulo zürich population"],
  ["m-generic", "What are the main causes and types of the history of things?", "main causes types history"],
  ["m-onew", "Bile?", "bile"],
  ["m-sixplus", "copper iron zinc tin lead silver gold mercury nickel", "copper iron zinc tin lead silver gold"],
  ["m-cholera", "How is cholera spread and treated in a pandemic?", "cholera pandemic spread treatment"],
  ["m-dengue", "What mosquito carries dengue fever?", "Aedes aegypti dengue"],
  ["m-everest", "How tall is Mount Everest?", "Mount Everest height"],
  ["m-volta", "What did Alessandro Volta invent?", "Alessandro Volta battery"],
  ["m-berlin", "When did the Berlin Wall fall?", "Berlin Wall fall 1989"],
  ["m-brazil", "What language is spoken in Brazil and Angola?", "Brazil Angola language Portuguese"],
  ["m-atmos", "What gases make up the atmosphere of Earth?", "atmosphere earth gases nitrogen oxygen"],
  ["m-detail1", "Explain in detail how the heart pumps blood", "heart blood pump circulation"],
  ["m-why", "Why does the moon have phases?", "moon phases"],
  ["m-short", "tb", "tb"],
  ["m-s-words", "glasses lenses causes", "glasses lenses"],
  ["m-numbers", "What is 1,000 times 300?", "1,000 300"],
  ["m-apost", "What is Ghana's capital?", "Ghana's capital"],
  ["m-hyphen", "Who was the first person on the Moon - Apollo-11?", "first person moon apollo-11"],
  ["m-med2", "What are the symptoms of typhoid and how is it diagnosed?", "typhoid symptoms diagnosis"],
  ["m-med3", "Insulin dose diabetes", "insulin diabetes"],
  ["m-fallback", "What is a zzqxv blorfin?", "zzqxv blorfin"],
  ["m-fallback2", "flurbo wexton malaria", "flurbo wexton"],
  ["m-fallback3", "Tell me about quorple snarfs", ""],
  ["m-dup-ent", "Atacama Desert rainfall", "Atacama Desert Atacama"],
  ["m-bacteria", "What bacteria cause tuberculosis?", "bacteria tuberculosis"],
  ["m-mandela", "Who was in the cabinet of Nelson Mandela?", "Cabinet of Nelson Mandela"],
  ["m-aedes", "Aedes albopictus range", "aedes albopictus"],
  ["m-x1", "What is the boiling point of mercury on the planet Mercury?", "mercury boiling point planet"],
  ["m-x2", "What is the speed of light in water?", "speed light water"],
  ["m-x3", "How many bones are in the human body?", "bones human body"],
  ["m-x4", "Where do penguins live?", "penguins habitat"],
  ["m-x5", "How does a solar panel make electricity?", "solar panel electricity photovoltaic"],
  ["m-x6", "Who wrote Pride and Prejudice?", "Pride Prejudice author"]
].map(function (a) { return { id: a[0], q: a[1], query: a[2] }; });
var ALL = FIX.concat(MINE);

// ---------- the stand-in Kiwix (the lead's table, with knobs) ----------
var TITLES = DATA.titles.filter(function (t) { return !/^Portal:/.test(t); });
var TLOW = {}; TITLES.forEach(function (t) { TLOW[t.toLowerCase()] = t; });
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function exactTitle(term, o) {
  var t = term.toLowerCase();
  if (TLOW[t]) return TLOW[t];
  if (o.sparse) return null;
  if (!/ /.test(t) && t.length >= 3 && !/^\d+$/.test(t) && !/^(did|happen|first|main)$/.test(t)) return cap(t);
  return null;
}
function entry(book, kind, noft) {
  return "<entry><id>urn:" + book + "</id><title>" + (kind === "med" ? "WikiMed" : "Wikipedia") + "</title><name>" + book.replace(/_(mini|nopic|maxi)_\d{4}-\d{2}$/, "") +
    "</name><flavour>" + /_(mini|nopic|maxi)_/.exec(book)[1] + "</flavour><language>eng</language><articleCount>1000</articleCount>" +
    "<tags>" + (noft ? "_pictures:no" : "_ftindex:yes") + "</tags><link type=\"text/html\" href=\"/content/" + book + "\"/></entry>";
}
function catalog(o) {
  var c = o.cat || "two", es;
  if (c === "empty") es = "";
  else if (c === "one") es = entry(MINI);
  else if (c === "three") es = entry(MINI) + entry(FULL) + entry(MED, "med");
  else if (c === "noft") es = entry(MINI, null, true) + entry(FULL, null, true);
  else es = entry(MINI) + entry(FULL);
  return "<?xml version=\"1.0\" encoding=\"UTF-8\"?><feed xmlns=\"http://www.w3.org/2005/Atom\">" + es + "</feed>";
}
function words(s) { return String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean); }
function searchHits(pattern, n, o) {
  var ws = words(pattern), out = [];
  TITLES.forEach(function (t) { var tw = words(t); if (ws.length && ws.every(function (w) { return tw.some(function (x) { return x.slice(0, 5) === w.slice(0, 5); }); })) out.push(t); });
  if (!o.sparse) for (var k = 1; out.length < n && k <= 20; k++) out.push(cap(ws.join(" ")) + " (topic " + k + ")" + (o.ver === "B" ? " v2" : ""));
  if (o.ver === "B") out.reverse();
  return out.slice(0, n);
}
function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function rss(book, ts) {
  return "<?xml version=\"1.0\" encoding=\"UTF-8\"?><rss version=\"2.0\"><channel><title>Search</title>" + ts.map(function (t) {
    return "<item><title>" + esc(t) + "</title><link>/content/" + book + "/A/" + encodeURIComponent(t.replace(/ /g, "_")) + "</link><description>" + esc(t) + " text</description></item>";
  }).join("") + "</channel></rss>";
}
function article(title, o) {
  var e = esc(title), ws = words(title);
  return "<html><head><title>" + e + "</title></head><body><div id=\"mw-content-text\"><p>" + e + " is the subject of this article, about " + ws.join(" and ") +
    (o.ver === "B" ? ". It was first written about in 1850 by a single traveller." : ". It was described in 1900 by several writers who studied it.") +
    "</p><p>The " + e + " has a long history, and " + ws.join(", ") + " are discussed in many books and papers.</p></div></body></html>";
}
function resp(status, body, type) {
  return { ok: status >= 200 && status < 300, status: status, statusText: "", headers: { get: function () { return type || "application/json"; } },
    text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } };
}
// o: { F (page timer scale), delay(url,n)->ms real, serial, keepAborted, fail: {rate, kind, first, reverse, seed}, cat, sparse, ver }
function boot(js, o) {
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: PAGE, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, F = o.F || 1, T0 = Date.now();
  var st = { log: [], inflight: 0, maxIn: 0, count: {}, timers: {}, tid: 0, pageUnh: [] };
  w.addEventListener("unhandledrejection", function (e) { st.pageUnh.push(String(e.reason && e.reason.message || e.reason).slice(0, 160)); });
  // the page's timers run F times faster (a 10 s limit at F=0.05 is 500 ms): the stand-in's delays are scaled the same
  var ost = w.setTimeout.bind(w), oct = w.clearTimeout.bind(w);
  w.setTimeout = function (fn, ms) {
    var big = (ms || 0) >= 4000, id, me = ++st.tid;
    id = ost(function () { delete st.timers[me]; fn.apply(this, arguments); }, (ms || 0) * F);
    if (big) st.timers[me] = { ms: ms, at: Date.now(), id: id };
    st.idmap = st.idmap || {}; st.idmap[id] = me;
    return id;
  };
  w.clearTimeout = function (id) { var me = st.idmap && st.idmap[id]; if (me) delete st.timers[me]; return oct(id); };
  var server = [], busy = false;
  function pumpServer() {
    if (busy || !server.length) return;
    var r = server.shift();
    if (r.aborted && !o.keepAborted) { pumpServer(); return; }
    busy = true; r.srvStart = Date.now();
    setTimeout(function () { busy = false; r.finish(); pumpServer(); }, r.d);
  }
  w.fetch = function (u, opts) {
    var x = new w.URL(String(u), PAGE);
    if (x.host !== LIBH) return Promise.resolve(x.pathname === "/health" ? resp(200, "{\"status\":\"ok\"}") : resp(404, "{}"));
    var p = x.pathname, q = x.searchParams, url = p + x.search;
    var n = st.count[url] = (st.count[url] || 0) + 1;
    var rec = { url: url, t: Date.now() - T0, end: null, aborted: false, n: n };
    if (p !== "/catalog/v2/entries") st.log.push(rec);
    st.inflight++; if (st.inflight > st.maxIn) st.maxIn = st.inflight;
    var answer, f = o.fail, failing = false;
    if (f && p !== "/catalog/v2/entries") {
      var hit = hrand(f.seed + "|" + url) < f.rate;
      if (f.first) failing = hit && n === 1;            // fails the first time only
      else if (f.reverse) failing = hit && n > 1;       // answers the first time, fails after
      else failing = hit;
    }
    var kind = failing ? f.kind || "500" : "";
    rec.kind = kind || "ok";
    if (p === "/catalog/v2/entries") answer = resp(200, catalog(o), "application/atom+xml");
    else if (kind === "500") answer = resp(500, "no");
    else if (kind === "badjson") answer = resp(200, p === "/suggest" ? "[{\"kind\":\"path\",\"pa" : p === "/search" ? "<rss><channel><item><title>Brok" : "<html><body><p>Broken", "application/json");
    else if (kind === "empty") answer = resp(200, "");
    else if (kind === "html") answer = resp(200, "<!DOCTYPE html><html><head><title>Error</title></head><body><h1>Not found</h1><p>The requested URL was not found on this server.</p></body></html>", "text/html");
    else if (p === "/suggest") {
      var term = String(q.get("term") || ""), ex = exactTitle(term, o), hits = [];
      if (o.ver === "B" && ex && /^[a-m]/i.test(ex)) ex = null;     // the second round: half the titles gone
      if (ex) hits.push({ kind: "path", path: "A/" + ex.replace(/ /g, "_"), value: ex });
      hits.push({ kind: "path", path: "A/" + cap(term).replace(/ /g, "_") + "_(disambiguation)", value: cap(term) + " (disambiguation)" });
      hits.push({ kind: "pattern", value: term + " <b>containing</b>" });
      answer = resp(200, JSON.stringify(hits));
    } else if (p === "/search") answer = resp(200, rss(q.get("books.name"), searchHits(q.get("pattern"), parseInt(q.get("pageLength"), 10) || 8, o)), "application/rss+xml");
    else {
      var m = /^\/raw\/([^\/]+)\/content\/A\/(.+)$/.exec(p);
      answer = m ? resp(200, article(decodeURIComponent(m[2]).replace(/_/g, " "), o), "text/html") : resp(404, "x");
    }
    var d = p === "/catalog/v2/entries" ? 1 : o.delay(url, n);
    return new Promise(function (res, rej) {
      var settled = false;
      function fin(fnc, v) { if (settled) return; settled = true; st.inflight--; rec.end = Date.now() - T0; fnc(v); }
      if (opts && opts.signal) opts.signal.addEventListener("abort", function () {
        rec.aborted = true; var e = new Error("The operation was aborted."); e.name = "AbortError"; fin(rej, e);
      });
      var r = { d: d, aborted: false, finish: function () {
        if (kind === "hang") return;
        if (kind === "throw") fin(rej, new TypeError("Failed to fetch")); else fin(res, answer);
      } };
      if (opts && opts.signal) opts.signal.addEventListener("abort", function () { r.aborted = true; });
      if (o.serial && p !== "/catalog/v2/entries") { r.enq = Date.now(); server.push(r); pumpServer(); }
      else setTimeout(r.finish, d);
    });
  };
  w.eval(js);
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  var asked = [], askedT = {}, L = w.Lantern;
  if (typeof L.libraryFetch === "function") { var orig = L.libraryFetch; L.libraryFetch = function (url) { var x = new w.URL(String(url), PAGE), k = x.pathname + x.search; asked.push(k); if (!(k in askedT)) askedT[k] = []; askedT[k].push(Date.now() - T0); return orig.apply(this, arguments); }; }
  return { w: w, L: L, st: st, asked: asked, askedT: askedT, errs: errs, T0: T0 };
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function recOf(res) {
  if (!res) return res;
  return { query: res.query, book: res.book, detail: res.detail,
    sources: (res.sources || []).map(function (s) { return [s.n, s.title, s.book, s.path, s.text]; }),
    more: (res.more || []).map(function (s) { return [s.n, s.title, s.path, s.text]; }), prompt: res.prompt, morePrompt: res.morePrompt };
}
async function ready(B) {
  var LIB = B.L.library;
  for (var i = 0; i < 400 && !LIB.state.checked; i++) await sleep(5);
  await sleep(5);
}
function clockDiff(c0, c1) { var o = {}; for (var k in c1) o[k] = Math.round((c1[k] - c0[k]) * 10) / 10; return o; }
// one lookup, measured
async function one(B, Q, lopts, hooks) {
  var LIB = B.L.library, st = B.st, n0 = st.log.length, a0 = B.asked.length, c0 = LIB.clock(), u0 = unhandled.length, pu0 = st.pageUnh.length;
  var t0 = Date.now(), out = {};
  try { out.rec = recOf(await LIB.lookup(Q.q, Q.query, lopts || {})); } catch (e) { out.rejected = String(e && e.message || e); }
  var settle = Date.now() - B.T0;
  var c1 = LIB.clock();
  out.ms = Date.now() - t0;
  out.clock = clockDiff(c0, c1);
  out.pendingAtSettle = st.log.slice(n0).filter(function (r) { return r.end === null; }).length;
  out.bigTimersAtSettle = Object.keys(st.timers).length;
  out.log = st.log.slice(n0);
  out.asked = B.asked.slice(a0);
  out.settle = settle;
  out.n0 = n0;
  out.unh = unhandled.length - u0 + st.pageUnh.length - pu0;
  return out;
}
// a pass: boot, then each question in turn (no sleep between: the next lookup starts while the last's guesses are out)
async function pass(js, o, qs, lopts, gap) {
  var B = boot(js, o); await ready(B);
  var rows = [];
  for (var k = 0; k < qs.length; k++) {
    if (o.switchAt === k) o.ver = "B";
    var r = await one(B, qs[k], qs[k].opts || lopts);
    r.id = qs[k].id; rows.push(r);
    if (gap) await sleep(gap);
  }
  // after the pass: what was still sent after each lookup had returned
  await sleep(o.tail || 50);
  rows.forEach(function (r, i) {
    var all = B.st.log.slice(r.n0, i + 1 < rows.length ? rows[i + 1].n0 : B.st.log.length);
    r.sentAfter = all.filter(function (x) { return x.t > r.settle; }).length;
    r.lateEnd = all.reduce(function (m, x) { return Math.max(m, (x.end === null ? 1e9 : x.end) - r.settle); }, 0);
    r.allLog = all;
  });
  B.final = { inflight: B.st.inflight, timers: Object.keys(B.st.timers).length, maxIn: B.st.maxIn, pageUnh: B.st.pageUnh.slice() };
  try { B.w.close(); } catch (e) { }
  return { rows: rows, B: B };
}
var cases = [], summary = {}, cid = 0;
function compare(cond, condName, baseRows, candRows, qs, lopts, extra) {
  var diffs = 0;
  candRows.forEach(function (c, i) {
    var b = baseRows[i], Q = qs[i];
    var same = J(b.rec) === J(c.rec) && b.rejected === c.rejected;
    var leak = c.unh > 0;
    var verdict = !same ? "differs" : leak ? "leak" : "same";
    if (!same) diffs++;
    var detail = "";
    if (!same) {
      if (b.rejected || c.rejected) detail = "base " + (b.rejected ? "rejected: " + b.rejected : "resolved") + "; candidate " + (c.rejected ? "rejected: " + c.rejected : "resolved");
      else if (!b.rec || !c.rec) detail = "base " + J(b.rec) + " / cand " + J(c.rec);
      else {
        var bt = b.rec.sources.map(function (s) { return s[1]; }), ct = c.rec.sources.map(function (s) { return s[1]; });
        var bm = b.rec.more.map(function (s) { return s[1]; }), cm = c.rec.more.map(function (s) { return s[1]; });
        detail = "base sources " + J(bt) + " more " + J(bm) + "; candidate sources " + J(ct) + " more " + J(cm);
        if (J(bt) === J(ct) && J(bm) === J(cm)) detail += " (same titles; texts/prompt differ)";
      }
      // what the engine got that differs: compare per URL outcomes the engine asked
      var bo = {}, co = {};
      b.log.forEach(function (x) { (bo[x.url] = bo[x.url] || []).push(x.aborted ? "abort" : "ok"); });
      c.log.forEach(function (x) { (co[x.url] = co[x.url] || []).push(x.aborted ? "abort" : "ok"); });
      var ab = c.log.filter(function (x) { return x.aborted; }).length, bab = b.log.filter(function (x) { return x.aborted; }).length;
      var rep = {}; b.log.forEach(function (x) { (rep[x.url] = rep[x.url] || []).push(x.aborted ? "abort" : x.kind); });
      var flip = Object.keys(rep).filter(function (u) { return rep[u].length > 1 && rep[u].some(function (k) { return k !== rep[u][0]; }); });
      if (flip.length) detail += "; base asked again and got another answer: " + flip.map(function (u) { return u + " " + J(rep[u]) + " (candidate: asked " + (co[u] || []).length + "x)"; }).join(", ");
      detail += "; aborted requests base " + bab + " cand " + ab + "; requests base " + b.log.length + " cand " + c.log.length;
    } else if (leak) detail = "unhandled rejections " + c.unh;
    cases.push({ id: "c" + (++cid), condition: cond, question: Q.q, query: Q.query, opts: Q.opts || lopts || {}, verdict: verdict, detail: detail,
      base: { ms: b.ms, requests: b.log.length, asked: b.asked.length, clock: b.clock }, cand: { ms: c.ms, requests: c.log.length, asked: c.asked.length,
      clock: c.clock, sentAfter: c.sentAfter, pendingAtSettle: c.pendingAtSettle, bigTimersAtSettle: c.bigTimersAtSettle } });
  });
  var lk = { sentAfterSettle: 0, pendingAtSettle: 0, abortTimersAtSettle: 0, unhandled: 0, maxLateEndAfterSettleMs: 0 };
  candRows.forEach(function (c) { lk.sentAfterSettle += c.sentAfter || 0; lk.pendingAtSettle += c.pendingAtSettle || 0; lk.abortTimersAtSettle += c.bigTimersAtSettle || 0; lk.unhandled += c.unh || 0;
    if (c.lateEnd && c.lateEnd < 1e8 && c.lateEnd > lk.maxLateEndAfterSettleMs) lk.maxLateEndAfterSettleMs = c.lateEnd; });
  summary[condName] = Object.assign({ lookups: candRows.length, differ: diffs, candLeaks: lk }, extra || {});
  console.log(condName + ": " + candRows.length + " lookups, " + diffs + " differ leaks " + J(lk) + " " + (extra ? " " + J(extra).slice(0, 400) : ""));
  return diffs;
}
function partsOver(rows) { return rows.filter(function (r) { var c = r.clock; return (c.suggestMs + c.searchMs + c.pageMs + c.parseMs + c.cutMs) > c.lookupMs + 5 || c.lookups !== 1; }).length; }
function counts(rows) { var o = { suggests: 0, searches: 0, pages: 0, requests: 0, asked: 0 }; rows.forEach(function (r) { o.suggests += r.clock.suggests; o.searches += r.clock.searches; o.pages += r.clock.pages; o.requests += r.log.length; o.asked += r.asked.length; }); return o; }
function want(n) { return !ONLY.length || ONLY.indexOf(n) >= 0; }
function cut(qs) { return QUICK ? qs.slice(0, 6) : qs; }

(async function () {
  var F;
  // ---- 1. a slow, serialising server: one request at a time, each 0.5-3 s; the page's limits scaled with it ----
  if (want("c1")) {
    F = 0.05;
    var o1 = function () { return { F: F, serial: true, keepAborted: true, delay: function (u, n) { return (500 + 2500 * hrand("s1|" + u + "|" + n)) * F; } }; };
    var qs1 = cut(ALL.slice(0, 40).concat(MINE.slice(0, 10)));
    var b1 = await pass(BASE_JS, o1(), qs1), c1 = await pass(CAND_JS, o1(), qs1);
    // how late can a request be: from its send to its answer (or abort), in real (unscaled) seconds, against its limit
    function lates(rows) {
      var o = { suggest: 0, search: 0, raw: 0 }, ab = { suggest: 0, search: 0, raw: 0 };
      rows.forEach(function (r) { r.allLog.forEach(function (x) { var k = /^\/suggest/.test(x.url) ? "suggest" : /^\/search/.test(x.url) ? "search" : "raw";
        var d = ((x.end === null ? 1e9 : x.end) - x.t) / F / 1000; if (d > o[k]) o[k] = Math.round(d * 100) / 100; if (x.aborted) ab[k]++; }); });
      return { maxSeconds: o, aborted: ab };
    }
    var engineAbort = c1.rows.reduce(function (a, r) { var as = {}; r.asked.forEach(function (u) { as[u.replace(/^http:\/\/[^\/]+/, "")] = 1; }); return a + r.log.filter(function (x) { return x.aborted && as[x.url]; }).length; }, 0);
    compare("serial server (one at a time), each request 0.5-3.0 s (sha256 of 's1|'+url+'|'+nth), page timers and delays x0.05, aborted requests still served", "c1",
      b1.rows, c1.rows, qs1, {}, { base: lates(b1.rows), cand: lates(c1.rows), candAbortedThatEngineAsked: engineAbort,
        baseMs: b1.rows.reduce(function (a, r) { return a + r.ms; }, 0) / F / 1000, candMs: c1.rows.reduce(function (a, r) { return a + r.ms; }, 0) / F / 1000,
        clockOver: [partsOver(b1.rows), partsOver(c1.rows)], counts: [counts(b1.rows), counts(c1.rows)] });
    // the same with aborted requests dropped from the server's queue
    var o1b = function () { var x = o1(); x.keepAborted = false; return x; };
    var qs1b = cut(ALL.slice(0, 40));
    var b1b = await pass(BASE_JS, o1b(), qs1b), c1b = await pass(CAND_JS, o1b(), qs1b);
    compare("serial server, 0.5-3.0 s, x0.05, aborted requests dropped from the server queue", "c1b", b1b.rows, c1b.rows, qs1b, {}, { base: lates(b1b.rows), cand: lates(c1b.rows) });
    // a gentler serial server: 0.1-1.5 s
    var o1c = function () { return { F: F, serial: true, keepAborted: true, delay: function (u, n) { return (100 + 1400 * hrand("s1c|" + u + "|" + n)) * F; } }; };
    var b1c = await pass(BASE_JS, o1c(), qs1b), c1c = await pass(CAND_JS, o1c(), qs1b);
    compare("serial server, each 0.1-1.5 s, x0.05, aborted still served", "c1c", b1c.rows, c1c.rows, qs1b, {}, { base: lates(b1c.rows), cand: lates(c1c.rows) });
  }
  // ---- 1x. condition 1 again, slower scale (env C1F, default 0.25) on the questions that differed, a base-against-base control at 0.05,
  //      and the lateness of each request sent ahead (sent before the engine asked it) ----
  if (want("c1x")) {
    var FX = parseFloat(process.env.C1F || "0.25");
    var ox = function (f) { return function () { return { F: f, serial: true, keepAborted: true, delay: function (u, n) { return (500 + 2500 * hrand("s1|" + u + "|" + n)) * f; } }; }; };
    var ids = ["In what year did the Chernobyl disaster happen?", "Which metal has the highest electrical conductivity?", "In what year did people first land on the Moon?",
      "What causes the seasons on Earth?", "What is the currency of Ghana?", "What is the official language of Angola?", "How do vaccines protect children from measles and polio infections?",
      "What happened in 1969 during Apollo 11?"];
    var qx = ALL.filter(function (Q) { return ids.indexOf(Q.q) >= 0; });
    var bx = await pass(BASE_JS, ox(FX)(), qx), cx = await pass(CAND_JS, ox(FX)(), qx);
    function ahead(p, f) {
      var out = { sentAhead: 0, sentAheadAsked: 0, waitedSec: [], abortedAhead: 0, abortedAheadAsked: 0, engineOwnAborted: 0, maxAheadSec: { suggest: 0, search: 0, raw: 0 } };
      p.rows.forEach(function (r) { r.allLog.forEach(function (x) {
        var at = p.B.askedT[x.url], firstAsk = at ? at.filter(function (t) { return t >= x.t - 1; })[0] : undefined;
        var isAhead = firstAsk === undefined || firstAsk > x.t + 1;
        var d = ((x.end === null ? 1e9 : x.end) - x.t) / f / 1000, k = /^\/suggest/.test(x.url) ? "suggest" : /^\/search/.test(x.url) ? "search" : "raw";
        if (isAhead) { out.sentAhead++; if (firstAsk !== undefined && firstAsk <= r.settle) out.sentAheadAsked++; out.waitedSec.push(d); if (d > out.maxAheadSec[k]) out.maxAheadSec[k] = Math.round(d * 100) / 100;
          if (x.aborted) { out.abortedAhead++; if (firstAsk !== undefined) out.abortedAheadAsked++; } }
        else if (x.aborted) out.engineOwnAborted++;
      }); });
      var ws = out.waitedSec.sort(function (a, b) { return a - b; });
      out.waitedSec = { n: ws.length, p50: ws[Math.floor(ws.length * 0.5)], p90: ws[Math.floor(ws.length * 0.9)], p99: ws[Math.floor(ws.length * 0.99)], max: ws[ws.length - 1] };
      return out;
    }
    compare("serial server, 0.5-3.0 s, page timers and delays x" + FX + " (the c1 questions that differed)", "c1x", bx.rows, cx.rows, qx, {}, { cand: ahead(cx, FX) });
    var b0 = await pass(BASE_JS, ox(0.05)(), qx), b00 = await pass(BASE_JS, ox(0.05)(), qx);
    var ctl = b0.rows.filter(function (r, i) { return J(r.rec) !== J(b00.rows[i].rec); }).length;
    summary.c1control = { baseAgainstBase: qx.length, differ: ctl }; console.log("c1 control base against base at x0.05: " + ctl + " of " + qx.length + " differ");
  }
  // ---- 2. random delays 0-200 ms per request (out of order); page timers at 1x ----
  if (want("c2")) {
    var o2 = function (seed) { return { F: 1, delay: function (u, n) { return 200 * hrand(seed + "|" + u + "|" + n); } }; };
    var qs2 = cut(ALL);
    var b2 = await pass(BASE_JS, o2("r2"), qs2), c2 = await pass(CAND_JS, o2("r2"), qs2);
    compare("parallel server, delay 0-200 ms per request (sha256 'r2|'+url+'|'+nth), page timers 1x", "c2", b2.rows, c2.rows, qs2, {},
      { clockOver: [partsOver(b2.rows), partsOver(c2.rows)], counts: [counts(b2.rows), counts(c2.rows)], maxIn: c2.B.final.maxIn,
        sentAfterLookup: c2.rows.reduce(function (a, r) { return a + r.sentAfter; }, 0), pendingAtSettle: c2.rows.reduce(function (a, r) { return a + r.pendingAtSettle; }, 0),
        abortTimersAtSettle: c2.rows.reduce(function (a, r) { return a + r.bigTimersAtSettle; }, 0), finalInflight: c2.B.final.inflight, finalTimers: c2.B.final.timers });
  }
  // ---- 3. failures ----
  if (want("c3")) {
    var d3 = function (seed) { return function (u, n) { return 2 + 10 * hrand(seed + "|" + u + "|" + n); }; };
    var runs3 = [
      ["c3-500-5", { rate: 0.05, kind: "500" }, ALL.slice(0, 20)],
      ["c3-500-20", { rate: 0.20, kind: "500" }, ALL.slice(20, 40)],
      ["c3-500-50", { rate: 0.50, kind: "500" }, ALL.slice(40, 60)],
      ["c3-throw-20", { rate: 0.20, kind: "throw" }, ALL.slice(0, 15)],
      ["c3-hang-20", { rate: 0.20, kind: "hang" }, ALL.slice(15, 27)],
      ["c3-badjson-20", { rate: 0.20, kind: "badjson" }, ALL.slice(27, 42)],
      ["c3-empty-20", { rate: 0.20, kind: "empty" }, ALL.slice(42, 57)],
      ["c3-html-20", { rate: 0.20, kind: "html" }, ALL.slice(57, 72)],
      ["c3-first-30", { rate: 0.30, kind: "500", first: true }, ALL.slice(0, 40)],
      ["c3-reverse-30", { rate: 0.30, kind: "500", reverse: true }, ALL.slice(0, 40)]
    ];
    for (var r3 = 0; r3 < runs3.length; r3++) {
      var nm = runs3[r3][0], fl = Object.assign({ seed: nm }, runs3[r3][1]), q3 = cut(runs3[r3][2]);
      var mk = function () { return { F: fl.kind === "hang" ? 0.02 : 1, delay: d3(nm), fail: fl }; };
      var b3 = await pass(BASE_JS, mk(), q3), c3 = await pass(CAND_JS, mk(), q3);
      compare("parallel server, delay 2-12 ms, failures " + J(fl) + (fl.kind === "hang" ? " (hang: page timers x0.02)" : "") + "; first/reverse count asks per address over the whole page", nm, b3.rows, c3.rows, q3, {},
        { requests: [counts(b3.rows).requests, counts(c3.rows).requests], unh: c3.rows.reduce(function (a, r) { return a + r.unh; }, 0) });
    }
  }
  // ---- 4. lookups at once ----
  if (want("c4")) {
    var o4 = function () { return { F: 1, delay: function (u, n) { return 5 + 60 * hrand("p4|" + u + "|" + n); } }; };
    async function many(js, groups, hook) {
      var B = boot(js, o4()); await ready(B); var out = [], LIB = B.L.library;
      for (var g = 0; g < groups.length; g++) {
        var u0 = unhandled.length;
        var rs = await Promise.all(groups[g].map(function (Q) { return LIB.lookup(Q.q, Q.query, Q.opts || {}).then(recOf, function (e) { return { rejected: String(e && e.message || e) }; }); }));
        rs.forEach(function (r, i) { out.push({ rec: r && r.rejected ? undefined : r, rejected: r && r.rejected, log: [], asked: [], clock: {}, unh: unhandled.length - u0, ms: 0 }); });
      }
      await sleep(200);
      out.final = { inflight: B.st.inflight, maxIn: B.st.maxIn, pageUnh: B.st.pageUnh.length };
      return out;
    }
    var groups = [ALL.slice(0, 2), ALL.slice(2, 7), [ALL[7], ALL[7]], ALL.slice(40, 42), ALL.slice(42, 47), [ALL[50], ALL[50]], ALL.slice(10, 15), [ALL[11], ALL[12]]];
    var flat = [].concat.apply([], groups);
    var b4 = await many(BASE_JS, groups), c4 = await many(CAND_JS, groups);
    compare("parallel server 5-65 ms; lookups at once: Promise.all of 2, 5, the same twice, 2, 5, same twice, 5, 2", "c4-together", b4, c4, flat, {}, { maxIn: c4.final.maxIn, baseMaxIn: b4.final.maxIn });
    // a lookup started while the last lookup's guesses are still out, and a search called directly in the middle of a lookup
    var B4 = boot(CAND_JS, o4()), Bb = boot(BASE_JS, o4()); await ready(B4); await ready(Bb);
    var mid = [], midB = [];
    for (var k4 = 0; k4 < (QUICK ? 4 : 20); k4++) {
      var Qa = ALL[20 + k4], Qd = ALL[60 + (k4 % 20)];
      // a direct LIB.search during a lookup, for the same words as the lookup
      var pc = B4.L.library.lookup(Qa.q, Qa.query, {}), sc = B4.L.library.search(Qd.query || Qd.q, 10, false, Qd.q);
      var pb = Bb.L.library.lookup(Qa.q, Qa.query, {}), sb = Bb.L.library.search(Qd.query || Qd.q, 10, false, Qd.q);
      var rc = await Promise.all([pc, sc]), rb = await Promise.all([pb, sb]);
      mid.push({ rec: { lookup: recOf(rc[0]), search: rc[1].map(function (h) { return [h.book, h.path, h.title, h.pos, !!h.exact]; }) }, log: [], asked: [], clock: {}, unh: 0 });
      midB.push({ rec: { lookup: recOf(rb[0]), search: rb[1].map(function (h) { return [h.book, h.path, h.title, h.pos, !!h.exact]; }) }, log: [], asked: [], clock: {}, unh: 0 });
    }
    compare("parallel server 5-65 ms; a lookup with LIB.search(other question) called at the same moment (record = lookup + the search's hits)", "c4-midsearch", midB, mid,
      ALL.slice(20, 20 + mid.length), {});
    // a lookup whose engine throws part way (LIB.keywords throws on the call that joins query and question: after both searches,
    // before any article is read); then the next lookup
    async function throwing(js) {
      var B = boot(js, o4()); await ready(B); var LIB = B.L.library, kw = LIB.keywords, armed = false, out = [];
      LIB.keywords = function (t) { if (armed && t === armed) throw new Error("engine broke part way"); return kw.apply(this, arguments); };
      var qs = cut(ALL.slice(0, 30));
      for (var i = 0; i < qs.length; i++) {
        var Q = qs[i], qq = Q.query && /\w/.test(Q.query) ? Q.query : Q.q;
        armed = i % 2 === 0 ? qq + " " + Q.q : false;
        out.push(await one(B, Q, {}));
      }
      return out;
    }
    var b4t = await throwing(BASE_JS), c4t = await throwing(CAND_JS);
    compare("parallel server 5-65 ms; every other lookup's engine throws after its searches (LIB.keywords(q+' '+question) throws); no pause between lookups", "c4-throw", b4t, c4t, cut(ALL.slice(0, 30)), {},
      { unh: c4t.reduce(function (a, r) { return a + r.unh; }, 0), sentAfter: c4t.reduce(function (a, r) { return a + (r.log.filter(function (x) { return x.t > r.settle; }).length); }, 0) });
  }
  // ---- 5. catalogs ----
  if (want("c5")) {
    var d5 = function (u, n) { return 1 + 8 * hrand("c5|" + u + "|" + n); };
    var cats = [["c5-one", { cat: "one" }, ALL.slice(0, 20), {}], ["c5-three", { cat: "three" }, ALL.slice(0, 40), {}], ["c5-noft", { cat: "noft" }, ALL.slice(40, 60), {}],
      ["c5-empty", { cat: "empty" }, ALL.slice(0, 5), {}], ["c5-detail", { cat: "three" }, ALL.slice(40, 60), { detail: true }],
      ["c5-sparse", { cat: "two", sparse: true }, ALL.slice(0, 80), {}], ["c5-sparse-three-detail", { cat: "three", sparse: true }, ALL.slice(55, 80), { detail: true }]];
    for (var c5i = 0; c5i < cats.length; c5i++) {
      var cc = cats[c5i], q5 = cut(cc[2]);
      var m5 = function () { return Object.assign({ F: 1, delay: d5 }, cc[1]); };
      var b5 = await pass(BASE_JS, m5(), q5, cc[3]), c5 = await pass(CAND_JS, m5(), q5, cc[3]);
      compare("parallel 1-9 ms; catalog " + J(cc[1]) + " (sparse: no padding hits, exact titles only from the table: the fallback search runs)", cc[0], b5.rows, c5.rows, q5, cc[3],
        { counts: [counts(b5.rows), counts(c5.rows)], clockOver: [partsOver(b5.rows), partsOver(c5.rows)] });
    }
    // LIB.search called directly (no lookup)
    var Bs = boot(BASE_JS, { F: 1, delay: d5, cat: "three" }), Cs = boot(CAND_JS, { F: 1, delay: d5, cat: "three" }); await ready(Bs); await ready(Cs);
    var sb5 = [], sc5 = [], qsd = cut(ALL.slice(0, 40));
    for (var s5 = 0; s5 < qsd.length; s5++) {
      var Qs = qsd[s5];
      var hb = await Bs.L.library.search(Qs.query || Qs.q, 10, s5 % 2 === 1, Qs.q), hc = await Cs.L.library.search(Qs.query || Qs.q, 10, s5 % 2 === 1, Qs.q);
      sb5.push({ rec: J(hb), log: [], asked: [], clock: {}, unh: 0 }); sc5.push({ rec: J(hc), log: [], asked: [], clock: {}, unh: 0 });
    }
    compare("LIB.search(query, 10, detail every other, question) called directly, catalog three, parallel 1-9 ms (record = the whole hit list)", "c5-search", sb5, sc5, qsd, {});
  }
  // ---- 6. sessions: 40 in a row, then the same 40 with the stand-in's answers changed ----
  if (want("c6")) {
    var q6 = cut(FIX); q6 = q6.concat(q6);
    var m6 = function () { return { F: 1, delay: function (u, n) { return 1 + 15 * hrand("c6|" + u + "|" + n); }, switchAt: q6.length / 2, ver: "A" }; };
    var b6 = await pass(BASE_JS, m6(), q6), c6 = await pass(CAND_JS, m6(), q6);
    compare("parallel 1-16 ms; 40 lookups, then the same 40 with the stand-in changed (half the exact titles gone, search hits reversed, article text changed)", "c6", b6.rows, c6.rows, q6, {},
      { secondRoundDiffersFromFirst_base: q6.slice(0, q6.length / 2).filter(function (q, i) { return J(b6.rows[i].rec) !== J(b6.rows[i + q6.length / 2].rec); }).length });
  }
  // ---- 9. the module taken out: byte-identical requests ----
  if (want("c9")) {
    var conds9 = [["c9-serial", function () { return { F: 0.05, serial: true, keepAborted: true, delay: function (u, n) { return (500 + 2500 * hrand("s1|" + u + "|" + n)) * 0.05; } }; }, ALL.slice(0, 12)],
      ["c9-fail", function () { return { F: 1, delay: function (u, n) { return 2 + 10 * hrand("x|" + u + "|" + n); }, fail: { seed: "c9", rate: 0.2, kind: "500", first: true } }; }, ALL.slice(0, 40)],
      ["c9-three", function () { return { F: 1, cat: "three", sparse: true, delay: function (u, n) { return 2 + 10 * hrand("y|" + u + "|" + n); } }; }, ALL.slice(40, 80)]];
    for (var i9 = 0; i9 < conds9.length; i9++) {
      var q9 = cut(conds9[i9][2]);
      var b9 = await pass(BASE_JS, conds9[i9][1](), q9), d9 = await pass(DROP_JS, conds9[i9][1](), q9);
      var reqDiff = d9.rows.filter(function (r, i) { return J(r.log.map(function (x) { return x.url; })) !== J(b9.rows[i].log.map(function (x) { return x.url; })); }).length;
      compare("module removed (markers and all) against the base; " + conds9[i9][0], conds9[i9][0], b9.rows, d9.rows, q9, {}, { requestSequencesDiffer: reqDiff, droppedHasHook: typeof d9.B.L.libraryFetch });
    }
  }
  await sleep(300);
  summary.unhandledTotal = unhandled.slice(0, 10).concat(["count " + unhandled.length]);
  var counts9 = { same: 0, differs: 0, leak: 0 }; cases.forEach(function (c) { counts9[c.verdict]++; });
  summary.total = counts9;
  fs.writeFileSync(path.join(__dirname, "cases.json"), J(cases, null, 1) + "\n");
  fs.writeFileSync(path.join(__dirname, "summary.json"), J(summary, null, 1) + "\n");
  console.log("TOTAL " + cases.length + " lookups compared: " + J(counts9));
  process.exit(0);
})().catch(function (e) { console.log("review failed: " + (e && e.stack || e)); process.exit(1); });
