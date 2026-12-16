// resources.js -- the AI and a heavy tile on one graphics card (1.24.49; RESOURCES_SPEC.md), written before the code.
// jsdom runs Lantern's classic script only (the engine's module script is not loaded), with a stand-in Lantern.llm
// announced by the window event "lantern:llm" (every method counted), a stand-in fetch, and a stand-in navigator.gpu.
//   A (order r1: RESOURCE_NEEDS, ENGINE_ONE): Lantern.resources need/needs, assess(), conflict(), setAside(),
//     bringBack(), asideFor(), dismiss()/dismissed() (spec sections 2 and 3); Lantern.engineOne.hold(on, sentence).
//   B (order r2: RESOURCE_PROMPT): the card, the bar, leaving the tile, the AI tile's section "This computer and the
//     AI" and its choice of graphics chip (sections 4 and 5). Lantern.resources is a recording stand-in here (wrapping
//     the real one when it is complete), so B does not wait on A.
//   C (order r3: GPU_DEVICE, in the engine's module script): its text run alone in a node vm with a stand-in
//     navigator.gpu and window.Lantern.store; which powerPreference it asks for and GPU.power (section 5).
// Usage: node tests/resources.js [inner html] [letters, e.g. AB]     (RESOURCES_VERBOSE=1 prints every check;
//        RESOURCES_FAKE=1 makes part B always use its own stand-in Lantern.resources)
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path"), vm = require("vm");
var ROOT = path.join(__dirname, "..");
var ARGV = process.argv.slice(2);
if (ARGV.length === 1 && /^[ABC]+$/i.test(ARGV[0]) && !fs.existsSync(ARGV[0])) ARGV = [null, ARGV[0]];   // letters alone
var SRC = ARGV[0] || path.join(ROOT, "src", "lantern.inner.html");
var PARTS = String(ARGV[1] || "ABC").toUpperCase().replace(/[^ABC]/g, "") || "ABC";
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
if (!JSM) { console.log("FAIL the candidate has no classic <script> block: " + SRC); console.log("1 RESOURCES CHECK(S) FAILED"); process.exit(1); }
var JS = JSM[1];
var fails = 0, passes = 0, part = "", t0 = Date.now();
function ok(name, cond, info) {
  if (cond) { passes++; if (process.env.RESOURCES_VERBOSE) console.log("pass [" + part + "] " + name); }
  else { fails++; console.log("FAIL [" + part + "] " + name + (info === undefined ? "" : "  -- got: " + String(typeof info === "string" ? JSON.stringify(info) : J(info)).slice(0, 900))); }
}
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function tryv(fn) { try { return fn(); } catch (e) { return { __threw: String((e && e.message) || e) }; } }
function threw(v) { return !!v && typeof v === "object" && "__threw" in v; }
async function settle(p) {   // -> {ok, value} | {ok:false, message} | {ok:null} (never settled within 500 ms)
  if (!p || typeof p.then !== "function") return { ok: false, message: "not a promise: " + J(p) };
  var out = null;
  p.then(function (v) { out = { ok: true, value: v }; }, function (e) { out = { ok: false, message: String((e && e.message) || e) }; });
  for (var i = 0; i < 50 && !out; i++) await sleep(10);
  return out || { ok: null };
}
// unhandled rejections anywhere (a jsdom window's promises reach the process too)
var UNHANDLED = [];
process.on("unhandledRejection", function (r) { UNHANDLED.push(String((r && r.message) || r)); });

var WEB = "https://lantern.example.org/app/", SERVED = "http://127.0.0.1:8080/";
var MODEL = "Qwen3.5-4B-Q4_K_M.gguf", MODEL_SHORT = "Qwen3.5-4B";
// (mended by the lead's order, 1.24.52: the chip; no claim that the card is free)
var ASIDE_VIDEO = "The AI is set aside while Video is open. Choose Bring the AI back, or leave Video, to use the AI again.";
var CARD_BUTTONS = ["Set the AI aside while I use this", "Keep both running", "Open the AI tile"];
var RELOAD = "Reload this page for the change to take hold.";
var R_FNS = ["need", "needs", "assess", "conflict", "setAside", "bringBack", "asideFor", "dismiss", "dismissed"];

function resp(status, body) {
  return Promise.resolve({ ok: status >= 200 && status < 300, status: status, statusText: "", headers: { get: function () { return "application/json"; } },
    text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } });
}
// The stand-in for the engine's handle (LLM_LANTERN): every method counted. state() is counted apart ("state").
// unload notes what Lantern.engineOne said at that moment, so the order hold-then-unload is seen without wrapping hold.
function makeLlm(st, getL) {
  var counts = { state: 0, check: 0, use: 0, loadFiles: 0, warm: 0, setContext: 0, unload: 0, chat: 0, contexts: 0, onChange: 0, folders: 0, complete: 0 };
  var state = { gpu: true, adapter: "Stand-in GPU", error: "", model: "", bytes: 0, chat: true, context: 4096, vision: "", engine: "gpu",
    busy: false, msg: "", mem: null, weights: false, reading: null, list: [] };
  for (var k in (st || {})) state[k] = st[k];
  var fns = [], atUnload = [], H = { warmMode: "ok" };
  function rec(name, val) { return function () { counts[name]++; return Promise.resolve(val); }; }
  var llm = {
    ready: true,
    state: function () { counts.state++; return JSON.parse(JSON.stringify(state)); },
    onChange: function (fn) { counts.onChange++; fns.push(fn); },
    folders: { supported: function () { counts.folders++; return false; }, list: function () { counts.foldersList = (counts.foldersList || 0) + 1; return Promise.resolve([]); },   // (1.24.59) counted apart: see others()
      add: function () { counts.folders++; return Promise.resolve(0); }, forget: function () { counts.folders++; return Promise.resolve(); } },
    check: rec("check", null), use: rec("use"), loadFiles: rec("loadFiles"), contexts: function () { counts.contexts++; return []; },
    setContext: rec("setContext"),
    warm: function () { counts.warm++; return H.warmMode === "reject" ? Promise.reject(new Error("RESOURCES-TEST warm refused")) : Promise.resolve(); },
    unload: function () {
      counts.unload++;
      var L = getL(), E = L && L.engineOne;
      atUnload.push({ held: E && typeof E.held === "function" ? E.held() : null, why: E && typeof E.why === "function" ? E.why() : null });
      return Promise.resolve();
    },
    chat: rec("chat", "Stand-in chat answer.")
  };
  var spec = { ready: function () { return !!state.model; }, label: function () { return state.model; }, canSee: function () { return false; },
    complete: function () { counts.complete++; return Promise.resolve("Stand-in answer."); } };
  return { llm: llm, spec: spec, counts: counts, state: state, fns: fns, atUnload: atUnload, H: H,
    fire: function () { fns.slice().forEach(function (f) { try { f(); } catch (e) {} }); } };
}
// (1.24.59) and but folders.list(): LIBRARY_LOCAL_FILES looks once, a tenth of a second after the page opens, at which model folders are
// already granted (it reads; it asks nothing, adds nothing, forgets nothing), and that look fell between this test's two counts.
// folders.supported(), add() and forget() are still counted: a module that called those here would still fail.
function others(c) { var o = {}, k; for (k in c) if (k !== "state" && k !== "foldersList") o[k] = c[k]; return J(o); }   // every count but state() and folders.list()
function makeGpu(infos) {   // a stand-in navigator.gpu: requestAdapter answers by powerPreference
  var asked = [];
  return { asked: asked, gpu: {
    requestAdapter: function (o) {
      var pp = o && o.powerPreference;
      asked.push(pp === undefined ? "(none)" : pp);
      var info = infos[pp === "low-power" ? "low" : "high"];
      if (info === null) return Promise.resolve(null);
      return Promise.resolve({ info: info, features: new Set(), limits: { maxStorageBufferBindingSize: 1 << 27, maxBufferSize: 1 << 28 },
        requestDevice: function () { return Promise.resolve({ lost: new Promise(function () {}) }); } });
    },
    getPreferredCanvasFormat: function () { return "bgra8unorm"; }, wgslLanguageFeatures: new Set() } };
}
var NVIDIA = { vendor: "nvidia", architecture: "lovelace", description: "NVIDIA RTX 3500 Ada Generation Laptop GPU" };
var INTEL = { vendor: "intel", architecture: "xe-lpg", description: "Intel(R) Arc(TM) Graphics" };

// boot({url, server: "ready"|"loading"|"none", llm: "event"|"none", llmState, js, nav: {gpu, cores, mem}, preset, before})
function boot(o) {
  o = o || {};
  var url = o.url || WEB;
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: url, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, asked = [];
  var nav = o.nav || {};
  if ("cores" in nav) Object.defineProperty(w.navigator, "hardwareConcurrency", { get: function () { return nav.cores; }, configurable: true });
  if ("mem" in nav) Object.defineProperty(w.navigator, "deviceMemory", { get: function () { return nav.mem; }, configurable: true });
  if (nav.gpu) Object.defineProperty(w.navigator, "gpu", { get: function () { return nav.gpu; }, configurable: true });
  if (o.preset) { try { for (var pk in o.preset) w.localStorage.setItem("lantern." + pk, JSON.stringify(o.preset[pk])); } catch (e) {} }
  var pageHost = new w.URL(url).host;
  w.fetch = function (u) {
    var x = new w.URL(String(u), url);
    asked.push(x.href);
    if (x.host === pageHost && x.host === "127.0.0.1:8080") {
      if (x.pathname === "/v1/models") {
        if (o.server === "ready") return resp(200, JSON.stringify({ data: [{ id: "Qwen3.5-9B-Q4_K_M.gguf" }] }));
        if (o.server === "loading") return resp(503, "{}");
        return resp(404, "{}");
      }
      if (x.pathname === "/props") return o.server === "ready" ? resp(200, "{}") : resp(404, "{}");
    }
    if (x.host === pageHost) return resp(404, "{}");
    return Promise.reject(new TypeError("Failed to fetch"));
  };
  var B = { w: w, d: w.document, errs: errs, asked: asked, S: null };
  var S = o.llm === "none" ? null : makeLlm(o.llmState, function () { return w.Lantern; });
  B.S = S;
  if (o.before) o.before(w, B);
  var evalErr = null;
  try { w.eval(o.js || JS); } catch (e) { evalErr = String((e && e.message) || e); }
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  B.L = w.Lantern; B.evalErr = evalErr;
  B.announce = function () {
    if (!S || !w.Lantern) return;
    w.Lantern.llm = S.llm;
    if (w.Lantern.ai && w.Lantern.ai.register) w.Lantern.ai.register("webgpu", S.spec);
    w.dispatchEvent(new w.Event("lantern:llm"));
  };
  if (S) B.announce();
  B.close = function () { try { w.close(); } catch (e) {} };
  return B;
}
function withoutModule(js, name) {
  var a = js.indexOf("// MODULE: " + name + " - START"), b = js.indexOf("// MODULE: " + name + " - END");
  if (a < 0 || b < 0 || b < a) return null;
  var e = js.indexOf("\n", b);
  return js.slice(0, js.lastIndexOf("\n", a) + 1) + js.slice(e < 0 ? js.length : e + 1);
}
function hasModule(js, name) { return js.indexOf("// MODULE: " + name + " - START") >= 0 && js.indexOf("// MODULE: " + name + " - END") >= 0; }
function R(B) {   // Lantern.resources, or a clear error
  var r = B.L && B.L.resources;
  if (!r || typeof r !== "object") throw new Error("Lantern.resources is missing (module RESOURCE_NEEDS)");
  return r;
}
function rcall(B, k) {
  var args = Array.prototype.slice.call(arguments, 2);
  return tryv(function () { var r = R(B); if (typeof r[k] !== "function") throw new Error("Lantern.resources." + k + " is not a function"); return r[k].apply(r, args); });
}
function storeSnap(w) {   // every saved key: localStorage and sessionStorage
  var o = {};
  try { for (var i = 0; i < w.localStorage.length; i++) { var k = w.localStorage.key(i); o["local:" + k] = w.localStorage.getItem(k); } } catch (e) { o.localErr = String(e); }
  try { for (var j = 0; j < w.sessionStorage.length; j++) { var k2 = w.sessionStorage.key(j); o["session:" + k2] = w.sessionStorage.getItem(k2); } } catch (e) { o.sessionErr = String(e); }
  return J(o);
}
function storeWrites(B) {   // records Lantern.store.set and remove calls
  var log = [], s = B.L && B.L.store;
  if (!s) return log;
  var s0 = s.set, r0 = s.remove;
  s.set = function (k) { log.push("set:" + k); return s0.apply(this, arguments); };
  if (typeof r0 === "function") s.remove = function (k) { log.push("remove:" + k); return r0.apply(this, arguments); };
  return log;
}
function E1(B) { var E = B.L && B.L.engineOne; return { held: tryv(function () { return E.held(); }), why: tryv(function () { return E.why(); }) }; }

// ------------------------------------------------------------------------------------------------- A
var USUAL_HELD = null;
async function partA() {
  part = "A";
  ok("the candidate has the module RESOURCE_NEEDS (its \"// MODULE: RESOURCE_NEEDS - START\" and \"- END\" marker lines)", hasModule(JS, "RESOURCE_NEEDS"), "markers not found");
  // ---- ENGINE_ONE: hold(on, sentence) (section 3)
  var B0 = boot({ llmState: { model: MODEL, weights: true } });
  await sleep(40);
  var E = B0.L && B0.L.engineOne;
  ok("Lantern.engineOne exists with hold, held, why", !!E && typeof E.hold === "function" && typeof E.why === "function", E ? Object.keys(E) : "missing");
  tryv(function () { E.hold(true); });
  USUAL_HELD = tryv(function () { return E.why(); });
  ok("ENGINE_ONE: hold(true) with no sentence gives the usual held sentence (as before)", typeof USUAL_HELD === "string" && /set aside in this tab/.test(USUAL_HELD), USUAL_HELD);
  tryv(function () { E.hold(false); });
  ok("ENGINE_ONE: hold(false) then: held() false and why() \"\"", tryv(function () { return E.held(); }) === false && tryv(function () { return E.why(); }) === "", E1(B0));
  var X = "X sentence: the test holds the engine for a reason of its own.";
  tryv(function () { E.hold(true, X); });
  ok("ENGINE_ONE: hold(true, \"X sentence...\") makes held() true and why() that sentence word for word", tryv(function () { return E.held(); }) === true && tryv(function () { return E.why(); }) === X, E1(B0));
  var c0 = B0.S.counts.check, rc = await settle(tryv(function () { return B0.L.llm.check({}); }));
  ok("ENGINE_ONE: held with a sentence, Lantern.llm.check() is refused with that sentence and the engine is not reached", rc.ok === false && rc.message === X && B0.S.counts.check === c0, [rc, B0.S.counts.check - c0]);
  var rw = await settle(tryv(function () { return B0.L.llm.warm(); }));
  ok("ENGINE_ONE: held with a sentence, Lantern.llm.warm() is refused with that sentence", rw.ok === false && rw.message === X, rw);
  tryv(function () { B0.L.ai.setChoice("webgpu"); });
  var rq = await settle(tryv(function () { return B0.L.ai.complete([{ role: "user", content: "hello" }], {}); }));
  ok("ENGINE_ONE: held with a sentence, a question for the built-in engine (Lantern.ai.complete) is refused with that sentence", rq.ok === false && rq.message === X, rq);
  tryv(function () { E.hold(false); });
  ok("ENGINE_ONE: hold(false) clears the sentence: held() false, why() \"\"", tryv(function () { return E.held(); }) === false && tryv(function () { return E.why(); }) === "", E1(B0));
  tryv(function () { E.hold(true); });
  ok("ENGINE_ONE: hold(true) after a held sentence was cleared gives the usual held sentence again", tryv(function () { return E.why(); }) === USUAL_HELD, E1(B0));
  tryv(function () { E.hold(false); }); tryv(function () { E.hold(true, ""); });
  ok("ENGINE_ONE: hold(true, \"\") gives the usual held sentence (an empty sentence is no sentence)", tryv(function () { return E.held(); }) === true && tryv(function () { return E.why(); }) === USUAL_HELD, E1(B0));
  tryv(function () { E.hold(false); }); tryv(function () { E.hold(true, 5); });
  ok("ENGINE_ONE: hold(true, 5) gives the usual held sentence (only a non-empty string counts)", tryv(function () { return E.held(); }) === true && tryv(function () { return E.why(); }) === USUAL_HELD, E1(B0));
  tryv(function () { E.hold(false); }); tryv(function () { E.hold(false, X); });
  ok("ENGINE_ONE: hold(false, sentence) does not hold and why() is \"\"", tryv(function () { return E.held(); }) === false && tryv(function () { return E.why(); }) === "", E1(B0));
  ok("no error in the page (ENGINE_ONE checks)", !B0.evalErr && B0.errs.length === 0, [B0.evalErr, B0.errs]);
  B0.close();

  // ---- need / needs
  var B1 = boot({ llmState: { model: MODEL, weights: true }, nav: { gpu: makeGpu({ high: NVIDIA, low: INTEL }).gpu, cores: 8, mem: 16 } });
  await sleep(40);
  ok("boot clean (no error while the script runs or after)", !B1.evalErr && B1.errs.length === 0, [B1.evalErr, B1.errs]);
  var Rx = B1.L && B1.L.resources;
  ok("Lantern.resources exists with need, needs, assess, conflict, setAside, bringBack, asideFor, dismiss, dismissed (all functions)",
    !!Rx && R_FNS.every(function (k) { return typeof Rx[k] === "function"; }), Rx ? R_FNS.filter(function (k) { return typeof Rx[k] !== "function"; }).map(function (k) { return "missing " + k; }) : "Lantern.resources is missing");
  var nv = rcall(B1, "needs", "video");
  ok("needs(\"video\") is registered by the module itself: {gpu: \"own\", why: <one plain sentence>}",
    !!nv && !threw(nv) && nv.gpu === "own" && typeof nv.why === "string" && nv.why.length > 15, nv);
  ["writer", "sheet", "calc", "no-such-tile"].forEach(function (id) {
    var n = rcall(B1, "needs", id);
    ok("needs(\"" + id + "\") is null (no graphics card need read in its code)", n === null, n);
  });
  var TT = "resources-test-tile", TW = "The test tile draws with the graphics card all the time.";
  rcall(B1, "need", TT, { gpu: "own", why: TW });
  var nt = rcall(B1, "needs", TT);
  ok("need(\"" + TT + "\", {gpu: \"own\", why}) then needs(\"" + TT + "\") gives it back (gpu \"own\" and the same why)", !!nt && !threw(nt) && nt.gpu === "own" && nt.why === TW, nt);

  // ---- assess and conflict over many states. In each: no method of the stand-in engine but state() is called, nothing is
  // stored, nothing is held.
  async function look(B, label, want) {
    var c = B.S ? JSON.parse(J(B.S.counts)) : null, sn = storeSnap(B.w), wr = storeWrites(B), h0 = E1(B);
    var a = rcall(B, "assess");
    var cv = rcall(B, "conflict", "video"), cw = rcall(B, "conflict", "writer"), cs = rcall(B, "conflict", "sheet"), cn = rcall(B, "conflict", "no-such-tile");
    await sleep(20);
    ok(label + ": assess() gives an object with ai, model, onGpu, aside, webgpu, cores, memoryGB",
      !!a && !threw(a) && ["ai", "model", "onGpu", "aside", "webgpu", "cores", "memoryGB"].every(function (k) { return k in a; }), a);
    var a0 = a, live = !!a && !threw(a) && typeof a === "object";
    if (!live) a = {};
    var res = tryv(function () { return B.L.ai.resolve(); });
    var mapped = { webgpu: "builtin", server: "server", device: "device" }[res];
    if ("ai" in want) ok(label + ": assess().ai is " + J(want.ai) + " (Lantern.ai.resolve() is " + J(res) + "; \"webgpu\" is \"builtin\")",
      Array.isArray(want.ai) ? want.ai.indexOf(a.ai) >= 0 : a.ai === want.ai, { ai: a.ai });
    else ok(label + ": assess().ai follows Lantern.ai.resolve() (" + J(res) + " -> " + J(mapped) + ")", a.ai === mapped, { ai: a.ai });
    if ("model" in want) ok(label + ": assess().model is " + J(want.model), a.model === want.model, { model: a.model });
    else ok(label + ": assess().model is a string", typeof a.model === "string", { model: a.model });
    if ("onGpu" in want) ok(label + ": assess().onGpu is " + want.onGpu + " (Lantern.llm.state(): weights === true, or reading)", a.onGpu === want.onGpu, { onGpu: a.onGpu });
    ok(label + ": assess().aside is " + !!want.aside, a.aside === !!want.aside, { aside: a.aside });
    if ("webgpu" in want) ok(label + ": assess().webgpu is " + want.webgpu, a.webgpu === want.webgpu, { webgpu: a.webgpu });
    else ok(label + ": assess().webgpu is a boolean", typeof a.webgpu === "boolean", { webgpu: a.webgpu });
    if ("cores" in want) ok(label + ": assess().cores is " + J(want.cores) + " (navigator.hardwareConcurrency, or null)", a.cores === want.cores, { cores: a.cores });
    if ("memoryGB" in want) ok(label + ": assess().memoryGB is " + J(want.memoryGB) + " (navigator.deviceMemory, or null)", a.memoryGB === want.memoryGB, { memoryGB: a.memoryGB });
    if (want.conflict) {
      ok(label + ": conflict(\"video\") is not null (Video needs the card and the AI holds a model on it)", !!cv && !threw(cv) && typeof cv === "object", cv);
    } else ok(label + ": conflict(\"video\") is null", cv === null, cv);
    ok(label + ": conflict(\"writer\"), conflict(\"sheet\"), conflict(\"no-such-tile\") are null", cw === null && cs === null && cn === null, [cw, cs, cn]);
    if (c) ok(label + ": assess() and conflict() call no method of Lantern.llm but state()", live && others(c) === others(B.S.counts), live ? a0 : { before: JSON.parse(others(c)), after: JSON.parse(others(B.S.counts)) });
    ok(label + ": assess() and conflict() store nothing and hold nothing", live && storeSnap(B.w) === sn && wr.length === 0 && J(E1(B)) === J(h0), live ? { writes: wr, held: [h0, E1(B)] } : a0);
    return { a: a, cv: cv };
  }
  // 1. no Lantern.llm at all, no WebGPU in the browser, no cores or memory told
  var Ba = boot({ llm: "none", nav: { cores: undefined, mem: undefined } });
  await sleep(40);
  await look(Ba, "no Lantern.llm, no navigator.gpu", { ai: ["server", "none"], model: "", onGpu: false, webgpu: false, cores: null, memoryGB: null });
  ok("no Lantern.llm: no error in the page", !Ba.evalErr && Ba.errs.length === 0, [Ba.evalErr, Ba.errs]);
  Ba.close();
  // 2. the engine there, no model
  var gp = makeGpu({ high: NVIDIA, low: INTEL });
  var Bb = boot({ llmState: { model: "", weights: false, reading: null }, nav: { gpu: gp.gpu, cores: 8, mem: 16 } });
  await sleep(40); tryv(function () { Bb.L.ai.setChoice("webgpu"); });
  await look(Bb, "engine there, no model (choice webgpu)", { ai: "builtin", model: "", onGpu: false, webgpu: true, cores: 8, memoryGB: 16 });
  ok("assess() did not ask the browser for a graphics adapter (navigator.gpu.requestAdapter not called)", !!(Bb.L && Bb.L.resources) && gp.asked.length === 0, Bb.L && Bb.L.resources ? gp.asked : "Lantern.resources is missing");
  Bb.close();
  // 3. a model chosen, its weights not read
  var Bc = boot({ llmState: { model: MODEL, weights: false, reading: null }, nav: { gpu: makeGpu({ high: NVIDIA }).gpu, cores: 8, mem: 16 } });
  await sleep(40); tryv(function () { Bc.L.ai.setChoice("webgpu"); });
  await look(Bc, "a model chosen, weights not read", { ai: "builtin", model: MODEL, onGpu: false, webgpu: true });
  Bc.close();
  // 4. the weights read onto the card
  var Bd = boot({ llmState: { model: MODEL, weights: true, reading: null }, nav: { gpu: makeGpu({ high: NVIDIA }).gpu, cores: 12, mem: 32 } });
  await sleep(40); tryv(function () { Bd.L.ai.setChoice("webgpu"); });
  var r4 = await look(Bd, "weights read (weights true)", { ai: "builtin", model: MODEL, onGpu: true, webgpu: true, cores: 12, memoryGB: 32, conflict: true });
  var cf = r4.cv && !threw(r4.cv) ? r4.cv : {};
  var nvd = rcall(Bd, "needs", "video");
  ok("conflict(\"video\") shape: app \"video\", need equal to needs(\"video\"), options exactly [\"aside\", \"keep\"]",
    cf.app === "video" && J(cf.need) === J(nvd) && !!nvd && J(cf.options) === "[\"aside\",\"keep\"]", cf);
  ok("conflict(\"video\").why is one sentence that names the tile (\"Video\") and the model (\"" + MODEL_SHORT + "\")",
    typeof cf.why === "string" && /\bVideo\b/.test(cf.why) && cf.why.indexOf(MODEL_SHORT) >= 0, cf.why);
  rcall(Bd, "need", TT, { gpu: "own", why: TW });
  var ct = rcall(Bd, "conflict", TT);
  ok("a tile registered by the test with gpu \"own\" has a conflict too (app \"" + TT + "\")", !!ct && !threw(ct) && ct.app === TT && J(ct.options) === "[\"aside\",\"keep\"]", ct);
  Bd.close();
  // 5. reading the weights now
  var Be = boot({ llmState: { model: MODEL, weights: false, reading: 37 }, nav: { gpu: makeGpu({ high: NVIDIA }).gpu } });
  await sleep(40); tryv(function () { Be.L.ai.setChoice("webgpu"); });
  await look(Be, "reading the weights (reading 37)", { ai: "builtin", model: MODEL, onGpu: true, conflict: true });
  Be.close();
  // 6. the kit's server serves the page (answering; loading): never a conflict, even with the stand-in claiming weights
  var srv = ["ready", "loading"];
  for (var si = 0; si < srv.length; si++) {
    var Bf = boot({ url: SERVED, server: srv[si], llmState: { model: MODEL, weights: true } });
    await sleep(120);
    tryv(function () { Bf.L.ai.setChoice("webgpu"); });
    ok("served page, server " + srv[si] + ": the stand-in fetch worked (Lantern.ai.server sameOrigin, state " + srv[si] + ")",
      !!Bf.L.ai.server && Bf.L.ai.server.sameOrigin === true && Bf.L.ai.server.state === srv[si], Bf.L.ai.server);
    await look(Bf, "served page, server " + srv[si] + " (stand-in says weights true)", { ai: "server", conflict: false });
    Bf.close();
  }
  // 7. choice server / device on a page with no server, no weights
  var Bg = boot({ llmState: { model: MODEL, weights: false } });
  await sleep(40); tryv(function () { Bg.L.ai.setChoice("server"); });
  await look(Bg, "choice server, no weights read", { ai: "server", onGpu: false });
  tryv(function () { Bg.L.ai.register("device", { available: function () { return true; }, ready: function () { return true; }, label: function () { return "Stand-in device model"; } }); Bg.L.ai.setChoice("device"); });
  await look(Bg, "choice device (a device engine registered), no weights read", { ai: "device", onGpu: false });
  Bg.close();
  // 8. set aside by another (the Switch engines section's hold), no weights
  var Bh = boot({ llmState: { model: MODEL, weights: false } });
  await sleep(40); tryv(function () { Bh.L.ai.setChoice("webgpu"); Bh.L.engineOne.hold(true); });
  await look(Bh, "held by the Switch engines section (engineOne.hold(true)), no weights", { onGpu: false, aside: false });
  Bh.close();

  // ---- setAside: hold(true, sentence) THEN unload; asideFor; conflict null; aside true
  var Bi = boot({ llmState: { model: MODEL, weights: true } });
  await sleep(40); tryv(function () { Bi.L.ai.setChoice("webgpu"); });
  var sa = rcall(Bi, "setAside", "video");
  ok("setAside(\"video\") returns a promise", !!sa && !threw(sa) && typeof sa.then === "function", sa);
  var sar = await settle(sa);
  ok("setAside(\"video\"): the promise resolves", sar.ok === true, sar);
  ok("setAside(\"video\"): Lantern.llm.unload() called exactly once", Bi.S.counts.unload === 1, Bi.S.counts.unload);
  var au = Bi.S.atUnload[0] || {};
  ok("setAside(\"video\"): Lantern.engineOne.hold(true, sentence) BEFORE unload (when unload was called, held() was already true)", au.held === true, Bi.S.atUnload);
  ok("setAside(\"video\"): the held sentence is the spec's word for word: " + J(ASIDE_VIDEO), au.why === ASIDE_VIDEO && E1(Bi).why === ASIDE_VIDEO, { atUnload: au.why, now: E1(Bi).why });
  ok("setAside(\"video\"): asideFor() is \"video\"", rcall(Bi, "asideFor") === "video", rcall(Bi, "asideFor"));
  ok("setAside(\"video\"): conflict(\"video\") is null afterwards (the stand-in still says weights true)", rcall(Bi, "conflict", "video") === null, rcall(Bi, "conflict", "video"));
  var aa = rcall(Bi, "assess");
  ok("setAside(\"video\"): assess().aside is true", !!aa && aa.aside === true, aa);
  var rr = await settle(tryv(function () { return Bi.L.llm.warm(); }));
  ok("setAside(\"video\"): while aside, Lantern.llm.warm() is refused with the aside sentence and the engine is not reached", rr.ok === false && rr.message === ASIDE_VIDEO && Bi.S.counts.warm === 0, [rr, Bi.S.counts.warm]);
  // bringBack with ai.webgpu.preload not set (not false): hold(false), asideFor "", warm once
  var wasAside = rcall(Bi, "asideFor") === "video", w0 = Bi.S.counts.warm;
  var bb = rcall(Bi, "bringBack");
  ok("bringBack() does not throw", !!(Bi.L && Bi.L.resources) && !threw(bb), bb);
  await sleep(40);
  ok("bringBack(): Lantern.engineOne.held() false and why() \"\" (hold(false))", wasAside && E1(Bi).held === false && E1(Bi).why === "", wasAside ? E1(Bi) : "setAside(\"video\") had not set it aside");
  ok("bringBack(): asideFor() is \"\"", rcall(Bi, "asideFor") === "", rcall(Bi, "asideFor"));
  ok("bringBack() with ai.webgpu.preload not set (so not false): Lantern.llm.warm() reaches the engine once", wasAside && Bi.S.counts.warm - w0 === 1, wasAside ? Bi.S.counts.warm - w0 : "setAside(\"video\") had not set it aside");
  ok("bringBack(): assess().aside false and conflict(\"video\") back (weights true)", (rcall(Bi, "assess") || {}).aside === false && !!rcall(Bi, "conflict", "video"), [rcall(Bi, "assess"), rcall(Bi, "conflict", "video")]);
  var bb2 = rcall(Bi, "bringBack"); await sleep(20);
  ok("bringBack() a second time does nothing (warm still once, nothing held)", wasAside && !threw(bb2) && Bi.S.counts.warm - w0 === 1 && E1(Bi).held === false, [bb2, Bi.S.counts.warm - w0, E1(Bi)]);
  ok("no error in the page (setAside, bringBack)", Bi.errs.length === 0, Bi.errs);
  Bi.close();
  // preload true / false; warm rejecting; warm not a function
  var pre = [[true, 1, "true"], [false, 0, "false"]];
  for (var pi = 0; pi < pre.length; pi++) {
    var Bj = boot({ llmState: { model: MODEL, weights: true } });
    await sleep(40); tryv(function () { Bj.L.ai.setChoice("webgpu"); Bj.L.store.set("ai.webgpu.preload", pre[pi][0]); });
    await settle(rcall(Bj, "setAside", "video"));
    var wasJ = rcall(Bj, "asideFor") === "video";
    rcall(Bj, "bringBack"); await sleep(40);
    ok("bringBack() with store ai.webgpu.preload " + pre[pi][2] + ": warm() called " + pre[pi][1] + " time(s)", wasJ && Bj.S.counts.warm === pre[pi][1], wasJ ? Bj.S.counts.warm : "setAside(\"video\") had not set it aside");
    ok("bringBack() with store ai.webgpu.preload " + pre[pi][2] + ": hold released, asideFor() \"\"", E1(Bj).held === false && rcall(Bj, "asideFor") === "", [E1(Bj), rcall(Bj, "asideFor")]);
    Bj.close();
  }
  var Bk = boot({ llmState: { model: MODEL, weights: true } });
  await sleep(40); tryv(function () { Bk.L.ai.setChoice("webgpu"); });
  await settle(rcall(Bk, "setAside", "video"));
  Bk.S.H.warmMode = "reject";
  var wasK = rcall(Bk, "asideFor") === "video";
  var u0 = UNHANDLED.length;
  var bk = rcall(Bk, "bringBack");
  await sleep(80);
  var bkr = bk && typeof bk.then === "function" ? await settle(bk) : { ok: true };
  ok("bringBack() whose warm() rejects: warm was called, nothing thrown", !threw(bk) && Bk.S.counts.warm === 1, [bk, Bk.S.counts.warm]);
  ok("bringBack() whose warm() rejects: the rejection is swallowed (no unhandled rejection; bringBack's own promise, if any, does not reject)",
    wasK && Bk.S.counts.warm === 1 && UNHANDLED.slice(u0).filter(function (m) { return /RESOURCES-TEST warm refused/.test(m); }).length === 0 && bkr.ok !== false, { unhandled: UNHANDLED.slice(u0), bringBack: bkr });
  ok("bringBack() whose warm() rejects: hold released and asideFor() \"\" all the same", E1(Bk).held === false && rcall(Bk, "asideFor") === "", [E1(Bk), rcall(Bk, "asideFor")]);
  Bk.close();
  var Bl = boot({ llmState: { model: MODEL, weights: true } });
  await sleep(40); tryv(function () { Bl.L.ai.setChoice("webgpu"); });
  await settle(rcall(Bl, "setAside", "video"));
  tryv(function () { Bl.L.llm.warm = "not a function"; });
  var bl = rcall(Bl, "bringBack"); await sleep(30);
  ok("bringBack() with Lantern.llm.warm not a function: no throw, hold released", !threw(bl) && E1(Bl).held === false && rcall(Bl, "asideFor") === "", [bl, E1(Bl)]);
  ok("no error in the page (warm not a function)", Bl.errs.length === 0, Bl.errs);
  Bl.close();
  // already held by another (the Switch engines section): nothing changes
  var Bm = boot({ llmState: { model: MODEL, weights: true } });
  await sleep(40); tryv(function () { Bm.L.ai.setChoice("webgpu"); Bm.L.engineOne.hold(true); });
  var smv = rcall(Bm, "setAside", "video"), smr = await settle(smv);
  ok("already held by another: setAside(\"video\") still gives a promise that resolves", smr.ok === true, smr);
  // (the lead, 2026-12-08, RESOURCES_SPEC.md section 8: the conflict follows the card whoever holds, so under another's hold setAside only unloads; it was "no unload" before the first review)
  ok("already held by another: setAside(\"video\") only unloads (once): no hold taken or released, why() still the usual held sentence, asideFor() \"\"",
    Bm.S.counts.unload === 1 && E1(Bm).held === true && E1(Bm).why === USUAL_HELD && rcall(Bm, "asideFor") === "", { unload: Bm.S.counts.unload, e1: E1(Bm), asideFor: rcall(Bm, "asideFor") });
  ok("already held by another: assess().aside is false (not set aside by this module)", (rcall(Bm, "assess") || {}).aside === false, rcall(Bm, "assess"));
  rcall(Bm, "bringBack"); await sleep(30);
  ok("already held by another: bringBack() never releases a hold it did not set (held() still true, the usual sentence; warm not called)",
    !threw(smv) && E1(Bm).held === true && E1(Bm).why === USUAL_HELD && Bm.S.counts.warm === 0, [smv, E1(Bm), Bm.S.counts.warm]);
  Bm.close();
  // module set it aside, then another released and re-held it: bringBack only releases its own
  // without Lantern.engineOne: only unload, no throw
  var Bn = boot({ llmState: { model: MODEL, weights: true } });
  await sleep(40); tryv(function () { Bn.L.ai.setChoice("webgpu"); delete Bn.L.engineOne; });
  var sn = rcall(Bn, "setAside", "video");
  var snr = await settle(sn);
  ok("without Lantern.engineOne: setAside(\"video\") does not throw and its promise resolves", !threw(sn) && snr.ok === true, [sn, snr]);
  ok("without Lantern.engineOne: setAside(\"video\") only unloads (unload once)", Bn.S.counts.unload === 1, Bn.S.counts.unload);
  var bn = rcall(Bn, "bringBack"); await sleep(30);
  ok("without Lantern.engineOne: bringBack() does not throw", !threw(bn), bn);
  ok("no error in the page (without Lantern.engineOne)", Bn.errs.length === 0, Bn.errs);
  Bn.close();
  // without Lantern.llm: feature-detected
  var Bo = boot({ llm: "none" });
  await sleep(40);
  var u1 = UNHANDLED.length, so = rcall(Bo, "setAside", "video"), sor = so && typeof so.then === "function" ? await settle(so) : null;
  var bo = rcall(Bo, "bringBack"); await sleep(30);
  ok("without Lantern.llm: setAside(\"video\") and bringBack() throw nothing and leave no unhandled rejection", !threw(so) && !threw(bo) && UNHANDLED.length === u1 && (!sor || sor.ok !== false), [so, sor, bo, UNHANDLED.slice(u1)]);
  ok("without Lantern.llm: nothing is held afterwards", !threw(so) && E1(Bo).held !== true, [so, E1(Bo)]);
  Bo.close();

  // ---- dismiss / dismissed: per tile, this tab only, never stored
  var Bp = boot({ llmState: { model: MODEL, weights: true } });
  await sleep(40);
  ok("dismissed(\"video\") is false before any dismiss", rcall(Bp, "dismissed", "video") === false, rcall(Bp, "dismissed", "video"));
  var snap0 = storeSnap(Bp.w), wr0 = storeWrites(Bp);
  var dv = rcall(Bp, "dismiss", "video"), didD = !threw(dv) && rcall(Bp, "dismissed", "video") === true;
  ok("dismiss(\"video\"): dismissed(\"video\") is true", rcall(Bp, "dismissed", "video") === true, rcall(Bp, "dismissed", "video"));
  ok("dismiss(\"video\"): dismissed(\"photo\") and dismissed(\"writer\") stay false (per tile)", rcall(Bp, "dismissed", "photo") === false && rcall(Bp, "dismissed", "writer") === false,
    [rcall(Bp, "dismissed", "photo"), rcall(Bp, "dismissed", "writer")]);
  ok("dismiss(\"video\"): nothing stored (no Lantern.store.set or remove; localStorage and sessionStorage unchanged)", didD && wr0.length === 0 && storeSnap(Bp.w) === snap0, didD ? { writes: wr0 } : dv);
  ok("dismiss(\"video\"): holds nothing and unloads nothing", didD && E1(Bp).held === false && Bp.S.counts.unload === 0, [dv, E1(Bp), Bp.S.counts.unload]);
  Bp.close();
  var Bq = boot({ llmState: { model: MODEL, weights: true } });
  await sleep(20);
  ok("a new tab (a new page): dismissed(\"video\") is false again", rcall(Bq, "dismissed", "video") === false, rcall(Bq, "dismissed", "video"));
  Bq.close();

  // ---- the module can be dropped
  if (hasModule(JS, "RESOURCE_NEEDS")) {
    var Br = boot({ js: withoutModule(JS, "RESOURCE_NEEDS"), llmState: { model: MODEL, weights: true } });
    await sleep(40);
    tryv(function () { Br.w.location.hash = "#video"; }); await sleep(250);
    ok("the page without RESOURCE_NEEDS boots and opens Video with no error", !Br.evalErr && Br.errs.length === 0, [Br.evalErr, Br.errs]);
    Br.close();
  } else ok("the page without RESOURCE_NEEDS: not tried, RESOURCE_NEEDS is missing", false);
}

// ------------------------------------------------------------------------------------------------- B
// A recording Lantern.resources: wraps the real one when it is complete, else stands in for it (driven by the stand-in
// engine's state). Installed just before RESOURCE_PROMPT runs, and again after the script if something replaced it.
function makeFakeResources(w, S) {
  var needs = { video: { gpu: "own", why: "Video plays and edits with the graphics card." } }, aside = "", dism = {};
  function L() { return w.Lantern; }
  function here() { var E = L().engineOne; try { return !!(E && E.serverHere && E.serverHere()); } catch (e) { return false; } }
  function onGpu() { var g = L().llm; if (!g || typeof g.state !== "function") return false; var s = g.state(); return !!(s && (s.weights === true || s.reading)); }
  return {
    __fake: true,
    need: function (id, spec) { needs[id] = spec; },
    needs: function (id) { return needs[id] || null; },
    assess: function () { return { ai: "builtin", model: S ? S.state.model : "", onGpu: onGpu(), aside: !!aside, webgpu: !!w.navigator.gpu, cores: null, memoryGB: null }; },
    conflict: function (id) {
      var n = needs[id];
      if (!n || !n.gpu || here() || aside || !onGpu()) return null;
      return { app: id, need: n, why: "STAND-IN WHY: the AI holds the graphics card with " + (S ? S.state.model : "a model") + " while " + id + " is open.", options: ["aside", "keep"] };
    },
    setAside: function (id) {
      var E = L().engineOne;
      if (E && E.held && E.held()) return Promise.resolve("held");
      if (E && E.hold) E.hold(true, "The AI is set aside while " + id + " is open.");
      aside = id;
      var g = L().llm;
      return Promise.resolve(g && g.unload ? g.unload() : null).then(function () { return "aside"; });
    },
    bringBack: function () { if (!aside) return; aside = ""; var E = L().engineOne; if (E && E.hold) E.hold(false); },
    asideFor: function () { return aside; },
    dismiss: function (id) { dism[id] = true; },
    dismissed: function (id) { return !!dism[id]; }
  };
}
function isComplete(r) {
  if (!r || typeof r !== "object" || r.__resRec) return false;
  if (!R_FNS.every(function (k) { return typeof r[k] === "function"; })) return false;
  try { var n = r.needs("video"); return !!(n && n.gpu) && r.asideFor() === ""; } catch (e) { return false; }
}
function installRecorder(w, B) {
  var L = w.Lantern;
  if (!L) return;
  var real = L.resources;
  if (real && real.__resRec) return;
  var base = !process.env.RESOURCES_FAKE && isComplete(real) ? real : makeFakeResources(w, B.S);
  B.resMode = base.__fake ? "stand-in" : "the real RESOURCE_NEEDS, wrapped";
  var rec = { __resRec: true };
  R_FNS.forEach(function (k) {
    rec[k] = function () {
      var args = Array.prototype.slice.call(arguments);
      var v = base[k].apply(base, args);
      B.calls.push({ k: k, args: args, v: v && typeof v.then === "function" ? "(promise)" : v });
      return v;
    };
  });
  L.resources = rec;
}
function bootB(o) {
  o = o || {};
  var hookJs = JS;
  if (!o.noResources && hasModule(JS, "RESOURCE_PROMPT"))
    hookJs = JS.replace("// MODULE: RESOURCE_PROMPT - START", "window.__resTestInstall && window.__resTestInstall();\n// MODULE: RESOURCE_PROMPT - START");
  if (o.noResources && hasModule(JS, "RESOURCE_NEEDS")) hookJs = withoutModule(JS, "RESOURCE_NEEDS");
  var B = boot({ url: o.url, server: o.server, llmState: o.llmState, nav: o.nav, js: hookJs,
    before: function (w, B0) { B0.calls = []; if (!o.noResources) w.__resTestInstall = function () { installRecorder(w, B0); }; } });
  if (o.noResources) { try { delete B.w.Lantern.resources; } catch (e) {} }
  else installRecorder(B.w, B);
  return B;
}
function card(B) { return B.d.querySelectorAll("[id=\"lantern-resource-card\"]"); }
function bar(B) { return B.d.querySelectorAll("[id=\"lantern-resource-bar\"]"); }
function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }
function btnTexts(n) { return n ? Array.prototype.map.call(n.querySelectorAll("button"), function (b) { return trim(b.textContent); }) : null; }
function btn(n, t) { if (!n) return null; var bs = n.querySelectorAll("button"); for (var i = 0; i < bs.length; i++) if (trim(bs[i].textContent) === t) return bs[i]; return null; }
function callsOf(B, k) { return B.calls.filter(function (c) { return c.k === k; }); }
function lastConflictWhy(B) { for (var i = B.calls.length - 1; i >= 0; i--) if (B.calls[i].k === "conflict" && B.calls[i].v && B.calls[i].v.why) return B.calls[i].v.why; return null; }
async function go(B, h) { B.w.location.hash = h; await sleep(320); }
function sectionByHeading(root, re) {
  var hs = root.querySelectorAll(".la-sec > h3");
  for (var i = 0; i < hs.length; i++) if (re.test(hs[i].textContent)) return hs[i].parentNode;
  return null;
}
var RES_H3 = /^This computer and the AI/;
var ON = { model: MODEL, weights: true };
async function partB() {
  part = "B";
  ok("the candidate has the module RESOURCE_PROMPT (its \"// MODULE: RESOURCE_PROMPT - START\" and \"- END\" marker lines)", hasModule(JS, "RESOURCE_PROMPT"), "markers not found");
  // 1. #video with a conflict: the card
  var B = bootB({ llmState: ON });
  await sleep(40);
  console.log("(B: Lantern.resources here is " + (B.resMode || "not installed") + ")");
  ok("boot clean (no error)", !B.evalErr && B.errs.length === 0, [B.evalErr, B.errs]);
  ok("at the home screen: no card and no bar", card(B).length === 0 && bar(B).length === 0, card(B).length + " card(s)");
  await go(B, "#video");
  var c = card(B)[0] || null;
  ok("#video with a conflict: an element id \"lantern-resource-card\" is shown", !!c, "no card; Lantern.resources calls: " + J(B.calls.map(function (x) { return x.k + "(" + x.args.join(",") + ")"; }).slice(-8)));
  ok("the card has role=\"dialog\"", !!c && c.getAttribute("role") === "dialog", c && c.getAttribute("role"));
  var why = lastConflictWhy(B);
  ok("the card holds the conflict's why, word for word", !!c && !!why && c.textContent.indexOf(why) >= 0, { why: why, card: c && c.textContent.slice(0, 300) });
  ok("the card has exactly three buttons, word for word and in order: " + J(CARD_BUTTONS), !!c && J(btnTexts(c)) === J(CARD_BUTTONS), btnTexts(c));
  ok("the card is not inside the tile's workspace (<main>), which the shell empties on every route", !!c && !(c.closest && c.closest("main")), c && c.parentNode && c.parentNode.tagName);
  ok("the Video tile itself still opened (body data-app \"video\")", B.d.body.getAttribute("data-app") === "video", B.d.body.getAttribute("data-app"));
  // the first button: setAside, the card closes, the bar comes
  var n0 = callsOf(B, "setAside").length;
  if (c && btn(c, CARD_BUTTONS[0])) btn(c, CARD_BUTTONS[0]).click();
  await sleep(120);
  var sa = callsOf(B, "setAside").slice(n0);
  ok("\"Set the AI aside while I use this\" calls setAside(\"video\") once", sa.length === 1 && sa[0].args[0] === "video", sa);
  ok("...and closes the card", !!c && card(B).length === 0, c ? card(B).length : "there was no card");
  var bb = bar(B)[0] || null;
  ok("while asideFor() is \"video\": a bar id \"lantern-resource-bar\" is shown", !!bb, "no bar; asideFor() is " + J(tryv(function () { return B.L.resources.asideFor(); })));
  ok("the bar has a button \"Bring the AI back\"", !!btn(bb, "Bring the AI back"), btnTexts(bb));
  // still on #video: an engine change must not bring the card while aside
  B.S.fire(); await sleep(80);
  ok("while aside, an engine change brings no card", !!bb && card(B).length === 0, bb ? card(B).length : "there was no bar (not aside)");
  var k0 = B.calls.length;
  if (btn(bb, "Bring the AI back")) btn(bb, "Bring the AI back").click();
  await sleep(120);
  var after = B.calls.slice(k0).filter(function (x) { return x.k === "bringBack" || x.k === "dismiss"; });
  ok("\"Bring the AI back\" calls bringBack() then dismiss(\"video\"), in that order",
    after.length >= 2 && after[0].k === "bringBack" && after[1].k === "dismiss" && after[1].args[0] === "video" && callsOf({ calls: B.calls.slice(k0) }, "bringBack").length === 1, after.map(function (x) { return x.k + "(" + x.args.join(",") + ")"; }));
  ok("...and removes the bar", !!bb && bar(B).length === 0, bb ? bar(B).length : "there was no bar");
  B.S.fire(); await sleep(80);
  ok("...and the card does not come straight back (dismissed), even when the engine's state changes", !!bb && after.length >= 2 && card(B).length === 0, bb ? card(B).length : "there was no bar");
  ok("no error in the page (card, aside, bring back)", B.errs.length === 0, B.errs);
  B.close();

  // 2. "Keep both running": dismiss, card closes, stays closed
  var B2 = bootB({ llmState: ON });
  await sleep(40); await go(B2, "#video");
  var c2 = card(B2)[0] || null;
  if (btn(c2, CARD_BUTTONS[1])) btn(c2, CARD_BUTTONS[1]).click();
  await sleep(80);
  var d2 = callsOf(B2, "dismiss");
  ok("\"Keep both running\" calls dismiss(\"video\") once and not setAside", !!c2 && d2.length === 1 && d2[0].args[0] === "video" && callsOf(B2, "setAside").length === 0, d2);
  ok("...and closes the card", !!c2 && card(B2).length === 0, card(B2).length);
  B2.S.fire(); await sleep(80);
  ok("...and no card comes back for Video when the engine's state changes", !!c2 && card(B2).length === 0, card(B2).length);
  ok("...and no bar", !!c2 && bar(B2).length === 0, c2 ? bar(B2).length : "there was no card");
  B2.close();

  // 3. "Open the AI tile": #ai, card closes
  var B3 = bootB({ llmState: ON });
  await sleep(40); await go(B3, "#video");
  var c3 = card(B3)[0] || null;
  if (btn(c3, CARD_BUTTONS[2])) btn(c3, CARD_BUTTONS[2]).click();
  await sleep(320);
  ok("\"Open the AI tile\" makes location.hash \"#ai\"", !!c3 && B3.w.location.hash === "#ai", B3.w.location.hash);
  ok("...and closes the card, calling neither setAside nor dismiss", !!c3 && card(B3).length === 0 && callsOf(B3, "setAside").length === 0 && callsOf(B3, "dismiss").length === 0, [card(B3).length, B3.calls.map(function (x) { return x.k; })]);
  ok("no error in the page (to the AI tile)", B3.errs.length === 0, B3.errs);
  B3.close();

  // 4. no card: Writer; Video with no conflict; Video dismissed; Video with the kit's server
  var B4 = bootB({ llmState: ON });
  await sleep(40); await go(B4, "#writer");
  var PM = hasModule(JS, "RESOURCE_PROMPT"), PMW = "RESOURCE_PROMPT is missing: a page without it shows no card trivially";
  ok("#writer (the AI on the card, Writer has no need): no card", PM && card(B4).length === 0 && bar(B4).length === 0, PM ? card(B4).length : PMW);
  B4.S.fire(); await sleep(60);
  ok("#writer: an engine change brings no card either", PM && card(B4).length === 0, PM ? card(B4).length : PMW);
  await go(B4, "#video");
  ok("...and then #video in the same page brings the card (the module was alive on #writer)", card(B4).length === 1, card(B4).length);
  B4.close();
  var B5 = bootB({ llmState: { model: MODEL, weights: false } });
  await sleep(40); await go(B5, "#video");
  ok("#video with no model on the card (conflict null): no card", PM && card(B5).length === 0, PM ? card(B5).length : PMW);
  ok("...and conflict(\"video\") was asked (the module looks on hashchange)", callsOf(B5, "conflict").some(function (x) { return x.args[0] === "video"; }), B5.calls.map(function (x) { return x.k + "(" + x.args.join(",") + ")"; }).slice(-6));
  // 5. later: the weights read onto the card while Video is open
  B5.S.state.weights = true; B5.S.fire(); await sleep(120);
  ok("Video open, then a model read onto the card (Lantern.llm.onChange): the card comes then", card(B5).length === 1, card(B5).length);
  B5.S.fire(); B5.S.fire(); await sleep(60);
  B5.w.dispatchEvent(new B5.w.HashChangeEvent("hashchange")); await sleep(60);
  B5.w.dispatchEvent(new B5.w.Event("lantern:llm")); B5.S.fire(); await sleep(80);
  ok("never two cards: more engine changes and hashchange events leave exactly one", card(B5).length === 1, card(B5).length);
  B5.close();
  var B6 = bootB({ llmState: ON });
  await sleep(40); tryv(function () { B6.L.resources.dismiss("video"); }); await go(B6, "#video");
  ok("#video after dismiss(\"video\") in this tab: no card", PM && card(B6).length === 0, PM ? card(B6).length : PMW);
  B6.close();
  var B7 = bootB({ url: SERVED, server: "ready", llmState: ON });
  await sleep(150); await go(B7, "#video");
  ok("#video with the kit's server serving the page: no card", PM && card(B7).length === 0, PM ? card(B7).length : PMW);
  ok("...and conflict(\"video\") was asked there (the module looked)", callsOf(B7, "conflict").some(function (x) { return x.args[0] === "video"; }), B7.calls.map(function (x) { return x.k; }).slice(-6));
  B7.close();
  // 6. opened at #video: the module looks once when it starts, then on the engine's change
  var B8 = bootB({ url: WEB + "#video", llmState: { model: MODEL, weights: false } });
  await sleep(300);
  ok("a page opened at #video with no conflict: no card", PM && card(B8).length === 0, PM ? card(B8).length : PMW);
  ok("a page opened at #video: the module looks once when it starts (conflict(\"video\") asked with no hashchange)", callsOf(B8, "conflict").some(function (x) { return x.args[0] === "video"; }), B8.calls.map(function (x) { return x.k; }).slice(-6));
  B8.S.state.weights = true; B8.S.fire(); await sleep(120);
  ok("a page opened at #video: a model read onto the card afterwards brings the card", card(B8).length === 1, card(B8).length);
  B8.close();

  // 7. leaving the tile while aside: bringBack once, bar gone (to #writer; to the home screen)
  var leaves = [["#writer", "#writer"], ["", "the home screen (hash \"\")"]];
  for (var li = 0; li < leaves.length; li++) {
    var B9 = bootB({ llmState: ON });
    await sleep(40); await go(B9, "#video");
    var c9 = card(B9)[0] || null;
    if (btn(c9, CARD_BUTTONS[0])) btn(c9, CARD_BUTTONS[0]).click();
    await sleep(120);
    var had = bar(B9).length === 1, n9 = callsOf(B9, "bringBack").length;
    await go(B9, leaves[li][0]);
    ok("set aside on Video, then to " + leaves[li][1] + ": bringBack() called exactly once", had && callsOf(B9, "bringBack").length - n9 === 1, { barBefore: had, bringBack: callsOf(B9, "bringBack").length - n9 });
    ok("set aside on Video, then to " + leaves[li][1] + ": the bar is gone", had && bar(B9).length === 0, bar(B9).length);
    ok("set aside on Video, then to " + leaves[li][1] + ": asideFor() is \"\" again", had && tryv(function () { return B9.L.resources.asideFor(); }) === "", had ? tryv(function () { return B9.L.resources.asideFor(); }) : "there was no bar (not set aside)");
    ok("no error in the page (leaving to " + leaves[li][1] + ")", B9.errs.length === 0, B9.errs);
    B9.close();
  }

  // 8. the AI tile's section
  var gp = makeGpu({ high: NVIDIA, low: INTEL });
  var Bs = bootB({ llmState: ON, nav: { gpu: gp.gpu } });
  await sleep(40);
  var ent = (Bs.L.aiPanels || []).filter(function (p) { return p.id === "resources"; });
  ok("Lantern.aiPanels has one entry id \"resources\", order 7, title starting \"This computer and the AI\"",
    ent.length === 1 && ent[0].order === 7 && RES_H3.test(ent[0].title || ""), ent.map(function (p) { return { order: p.order, title: p.title }; }));
  await go(Bs, "#ai");
  await sleep(150);
  var sec = sectionByHeading(Bs.d, RES_H3);
  ok("the AI tile shows a section whose h3 starts \"This computer and the AI\"", !!sec, Array.prototype.map.call(Bs.d.querySelectorAll(".la-sec > h3"), function (h) { return h.textContent; }));
  ok("...which did not fail (\"This section failed\")", !!sec && !/This section failed/.test(sec.textContent), sec && sec.textContent.slice(0, 300));
  ok("...which lists the tiles that have a need: it names Video", !!sec && /\bVideo\b/.test(sec.textContent), sec && sec.textContent.slice(0, 500));
  var bt = btnTexts(sec) || [];
  ok("...with buttons \"The fast graphics card\" and \"The power-saving graphics chip\", word for word", bt.indexOf("The fast graphics card") >= 0 && bt.indexOf("The power-saving graphics chip") >= 0, bt);
  ok("...that asked the browser for both adapters (requestAdapter with powerPreference high-performance and low-power)",
    gp.asked.indexOf("high-performance") >= 0 && gp.asked.indexOf("low-power") >= 0, gp.asked);
  ok("...and shows what each offers: both adapters' descriptions (" + J(NVIDIA.description) + ", " + J(INTEL.description) + ")",
    !!sec && sec.textContent.indexOf(NVIDIA.description) >= 0 && sec.textContent.indexOf(INTEL.description) >= 0, sec && sec.textContent.slice(0, 700));
  var wr = storeWrites(Bs);
  if (btn(sec, "The power-saving graphics chip")) btn(sec, "The power-saving graphics chip").click();
  await sleep(120);
  sec = sectionByHeading(Bs.d, RES_H3);
  ok("\"The power-saving graphics chip\" stores ai.webgpu.power \"low-power\"", tryv(function () { return Bs.L.store.get("ai.webgpu.power"); }) === "low-power", tryv(function () { return Bs.L.store.get("ai.webgpu.power"); }));
  ok("...and the section then says " + J(RELOAD), !!sec && sec.textContent.indexOf(RELOAD) >= 0, sec && sec.textContent.slice(0, 700));
  if (btn(sec, "The fast graphics card")) btn(sec, "The fast graphics card").click();
  await sleep(120);
  ok("\"The fast graphics card\" stores ai.webgpu.power \"high-performance\"", tryv(function () { return Bs.L.store.get("ai.webgpu.power"); }) === "high-performance", tryv(function () { return Bs.L.store.get("ai.webgpu.power"); }));
  ok("the two buttons store only ai.webgpu.power", wr.length >= 2 && wr.every(function (x) { return x === "set:ai.webgpu.power"; }), wr);
  ok("no error in the page (the section)", Bs.errs.length === 0, Bs.errs);
  Bs.close();
  // the same chip for both
  var gp2 = makeGpu({ high: NVIDIA, low: NVIDIA });
  var Bt = bootB({ llmState: ON, nav: { gpu: gp2.gpu } });
  await sleep(40); await go(Bt, "#ai"); await sleep(150);
  var sec2 = sectionByHeading(Bt.d, RES_H3);
  ok("both answers the same chip: the section shows its description and says so (the word \"same\")",
    !!sec2 && sec2.textContent.indexOf(NVIDIA.description) >= 0 && /\bsame\b/i.test(sec2.textContent), sec2 && sec2.textContent.slice(0, 700));
  Bt.close();
  // an adapter with no info: "not told"
  var gp3 = makeGpu({ high: NVIDIA, low: {} });
  var Bu = bootB({ llmState: ON, nav: { gpu: gp3.gpu } });
  await sleep(40); await go(Bu, "#ai"); await sleep(150);
  var sec3 = sectionByHeading(Bu.d, RES_H3);
  ok("an adapter whose info tells nothing: the section says \"not told\" for it", !!sec3 && sec3.textContent.indexOf("not told") >= 0 && sec3.textContent.indexOf(NVIDIA.description) >= 0, sec3 && sec3.textContent.slice(0, 700));
  Bu.close();
  // no navigator.gpu
  var Bv = bootB({ llmState: ON });
  await sleep(40); await go(Bv, "#ai"); await sleep(150);
  var sec4 = sectionByHeading(Bv.d, RES_H3);
  ok("no navigator.gpu: the section renders, not \"This section failed\", no error", !!sec4 && !/This section failed/.test(sec4.textContent) && Bv.errs.length === 0, sec4 ? [sec4.textContent.slice(0, 300), Bv.errs] : "no section");
  Bv.close();
  // 9. Lantern.resources missing entirely
  var Bw = bootB({ noResources: true, llmState: ON });
  await sleep(40);
  ok("without Lantern.resources: it is really gone in this page", !Bw.L.resources, typeof Bw.L.resources);
  await go(Bw, "#video");
  Bw.S.fire(); await sleep(60);
  ok("without Lantern.resources: #video shows no card and no bar", PM && card(Bw).length === 0 && bar(Bw).length === 0, PM ? [card(Bw).length, bar(Bw).length] : PMW);
  await go(Bw, "#writer");
  await go(Bw, "#ai"); await sleep(100);
  var sec5 = sectionByHeading(Bw.d, RES_H3);
  ok("without Lantern.resources: the section is absent or harmless (not \"This section failed\")", PM && (!sec5 || !/This section failed/.test(sec5.textContent)), PM ? sec5 && sec5.textContent.slice(0, 300) : PMW);
  ok("without Lantern.resources: nothing thrown anywhere", PM && !Bw.evalErr && Bw.errs.length === 0, PM ? [Bw.evalErr, Bw.errs] : PMW);
  Bw.close();
}

// ------------------------------------------------------------------------------------------------- C
function moduleText(src, name) {   // the engine's module script writes "// MODULE: NAME START"; Lantern's own "- START"
  var a = src.search(new RegExp("// MODULE: " + name + " (- )?START")), b = src.search(new RegExp("// MODULE: " + name + " (- )?END"));
  if (a < 0 || b < 0 || b < a) return null;
  return src.slice(a, src.indexOf("\n", b));
}
async function runGpuDevice(text, storeKind, value) {
  var asked = [], devArgs = [];
  var adapter = { info: { vendor: "nvidia", architecture: "lovelace", description: "Stand-in adapter" }, features: new Set(["shader-f16"]),
    limits: { maxStorageBufferBindingSize: 134217728, maxBufferSize: 268435456 },
    requestDevice: function (o) { devArgs.push(JSON.parse(JSON.stringify(o))); return Promise.resolve({ lost: new Promise(function () {}) }); } };
  var nav = { gpu: { requestAdapter: function (o) { asked.push(o === undefined ? "(no argument)" : JSON.parse(JSON.stringify(o))); return Promise.resolve(adapter); }, wgslLanguageFeatures: new Set() } };
  var gets = [];
  var win = {};
  if (storeKind === "value") win.Lantern = { store: { get: function (k, fb) { gets.push(k); return k === "ai.webgpu.power" ? value : fb; } } };
  else if (storeKind === "nothing") win.Lantern = { store: { get: function (k, fb) { gets.push(k); return fb; } } };
  else if (storeKind === "throws") win.Lantern = { store: { get: function (k) { gets.push(k); throw new Error("store broken"); } } };
  else if (storeKind === "nostore") win.Lantern = {};
  else if (storeKind === "getnotfn") win.Lantern = { store: { get: 5 } };
  // storeKind "nolantern": window without Lantern
  var ctx = vm.createContext({ navigator: nav, window: win, console: { log: function () {}, warn: function () {}, error: function () {} }, Set: Set, Promise: Promise, Error: Error, Object: Object, Array: Array, JSON: JSON, Math: Math });
  win.navigator = nav;
  var out = { asked: asked, gets: gets, devArgs: devArgs };
  try {
    var api = vm.runInContext(text + "\n;({ GPU: GPU, gpuInit: gpuInit });", ctx, { filename: "GPU_DEVICE.js" });
    out.ret = await api.gpuInit();
    out.GPU = { device: !!api.GPU.device, error: api.GPU.error, power: api.GPU.power, adapterName: api.GPU.adapterName, features: api.GPU.features };
  } catch (e) { out.err = String((e && e.message) || e); }
  return out;
}
async function partC() {
  part = "C";
  var text = moduleText(inner, "GPU_DEVICE");
  ok("the candidate has the module GPU_DEVICE in the engine's module script (\"// MODULE: GPU_DEVICE START\" ... \"END\")", !!text, "markers not found");
  if (!text) return;
  // can the text run alone? (today's module: yes; it touches navigator.gpu and, from 1.24.49, window.Lantern.store)
  var probe = await runGpuDevice(text, "nothing");
  if (probe.err && /is not defined|Unexpected|SyntaxError/.test(probe.err)) {
    console.log("(C: GPU_DEVICE could not run alone in a vm: " + probe.err + "; falling back to text-level checks)");
    ok("[text] GPU_DEVICE reads the store key ai.webgpu.power", /ai\.webgpu\.power/.test(text), "");
    ok("[text] GPU_DEVICE asks requestAdapter with a powerPreference that is not the literal 'high-performance' alone", /requestAdapter\(\s*\{\s*powerPreference:\s*(?!['"]high-performance['"]\s*\})/.test(text), (text.match(/requestAdapter\([^)]*\)/) || [""])[0]);
    ok("[text] GPU_DEVICE records GPU.power", /GPU\.power\s*=|power:\s*['"]/.test(text), "");
    ok("[text] GPU_DEVICE reads the store inside a try (feature-detected)", /try\s*\{[^}]*Lantern[^}]*store/.test(text), "");
    return;
  }
  ok("GPU_DEVICE runs alone in a vm (stand-in navigator.gpu, window.Lantern.store)", !probe.err, probe.err);
  var cases = [
    ["value", "low-power", "low-power", "stored \"low-power\""],
    ["value", "high-performance", "high-performance", "stored \"high-performance\""],
    ["nothing", null, "high-performance", "nothing stored"],
    ["value", "turbo", "high-performance", "a wrong value \"turbo\""],
    ["value", 5, "high-performance", "a wrong value 5"],
    ["value", null, "high-performance", "a stored null"],
    ["value", "LOW-POWER", "high-performance", "\"LOW-POWER\" (not the word)"],
    ["throws", null, "high-performance", "a store whose get throws"],
    ["nostore", null, "high-performance", "window.Lantern with no store"],
    ["getnotfn", null, "high-performance", "a store whose get is not a function"],
    ["nolantern", null, "high-performance", "no window.Lantern at all"]
  ];
  for (var i = 0; i < cases.length; i++) {
    var cs = cases[i], r = await runGpuDevice(text, cs[0], cs[1]), want = cs[2];
    ok(cs[3] + ": gpuInit() does not throw and resolves true", !r.err && r.ret === true, r.err || r.ret);
    ok(cs[3] + ": requestAdapter called once with exactly {powerPreference: \"" + want + "\"}", r.asked.length === 1 && J(r.asked[0]) === J({ powerPreference: want }), r.asked);
    ok(cs[3] + ": GPU.power is \"" + want + "\"", !!r.GPU && r.GPU.power === want, r.GPU && r.GPU.power);
    ok(cs[3] + ": the device is still set up (GPU.device, GPU.error \"\", adapter name and features as before)",
      !!r.GPU && r.GPU.device === true && r.GPU.error === "" && r.GPU.adapterName === "nvidia \u00b7 lovelace \u00b7 Stand-in adapter" && J(r.GPU.features) === "[\"shader-f16\"]" &&
      r.devArgs.length === 1 && J(r.devArgs[0]) === J({ requiredFeatures: ["shader-f16"], requiredLimits: { maxStorageBufferBindingSize: 134217728, maxBufferSize: 268435456 } }), r.GPU && [r.GPU, r.devArgs]);
    if (cs[0] === "value" || cs[0] === "nothing") ok(cs[3] + ": the store was read with the key \"ai.webgpu.power\"", r.gets.indexOf("ai.webgpu.power") >= 0, r.gets);
  }
}

(async function () {
  var ran = [];
  try {
    if (PARTS.indexOf("A") >= 0) { await partA(); ran.push("A"); }
    if (PARTS.indexOf("B") >= 0) { await partB(); ran.push("B"); }
    if (PARTS.indexOf("C") >= 0) { await partC(); ran.push("C"); }
  } catch (e) {
    fails++; console.log("FAIL [" + part + "] the test itself stopped: " + (e && e.stack ? e.stack.split("\n").slice(0, 4).join(" / ") : e));
  }
  console.log("Parts run: " + ran.join(" ") + " (" + passes + " passed, " + fails + " failed; " + Math.round((Date.now() - t0) / 1000) + " s; " + path.relative(ROOT, SRC) + ")");
  console.log(fails ? fails + " RESOURCES CHECK(S) FAILED" : "ALL RESOURCES CHECKS PASS");
  process.exit(fails ? 1 : 0);
})();
