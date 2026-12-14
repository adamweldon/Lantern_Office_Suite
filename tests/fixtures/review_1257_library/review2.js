// review2.js -- a second outside review of LIBRARY_PREFETCH (order l1). Differential, base (1.24.56) against the page given,
// the same seeded stand-in, lookup by lookup, the whole record compared. Goes where review.js (rl1) did not:
// servers that change speed, every 5th request slow, 2 workers, a shared 4-worker disk (processor sharing), answers just
// under / just over the engine's limits, stateful servers, aborts across back-to-back and simultaneous lookups, slow
// bodies, other callers of get(), the clock, and what wrong guesses cost.
//   node review2.js <inner source path> [--only=A1,B2,...] [--quick]
// Writes cases.json and summary.json next to this file. Base page: env BASE or ../base_1.24.56.html.
// TIME SCALE: the page's timers run x F (w.setTimeout(fn, ms) fires after ms*F real ms), and every stand-in delay is
// written in "page milliseconds" and also multiplied by F, so the ratio delay : limit (6000 suggest, 10000 search/raw,
// 400 QUICK) is the real one. F is given per condition.
"use strict";
var LS = "/home/claude/lantern_office_suite";
var JSDOM = require(LS + "/node_modules/jsdom").JSDOM, VirtualConsole = require(LS + "/node_modules/jsdom").VirtualConsole;
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var CAND_PATH = process.argv[2];
if (!CAND_PATH) { console.log("usage: node review2.js <inner source path> [--only=A1,B1] [--quick]"); process.exit(2); }
var BASE_PATH = process.env.BASE || path.join(__dirname, "..", "base_1.24.56.html");
var ONLY = (process.argv.filter(function (a) { return /^--only=/.test(a); })[0] || "").replace("--only=", "").split(",").filter(Boolean);
var QUICK = process.argv.indexOf("--quick") >= 0;
// --out=tag writes cases_tag.json / summary_tag.json (to run parts side by side); --merge joins every cases_*.json into cases.json
var OUT = (process.argv.filter(function (a) { return /^--out=/.test(a); })[0] || "").replace("--out=", "");
if (process.argv.indexOf("--merge") >= 0) {
  var dir = __dirname, all = [], sm = {};
  fs.readdirSync(dir).filter(function (f) { return /^cases_.+\.json$/.test(f); }).sort().forEach(function (f) { all = all.concat(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))); });
  fs.readdirSync(dir).filter(function (f) { return /^summary_.+\.json$/.test(f); }).sort().forEach(function (f) { var x = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); for (var k in x) if (k !== "total" && k !== "unhandled") sm[k] = x[k]; else (sm[k + "s"] = sm[k + "s"] || []).push(x[k]); });
  var t = {}; all.forEach(function (c) { t[c.verdict] = (t[c.verdict] || 0) + 1; }); sm.total = t;
  fs.writeFileSync(path.join(dir, "cases.json"), JSON.stringify(all, null, 1) + "\n"); fs.writeFileSync(path.join(dir, "summary.json"), JSON.stringify(sm, null, 1) + "\n");
  console.log("merged " + all.length + " " + JSON.stringify(t)); process.exit(0);
}
var DATA = JSON.parse(fs.readFileSync(LS + "/tests/fixtures/library_prefetch_qs.json", "utf8"));
function scriptOf(html) { return html.match(/<script>\n([\s\S]*?)\n<\/script>/)[1]; }
var CAND_SRC = fs.readFileSync(CAND_PATH, "utf8");
var BASE_JS = scriptOf(fs.readFileSync(BASE_PATH, "utf8")), CAND_JS = scriptOf(CAND_SRC);
var J = JSON.stringify;
function hrand(s) { var h = crypto.createHash("sha256").update(String(s), "utf8").digest(); return h.readUInt32BE(0) / 4294967296; }
var unhandled = []; process.on("unhandledRejection", function (e) { unhandled.push(String(e && e.message || e).slice(0, 160)); });
var PAGE = "http://127.0.0.1:8080/", LIBH = "127.0.0.1:8081";
var MINI = "wikipedia_en_all_mini_2026-09", FULL = "wikipedia_en_all_nopic_2026-06", MED = "mdwiki_en_all_maxi_2024-06";

// ---------- questions: the fixture's 40 and 60 of this review's own ----------
var FIX = Object.keys(DATA.qs).map(function (id) { var x = DATA.qs[id]; return { id: id, q: x.q, query: x.query }; });
var MINE = [
  ["r-nile", "How long is the Nile river?", "Nile river length"],
  ["r-amazon", "Which countries does the Amazon rainforest cover?", "Amazon rainforest countries"],
  ["r-penicillin", "Who discovered penicillin?", "penicillin discovery Fleming"],
  ["r-dna", "What is the shape of a DNA molecule?", "DNA double helix structure"],
  ["r-photosyn", "What do plants need for photosynthesis?", "photosynthesis light water carbon dioxide"],
  ["r-rust", "Why does iron rust in water?", "iron rust oxidation water"],
  ["r-yeast", "How does yeast make bread rise?", "yeast bread fermentation"],
  ["r-compost", "How do I make compost from kitchen scraps?", "compost kitchen scraps"],
  ["r-boilwater", "How long should water be boiled to make it safe?", "boiling water disinfection"],
  ["r-ors", "What is oral rehydration solution?", "oral rehydration solution"],
  ["r-goiter", "A lack of which element causes goitre?", "iodine deficiency goitre"],
  ["r-anemia", "What causes anaemia?", "anaemia iron deficiency"],
  ["r-rabies", "How is rabies transmitted?", "rabies transmission bite"],
  ["r-tetanus", "What bacterium causes tetanus?", "Clostridium tetani tetanus"],
  ["r-lever", "Who explained the principle of the lever?", "Archimedes lever"],
  ["r-steam", "Who improved the steam engine in the 18th century?", "James Watt steam engine"],
  ["r-telegraph", "Who invented the electric telegraph?", "electric telegraph inventor Morse"],
  ["r-printing", "Who built the first printing press in Europe?", "Gutenberg printing press"],
  ["r-everest1", "Who first climbed Mount Everest?", "Mount Everest first ascent 1953"],
  ["r-kenyaind", "When did Kenya become independent?", "Kenya independence 1963"],
  ["r-ghana-pres", "Who was the first president of Ghana?", "Kwame Nkrumah Ghana president"],
  ["r-nigeria-cap", "What is the capital of Nigeria?", "Abuja Nigeria capital"],
  ["r-brazil-cap", "What is the capital of Brazil?", ""],
  ["r-angola-cur", "What is the currency of Angola?", "Angola kwanza currency"],
  ["r-cholera-tr", "How is cholera treated?", "cholera treatment rehydration"],
  ["r-malaria-pr", "How can malaria be prevented?", "malaria prevention bed nets"],
  ["r-dengue-sy", "What are the symptoms of dengue fever?", "dengue fever symptoms"],
  ["r-measles-v", "Is there a vaccine for measles?", "measles vaccine MMR"],
  ["r-tb-treat", "How long is tuberculosis treated?", "tuberculosis treatment duration"],
  ["r-insulin-d", "Who discovered insulin?", "insulin discovery Banting Best"],
  ["r-gold-mp", "What is the melting point of gold?", "gold melting point"],
  ["r-silver-sym", "What is the chemical symbol for silver?", ""],
  ["r-copper", "Why is copper used for electrical wires?", "copper electrical conductivity wire"],
  ["r-mercury-t", "Is mercury poisonous?", "mercury toxicity poisoning"],
  ["r-ozone", "What does the ozone layer do?", "ozone layer ultraviolet"],
  ["r-co2", "How much carbon dioxide is in the atmosphere?", "carbon dioxide atmosphere concentration"],
  ["r-seasons2", "Why is it hot in summer?", "summer heat sun angle axial tilt"],
  ["r-tides2", "How many high tides are there each day?", "tides per day"],
  ["r-moon-dist", "How far is the Moon from Earth?", "Moon distance Earth"],
  ["r-apollo", "Who walked on the Moon with Neil Armstrong?", "Apollo 11 Buzz Aldrin"],
  ["r-sahara-sz", "How big is the Sahara?", "Sahara area size"],
  ["r-atacama-r", "Why is the Atacama so dry?", "Atacama Desert dryness rain shadow"],
  ["r-kilim-vol", "Is Kilimanjaro a volcano?", "Kilimanjaro volcano"],
  ["r-berlin-why", "Why was the Berlin Wall built?", "Berlin Wall construction 1961 reasons"],
  ["r-chern-where", "Where is Chernobyl?", "Chernobyl location Ukraine"],
  ["r-titanic-who", "Who built the Titanic?", "Titanic Harland and Wolff"],
  ["r-india-gandhi", "What did Gandhi do for Indian independence?", "Gandhi Indian independence movement"],
  ["r-mandela-pr", "How long was Nelson Mandela in prison?", "Nelson Mandela imprisonment Robben Island"],
  ["r-austen", "When was Pride and Prejudice published?", "Pride and Prejudice 1813"],
  ["r-achebe", "Where was Chinua Achebe born?", "Chinua Achebe birthplace Ogidi"],
  ["r-ohm-law", "What is Ohm's law?", "Ohm's law voltage current resistance"],
  ["r-volta-pile", "What was the voltaic pile?", "voltaic pile Volta battery"],
  ["r-rickets", "How is rickets prevented?", "rickets prevention vitamin D sunlight"],
  ["r-scurvy-food", "Which foods prevent scurvy?", "scurvy vitamin C citrus"],
  ["r-bile-what", "What does bile do in digestion?", "bile digestion fat emulsification"],
  ["r-natgas-use", "What is natural gas used for?", "natural gas uses heating"],
  ["r-onew", "Aedes?", "aedes"],
  ["r-nonsense", "What is a glimbrax trowel?", "glimbrax trowel"],
  ["r-nonsense2", "Tell me about vexillar quodlings in Pranth", "vexillar quodlings Pranth"],
  ["r-accents", "Where is Brasília and what is Curaçao?", "Brasília Curaçao"]
].map(function (a) { return { id: a[0], q: a[1], query: a[2] }; });
var ALL = FIX.concat(MINE);

// ---------- the stand-in Kiwix (rl1's tables) ----------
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
function entry(book, kind) {
  return "<entry><id>urn:" + book + "</id><title>" + (kind === "med" ? "WikiMed" : "Wikipedia") + "</title><name>" + book.replace(/_(mini|nopic|maxi)_\d{4}-\d{2}$/, "") +
    "</name><flavour>" + /_(mini|nopic|maxi)_/.exec(book)[1] + "</flavour><language>eng</language><articleCount>1000</articleCount>" +
    "<tags>_ftindex:yes</tags><link type=\"text/html\" href=\"/content/" + book + "\"/></entry>";
}
function catalog(o) {
  var c = o.cat || "two", es = c === "one" ? entry(MINI) : c === "three" ? entry(MINI) + entry(FULL) + entry(MED, "med") : entry(MINI) + entry(FULL);
  return "<?xml version=\"1.0\" encoding=\"UTF-8\"?><feed xmlns=\"http://www.w3.org/2005/Atom\">" + es + "</feed>";
}
function words(s) { return String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean); }
function searchHits(pattern, n, o, v2) {
  var ws = words(pattern), out = [];
  TITLES.forEach(function (t) { var tw = words(t); if (ws.length && ws.every(function (w) { return tw.some(function (x) { return x.slice(0, 5) === w.slice(0, 5); }); })) out.push(t); });
  if (!o.sparse) for (var k = 1; out.length < n && k <= 20; k++) out.push(cap(ws.join(" ")) + " (topic " + k + ")" + (v2 ? " v2" : ""));
  if (v2) out.reverse();
  return out.slice(0, n);
}
function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function rss(book, ts) {
  return "<?xml version=\"1.0\" encoding=\"UTF-8\"?><rss version=\"2.0\"><channel><title>Search</title>" + ts.map(function (t) {
    return "<item><title>" + esc(t) + "</title><link>/content/" + book + "/A/" + encodeURIComponent(t.replace(/ /g, "_")) + "</link><description>" + esc(t) + " text</description></item>";
  }).join("") + "</channel></rss>";
}
function article(title) {
  var e = esc(title), ws = words(title);
  return "<html><head><title>" + e + "</title></head><body><div id=\"mw-content-text\"><p>" + e + " is the subject of this article, about " + ws.join(" and ") +
    ". It was described in 1900 by several writers who studied it.</p><p>The " + e + " has a long history, and " + ws.join(", ") + " are discussed in many books and papers.</p></div></body></html>";
}
function limitOf(url) { return /\/suggest\?/.test(url) ? 6000 : /\/catalog\//.test(url) ? 5000 : 10000; }

// o: { F, delay(ctx)->page ms, workers (Infinity|k), ps: {cap, work(ctx)->page ms alone}, keepAborted, body(ctx)->page ms for text(),
//      kindOf(ctx)->"" | "500" | "503", v2(ctx)->bool (search answer variant), cat, sparse, catVer }
// ctx: { url, path, n (asks of this url so far, this one included), g (library requests so far), t (page ms since boot), sinceLook (page ms since the lookup began), st }
function boot(js, o) {
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: PAGE, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, F = o.F || 1, T0 = Date.now();
  var st = { log: [], inflight: 0, maxIn: 0, count: {}, g: 0, pageUnh: [], look: -1, lookT: 0, recent: [], catN: 0 };
  w.addEventListener("unhandledrejection", function (e) { st.pageUnh.push(String(e.reason && e.reason.message || e.reason).slice(0, 160)); });
  var ost = w.setTimeout.bind(w);
  w.setTimeout = function (fn, ms) { return ost(fn, (ms || 0) * F); };
  function pms() { return (Date.now() - T0) / F; }
  // servers: unlimited (each request its own delay), k workers FIFO, or processor sharing (cap at once, the rest FIFO)
  var queue = [], busy = 0, ps = [], psLast = 0, psTimer = null;
  function pumpK() {
    while (busy < o.workers && queue.length) {
      var r = queue.shift();
      if (r.aborted && !o.keepAborted) continue;
      busy++; r.srvStart = Date.now();
      (function (r) { setTimeout(function () { busy--; r.finish(); pumpK(); }, r.d * F); })(r);
    }
  }
  function psAdvance() {
    var now = Date.now(), el = now - psLast; psLast = now;
    if (ps.length) ps.forEach(function (r) { r.rem -= el / ps.length; });
  }
  function psSchedule() {
    if (psTimer) clearTimeout(psTimer);
    psTimer = null;
    while (ps.length < o.ps.cap && queue.length) { var r = queue.shift(); if (r.aborted && !o.keepAborted) continue; r.rem = r.d * F; ps.push(r); }
    if (!ps.length) return;
    var m = Math.min.apply(null, ps.map(function (r) { return r.rem; }));
    psTimer = setTimeout(function () {
      psAdvance();
      var done = ps.filter(function (r) { return r.rem <= 0.5; });
      ps = ps.filter(function (r) { return r.rem > 0.5; });
      done.forEach(function (r) { r.finish(); });
      psSchedule();
    }, Math.max(0, m * ps.length));
  }
  function resp(status, body, type, bodyMs, signal) {
    return { ok: status >= 200 && status < 300, status: status, statusText: "", headers: { get: function () { return type || "application/json"; } },
      text: function () {
        if (!bodyMs) return Promise.resolve(body);
        return new Promise(function (res, rej) {
          var done = false;
          if (signal) signal.addEventListener("abort", function () { if (!done) { done = true; var e = new Error("The operation was aborted."); e.name = "AbortError"; rej(e); } });
          setTimeout(function () { if (!done) { done = true; res(body); } }, bodyMs * F);
        });
      } };
  }
  w.fetch = function (u, opts) {
    var x = new w.URL(String(u), PAGE);
    if (x.host !== LIBH) return Promise.resolve(resp(x.pathname === "/health" ? 200 : 404, "{}"));
    var p = x.pathname, q = x.searchParams, url = p + x.search, signal = opts && opts.signal;
    if (p === "/catalog/v2/entries") {
      st.catN++;
      var cv = o.catVer ? o.catVer(st.catN) : null;
      return new Promise(function (res) { setTimeout(function () { res(resp(200, catalog(cv || o), "application/atom+xml")); }, 1); });
    }
    var n = st.count[url] = (st.count[url] || 0) + 1, g = ++st.g, tnow = pms();
    st.recent.push(tnow);
    var ctx = { url: url, path: p, n: n, g: g, t: tnow, sinceLook: tnow - st.lookT, st: st };
    var rec = { url: url, t: tnow, end: null, aborted: false, n: n, g: g, look: st.look, kind: "ok", limit: limitOf(url) };
    st.log.push(rec);
    st.inflight++; if (st.inflight > st.maxIn) st.maxIn = st.inflight;
    var kind = o.kindOf ? o.kindOf(ctx) || "" : "";
    rec.kind = kind || "ok";
    var bodyMs = o.body ? o.body(ctx) : 0, answer;
    if (kind === "500" || kind === "503") answer = resp(+kind, "no", "text/plain");
    else if (p === "/suggest") {
      var term = String(q.get("term") || ""), ex = exactTitle(term, o), hits = [];
      if (ex) hits.push({ kind: "path", path: "A/" + ex.replace(/ /g, "_"), value: ex });
      hits.push({ kind: "path", path: "A/" + cap(term).replace(/ /g, "_") + "_(disambiguation)", value: cap(term) + " (disambiguation)" });
      hits.push({ kind: "pattern", value: term + " <b>containing</b>" });
      answer = resp(200, JSON.stringify(hits), "application/json", bodyMs, signal);
    } else if (p === "/search") answer = resp(200, rss(q.get("books.name"), searchHits(q.get("pattern"), parseInt(q.get("pageLength"), 10) || 8, o, o.v2 && o.v2(ctx))), "application/rss+xml", bodyMs, signal);
    else {
      var m = /^\/raw\/([^\/]+)\/content\/A\/(.+)$/.exec(p);
      answer = m ? resp(200, article(decodeURIComponent(m[2]).replace(/_/g, " ")), "text/html", bodyMs, signal) : resp(404, "x");
    }
    var d = o.ps ? o.ps.work(ctx) : o.delay(ctx);
    rec.d = d;
    return new Promise(function (res, rej) {
      var settled = false;
      function fin(fnc, v) { if (settled) return; settled = true; st.inflight--; rec.end = pms(); fnc(v); }
      var r = { d: d, aborted: false, finish: function () { if (kind === "hang") return; fin(res, answer); } };
      if (signal) signal.addEventListener("abort", function () {
        r.aborted = true; rec.aborted = true; rec.abortAt = pms(); var e = new Error("The operation was aborted."); e.name = "AbortError"; fin(rej, e);
        if (o.ps && !o.keepAborted) { psAdvance(); ps = ps.filter(function (z) { return z !== r; }); psSchedule(); }
      });
      if (o.ps) { psAdvance(); queue.push(r); psSchedule(); }
      else if (o.workers && o.workers < Infinity) { queue.push(r); pumpK(); }
      else setTimeout(r.finish, d * F);
    });
  };
  w.eval(js);
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  // what the engine asks, seen at the hook, with each ask's outcome (the hook is looked up at every call)
  var asks = [], L = w.Lantern;
  if (typeof L.libraryFetch === "function") {
    var orig = L.libraryFetch;
    L.libraryFetch = function (url, ms) {
      var x = new w.URL(String(url), PAGE), a = { url: x.pathname + x.search, t: pms(), ms: ms, look: st.look, res: null, end: null };
      asks.push(a);
      var pr = orig.apply(this, arguments);
      Promise.resolve(pr).then(function () { a.res = "ok"; a.end = pms(); }, function (e) { a.res = (e && e.name) || "Error"; a.msg = String(e && e.message || e); a.end = pms(); });
      return pr;
    };
  }
  return { w: w, L: L, st: st, asks: asks, errs: errs, F: F, pms: pms };
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function recOf(res) {
  if (!res) return res;
  return { query: res.query, book: res.book, detail: res.detail,
    sources: (res.sources || []).map(function (s) { return [s.n, s.title, s.book, s.path, s.text]; }),
    more: (res.more || []).map(function (s) { return [s.n, s.title, s.path, s.text]; }), prompt: res.prompt, morePrompt: res.morePrompt };
}
async function ready(B) { for (var i = 0; i < 400 && !(B.L.library.ready && B.L.library.ready()); i++) await sleep(5); }
function clockDiff(c0, c1) { var o = {}; for (var k in c1) o[k] = Math.round((c1[k] - c0[k]) * 10) / 10; return o; }
async function one(B, Q, lopts, k) {
  var LIB = B.L.library, st = B.st, n0 = st.log.length, a0 = B.asks.length, c0 = LIB.clock(), u0 = unhandled.length, pu0 = st.pageUnh.length;
  st.look = k; st.lookT = B.pms();
  var t0 = Date.now(), out = { k: k };
  try { out.rec = recOf(await LIB.lookup(Q.q, Q.query, lopts || {})); } catch (e) { out.rejected = String(e && e.message || e); }
  out.ms = (Date.now() - t0) / B.F;
  out.clock = clockDiff(c0, LIB.clock());
  out.n0 = n0; out.a0 = a0; out.settle = B.pms();
  out.unh = unhandled.length - u0 + st.pageUnh.length - pu0;
  return out;
}
// a pass: boot, then each question in turn, no pause between lookups (the next starts while the last's guesses are out)
async function pass(js, o, qs, lopts, gap) {
  var B = boot(js, o); await ready(B);
  var rows = [];
  for (var k = 0; k < qs.length; k++) { var r = await one(B, qs[k], qs[k].opts || lopts, k); r.id = qs[k].id; rows.push(r); if (gap) await sleep(gap); }
  await sleep(Math.max(200, (o.tail || 0) * B.F));
  rows.forEach(function (r) {
    r.log = B.st.log.filter(function (x) { return x.look === r.k; });
    r.asks = B.asks.filter(function (a) { return a.look === r.k; });
  });
  B.final = { inflight: B.st.inflight, maxIn: B.st.maxIn, pageUnh: B.st.pageUnh.slice() };
  try { B.w.close(); } catch (e) { }
  return { rows: rows, B: B };
}
var cases = [], summary = {}, cid = 0;
function urlsOf(log) { return log.map(function (x) { return x.url; }); }
function msub(a, b) { var c = {}; b.forEach(function (u) { c[u] = (c[u] || 0) + 1; }); return a.filter(function (u) { if (c[u]) { c[u]--; return false; } return true; }); }
// verdict: "differs" (the promise broken by the candidate), "order-dependent server" (differs, and the server's answer to an
// address depends on what came before it), "leak" (same record, but an ask aborted before its limit / a rejection unhandled)
function compare(condName, condition, baseRows, candRows, qs, lopts, opt) {
  opt = opt || {};
  var tally = { lookups: candRows.length, same: 0, differs: 0, "order-dependent server": 0, leak: 0 };
  candRows.forEach(function (c, i) {
    var b = baseRows[i], Q = qs[i];
    var same = J(b.rec) === J(c.rec) && b.rejected === c.rejected;
    var early = (c.asks || []).filter(function (a) { return a.res === "AbortError" && a.end - a.t < (a.ms || 10000) * 0.95; });
    var leak = c.unh > 0 || early.length > 0;
    var verdict = same ? (leak ? "leak" : "same") : (opt.orderDep ? "order-dependent server" : "differs");
    tally[verdict]++;
    var detail = "";
    if (!same) {
      if (b.rejected || c.rejected) detail = "base " + (b.rejected ? "rejected: " + b.rejected : "resolved") + "; candidate " + (c.rejected ? "rejected: " + c.rejected : "resolved");
      else if (!b.rec || !c.rec || !b.rec.sources || !c.rec.sources) {
        var bk = b.rec && typeof b.rec === "object" ? b.rec : { v: b.rec }, ck = c.rec && typeof c.rec === "object" ? c.rec : { v: c.rec };
        detail = "fields that differ: " + Object.keys(bk).filter(function (k) { return J(bk[k]) !== J(ck[k]); }).map(function (k) { return k + " base " + J(bk[k]).slice(0, 300) + " cand " + J(ck[k]).slice(0, 300); }).join("; ");
      }
      else {
        var bt = b.rec.sources.map(function (s) { return s[1]; }), ct = c.rec.sources.map(function (s) { return s[1]; });
        var bm = b.rec.more.map(function (s) { return s[1]; }), cm = c.rec.more.map(function (s) { return s[1]; });
        detail = "base sources " + J(bt) + " more " + J(bm) + "; candidate sources " + J(ct) + " more " + J(cm);
        if (J(bt) === J(ct) && J(bm) === J(cm)) detail += " (same titles; texts/prompt differ)";
      }
      // why: the engine's asks whose outcome differs (base: its own request; candidate: what the hook handed back)
      var bo = (b.log || []).map(function (x) { return x.url + " " + (x.aborted ? "TIMEOUT@" + Math.round(x.abortAt - x.t) : x.kind + "@" + Math.round(x.end - x.t)); });
      var co = (c.asks || []).map(function (a) { return a.url + " " + (a.res === "ok" ? "ok" : a.res) + "@" + Math.round(a.end - a.t); });
      var bfail = (b.log || []).filter(function (x) { return x.aborted || x.kind !== "ok"; }).map(function (x) { return x.url.slice(0, 110) + " " + (x.aborted ? "timeout after " + Math.round(x.abortAt - x.t) + " page-ms" : x.kind); });
      var cfail = (c.asks || []).filter(function (a) { return a.res !== "ok"; }).map(function (a) { return a.url.slice(0, 110) + " " + a.res + " " + Math.round(a.end - a.t) + " page-ms after ask"; });
      detail += "; base failed asks " + J(bfail.slice(0, 6)) + " (" + bfail.length + "); candidate failed asks " + J(cfail.slice(0, 6)) + " (" + cfail.length + ")";
      detail += "; requests base " + (b.log || []).length + " cand " + (c.log || []).length;
    } else if (leak) detail = "unhandled " + c.unh + "; asks aborted before their limit: " + J(early.map(function (a) { return a.url + " after " + Math.round(a.end - a.t) + " of " + a.ms; }).slice(0, 4));
    cases.push({ id: (OUT ? OUT + "-" : "r") + (++cid), condition: condName + ": " + condition, question: Q.q, query: Q.query, opts: Q.opts || lopts || {}, verdict: verdict, detail: detail,
      base: { pageMs: Math.round(b.ms), requests: (b.log || []).length, clock: b.clock }, cand: { pageMs: Math.round(c.ms), requests: (c.log || []).length, asks: (c.asks || []).length, clock: c.clock } });
  });
  summary[condName] = Object.assign({ condition: condition }, tally, opt.extra || {});
  console.log(condName + ": " + J(tally) + (opt.extra ? " " + J(opt.extra).slice(0, 600) : ""));
  return tally;
}
// lateness against the limit: base = each request from send to answer (or its timeout); cand = each ask from ask to the answer handed back
function lateBase(rows) {
  var o = { maxRatioAnswered: 0, timeouts: 0, over90: 0, worst: "" };
  rows.forEach(function (r) { (r.log || []).forEach(function (x) {
    if (x.aborted) { o.timeouts++; return; }
    if (x.end === null) return;
    var q = (x.end - x.t) / x.limit; if (q > 0.9) o.over90++;
    if (q > o.maxRatioAnswered) { o.maxRatioAnswered = Math.round(q * 1000) / 1000; o.worst = x.url.slice(0, 90); }
  }); });
  return o;
}
function lateCand(rows) {
  var o = { maxRatioAnswered: 0, timeouts: 0, over90: 0, worst: "", sentAheadAsked: 0, maxHeadStartPageMs: 0 };
  rows.forEach(function (r) {
    var first = {}; (r.log || []).forEach(function (x) { if (!(x.url in first)) first[x.url] = x; });
    (r.asks || []).forEach(function (a) {
      if (a.res === "AbortError") { o.timeouts++; (o.timedOut = o.timedOut || []).push(r.id + " " + a.url.slice(0, 80)); return; }
      if (a.end === null) return;
      var q = (a.end - a.t) / (a.ms || 10000); if (q > 0.9) o.over90++;
      if (q > o.maxRatioAnswered) { o.maxRatioAnswered = Math.round(q * 1000) / 1000; o.worst = a.url.slice(0, 90); }
      // sent ahead: the address's first request went out before any ask of it (a reuse of an answer is not counted)
      var f = first[a.url], firstAsk = (r.asks || []).filter(function (z) { return z.url === a.url; })[0];
      if (f && firstAsk === a && f.t < a.t - 0.5) { o.sentAheadAsked++; if (a.t - f.t > o.maxHeadStartPageMs) o.maxHeadStartPageMs = Math.round(a.t - f.t); }
    });
  });
  return o;
}
function want(n) { return !ONLY.length || ONLY.some(function (x) { return n === x || n.indexOf(x + "-") === 0; }); }
function cut(qs) { return QUICK ? qs.slice(0, 5) : qs; }
function sum(rows, f) { return rows.reduce(function (a, r) { return a + f(r); }, 0); }
function u(lo, hi, s) { return lo + (hi - lo) * hrand(s); }

(async function () {
  var conds = [];
  // ======== 1. the 400 ms edge, servers that change speed, and the limits ========
  // A1: one worker; quick (80-300 page-ms) for the first 600 page-ms of each lookup, then slow (2-5 s). F 0.1.
  conds.push(["A1-quick-then-slow", "one worker FIFO, aborted still served; a request sent in the first 600 page-ms of its lookup takes 80-300 ms, after that 2000-5000 ms (sha256 'A1|url|n'); x0.1",
    function () { return { F: 0.1, workers: 1, keepAborted: true, delay: function (c) { return c.sinceLook < 600 ? u(80, 300, "A1|" + c.url + "|" + c.n) : u(2000, 5000, "A1b|" + c.url + "|" + c.n); } }; }, ALL.slice(0, 40)]);
  // A2: the reverse: slow for the first 3 s of a lookup, then quick
  conds.push(["A2-slow-then-quick", "one worker FIFO; first 3000 page-ms of a lookup 1500-3000 ms a request, after that 60-250 ms; x0.1",
    function () { return { F: 0.1, workers: 1, keepAborted: true, delay: function (c) { return c.sinceLook < 3000 ? u(1500, 3000, "A2|" + c.url + "|" + c.n) : u(60, 250, "A2b|" + c.url + "|" + c.n); } }; }, ALL.slice(40, 70)]);
  // A3: every 5th request the server sees (counted over the page) takes 2000-7000 ms; the rest 60-300. Serial and parallel.
  conds.push(["A3-every5th-serial", "one worker FIFO, aborted still served; the server's every 5th library request 2000-7000 ms, others 60-300 ms (sha256 'A3|url|g'); x0.1",
    function () { return { F: 0.1, workers: 1, keepAborted: true, delay: function (c) { return c.g % 5 === 0 ? u(2000, 7000, "A3|" + c.url + "|" + c.g) : u(60, 300, "A3s|" + c.url + "|" + c.g); } }; }, ALL.slice(0, 50)]);
  conds.push(["A3-every5th-parallel", "unlimited workers; every 5th library request 2000-7000 ms, others 60-300 ms; x0.1",
    function () { return { F: 0.1, workers: Infinity, delay: function (c) { return c.g % 5 === 0 ? u(2000, 7000, "A3|" + c.url + "|" + c.g) : u(60, 300, "A3s|" + c.url + "|" + c.g); } }; }, ALL.slice(50, 100)]);
  // A4: two workers, 300-2500 ms each
  conds.push(["A4-two-workers", "two workers FIFO, aborted still served; 300-2500 ms a request (sha256 'A4|url|n'); x0.1",
    function () { return { F: 0.1, workers: 2, keepAborted: true, delay: function (c) { return u(300, 2500, "A4|" + c.url + "|" + c.n); } }; }, ALL.slice(20, 60)]);
  // A5: a shared disk: 4 at once, each slower by the number in service (processor sharing), 150 ms alone; more than 4 wait
  conds.push(["A5-shared-disk", "processor sharing, 4 in service (more wait FIFO), 150 page-ms of work each (4 at once: 600 each), aborted still served; x0.25",
    function () { return { F: 0.25, ps: { cap: 4, work: function () { return 150; } }, keepAborted: true }; }, ALL.slice(60, 100)]);
  conds.push(["A5b-shared-disk-slow", "processor sharing, 4 in service, 120-900 page-ms of work each (sha256 'A5b|url|n'), aborted dropped; x0.1",
    function () { return { F: 0.1, ps: { cap: 4, work: function (c) { return u(120, 900, "A5b|" + c.url + "|" + c.n); } }, keepAborted: false }; }, ALL.slice(0, 30)]);
  // A6: answers just under and just over the limit when asked alone; the rest quick. Parallel (no queue) and one worker.
  function edge(tag) { return function (c) { var h = hrand(tag + "|" + c.url), L = limitOf(c.url); return h < 0.10 ? L * 1.04 : h < 0.20 ? L * 0.96 : u(40, 200, tag + "q|" + c.url + "|" + c.n); }; }
  conds.push(["A6-edge-parallel", "unlimited workers; 10% of addresses (sha256 'A6|url') answer at 1.04 x their limit, 10% at 0.96 x, the rest 40-200 ms; x0.1",
    function () { return { F: 0.1, workers: Infinity, delay: edge("A6") }; }, ALL.slice(0, 50)]);
  conds.push(["A6-edge-serial", "one worker FIFO, aborted still served; the same edge addresses ('A6s'); x0.1",
    function () { return { F: 0.1, workers: 1, keepAborted: true, delay: edge("A6s") }; }, ALL.slice(50, 80)]);
  // A7: the slow ones fixed per ADDRESS (not by the server's count, which depends on order): 20% of addresses 2000-7000 ms
  function slowAddr(tag) { return function (c) { return hrand(tag + "|" + c.url) < 0.2 ? u(2000, 7000, tag + "s|" + c.url) : u(60, 300, tag + "q|" + c.url + "|" + c.n); }; }
  conds.push(["A7-slowaddr-serial", "one worker FIFO, aborted still served; 20% of addresses (sha256 'A7|url') take 2000-7000 ms every time, the rest 60-300 ms; x0.1",
    function () { return { F: 0.1, workers: 1, keepAborted: true, delay: slowAddr("A7") }; }, ALL.slice(0, 40)]);
  conds.push(["A7-slowaddr-parallel", "unlimited workers; 20% of addresses (sha256 'A7p|url') 2000-7000 ms every time, the rest 60-300 ms; x0.1",
    function () { return { F: 0.1, workers: Infinity, delay: slowAddr("A7p") }; }, ALL.slice(40, 100)]);
  conds.push(["A7-slowaddr-two", "two workers FIFO, aborted dropped; 20% of addresses ('A7t') 2000-7000 ms, the rest 60-300 ms; x0.1",
    function () { return { F: 0.1, workers: 2, keepAborted: false, delay: slowAddr("A7t") }; }, ALL.slice(60, 100)]);
  for (var ci = 0; ci < conds.length; ci++) {
    var C = conds[ci]; if (!want(C[0])) continue;
    var qs = cut(C[3]), b = await pass(BASE_JS, C[2](), qs), c = await pass(CAND_JS, C[2](), qs);
    compare(C[0], C[1], b.rows, c.rows, qs, {}, { orderDep: /every5th/.test(C[0]), extra: { base: lateBase(b.rows), cand: lateCand(c.rows), maxInBase: b.B.final.maxIn, maxInCand: c.B.final.maxIn,
      requests: [sum(b.rows, function (r) { return r.log.length; }), sum(c.rows, function (r) { return r.log.length; })],
      pageSeconds: [Math.round(sum(b.rows, function (r) { return r.ms; }) / 100) / 10, Math.round(sum(c.rows, function (r) { return r.ms; }) / 100) / 10] } });
  }

  // ======== 2. stateful servers ========
  var conds2 = [];
  conds2.push(["B1-ratelimit", "parallel 150-450 ms (sha256 'B1|url|n'); a request that is the 5th or later sent within the last 1000 page-ms answers 503 (a rate limit of 4 a second); x0.25",
    function () { return { F: 0.25, workers: Infinity, delay: function (c) { return u(150, 450, "B1|" + c.url + "|" + c.n); },
      kindOf: function (c) { var r = c.st.recent, k = 0; for (var i = r.length - 1; i >= 0 && r[i] > c.t - 1000; i--) k++; return k >= 5 ? "503" : ""; } }; }, ALL.slice(0, 40)]);
  conds2.push(["B2-firstever", "parallel 10-60 ms; every address fails (500) the first time it is ever asked on the page, answers after", function () {
    return { F: 1, workers: Infinity, delay: function (c) { return u(10, 60, "B2|" + c.url + "|" + c.n); }, kindOf: function (c) { return c.n === 1 ? "500" : ""; } }; }, ALL.slice(40, 70)]);
  conds2.push(["B3-second-different", "parallel 10-60 ms; a search answered a second time (or later) on the page gives other hits (reversed, ' v2' titles)", function () {
    return { F: 1, workers: Infinity, delay: function (c) { return u(10, 60, "B3|" + c.url + "|" + c.n); }, v2: function (c) { return c.n >= 2; } }; }, ALL.slice(0, 40).concat(ALL.slice(0, 10))]);
  conds2.push(["B4-flaky", "parallel 10-60 ms; each request (not each address) fails 500 with probability 0.15 (sha256 'B4|url|n')", function () {
    return { F: 1, workers: Infinity, delay: function (c) { return u(10, 60, "B4d|" + c.url + "|" + c.n); }, kindOf: function (c) { return hrand("B4|" + c.url + "|" + c.n) < 0.15 ? "500" : ""; } }; }, ALL.slice(70, 100)]);
  for (var cj = 0; cj < conds2.length; cj++) {
    var C2 = conds2[cj]; if (!want(C2[0])) continue;
    var q2 = cut(C2[3]), b2 = await pass(BASE_JS, C2[2](), q2), c2 = await pass(CAND_JS, C2[2](), q2);
    // is the base itself stable under this server? the same pass twice from a fresh boot is the same; so a difference is about order
    compare(C2[0], C2[1], b2.rows, c2.rows, q2, {}, { orderDep: true, extra: {
      failedRequests: [sum(b2.rows, function (r) { return r.log.filter(function (x) { return x.kind !== "ok"; }).length; }), sum(c2.rows, function (r) { return r.log.filter(function (x) { return x.kind !== "ok"; }).length; })],
      requests: [sum(b2.rows, function (r) { return r.log.length; }), sum(c2.rows, function (r) { return r.log.length; })] } });
  }

  // ======== 3. aborts: back to back with no pause, the same question twice in a row, staggered and 5 at once ========
  if (want("C1")) {
    var qC = cut([].concat.apply([], ALL.slice(0, 30).map(function (Q) { return [Q, Q]; })));   // each question twice in a row: the second asks what the first sent ahead
    var mkC = function () { return { F: 1, workers: Infinity, delay: function (c) { return u(30, 250, "C1|" + c.url + "|" + c.n); } }; };
    var bC = await pass(BASE_JS, mkC(), qC), cC = await pass(CAND_JS, mkC(), qC);
    var abortedAhead = sum(cC.rows, function (r) { return r.log.filter(function (x) { return x.aborted; }).length; });
    var crossed = 0; cC.rows.forEach(function (r) { r.asks.forEach(function (a) { if (a.res === "AbortError") crossed++; }); });
    compare("C1-twice-in-a-row", "parallel 30-250 ms, page timers 1x; each question asked twice back to back (no pause), the second lookup asks the addresses the first sent ahead and had aborted", bC.rows, cC.rows, qC, {},
      { extra: { requestsAbortedAtLookupEnd: abortedAhead, engineAsksThatGotAbortError: crossed } });
  }
  if (want("C2")) {
    var qC2 = cut([].concat.apply([], ALL.slice(30, 50).map(function (Q) { return [Q, Q]; })));
    var mkC2 = function () { return { F: 0.1, workers: 1, keepAborted: false, delay: function (c) { return u(50, 380, "C2|" + c.url + "|" + c.n); } }; };
    var bC2 = await pass(BASE_JS, mkC2(), qC2), cC2 = await pass(CAND_JS, mkC2(), qC2);
    compare("C2-twice-serial", "one worker FIFO, aborted dropped from the queue, 50-380 ms (just under QUICK), x0.1; each question twice back to back", bC2.rows, cC2.rows, qC2, {},
      { extra: { aborted: sum(cC2.rows, function (r) { return r.log.filter(function (x) { return x.aborted; }).length; }), abortErrorsToEngine: sum(cC2.rows, function (r) { return r.asks.filter(function (a) { return a.res === "AbortError"; }).length; }) } });
  }
  // staggered and at once: lookup A, then B started d ms later (A has guesses out), same or another question; then 5 at once
  async function together(js, groups, o) {
    var B = boot(js, o); await ready(B); var out = [], LIB = B.L.library, idx = 0;
    for (var g = 0; g < groups.length; g++) {
      var u0 = unhandled.length, gr = groups[g], ps = [];
      for (var i = 0; i < gr.qs.length; i++) {
        if (i && gr.stagger) await sleep(gr.stagger * B.F);
        B.st.look = idx + i;
        ps.push(LIB.lookup(gr.qs[i].q, gr.qs[i].query, {}).then(recOf, function (e) { return { rejected: String(e && e.message || e) }; }));
      }
      var rs = await Promise.all(ps);
      rs.forEach(function (r, i) { out.push({ k: idx + i, rec: r && r.rejected ? undefined : r, rejected: r && r.rejected, unh: unhandled.length - u0, ms: 0, clock: {} }); });
      idx += gr.qs.length;
    }
    await sleep(300);
    out.forEach(function (r) { r.log = B.st.log.filter(function (x) { return x.look === r.k; }); r.asks = B.asks.filter(function (a) { return a.look === r.k; }); });
    out.final = { maxIn: B.st.maxIn, inflight: B.st.inflight, pageUnh: B.st.pageUnh.length };
    return out;
  }
  if (want("C3")) {
    var groups = [], flat = [];
    for (var gi = 0; gi < (QUICK ? 2 : 12); gi++) {
      var a = ALL[40 + gi], bq = gi % 2 ? ALL[40 + gi] : ALL[60 + gi];
      groups.push({ qs: [a, bq], stagger: 60 + 40 * (gi % 4) });
    }
    for (var g5 = 0; g5 < (QUICK ? 1 : 6); g5++) groups.push({ qs: ALL.slice(70 + g5 * 5, 75 + g5 * 5) });
    groups.push({ qs: [ALL[80], ALL[80], ALL[80], ALL[80], ALL[80]] });
    groups.forEach(function (gr) { flat = flat.concat(gr.qs); });
    var mkT = function () { return { F: 1, workers: Infinity, delay: function (c) { return u(20, 200, "C3|" + c.url + "|" + c.n); } }; };
    var bT = await together(BASE_JS, groups, mkT()), cT = await together(CAND_JS, groups, mkT());
    compare("C3-staggered-and-five", "parallel 20-200 ms; pairs: lookup A, then lookup B started 60-180 ms later while A's guesses are out (same question every other pair); then groups of 5 started at once (one group of the same question five times)",
      bT, cT, flat, {}, { extra: { abortedRequests: sum(cT, function (r) { return r.log.filter(function (x) { return x.aborted; }).length; }),
        abortedThenAskedByAnother: sum(cT, function (r) { return r.log.filter(function (x) { return x.aborted && cT.some(function (o) { return o.k !== r.k && o.asks.some(function (a) { return a.url === x.url && a.t <= x.abortAt; }); }); }).length; }),
        maxInBase: bT.final.maxIn, maxInCand: cT.final.maxIn, abortErrorsToEngine: sum(cT, function (r) { return r.asks.filter(function (a) { return a.res === "AbortError"; }).length; }) } });
  }

  // C4: a lookup that throws with its guesses out (LIB.keywords throws on the call joining query and question: after both
  // searches, when the articles are already sent ahead), then AT ONCE the same question again, which asks those very addresses
  if (want("C4")) {
    var mkC4 = function () { return { F: 1, workers: Infinity, delay: function (c) { return /^\/raw\//.test(c.path) ? u(250, 390, "C4r|" + c.url + "|" + c.n) : u(20, 120, "C4|" + c.url + "|" + c.n); } }; };
    async function throwThenSame(js) {
      var B = boot(js, mkC4()); await ready(B); var LIB = B.L.library, kw = LIB.keywords, armed = false, out = [], qs = cut(ALL.slice(0, 30)), k = 0;
      LIB.keywords = function (t) { if (armed && t === armed) throw new Error("engine broke part way"); return kw.apply(this, arguments); };
      for (var i = 0; i < qs.length; i++) {
        var Q = qs[i], qq = Q.query && /\w/.test(Q.query) ? Q.query : Q.q;
        armed = qq + " " + Q.q; var r1 = await one(B, Q, {}, k++);
        armed = false; var r2 = await one(B, Q, {}, k++);
        out.push(r1, r2);
      }
      await sleep(600);
      out.forEach(function (r) { r.log = B.st.log.filter(function (x) { return x.look === r.k; }); r.asks = B.asks.filter(function (a) { return a.look === r.k; }); });
      return out;
    }
    var bC4 = await throwThenSame(BASE_JS), cC4 = await throwThenSame(CAND_JS), qC4 = [];
    cut(ALL.slice(0, 30)).forEach(function (Q) { qC4.push(Q, Q); });
    compare("C4-throw-then-same", "parallel; articles 250-390 ms, the rest 20-120 ms; each question's lookup throws after its two searches (articles sent ahead), then the same question at once, no pause",
      bC4, cC4, qC4, {}, { extra: { abortedRequests: sum(cC4, function (r) { return r.log.filter(function (x) { return x.aborted; }).length; }),
        nextLookupAsksOfAbortedAddresses: sum(cC4, function (r, i) { return r.log.filter(function (x) { return x.aborted; }).filter(function (x) { var nx = cC4[cC4.indexOf(r) + 1]; return nx && nx.asks.some(function (a) { return a.url === x.url; }); }).length; }),
        abortErrorsToEngine: sum(cC4, function (r) { return r.asks.filter(function (a) { return a.res === "AbortError"; }).length; }),
        unhandled: sum(cC4, function (r) { return r.unh; }) } });
  }
  // ======== 4. sent ahead long before it is asked; bodies that arrive slowly ========
  if (want("D1")) {
    // headers at once (40-200 ms), the body of 15% of addresses 1.5 x the limit later; the rest of the bodies at once
    var mkD = function () { return { F: 0.1, workers: Infinity, delay: function (c) { return u(40, 200, "D1|" + c.url + "|" + c.n); },
      body: function (c) { return hrand("D1b|" + c.url) < 0.15 ? limitOf(c.url) * 1.5 : 0; } }; };
    var qD = cut(ALL.slice(10, 50));
    var bD = await pass(BASE_JS, mkD(), qD), cD = await pass(CAND_JS, mkD(), qD);
    compare("D1-slow-body", "parallel, headers 40-200 ms; the body (text()) of 15% of addresses (sha256 'D1b|url') arrives 1.5 x the limit after the headers; x0.1", bD.rows, cD.rows, qD, {},
      { extra: { base: lateBase(bD.rows), cand: lateCand(cD.rows) } });
  }
  if (want("D2")) {
    // headers late: 1.2 x the limit for 12% of addresses, but quick server otherwise: the first answers come quick (so guesses go out)
    var mkD2 = function () { return { F: 0.1, workers: Infinity, delay: function (c) { var h = hrand("D2|" + c.url); return h < 0.12 ? limitOf(c.url) * 1.2 : u(30, 150, "D2q|" + c.url + "|" + c.n); } }; };
    var qD2 = cut(ALL.slice(0, 40));
    var bD2 = await pass(BASE_JS, mkD2(), qD2), cD2 = await pass(CAND_JS, mkD2(), qD2);
    compare("D2-over-limit-sent-ahead", "parallel; 12% of addresses (sha256 'D2|url') answer 1.2 x their limit after sent, the rest 30-150 ms; x0.1", bD2.rows, cD2.rows, qD2, {},
      { extra: { base: lateBase(bD2.rows), cand: lateCand(cD2.rows) } });
  }

  // ======== 5. other callers of get(): the catalog read during a lookup, LIB.read and LIB.search called directly ========
  if (want("E1")) {
    // during a lookup, the library is checked again twice (the panel's Check, LIB.detect()); the shelf changes between them
    async function detectMid(js) {
      var o = { F: 1, workers: Infinity, delay: function (c) { return u(20, 120, "E1|" + c.url + "|" + c.n); }, catVer: function (n) { return n >= 3 ? { cat: "three" } : null; } };
      var B = boot(js, o); await ready(B); var LIB = B.L.library, out = [];
      var qs = cut(ALL.slice(0, 12));
      for (var i = 0; i < qs.length; i++) {
        B.st.look = i;
        var p = LIB.lookup(qs[i].q, qs[i].query, {});
        await sleep(30);
        await LIB.detect(); var n1 = LIB.state.books.length;
        await LIB.detect(); var n2 = LIB.state.books.length;
        var r = await p;
        out.push({ k: i, rec: { lookup: recOf(r), booksAfterChecks: [n1, n2], catalogRequests: B.st.catN }, unh: 0, log: [], asks: [], clock: {} });
        B.st.catN = 0;   // each lookup: the shelf changes from the 3rd catalog read on
      }
      return out;
    }
    var bE = await detectMid(BASE_JS), cE = await detectMid(CAND_JS);
    compare("E1-detect-during-lookup", "parallel 20-120 ms; LIB.detect() called twice during each lookup (the shelf grows to three books from the page's 3rd catalog read); record = the lookup, the book counts after each check, the catalog reads",
      bE, cE, cut(ALL.slice(0, 12)), {});
  }
  if (want("E2")) {
    // LIB.read and LIB.search called outside any lookup, twice each in a row: must be two requests each (no reuse across calls), none sent ahead
    var mkE = function () { return { F: 1, workers: Infinity, delay: function (c) { return u(10, 50, "E2|" + c.url + "|" + c.n); } }; };
    async function direct(js) {
      var B = boot(js, mkE()); await ready(B); var LIB = B.L.library, out = [], qs = cut(ALL.slice(40, 60));
      for (var i = 0; i < qs.length; i++) {
        B.st.look = i; var n0 = B.st.log.length;
        var s1 = await LIB.search(qs[i].query || qs[i].q, 10, false, qs[i].q), s2 = await LIB.search(qs[i].query || qs[i].q, 10, false, qs[i].q);
        var hit = s1[0], d1 = hit ? await LIB.read(hit) : null, d2 = hit ? await LIB.read(hit) : null;
        await sleep(60);
        var urls = urlsOf(B.st.log.slice(n0));
        out.push({ k: i, rec: { s1: J(s1), s2: J(s2), d: J(d1) === J(d2), urls: urls }, unh: 0, log: [], asks: [], clock: {} });
      }
      return out;
    }
    var bE2 = await direct(BASE_JS), cE2 = await direct(CAND_JS);
    compare("E2-direct-calls", "parallel 10-50 ms; outside any lookup: LIB.search twice, then LIB.read of its first hit twice; record = the hits, and the exact list of addresses sent", bE2, cE2, cut(ALL.slice(40, 60)), {});
  }

  // ======== 6. the clock under the plain 60 ms stand-in; 7. what wrong guesses cost ========
  if (want("F1")) {
    var mk6 = function (cat, sparse) { return function () { return { F: 1, workers: Infinity, delay: function () { return 60; }, cat: cat, sparse: sparse }; }; };
    var runs6 = [["F1-plain60", mk6("two", false), ALL, {}], ["F1-plain60-sparse", mk6("two", true), ALL, {}], ["F1-plain60-three-detail", mk6("three", false), cut(ALL.slice(0, 30)), { detail: true }]];
    summary.clock = {}; summary.cost = {};
    for (var r6 = 0; r6 < runs6.length; r6++) {
      var R = runs6[r6], q6 = cut(R[2]);
      var b6 = await pass(BASE_JS, R[1](), q6, R[3]), c6 = await pass(CAND_JS, R[1](), q6, R[3]);
      compare(R[0], "every request 60 ms, parallel, page timers 1x (the lead's stand-in); " + (R[0].indexOf("sparse") >= 0 ? "sparse: exact titles only from the table, no padding hits (the fallback search runs)" : R[0].indexOf("three") >= 0 ? "three books, {detail:true}" : "two books"), b6.rows, c6.rows, q6, R[3], {});
      var keys = ["lookupMs", "suggestMs", "searchMs", "pageMs", "parseMs", "cutMs", "suggests", "searches", "pages", "lookups"];
      var tot = {}; keys.forEach(function (k) { tot[k] = [Math.round(sum(b6.rows, function (r) { return r.clock[k]; })), Math.round(sum(c6.rows, function (r) { return r.clock[k]; }))]; });
      function med(rows, k) { var a = rows.map(function (r) { return r.clock[k]; }).sort(function (x, y) { return x - y; }); return Math.round(a[Math.floor(a.length / 2)]); }
      var medians = {}; ["lookupMs", "suggestMs", "searchMs", "pageMs", "parseMs", "cutMs"].forEach(function (k) { medians[k] = [med(b6.rows, k), med(c6.rows, k)]; });
      var countSame = b6.rows.filter(function (r, i) { var cc = c6.rows[i].clock; return r.clock.suggests === cc.suggests && r.clock.searches === cc.searches && r.clock.pages === cc.pages; }).length;
      // a part waited on less than one request (60 ms) means its answer was already in: time no longer per request
      var partsOver = c6.rows.filter(function (r) { var c = r.clock; return c.suggestMs + c.searchMs + c.pageMs + c.parseMs + c.cutMs > c.lookupMs + 5; }).length;
      summary.clock[R[0]] = { totals_base_cand: tot, medians_base_cand: medians, lookupsWithSameCounts: countSame + "/" + q6.length, candLookupsWherePartsExceedLookup: partsOver,
        msPerRequest: [Math.round((tot.suggestMs[0] + tot.searchMs[0] + tot.pageMs[0]) / (tot.suggests[0] + tot.searches[0] + tot.pages[0])), Math.round((tot.suggestMs[1] + tot.searchMs[1] + tot.pageMs[1]) / (tot.suggests[1] + tot.searches[1] + tot.pages[1]))] };
      // cost: requests the candidate sent that the base did not (multiset, per lookup)
      var extra = 0, baseN = 0, candN = 0, early = { n: 0, extra: 0, base: 0 }, fb = { n: 0, extra: 0, base: 0 }, other = { n: 0, extra: 0, base: 0 }, worst = [];
      b6.rows.forEach(function (r, i) {
        var bu = urlsOf(r.log), cu = urlsOf(c6.rows[i].log), ex = msub(cu, bu);
        baseN += bu.length; candN += cu.length; extra += ex.length;
        var fallback = bu.some(function (x) { return /pageLength=(12|6)$/.test(x); });
        var stopped = ex.some(function (x) { return /^\/suggest/.test(x); });
        var bin = fallback ? fb : stopped ? early : other; bin.n++; bin.extra += ex.length; bin.base += bu.length;
        worst.push([ex.length, r.id, ex.slice(0, 3)]);
      });
      worst.sort(function (a, b) { return b[0] - a[0]; });
      summary.cost[R[0]] = { lookups: q6.length, baseRequests: baseN, candRequests: candN, notSentByBase: extra, pct: Math.round(extra / baseN * 1000) / 10,
        stoppedEarly: early, fallback: fb, rest: other, worst: worst.slice(0, 3) };
      console.log(R[0] + " clock " + J(summary.clock[R[0]]) + "\n  cost " + J(summary.cost[R[0]]));
    }
  }

  // ======== the module taken out, under the hardest servers here ========
  if (want("G1")) {
    var DROP_JS = CAND_JS.replace(/[^\n]*MODULE: LIBRARY_PREFETCH - START[\s\S]*?MODULE: LIBRARY_PREFETCH - END[^\n]*\n?/, "");
    var mkG = function () { return { F: 0.1, workers: 1, keepAborted: true, delay: function (c) { return c.g % 5 === 0 ? u(2000, 7000, "G|" + c.url + "|" + c.g) : u(60, 300, "Gs|" + c.url + "|" + c.g); } }; };
    var qG = cut(ALL.slice(80, 100));
    var bG = await pass(BASE_JS, mkG(), qG), dG = await pass(DROP_JS, mkG(), qG);
    var seqDiff = bG.rows.filter(function (r, i) { return J(urlsOf(r.log)) !== J(urlsOf(dG.rows[i].log)); }).length;
    compare("G1-module-removed", "module removed (markers and all) against the base; one worker, every 5th request 2-7 s; x0.1", bG.rows, dG.rows, qG, {}, { extra: { requestSequencesDiffer: seqDiff, hook: typeof dG.B.L.libraryFetch } });
  }

  // ======== 8. house rules in the module's text ========
  var mod = /\/\/ MODULE: LIBRARY_PREFETCH - START([\s\S]*?)\/\/ MODULE: LIBRARY_PREFETCH - END/.exec(CAND_SRC), body = mod ? mod[1] : "";
  var code = body.split("\n").map(function (l) { return l.replace(/^\s*\/\/.*$/, ""); }).join("\n");
  var regexes = code.match(/(^|[=(,:!&|?;{}\[]\s*)\/(?![*\/])(\\.|\[[^\]]*\]|[^\/\n])+\/[gimy]*/g) || [];
  summary.houseRules = { chars: body.length, approxTokens: Math.round(body.length / 4),
    arrow: /=>/.test(code), letConst: /\b(let|const)\s/.test(code), template: /`/.test(code), async: /\basync\b|\bawait\b/.test(code),
    quoteInRegex: regexes.filter(function (r) { return /["\x27]/.test(r); }), nonAscii: /[^\x00-\x7f]/.test(body),
    regexes: regexes.map(function (r) { return r.replace(/^[^\/]*/, ""); }),
    depends: (/Depends: ([^\n]*)/.exec(body) || [])[1] };
  console.log("house rules " + J(summary.houseRules));

  await sleep(300);
  var tot = { same: 0, differs: 0, "order-dependent server": 0, leak: 0 }; cases.forEach(function (c) { tot[c.verdict]++; });
  summary.total = tot; summary.unhandled = unhandled.slice(0, 10).concat(["count " + unhandled.length]);
  fs.writeFileSync(path.join(__dirname, OUT ? "cases_" + OUT + ".json" : "cases.json"), J(cases, null, 1) + "\n");
  fs.writeFileSync(path.join(__dirname, OUT ? "summary_" + OUT + ".json" : "summary.json"), J(summary, null, 1) + "\n");
  console.log("TOTAL " + cases.length + " lookups compared: " + J(tot));
  process.exit(0);
})().catch(function (e) { console.log("review failed: " + (e && e.stack || e)); process.exit(1); });
