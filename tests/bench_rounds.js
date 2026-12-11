// bench_rounds.js -- order k3 (1.24.54), written by the lead before the code: the bench records where a round's time
// goes (the model lab's request L1, agent/LAB.md) and keeps a fact row's reply whole
// (agent/orders/2026-12-10-cards-bench/k3-bench-rounds.md). The stand-in servers are those of tests/library_timing.js
// (the model at 127.0.0.1:8080, Kiwix at :8081); the model's answer here carries usage and, while TIMINGS is true,
// llama-server's timings, each call's figures different, so a row's rounds can be held against what was sent.
//   node tests/bench_rounds.js [inner html]
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var ARGV = process.argv.slice(2), RECORD = ARGV.indexOf("--record") >= 0;
ARGV = ARGV.filter(function (a) { return a !== "--record"; });
var TIMINGS = true;
var SRC = ARGV[0] || path.join(ROOT, "src", "lantern.inner.html");
var BASE_FILE = path.join(__dirname, "fixtures", "library_timing_baseline.json");
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
if (!JSM) { console.log("FAIL the candidate has no classic <script> block: " + SRC); console.log("1 BENCH ROUNDS FAILURE"); process.exit(1); }
var JS = JSM[1];
var fails = 0, passes = 0, part = "", t0 = Date.now();
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function ok(name, cond, info) {
  if (cond) { passes++; if (process.env.BENCHROUNDS_VERBOSE) console.log("pass [" + part + "] " + name); }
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
var LONG = "ANSWER: The capital of Kenya is Nairobi [1].\nQUOTE [1]: Its capital and largest city is Nairobi.\n" + new Array(40).join("Nairobi stands on the Nairobi River. ");   // about 1,500 characters
LONG = LONG.slice(0, 1200).trim();   // the engine trims a reply before the bench sees it
var SUMLONG = "=1+1\nANSWER: {result}\n" + new Array(60).join("and one more word ");
SUMLONG = SUMLONG.slice(0, 900);
function modelReply(msgs) {
  var last = String((msgs[msgs.length - 1] || {}).content || ""), asked = msgs.some(function (m) { return m.role === "assistant"; });
  if (asked && /Its capital and largest city is Nairobi/.test(last)) return LONG;
  if (!asked && /QUESTION: What is the capital of Kenya\?\s*$/.test(last)) return "LOOKUP: capital of Kenya";
  return SUMLONG;
}
function boot() {
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: PAGE, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, log = [], modelMsgs = [], sent = [];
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
        var nth = modelMsgs.length, ans = { choices: [{ message: { role: "assistant", content: rep }, finish_reason: "stop" }], usage: { completion_tokens: 20 + nth, prompt_tokens: 300 + nth } };
        if (TIMINGS) { ans.usage.prompt_tokens_details = { cached_tokens: 100 + nth }; ans.timings = { cache_n: 100 + nth, prompt_n: 200, prompt_ms: 40.5 + nth, predicted_n: 20 + nth, predicted_ms: 90.25 + nth }; }
        sent.push({ n: nth, text: JSON.stringify(msgs.map(function (m) { return { role: m.role, content: m.content }; })) });
        return later(MODEL_MS, resp(200, JSON.stringify(ans)));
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
  return { w: w, L: w.Lantern, errs: errs, evalErr: evalErr, log: log, modelMsgs: modelMsgs, sent: sent, close: function () { try { w.close(); } catch (e) { } } };
}
async function until(fn, ms) { for (var i = 0; i < (ms || 3000) / 20; i++) { var v = false; try { v = fn(); } catch (e) { v = false; } if (v) return true; await sleep(20); } return false; }
function kinds(log, k) { return log.filter(function (x) { return x.kind === k; }).length; }
function clock(B) { try { var c = B.L.library.clock(); return c && typeof c === "object" ? c : null; } catch (e) { return { __threw: String(e && e.message || e) }; } }
function median(a) { a = a.filter(function (x) { return typeof x === "number"; }).sort(function (x, y) { return x - y; }); return a.length ? a[Math.floor(a.length / 2)] : null; }
var KEYS = ["promptTokens", "cached", "promptMs", "replyTokens", "replyMs"];
async function run2(C) {
  await until(function () { return C.L.library.ready() && C.L.ai && C.L.ai.server && C.L.ai.server.state === "ready"; }, 5000);
  var BQ = C.L.aiBenchQuestions || [], kenya = BQ.filter(function (q) { return q.id === "kenya-capital"; })[0];
  var sum = BQ.filter(function (q) { return q.cat === "tool" && q.x; })[0];
  var own = C.L.aiBenchQuestions, AD = C.L.aiBenchAdded, more = AD ? { a: AD.a, b: AD.b } : null;
  C.L.aiBenchQuestions = [kenya, sum].filter(Boolean);
  if (AD) { AD.a = []; AD.b = []; }
  var rep = null, rerr = null, n0 = C.sent.length;
  try { rep = await C.L.aiBench.run(C.opts || {}); } catch (e) { rerr = String(e && e.message || e); }
  C.L.aiBenchQuestions = own; if (AD && more) { AD.a = more.a; AD.b = more.b; }
  var rows = rep && rep.rows || [];
  return { rep: rep, err: rerr, rows: rows, fact: rows.filter(function (r) { return r.id === "kenya-capital"; })[0] || {}, sum: rows.filter(function (r) { return r.id !== "kenya-capital"; })[0] || {}, sent: C.sent.slice(n0) };
}
function rounds(r) { return r && r.time && Array.isArray(r.time.rounds) ? r.time.rounds : null; }
async function main() {
  part = "T";   // with timings
  var C = boot();
  ok("boot clean", !C.evalErr && C.errs.length === 0, [C.evalErr, C.errs]);
  var R = await run2(C);
  ok("the bench ran two questions", !R.err && R.rows.length === 2, R.err || R.rows.map(function (r) { return r.id; }));
  var all = R.rows.reduce(function (a, r) { return a.concat(rounds(r) || []); }, []);
  [["the fact row", R.fact], ["the sum", R.sum]].forEach(function (p) {
    var r = p[1], rr = rounds(r), mm = r.time && Array.isArray(r.time.model) ? r.time.model : null;
    ok(p[0] + ": time.rounds is an array, one object a call (as many as time.model)", !!rr && !!mm && rr.length === mm.length && rr.length >= 1, r.time);
    ok(p[0] + ": each round has exactly promptTokens, cached, promptMs, replyTokens, replyMs, prompt", !!rr && rr.every(function (x) { return x && J(Object.keys(x).sort()) === J(KEYS.concat(["prompt"]).sort()); }), rr);
  });
  ok("as many rounds recorded as the stand-in model was asked (" + R.sent.length + ")", all.length === R.sent.length && all.length >= 3, [all.length, R.sent.length]);
  // every call's figures are its own: the stand-in gave call n: prompt 300+n, cached 100+n, 40.5+n ms, 20+n tokens, 90.25+n ms
  var byN = {}; R.sent.forEach(function (s) { byN[300 + s.n] = s; });
  ok("each round carries the figures of one call, none twice", all.every(function (x) { var s = byN[x.promptTokens]; return !!s && x.cached === 100 + s.n && x.promptMs === 40.5 + s.n && x.replyTokens === 20 + s.n && x.replyMs === 90.25 + s.n; }) &&
    Object.keys(all.reduce(function (o, x) { o[x.promptTokens] = 1; return o; }, {})).length === all.length, all);
  var fr = rounds(R.fact) || [];
  ok("a row's rounds are in the order asked", fr.every(function (x, i) { return i === 0 || x.promptTokens > fr[i - 1].promptTokens; }), fr);
  var P = R.rep && R.rep.prompts;
  ok("the report has prompts: an object of texts", !!P && typeof P === "object" && !Array.isArray(P) && Object.keys(P).length >= 1 && Object.keys(P).every(function (k) { return typeof P[k] === "string"; }), P && Object.keys(P));
  ok("every round's prompt is a key of it, 8 or more hex characters", !!P && all.every(function (x) { return typeof x.prompt === "string" && /^[0-9a-f]{8,}$/.test(x.prompt) && typeof P[x.prompt] === "string"; }), all.map(function (x) { return x.prompt; }));
  ok("the text under a round's key is the messages as sent for that call ({role, content} each, as JSON)", !!P && all.every(function (x) { var s = byN[x.promptTokens]; return !!s && P[x.prompt] === s.text; }),
    all.slice(0, 1).map(function (x) { return [String(P && P[x.prompt]).slice(0, 200), byN[x.promptTokens] && byN[x.promptTokens].text.slice(0, 200)]; }));
  ok("each distinct prompt is kept once (as many keys as distinct texts sent)", !!P && Object.keys(P).length === Object.keys(R.sent.reduce(function (o, s) { o[s.text] = 1; return o; }, {})).length, P && Object.keys(P).length);
  var S = R.rep && R.rep.summary && R.rep.summary.promptTime;
  function tot(k) { return all.reduce(function (a, x) { return a + x[k]; }, 0); }
  ok("summary.promptTime has rounds, reported, and the five sums", !!S && J(Object.keys(S).sort()) === J(KEYS.concat(["rounds", "reported"]).sort()), S);
  ok("summary.promptTime: rounds and reported are the count, the sums are the rounds' sums", !!S && S.rounds === all.length && S.reported === all.length && KEYS.every(function (k) { return Math.abs(S[k] - tot(k)) < 1e-6; }), [S, KEYS.map(tot)]);
  ok("the fact row's reply is kept whole (the stand-in wrote " + LONG.length + " characters)", typeof R.fact.reply === "string" && R.fact.reply.length === LONG.length, R.fact.reply && R.fact.reply.length);
  ok("a sum's reply is cut at 600 as before (the stand-in wrote " + SUMLONG.length + ")", typeof R.sum.reply === "string" && R.sum.reply.length <= 600 && R.sum.reply.length >= 590, R.sum.reply && R.sum.reply.length);
  var LT = C.L.ai.lastTimings;
  ok("Lantern.ai.lastTimings holds the last call's five figures", !!LT && J(Object.keys(LT).sort()) === J(KEYS.slice().sort()) && !!byN[LT.promptTokens], LT);
  ok("Lantern.ai.lastUsage keeps its shape (completion, prompt)", !!C.L.ai.lastUsage && typeof C.L.ai.lastUsage.completion === "number" && typeof C.L.ai.lastUsage.prompt === "number", C.L.ai.lastUsage);
  ok("no error in the page", C.errs.length === 0, C.errs);
  C.close();

  part = "N";   // a server that sends no timings: nothing is guessed
  TIMINGS = false;
  var D = boot(), R2 = await run2(D), all2 = R2.rows.reduce(function (a, r) { return a.concat(rounds(r) || []); }, []);
  ok("without timings: rounds still recorded, one a call", !R2.err && all2.length === R2.sent.length && all2.length >= 3, [R2.err, all2.length, R2.sent.length]);
  ok("without timings: promptTokens and replyTokens from usage; cached, promptMs and replyMs null", all2.length >= 1 && all2.every(function (x) { return x.promptTokens >= 300 && x.replyTokens >= 20 && x.cached === null && x.promptMs === null && x.replyMs === null; }), all2);
  var S2 = R2.rep && R2.rep.summary && R2.rep.summary.promptTime;
  ok("without timings: summary.promptTime.reported is 0 and rounds the count", !!S2 && S2.reported === 0 && S2.rounds === all2.length, S2);
  D.close();

  part = "O";   // prompts: false
  TIMINGS = true;
  var E = boot(); E.opts = { prompts: false };
  var R3 = await run2(E), all3 = R3.rows.reduce(function (a, r) { return a.concat(rounds(r) || []); }, []);
  ok("run({prompts: false}): no prompt text is kept and every round's prompt is null, the figures still there", !R3.err && all3.length >= 3 && all3.every(function (x) { return x.prompt === null && typeof x.promptMs === "number"; }) && (!R3.rep.prompts || Object.keys(R3.rep.prompts).length === 0), [R3.err, all3, R3.rep && R3.rep.prompts && Object.keys(R3.rep.prompts).length]);
  E.close();
  ok("no unhandled rejection", UNHANDLED.length === 0, UNHANDLED);
  console.log(fails ? fails + " BENCH ROUNDS FAILURE(S) (" + passes + " passed)" : "ALL BENCH ROUNDS CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}
main().catch(function (e) { console.log("FAIL the test itself threw: " + (e && e.stack || e)); console.log("1 BENCH ROUNDS FAILURE"); process.exit(1); });
