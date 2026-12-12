// prompt_cache_rule.js -- the built-in engine's prompt cache keeps the shared start (agent/LAB.md, L5; order
// agent/orders/2026-12-11-cache-edit-rows/s1-prompt-cache.md). No model, no browser: the REAL module PROMPT_CACHE is cut out
// of src/lantern.inner.html and run with stand-in runners and a stand-in tokenizer.
//
// 1. Replay: Adam's two runs of 1.24.54 on the 9B (train/runs/lantern-bench-202612111307.json, set A, and
//    lantern-bench-202612111452.json, set B), every call whose prompt the report kept, in order (238 + 253 = 491), through
//    chatPrompt (CHAT_FORMAT, also cut out of the source) and a stand-in tokenizer (pieces of text, about 0.975 of a real
//    token). Counted: the tokens read again although the prompt shared them, from its first token, with the call just
//    before ("wasted"). Thresholds at budgets of 5 (Adam's 9B), 3 and 2 saved states.
// 2. Replies cannot change: a stand-in runner that keeps its attention K/V by position (as QWEN's do: a saved state holds
//    only the recurrent memory) and whose scores are a hash of both; after every feed the scores equal reading the whole
//    prompt from token 0 on a fresh runner. Replayed prompts, and random sequences (families, rounds, repeats, prompts
//    sharing nothing, image keys, another user resetting the runner, a runner with forward() only, one without saveState).
// 3. Saved states never exceed the budget; none leaks (live == info.kept after a feed); clear() frees every one.
// 4. A round that goes on from the prompt before never reads that prompt again from before its last '<|im_start|>'.
// Ends with ALL PROMPT CACHE RULE CHECKS PASS; exit 1 on any failure.
"use strict";
var fs = require("fs"), path = require("path");
var root = path.join(__dirname, "..");
var SRC = path.join(root, "src", "lantern.inner.html");
var RUNS = [
  ["A", path.join(root, "train", "runs", "lantern-bench-202612111307.json")],
  ["B", path.join(root, "train", "runs", "lantern-bench-202612111452.json")]
];
// Tokens read again although shared with the call before, per set (stand-in tokens). Untouched 1.24.54 at budget 5:
// A 96,570, B 101,112. The rule of the order, replayed in the sub-lead's scratch copy: A 22,852, B 24,093 (budget 3:
// 71,986 / 66,723 against 237,000 / 238,000; budget 2: 136,405 / 136,062 against 362,000 / 362,000).
var LIMIT = { 5: 50000, 3: 110000, 2: 200000 };

var fails = 0, checks = 0;
function check(ok, what) { checks++; if (!ok) { fails++; console.log("FAIL: " + what); } }
function done() {
  if (fails) { console.log(fails + " of " + checks + " prompt cache rule checks FAILED"); process.exit(1); }
  console.log(checks + " checks"); console.log("ALL PROMPT CACHE RULE CHECKS PASS");
}

// ---- the real modules ----
var src = fs.readFileSync(SRC, "utf8");
function moduleText(name) {
  var a = src.indexOf("// MODULE: " + name + " START"), b = src.indexOf("// MODULE: " + name + " END");
  if (a < 0 || b < a) { console.log("FAIL: module " + name + " not found in src/lantern.inner.html"); process.exit(1); }
  return src.slice(a, b);
}
function loadCache() {
  return new Function("nowMs", "yieldToPage",
    moduleText("PROMPT_CACHE") + "\nreturn { promptCacheFor: promptCacheFor, promptCachePlan: promptCachePlan, PROMPT_CACHE_EVERY: PROMPT_CACHE_EVERY };")(
    function () { return 0; }, function () { return Promise.resolve(); });
}
var CF = new Function(moduleText("CHAT_FORMAT") + "\nreturn { chatPrompt: chatPrompt };")();

// ---- stand-in tokenizer: deterministic ids for pieces of text; special tokens whole; digits one by one ----
var PIECE = /<\|[a-z_]+\|>|\s?[A-Za-z]+|\d|\s*\n|\s+(?=\S)|\s+|[^\sA-Za-z\d]+/g;
var vocab = new Map();
function idOf(p) { var v = vocab.get(p); if (v === undefined) { v = vocab.size + 1; vocab.set(p, v); } return v; }
function encode(text) { return (text.match(PIECE) || []).map(idOf); }
var MARK = idOf("<|im_start|>");

// ---- stand-in runner: recurrent memory (a rolling hash, the only thing a saved state holds) + K/V by position ----
function mix(h, x) { h = (h ^ x) >>> 0; h = Math.imul(h, 16777619) >>> 0; return (h ^ (h >>> 13)) >>> 0; }
function makeRunner(o) {
  o = o || {};
  var kv = [], rec = 2166136261, len = 0, epoch = 0, live = new Set(), maxLive = 0, fed = 0;
  function scores(at) { var h = rec; for (var i = 0; i < at; i++) h = mix(h, kv[i] * 31 + i); return h + ":" + at; }
  function put(t, pos) {
    if (pos !== len) throw new Error("token written at " + pos + " while the runner is at " + len);
    kv[pos] = t; rec = mix(rec, t); len = pos + 1; fed++;
  }
  var r = {
    kind: "gpu", seqLen: o.seqLen || 1000000, stateBytes: 1,
    reset: function () { epoch++; rec = 2166136261; len = 0; },
    epoch: function () { return epoch; },
    forward: function (t, pos) { put(t, pos); return Promise.resolve(scores(pos + 1)); },
    reply: function (k, seed) { for (var i = 0; i < k; i++) put(1000000 + ((seed * 7 + i * 13) % 97), len); },   // as generate() writes a reply after the prompt
    get live() { return live.size; }, get maxLive() { return maxLive; }, get fed() { return fed; }
  };
  if (!o.noPrefill) r.prefill = function (toks, pos) { for (var i = 0; i < toks.length; i++) put(toks[i], pos + i); return Promise.resolve(scores(pos + toks.length)); };
  if (!o.noSave) {
    r.saveState = function (reuse) {
      if (reuse && !live.has(reuse)) throw new Error("saveState reused a snapshot already freed");
      var s = reuse || {}; s.rec = rec; s.len = len; live.add(s); maxLive = Math.max(maxLive, live.size); return s;
    };
    r.loadState = function (s) { if (!live.has(s)) throw new Error("loadState of a freed snapshot"); rec = s.rec; len = s.len; };
    r.freeState = function (s) { live.delete(s); };
  }
  return r;
}
function freshScores(tokens) { var f = makeRunner(); return f.prefill(tokens, 0); }

// ---- one call through the cache, with every check that holds for any sequence ----
async function call(cache, runner, tokens, keys, max, st, label) {
  var out = await cache.feed(tokens, keys || tokens, null, null);
  var want = await freshScores(tokens);
  if (out !== want) { st.wrong++; if (st.wrong <= 3) check(false, label + ": scores after feed " + out + " but a fresh read gives " + want); }
  if (runner.saveState) {
    if (runner.maxLive > max) { st.over++; if (st.over <= 3) check(false, label + ": " + runner.maxLive + " saved states held, budget " + max); }
    if (runner.live !== cache.info.kept) { st.leak++; if (st.leak <= 3) check(false, label + ": " + runner.live + " snapshots alive, info.kept " + cache.info.kept); }
  }
  return cache.info.reused;
}
function lastMark(t) { for (var i = t.length - 2; i > 0; i--) if (t[i] === MARK) return i; return -1; }
function shared(a, b) { if (!a) return 0; var L = Math.min(a.length, b.length - 1), i = 0; while (i < L && a[i] === b[i]) i++; return i; }

// ---- 1. the two runs replayed ----
function readRun(set, file) {
  if (!fs.existsSync(file)) { check(false, "set " + set + ": " + path.relative(root, file) + " is missing (Adam's run of 1.24.54 on the 9B; the replay needs it)"); return null; }
  var r = JSON.parse(fs.readFileSync(file, "utf8")), calls = [];
  (r.rows || []).forEach(function (x) {
    ((x.time && x.time.rounds) || []).forEach(function (k) {
      var p = r.prompts && r.prompts[k.prompt];
      if (p) calls.push({ id: x.id, tokens: encode(CF.chatPrompt(JSON.parse(p))) });
    });
  });
  return calls;
}
async function replay(set, calls, max, st) {
  var M = loadCache(), runner = makeRunner(), cache = M.promptCacheFor(runner, { mark: MARK, max: max });
  var prev = null, wasted = 0, kept = 0, cont = 0;
  for (var i = 0; i < calls.length; i++) {
    var t = calls[i].tokens, sh = shared(prev, t), pm = prev ? lastMark(prev) : -1;
    var re = await call(cache, runner, t, null, max, st, "set " + set + " budget " + max + " call " + i + " (" + calls[i].id + ")");
    runner.reply(20 + (i % 40), i);
    wasted += Math.max(0, sh - re); kept += re;
    if (pm > 0 && sh >= pm && re < pm) { cont++; if (cont <= 3) check(false, "set " + set + " budget " + max + " call " + i + " (" + calls[i].id + "): a round that goes on from the prompt before (shared " + sh + ") read again from " + re + ", before that prompt's last <|im_start|> at " + pm); }
    prev = t;
  }
  return { wasted: wasted, kept: kept };
}

// ---- 2. random sequences ----
function rng(seed) { var s = seed >>> 0; return function () { s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0; s = Math.imul(s ^ (s >>> 13), 3266489909) >>> 0; s = (s ^ (s >>> 16)) >>> 0; return s / 4294967296; }; }
function randomRun(seed) {
  var R = rng(seed), heads = [], i, prompts = [];
  var nh = 1 + Math.floor(R() * 4), base = [];
  for (i = 0; i < 40 + Math.floor(R() * 600); i++) base.push(5 + Math.floor(R() * 50));
  for (i = 0; i < nh; i++) {   // heads share a start, then part at a random place (near places too)
    var cut = Math.floor(R() * base.length), h = base.slice(0, cut);
    for (var j = 0; j < Math.floor(R() * 300); j++) h.push(60 + Math.floor(R() * 50));
    heads.push(h);
  }
  var conv = null;
  for (var q = 0; q < 30; q++) {
    var u = R();
    if (!conv || u < 0.45) {   // a new question
      var hd = R() < 0.1 ? [] : heads[Math.floor(R() * heads.length)], qt = [];
      for (i = 0; i < 1 + Math.floor(R() * 40); i++) qt.push(200 + Math.floor(R() * 30));
      conv = [MARK, 2].concat(hd, qt, [3, MARK, 4, 5]);
    } else if (u < 0.85) {     // another round: the reply and a message after it
      var turn = [6]; for (i = 0; i < Math.floor(R() * 60); i++) turn.push(300 + Math.floor(R() * 20));
      conv = conv.slice(0, conv.length - 1).concat(turn, [3, MARK, 2], [400 + Math.floor(R() * 5)], [3, MARK, 4, 5]);
    } else if (u < 0.92) {     // the same prompt again
      conv = conv.slice();
    } else {                   // a prompt sharing nothing
      conv = [9]; for (i = 0; i < 5 + Math.floor(R() * 50); i++) conv.push(500 + Math.floor(R() * 9)); conv = conv.concat([MARK, 4, 5]);
    }
    prompts.push(conv);
  }
  return prompts;
}
async function randomChecks(st) {
  for (var seed = 1; seed <= 120; seed++) {
    var R = rng(seed * 7919), max = [2, 3, 4, 5, 6, 12][seed % 6];
    var opts = { noPrefill: seed % 5 === 0, noSave: seed % 23 === 0 };
    var M = loadCache(), runner = makeRunner(opts), cache = M.promptCacheFor(runner, { mark: MARK, max: max });
    var ps = randomRun(seed), prev = null;
    for (var i = 0; i < ps.length; i++) {
      var t = ps[i], keys = t;
      if (seed % 7 === 0 && t.length > 30) { keys = t.slice(); keys[20] = "image:" + (i % 3); }   // an image token: same id, its own key
      if (seed % 11 === 0 && R() < 0.15) runner.reset();   // another conversation used the runner
      var re = await call(cache, runner, t, keys, max, st, "random " + seed + " call " + i);
      check(re >= 0 && re <= t.length - 1 && cache.info.fed === t.length - re, "random " + seed + " call " + i + ": info " + JSON.stringify(cache.info));
      runner.reply(Math.floor(R() * 30), i);
      prev = t;
    }
    if (runner.saveState) { cache.clear(); check(runner.live === 0, "random " + seed + ": clear() left " + runner.live + " snapshots alive"); }
  }
}

(async function () {
  var M = loadCache();
  // what must not change: the exports and their call shapes
  check(typeof M.promptCacheFor === "function" && typeof M.promptCachePlan === "function" && M.PROMPT_CACHE_EVERY === 512, "exports promptCacheFor, promptCachePlan, PROMPT_CACHE_EVERY (512)");
  var r0 = makeRunner(), c0 = M.promptCacheFor(r0, { mark: MARK, max: 1 });
  check(c0 === M.promptCacheFor(r0) && typeof c0.feed === "function" && typeof c0.clear === "function" && c0.mark === MARK && c0.max === 2,
    "promptCacheFor(runner, opts): one cache a runner, { feed, clear, info, mark, max }, max at least 2 (asked 1, has " + c0.max + ")");
  check(["reused", "fed", "saved", "kept", "max"].every(function (k) { return k in c0.info; }), "info has reused, fed, saved, kept, max");
  var pl = M.promptCachePlan([5, 900, 100, 512, 1024, 30, 1030], 4, [100]);
  check(Array.isArray(pl) && pl.length === 4 && pl.every(function (x, i) { return i === 0 || pl[i - 1] < x; }) && pl.indexOf(1024) >= 0 && pl.indexOf(1030) >= 0 && pl.indexOf(100) >= 0,
    "promptCachePlan(list, max, hot) with three arguments keeps what it kept: the last two, then the hot ones, ascending (got " + JSON.stringify(pl) + ")");
  var thrown = ""; try { await M.promptCacheFor(makeRunner({ seqLen: 10 }), { mark: MARK, max: 5 }).feed([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], null); } catch (e) { thrown = String(e.message); }
  check(/exceeds the available context size/.test(thrown), "a prompt longer than the context throws as llama-server words it: " + JSON.stringify(thrown));

  var st = { wrong: 0, over: 0, leak: 0 }, calls = {};
  for (var k = 0; k < RUNS.length; k++) calls[RUNS[k][0]] = readRun(RUNS[k][0], RUNS[k][1]);
  if (calls.A && calls.B) {
    check(calls.A.length === 238 && calls.B.length === 253, "491 calls replayed (set A " + calls.A.length + ", set B " + calls.B.length + ")");
    for (var b = 0, budgets = [5, 3, 2]; b < budgets.length; b++) {
      var m = budgets[b];
      for (var s = 0; s < 2; s++) {
        var set = s ? "B" : "A", res = await replay(set, calls[set], m, st);
        console.log("set " + set + ", " + m + " saved states: " + res.wasted + " tokens read again although shared with the call before; " + res.kept + " kept");
        check(res.wasted <= LIMIT[m], "set " + set + ", " + m + " saved states: " + res.wasted + " shared tokens read again, at most " + LIMIT[m] + " wanted");
      }
    }
  }
  await randomChecks(st);
  check(st.wrong === 0, st.wrong + " feeds whose scores differ from reading the prompt from token 0");
  check(st.over === 0, st.over + " feeds that held more saved states than the budget");
  check(st.leak === 0, st.leak + " feeds after which a snapshot was alive but not kept");
  done();
})().catch(function (e) { console.log("FAIL: " + (e && e.stack || e)); process.exit(1); });
