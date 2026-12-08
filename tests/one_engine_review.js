// one_engine_review.js -- an independent review of ENGINE_ONE (ONE_STARTER_SPEC.md, section 9: never the built-in
// engine beside the kit's server, nor after it was set aside in this tab), replayed from
// tests/fixtures/one_engine_review1.json. Each state boots Lantern's classic script in jsdom with a stand-in fetch
// (the page's own server answering, loading, down or absent; Ollama's default address; an endpoint set by hand) and
// stand-in engines (Lantern.llm and the "webgpu" spec, every call counted, `this` and arguments recorded), then makes
// the state's steps in order. Where a step wants "same", the state is also run on the same source with the text
// between "// MODULE: ENGINE_ONE - START" and "- END" removed ("before"), and the two observations must agree.
// Usage: node tests/one_engine_review.js [inner html]       (ONE_ENGINE_VERBOSE=1 prints every check)
"use strict";

// (the lead, 2026-12-08) states whose requirement the changed plan withdrew: tests/fixtures/one_engine_review_settled.json
var SETTLED_FILE = require("path").join(__dirname, "fixtures", "one_engine_review_settled.json"), SETTLED = require("fs").existsSync(SETTLED_FILE) ? JSON.parse(require("fs").readFileSync(SETTLED_FILE, "utf8"))["review1"] : {}, settledChecks = 0, settledStates = {};
function leadSettled(id) { if (SETTLED.ids && SETTLED.ids[id]) return true; return (SETTLED.prefixes || []).some(function (p) { return String(id).indexOf(p) === 0; }); }
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var FIX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "one_engine_review1.json"), "utf8"));
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
if (!JSM) { console.log("FAIL no classic <script> block in " + SRC); console.log("1 ONE ENGINE REVIEW CHECK(S) FAILED"); process.exit(1); }
var JS = JSM[1];
function withoutModule(js, name) {
  var a = js.indexOf("// MODULE: " + name + " - START"), b = js.indexOf("// MODULE: " + name + " - END");
  if (a < 0 || b < 0 || b < a) return null;
  var e = js.indexOf("\n", b);
  return js.slice(0, js.lastIndexOf("\n", a) + 1) + js.slice(e < 0 ? js.length : e + 1);
}
var JS0 = withoutModule(JS, "ENGINE_ONE");
var fails = 0, passes = 0, failedStates = {};
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

var URLS = {
  file: "file:///x/Lantern/Lantern_Office_Suite.html",
  kit: "http://127.0.0.1:8080/",
  kitpage: "http://127.0.0.1:8080/index.html?v=1",
  web: "https://lantern.example.org/app/"
};
var HAND = "http://192.168.1.20:9000/v1/chat/completions";
var LLM_KEYS = ["check", "use", "loadFiles", "warm", "setContext", "unload", "chat"];

function resp(w, status, body) {
  return Promise.resolve({ ok: status >= 200 && status < 300, status: status, statusText: status === 200 ? "OK" : "",
    headers: { get: function () { return "application/json"; } },
    text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } });
}
function reply(t) { return JSON.stringify({ choices: [{ message: { content: t }, finish_reason: "stop" }], usage: { completion_tokens: 3, prompt_tokens: 5 } }); }

// a stand-in engine handle: every call counted; `this` and the arguments recorded; return values are tokens
function makeEngine(tag, H, opt) {
  opt = opt || {};
  var st = { model: opt.model ? "Qwen3.5-2B-Q4_K_M.gguf" : "", list: [] };
  var llm = { ready: true, tag: tag, state: function () { return JSON.parse(JSON.stringify(st)); }, onChange: function () {}, contexts: function () { return []; },
    folders: { supported: function () { return false; }, list: function () { return Promise.resolve([]); } } };
  LLM_KEYS.forEach(function (k) {
    llm[k] = function () {
      H.count(tag + "." + k);
      H.seen.push({ m: k, self: this === llm ? "llm" : (this && this.__otherThis ? "other" : (this === undefined ? "undefined" : typeof this)), args: Array.prototype.slice.call(arguments).map(function (a) { return typeof a === "function" ? "fn" : a; }) });
      if (opt.throwSync === k) throw new Error("stand-in " + k + " threw");
      if (opt.plain === k) return { plain: k };
      var p = opt.reject === k ? Promise.reject(new Error("stand-in " + k + " failed")) : Promise.resolve({ token: tag + "." + k });
      H.lastRet = p;
      return p;
    };
  });
  var spec = { ready: function () { return !!st.model; }, label: function () { return st.model; }, canSee: function () { return false; },
    complete: function () { H.count(tag + ".spec.complete"); return Promise.resolve("Built-in answer."); } };
  return { llm: llm, spec: spec, st: st };
}

function boot(setup, js) {
  var url = URLS[setup.url || "file"] || setup.url;
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: url, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window;
  var H = { counts: {}, seen: [], fetched: [], mode: setup.server || "none", engines: [], lastRet: null,
    count: function (k) { H.counts[k] = (H.counts[k] || 0) + 1; } };
  var preset = setup.preset || {};
  for (var pk in preset) { try { w.localStorage.setItem("lantern." + pk, JSON.stringify(preset[pk])); } catch (e) {} }
  var pageHost = /^https?:/.test(url) ? new w.URL(url).host : null;
  w.fetch = function (u) {
    var x = new w.URL(String(u), url);
    H.fetched.push(x.host + x.pathname);
    if (pageHost && x.host === pageHost) {
      var m = H.mode;
      if (m === "down") return Promise.reject(new TypeError("Failed to fetch"));
      if (x.pathname.slice(-10) === "/v1/models") {
        if (m === "ready") return resp(w, 200, JSON.stringify({ data: [{ id: "Qwen3.5-9B-Q4_K_M.gguf" }] }));
        if (m === "loading") return resp(w, 503, "{}");
        return resp(w, 404, "{}");
      }
      if (x.pathname.slice(-6) === "/props") return m === "ready" ? resp(w, 200, "{\"modalities\":{\"vision\":false}}") : resp(w, 404, "{}");
      if (x.pathname.slice(-20) === "/v1/chat/completions") {
        if (m === "ready") return resp(w, 200, reply("Kit server answer."));
        if (m === "loading") return resp(w, 503, "{}");
        return resp(w, 404, "{}");
      }
      return resp(w, 404, "{}");
    }
    if (x.host === "127.0.0.1:11434" && x.pathname === "/v1/chat/completions") return resp(w, 200, reply("Ollama answer."));
    if (x.host === "192.168.1.20:9000" && x.pathname === "/v1/chat/completions") return resp(w, 200, reply("Hand answer."));
    return Promise.reject(new TypeError("Failed to fetch"));
  };
  var E = makeEngine("e1", H, setup.engine || {});
  H.engines.push(E);
  // other modules' wrappers installed BEFORE ENGINE_ONE runs (setup.preWrap: [method]) and Lantern.llm present early
  if (setup.llm === "before") {
    w.__reviewEarly = function () {
      w.Lantern.llm = E.llm;
      if (w.Lantern.ai && w.Lantern.ai.register) w.Lantern.ai.register("webgpu", E.spec);
      (setup.preWrap || []).forEach(function (m) { otherWrap(w, H, m, "wrap"); });
    };
    js = js.replace("// MODULE: ENGINE_ONE - START", "window.__reviewEarly && window.__reviewEarly();\n// MODULE: ENGINE_ONE - START");
    if (js.indexOf("window.__reviewEarly && window.__reviewEarly();") < 0)   // "before": no marker; install after AI_WEBGPU_ROUTE
      js = js.replace("// MODULE: AI_WEBGPU_ROUTE - END", "// MODULE: AI_WEBGPU_ROUTE - END\nwindow.__reviewEarly && window.__reviewEarly();");
  }
  var evalErr = null;
  try { w.eval(js); } catch (e) { evalErr = String((e && e.message) || e); }
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  var B = { w: w, L: w.Lantern, H: H, E: E, errs: errs, evalErr: evalErr };
  // a file page has no localStorage (opaque origin): the stored choices are set through Lantern.store as well
  if (w.Lantern && w.Lantern.store) for (var sk in preset) { try { w.Lantern.store.set(sk, preset[sk]); } catch (e) {} }
  if (setup.llm === undefined || setup.llm === "event") announce(B, E, setup.preWrap);
  return B;
}
function announce(B, E, preWrap) {
  var w = B.w;
  w.Lantern.llm = E.llm;
  if (w.Lantern.ai && w.Lantern.ai.register) w.Lantern.ai.register("webgpu", E.spec);
  (preWrap || []).forEach(function (m) { otherWrap(w, B.H, m, "wrap"); });
  w.dispatchEvent(new w.Event("lantern:llm"));
}
// another module wraps (calls through) or replaces (goes to the engine's handle itself) Lantern.llm[m]
function otherWrap(w, H, m, mode) {
  var g = w.Lantern.llm, prev = g[m];
  g[m] = mode === "wrap"
    ? function () { H.count("other." + m); return prev.apply(this, arguments); }
    : function () { H.count("other." + m); return Promise.resolve({ token: "other." + m }); };
}

function delta(a, b) { var d = {}, k; for (k in b) if ((b[k] || 0) !== (a[k] || 0)) d[k] = (b[k] || 0) - (a[k] || 0); return d; }
function copy(o) { var r = {}, k; for (k in o) r[k] = o[k]; return r; }
async function observe(B, fn) {   // -> {kind, ok, value|message, delta, ticks}
  var H = B.H, c0 = copy(H.counts), f0 = H.fetched.length, s0 = H.seen.length, ret, o = {};
  var whyAt = null;
  try { whyAt = B.L.engineOne && B.L.engineOne.why ? B.L.engineOne.why() : null; } catch (e) { whyAt = "threw " + e.message; }
  try { ret = fn(); } catch (e) { o.kind = "throw"; o.message = String((e && e.message) || e); }
  if (!o.kind) {
    if (ret && typeof ret.then === "function") {
      o.kind = "promise"; o.sameRet = H.lastRet !== null && ret === H.lastRet;
      var done = false, val, err, isErr = false;
      ret.then(function (v) { done = true; val = v; }, function (e) { done = true; isErr = true; err = e; });
      var t = 0; while (!done && t < 400) { await null; t++; }
      if (!done) { try { val = await ret; } catch (e) { isErr = true; err = e; } t = "late"; }
      o.ticks = t; o.ok = !isErr;
      if (isErr) { o.message = String((err && err.message) || err); o.isError = !!(err && typeof err === "object" && "message" in err); }
      else o.value = val;
    } else { o.kind = "value"; o.value = ret; }
  }
  o.delta = delta(c0, H.counts);
  o.fetched = H.fetched.slice(f0).filter(function (p) { return !/\/(v1\/models|props)$/.test(p); });
  o.seen = H.seen.slice(s0);
  o.whyAt = whyAt;
  return o;
}
var MSG = [{ role: "user", content: "Say hello to me, please." }];
function engineDelta(o) { var n = 0, k; for (k in o.delta) if (/^e\d\./.test(k)) n += o.delta[k]; return n; }

async function step(B, s) {
  var L = B.L, H = B.H;
  switch (s.do) {
    case "call": return observe(B, function () {
      var self = s.self === "other" ? { __otherThis: true } : L.llm;
      var args = (s.args || []).map(function (a) { return a === "@fn" ? function () {} : a; });
      return L.llm[s.m].apply(self, args);
    });
    case "callOld": return observe(B, function () { return B.E.llm[s.m].apply(B.E.llm, s.args || []); });
    case "spec": return observe(B, function () { return L.ai.engines.webgpu.complete(MSG, {}); });
    case "complete": return observe(B, function () { return L.ai.complete(MSG, {}); });
    case "aiRoute": return observe(B, function () { return L.aiRoute(MSG, {}); });
    case "callServer": return observe(B, function () { return L.ai.callServer(MSG, {}); });
    case "resolve": return observe(B, function () { return L.ai.resolve(); });
    case "describe": return observe(B, function () { return L.ai.describe(); });
    case "canSee": return observe(B, function () { return L.ai.canSee(); });
    case "setChoice": L.ai.setChoice(s.c); return { kind: "setup" };
    case "endpoint": L.store.set("assist.endpoint", s.ep); return { kind: "setup" };
    case "ready": B.E.st.model = s.on ? "Qwen3.5-2B-Q4_K_M.gguf" : ""; if (L.ai.register && L.ai.engines.webgpu) L.ai.register("webgpu", L.ai.engines.webgpu); return { kind: "setup" };
    case "announce": announce(B, B.E, s.preWrap); return { kind: "setup" };
    case "event": B.w.dispatchEvent(new B.w.Event("lantern:llm")); return { kind: "setup" };
    case "replaceLlm": {
      var E2 = makeEngine("e" + (H.engines.length + 1), H, { model: true });
      H.engines.push(E2); announce(B, E2); B.Enew = E2; return { kind: "setup" };
    }
    case "callNew": return observe(B, function () { return B.Enew.llm[s.m].apply(B.Enew.llm, s.args || []); });
    case "otherWrap": otherWrap(B.w, H, s.m, s.mode || "wrap"); return { kind: "setup" };
    case "server": H.mode = s.mode; await L.ai.detect(); return { kind: "setup" };
    case "serverMode": H.mode = s.mode; return { kind: "setup" };
    case "state": L.ai.server.state = s.value; return { kind: "setup" };
    case "wait": await sleep(s.ms || 20); return { kind: "setup" };
    case "hold": if (!L.engineOne) return { kind: "module-missing" }; return observe(B, function () { return s.noArg ? L.engineOne.hold() : L.engineOne.hold(s.on); });
    case "e1": {
      if (!L.engineOne) return { kind: "module-missing" };
      var r = {};
      ["serverHere", "held", "why"].forEach(function (k) { try { r[k] = L.engineOne[k](); } catch (e) { r[k] = "threw " + e.message; } });
      return { kind: "e1", e1: r };
    }
    case "stored": { var keys = []; if (!/^https?:/.test(B.w.location.protocol)) return { kind: "stored", keys: ["(file page: no localStorage)"] }; for (var i = 0; i < B.w.localStorage.length; i++) keys.push(B.w.localStorage.key(i)); return { kind: "stored", keys: keys.sort() }; }
    default: throw new Error("unknown step " + s.do);
  }
}
var MODULE_ONLY = { hold: 1, e1: 1 };

async function run(state, js, isBefore) {
  var B = boot(state.setup, js);
  await sleep(state.setup.settle || 25);
  var out = [];
  for (var i = 0; i < state.steps.length; i++) {
    var s = state.steps[i];
    if (isBefore && MODULE_ONLY[s.do]) { out.push(null); continue; }
    var o;
    try { o = await step(B, s); } catch (e) { o = { kind: "runner-error", message: String(e && e.stack || e).slice(0, 300) }; }
    out.push(o);
  }
  out.errs = B.errs.concat(B.evalErr ? ["eval: " + B.evalErr] : []);
  try { B.w.close(); } catch (e) {}
  return out;
}
function comparable(o) {
  if (!o) return o;
  var c = { kind: o.kind, ok: o.ok, value: o.value, message: o.message, delta: o.delta, fetched: o.fetched, seen: o.seen, ticks: o.ticks, sameRet: o.sameRet, keys: o.keys };
  return J(c);
}

var REF = { server: null, held: null };
function check(state, i, want, o, b) {
  var probs = [];
  if (!o || o.kind === "runner-error" || o.kind === "module-missing") { probs.push("step could not run: " + J(o)); return probs; }
  if (want.same) { if (comparable(o) !== comparable(b)) probs.push("not the same as before the module: with " + comparable(o) + " / before " + comparable(b)); }
  if (want.refused) {
    if (o.kind !== "promise") probs.push("not a promise (" + o.kind + (o.message ? ": " + o.message : "") + ")");
    else if (o.ok) probs.push("resolved (" + J(o.value) + "), not refused");
    else {
      if (!o.isError) probs.push("rejected with something that is not an Error");
      if (want.refused === "server" && o.message !== REF.server) probs.push("message is not the server sentence: " + J(o.message));
      if (want.refused === "held" && o.message !== REF.held) probs.push("message is not the held sentence: " + J(o.message));
      if (o.message !== o.whyAt) probs.push("message is not why() at the call: " + J(o.message) + " vs why() " + J(o.whyAt));
      if (!o.message) probs.push("empty message");
    }
    if (engineDelta(o) !== 0) probs.push("the built-in engine was called: " + J(o.delta));
  }
  if (want.noEngine && engineDelta(o) !== 0) probs.push("the built-in engine was called: " + J(o.delta));
  if (want.passed) {
    if (!(o.kind === "promise" && o.ok)) probs.push("did not resolve: " + J({ kind: o.kind, message: o.message }));
    var k; for (k in want.passed) if ((o.delta[k] || 0) !== want.passed[k]) probs.push("count " + k + " is " + (o.delta[k] || 0) + ", want " + want.passed[k]);
  }
  if ("value" in want && J(o.value) !== J(want.value)) probs.push("value " + J(o.value) + ", want " + J(want.value));
  if ("notValue" in want && J(o.value) === J(want.notValue)) probs.push("value is " + J(o.value) + ", which the contract forbids here");
  if ("ok" in want && o.ok !== want.ok) probs.push("ok " + o.ok + " (" + (o.message || J(o.value)) + "), want " + want.ok);
  if (want.notPrefix && typeof o.value === "string" && o.value.indexOf(want.notPrefix) === 0) probs.push("value starts " + J(want.notPrefix) + ": " + J(o.value));
  if (want.counts) { for (var c in want.counts) if ((o.delta[c] || 0) !== want.counts[c]) probs.push("count " + c + " is " + (o.delta[c] || 0) + ", want " + want.counts[c]); }
  if (want.e1) {
    var e = o.e1 || {};
    if ("serverHere" in want.e1 && e.serverHere !== want.e1.serverHere) probs.push("serverHere() " + J(e.serverHere) + ", want " + want.e1.serverHere);
    if ("held" in want.e1 && e.held !== want.e1.held) probs.push("held() " + J(e.held) + ", want " + want.e1.held);
    if ("why" in want.e1) {
      var wy = want.e1.why === "server" ? REF.server : want.e1.why === "held" ? REF.held : want.e1.why;
      if (e.why !== wy) probs.push("why() " + J(e.why) + ", want " + (want.e1.why === "" ? "\"\"" : "the " + want.e1.why + " sentence " + J(wy)));
    }
  }
  if (want.storedNone && o.keys && o.keys.some(function (k) { return /engineOne|engine_one|hold|aside/i.test(k); })) probs.push("something stored: " + J(o.keys));
  return probs;
}

async function main() {
  var t0 = Date.now();
  var present = JS0 !== null;
  if (!present) { console.log("FAIL the source has no ENGINE_ONE module between its markers"); fails++; }
  // the two sentences, from a page where only one reason applies
  if (present) {
    var r1 = await run({ setup: { url: "kit", server: "ready" }, steps: [{ do: "e1" }] }, JS, false);
    var r2 = await run({ setup: { url: "file" }, steps: [{ do: "hold", on: true }, { do: "e1" }] }, JS, false);
    REF.server = r1[0].e1 && r1[0].e1.why; REF.held = r2[1].e1 && r2[1].e1.why;
    if (!(typeof REF.server === "string" && REF.server.length > 10)) { fails++; console.log("FAIL kit's server ready on this page, nothing held: why() is not a sentence: " + J(REF.server)); }
    if (!(typeof REF.held === "string" && REF.held.length > 10)) { fails++; console.log("FAIL file page, hold(true): why() is not a sentence: " + J(REF.held)); }
  }
  var states = FIX.states, n = 0;
  for (var si = 0; si < states.length; si++) {
    var st = states[si];
    var needBefore = st.steps.some(function (s) { return s.want && s.want.same; });
    var a = await run(st, JS, false), b = needBefore && present ? await run(st, JS0, true) : null;
    n++;
    for (var i = 0; i < st.steps.length; i++) {
      var s = st.steps[i];
      if (!s.want) { if (process.env.ONE_ENGINE_RECORD) console.log("record [" + st.id + "] step " + (i + 1) + " " + s.do + (s.m ? " " + s.m : "") + ": " + comparable(a[i]) + (a[i] && a[i].e1 ? " " + J(a[i].e1) : "")); continue; }
      var probs = check(st, i, s.want, a[i], b && b[i]);
      if (probs.length) {
        if (leadSettled(st.id)) { settledChecks++; settledStates[st.id] = true; console.log("SETTLED [" + st.id + "] step " + (i + 1) + " (the lead, ONE_STARTER_SPEC.md section 14: no longer required)"); } else {
        fails++; failedStates[st.id] = true;
        console.log("FAIL [" + st.id + "] step " + (i + 1) + " " + J(s.do === "call" ? { do: s.do, m: s.m, args: s.args } : s) + " -- " + st.note + "\n   contract: " + (s.want.why || st.contract) + "\n   " + probs.join("\n   "));
        }
      } else { passes++; if (process.env.ONE_ENGINE_VERBOSE) console.log("pass [" + st.id + "] step " + (i + 1) + " " + s.do); }
    }
    if (a.errs.length && !st.allowErrors) { fails++; failedStates[st.id] = true; console.log("FAIL [" + st.id + "] page errors: " + J(a.errs)); }
  }
  if (settledChecks) console.log("Settled by the lead (section 14), not counted: " + settledChecks + " check(s) in " + Object.keys(settledStates).join(", "));
  console.log("States: " + n + "; checks: " + passes + " passed, " + fails + " failed; states failing: " + Object.keys(failedStates).length + " (" + Math.round((Date.now() - t0) / 1000) + " s; " + path.relative(process.cwd(), SRC) + ")");
  if (fails) { console.log(fails + " ONE ENGINE REVIEW CHECK(S) FAILED"); process.exit(1); }
  console.log("ALL ONE ENGINE REVIEW CHECKS PASS");
  process.exit(0);
}
main().catch(function (e) { console.log("FAIL runner: " + (e && e.stack || e)); console.log("1 ONE ENGINE REVIEW CHECK(S) FAILED"); process.exit(1); });
