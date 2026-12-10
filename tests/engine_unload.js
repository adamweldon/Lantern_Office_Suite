// engine_unload.js -- (1.24.52, order u1) the built-in engine gives the graphics card back when it unloads.
// Adam, 2026-12-09, on 1.24.51 (RTX A5000 Laptop, 16 GB): with the AI set aside for Video the card's
// dedicated memory stayed at 15.3 of 16.0 GB. This test runs the page in Chromium (WebGPU on a software GPU,
// the args of foreman.config.json), counts every GPUBuffer and GPUTexture the page makes and destroys and every
// GPUDevice it asks for and destroys (wrapped before the page's scripts run), loads the foreman probe's tiny
// Qwen3.5 model through Lantern.llm, asks one question, unloads, and holds the engine to the contract:
//   - after unload() resolves: no buffer or texture made since the load is still alive (destroy() called on
//     each, or its device destroyed), the device that held the model is destroyed (a new, empty one may be
//     taken at once), Lantern.llm.state().held === 0 and state().freed is { bytes: what was alive, device: true };
//     the engine stays the one Lantern.ai resolves to;
//   - while loaded, state().held is the bytes of GPU buffers alive on the engine's device (> 0);
//   - a model asked again afterwards answers on a new device;
//   - unload while the weights are being read, and unload while a reply is being written, end in the same
//     clean state (unload is never refused as busy) and a question after it is answered;
//   - no WebGPU validation message about destroyed buffers in the console.
// Takes about 60 to 150 seconds here (two processors). Usage: node tests/engine_unload.js [page.html]
// SKIP (and pass) only where there is no Playwright; that is said.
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
if (!pw) { console.log("SKIP  no Playwright on this machine: the engine was not run"); console.log("ALL ENGINE UNLOAD CHECKS PASS (skipped)"); process.exit(0); }
var cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "foreman.config.json"), "utf8"));
var probeSrc = fs.readFileSync(path.join(ROOT, "foreman.probe.js"), "utf8");
var TINY = (/const TINY_B64 = '([^']*)'/.exec(probeSrc) || [])[1];
if (!TINY) { console.log("FAIL  the probe's tiny model was not found in foreman.probe.js"); console.log("1 ENGINE UNLOAD CHECK(S) FAILED"); process.exit(1); }

// wrapped before any script of the page runs: what is made, what is destroyed, on which device
var COUNT = "(" + function () {
  var W = window.__gpuCount = { buffers: 0, bytes: 0, destroyed: 0, textures: 0, texDestroyed: 0, devices: 0, devDestroyed: 0 };
  var live = window.__gpuLive = new Map(), tex = window.__gpuTex = new Map(), devs = window.__gpuDevs = new Set();
  if (!window.GPUDevice || !window.GPUBuffer || !window.GPUAdapter) return;
  var cb = GPUDevice.prototype.createBuffer;
  GPUDevice.prototype.createBuffer = function (d) { var b = cb.call(this, d); W.buffers++; W.bytes += b.size; live.set(b, this); return b; };
  var bd = GPUBuffer.prototype.destroy;
  GPUBuffer.prototype.destroy = function () { if (live.delete(this)) W.destroyed++; return bd.call(this); };
  var ct = GPUDevice.prototype.createTexture;
  GPUDevice.prototype.createTexture = function (d) { var t = ct.call(this, d); W.textures++; tex.set(t, this); return t; };
  if (window.GPUTexture) { var td = GPUTexture.prototype.destroy; GPUTexture.prototype.destroy = function () { if (tex.delete(this)) W.texDestroyed++; return td.call(this); }; }
  var rd = GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice = function (d) { return rd.call(this, d).then(function (dev) { W.devices++; devs.add(dev); return dev; }); };
  var dd = GPUDevice.prototype.destroy;
  GPUDevice.prototype.destroy = function () { if (devs.delete(this)) W.devDestroyed++; return dd.call(this); };
  // what is alive: buffers whose destroy() was not called and whose device was not destroyed
  window.__gpuNow = function () {
    var n = 0, b = 0, t = 0;
    live.forEach(function (dev, buf) { if (devs.has(dev)) { n++; b += buf.size; } });
    tex.forEach(function (dev) { if (devs.has(dev)) t++; });
    return { aliveBuffers: n, aliveBytes: b, aliveTextures: t, liveDevices: devs.size, made: W.buffers, destroyed: W.destroyed, devices: W.devices, devDestroyed: W.devDestroyed };
  };
} + ")();";

var fails = 0, passes = 0;
function ok(name, cond, info) {
  if (cond) { passes++; console.log("PASS  " + name); }
  else { fails++; console.log("FAIL  " + name + (info === undefined ? "" : "  -- got: " + JSON.stringify(info).slice(0, 600))); }
}

(async function () {
  var t0 = Date.now();
  var browser = await pw.chromium.launch({ args: (cfg.smoke && cfg.smoke.args) || [] });
  var bad = [];
  try {
    var page = await browser.newPage();
    page.on("console", function (m) { var t = m.text(); if (/destroyed|Destroyed|is invalid|Invalid Buffer|lost/i.test(t) && /WebGPU|GPU|Buffer|device/i.test(t)) bad.push(t.slice(0, 200)); });
    page.on("pageerror", function (e) { bad.push("uncaught: " + String(e.message).slice(0, 200)); });
    await page.addInitScript(COUNT);
    await page.goto(url.pathToFileURL(PAGE).href + "?engine=builtin", { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(function () { return !!(window.Lantern && window.Lantern.llm && window.Lantern.ai && window.Lantern.ai.engines && window.Lantern.ai.engines.webgpu); }, null, { timeout: 120000 });
    var r = await page.evaluate(async function (b64) {
      var L = window.Lantern, M = L.llm, AI = L.ai, out = {};
      var sleep = function (ms) { return new Promise(function (res) { setTimeout(res, ms); }); };
      var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      var tiny = function () { return new File([u], "tiny-qwen.gguf"); };
      var settle = function (p) { return Promise.resolve(p).then(function (v) { return { ok: true, v: typeof v === "string" ? v.slice(0, 40) : v === undefined ? null : typeof v }; }, function (e) { return { ok: false, msg: String((e && e.message) || e).slice(0, 160), name: e && e.name }; }); };
      var ask = function (n, onText) { return AI.complete([{ role: "user", content: "Hello! How are you today?" }], { max_tokens: n || 8, noGuard: true, onText: onText }); };
      var st = function () { var x = M.state(); return { held: x.held, freed: x.freed, weights: x.weights, busy: x.busy, gpu: x.gpu, model: x.model }; };
      for (var k = 0; k < 100 && !(M.state().gpu); k++) await sleep(100);
      AI.setChoice("webgpu");
      L.store.set("ai.webgpu.preload", true);
      out.start = window.__gpuNow();
      // 1. load, one question, unload
      await M.loadFiles([tiny()]);
      var a1 = await settle(ask(8));
      out.answer1 = { ok: a1.ok, engine: AI.last && AI.last.engine, msg: a1.msg };
      out.loaded = window.__gpuNow(); out.loadedState = st();
      var un = await settle(M.unload());
      out.unload1 = un; await sleep(300);
      out.after = window.__gpuNow(); out.afterState = st();
      out.resolveAfter = AI.resolve(); out.availableAfter = AI.engines.webgpu.available();
      // 2. unload while the weights are being read (the model read again from the start, preload on)
      var w = settle(M.warm());
      for (var j = 0; j < 400 && window.__gpuNow().made === out.after.made; j++) await sleep(5);   // reading has begun: its first buffer
      out.readingSeen = window.__gpuNow().made > out.after.made;
      var u3 = await settle(M.unload());
      out.unloadReading = u3; out.warmEnd = await w; await sleep(500);
      out.afterReading = window.__gpuNow(); out.afterReadingState = st();
      // 3. asked again: on a new device; and unload while that reply is being written
      var chunks = 0, a4 = settle(ask(400, function () { chunks++; }));
      for (var q = 0; q < 3000 && chunks === 0; q++) await sleep(20);
      out.again = window.__gpuNow(); out.againState = st();
      out.chunksAtUnload = chunks;
      var u4 = await settle(M.unload());
      out.unloadAnswering = u4; out.answerEnd = await a4; await sleep(500);
      out.afterAnswering = window.__gpuNow(); out.afterAnsweringState = st();
      // 4. and after all that, an answer, then the last unload
      var a5 = await settle(ask(8));
      out.answer5 = { ok: a5.ok, engine: AI.last && AI.last.engine, msg: a5.msg };
      await settle(M.unload()); await sleep(300);
      out.end = window.__gpuNow(); out.endState = st();
      return out;
    }, TINY);
    if (process.env.ENGINE_UNLOAD_VERBOSE) console.log(JSON.stringify(r, null, 1));
    console.log("measured: loaded " + r.loaded.aliveBuffers + " buffers, " + r.loaded.aliveBytes + " bytes alive on " + r.loaded.liveDevices + " device(s); after unload " + r.after.aliveBuffers + " buffers, " + r.after.aliveBytes + " bytes, " + r.after.liveDevices + " device(s) alive, state().held " + JSON.stringify(r.afterState.held));
    ok("the tiny model answers on the built-in engine", r.answer1.ok && r.answer1.engine === "webgpu", r.answer1);
    ok("while loaded, state().held is a number of bytes > 0", typeof r.loadedState.held === "number" && r.loadedState.held > 0, r.loadedState);
    ok("while loaded, state().held is the bytes of the engine's buffers alive (as counted)", r.loadedState.held === r.loaded.aliveBytes, { held: r.loadedState.held, counted: r.loaded.aliveBytes });
    ok("unload() resolves", r.unload1.ok, r.unload1);
    ok("after unload, no buffer is alive on a live device", r.after.aliveBuffers === 0 && r.after.aliveBytes === 0, r.after);
    ok("after unload, no texture is alive", r.after.aliveTextures === 0, r.after);
    ok("after unload, the device that held the model is destroyed (at most a new, empty one is alive)", r.after.devDestroyed === r.loaded.devDestroyed + 1 && r.after.liveDevices <= 1, r.after);
    ok("after unload, state().held === 0", r.afterState.held === 0, r.afterState);
    ok("after unload, state().freed says the bytes handed back and that the device went with them", !!r.afterState.freed && r.afterState.freed.bytes === r.loaded.aliveBytes && r.afterState.freed.device === true, { freed: r.afterState.freed, alive: r.loaded.aliveBytes });
    ok("after unload, the built-in engine is still the one chosen and available", r.resolveAfter === "webgpu" && r.availableAfter === true && r.afterState.gpu === true, { resolve: r.resolveAfter, available: r.availableAfter, gpu: r.afterState.gpu });
    ok("the weights were being read when unload was asked (the test saw it)", r.readingSeen, r.readingSeen);
    ok("unload while the weights are read is not refused", r.unloadReading.ok, r.unloadReading);
    ok("unload while reading: the read ends (resolved or stopped with a reason)", r.warmEnd && (r.warmEnd.ok || (r.warmEnd.msg || "").length > 0), r.warmEnd);
    ok("unload while reading: nothing alive, held 0, weights false", r.afterReading.aliveBytes === 0 && r.afterReading.devDestroyed > r.after.devDestroyed && r.afterReadingState.held === 0 && r.afterReadingState.weights === false && r.afterReadingState.busy === false, { now: r.afterReading, state: r.afterReadingState });
    ok("asked again after unload: on a new device, held > 0 again", r.again.devices > r.loaded.devices && r.againState.held > 0, { again: r.again, state: r.againState });
    ok("a reply was being written when unload was asked (the test saw a chunk)", r.chunksAtUnload > 0, r.chunksAtUnload);
    ok("unload while answering is not refused", r.unloadAnswering.ok, r.unloadAnswering);
    ok("unload while answering: the reply is stopped with a reason, never handed over as an answer", r.answerEnd && !r.answerEnd.ok && (r.answerEnd.msg || "").length > 0, r.answerEnd);
    ok("unload while answering: nothing alive, held 0", r.afterAnswering.aliveBytes === 0 && r.afterAnswering.devDestroyed > r.afterReading.devDestroyed && r.afterAnsweringState.held === 0, { now: r.afterAnswering, state: r.afterAnsweringState });
    ok("after both, a question is answered on the built-in engine", r.answer5.ok && r.answer5.engine === "webgpu", r.answer5);
    ok("at the end, nothing alive", r.end.aliveBytes === 0 && r.end.liveDevices <= 1 && r.endState.held === 0, { now: r.end, state: r.endState });
    ok("no WebGPU message about a destroyed or invalid buffer, no uncaught error", bad.length === 0, bad.slice(0, 5));
  } catch (e) {
    ok("the run finished", false, String((e && e.stack) || e).slice(0, 500));
  } finally { await browser.close(); }
  console.log("ran in " + Math.round((Date.now() - t0) / 1000) + " s");
  if (fails) { console.log(fails + " ENGINE UNLOAD CHECK(S) FAILED"); process.exit(1); }
  console.log("ALL ENGINE UNLOAD CHECKS PASS");
})();
