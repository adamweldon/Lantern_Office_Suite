// review_engine_unload_1252.js -- (1.24.52, order u1) a reviewer's own cases for Lantern.llm.unload(): the graphics card
// handed back, the read and the reply stopped, and everything that worked before still working after.
// Written by a reviewer who did not write u1. Cases: tests/fixtures/review_engine_unload_1252.json (one line each here).
// Two pages in headless Chromium, one after the other: the built page with WebGPU on a software GPU (the args of
// foreman.config.json; every GPUBuffer and GPUDevice counted before the page's scripts run, and a device's `lost` made
// resolvable by the test, as the browser would for a loss nobody asked for), then the same page with navigator.gpu
// taken away (the built-in engine on the CPU). The tiny model is the foreman probe's. About 150 to 220 s here.
// The cases' replies were compared with the 1.24.51 page's (the fixture's "reference").
// Usage: node tests/review_engine_unload_1252.js [page.html]. SKIP (and pass) only where there is no Playwright.
"use strict";
var fs = require("fs"), path = require("path"), cp = require("child_process"), url = require("url");
var ROOT = path.join(__dirname, "..");
var PAGE = path.resolve(process.argv[2] || path.join(ROOT, "Lantern_Office_Suite.html"));
function getPlaywright() {
  var roots = [path.join(ROOT, "node_modules")];
  try { roots.push(cp.execSync("npm root -g", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim()); } catch (e) {}
  for (var i = 0; i < roots.length; i++) { try { return require(path.join(roots[i], "playwright")); } catch (e) {} }
  try { return require("playwright"); } catch (e) { return null; }
}
var pw = getPlaywright();
if (!pw) { console.log("SKIP  no Playwright on this machine: the engine was not run"); console.log("ALL ENGINE UNLOAD REVIEW CASES PASS (skipped)"); process.exit(0); }
var FIX = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "review_engine_unload_1252.json"), "utf8"));
var cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "foreman.config.json"), "utf8"));
var probeSrc = fs.readFileSync(path.join(ROOT, "foreman.probe.js"), "utf8");
var TINY = (/const TINY_B64 = '([^']*)'/.exec(probeSrc) || [])[1];
if (!TINY) { console.log("FAIL  the probe's tiny model was not found in foreman.probe.js"); console.log("1 ENGINE UNLOAD REVIEW CASE(S) FAILED"); process.exit(1); }
var REF = FIX.reference;

// before any script of the page: what is made and destroyed, on which device; a loss the test can cause
var COUNT = "(" + function () {
  var W = window.__gc = { buffers: 0, destroyed: 0, devices: 0, devDestroyed: 0 };
  var live = new Map(), devs = new Set();
  window.addEventListener("unhandledrejection", function (e) { (window.__unh = window.__unh || []).push(String((e.reason && e.reason.message) || e.reason).slice(0, 200)); });
  window.__now = function () { var n = 0, by = 0; live.forEach(function (dev, buf) { if (devs.has(dev)) { n++; by += buf.size; } }); return { alive: n, bytes: by, devs: devs.size, made: W.buffers, devices: W.devices, devDestroyed: W.devDestroyed }; };
  if (!window.GPUDevice || !window.GPUBuffer || !window.GPUAdapter) return;
  var cb = GPUDevice.prototype.createBuffer;
  GPUDevice.prototype.createBuffer = function (d) { if (window.__failIn > 0 && --window.__failIn === 0) throw new Error("test: out of memory on the card"); var b = cb.call(this, d); W.buffers++; live.set(b, this); return b; };
  var bd = GPUBuffer.prototype.destroy;
  GPUBuffer.prototype.destroy = function () { if (live.delete(this)) W.destroyed++; return bd.call(this); };
  var dd = GPUDevice.prototype.destroy;
  GPUDevice.prototype.destroy = function () { if (devs.delete(this)) W.devDestroyed++; return dd.call(this); };
  var rd = GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice = function (d) {
    return rd.call(this, d).then(function (dev) {
      W.devices++; devs.add(dev);
      var fire, mine = new Promise(function (r) { fire = r; });
      dev.lost.then(function (i) { fire(i); });
      try { Object.defineProperty(dev, "lost", { value: mine, configurable: true }); } catch (e) {}
      dev.__loseNow = function () { devs.delete(dev); dd.call(dev); fire({ reason: "unknown", message: "test: the browser took the device" }); };
      window.__lastDev = dev;
      return dev;
    });
  };
} + ")();";
var NOGPU = "try { delete Navigator.prototype.gpu; } catch (e) {}";

// shared helpers inside the page
var PRE = function (b64) {
  var L = window.Lantern, M = L.llm, AI = L.ai;
  var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  var H = {
    L: L, M: M, AI: AI,
    sleep: function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); },
    tiny: function () { return new File([u], "tiny-qwen.gguf"); },
    st: function () { var x = M.state(); return { held: x.held, freed: x.freed, weights: x.weights, busy: x.busy, gpu: x.gpu, model: x.model, reading: x.reading, msg: x.msg, error: x.error, context: x.context }; },
    ask: function (q, n, o) { return AI.complete([{ role: "user", content: q }], Object.assign({ max_tokens: n || 12, noGuard: true, temperature: 0 }, o || {})); },
    settle: function (p) { return Promise.resolve(p).then(function (v) { return { ok: true, v: v === undefined ? null : typeof v === "string" ? v : JSON.parse(JSON.stringify(v, function (k, x) { return x instanceof File ? "file" : x; })) }; }, function (e) { return { ok: false, msg: String((e && e.message) || e), name: e && e.name }; }); },
    now: function () { return window.__now(); },
    mism: [], polls: 0,
  };
  H.chk = function (tag) {
    var a = window.__now(), h = M.state().held; H.polls++;
    if (!(typeof h === "number" && isFinite(h) && h >= 0 && h === a.bytes)) { if (H.mism.length < 8) H.mism.push({ tag: tag, held: h, alive: a.bytes }); }
  };
  H.startPoll = function () { H.timer = setInterval(function () { H.chk("poll"); }, 3); };
  H.stopPoll = function () { clearInterval(H.timer); };
  return H;
};

var GPU_RUN = async function (args) {
  var H = (new Function("return " + args.pre))()(args.b64), M = H.M, AI = H.AI, L = H.L, o = {}, R = L.resources;
  for (var k = 0; k < 100 && !M.state().gpu; k++) await H.sleep(100);
  AI.setChoice("webgpu"); L.store.set("ai.webgpu.preload", false);
  H.startPoll();
  // nothing loaded
  var n0 = H.now(), p1 = M.unload(), p2 = M.unload();
  o.idle = { same: p1 === p2, r: await H.settle(p1), st: H.st(), n0: n0, n: H.now() };
  // preload off: the model chosen, nothing read
  o.load = { r: await H.settle(M.loadFiles([H.tiny()])), st: H.st(), n: H.now() };
  // unload while the weights are read, at three points
  var at = function (f) {
    return (async function () {
      var up = null, d0 = H.now(), w = H.settle(M.warm(function (d, t) { if (!up && f(d, t)) up = M.unload(); }));
      var wr = await w; var ur = await H.settle(up); await H.sleep(50);
      return { warm: wr, unload: ur, asked: !!up, st: H.st(), n: H.now(), d0: d0 };
    })();
  };
  o.r10 = await at(function (d, t) { return d / t >= 0.1 && d < t; });
  o.r90 = await at(function (d, t) { return d / t >= 0.9 && d < t; });
  o.rDone = await at(function (d, t) { return d >= t; });
  // warm, then unload in the same tick
  var w = H.settle(M.warm()), u = H.settle(M.unload());
  o.same = { u: await u, w: await w };
  await H.sleep(50); o.same.st = H.st(); o.same.n = H.now();
  o.same.ask = await H.settle(H.ask("Hello!", 4));
  o.same.u2 = await H.settle(M.unload()); o.same.st2 = H.st(); o.same.n2 = H.now();
  // Video open: set aside and brought back ten times (preload off: nothing read in between)
  location.hash = "#video"; await H.sleep(600);
  var oc = M.onChange, ocN = 0; M.onChange = function (f) { ocN++; return oc.call(M, f); };
  var cyc = [], dev0 = H.now().devices, heap0 = performance.memory ? performance.memory.usedJSHeapSize : 0;
  for (var c = 0; c < 10; c++) {
    var said = await R.setAside("video"), a = H.st(), n = H.now();
    var refused = await H.settle(H.ask("Hello!", 4));
    cyc.push({ said: said, held: a.held, alive: n.bytes, refused: refused, asideFor: R.asideFor() });
    R.bringBack(); location.hash = "#video"; await H.sleep(20);
  }
  M.onChange = oc;
  o.cycles = { cyc: cyc, ocN: ocN, devGrow: H.now().devices - dev0, heapGrow: performance.memory ? performance.memory.usedJSHeapSize - heap0 : 0, model: H.st().model };
  location.hash = "#home"; await H.sleep(100);
  // (review 2) two readers share one read and the read fails at its 50th buffer, as out of memory would
  window.__failIn = 50;
  var fw = H.settle(M.warm()), fa = H.settle(H.ask("Hello!", 4));
  o.fail = { w: await fw, a: await fa, st: H.st(), n: H.now() };
  var fup = null; o.fail.w2 = await H.settle(M.warm(function (d, t) { if (!fup && d / t >= 0.1 && d < t) fup = M.unload(); }));
  o.fail.u2 = await H.settle(fup); await H.sleep(50); o.fail.st2 = H.st(); o.fail.n2 = H.now();
  // preload on: an unload under way, the engine brought back (warm) and a question asked meanwhile
  L.store.set("ai.webgpu.preload", true);
  var ub = H.settle(M.unload()), wb = H.settle(M.warm()), ab = H.settle(H.ask("Hello! How are you today?", 12));
  o.back = { u: await ub, w: await wb, a: await ab, st: H.st(), n: H.now() };
  o.back.b = await H.settle(H.ask("Name three colours.", 12));
  // the browser takes the device
  window.__lastDev.__loseNow(); await H.sleep(300);
  o.lost = { st: H.st(), n: H.now() };
  o.lost.ask = await Promise.race([H.settle(H.ask("Hello!", 4)), H.sleep(30000).then(function () { return { hung: true }; })]);
  o.lost.u = await H.settle(M.unload()); o.lost.st2 = H.st(); o.lost.n2 = H.now();
  H.stopPoll(); H.chk("end");
  o.mism = H.mism; o.polls = H.polls; o.unh = window.__unh || [];
  return o;
};

var CPU_RUN = async function (args) {
  var H = (new Function("return " + args.pre))()(args.b64), M = H.M, AI = H.AI, L = H.L, o = {};
  await H.sleep(300);
  AI.setChoice("webgpu"); L.store.set("ai.webgpu.preload", true);
  try { o.st0 = H.st(); } catch (e) { o.st0err = String(e); }
  var p1, p2; try { p1 = M.unload(); p2 = M.unload(); } catch (e) { o.unloadThrew = String(e); }
  o.idle = { same: p1 === p2, r: await H.settle(p1), st: H.st() };
  // loadFiles, then unload in the same tick
  var lf = H.settle(M.loadFiles([H.tiny()])), u = await H.settle(M.unload()), atU = H.st();
  o.lfu = { u: u, atU: atU, lf: await lf }; await H.sleep(50); o.lfu.st = H.st();
  await H.settle(M.unload());
  await H.settle(M.warm());
  o.a0 = await H.settle(H.ask("Hello! How are you today?", 12));
  // a long reply, a second one waiting behind it, unload in the middle of the first
  var ch = 0, A = H.settle(H.ask("Hello! How are you today?", 300, { onText: function () { ch++; } })), B = H.settle(H.ask("Name three colours.", 12));
  for (var q = 0; q < 3000 && ch < 3; q++) await H.sleep(5);
  o.cut = { ch: ch, u: await H.settle(M.unload()), A: await A, B: await B, st: H.st() };
  o.a1 = await H.settle(H.ask("Hello! How are you today?", 12));
  // the caller's own stop
  var ac = new AbortController(), c2 = 0, C = H.settle(H.ask("Hello! How are you today?", 300, { signal: ac.signal, onText: function () { c2++; } }));
  for (q = 0; q < 3000 && c2 < 3; q++) await H.sleep(5);
  ac.abort(); o.own = await C;
  var ac2 = new AbortController(), c3 = 0, D = H.settle(H.ask("Name three colours.", 300, { signal: ac2.signal, onText: function () { c3++; } }));
  for (q = 0; q < 3000 && c3 < 3; q++) await H.sleep(5);
  var U2 = H.settle(M.unload()); ac2.abort(); o.both = { D: await D, u: await U2 };
  // Lantern.llm.chat
  var c4 = 0, E = H.settle(M.chat({ messages: [{ role: "user", content: "Hello! How are you today?" }], max_tokens: 300, temperature: 0 }, { onText: function () { c4++; } }));
  for (q = 0; q < 3000 && c4 < 3; q++) await H.sleep(5);
  o.chat = { u: await H.settle(M.unload()), E: await E };
  // asked, one timer tick, unloaded (three times)
  o.tick = [];
  for (var i = 0; i < 3; i++) { await H.settle(M.warm()); var a3 = H.settle(H.ask("Hello!", 50)); await H.sleep(0); var u3 = M.unload(); o.tick.push(await a3); await u3; }
  // asked, then unloaded in the same tick, with the model loaded
  await H.settle(M.warm());
  var a4 = H.settle(H.ask("Hello!", 50)), u4 = H.settle(M.unload()); o.sameTick = { a: await a4, u: await u4 };
  // asked while an unload is under way
  await H.settle(M.warm());
  var u5 = H.settle(M.unload()), a5 = H.settle(H.ask("Hello! How are you today?", 12)); o.during = { u: await u5, a: await a5 };
  // engineOne holds the engine: unload still goes through
  L.engineOne.hold(true, "Held by the review."); o.hold = { u: await H.settle(M.unload()), ask: await H.settle(H.ask("Hi", 4)) }; L.engineOne.hold(false);
  // what is kept after an unload
  await H.settle(M.unload());
  o.kept = { model: H.st().model, resolve: AI.resolve(), ctx: M.contexts().map(function (x) { return x.n; }) };
  L.store.set("ai.webgpu.preload", false);
  o.kept.setCtx = await H.settle(M.setContext(2048)); o.kept.ctxNow = H.st().context; o.kept.w = H.st().weights;
  o.kept.check = await H.settle(M.check({ files: [H.tiny()] })); o.kept.after = H.st();
  // concurrent unloads while one is under way; and in a row
  await H.settle(M.warm());
  var q1 = M.unload(), settled = false; q1.then(function () { settled = true; }, function () { settled = true; });
  await Promise.resolve(); var q2 = M.unload(); o.shared = { same: q1 === q2, settledFirst: settled }; await q1;
  o.row = [await H.settle(M.unload()), await H.settle(M.unload())];

  // (review 2) every step with a time limit: a promise that never settles is "HUNG"
  var lim = function (p, ms) { return Promise.race([H.settle(p), H.sleep(ms || 10000).then(function () { return { hung: true }; })]); };
  var mk = { warm: function () { return M.warm(); }, unload: function () { return M.unload(); }, ask: function () { return H.ask("Hello! How are you today?", 12); },
    ctx: function () { return M.setContext(2048); }, load: function () { return M.loadFiles([H.tiny()]); }, check: function () { return M.check({ files: [H.tiny()] }); } };
  L.store.set("ai.webgpu.preload", false); await lim(M.loadFiles([H.tiny()]));
  o.orders = [];
  for (var oi = 0; oi < args.orders.length; oi++) {
    var ord = args.orders[oi]; L.store.set("ai.webgpu.preload", oi % 2 === 0);
    var ps = ord.map(function (k) { var p; try { p = mk[k](); } catch (e) { p = Promise.reject(e); } return lim(p); });
    var rs = []; for (var pi = 0; pi < ps.length; pi++) rs.push(await ps[pi]);
    var s1 = H.st(), fu = await lim(M.unload()), fa = await lim(H.ask("Hello! How are you today?", 12));
    o.orders.push({ order: ord, r: rs, st: { weights: s1.weights, busy: s1.busy }, finalUnload: fu, finalAsk: fa });
  }
  L.store.set("ai.webgpu.preload", true);
  // an unload called from inside an onChange listener, at the first "Reading the model" message
  var fired = null; M.onChange(function () { if (!fired && /^Reading the model/.test(M.state().msg || "")) fired = M.unload(); });
  await lim(M.unload()); var w3 = lim(M.warm()); o.listener = { w: await w3, fired: !!fired }; o.listener.u = fired ? await lim(fired) : null; o.listener.st = H.st(); fired = true;
  o.listener.ask = await lim(H.ask("Hello! How are you today?", 12));
  // actions that throw
  var bad = {}; Object.defineProperty(bad, "length", { get: function () { throw new Error("bad files"); } });
  o.throws = { load: await lim(M.loadFiles(bad)), use: await lim(M.use("nope.gguf")) };
  await lim(M.unload()); o.throws.warm = await lim(M.warm(function () { throw new Error("my onRead failed"); }));
  o.throws.u = await lim(M.unload()); o.throws.w = await lim(M.warm()); o.throws.st = H.st();
  // a question asked during an unload whose caller stops it while the unload runs
  var ac5 = new AbortController(), u5b = lim(M.unload()), a5b = lim(H.ask("Hello!", 8, { signal: ac5.signal })); ac5.abort();
  o.abortWaiting = { a: await a5b, u: await u5b }; o.abortWaiting.u2 = await lim(M.unload()); o.abortWaiting.ask = await lim(H.ask("Hello! How are you today?", 12));
  // a question asked before an unload, stopped by its caller while the unload runs
  await lim(M.warm()); var ac6 = new AbortController(), c6 = 0, a6 = lim(H.ask("Hello!", 300, { signal: ac6.signal, onText: function () { c6++; } }));
  for (q = 0; q < 2000 && c6 < 2; q++) await H.sleep(5);
  var u6 = lim(M.unload()); await H.sleep(0); ac6.abort(); o.abortBefore = { a: await a6, u: await u6 }; o.abortBefore.u2 = await lim(M.unload());
  // one read shared by a warm and a question, stopped by an unload in the same tick
  await lim(M.unload()); var w7 = lim(M.warm()), a7 = lim(H.ask("Hello!", 8)), u7 = lim(M.unload());
  o.sharedStop = { w: await w7, a: await a7, u: await u7 }; o.sharedStop.next = await lim(H.ask("Hello! How are you today?", 12));
  // last (it can leave the engine stuck): an unload chained on another, an action called while the first runs
  var u2c = null, u1c = M.unload(); u1c.then(function () { u2c = M.unload(); }); var w1c = lim(M.warm());
  o.chain = { u1: await lim(u1c), w: await w1c }; await H.sleep(10); o.chain.u2 = u2c ? await lim(u2c) : { none: true }; o.chain.u3 = await lim(M.unload(), 5000);
  o.unh = window.__unh || [];
  return o;
};

async function runPage(browser, init, fn, qs) {
  var page = await browser.newPage(), bad = [];
  page.on("console", function (m) { var t = m.text(); if (m.type() === "error" || (/destroyed|Destroyed|is invalid|Invalid Buffer/i.test(t) && /WebGPU|GPU|Buffer|device/i.test(t))) bad.push(t.slice(0, 200)); });
  page.on("pageerror", function (e) { bad.push("uncaught: " + String(e.message).slice(0, 200)); });
  for (var i = 0; i < init.length; i++) await page.addInitScript(init[i]);
  await page.goto(url.pathToFileURL(PAGE).href + (qs || "?engine=builtin"), { waitUntil: "load", timeout: 120000 });
  await page.waitForFunction(function () { return !!(window.Lantern && window.Lantern.llm && window.Lantern.ai && window.Lantern.ai.engines && window.Lantern.ai.engines.webgpu && window.Lantern.resources); }, null, { timeout: 120000 });
  var r = await page.evaluate(fn, { b64: TINY, pre: PRE.toString(), orders: FIX.orders });
  await page.close();
  r.bad = bad;
  return r;
}


// (review 2) the start at open (order m1) beside an unload: a stand-in models folder already allowed (as tests/engine_start.js
// makes it: tiny-a.gguf and tiny-b.gguf, read permission granted, a saved GPU memory measurement), the page opened with
// ?engine=builtin&model=tiny-b.gguf, and Lantern.llm.unload() called from an onChange listener at the start's first message
// that matches `at` (the files being read, or the weights being read onto the GPU)
function standIn() {
  var b64 = window.__tinyB64, bytes = null;
  var tiny = function () { if (!bytes) { var s = atob(b64); bytes = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i); } return bytes; };
  var folder = { kind: "directory", name: "models", perm: "granted",
    queryPermission: function () { return Promise.resolve(this.perm); }, requestPermission: function () { return Promise.resolve(this.perm); },
    values: async function* () { for (var n of ["tiny-a.gguf", "tiny-b.gguf"]) yield { kind: "file", name: n, getFile: function (nm) { return function () { return Promise.resolve(new File([tiny()], nm)); }; }(n) }; },
    isSameEntry: function (o) { return Promise.resolve(o === this); } };
  var rows = [{ id: 1, name: "models", handle: folder }];
  window.showDirectoryPicker = function () { return Promise.reject(new DOMException("no picker in the review", "SecurityError")); };
  var mine = function (st) { try { return st.name === "folders" && st.transaction.db.name === "llm-workbench"; } catch (e) { return false; } };
  var ga = IDBObjectStore.prototype.getAll;
  IDBObjectStore.prototype.getAll = function () { var rq = ga.apply(this, arguments); if (mine(this)) Object.defineProperty(rq, "result", { get: function () { return rows.slice(); } }); return rq; };
  var name = "", rd = GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice = function () { var i = this.info || {}; name = [i.vendor, i.architecture, i.description].filter(Boolean).join(" · ") || "GPU"; return rd.apply(this, arguments); };
  var gi = Storage.prototype.getItem;
  Storage.prototype.getItem = function (k) {
    if (k === "llm-workbench.gpu-memory.v2" && name) return JSON.stringify({ usable: 8 * 1073741824, readGBs: 100, stop: "reached", reached: true, target: 4 * 1073741824, adapter: name, at: Date.now() });
    return gi.apply(this, arguments);
  };
}
function startHook(at) {
  window.__ups = [];
  window.addEventListener("lantern:llm", function () {
    var M = window.Lantern.llm, re = new RegExp(at);
    M.onChange(function () { if (!window.__ups.length && re.test(M.state().msg || "")) window.__ups.push(M.unload()); });
  });
}
var START_RUN = async function () {
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, o = {};
  for (var i = 0; i < 600 && !window.__ups.length; i++) await sleep(50);
  o.fired = window.__ups.length > 0;
  if (o.fired) o.u = await Promise.race([window.__ups[0].then(function (v) { return { ok: true, v: v }; }, function (e) { return { ok: false, msg: String(e.message) }; }), sleep(30000).then(function () { return { hung: true }; })]);
  for (i = 0; i < 200 && window.Lantern.llm.state().busy; i++) await sleep(50);
  await sleep(300);
  var s = window.Lantern.llm.state();
  o.st = { held: s.held, weights: s.weights, busy: s.busy, model: s.model, msg: s.msg }; o.n = window.__now(); o.startup = window.Lantern.llm.startup(); o.unh = window.__unh || [];
  return o;
};

var CUT = REF.cut, READ = REF.read, FREE = REF.free;
var fails = 0, passes = 0, seen = {};
function verdict(id, cond, got) {
  seen[id] = true;
  var c = FIX.cases.filter(function (x) { return x.id === id; })[0];
  var what = c ? c.short : id;
  if (cond) { passes++; console.log("PASS  " + id + "  " + what); }
  else { fails++; console.log("FAIL  " + id + "  " + what + (got === undefined ? "" : "  -- got: " + JSON.stringify(got).slice(0, 400))); }
}
function clean(x) { return x.st.held === 0 && x.n.bytes === 0 && x.st.weights === false && x.st.busy === false && x.st.reading === null; }

(async function () {
  var t0 = Date.now(), g = null, c = null, st1 = null, st2 = null, browser;
  try {
    browser = await pw.chromium.launch({ args: (cfg.smoke && cfg.smoke.args) || [] });
    g = await runPage(browser, [COUNT], GPU_RUN);
    c = await runPage(browser, [NOGPU, COUNT], CPU_RUN);
    st1 = await runPage(browser, [COUNT, "window.__tinyB64 = " + JSON.stringify(TINY) + ";", "(" + standIn + ")();", "(" + startHook + ")(" + JSON.stringify("^Reading the model files") + ");"], START_RUN, "?engine=builtin&model=tiny-b.gguf");
    st2 = await runPage(browser, [COUNT, "window.__tinyB64 = " + JSON.stringify(TINY) + ";", "(" + standIn + ")();", "(" + startHook + ")(" + JSON.stringify("^Reading the model onto") + ");"], START_RUN, "?engine=builtin&model=tiny-b.gguf");
  } catch (e) {
    verdict("run", false, String((e && e.stack) || e).slice(0, 500));
  } finally { if (browser) await browser.close(); }
  if (process.env.REVIEW_VERBOSE) console.log(JSON.stringify({ g: g, c: c }, null, 1));
  if (g) {
    var s;
    verdict("gpu-idle-nothing", g.idle.r.ok && g.idle.r.v.bytes === 0 && g.idle.r.v.device === false && g.idle.st.held === 0 && g.idle.n.devDestroyed === g.idle.n0.devDestroyed && g.idle.n.devices === g.idle.n0.devices, g.idle);
    verdict("gpu-idle-shared", g.idle.same === true, g.idle.same);
    verdict("gpu-chosen-not-read", g.load.r.ok && g.load.st.held === 0 && g.load.n.bytes === 0 && g.load.st.weights === false && g.load.st.model === "tiny-qwen.gguf", { st: g.load.st, n: g.load.n });
    [["gpu-read-10", g.r10], ["gpu-read-90", g.r90], ["gpu-read-done", g.rDone]].forEach(function (p) {
      var x = p[1];
      verdict(p[0], x.asked && !x.warm.ok && x.warm.msg === READ && x.unload.ok && x.unload.v.device === true && x.unload.v.bytes > 0 && clean(x) && x.n.devDestroyed === x.d0.devDestroyed + 1 && x.st.freed && x.st.freed.device === true,
        { asked: x.asked, warm: x.warm, unload: x.unload, st: x.st, n: x.n });
    });
    s = g.same;
    verdict("gpu-warm-unload-same-tick", (!s.w.ok || (s.st.weights === true && s.st.held > 0 && s.st.held === s.n.bytes)), { unload: s.u, warm: s.w, after: { held: s.st.held, alive: s.n.bytes, weights: s.st.weights, msg: s.st.msg } });
    verdict("gpu-warm-unload-same-tick-ask", s.ask.ok, s.ask);
    verdict("gpu-recover-unload", s.u2.ok && s.st2.held === 0 && s.n2.bytes === 0 && s.st2.weights === false, { u: s.u2, held: s.st2.held, alive: s.n2.bytes });
    var cy = g.cycles.cyc;
    verdict("gpu-video-aside-held0", cy.length === 10 && cy.every(function (x) { return x.held === 0 && x.alive === 0 && x.asideFor === "video" && x.said === REF.aside; }), cy.map(function (x) { return [x.held, x.alive, x.asideFor, x.said.slice(0, 50)]; }));
    verdict("gpu-video-aside-refuses", cy.every(function (x) { return !x.refused.ok && x.refused.msg === REF.aside; }), cy.map(function (x) { return x.refused; }).slice(0, 2));
    verdict("gpu-video-no-growth", g.cycles.devGrow === 0 && g.cycles.ocN <= 1 && g.cycles.heapGrow < 4000000 && g.cycles.model === "tiny-qwen.gguf", { devGrow: g.cycles.devGrow, onChange: g.cycles.ocN, heap: g.cycles.heapGrow, model: g.cycles.model });
    var b = g.back;
    verdict("gpu-back-answers", b.u.ok && b.w.ok && b.a.ok && b.a.v.indexOf(REF.gpuPrefix) === 0 && b.b.ok && b.b.v === REF.gpuB, { u: b.u, w: b.w, a: b.a, b: b.b });
    verdict("gpu-back-one-model", b.st.held === b.n.bytes && b.st.held > 0 && b.st.held <= REF.oneModelMax, { held: b.st.held, alive: b.n.bytes, oneModel: REF.oneModel });
    verdict("gpu-lost-state", g.lost.st.gpu === false && g.lost.st.held === 0 && /lost/.test(g.lost.st.error), g.lost.st);
    verdict("gpu-lost-ask", g.lost.ask && !g.lost.ask.hung && !g.lost.ask.ok && /lost/.test(g.lost.ask.msg), g.lost.ask);
    verdict("gpu-lost-unload", g.lost.u.ok && g.lost.st2.held === 0 && g.lost.n2.bytes === 0 && g.lost.st2.weights === false, { u: g.lost.u, st: g.lost.st2 });
    verdict("gpu-held-every-poll", g.mism.length === 0 && g.polls > 100, { mism: g.mism, polls: g.polls });
    verdict("gpu-no-errors", g.unh.length === 0 && g.bad.length === 0, { unh: g.unh, console: g.bad.slice(0, 4) });
  }
  if (c) {
    verdict("cpu-state-no-webgpu", !c.st0err && c.st0.gpu === false && c.st0.held === 0 && c.st0.freed === null, c.st0err || c.st0);
    verdict("cpu-unload-no-webgpu", !c.unloadThrew && c.idle.same && c.idle.r.ok && c.idle.r.v.bytes === 0 && c.idle.r.v.device === false && c.idle.st.held === 0 && c.idle.st.freed && c.idle.st.freed.bytes === 0, c.unloadThrew || c.idle);
    verdict("cpu-load-then-unload-same-tick", c.lfu.u.ok && (!c.lfu.lf.ok || c.lfu.st.weights === false), { unload: c.lfu.u.v, atUnload: { weights: c.lfu.atU.weights, busy: c.lfu.atU.busy }, load: c.lfu.lf, after: { weights: c.lfu.st.weights, msg: c.lfu.st.msg } });
    verdict("cpu-answer-as-1.24.51", c.a0.ok && c.a0.v === REF.cpuA, c.a0);
    verdict("cpu-cut-long", c.cut.ch >= 3 && c.cut.u.ok && !c.cut.A.ok && c.cut.A.msg === CUT, { ch: c.cut.ch, A: c.cut.A });
    verdict("cpu-cut-queued", !c.cut.B.ok && c.cut.B.msg === CUT, c.cut.B);
    verdict("cpu-cut-clean", c.cut.st.weights === false && c.cut.st.busy === false && c.cut.st.msg === FREE, c.cut.st);
    verdict("cpu-after-cut-same", c.a1.ok && c.a1.v === REF.cpuA, c.a1);
    verdict("cpu-own-abort", !c.own.ok && c.own.name === "AbortError" && c.own.msg === "The reply was stopped.", c.own);
    verdict("cpu-own-abort-with-unload", !c.both.D.ok && c.both.D.name === "AbortError" && c.both.u.ok, c.both);
    verdict("cpu-llm-chat-cut", c.chat.u.ok && !c.chat.E.ok && c.chat.E.msg === CUT, c.chat);
    verdict("cpu-one-tick", c.tick.length === 3 && c.tick.every(function (x) { return !x.ok && x.msg === CUT; }), c.tick);
    verdict("cpu-ask-unload-same-tick", c.sameTick.u.ok && !c.sameTick.a.ok && c.sameTick.a.msg === CUT, c.sameTick.a);
    verdict("cpu-asked-during-unload", c.during.u.ok && c.during.a.ok && c.during.a.v === REF.cpuA, c.during);
    verdict("cpu-engineone-hold", c.hold.u.ok && !c.hold.ask.ok && c.hold.ask.msg === "Held by the review.", c.hold);
    verdict("cpu-kept-after-unload", c.kept.model === "tiny-qwen.gguf" && c.kept.resolve === "webgpu" && c.kept.ctx.length > 0, c.kept);
    verdict("cpu-setcontext-after-unload", c.kept.setCtx.ok && c.kept.ctxNow === 2048 && c.kept.w === false, { r: c.kept.setCtx, ctx: c.kept.ctxNow, w: c.kept.w });
    verdict("cpu-check-after-unload", c.kept.check.ok && c.kept.check.v && c.kept.check.v.best && c.kept.check.v.best.name === "tiny-qwen.gguf" && c.kept.after.model === "tiny-qwen.gguf" && c.kept.after.busy === false, { check: c.kept.check.ok ? "ok" : c.kept.check, model: c.kept.after.model });
    verdict("cpu-shared-pending", c.shared.same === true || c.shared.settledFirst === true, c.shared);
    verdict("cpu-unload-in-a-row", c.row.every(function (x) { return x.ok && x.v.bytes === 0; }), c.row);
    verdict("cpu-no-errors", c.unh.length === 0 && c.bad.length === 0, { unh: c.unh, console: c.bad.slice(0, 4) });
  }

  // (review 2)
  var TRUE = [CUT, READ, "The reply was stopped."];
  var said = function (x) { return x.ok || TRUE.indexOf(x.msg) >= 0 || /^The built-in engine is busy: /.test(x.msg); };
  if (g) {
    var f = g.fail;
    verdict("gpu-shared-read-fails", !f.w.ok && f.w.msg === "test: out of memory on the card" && !f.a.ok && f.a.msg === f.w.msg && f.st.held === 0 && f.n.bytes === 0 && f.st.weights === false && f.st.busy === false, { w: f.w, a: f.a, held: f.st.held, alive: f.n.bytes, weights: f.st.weights });
    verdict("gpu-shared-read-fails-clean", !f.w2.ok && f.w2.msg === READ && f.u2.ok && f.u2.v.bytes > 0 && f.st2.held === 0 && f.n2.bytes === 0, { w2: f.w2, u2: f.u2, held: f.st2.held });
  }
  if (c) {
    (c.orders || []).forEach(function (x, i) {
      verdict("cpu-order-" + (i + 1), x.r.every(function (y) { return !y.hung && said(y); }) && !x.finalUnload.hung && x.finalUnload.ok && x.finalAsk.ok && x.finalAsk.v === REF.cpuA && x.st.busy === false,
        { order: x.order.join(","), r: x.r.map(function (y) { return y.hung ? "HUNG" : y.ok ? "ok" : y.msg.slice(0, 60); }), finalUnload: x.finalUnload.hung ? "HUNG" : x.finalUnload.ok, finalAsk: x.finalAsk.hung ? "HUNG" : x.finalAsk.ok ? x.finalAsk.v : x.finalAsk.msg });
    });
    var li = c.listener;
    verdict("cpu-unload-in-listener", li.fired && !li.w.hung && !li.w.ok && li.w.msg === READ && li.u && li.u.ok && li.st.weights === false && li.st.busy === false && li.ask.ok && li.ask.v === REF.cpuA, li);
    var th = c.throws;
    verdict("cpu-actions-that-throw", th.load.msg === "bad files" && /nope\.gguf/.test(th.use.msg || "") && th.warm.msg === "my onRead failed" && th.u.ok && !th.u.hung && th.w.ok && th.st.weights === true && th.st.busy === false, th);
    var aw = c.abortWaiting;
    verdict("cpu-abort-while-waiting", !aw.a.hung && !aw.a.ok && aw.a.name === "AbortError" && aw.u.ok && aw.u2.ok && aw.ask.ok && aw.ask.v === REF.cpuA, aw);
    var ab = c.abortBefore;
    verdict("cpu-abort-during-unload", !ab.a.hung && !ab.a.ok && (ab.a.msg === CUT || ab.a.name === "AbortError") && ab.u.ok && ab.u2.ok, ab);
    var ss = c.sharedStop;
    verdict("cpu-shared-read-stopped", !ss.w.ok && ss.w.msg === READ && !ss.a.ok && ss.a.msg === CUT && ss.u.ok && ss.next.ok && ss.next.v === REF.cpuA, ss);
    var ch = c.chain;
    verdict("cpu-unload-chained-action-waiting", ch.u1.ok && !ch.w.hung && !ch.u2.hung && !ch.u3.hung, { u1: ch.u1.ok, warm: ch.w.hung ? "HUNG (10 s)" : ch.w, u2: ch.u2.hung ? "HUNG (10 s)" : ch.u2, laterUnload: ch.u3.hung ? "HUNG (5 s)" : ch.u3 });
  }
  [["start-unload-reading-files", st1], ["start-unload-reading-weights", st2]].forEach(function (p) {
    var x = p[1];
    if (!x) return;
    verdict(p[0], x.fired && x.u && !x.u.hung && x.u.ok && x.st.held === 0 && x.n.bytes === 0 && x.st.weights === false && x.st.busy === false && x.st.model === "tiny-b.gguf" && x.unh.length === 0 && x.bad.length === 0, { fired: x.fired, u: x.u, st: x.st, alive: x.n.bytes, unh: x.unh, console: x.bad.slice(0, 3) });
  });
  if (st2) verdict("start-startup-after-unload", st2.startup.state !== "loaded" || st2.st.weights === true, { startup: st2.startup, weights: st2.st.weights });
  FIX.cases.forEach(function (x) { if (!seen[x.id]) verdict(x.id, false, "not run"); });
  console.log("ran in " + Math.round((Date.now() - t0) / 1000) + " s");
  if (fails) { console.log(fails + " ENGINE UNLOAD REVIEW CASE(S) FAILED"); process.exit(1); }
  console.log("ALL ENGINE UNLOAD REVIEW CASES PASS");
})();
