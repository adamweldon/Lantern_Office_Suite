// library_timing.js -- where a library question's time goes (1.24.52, order t1), written before the code.
// Adam's run on 1.24.51 (train/runs/lantern-bench-202612092202.json, the built-in engine): the 20 encyclopedia
// questions took a median of 14.1 s against 3.4 s for the sums, and nobody could say how much of it was the library
// (Lantern's requests to the Kiwix server) and how much the model. Before a library of Lantern's own is built, the
// bench must say it. jsdom runs Lantern's classic script on a page served at 127.0.0.1:8080 (the kit's address), with
// a stand-in fetch that is both the model server (POST /v1/chat/completions, each answer MODEL_MS late) and the Kiwix
// server at :8081 (catalog, suggest, full-text search, raw article: each its own fixed delay), so every time recorded
// can be held against what the stand-in knows it spent.
//   L (LIBRARY_ENGINE): Lantern.library.clock() -> what the library's own work has cost since the page opened:
//     {lookupMs, lookups, suggestMs, suggests, searchMs, searches, pageMs, pages, parseMs, parses, cutMs, cuts}
//   B (AI_BENCH): each row's time = {model: [ms of each call to the model, in order], library: null | the clock's
//     difference over that question}; the report's summary.libraryTime = the medians over the "fact" rows.
//   S (the same): what the model is asked and how its reply is read do not change -- the messages sent and the library
//     requests made are those of the untouched 1.24.51 tree (tests/fixtures/library_timing_baseline.json).
// Usage: node tests/library_timing.js [inner html] [--record]   (LIBTIME_VERBOSE=1 prints every check;
//        --record writes the baseline fixture from the tree given: done once, on the untouched tree)
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var ARGV = process.argv.slice(2), RECORD = ARGV.indexOf("--record") >= 0;
ARGV = ARGV.filter(function (a) { return a !== "--record"; });
var SRC = ARGV[0] || path.join(ROOT, "src", "lantern.inner.html");
var BASE_FILE = path.join(__dirname, "fixtures", "library_timing_baseline.json");
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
if (!JSM) { console.log("FAIL the candidate has no classic <script> block: " + SRC); console.log("1 LIBRARY TIMING CHECK(S) FAILED"); process.exit(1); }
var JS = JSM[1];
var fails = 0, passes = 0, part = "", t0 = Date.now();
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function ok(name, cond, info) {
  if (cond) { passes++; if (process.env.LIBTIME_VERBOSE) console.log("pass [" + part + "] " + name); }
  else { fails++; console.log("FAIL [" + part + "] " + name + (info === undefined ? "" : "  -- got: " + String(typeof info === "string" ? JSON.stringify(info) : J(info)).slice(0, 700))); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var UNHANDLED = [];
process.on("unhandledRejection", function (r) { UNHANDLED.push(String((r && r.message) || r)); });

var PAGE = "http://127.0.0.1:8080/", LIBH = "127.0.0.1:8081";
var MODEL_MS = 150, SUGGEST_MS = 15, SEARCH_MS = 40, PAGE_MS = 60;
var BOOK = "wikipedia_en_all_mini_2024-01";
var CLOCK_KEYS = ["lookupMs", "lookups", "suggestMs", "suggests", "searchMs", "searches", "pageMs", "pages", "parseMs", "parses", "cutMs", "cuts"];
var SUM_KEYS = ["n", "used", "ms", "model", "round1", "round2", "lookupMs", "suggestMs", "searchMs", "pageMs", "parseMs", "cutMs", "requests", "rest"];
var ARTICLES = {
  "A/Kenya": "<html><head><title>Kenya</title></head><body><h1>Kenya</h1><div id=\"mw-content-text\"><p>Kenya, officially the Republic of Kenya, is a country in East Africa. " +
    "Its capital and largest city is Nairobi. Kenya borders Uganda, Tanzania, Ethiopia, Somalia and South Sudan.</p>" +
    "<p>The country lies on the equator and has a coast on the Indian Ocean.</p></div></body></html>",
  "A/Nairobi": "<html><head><title>Nairobi</title></head><body><h1>Nairobi</h1><div id=\"mw-content-text\"><p>Nairobi is the capital and largest city of Kenya. " +
    "It stands on the Nairobi River in the south of the country.</p></div></body></html>",
  "A/Capital_city": "<html><head><title>Capital city</title></head><body><h1>Capital city</h1><div id=\"mw-content-text\"><p>A capital city is the seat of a country's government.</p></div></body></html>"
};
var CATALOG = "<?xml version=\"1.0\" encoding=\"UTF-8\"?><feed xmlns=\"http://www.w3.org/2005/Atom\"><entry><id>urn:uuid:1</id><title>Wikipedia</title>" +
  "<name>wikipedia_en_all</name><flavour>mini</flavour><language>eng</language><articleCount>6000000</articleCount>" +
  "<link type=\"text/html\" href=\"/content/" + BOOK + "\"/></entry></feed>";
function rss(paths) {
  return "<?xml version=\"1.0\" encoding=\"UTF-8\"?><rss version=\"2.0\"><channel><title>Search</title>" + paths.map(function (p) {
    return "<item><title>" + p.replace(/^A\//, "").replace(/_/g, " ") + "</title><link>/content/" + BOOK + "/" + p + "</link><description>" + p + "</description></item>";
  }).join("") + "</channel></rss>";
}
function resp(status, body, type) {
  return { ok: status >= 200 && status < 300, status: status, statusText: "", headers: { get: function () { return type || "application/json"; } },
    text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } };
}
// The stand-in model: a library question is asked to LOOKUP first, then answers from the passages; anything else is
// answered with one line.
function modelReply(msgs) {
  var last = String((msgs[msgs.length - 1] || {}).content || ""), asked = msgs.some(function (m) { return m.role === "assistant"; });
  if (asked && /Its capital and largest city is Nairobi/.test(last)) return "ANSWER: The capital of Kenya is Nairobi [1].\nQUOTE [1]: Its capital and largest city is Nairobi.";
  if (!asked && /QUESTION: What is the capital of Kenya\?\s*$/.test(last)) return "LOOKUP: capital of Kenya";
  return "ANSWER: I do not know.";
}
function boot() {
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: PAGE, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, log = [], modelMsgs = [];
  function later(ms, v) { return new Promise(function (r) { setTimeout(function () { r(v); }, ms); }); }
  w.fetch = function (u, init) {
    var x = new w.URL(String(u), PAGE);
    if (x.host === "127.0.0.1:8080") {
      if (x.pathname === "/v1/models") return Promise.resolve(resp(200, JSON.stringify({ data: [{ id: "Stand-in-4B-Q4_K_M.gguf" }] })));
      if (x.pathname === "/props") return Promise.resolve(resp(200, "{}"));
      if (x.pathname === "/health") return Promise.resolve(resp(200, "{\"status\":\"ok\"}"));
      if (x.pathname === "/v1/chat/completions") {
        var body = {}; try { body = JSON.parse(init && init.body || "{}"); } catch (e) { body = {}; }
        var msgs = body.messages || [], rep = modelReply(msgs);
        modelMsgs.push(msgs.map(function (m) { return { role: m.role, content: typeof m.content === "string" ? m.content : J(m.content) }; }));
        log.push({ kind: "model", at: Date.now() });
        return later(MODEL_MS, resp(200, JSON.stringify({ choices: [{ message: { role: "assistant", content: rep }, finish_reason: "stop" }],
          usage: { completion_tokens: 20, prompt_tokens: 300 } })));
      }
      return Promise.resolve(resp(404, "{}"));
    }
    if (x.host === LIBH) {
      var p = x.pathname, q = x.searchParams;
      if (p === "/catalog/v2/entries") { log.push({ kind: "catalog", url: x.pathname + x.search }); return later(5, resp(200, CATALOG, "application/atom+xml")); }
      if (p === "/suggest") {
        log.push({ kind: "suggest", url: x.pathname + x.search });
        var term = String(q.get("term") || "").toLowerCase(), hits = [];
        if (term === "kenya") hits = [{ kind: "path", path: "A/Kenya", value: "Kenya" }];
        if (term === "nairobi") hits = [{ kind: "path", path: "A/Nairobi", value: "Nairobi" }];
        return later(SUGGEST_MS, resp(200, JSON.stringify(hits)));
      }
      if (p === "/search") {
        log.push({ kind: "search", url: x.pathname + x.search });
        var pat = String(q.get("pattern") || "").toLowerCase(), found = [];
        if (/kenya/.test(pat)) found = ["A/Kenya", "A/Nairobi"];
        else if (/capital/.test(pat)) found = ["A/Capital_city"];
        return later(SEARCH_MS, resp(200, rss(found), "application/rss+xml"));
      }
      var m = /^\/raw\/([^\/]+)\/content\/(.+)$/.exec(p);
      if (m) {
        log.push({ kind: "page", url: x.pathname });
        var art = ARTICLES[decodeURIComponent(m[2])];
        return later(PAGE_MS, art ? resp(200, art, "text/html") : resp(404, "not found", "text/plain"));
      }
      log.push({ kind: "other", url: x.pathname + x.search });
      return Promise.resolve(resp(404, "{}"));
    }
    return Promise.reject(new TypeError("Failed to fetch"));
  };
  var evalErr = null;
  try { w.eval(JS); } catch (e) { evalErr = String((e && e.message) || e); }
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  // (1.24.57) what the ENGINE asks, seen at Lantern.libraryFetch (LIBRARY_PREFETCH): the network then sees each address
  // once a lookup, some sent ahead. Without the hook (the module taken out) what the engine asks is what the network sees.
  var asked = [], hooked = !!(w.Lantern && typeof w.Lantern.libraryFetch === "function");
  if (hooked) { var lf = w.Lantern.libraryFetch; w.Lantern.libraryFetch = function (u) {
    var x = new w.URL(String(u), PAGE), p = x.pathname;
    if (p !== "/catalog/v2/entries") asked.push(p === "/suggest" ? { kind: "suggest", url: p + x.search } : p === "/search" ? { kind: "search", url: p + x.search } : /^\/raw\//.test(p) ? { kind: "page", url: p } : { kind: "other", url: p + x.search });
    return lf.apply(this, arguments); }; }
  return { w: w, L: w.Lantern, errs: errs, evalErr: evalErr, log: log, modelMsgs: modelMsgs, hooked: hooked, asked: function () { return hooked ? asked : log.filter(function (x) { return x.kind !== "model" && x.kind !== "catalog"; }); }, close: function () { try { w.close(); } catch (e) { } } };
}
async function until(fn, ms) { for (var i = 0; i < (ms || 3000) / 20; i++) { var v = false; try { v = fn(); } catch (e) { v = false; } if (v) return true; await sleep(20); } return false; }
function kinds(log, k) { return log.filter(function (x) { return x.kind === k; }).length; }
function clock(B) { try { var c = B.L.library.clock(); return c && typeof c === "object" ? c : null; } catch (e) { return { __threw: String(e && e.message || e) }; } }
function median(a) { a = a.filter(function (x) { return typeof x === "number"; }).sort(function (x, y) { return x - y; }); return a.length ? a[Math.floor(a.length / 2)] : null; }

async function main() {
  // ---------------------------------------------------------------------------------------------- L
  part = "L";
  var B = boot();
  ok("boot clean (no error while the script runs)", !B.evalErr && B.errs.length === 0, [B.evalErr, B.errs]);
  var LIB = B.L && B.L.library;
  ok("Lantern.library is there", !!LIB && typeof LIB.lookup === "function", LIB ? Object.keys(LIB).slice(0, 30) : "missing");
  ok("the library is found at 127.0.0.1:8081 (the stand-in catalog was read; Lantern.library.ready())", await until(function () { return LIB.ready(); }, 4000), LIB && LIB.state);
  ok("Lantern.library.clock is a function", !!LIB && typeof LIB.clock === "function", LIB ? typeof LIB.clock : "no library");
  var c0 = clock(B);
  ok("clock() gives an object with exactly the keys " + CLOCK_KEYS.join(", "), !!c0 && !c0.__threw && J(Object.keys(c0).sort()) === J(CLOCK_KEYS.slice().sort()), c0);
  ok("clock(): every value a finite number, 0 or more", !!c0 && CLOCK_KEYS.every(function (k) { return typeof c0[k] === "number" && isFinite(c0[k]) && c0[k] >= 0; }), c0);
  ok("clock(): reading the catalog (detect) is not counted as a suggest, a search or a page", !!c0 && c0.suggests === 0 && c0.searches === 0 && c0.pages === 0 && kinds(B.log, "catalog") >= 1, [c0, kinds(B.log, "catalog")]);
  if (c0 && !c0.__threw) { c0.lookups = 999; var c0b = clock(B); ok("clock() gives a copy (changing what it gave changes nothing)", !!c0b && c0b.lookups !== 999, c0b); }
  else ok("clock() gives a copy (changing what it gave changes nothing)", false, c0);
  // one lookup, timed by the stand-in
  var a = clock(B), n0 = B.log.length, k0 = B.asked().length, tl = Date.now(), res = null, lerr = null;
  try { res = await LIB.lookup("What is the capital of Kenya?", "capital of Kenya", {}); } catch (e) { lerr = String(e && e.message || e); }
  var wall = Date.now() - tl, b = clock(B), net = B.log.slice(n0), sub = B.asked().slice(k0);
  ok("the lookup itself worked (sources found, Kenya first)", !lerr && !!res && res.sources && res.sources.length >= 1 && res.sources[0].title === "Kenya", lerr || (res && res.sources && res.sources.map(function (s) { return s.title; })));
  var d = {};
  if (a && b && !a.__threw && !b.__threw) CLOCK_KEYS.forEach(function (k) { d[k] = b[k] - a[k]; });
  var nS = kinds(sub, "suggest"), nF = kinds(sub, "search"), nP = kinds(sub, "page");
  var netMs = kinds(net, "suggest") * SUGGEST_MS + kinds(net, "search") * SEARCH_MS + kinds(net, "page") * PAGE_MS;
  console.log("(L: the engine asked " + nS + " suggest, " + nF + " full-text search and " + nP + " article requests; the stand-in Kiwix server was sent " + net.length + "; " + wall + " ms)");
  ok("one lookup: lookups went up by 1", d.lookups === 1, d);
  ok("one lookup: suggests went up by the number of suggest requests made (" + nS + ")", d.suggests === nS, d);
  ok("one lookup: searches went up by the number of full-text search requests made (" + nF + ")", d.searches === nF, d);
  ok("one lookup: pages went up by the number of article requests made (" + nP + ")", d.pages === nP, d);
  ok("one lookup: parses went up by the articles that came back (" + nP + ", every one found)", d.parses === nP, d);
  ok("one lookup: cuts went up (a passage was cut from each article read)", d.cuts >= 1 && d.cuts <= nP, d);
  // (1.24.57) a repeat is answered from the lookup's own memory and the next requests are sent ahead, so a kind's time is
  // what the engine waited, not the stand-in's delay times the count; at most 4 at once, so the lookup took at least a
  // quarter of what the server spent
  ok("one lookup: each kind asked and timed (suggests " + nS + ", searches " + nF + ", pages " + nP + ")", nS > 0 && nF > 0 && nP > 0 && d.suggestMs >= 0 && d.searchMs >= 0 && d.pageMs >= 0, d);
  ok("one lookup: the server was sent each address the engine asked, once (with LIBRARY_PREFETCH; every one here is answered), and no more than 3 besides", !B.hooked || net.every(function (x, i) { return net.slice(0, i).every(function (y) { return y.url !== x.url; }); }) &&
    sub.every(function (x) { return net.some(function (y) { return y.url === x.url; }); }) && net.length <= sub.length + 3, { asked: sub.length, sent: net.length });
  ok("one lookup: lookupMs is at least a quarter of the stand-in's delays for what it was sent (" + netMs + " ms / 4, less 2 ms each)", d.lookupMs >= netMs / 4 - 2 * net.length, d);
  ok("one lookup: the request times are not counted twice (suggestMs + searchMs + pageMs + parseMs + cutMs <= lookupMs + 5)",
    d.suggestMs + d.searchMs + d.pageMs + d.parseMs + d.cutMs <= d.lookupMs + 5, d);
  ok("one lookup: lookupMs is the lookup's own time (within 30 ms of what the test measured, " + wall + " ms)", typeof d.lookupMs === "number" && Math.abs(d.lookupMs - wall) <= 30, d);
  // a failing request still counts its time
  var a2 = clock(B), n2 = B.log.length;
  try { await LIB.read({ book: BOOK, path: "A/No_such_page", title: "No such page" }); } catch (e) { /* expected: 404 */ }
  var b2 = clock(B);
  ok("an article that does not come back (404): pages +1, its time counted, parses not", !!a2 && !!b2 && b2.pages - a2.pages === 1 && b2.pageMs - a2.pageMs >= PAGE_MS - 2 && b2.parses === a2.parses,
    a2 && b2 ? { pages: b2.pages - a2.pages, pageMs: b2.pageMs - a2.pageMs, parses: b2.parses - a2.parses } : [a2, b2]);
  ok("no error in the page (library)", B.errs.length === 0, B.errs);
  B.close();

  // ---------------------------------------------------------------------------------------------- B and S
  part = "B";
  var C = boot();
  await until(function () { return C.L.library.ready() && C.L.ai && C.L.ai.server && C.L.ai.server.state === "ready"; }, 5000);
  ok("the stand-in model server answers (Lantern.ai.server ready, resolve() \"server\")", C.L.ai.server.state === "ready" && C.L.ai.resolve() === "server", [C.L.ai.server.state, C.L.ai.resolve()]);
  var BQ = C.L.aiBenchQuestions || [], kenya = BQ.filter(function (q) { return q.id === "kenya-capital"; })[0];
  var sum = BQ.filter(function (q) { return q.cat === "tool" && q.x; })[0];
  ok("the bench has its question kenya-capital (a library question) and a sum", !!kenya && !!sum, [!!kenya, sum && sum.id]);
  var own = C.L.aiBenchQuestions, AD = C.L.aiBenchAdded, more = AD ? { a: AD.a, b: AD.b } : null;
  C.L.aiBenchQuestions = [kenya, sum].filter(Boolean);
  if (AD) { AD.a = []; AD.b = []; }
  var tm = C.modelMsgs.length, lg = C.log.length, ka = C.asked().length, rep = null, rerr = null;
  try { rep = await C.L.aiBench.run({}); } catch (e) { rerr = String(e && e.message || e); }
  C.L.aiBenchQuestions = own; if (AD && more) { AD.a = more.a; AD.b = more.b; }
  ok("the bench ran two questions", !rerr && !!rep && rep.rows && rep.rows.length === 2, rerr || (rep && rep.rows && rep.rows.map(function (r) { return r.id; })));
  var rows = rep && rep.rows || [], rk = rows.filter(function (r) { return r.id === "kenya-capital"; })[0] || {}, rs = rows.filter(function (r) { return r.id !== "kenya-capital"; })[0] || {};
  console.log("(B: kenya-capital " + (rk.pass ? "passed" : "failed: " + rk.why) + ", " + rk.rounds + " rounds, " + rk.ms + " ms; the sum " + rs.id + " " + rs.ms + " ms)");
  ok("kenya-capital passed with the stand-in (so its row is a library row)", rk.pass === true && !!rk.library, { pass: rk.pass, why: rk.why, library: rk.library });
  var T = rk.time || null;
  ok("the library row has time: {model, library}", !!T && typeof T === "object" && "model" in T && "library" in T, rk.time);
  var mm = T && Array.isArray(T.model) ? T.model : null;
  var calls = C.modelMsgs.length - tm;
  ok("time.model: one number for each call to the model, in order (as many as rows' rounds and as the stand-in was asked)",
    !!mm && mm.length === rk.rounds && mm.every(function (x) { return typeof x === "number" && isFinite(x); }), { model: mm, rounds: rk.rounds });
  ok("time.model: each call waited at least the stand-in's " + MODEL_MS + " ms (less 5)", !!mm && mm.length > 0 && mm.every(function (x) { return x >= MODEL_MS - 5; }), mm);
  ok("time.model: whole milliseconds", !!mm && mm.every(function (x) { return x === Math.round(x); }), mm);
  var TL = T && T.library;
  ok("time.library: an object with exactly the clock's keys", !!TL && typeof TL === "object" && J(Object.keys(TL).sort()) === J(CLOCK_KEYS.slice().sort()), TL);
  var qnet = C.log.slice(lg).filter(function (x) { return x.kind !== "model"; }), qlog = C.asked().slice(ka);
  ok("time.library counts what this question asked the library (suggests, searches, pages as the engine asked them)",
    !!TL && TL.lookups >= 1 && TL.suggests === kinds(qlog, "suggest") && TL.searches === kinds(qlog, "search") && TL.pages === kinds(qlog, "page"),
    { row: TL, standIn: { suggests: kinds(qlog, "suggest"), searches: kinds(qlog, "search"), pages: kinds(qlog, "page") } });
  ok("time.library: lookupMs at least a quarter of the stand-in's delays for what it was sent (at most 4 at once; less 2 ms each)",
    !!TL && TL.lookupMs >= (PAGE_MS * kinds(qnet, "page") + SEARCH_MS * kinds(qnet, "search") + SUGGEST_MS * kinds(qnet, "suggest")) / 4 - 2 * qnet.length, TL);
  ok("time.library: milliseconds whole", !!TL && ["lookupMs", "suggestMs", "searchMs", "pageMs", "parseMs", "cutMs"].every(function (k) { return TL[k] === Math.round(TL[k]); }), TL);
  ok("the row's parts add up: sum(time.model) + time.library.lookupMs <= ms + 5", !!mm && !!TL && mm.reduce(function (s, x) { return s + x; }, 0) + TL.lookupMs <= rk.ms + 5, { ms: rk.ms, model: mm, lookupMs: TL && TL.lookupMs });
  var Ts = rs.time || null;
  ok("the sum's row (no library) has time.library null and time.model with one number a call", !!Ts && Ts.library === null && Array.isArray(Ts.model) && Ts.model.length === (typeof rs.rounds === "number" ? rs.rounds : Ts.model.length) && Ts.model.length >= 1, rs.time);
  ok("every call the stand-in was asked is in some row's time.model", rows.reduce(function (s, r) { return s + (r.time && r.time.model ? r.time.model.length : 0); }, 0) === calls, { calls: calls, rows: rows.map(function (r) { return r.time && r.time.model; }) });
  var LT = rep && rep.summary && rep.summary.libraryTime;
  ok("summary.libraryTime has exactly the keys " + SUM_KEYS.join(", "), !!LT && J(Object.keys(LT).sort()) === J(SUM_KEYS.slice().sort()), LT);
  if (LT && mm && TL) {
    ok("summary.libraryTime.n 1 (the fact rows) and used 1 (of them, those with time.library)", LT.n === 1 && LT.used === 1, LT);
    ok("summary.libraryTime: one row, so each median is that row's own (ms, model = sum of calls, round1, round2, lookupMs, pageMs, requests)",
      LT.ms === rk.ms && LT.model === mm.reduce(function (s, x) { return s + x; }, 0) && LT.round1 === mm[0] && LT.round2 === (mm.length > 1 ? mm[1] : null) &&
      LT.lookupMs === TL.lookupMs && LT.pageMs === TL.pageMs && LT.suggestMs === TL.suggestMs && LT.searchMs === TL.searchMs && LT.parseMs === TL.parseMs && LT.cutMs === TL.cutMs &&
      LT.requests === TL.suggests + TL.searches + TL.pages, { LT: LT, row: { ms: rk.ms, model: mm, library: TL } });
    ok("summary.libraryTime.rest is ms - sum(model) - lookupMs (Lantern's own work and waiting otherwise)", LT.rest === rk.ms - mm.reduce(function (s, x) { return s + x; }, 0) - TL.lookupMs, LT);
  }
  var s0 = C.L.aiBench.summary([{ id: "x", cat: "tool", pass: true, ms: 10, rounds: 1, tokens: 1 }]);
  ok("summary() of rows with no fact row: libraryTime {n: 0, used: 0, every median null}", !!s0 && !!s0.libraryTime && s0.libraryTime.n === 0 && s0.libraryTime.used === 0 &&
    SUM_KEYS.filter(function (k) { return k !== "n" && k !== "used"; }).every(function (k) { return s0.libraryTime[k] === null; }), s0 && s0.libraryTime);
  var s1 = tryS(C, [{ id: "a", cat: "fact", pass: true, ms: 900, rounds: 2 }, { id: "b", cat: "fact", pass: false, ms: 700, rounds: 1, time: { model: [300], library: null } }]);
  ok("summary() of fact rows kept before 1.24.52 (no time) or with no library: n counts them, used only those with time.library, no throw",
    !!s1 && !!s1.libraryTime && s1.libraryTime.n === 2 && s1.libraryTime.used === 0 && s1.libraryTime.lookupMs === null, s1 && (s1.__threw || s1.libraryTime));
  var mk = function (ms, m, lk) { var lib = {}; CLOCK_KEYS.forEach(function (k) { lib[k] = 1; }); lib.lookupMs = lk; return { id: "f" + ms, cat: "fact", pass: true, ms: ms, rounds: m.length, time: { model: m, library: lib } }; };
  var s3 = tryS(C, [mk(1000, [100, 300], 400), mk(3000, [200, 900], 1500), mk(2000, [150, 500], 900)]);
  ok("summary(): medians over three fact rows (ms 2000, model 650, round1 150, round2 500, lookupMs 900, rest 450)",
    !!s3 && !!s3.libraryTime && s3.libraryTime.ms === 2000 && s3.libraryTime.model === 650 && s3.libraryTime.round1 === 150 && s3.libraryTime.round2 === 500 &&
    s3.libraryTime.lookupMs === 900 && s3.libraryTime.rest === 450 && s3.libraryTime.requests === 3, s3 && (s3.__threw || s3.libraryTime));

  part = "S";
  var base = null;
  var now = { messages: C.modelMsgs.slice(tm), requests: qlog.map(function (x) { return x.kind + " " + (x.url || ""); }),
    rows: rows.map(function (r) { return { id: r.id, pass: r.pass, why: r.why, rounds: r.rounds, reply: r.reply, first: r.first || null, library: r.library, value: r.value }; }) };
  if (RECORD) {
    fs.writeFileSync(BASE_FILE, JSON.stringify({ about: "What the untouched 1.24.51 tree asked the stand-in model and the stand-in Kiwix server, and its rows, in tests/library_timing.js (recorded 2026-12-09 with --record). The timing order must leave all of it as it is.", baseline: now }, null, 1) + "\n");
    console.log("(recorded " + path.relative(ROOT, BASE_FILE) + ")");
  }
  try { base = JSON.parse(fs.readFileSync(BASE_FILE, "utf8")).baseline; } catch (e) { base = null; }
  ok("the baseline fixture is there (" + path.relative(ROOT, BASE_FILE) + ")", !!base, "missing");
  if (base) {
    ok("what the model was asked is word for word what 1.24.51 asked it (" + base.messages.length + " calls)", J(now.messages) === J(base.messages),
      { calls: [now.messages.length, base.messages.length], firstDiff: firstDiff(now.messages, base.messages) });
    ok("what the engine asked the library is what 1.24.51 asked it, in the same order (" + base.requests.length + " requests)", J(now.requests) === J(base.requests), firstDiff(now.requests, base.requests));
    var sent = qnet.map(function (x) { return x.kind + " " + (x.url || ""); });
    ok("the server was sent those requests, without repeats (with LIBRARY_PREFETCH; every one here is answered), and no more than 3 the engine did not ask", !C.hooked || sent.every(function (u, i) { return sent.indexOf(u) === i; }) &&
      now.requests.every(function (u) { return sent.indexOf(u) >= 0; }) && sent.filter(function (u) { return now.requests.indexOf(u) < 0; }).length <= 3, { sent: sent.length, asked: now.requests.length });
    ok("the rows read the replies as 1.24.51 did (pass, why, rounds, reply, value, library)", J(now.rows) === J(base.rows), firstDiff(now.rows, base.rows));
  }
  ok("no error in the page (bench)", C.errs.length === 0, C.errs);
  C.close();
  // module sizes
  part = "Z";
  var mods = ["LIBRARY_ENGINE", "AI_BENCH"], was = { LIBRARY_ENGINE: 57571, AI_BENCH: 26084 };
  mods.forEach(function (m) {
    var a1 = inner.indexOf("// MODULE: " + m + " - START"), b1 = inner.indexOf("// MODULE: " + m + " - END"), n = a1 >= 0 && b1 > a1 ? inner.slice(a1, inner.indexOf("\n", b1) + 1).length : -1;
    // (the lead, 1.24.54) AI_BENCH was 28,562 on 1.24.53 and order k3 (each round's figures, the prompts kept once) brought it to about
    // 30,600: its allowance is 5,500 now. The module is over the foreman's ceiling and its split is in the queue.
    var room = m === "AI_BENCH" ? 5500 : 2500;
    ok(m + " grows by at most " + room + " characters (it was " + was[m] + " on 1.24.51; now " + n + ")", n > 0 && n <= was[m] + room, n);
  });
  ok("no unhandled promise rejection", UNHANDLED.length === 0, UNHANDLED.slice(0, 4));
}
function tryS(C, rows) { try { return C.L.aiBench.summary(rows); } catch (e) { return { __threw: String(e && e.message || e) }; } }
function firstDiff(a, b) {
  var A = J(a), Bs = J(b), i = 0;
  while (i < A.length && A.charAt(i) === Bs.charAt(i)) i++;
  return i >= A.length && i >= Bs.length ? "same" : { at: i, now: A.slice(Math.max(0, i - 80), i + 160), was: Bs.slice(Math.max(0, i - 80), i + 160) };
}
main().then(function () {
  console.log("(" + passes + " passed, " + fails + " failed; " + Math.round((Date.now() - t0) / 1000) + " s; " + path.relative(ROOT, SRC) + ")");
  console.log(fails ? fails + " LIBRARY TIMING CHECK(S) FAILED" : "ALL LIBRARY TIMING CHECKS PASS");
  process.exit(fails ? 1 : 0);
}, function (e) {
  console.log("FAIL [" + part + "] the test itself stopped: " + (e && e.stack ? e.stack.split("\n").slice(0, 4).join(" / ") : e));
  console.log((fails + 1) + " LIBRARY TIMING CHECK(S) FAILED");
  process.exit(1);
});
