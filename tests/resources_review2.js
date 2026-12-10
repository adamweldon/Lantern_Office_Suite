// resources_review2.js -- the second independent review of RESOURCE_NEEDS (Lantern.resources) and ENGINE_ONE's
// hold(on, sentence) / said() (RESOURCES_SPEC.md sections 2, 3, 7 and 8; 8 wins over 7, 7 over 2), replayed from
// tests/fixtures/resources_review2.json. It attacks the mends of the first review: whose hold it is (said()), "aside"
// computed when asked, the unload retries, setAside under another's hold, and 200-call runs of right states.
// The harness is the first review's "mod" tier (tests/resources_review.js), with steps and checks added: an
// ENGINE_ONE replaced or deleted, a hold wrapped by another, reads of ai.server.sameOrigin counted, timers counted,
// counts between marks, any method of Lantern.resources called with odd arguments.
// Each state carries what the contract requires (written before the candidate was run), its class ("right": nothing
// should be said, changed or released; "a": the AI lost or a model taken off when it must not be; "b": a conflict
// missed or shown wrongly; "c": the rest) and its basis (a section of the spec, or "silent").
// Usage: node tests/resources_review2.js [inner html]      (RESOURCES_REVIEW_VERBOSE=1 prints every check)
"use strict";
// (the lead, 2026-12-08) states section 9 withdrew or names as known and left: tests/fixtures/resources_review2_settled.json
var SETTLED_FILE = require("path").join(__dirname, "fixtures", "resources_review2_settled.json"), SETTLED = require("fs").existsSync(SETTLED_FILE) ? JSON.parse(require("fs").readFileSync(SETTLED_FILE, "utf8")).ids : {}, settledN = 0, settledIds = {};
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var FIX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "resources_review2.json"), "utf8"));
// (mended by the lead's order, 1.24.52: the chip; no claim that the card is free)
// What the contract now says where a recorded state expected what 1.24.52 withdrew: the settled file's "now", applied
// at load to the states it names and nowhere else, each change counted and printed. The fixture stays as the reviewer
// wrote it. A check so changed is held as a real check: SETTLED does not cover it (report()).
var NOW = (function () { try { return JSON.parse(fs.readFileSync(SETTLED_FILE, "utf8")).now || null; } catch (e) { return null; } })(), nowN = 0, nowMissing = [];
if (NOW) (NOW.replace || []).forEach(function (r) {
  r.states.forEach(function (id) {
    var st = FIX.states.filter(function (x) { return x.id === id; })[0], hit = 0;
    if (st) (r["in"] ? [r["in"]] : ["steps", "expect"]).forEach(function (k) {
      (st[k] || []).forEach(function (el, i) {
        var s = JSON.stringify(el);
        if (s.indexOf(r.was) < 0) return;
        var n = JSON.parse(s.split(r.was).join(r.is));
        Object.defineProperty(n, "__now", { value: true });
        st[k][i] = n; hit++; nowN++;
      });
    });
    if (!hit) nowMissing.push(id + " (" + JSON.stringify(r.was) + ")");
  });
});
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
var JS = JSM ? JSM[1] : "";
var t0 = Date.now(), fails = 0, passes = 0, failedStates = {}, VERB = !!process.env.RESOURCES_REVIEW_VERBOSE;
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function modText(name) {
  var a = JS.indexOf("// MODULE: " + name + " - START"), b = JS.indexOf("// MODULE: " + name + " - END");
  if (a < 0 || b < a) return null;
  var e = JS.indexOf("\n", b);
  return JS.slice(a, e < 0 ? JS.length : e);
}
function withoutModule(js, name) {
  var a = js.indexOf("// MODULE: " + name + " - START"), b = js.indexOf("// MODULE: " + name + " - END");
  if (a < 0 || b < a) return null;
  var e = js.indexOf("\n", b);
  return js.slice(0, js.lastIndexOf("\n", a) + 1) + js.slice(e < 0 ? js.length : e + 1);
}
var MOD_E1 = modText("ENGINE_ONE"), MOD_RN = modText("RESOURCE_NEEDS");
var UNHANDLED = [];
process.on("unhandledRejection", function (r) { UNHANDLED.push(String((r && r.message) || r)); });
function flush() { return new Promise(function (r) { setImmediate(r); }).then(function () { return new Promise(function (r) { setImmediate(r); }); }); }

// ------------------------------------------------------------------------------------------------ the "mod" tier
var USUAL_HELD = "The built-in engine was set aside in this tab for the kit\x27s server: start the server with the starter from the AI tile\x27s Switch engines section, or choose Use the built-in engine there to bring it back.";
function makeTimers() {
  var T = { now: 0, q: [], seq: 0 };
  T.setTimeout = function (fn, ms) { var id = ++T.seq; T.q.push({ id: id, at: T.now + (+ms || 0), fn: fn }); return id; };
  T.clearTimeout = function (id) { T.q = T.q.filter(function (x) { return x.id !== id; }); };
  T.advance = async function (ms) {
    var end = T.now + ms;
    await flush();
    while (true) {
      T.q.sort(function (a, b) { return a.at - b.at || a.id - b.id; });
      var nx = T.q[0];
      if (!nx || nx.at > end) break;
      T.q.shift(); T.now = Math.max(T.now, nx.at);
      try { nx.fn(); } catch (e) {}
      await flush();
    }
    T.now = end;
    await flush();
  };
  return T;
}
function bootMod(st) {
  var su = st.setup || {};
  var H = { counts: {}, errs: [], saved: {}, writes: [], atUnload: [], T: makeTimers(), pendingUnload: [], log: [] };
  function count(k) { H.counts[k] = (H.counts[k] || 0) + 1; }
  H.count = count;
  var listeners = [];
  var nav = {};
  var nv = su.nav || { gpu: true, cores: 8, mem: 16 };
  if (nv.gpu) nav.gpu = {};
  if ("cores" in nv) nav.hardwareConcurrency = idArg(nv.cores);
  if ("mem" in nv) nav.deviceMemory = idArg(nv.mem);
  var win = { navigator: nav, addEventListener: function (t, f) { if (t === "lantern:llm") listeners.push(f); },
    fire: function () { listeners.slice().forEach(function (f) { try { f(); } catch (e) { H.errs.push("listener threw: " + e.message); } }); } };
  H.win = win;
  var sv = su.server || {};
  var server = { state: sv.state || "none", model: "" }, so = !!sv.sameOrigin;
  Object.defineProperty(server, "sameOrigin", { get: function () { count("server.sameOrigin"); return so; }, set: function (v) { so = v; }, enumerable: true, configurable: true });
  H.server = server;
  H.resolveTo = "resolve" in su ? su.resolve : "webgpu";
  var AI = { server: server,
    resolve: function () { count("ai.resolve"); if (H.resolveTo && typeof H.resolveTo === "object" && H.resolveTo.__throw) throw new Error("resolve threw"); if (H.resolveTo && typeof H.resolveTo === "object" && H.resolveTo.__obj) return {}; return H.resolveTo; },
    detect: function () { count("ai.detect"); return Promise.resolve(server); },
    callServer: function () { count("ai.callServer"); return Promise.resolve("server answer"); } };
  if (su.noResolve) delete AI.resolve;
  var storeMap = {};
  var sm = su.store || {};
  for (var k in sm) storeMap[k] = sm[k];
  var store = { get: function (k, d) { count("store.get"); if (su.storeThrows) throw new Error("store threw"); return Object.prototype.hasOwnProperty.call(storeMap, k) ? storeMap[k] : d; },
    set: function (k, v) { H.writes.push("set:" + k); storeMap[k] = v; }, remove: function (k) { H.writes.push("remove:" + k); delete storeMap[k]; } };
  var apps = {};   // a plain object, as Lantern's CORE makes it
  apps.video = { name: "Video" };
  if (su.appsNameThrows) apps.video = Object.defineProperty({}, "name", { get: function () { throw new Error("REVIEW name getter threw"); }, enumerable: true }); apps.photo = { name: "Photo" }; apps.writer = { name: "Writer" }; apps.ai = { name: "AI" };
  var L = { ai: AI, apps: apps, order: ["video", "photo", "writer", "ai"] };
  if (!su.noStore) L.store = store;
  win.Lantern = L; H.L = L;
  // the stand-in engine handle: as LLM_LANTERN (one action at a time; unload refused while busy)
  var S = { gpu: true, adapter: "Stand-in", error: "", model: "", bytes: 0, chat: true, context: 4096, vision: "", engine: "gpu", busy: false, msg: "", mem: null, weights: false, reading: null, list: [] };
  var ss = su.st || {};
  for (var k2 in ss) S[k2] = ss[k2];
  H.S = S;
  H.mode = { state: su.stateMode || "ok", unload: su.unloadMode || "engine", warm: su.warmMode || "engine" };
  H.makeLlm = function (tag) {
    function run(name, fn) { if (S.busy) return Promise.reject(new Error("The built-in engine is busy: " + (S.msg || "wait a moment") + ".")); return Promise.resolve().then(fn); }
    var g = {
      ready: true, tag: tag,
      state: function () {
        count(tag + ".state");
        var m = H.mode.state;
        if (m === "throw") throw new Error("state threw");
        if (m === "null") return null;
        if (m === "string") return "weights";
        if (m === "raw") return H.raw;
        return JSON.parse(JSON.stringify(S));
      },
      onChange: function () { count(tag + ".onChange"); },
      check: function () { count(tag + ".check"); return run("check", function () { return null; }); },
      use: function () { count(tag + ".use"); if (S.busy) return Promise.reject(new Error("The built-in engine is busy.")); S.busy = true; S.model = S.model || "Qwen3.5-4B-Q4_K_M"; S.reading = 0;
        H.T.setTimeout(function () { S.busy = false; S.reading = null; S.weights = true; }, H.useMs || 1500); return Promise.resolve(); },
      loadFiles: function () { count(tag + ".loadFiles"); return run("loadFiles", function () {}); },
      setContext: function () { count(tag + ".setContext"); return run("setContext", function () {}); },
      contexts: function () { count(tag + ".contexts"); return []; },
      warm: function () {
        count(tag + ".warm");
        var m = H.mode.warm;
        if (m === "throw") throw new Error("warm threw");
        if (m === "reject") return Promise.reject(new Error("REVIEW warm refused"));
        if (m === "never") return new Promise(function () {});
        return run("warm", function () { if (!S.model) throw new Error("No model is loaded."); S.weights = true; });
      },
      unload: function () {
        count(tag + ".unload");
        var E = L.engineOne;
        H.atUnload.push({ t: H.T.now, held: E && typeof E.held === "function" ? E.held() : null, why: E && typeof E.why === "function" ? E.why() : null, aside: L.resources && typeof L.resources.asideFor === "function" ? L.resources.asideFor() : null });
        var m = H.mode.unload;
        if (m === "throw") throw new Error("unload threw");
        if (m === "reject") return Promise.reject(new Error("REVIEW unload refused"));
        if (m === "never") return new Promise(function () {});
        return run("unload", function () { S.weights = false; S.reading = null; });
      },
      chat: function () { count(tag + ".chat"); return Promise.resolve("answer"); }
    };
    return g;
  };
  if (su.stateMode === "raw") H.raw = su.raw;
  if (su.stateMode === "absent") H.noState = true;
  var llm = su.llm === "none" || su.llm === "late" ? null : H.makeLlm("e");
  if (llm && su.noUnload) delete llm.unload;
  if (llm && su.stateMode === "absent") delete llm.state;
  if (llm) L.llm = llm;
  H.orig = llm;
  function run1(text, label) {
    if (!text) { H.errs.push(label + " missing"); return; }
    try { new Function("window", "setTimeout", "clearTimeout", text)(win, H.T.setTimeout, H.T.clearTimeout); } catch (e) { H.errs.push(label + " threw at load: " + e.message); }
  }
  H.run1 = run1;
  if (!su.noE1Module) run1(MOD_E1, "ENGINE_ONE");
  H.countsBeforeRN = J(H.counts);
  if (!su.noRN) run1(MOD_RN, "RESOURCE_NEEDS");
  H.countsAfterRN = J(H.counts);
  if (llm) win.fire();
  if (su.noEngineOne) delete L.engineOne;
  if (su.holdThrows && L.engineOne) L.engineOne.hold = function () { throw new Error("hold threw"); };
  return H;
}
function R(H) { return H.L.resources; }
function idArg(a) {   // fixture spellings for values JSON cannot carry
  if (a === "@undefined") return undefined;
  if (a === "@arrVideo") return ["video"];
  if (a === "@objVideo") return { toString: function () { return "video"; } };
  if (a === "@objSentence") return { toString: function () { return "Object sentence."; } };
  if (a === "@StringObj") return new String("A boxed sentence.");   // eslint-disable-line no-new-wrappers
  if (a === "@NaN") return NaN;
  if (a === "@nullProto") return Object.create(null);
  if (a === "@symbol") return Symbol("video");
  if (a === "@throwStr") return { toString: function () { throw new Error("toString threw"); } };
  if (a === "@fn") return function video() {};
  if (a === "@Infinity") return Infinity;
  if (a && typeof a === "object" && a.__json) return JSON.parse(a.__json);
  return a;
}
function safe(fn) { try { return { v: fn() }; } catch (e) { return { threw: String((e && e.message) || e) }; } }
function track(H, key, p) {
  var o = { ok: null };
  H.saved[key] = o;
  if (!p || typeof p.then !== "function") { o.ok = "not a promise"; o.value = p; return; }
  p.then(function (v) { o.ok = true; o.value = v; }, function (e) { o.ok = false; o.message = String((e && e.message) || e); });
}
async function modStep(H, s) {
  var L = H.L, S = H.S;
  switch (s.do) {
    case "st": for (var k in s.set) S[k] = s.set[k]; return;
    case "stateMode": H.mode.state = s.mode; if (s.raw) H.raw = s.raw; return;
    case "unloadMode": H.mode.unload = s.mode; return;
    case "warmMode": H.mode.warm = s.mode; return;
    case "server": if ("sameOrigin" in s) H.server.sameOrigin = s.sameOrigin; if ("state" in s) H.server.state = s.state; return;
    case "resolve": H.resolveTo = s.v; return;
    case "store": L.store && L.store.set(s.key, s.v); H.writes.pop(); return;   // the test's own write is not counted
    case "busy": S.busy = true; S.msg = "Reading the model"; if (s.reading !== undefined) S.reading = s.reading;
      H.busyIds = H.busyIds || {}; H.busyIds[H.T.seq + 1] = true;
      H.T.setTimeout(function () { S.busy = false; S.reading = null; if (s.thenWeights) S.weights = true; }, s.ms); return;
    case "tick": await H.T.advance(s.ms); return;
    case "flush": await flush(); return;
    case "hold": { var r = safe(function () { return L.engineOne.hold.apply(L.engineOne, (s.args || []).map(idArg)); }); if (r.threw) H.errs.push("hold threw: " + r.threw); return; }
    case "need": { var rn = safe(function () { return R(H).need.apply(null, (s.args || []).map(idArg)); }); if (rn.threw) H.errs.push("need threw: " + rn.threw); return; }
    case "setAside": { var rs = safe(function () { return R(H).setAside.apply(null, (s.args || []).map(idArg)); }); if (rs.threw) { H.errs.push("setAside threw: " + rs.threw); H.saved[s.save || "p"] = { ok: "threw", message: rs.threw }; } else track(H, s.save || "p", rs.v); await flush(); return; }
    case "bringBack": { var rb = safe(function () { return R(H).bringBack(); }); if (rb.threw) H.errs.push("bringBack threw: " + rb.threw); else if (rb.v && typeof rb.v.then === "function") track(H, "bb" + Math.random(), rb.v); await flush(); return; }
    case "dismiss": { var rd = safe(function () { return R(H).dismiss(idArg(s.app)); }); if (rd.threw) H.errs.push("dismiss threw: " + rd.threw); return; }
    case "llm": {   // a person's own act through the handle (as the AI tile's buttons): through ENGINE_ONE's wrapper
      var g = L.llm, rr = safe(function () { return g[s.m].apply(g, s.args || []); });
      if (rr.threw) H.saved[s.save || s.m] = { ok: "threw", message: rr.threw }; else track(H, s.save || s.m, rr.v);
      await flush(); return;
    }
    case "setLlm":
      if (s.to === "none") L.llm = undefined; else if (s.to === "orig") L.llm = H.orig || H.makeLlm("e");
      else if (s.to === "new") { L.llm = H.makeLlm("n"); H.win.fire(); }
      else if (s.to === "noState") { var c = H.makeLlm("e"); delete c.state; L.llm = c; }
      return;
    case "deleteEngineOne": delete L.engineOne; return;
    case "aiDelete": delete L.ai.resolve; return;
    case "fire": H.win.fire(); return;
    case "replaceE1": H.oldE1 = L.engineOne;
      if (s.how === "fresh") H.run1(MOD_E1, "ENGINE_ONE again");
      else if (s.how === "delete") delete L.engineOne;
      else if (s.how === "stubHeld") L.engineOne = { serverHere: function () { return false; }, hold: function () { count("stub.hold"); }, held: function () { return true; }, said: function () { return s.said || ""; }, why: function () { return s.said || ""; } };
      return;
    case "holdOld": { var ro = safe(function () { return H.oldE1.hold.apply(H.oldE1, (s.args || []).map(idArg)); }); if (ro.threw) H.errs.push("old hold threw: " + ro.threw); return; }
    case "wrapHold": { var E1 = L.engineOne, h0 = E1.hold;
      if (s.how === "thenThrow") E1.hold = function () { h0.apply(E1, arguments); throw new Error("REVIEW hold wrapper threw after holding"); };
      else if (s.how === "dropSentence") E1.hold = function (on) { return h0.call(E1, on); };
      return; }
    case "loadRN2": H.R1 = L.resources; H.run1(MOD_RN, "RESOURCE_NEEDS second copy"); return;
    case "call1": { var r1 = safe(function () { return H.R1[s.fn].apply(null, (s.args || []).map(idArg)); }); if (r1.threw) H.errs.push("first copy " + s.fn + " threw: " + r1.threw); else if (r1.v && typeof r1.v.then === "function") track(H, s.save || "c1", r1.v); await flush(); return; }
    case "mark": H.marks = H.marks || {}; H.marks[s.name] = JSON.parse(J(H.counts)); return;
    case "call": { var Rc = R(H), fn = Rc && Rc[s.fn], rc = safe(function () { return fn.apply(null, (s.args || []).map(idArg)); });
      if (rc.threw) H.errs.push(s.fn + "(" + J(s.args) + ") threw: " + rc.threw);
      else if (rc.v && typeof rc.v.then === "function") track(H, s.save || ("call" + (H.callN = (H.callN || 0) + 1)), rc.v);
      if (s.flush) await flush();
      return; }
  }
  H.errs.push("runner: unknown step " + s.do);
}
function asNull(v) { return v === null; }
function checkOne(H, c) {   // -> [pass, got]
  var Rr = R(H), L = H.L, got;
  switch (c.c) {
    case "loaded": got = { resources: !!Rr, errs: H.errs }; return [!!Rr && typeof Rr.conflict === "function", got];
    case "conflict": {
      var r = safe(function () { return Rr.conflict(idArg(c.app)); });
      if (r.threw) return [false, { threw: r.threw }];
      got = r.v;
      if (c.null) return [asNull(got), got];
      if (!got || typeof got !== "object") return [false, got];
      var okk = J(got.options) === "[\"aside\",\"keep\"]" && typeof got.why === "string";
      if ("appEq" in c) okk = okk && got.app === c.appEq;
      (c.whyHas || []).forEach(function (w) { if (got.why.indexOf(w) < 0) okk = false; });
      (c.whyNot || []).forEach(function (w) { if (got.why.indexOf(w) >= 0) okk = false; });
      if (c.whyRe && !new RegExp(c.whyRe).test(got.why)) okk = false;
      return [okk, got];
    }
    case "assess": {
      var a = safe(function () { return Rr.assess(); });
      if (a.threw) return [false, { threw: a.threw }];
      got = a.v; var pass = !!got;
      for (var k in c.eq) { var want = c.eq[k]; if (!(got && (got[k] === want || (want !== want && got[k] !== got[k])))) pass = false; }
      return [pass, got];
    }
    case "needs": { var n = safe(function () { return Rr.needs(idArg(c.app)); }); got = n.threw ? { threw: n.threw } : n.v;
      if (c.null) return [got === null, got]; return [!!got && !n.threw && (!("gpu" in c) || got.gpu === c.gpu), got]; }
    case "held": got = safe(function () { return L.engineOne.held(); }); return [got.v === c.eq, got];
    case "ewhy": got = safe(function () { return L.engineOne.why(); });
      if ("eq" in c) return [got.v === c.eq, got];
      return [typeof got.v === "string" && (c.has || []).every(function (w) { return got.v.indexOf(w) >= 0; }) && (c.not || []).every(function (w) { return got.v.indexOf(w) < 0; }), got];
    case "asideFor": got = safe(function () { return Rr.asideFor(); }); return [got.v === c.eq, got];
    case "dismissed": got = safe(function () { return Rr.dismissed(idArg(c.app)); }); return [got.v === c.eq, got];
    case "count": {
      var m = c.m.indexOf(".") > 0 ? c.m : "e." + c.m, n2 = H.counts[m] || 0;
      if ("sum" in c) n2 = c.sum.reduce(function (t, x) { return t + (H.counts[x] || 0); }, 0);
      got = n2;
      if ("eq" in c) return [n2 === c.eq, got];
      return [(!("min" in c) || n2 >= c.min) && (!("max" in c) || n2 <= c.max), got];
    }
    case "weights": return [H.S.weights === c.eq, { weights: H.S.weights, busy: H.S.busy, model: H.S.model }];
    case "unloadAt": { var u = H.atUnload[c.i]; got = u || null; if (!u) return [false, { atUnload: H.atUnload }];
      return [(!("held" in c) || u.held === c.held) && (!("why" in c) || u.why === c.why), got]; }
    case "unloadAfter": got = H.atUnload.filter(function (x) { return x.t > c.t; }); return [got.length === (c.eq || 0), H.atUnload];
    case "settled": {
      got = H.saved[c.key];
      if (!got) return [false, "no such promise"];
      if (c.ok === "settledNotRejected") return [got.ok === true, got];
      var pass2 = got.ok === c.ok;
      if (c.notEq !== undefined) pass2 = pass2 && got.value !== c.notEq;
      if (c.str) pass2 = pass2 && typeof got.value === "string" && got.value.length > 0;
      (c.has || []).forEach(function (w) { if (String(got.value === undefined ? got.message : got.value).indexOf(w) < 0) pass2 = false; });
      (c.not || []).forEach(function (w) { if (String(got.value === undefined ? got.message : got.value).indexOf(w) >= 0) pass2 = false; });
      if (c.pending) pass2 = got.ok === null;
      return [pass2, got];
    }
    case "noErrors": return [H.errs.length === 0, H.errs];
    case "said": got = safe(function () { return H.L.engineOne.said(); }); return [got.v === c.eq, got];
    case "oldHeld": got = safe(function () { return H.oldE1.held(); }); return [got.v === c.eq, got];
    case "oldSaid": got = safe(function () { return H.oldE1.said(); }); return [got.v === c.eq, got];
    case "timers": got = H.T.q.filter(function (x) { return !(H.busyIds && H.busyIds[x.id]); }).length; return [got <= (c.max || 0), got];
    case "countDelta": { var base = (H.marks || {})[c.since] || {}, mm = c.m, d = (H.counts[mm] || 0) - (base[mm] || 0); got = d;
      if ("eq" in c) return [d === c.eq, got]; return [(!("min" in c) || d >= c.min) && (!("max" in c) || d <= c.max), got]; }
    case "noWrites": return [H.writes.length === 0, H.writes];
    case "unhandled": got = UNHANDLED.slice(H.u0); return [got.length === 0, got];
    case "protoClean": got = { gpu: ({}).gpu, why: ({}).why, op: Object.prototype.hasOwnProperty.call(Object.prototype, "gpu") };
      return [got.gpu === undefined && got.why === undefined && !got.op, got];
    case "loadQuiet": {   // RESOURCE_NEEDS at load called nothing on the engine, the ai, or the store
      return [H.countsBeforeRN === H.countsAfterRN, { before: H.countsBeforeRN, after: H.countsAfterRN }];
    }
    case "onlyState": {   // since the state began, only state() was called on any engine handle (and resolve / store.get reads)
      var bad = Object.keys(H.counts).filter(function (k) { return /^(e|n)\./.test(k) && !/\.state$/.test(k); });
      return [bad.length === 0, H.counts];
    }
  }
  return [false, "runner: unknown check " + c.c];
}
async function runMod(st) {
  var H = bootMod(st);
  H.u0 = UNHANDLED.length;
  H.useMs = (st.setup || {}).useMs;
  for (var i = 0; i < (st.steps || []).length; i++) {
    var s = st.steps[i];
    if (s.check) { report(st, s, checkOne(H, s.check), i); continue; }
    try { await modStep(H, s); } catch (e) { H.errs.push("step " + s.do + " threw: " + e.message); }
  }
  await flush();
  (st.expect || []).forEach(function (c, j) { report(st, c, checkOne(H, c), "end" + j); });
}
function report(st, c, res, where) {
  var name = st.id + " [" + st.cls + "] " + (c.say || (c.check ? c.check.c : c.c));
  if (res[0]) { passes++; if (VERB) console.log("pass " + name); }
  else if (SETTLED[st.id] && !c.__now) { settledN++; settledIds[st.id] = true; console.log("SETTLED " + name + " (the lead, RESOURCES_SPEC.md section 9: no longer required, or known and left)"); }
  else {
    fails++;
    failedStates[st.id] = st;
    console.log("FAIL " + name + "  -- required: " + st.required + "  -- got: " + J(res[1]).slice(0, 700));
  }
}

// ------------------------------------------------------------------------------------------------ the "page" tier
var JSDOM = null;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {}
function bootPage(js, su) {
  var VirtualConsole = require("jsdom").VirtualConsole, vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "https://lantern.example.org/app/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, asked = [], counts = {};
  w.fetch = function (u) { asked.push(String(u)); return Promise.reject(new TypeError("Failed to fetch")); };
  var S = { gpu: true, adapter: "Stand-in", error: "", model: su.model || "", bytes: 0, chat: true, context: 4096, vision: "", engine: "gpu", busy: false, msg: "", mem: null, weights: !!su.weights, reading: null, list: [] };
  function c(k) { counts[k] = (counts[k] || 0) + 1; }
  var llm = { ready: true, state: function () { c("state"); return JSON.parse(JSON.stringify(S)); }, onChange: function () { c("onChange"); },
    check: function () { c("check"); return Promise.resolve(); }, use: function () { c("use"); return Promise.resolve(); }, loadFiles: function () { c("loadFiles"); return Promise.resolve(); },
    contexts: function () { c("contexts"); return []; }, setContext: function () { c("setContext"); return Promise.resolve(); },
    warm: function () { c("warm"); return Promise.resolve(); }, unload: function () { c("unload"); return Promise.resolve(); }, chat: function () { c("chat"); return Promise.resolve(""); } };
  var err = null;
  try { w.eval(js); } catch (e) { err = String(e.message || e); }
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  if (w.Lantern) { w.Lantern.llm = llm; if (w.Lantern.ai && w.Lantern.ai.register) w.Lantern.ai.register("webgpu", { ready: function () { return !!S.model; }, label: function () { return S.model; }, canSee: function () { return false; }, complete: function () { c("complete"); return Promise.resolve(""); } }); w.dispatchEvent(new w.Event("lantern:llm")); }
  return { w: w, errs: errs, err: err, asked: asked, counts: counts, S: S };
}
function snapStore(w) { var o = {}; try { for (var i = 0; i < w.localStorage.length; i++) { var k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } } catch (e) {} try { for (var j = 0; j < w.sessionStorage.length; j++) { var k2 = w.sessionStorage.key(j); o["s:" + k2] = w.sessionStorage.getItem(k2); } } catch (e) {} return J(o); }
async function runPage(st) {
  if (!JSDOM) { report(st, { c: "jsdom" }, [false, "jsdom is not installed"], 0); return; }
  var su = st.setup || {};
  var js0 = withoutModule(JS, "RESOURCE_NEEDS");
  if (js0 === null) { report(st, { c: "module" }, [false, "RESOURCE_NEEDS markers not found"], 0); return; }
  var A = bootPage(JS, su), B = bootPage(js0, su);
  await new Promise(function (r) { setTimeout(r, 200); });
  var hasR = !!(A.w.Lantern && A.w.Lantern.resources);
  var act = st.act || "none";
  if (act === "routeVideo") { A.w.location.hash = "#video"; B.w.location.hash = "#video"; await new Promise(function (r) { setTimeout(r, 300); }); }
  if (act === "conflictPhoto" && hasR) {
    A.w.Lantern.ai.setChoice && A.w.Lantern.ai.setChoice("webgpu");
    A.w.Lantern.resources.need("photo", { gpu: "own", why: "x" });
    var cf = A.w.Lantern.resources.conflict("photo");
    report(st, { c: "page conflict(photo)" }, [!!cf && typeof cf.why === "string" && cf.why.indexOf("Photo") >= 0 && cf.why.indexOf(su.model) >= 0, cf], 0);
    var sa = A.w.Lantern.resources.setAside("photo"); await new Promise(function (r) { setTimeout(r, 50); });
    var why = A.w.Lantern.engineOne.why();
    // (mended by the lead's order, 1.24.52: the chip; no claim that the card is free)
    report(st, { c: "page aside sentence for Photo" }, [why === "The AI is set aside while Photo is open. Choose Bring the AI back, or leave Photo, to use the AI again.", why], 1);
    A.w.Lantern.resources.bringBack();
    report(st, { c: "page bringBack releases" }, [A.w.Lantern.engineOne.held() === false && A.w.Lantern.engineOne.why() === "", A.w.Lantern.engineOne.why()], 2);
    void sa;
  }
  if (st.compare) {
    report(st, { c: "page: Lantern.resources present" }, [hasR, A.err], 3);
    var ca = J(A.counts), cb = J(B.counts);
    report(st, { c: "page: engine calls equal with and without the module" }, [ca === cb, { with: A.counts, without: B.counts }], 4);
    report(st, { c: "page: fetches equal with and without the module" }, [J(A.asked) === J(B.asked), { with: A.asked, without: B.asked }], 5);
    report(st, { c: "page: nothing held, why() \"\"" }, [A.w.Lantern.engineOne.held() === false && A.w.Lantern.engineOne.why() === "", A.w.Lantern.engineOne.why()], 6);
    report(st, { c: "page: storage equal with and without the module" }, [snapStore(A.w) === snapStore(B.w), [snapStore(A.w), snapStore(B.w)]], 7);
    report(st, { c: "page: no error" }, [!A.err && A.errs.length === B.errs.length, { with: [A.err, A.errs], without: [B.err, B.errs] }], 8);
  }
  try { A.w.close(); B.w.close(); } catch (e) {}
}

(async function main() {
  if (!JS) { console.log("FAIL the candidate has no classic <script> block: " + SRC); console.log("1 RESOURCES REVIEW CHECK(S) FAILED"); process.exit(1); }
  if (!MOD_E1 || !MOD_RN) console.log("FAIL module markers not found (ENGINE_ONE " + !!MOD_E1 + ", RESOURCE_NEEDS " + !!MOD_RN + ")");
  var states = FIX.states;
  for (var i = 0; i < states.length; i++) {
    var st = states[i];
    try { if (st.tier === "page") await runPage(st); else await runMod(st); }
    catch (e) { fails++; failedStates[st.id] = st; console.log("FAIL " + st.id + " runner error: " + (e && e.stack || e)); }
  }
  // (mended by the lead's order, 1.24.52: the chip; no claim that the card is free)
  if (NOW) console.log("NOW " + nowN + " recorded expectation(s) read as the contract of 1.24.52 says (" + path.basename(SETTLED_FILE) + ", \"now\")");
  nowMissing.forEach(function (m) { fails++; console.log("FAIL the settled file's \"now\" names a state that holds nothing to change: " + m); });
  var fl = Object.keys(failedStates), byCls = {};
  fl.forEach(function (id) { var c = failedStates[id].cls; byCls[c] = (byCls[c] || 0) + 1; });
  console.log("\n" + states.length + " states, " + (passes + fails) + " checks, " + passes + " passed, " + fails + " failed; states failed: " + fl.length + " " + J(byCls) + "; " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
  if (fl.length) console.log("failed states: " + fl.join(", "));
  if (fails === 0 && MOD_E1 && (MOD_RN || FIX.e1Only)) { console.log("ALL RESOURCES REVIEW 2 CHECKS PASS"); process.exit(0); }
  console.log(fails + " RESOURCES REVIEW 2 CHECK(S) FAILED"); process.exit(1);
})();
