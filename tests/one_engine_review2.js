// one_engine_review2.js -- a second independent review of ENGINE_ONE (ONE_STARTER_SPEC.md, section 9 as amended by
// section 13), replayed from tests/fixtures/one_engine_review2.json. It goes where the first review
// (one_engine_review.js) did not: the module's bookkeeping of its own wrappers and of functions "seen to call through",
// other modules' wrappers of every kind, odd Lantern.llm objects, many lantern:llm events, the re-asking of
// Lantern.ai.detect() (re-entrancy, throwing, never settling), the truth of why(), and long right states.
//
// Two tiers. "mod": the text between "// MODULE: ENGINE_ONE - START" and "- END" is run on its own against a stand-in
// Lantern.ai (server, detect, resolve, callServer: every call counted; reads of server.sameOrigin counted as "probe",
// one per ENGINE_ONE wrapper a call passes on a page with no server) and a stand-in engine handle; "before" is the same
// state with the module not run. "page": Lantern's whole classic script in jsdom with a stand-in fetch, as the first
// review loads it, "before" being the script with the module's text removed.
// Usage: node tests/one_engine_review2.js [inner html]     (ONE_ENGINE2_VERBOSE=1 prints every check)
"use strict";

// (the lead, 2026-12-08) states whose requirement the changed plan withdrew: tests/fixtures/one_engine_review_settled.json
var SETTLED_FILE = require("path").join(__dirname, "fixtures", "one_engine_review_settled.json"), SETTLED = require("fs").existsSync(SETTLED_FILE) ? JSON.parse(require("fs").readFileSync(SETTLED_FILE, "utf8"))["review2"] : {}, settledChecks = 0, settledStates = {};
function leadSettled(id) { if (SETTLED.ids && SETTLED.ids[id]) return true; return (SETTLED.prefixes || []).some(function (p) { return String(id).indexOf(p) === 0; }); }
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var FIX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "one_engine_review2.json"), "utf8"));
var inner = fs.readFileSync(SRC, "utf8");
var fails = 0, passes = 0, failedStates = {}, t0 = Date.now();
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
var JS = JSM ? JSM[1] : "";
var A = JS.indexOf("// MODULE: ENGINE_ONE - START"), Bm = JS.indexOf("// MODULE: ENGINE_ONE - END");
var MOD = A >= 0 && Bm > A ? JS.slice(A, JS.indexOf("\n", Bm) < 0 ? JS.length : JS.indexOf("\n", Bm)) : null;
var JS0 = MOD === null ? null : JS.slice(0, JS.lastIndexOf("\n", A) + 1) + JS.slice(JS.indexOf("\n", Bm) + 1);
var LLM_KEYS = ["check", "use", "loadFiles", "warm", "setContext", "unload", "chat"];

// ------------------------------------------------------------------------------------------------ the "mod" tier
function makeEngineFns(H, tag) {
  var fns = {};
  LLM_KEYS.forEach(function (k) {
    fns[k] = function () {
      H.count(tag + "." + k);
      var n = H.counts[tag + "." + k];
      H.seen.push({ m: k, self: H.selfName(this), args: Array.prototype.slice.call(arguments).map(function (a) { return typeof a === "function" ? "fn" : a; }) });
      var mode = H.emode[k] || "ok";
      if (mode === "throwSync") throw new Error("engine " + k + " threw");
      if (mode === "plain") return { plain: k, n: n };
      var p = mode === "reject" ? Promise.reject(new Error("engine " + k + " failed #" + n)) : Promise.resolve({ token: tag + "." + k + "#" + n });
      H.lastRet = p;
      return p;
    };
  });
  return fns;
}
function makeLlm(H, setup, fns, tag) {
  var kind = setup.obj || "plain", omit = setup.omit || [], g, k;
  var base = { ready: true, tag: tag, state: function () { return { model: "m" }; } };
  if (kind === "proto") {
    var proto = {}; LLM_KEYS.forEach(function (k) { if (omit.indexOf(k) < 0) proto[k] = fns[k]; });
    g = Object.create(proto); for (k in base) g[k] = base[k];
  } else if (kind === "fn") {
    g = function () {}; for (k in base) g[k] = base[k];
    LLM_KEYS.forEach(function (k) { if (omit.indexOf(k) < 0) g[k] = fns[k]; });
  } else {
    g = base; LLM_KEYS.forEach(function (k) { if (omit.indexOf(k) < 0) g[k] = fns[k]; });
  }
  (setup.getters || []).forEach(function (m) { Object.defineProperty(g, m, { get: function () { return fns[m]; }, configurable: true, enumerable: true }); });
  (setup.getset || []).forEach(function (m) { var v = fns[m]; Object.defineProperty(g, m, { get: function () { return v; }, set: function (x) { v = x; }, configurable: true, enumerable: true }); });
  (setup.nonWritable || []).forEach(function (m) { Object.defineProperty(g, m, { value: fns[m], writable: false, configurable: true, enumerable: true }); });
  var target = g;
  if (kind === "frozen") Object.freeze(g);
  if (kind === "sealed") Object.seal(g);
  if (kind === "proxy") g = new Proxy(g, {});
  if (kind === "proxyBind") g = new Proxy(g, { get: function (t, p) { var v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
  if (kind === "proxyNoSet") g = new Proxy(g, { set: function () { return true; } });
  H.targets.push(target);
  return g;
}
function bootMod(setup, withModule) {
  var H = { counts: {}, seen: [], errs: [], saved: {}, wraps: {}, named: {}, lastRet: null, probe: 0, emode: {}, pending: [], inner: [], targets: [],
    count: function (k) { H.counts[k] = (H.counts[k] || 0) + 1; } };
  var eng = setup.engine || {};
  ["throwSync", "reject", "plain"].forEach(function (mode) { (eng[mode] || []).forEach(function (m) { H.emode[m] = mode; }); });
  var listeners = [];
  var win = {
    addEventListener: function (t, f) { if (t === "lantern:llm") listeners.push(f); },
    fire: function () { listeners.slice().forEach(function (f) { try { f.call(win, { type: "lantern:llm" }); } catch (e) { H.errs.push("lantern:llm listener threw: " + e.message); } }); }
  };
  var sv = setup.server || {}, so = !!sv.sameOrigin;
  var server = { state: sv.state === undefined ? "none" : sv.state, checked: true };
  Object.defineProperty(server, "sameOrigin", { get: function () { H.probe++; return so; }, set: function (v) { so = !!v; }, enumerable: true });
  H.setSO = function (v) { so = !!v; };
  H.resolveTo = setup.resolve || "webgpu";
  H.detectMode = setup.detect || "async-same";
  var AI = {
    server: server,
    resolve: function () { H.count("ai.resolve"); return H.resolveTo; },
    callServer: function () { H.count("ai.callServer"); var p = Promise.resolve({ token: "callServer#" + H.counts["ai.callServer"] }); H.lastRet = p; return p; },
    detect: function () { H.count("detect"); return runDetect(H, win, server); }
  };
  if (H.detectMode === "missing") delete AI.detect;
  var L = { ai: AI };
  win.Lantern = L;
  H.win = win; H.L = L; H.server = server;
  H.selfName = function (t) {
    if (t === undefined) return "undefined";
    if (t && t.__other) return "other";
    for (var i = 0; i < H.targets.length; i++) if (t === H.targets[i]) return "llm" + i;
    if (t === L.llm) return "llm";
    return typeof t;
  };
  var fns = makeEngineFns(H, "e");
  H.raw = fns;
  H.fns = fns;
  H.setup = setup;
  if (setup.llm === "before") {
    L.llm = makeLlm(H, setup, fns, "e"); H.orig = L.llm;
    (setup.pre || []).forEach(function (s) { modStepSync(H, s); });
  }
  if (withModule) { try { new Function("window", MOD)(win); } catch (e) { H.errs.push("module threw at load: " + e.message); } }
  if (setup.llm === undefined || setup.llm === "event") { L.llm = makeLlm(H, setup, fns, "e"); H.orig = L.llm; win.fire(); }
  if (setup.held && withModule) L.engineOne.hold(true);
  return H;
}
function runDetect(H, win, server) {
  var mode = H.detectMode;
  if (mode === "async-same") return new Promise(function (r) { setTimeout(function () { r(server); }, 0); });
  if (mode === "async-down") return new Promise(function (r) { setTimeout(function () { server.state = "down"; r(server); }, 0); });
  if (mode === "async-loading") return new Promise(function (r) { setTimeout(function () { server.state = "loading"; r(server); }, 0); });
  if (mode === "sync-down") { server.state = "down"; return Promise.resolve(server); }
  if (mode === "throw") throw new Error("detect threw");
  if (mode === "reject") return Promise.reject(new Error("detect failed"));
  if (mode === "never") return new Promise(function () {});
  if (mode === "undefined") return undefined;
  if (mode === "thenableThrow") return { then: function () { throw new Error("then threw"); } };
  if (mode === "manual") return new Promise(function (res, rej) { H.pending.push({ res: res, rej: rej }); });
  if (mode === "callsLlm") {
    if (H.inDetect) { H.count("detect.reentered"); return Promise.resolve(server); }   // a module that asks detect inside detect: stop the loop here, counted
    H.inDetect = true;
    ["chat", "check", "unload"].forEach(function (m) {
      var o = { m: m };
      try { var p = H.L.llm[m]("inner"); o.kind = p && p.then ? "promise" : "value";
        if (p && p.then) p.then(function () { o.ok = true; }, function (e) { o.ok = false; o.message = e && e.message; });
      } catch (e) { o.kind = "throw"; o.message = e.message; }
      H.inner.push(o);
    });
    H.inDetect = false;
    return new Promise(function (r) { setTimeout(function () { r(server); }, 0); });
  }
  if (mode === "event") { win.fire(); return new Promise(function (r) { setTimeout(function () { r(server); }, 0); }); }
  throw new Error("unknown detect mode " + mode);
}
function serverStep(it) { var r = { do: "server" }; if ("state" in it) r.state = it.state; if ("sameOrigin" in it) r.sameOrigin = it.sameOrigin; return r; }
function curLlm(H) { return H.L.llm; }
function makeWrap(H, s) {
  var g = curLlm(H), m = s.m, name = s.name || ("w" + m), prev = g[m], Z;
  var tag = "o." + name;
  if (s.kind === "through") Z = function () { H.count(tag); return prev.apply(this, arguments); };
  else if (s.kind === "cond") Z = function (x) { H.count(tag); if (x === "short") return Promise.resolve({ token: tag + " short" }); return prev.apply(this, arguments); };
  else if (s.kind === "bypass") Z = function (x) { H.count(tag); if (x === "fast") return H.raw[m].apply(this, arguments); return prev.apply(this, arguments); };
  else if (s.kind === "async") Z = function () { H.count(tag); var self = this, a = arguments; return new Promise(function (r) { setTimeout(function () { r(prev.apply(self, a)); }, 0); }); };
  else if (s.kind === "micro") Z = function () { H.count(tag); var self = this, a = arguments; return Promise.resolve().then(function () { return prev.apply(self, a); }); };
  else if (s.kind === "other") { var pt = g[s.target]; Z = function () { H.count(tag); return pt.apply(this, arguments); }; }
  else if (s.kind === "replace") Z = function () { H.count(tag); return Promise.resolve({ token: tag }); };
  else if (s.kind === "rawReplace") Z = function () { H.count(tag); return H.raw[m].apply(this, arguments); };
  else if (s.kind === "named") {
    var st = H.named[name];
    if (!st) { st = H.named[name] = { prev: null }; st.fn = function () { H.count(tag); return st.prev.apply(this, arguments); }; }
    st.prev = prev; Z = st.fn;
  } else throw new Error("unknown wrap kind " + s.kind);
  H.wraps[name] = { fn: Z, prev: prev };
  g[m] = Z;
}
function modStepSync(H, s) {
  var L = H.L;
  switch (s.do) {
    case "save": H.saved[s.name] = curLlm(H)[s.m]; return true;
    case "wrap": makeWrap(H, s); return true;
    case "restore": {
      var f = s.from === "raw" ? H.raw[s.m] : s.from.indexOf("saved:") === 0 ? H.saved[s.from.slice(6)] : s.from.indexOf("fn:") === 0 ? H.wraps[s.from.slice(3)].fn : H.wraps[s.from.slice(5)].prev;
      curLlm(H)[s.m] = f; return true;
    }
    case "event": for (var i = 0; i < (s.n || 1); i++) H.win.fire(); return true;
    case "server": if ("sameOrigin" in s) H.setSO(s.sameOrigin); if ("state" in s) H.server.state = s.state; return true;
    case "resolveTo": H.resolveTo = s.v; return true;
    case "detectMode": H.detectMode = s.mode; return true;
    case "engineMode": H.emode[s.m] = s.mode; return true;
    case "setLlm": {
      var to = s.to;
      if (to === "null") L.llm = null; else if (to === "undefined") L.llm = undefined; else if (to === "number") L.llm = 5;
      else if (to === "string") L.llm = "llm"; else if (to === "orig") L.llm = H.orig;
      else if (to === "copy") { var c = {}, k; for (k in H.orig) c[k] = H.orig[k]; L.llm = c; H.targets.push(c); }
      else if (to === "new") { var E2 = makeEngineFns(H, "e"); L.llm = makeLlm(H, {}, E2, "e2"); }
      else throw new Error("setLlm " + to);
      return true;
    }
    case "define": {
      var g = curLlm(H);
      if (s.how === "getterRaw") Object.defineProperty(g, s.m, { get: function () { return H.raw[s.m]; }, configurable: true });
      else if (s.how === "nonWritable") Object.defineProperty(g, s.m, { value: H.raw[s.m], writable: false, configurable: true });
      else if (s.how === "deleteOwn") delete g[s.m];
      else throw new Error("define " + s.how);
      return true;
    }
    case "addMethod": curLlm(H)[s.m] = H.raw[s.m]; return true;
    case "removeMethod": curLlm(H)[s.m] = null; return true;
    case "freeze": Object.freeze(curLlm(H)); return true;
  }
  return false;
}
function copyCounts(o) { var r = {}, k; for (k in o) r[k] = o[k]; return r; }
function delta(a, b) { var d = {}, k; for (k in b) if ((b[k] || 0) !== (a[k] || 0)) d[k] = (b[k] || 0) - (a[k] || 0); return d; }
function callNow(H, s) {
  var g = curLlm(H);
  var fn = s.via ? (s.via.indexOf("saved:") === 0 ? H.saved[s.via.slice(6)] : H.wraps[s.via.slice(5)].fn) : g[s.m];
  var self = s.self === "other" ? { __other: true } : s.self === "none" ? undefined : g;
  var args = (s.args || []).map(function (a) { return a === "@fn" ? function () {} : a; });
  return fn.apply(self, args);
}
function whyNow(H) { try { return H.L.engineOne ? H.L.engineOne.why() : null; } catch (e) { return "threw " + e.message; } }
async function settle(ret, o) {
  var done = false, val, err, isErr = false;
  ret.then(function (v) { done = true; val = v; }, function (e) { done = true; isErr = true; err = e; });
  var t = 0; while (!done && t < 300) { await null; t++; }
  if (!done) { await sleep(5); var t2 = 0; while (!done && t2 < 300) { await null; t2++; } t = done ? "late" : "never"; }
  o.ticks = t; o.ok = done ? !isErr : null;
  if (isErr) { o.message = String((err && err.message) || err); o.isError = !!err && typeof err === "object" && Object.prototype.toString.call(err) === "[object Error]"; }
  else if (done) o.value = val;
}
async function observeCall(H, fn) {
  var o = {};
  o.whyAt = whyNow(H);
  var c0 = copyCounts(H.counts), s0 = H.seen.length, p0 = H.probe;
  H.lastRet = null;
  var ret;
  try { ret = fn(); } catch (e) { o.kind = "throw"; o.message = String((e && e.message) || e); }
  var lastRet = H.lastRet;
  o.probe = H.probe - p0;
  if (!o.kind) {
    if (ret && typeof ret.then === "function") { o.kind = "promise"; o.sameRet = lastRet !== null && ret === lastRet; await settle(ret, o); }
    else { o.kind = "value"; o.value = ret; }
  }
  o.delta = delta(c0, H.counts);
  o.seen = H.seen.slice(s0);
  return o;
}
async function modStep(H, s, isBefore) {
  if (modStepSync(H, s)) return { kind: "setup" };
  var L = H.L;
  switch (s.do) {
    case "call": return observeCall(H, function () { return callNow(H, s); });
    case "callServer": return observeCall(H, function () { return L.ai.callServer([{ role: "user", content: "hi" }], {}); });
    case "resolve": return observeCall(H, function () { return L.ai.resolve(); });
    case "hold": if (isBefore) return null; L.engineOne.hold(s.on); return { kind: "setup" };
    case "e1": {
      if (isBefore) return null;
      var r = {}; ["serverHere", "held", "why"].forEach(function (k) { try { r[k] = L.engineOne[k](); } catch (e) { r[k] = "threw " + e.message; } });
      return { kind: "e1", e1: r };
    }
    case "settle": {
      var p = H.pending.shift(); if (!p) return { kind: "runner-error", message: "no detect pending" };
      if ("state" in s) H.server.state = s.state;
      if (s.reject) p.rej(new Error("detect failed")); else p.res(H.server);
      for (var i = 0; i < 10; i++) await null;
      return { kind: "setup" };
    }
    case "wait": await sleep(s.ms || 5); return { kind: "setup" };
    case "inner": return { kind: "inner", inner: H.inner.slice() };
    case "burst": {
      var c0 = copyCounts(H.counts), rets = [], items = [];
      s.items.forEach(function (it) {
        if (it.act) { if (it.act === "hold") { if (!isBefore) L.engineOne.hold(it.on); } else if (it.act === "event") H.win.fire(); else modStepSync(H, it.act === "server" ? serverStep(it) : it); items.push(null); return; }
        var o = { whyAt: whyNow(H) }, p0 = H.probe, cc = copyCounts(H.counts); H.lastRet = null;
        try { var r = callNow(H, it); o.kind = r && r.then ? "promise" : "value"; o.sameRet = H.lastRet !== null && r === H.lastRet; if (o.kind === "value") o.value = r; rets.push([o, r]); }
        catch (e) { o.kind = "throw"; o.message = e.message; }
        o.probe = H.probe - p0; o.delta = delta(cc, H.counts);
        items.push(o);
      });
      for (var j = 0; j < rets.length; j++) if (rets[j][0].kind === "promise") await settle(rets[j][1], rets[j][0]);
      return { kind: "burst", items: items, delta: delta(c0, H.counts) };
    }
  }
  throw new Error("unknown step " + s.do);
}

// ------------------------------------------------------------------------------------------------ the "page" tier
var JSDOM = null;
function resp(status, body) {
  return Promise.resolve({ ok: status >= 200 && status < 300, status: status, headers: { get: function () { return "application/json"; } },
    text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } });
}
function bootPage(setup, js) {
  if (!JSDOM) JSDOM = require("jsdom");
  var url = { file: "file:///x/Lantern/Lantern_Office_Suite.html", kit: "http://127.0.0.1:8080/", web: "https://lantern.example.org/app/" }[setup.url || "file"];
  var vc = new JSDOM.VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
  var dom = new JSDOM.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: url, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window;
  var H = { counts: {}, seen: [], fetched: [], mode: setup.server || "none", emode: {}, lastRet: null, errs: errs, count: function (k) { H.counts[k] = (H.counts[k] || 0) + 1; } };
  var eng = setup.engine || {};
  ["throwSync", "reject", "plain"].forEach(function (mode) { (eng[mode] || []).forEach(function (m) { H.emode[m] = mode; }); });
  var pageHost = /^https?:/.test(url) ? new w.URL(url).host : null;
  w.fetch = function (u) {
    var x = new w.URL(String(u), url);
    H.fetched.push(x.host + x.pathname);
    if (pageHost && x.host === pageHost) {
      var m = H.mode;
      if (m === "down") return Promise.reject(new TypeError("Failed to fetch"));
      if (/\/v1\/models$/.test(x.pathname)) return m === "ready" ? resp(200, JSON.stringify({ data: [{ id: "Qwen3.5-9B-Q4_K_M.gguf" }] })) : m === "loading" ? resp(503, "{}") : resp(404, "{}");
      if (/\/props$/.test(x.pathname)) return m === "ready" ? resp(200, "{\"modalities\":{\"vision\":false}}") : resp(404, "{}");
      return resp(404, "{}");
    }
    return Promise.reject(new TypeError("Failed to fetch"));
  };
  var evalErr = null;
  try { w.eval(js); } catch (e) { evalErr = String((e && e.message) || e); }
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  var L = w.Lantern;
  if (L && L.store && setup.choice) { try { L.store.set("ai.choice", setup.choice); } catch (e) {} try { L.ai.setChoice(setup.choice); } catch (e) {} }
  H.selfName = function (t) { return t === undefined ? "undefined" : t && t.__other ? "other" : t === H.L.llm ? "llm" : typeof t; };
  var fns = makeEngineFns(H, "e"), llm = { ready: true, state: function () { return { model: "m", list: [] }; } };
  LLM_KEYS.forEach(function (k) { llm[k] = fns[k]; });
  L.llm = llm; H.L = L;
  w.dispatchEvent(new w.Event("lantern:llm"));
  H.w = w; H.L = L; H.evalErr = evalErr; H.probe = 0;
  H.raw = fns; H.saved = {}; H.wraps = {}; H.named = {}; H.win = { fire: function () { w.dispatchEvent(new w.Event("lantern:llm")); } };
  return H;
}
async function pageStep(H, s) {
  var L = H.L;
  if (s.do === "call") {
    var f0 = H.fetched.length;
    var o = await observeCall(H, function () { return callNow(H, s); });
    o.fetched = H.fetched.slice(f0); o.models = o.fetched.filter(function (p) { return /v1\/models$/.test(p); }).length;
    delete o.probe; delete o.whyAt; return o;
  }
  if (s.do === "burst") {
    var f1 = H.fetched.length, rets = [], items = [];
    s.items.forEach(function (it) { var o = {}; H.lastRet = null; try { var r = callNow(H, it); o.kind = "promise"; rets.push([o, r]); } catch (e) { o.kind = "throw"; o.message = e.message; } items.push(o); });
    var models = H.fetched.slice(f1).filter(function (p) { return /v1\/models$/.test(p); }).length;
    for (var j = 0; j < rets.length; j++) await settle(rets[j][1], rets[j][0]);
    return { kind: "burst", items: items, models: models };
  }
  if (s.do === "save" || s.do === "wrap" || s.do === "restore") { modStepSync(H, s); return { kind: "setup" }; }
  if (s.do === "serverMode") { H.mode = s.mode; return { kind: "setup" }; }
  if (s.do === "detect") { H.mode = s.mode || H.mode; await L.ai.detect(); return { kind: "setup" }; }
  if (s.do === "wait") { await sleep(s.ms || 20); return { kind: "setup" }; }
  if (s.do === "event") { H.w.dispatchEvent(new H.w.Event("lantern:llm")); return { kind: "setup" }; }
  if (s.do === "engineMode") { H.emode[s.m] = s.mode; return { kind: "setup" }; }
  if (s.do === "fetchCount") { return { kind: "fetchCount", n: H.fetched.length }; }
  throw new Error("unknown page step " + s.do);
}

// ------------------------------------------------------------------------------------------------ states
function expand(steps) {
  var out = [];
  steps.forEach(function (s) {
    if (s.do === "loop") { for (var i = 0; i < s.n; i++) expand(s.steps).forEach(function (x) { out.push(x); }); }
    else out.push(s);
  });
  return out;
}
async function run(state, withModule) {
  var steps = expand(state.steps), out = [], H;
  var page = state.tier === "page";
  H = page ? bootPage(state.setup, withModule ? JS : JS0) : bootMod(state.setup, withModule);
  if (page) await sleep(state.setup.settle || 30);
  for (var i = 0; i < steps.length; i++) {
    var o;
    try { o = page ? await pageStep(H, steps[i]) : await modStep(H, steps[i], !withModule); }
    catch (e) { o = { kind: "runner-error", message: String(e && e.stack || e).slice(0, 300) }; }
    out.push(o);
  }
  out.errs = H.errs.concat(H.evalErr ? ["eval: " + H.evalErr] : []);
  if (page) { try { H.w.close(); } catch (e) {} }
  return { out: out, steps: steps };
}
function comparable(o) {
  if (!o) return J(o);
  if (o.kind === "burst") return J({ kind: o.kind, items: o.items.map(function (x) { return x && { kind: x.kind, ok: x.ok, value: x.value, message: x.message, ticks: x.ticks, sameRet: x.sameRet, delta: x.delta }; }), delta: o.delta, models: o.models });
  return J({ kind: o.kind, ok: o.ok, value: o.value, message: o.message, isError: o.isError, delta: o.delta, seen: o.seen, ticks: o.ticks, sameRet: o.sameRet, fetched: o.fetched });
}
var REF = { server: null, held: null };
function engineCalls(d) { var n = 0, k; for (k in d) if (/^e\d?\./.test(k)) n += d[k]; return n; }
function checkOne(w, o, b) {
  var probs = [];
  if (!o || o.kind === "runner-error") { probs.push("step could not run: " + J(o)); return probs; }
  if (w.same && comparable(o) !== comparable(b)) probs.push("not the same as before the module: with " + comparable(o) + " / before " + comparable(b));
  if (w.refused) {
    if (o.kind !== "promise") probs.push("not a promise (" + o.kind + (o.message ? ": " + o.message : "") + ")");
    else if (o.ok) probs.push("resolved (" + J(o.value) + "), not refused");
    else if (o.ok === null) probs.push("never settled");
    else {
      if (!o.isError) probs.push("rejected with something that is not an Error");
      var want = REF[w.refused];
      if (o.message !== want) probs.push("message " + J(o.message) + " is not the " + w.refused + " sentence");
      if ("whyAt" in o && o.message !== o.whyAt) probs.push("message is not why() at the call: " + J(o.message) + " vs why() " + J(o.whyAt));
    }
    if (engineCalls(o.delta) !== 0) probs.push("THE ENGINE WAS REACHED: " + J(o.delta));
  }
  if ("engine" in w && engineCalls(o.delta) !== w.engine) probs.push("engine calls " + engineCalls(o.delta) + ", want " + w.engine + " (" + J(o.delta) + ")");
  if ("ok" in w && o.ok !== w.ok) probs.push("ok " + o.ok + " (" + (o.message || J(o.value)) + "), want " + w.ok);
  if ("detects" in w && (o.delta.detect || 0) !== w.detects) probs.push("detect() asked " + (o.delta.detect || 0) + " time(s), want " + w.detects);
  if ("probe" in w && o.probe !== w.probe) probs.push("ENGINE_ONE layers passed (server.sameOrigin reads) " + o.probe + ", want " + w.probe);
  if ("models" in w && o.models !== w.models) probs.push("v1/models fetched " + o.models + " time(s), want " + w.models);
  if (w.counts) for (var c in w.counts) if ((o.delta[c] || 0) !== w.counts[c]) probs.push("count " + c + " is " + (o.delta[c] || 0) + ", want " + w.counts[c]);
  if ("value" in w && J(o.value) !== J(w.value)) probs.push("value " + J(o.value) + ", want " + J(w.value));
  if ("sameRet" in w && o.sameRet !== w.sameRet) probs.push("returned the engine's own promise: " + o.sameRet + ", want " + w.sameRet);
  if (w.e1) {
    var e = o.e1 || {};
    ["serverHere", "held"].forEach(function (k) { if (k in w.e1 && e[k] !== w.e1[k]) probs.push(k + "() " + J(e[k]) + ", want " + w.e1[k]); });
    if ("why" in w.e1) { var wy = w.e1.why === "" ? "" : REF[w.e1.why]; if (e.why !== wy) probs.push("why() " + J(e.why) + ", want " + (w.e1.why === "" ? "\"\"" : "the " + w.e1.why + " sentence")); }
  }
  if (w.inner) {
    var inn = o.inner || [];
    w.inner.forEach(function (wi, i) { var x = inn[i] || {}; if (wi.refused && !(x.ok === false && x.message === REF[wi.refused])) probs.push("inner call " + (wi.m || i) + " not refused with the " + wi.refused + " sentence: " + J(x)); if (wi.ok && x.ok !== true) probs.push("inner call " + (wi.m || i) + " did not pass: " + J(x)); });
  }
  return probs;
}
function checkStep(st, s, o, b, idx) {
  var w = s.want, probs = [];
  if (s.do === "burst") {
    if (!o || o.kind !== "burst") return ["burst could not run: " + J(o)];
    if (w && w.same && comparable(o) !== comparable(b)) probs.push("burst not the same as before: with " + comparable(o) + " / before " + comparable(b));
    if (w && "detects" in w && (o.delta.detect || 0) !== w.detects) probs.push("detect() asked " + (o.delta.detect || 0) + " time(s) in the burst, want " + w.detects);
    if (w && "models" in w && o.models !== w.models) probs.push("v1/models fetched " + o.models + " time(s) in the burst, want " + w.models);
    s.items.forEach(function (it, i) { if (it.want) checkOne(it.want, o.items[i], b && b.items && b.items[i]).forEach(function (p) { probs.push("item " + (i + 1) + (it.m ? " " + it.m : "") + ": " + p); }); });
    return probs;
  }
  return checkOne(w, o, b);
}
function stepLabel(s) { var c = {}, k; for (k in s) if (k !== "want" && k !== "items") c[k] = s[k]; return J(c); }

async function main() {
  if (MOD === null) { console.log("FAIL the source has no ENGINE_ONE module between its markers"); console.log("1 ONE ENGINE REVIEW 2 CHECK(S) FAILED"); process.exit(1); }
  var r1 = bootMod({ server: { sameOrigin: true, state: "ready" } }, true), r2 = bootMod({ held: true }, true);
  REF.server = r1.L.engineOne && r1.L.engineOne.why(); REF.held = r2.L.engineOne && r2.L.engineOne.why();
  if (!(typeof REF.server === "string" && REF.server.length > 10)) { fails++; console.log("FAIL served page, server ready: why() is not a sentence: " + J(REF.server)); }
  if (!(typeof REF.held === "string" && REF.held.length > 10)) { fails++; console.log("FAIL file page, hold(true): why() is not a sentence: " + J(REF.held)); }
  if (REF.server === REF.held) { fails++; console.log("FAIL the two sentences are the same"); }
  var only = process.env.ONE_ENGINE2_ONLY ? new RegExp(process.env.ONE_ENGINE2_ONLY) : null;
  var n = 0;
  for (var si = 0; si < FIX.states.length; si++) {
    var st = FIX.states[si];
    if (only && !only.test(st.id)) continue;
    n++;
    var a = await run(st, true);
    var needBefore = a.steps.some(function (s) { return (s.want && s.want.same) || (s.items && s.items.some(function (it) { return it.want && it.want.same; })); });
    var b = needBefore ? await run(st, false) : null;
    for (var i = 0; i < a.steps.length; i++) {
      var s = a.steps[i];
      if (!s.want && !(s.items && s.items.some(function (it) { return it.want; }))) {
        if (a.out[i] && a.out[i].kind === "runner-error") { fails++; failedStates[st.id] = true; console.log("FAIL [" + st.id + "] step " + (i + 1) + " could not run: " + a.out[i].message); }
        continue;
      }
      var probs = checkStep(st, s, a.out[i], b && b.out[i], i);
      if (probs.length) {
        if (leadSettled(st.id)) { settledChecks++; settledStates[st.id] = true; console.log("SETTLED [" + st.id + "] step " + (i + 1) + " (the lead, ONE_STARTER_SPEC.md section 14: no longer required)"); } else {
        fails++; failedStates[st.id] = true;
        console.log("FAIL [" + st.id + "] step " + (i + 1) + " " + stepLabel(s) + "\n   state: " + st.note + "\n   requires: " + st.requires + "\n   " + probs.join("\n   "));
        }
      } else { passes++; if (process.env.ONE_ENGINE2_VERBOSE) console.log("pass [" + st.id + "] step " + (i + 1) + " " + stepLabel(s)); }
    }
    var errs = a.out.errs;
    if (errs.length && !st.allowErrors) { fails++; failedStates[st.id] = true; console.log("FAIL [" + st.id + "] errors: " + J(errs)); }
  }
  if (settledChecks) console.log("Settled by the lead (section 14), not counted: " + settledChecks + " check(s) in " + Object.keys(settledStates).join(", "));
  console.log("States: " + n + "; checks: " + passes + " passed, " + fails + " failed; states failing: " + Object.keys(failedStates).length + " (" + Math.round((Date.now() - t0) / 1000) + " s; " + path.relative(process.cwd(), SRC) + ")");
  if (fails) { console.log(fails + " ONE ENGINE REVIEW 2 CHECK(S) FAILED"); process.exit(1); }
  console.log("ALL ONE ENGINE REVIEW 2 CHECKS PASS");
  process.exit(0);
}
main().catch(function (e) { console.log("FAIL runner: " + (e && e.stack || e)); console.log("1 ONE ENGINE REVIEW 2 CHECK(S) FAILED"); process.exit(1); });
