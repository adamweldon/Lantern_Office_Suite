// review_video_decode_1250.js -- a reviewer's own cases for "Video's decoder must not wait for ever" (order v1, 2026-12-08).
// Written by a reviewer who did not write VIDEO_DECODE_WATCH, from the contract only. Most cases are RIGHT behaviour that must
// not be disturbed (slow decoders, slow reads, queues, odd limits); the rest are decoders that stall or fail in many ways.
// The page is loaded three times in jsdom, as tests/video_decode_stall.js loads it:
//   new     - the page as it is (VIDEO_DECODE + VIDEO_DECODE_WATCH)
//   nowatch - the same page with VIDEO_DECODE_WATCH cut out (must behave as 1.24.49)
//   old     - the page with VIDEO_DECODE replaced by 1.24.49's module (kept in the fixture as old_module) and no watch
// A case with "sameAsOld" runs on all three and its trace (pictures, decoders configured, isConfigSupported asks, decoders made,
// chunks decoded) must be the same on each. Cases: tests/fixtures/review_video_decode_1250.json.
// After the review the lead changed the contract (a file is said at each move: to the processor, then to the video player) and
// settled the cases it withdrew, and one count that varies with timers, in tests/fixtures/review_video_decode_1250_settled.json:
// the cases stay as written, a settled case is checked against what is right now and its line says "(settled: ...)".
// Usage: node tests/review_video_decode_1250.js [inner html] [fixture json]      (RVD_ONLY=id1,id2 runs chosen cases)
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var FIX = process.argv[3] || path.join(ROOT, "tests", "fixtures", "review_video_decode_1250.json");
var fixture = JSON.parse(fs.readFileSync(FIX, "utf8"));
// cases the lead settled after the review (the contract changed, or a check varies with timers): tests/fixtures/review_video_decode_1250_settled.json
var SETTLED = {};
JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "review_video_decode_1250_settled.json"), "utf8")).cases.forEach(function (c) { if (c.review === "first") SETTLED[c.id] = c; });
var page = fs.readFileSync(SRC, "utf8");
function modOf(txt, name) { var m = txt.match(new RegExp("// MODULE: " + name + " - START\\n[\\s\\S]*?// MODULE: " + name + " - END")); return m ? m[0] : null; }
function scriptOf(txt) { var m = txt.match(/<script>\n([\s\S]*?)\n<\/script>/); return m ? m[1] : null; }
var watchMod = modOf(page, "VIDEO_DECODE_WATCH"), decMod = modOf(page, "VIDEO_DECODE");
if (!watchMod || !decMod) { console.log("FAIL the page has no VIDEO_DECODE_WATCH or VIDEO_DECODE module: " + SRC); console.log("VIDEO DECODE REVIEW: 1 CASE(S) FAILED"); process.exit(1); }
var PAGES = {
  "new": page,
  "nowatch": page.split(watchMod).join(""),
  "old": page.split(watchMod).join("").split(decMod).join(fixture.old_module)
};
var unhandled = 0;
process.on("unhandledRejection", function (e) { unhandled++; if (process.env.RVD_VERBOSE) console.log("  unhandled rejection: " + (e && e.message)); });
process.on("warning", function () {});
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }

// ---- one loaded page with its stand-ins ---------------------------------------------------------------------------
function Env(variant) {
  var E = this; E.variant = variant; E.timers = {}; E.tid = 0; E.status = []; E.el = { hang: false, seekMs: 5, zero: false };
  var vc = new VirtualConsole();
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "https://lantern.example.org/app/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = E.W = dom.window;
  w.fetch = function () { return Promise.reject(new TypeError("Failed to fetch")); };
  // the page's own timers are counted, so a timer left running after a request settles is seen
  var st = w.setTimeout, ct = w.clearTimeout, si = w.setInterval, ci = w.clearInterval;
  w.setTimeout = function (fn, ms) { var rec = { kind: "t", ms: +ms || 0, live: true, at: Date.now() }; var id = st.call(w, function () { rec.live = false; if (typeof fn === "function") fn.apply(null, []); }, ms); rec.id = id; E.timers[id] = rec; E.lastTimers && E.lastTimers.push(rec); return id; };
  w.clearTimeout = function (id) { if (E.timers[id]) E.timers[id].live = false; return ct.call(w, id); };
  w.setInterval = function (fn, ms) { var rec = { kind: "i", ms: +ms || 0, live: true, at: Date.now() }; var id = si.call(w, fn, ms); rec.id = id; E.timers[id] = rec; E.lastTimers && E.lastTimers.push(rec); return id; };
  w.clearInterval = function (id) { if (E.timers[id]) E.timers[id].live = false; return ci.call(w, id); };
  w.EncodedVideoChunk = function (o) { this.type = o.type; this.timestamp = o.timestamp; this.byteLength = o.data ? o.data.length : 0; };
  E.bitmaps = [];
  w.createImageBitmap = function (src, o) {
    var isV = !!(src && src.tagName === "VIDEO");
    var bm = { ts: isV ? null : src.timestamp, fromVideo: isV, width: o && o.resizeWidth ? o.resizeWidth : 320, height: o && o.resizeHeight ? o.resizeHeight : 240, closed: false, close: function () { this.closed = true; } };
    E.bitmaps.push(bm);
    var d = E.bitmapDelay || 0;
    return d && !isV ? new Promise(function (r) { setTimeout(function () { r(bm); }, d); }) : Promise.resolve(bm);
  };
  var noop = function () {};
  var ctx = new Proxy({}, { get: function (t, k) { if (k in t) return t[k]; return noop; }, set: function (t, k, v) { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function () { return ctx; };
  w.URL.createObjectURL = function () { return "blob:stand-in/" + Math.random(); };
  w.URL.revokeObjectURL = function () {};
  var MP = w.HTMLMediaElement.prototype, VP = w.HTMLVideoElement.prototype;
  Object.defineProperty(MP, "readyState", { configurable: true, get: function () { return E.el.zero ? 0 : 4; } });
  Object.defineProperty(MP, "duration", { configurable: true, get: function () { return 400; } });
  Object.defineProperty(VP, "videoWidth", { configurable: true, get: function () { return 320; } });
  Object.defineProperty(VP, "videoHeight", { configurable: true, get: function () { return 240; } });
  Object.defineProperty(MP, "currentTime", { configurable: true, get: function () { return this.__t || 0; },
    set: function (t) { var self = this; self.__t = t; E.seeks = (E.seeks || 0) + 1; if (!E.el.hang) setTimeout(function () { self.dispatchEvent(new w.Event("seeked")); }, E.el.seekMs); } });
  var srcD = Object.getOwnPropertyDescriptor(MP, "src");
  Object.defineProperty(MP, "src", { configurable: true, get: function () { return srcD.get.call(this); }, set: function (v) {
    srcD.set.call(this, v); var self = this; if (E.el.zero) setTimeout(function () { self.dispatchEvent(new w.Event("error")); }, 5); } });
  MP.load = noop; MP.play = function () { return Promise.resolve(); }; MP.pause = noop;
  var err = null;
  try { w.eval(scriptOf(PAGES[variant])); } catch (e) { err = String((e && e.message) || e); }
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  E.err = err; E.L = w.Lantern; E.V = E.L && E.L.video; E.D = E.V && E.V.dec; E.A = E.V && E.V.app;
  if (E.A && typeof E.A.status === "function") { var orig = E.A.status; E.A.status = function (t) { E.status.push(String(t)); return orig.apply(this, arguments); }; }
}

// ---- the stand-in decoder: a plan for each (codec, hardwareAcceleration) ------------------------------------------------
// plan: {supported: true|false|"hang"|"reject", supportedDelay, configureThrows, closeThrows, mode: "works"|"never"|"neverq0",
//        delay, firstDelay, delays:[...], burst:{n, pause}, stopAfter, errorAfter, reorder, hold, flush: "hang",
//        retryNever (a second decoder with the same setting never gives a picture)}
Env.prototype.install = function (spec) {
  var E = this, w = E.W, LOG = E.log = { configs: [], asked: [], instances: [], decoded: 0, frames: [] };
  E.spec = spec;
  function planOf(cfg) {
    var s = E.spec || {}, by = s.byCodec && s.byCodec[cfg.codec] ? s.byCodec[cfg.codec] : s;
    var p = cfg.hardwareAcceleration === "prefer-software" ? (by.sw || by.hw || {}) : (by.hw || {});
    return p;
  }
  function VD(init) { this.init = init; this.state = "unconfigured"; this.q = 0; this.p = null; this.busyUntil = 0; this.outs = 0; this.buf = []; this.frames = []; this.errored = false; LOG.instances.push(this); }
  VD.isConfigSupported = function (cfg) {
    LOG.asked.push(cfg.hardwareAcceleration);
    var p = planOf(cfg);
    if (p.supported === "hang") return new Promise(function () {});
    if (p.supported === "reject") return Promise.reject(new TypeError("stand-in: isConfigSupported failed"));
    var ans = { supported: p.supported !== false, config: cfg };
    return p.supportedDelay ? new Promise(function (r) { setTimeout(function () { r(ans); }, p.supportedDelay); }) : Promise.resolve(ans);
  };
  VD.prototype.configure = function (cfg) {
    if (this.state === "closed") throw new Error("InvalidStateError: closed");
    var p = planOf(cfg);
    if (p.configureThrows) throw new Error("stand-in configure failure for " + cfg.hardwareAcceleration);
    if (p.retryNever && LOG.configs.indexOf(cfg.hardwareAcceleration) >= 0) p = { mode: "never" };
    this.p = p; this.hw = cfg.hardwareAcceleration; this.state = "configured"; LOG.configs.push(cfg.hardwareAcceleration);
  };
  Object.defineProperty(VD.prototype, "decodeQueueSize", { get: function () { return this.q; } });
  VD.prototype._emit = function (ts) {
    var self = this, p = this.p, j = this.outs++;
    if (p.stopAfter != null && j >= p.stopAfter) return;
    if (p.errorAfter != null && j >= p.errorAfter) { if (!self.errored) { self.errored = true; setTimeout(function () { if (self.state !== "closed") self.init.error(new Error("EncodingError: stand-in decode error")); }, 1); } return; }
    var d = p.delays ? p.delays[j % p.delays.length] : (j === 0 && p.firstDelay != null ? p.firstDelay : (p.burst ? (j > 0 && j % p.burst.n === 0 ? p.burst.pause : (p.delay || 1)) : (p.delay || 1)));
    var now = Date.now(), at = Math.max(now, this.busyUntil) + d; this.busyUntil = at;
    setTimeout(function () {
      if (self.state === "closed") return;
      var f = { timestamp: ts, displayWidth: 320, displayHeight: 240, closed: false, dec: self, close: function () { this.closed = true; } };
      self.frames.push(f); LOG.frames.push(f);
      self.init.output(f);
    }, at - now);
  };
  VD.prototype.decode = function (chunk) {
    if (this.state !== "configured") throw new Error("InvalidStateError: " + this.state);
    LOG.decoded++;
    var self = this, p = this.p;
    if (p.mode === "never") { this.q++; return; }
    if (p.mode === "neverq0") { this.q++; setTimeout(function () { if (self.q > 0) self.q--; }, 1); return; }
    if (p.reorder || p.hold) {
      this.q++; setTimeout(function () { if (self.q > 0) self.q--; }, 1);
      this.buf.push(chunk.timestamp);
      if (p.reorder && this.buf.length >= p.reorder) { var g = this.buf.splice(0, this.buf.length).reverse(); g.forEach(function (t) { self._emit(t); }); }
      if (p.hold) while (this.buf.length > p.hold) this._emit(this.buf.shift());
      return;
    }
    this.q++;
    var before = this.outs; this._emit(chunk.timestamp);
    var delay = Math.max(0, this.busyUntil - Date.now());
    if (this.outs > before && (p.stopAfter == null || before < p.stopAfter) && (p.errorAfter == null || before < p.errorAfter)) setTimeout(function () { if (self.q > 0) self.q--; }, delay);
  };
  VD.prototype.flush = function () {
    var self = this, p = this.p || {};
    if (p.flush === "hang" || p.mode === "never" || p.mode === "neverq0" || (p.stopAfter != null && this.outs >= p.stopAfter)) return new Promise(function () {});
    var g = this.buf.splice(0, this.buf.length); if (p.reorder) g.reverse(); g.forEach(function (t) { self._emit(t); });
    return new Promise(function (r) { setTimeout(r, Math.max(0, self.busyUntil - Date.now()) + 3); });
  };
  VD.prototype.reset = function () { this.q = 0; };
  VD.prototype.close = function () { var was = this.state; this.state = "closed"; this.q = 0; if (this.p && this.p.closeThrows && was !== "closed") throw new Error("InvalidStateError: stand-in close failed"); };
  w.VideoDecoder = VD;
  return VD;
};

// a file: n pictures (25 fps), a sync picture every gop; reads take readMs (or readDelays in turn); readFail lists reads that fail
var RID = 0;
Env.prototype.makeRt = function (f) {
  var E = this, w = E.W, n = f.n || 100, gop = f.gop || 25, samples = [];
  for (var i = 0; i < n; i++) samples.push({ cts: i * 40, key: i % gop === 0, off: i * 100, size: 100 });
  RID++;
  var reads = 0, rt = { id: "rvd" + RID, info: { rotation: 0 }, file: new w.Blob([new w.Uint8Array(16)]),
    vTrack: { codec: f.codec || "avc1.64001f", width: 320, height: 240, timescale: 1000, start: 0, fps: 25, samples: samples },
    src: { read: function (off, len) {
      var k = reads++, b = new w.Uint8Array(len), ms = f.readDelays ? f.readDelays[Math.min(k, f.readDelays.length - 1)] : (f.readMs || 0);
      var bad = f.readFail && f.readFail.indexOf(k) >= 0;
      if (f.readFailSoftware && E.log && E.log.configs.indexOf("prefer-software") >= 0 && !rt.__failedOnce) { rt.__failedOnce = true; bad = true; }
      return new Promise(function (ok, no) { setTimeout(function () { if (bad) no(new Error("NotReadableError: the stick was read badly")); else ok(b); }, ms); });
    } } };
  if (f.name !== null) rt.name = f.name;
  return rt;
};
function ts(i) { return i * 40000; }
function at(i) { return i * 0.04 + 0.01; }
function limVal(s) {
  if (s.lspecial === "NaN") return NaN; if (s.lspecial === "Infinity") return Infinity; if (s.lspecial === "undefined") return undefined;
  if (s.lspecial === "null") return null; return s.lv;
}

// ---- run one case on one page ------------------------------------------------------------------------------------------
async function runCase(E, c) {
  var out = { results: {}, ms: {}, errs: [] }, files = {}, P = {}, limitAt = {};
  E.lastTimers = []; E.bitmaps = []; E.bitmapDelay = c.bitmapDelay || 0; E.el = { hang: !!(c.element && c.element.hang), seekMs: (c.element && c.element.seekMs) || 5, zero: !!(c.element && c.element.zero) };
  E.status.length = 0;
  var hasLimit = typeof E.D.limit === "function";
  if (hasLimit) E.D.limit(c.limit || 300);
  if (c.decoder === "absent") { delete E.W.VideoDecoder; E.log = { configs: [], asked: [], instances: [], decoded: 0, frames: [] }; }
  else E.install(c.decoder);
  var startU = unhandled;
  Object.keys(c.files || { A: {} }).forEach(function (k) { files[k] = E.makeRt((c.files || { A: { name: "a.mp4" } })[k]); });
  function track(tag, p) {
    var rec = P[tag] = { done: false, t0: Date.now() };
    if (!p || typeof p.then !== "function") { rec.done = true; rec.v = { threw: String(p) }; return; }
    p.then(function (v) { rec.done = true; rec.ms = Date.now() - rec.t0; rec.v = { img: v }; }, function (e) { rec.done = true; rec.ms = Date.now() - rec.t0; rec.v = { err: String((e && e.message) || e), stalled: !!(e && e.stalled) }; });
  }
  async function waitFor(tags, cap) {
    var a = Date.now();
    while (Date.now() - a < cap) { if (tags.every(function (t) { return P[t] && P[t].done; })) return; await sleep(10); }
  }
  for (var i = 0; i < c.steps.length; i++) {
    var s = c.steps[i], rt = files[s.on || "A"];
    if (s.f != null) { var p; try { p = E.D.frame(rt, s.sec != null ? s.sec : at(s.f), s.maxW === undefined ? 960 : s.maxW); } catch (e) { p = "threw " + e.message; } track(s.tag, p); }
    else if (s.wait != null) await sleep(s.wait);
    else if (s.await) await waitFor(s.await === "all" ? Object.keys(P) : [].concat(s.await), s.cap || 4000);
    else if (s.limit) { if (hasLimit) { out.limitSet = out.limitSet || []; out.limitSet.push(E.D.limit(limVal(s.limit))); } }
    else if (s.release) E.D.release(files[s.release]);
    else if (s.clearCache) E.D.clearCache();
    else if (s.plan) E.spec = s.plan;
    else if (s.removeDecoder) delete E.W.VideoDecoder;
    else if (s.newDecoder) { E.newClassFrom = E.log.instances.length; E.install(s.newDecoder); }
    else if (s.elementHang != null) E.el.hang = s.elementHang;
  }
  await waitFor(Object.keys(P), c.cap || 4000);
  await sleep(c.settleWait || 120);
  Object.keys(P).forEach(function (t) {
    var r = P[t], v = r.v;
    if (!r.done) out.results[t] = { pending: true };
    else if (v.threw) out.results[t] = { threw: v.threw };
    else if (v.err) out.results[t] = { err: v.err };
    else if (v.img && v.img.fromVideo) out.results[t] = { el: true };
    else if (v.img && v.img.ts != null) out.results[t] = { ts: v.img.ts / 40000 };
    else out.results[t] = { other: J(v.img) };
    out.ms[t] = r.ms;
  });
  var L = E.log || { configs: [], asked: [], instances: [], decoded: 0, frames: [] };
  out.configs = L.configs.slice(); out.asked = L.asked.slice(); out.instances = L.instances.length; out.decoded = L.decoded;
  out.mode = {}; out.said = {}; out.statusCount = {}; out.statusMsgs = {};
  Object.keys(files).forEach(function (k) {
    var rt = files[k];
    out.mode[k] = E.D.mode(rt);
    if (typeof E.D.said === "function") { try { out.said[k] = E.D.said(rt); } catch (e) { out.said[k] = { threw: e.message }; } }
    var nm = rt.name || "This video";
    out.statusMsgs[k] = E.status.filter(function (m) { return m.indexOf(nm) >= 0 && /decod|video player|graphics card/.test(m); });
    out.statusCount[k] = out.statusMsgs[k].length;
  });
  out.limitNow = hasLimit ? E.D.limit() : null;
  // what a stall leaves behind
  var liveT = E.lastTimers.filter(function (t) { return t.live && (t.kind === "i" || t.ms >= 100); });
  out.liveTimers = liveT.map(function (t) { return t.kind + t.ms; });
  out.picturesOpen = L.frames.filter(function (f) { return !f.closed; }).length;
  out.unclosedFrames = L.frames.filter(function (f) { return f.dec.state === "closed" && !f.closed; }).length;
  var delivered = Object.keys(P).map(function (t) { return P[t].v && P[t].v.img; });
  out.lostBitmaps = E.bitmaps.filter(function (b) { return !b.closed && delivered.indexOf(b) < 0; }).length;
  out.unhandled = unhandled - startU;
  out.openDecoders = L.instances.filter(function (d) { return d.state !== "closed"; }).length;
  if (c.decoder === "absent" || c.restoreDecoder) {}
  E.lastTimers = null;
  return out;
}

// ---- the checks ---------------------------------------------------------------------------------------------------------
function secondsOf(s) { var m = /for ([0-9.]+) seconds?/.exec(s); return m ? +m[1] : null; }
function sentenceOk(s, name, kind, lim) {
  if (typeof s !== "string" || !s) return "no sentence";
  if (s.indexOf(name) < 0) return "does not name " + name;
  if (!/\.$/.test(s) || (s.match(/\. [A-Z]/g) || []).length) return "not one sentence";
  if (/undefined|\[object|NaN|null/.test(s)) return "has undefined/NaN";
  if (kind === "software" && (!/processor/.test(s) || /video player/.test(s))) return "does not say the processor decodes it";
  if (kind === "element" && !/video player/.test(s)) return "does not say the video player shows it";
  var sec = secondsOf(s);
  if (sec == null || !(sec > 0) || Math.abs(sec - lim / 1000) > 0.051) return "says " + sec + " seconds where the limit was " + lim / 1000;
  return "";
}
function check(c, o, fileNames) {
  var x = c.expect || {}, bad = [], st = SETTLED[c.id], moves = st && st.settle && st.settle.moves || [];
  Object.keys(x.results || {}).forEach(function (t) {
    var want = x.results[t], got = o.results[t] || { missing: true };
    if (want.ts != null && got.ts !== want.ts) bad.push(t + ": wanted picture " + want.ts + ", got " + J(got));
    if (want.el && !got.el) bad.push(t + ": wanted a picture from the <video> element, got " + J(got));
    if (want.err && !(got.err && new RegExp(want.err).test(got.err))) bad.push(t + ": wanted an error /" + want.err + "/, got " + J(got));
    if (want.settled && got.pending) bad.push(t + ": never settled");
    if (want.picture && !(got.ts != null || got.el)) bad.push(t + ": wanted a picture, got " + J(got));
    if (want.minMs != null && !(o.ms[t] >= want.minMs)) bad.push(t + ": settled after " + o.ms[t] + " ms, before " + want.minMs);
    if (want.maxMs != null && !(o.ms[t] <= want.maxMs)) bad.push(t + ": settled after " + o.ms[t] + " ms, over " + want.maxMs);
  });
  if (x.configs && J(o.configs) !== J(x.configs)) bad.push("decoders configured " + J(o.configs) + ", wanted " + J(x.configs));
  if (x.asked && J(o.asked) !== J(x.asked)) bad.push("isConfigSupported asked " + J(o.asked) + ", wanted " + J(x.asked));
  if (x.noSoftware && o.configs.indexOf("prefer-software") >= 0) bad.push("a software decoder was made: " + J(o.configs));
  if (x.instances != null && o.instances !== x.instances) bad.push(o.instances + " decoders made, wanted " + x.instances);
  if (x.mode) Object.keys(x.mode).forEach(function (k) { if (o.mode[k] !== x.mode[k]) bad.push("mode(" + k + ") " + o.mode[k] + ", wanted " + x.mode[k]); });
  if (x.said) Object.keys(x.said).forEach(function (k) {
    var want = x.said[k], got = o.said[k];
    if (want === "") { if (got !== "") bad.push("said(" + k + ") should be \"\", is " + J(got)); if (o.statusCount[k]) bad.push(k + " was said " + o.statusCount[k] + " time(s) in the status line, should be none"); return; }
    var why = sentenceOk(got, fileNames[k], want, x.saidLimit || c.limit || 300);
    if (why) bad.push("said(" + k + "): " + why + ": " + J(got));
    if (moves.indexOf(k) >= 0) {
      // settled: said at each move -- first the processor, then the browser's own video player; each true, the second is said(rt)
      var ms = o.statusMsgs[k] || [], lim = x.saidLimit || c.limit || 300;
      if (ms.length !== 2) bad.push(k + " was said " + ms.length + " time(s) in the status line, wanted twice (settled: said at each move): " + J(ms));
      else {
        var w1 = sentenceOk(ms[0], fileNames[k], "software", lim), w2 = sentenceOk(ms[1], fileNames[k], "element", lim);
        if (w1) bad.push(k + "'s first sentence (the move to the processor): " + w1 + ": " + J(ms[0]));
        if (w2) bad.push(k + "'s second sentence (the move to the video player): " + w2 + ": " + J(ms[1]));
        if (got !== ms[1]) bad.push("said(" + k + ") is not the second sentence said: " + J(got));
      }
    } else if (o.statusCount[k] !== 1) bad.push(k + " was said " + o.statusCount[k] + " time(s) in the status line, wanted once");
  });
  if (x.saidNot) Object.keys(x.saidNot).forEach(function (k) { if (typeof o.said[k] === "string" && o.said[k] && new RegExp(x.saidNot[k]).test(o.said[k])) bad.push("said(" + k + ") is not true here: " + J(o.said[k])); });
  if (x.limitSet && J(o.limitSet) !== J(x.limitSet)) bad.push("limit(...) returned " + J(o.limitSet) + ", wanted " + J(x.limitSet));
  if (x.limitNow != null && o.limitNow !== x.limitNow) bad.push("limit() reads " + o.limitNow + ", wanted " + x.limitNow);
  if (!x.allowLiveTimers && o.liveTimers.length) bad.push("timers left running after every request settled: " + J(o.liveTimers));
  if (!x.allowUnclosedFrames && o.unclosedFrames) bad.push(o.unclosedFrames + " picture(s) of a closed decoder left unclosed");
  if (o.lostBitmaps) bad.push(o.lostBitmaps + " picture(s) made and neither handed over nor closed");
  if (o.unhandled) bad.push(o.unhandled + " unhandled promise rejection(s)");
  if (x.openDecodersMax != null && o.openDecoders > x.openDecodersMax) bad.push(o.openDecoders + " decoders left open");
  return bad;
}
function traceOf(o, c) {
  var t = { results: o.results, configs: o.configs, asked: o.asked, instances: o.instances, decoded: o.decoded }, st = c && SETTLED[c.id];
  if (st && st.settle && st.settle.notCounted) st.settle.notCounted.forEach(function (k) { delete t[k]; });   // settled: varies with timers
  return J(t);
}
// settled (T01 in the settled file): the comparison with 1.24.49. What it holds exactly: the pictures given for the requests, the
// kinds of decoder asked for and configured in their order (repeats of one kind run together), and no more pictures of a closed
// decoder left unclosed than 1.24.49 left. What the feed loop's timers move (chunks decoded, decoders made, so how often one kind
// was configured, and the pictures an open decoder still holds ahead of the last request) is held within MARGIN: over it is a fault.
var MARGIN = (function () { var m = { decoded: 6, instances: 1, liveOpen: 3 }; try { JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "review_video_decode_1250_settled.json"), "utf8")).cases.forEach(function (c) { if (c.id === "T01" && c.settle && c.settle.margin) m = c.settle.margin; if (c.id === "T02" && c.settle && c.settle.notCounted) m.notCounted = c.settle.notCounted; }); } catch (e) {} return m; })();
function runs(a) { return (a || []).filter(function (x, i) { return i === 0 || a[i - 1] !== x; }); }
function openOf(o) { return o.picturesOpen - o.unclosedFrames; }
function traceDiff(a, b, c) {
  // settled (T02): a count not counted in any case is said in the settled file, with the spread seen
  var st = c && SETTLED[c.id], nc = ((st && st.settle && st.settle.notCounted) || []).concat(MARGIN.notCounted || []), d = [];
  if (J(a.results) !== J(b.results)) d.push("pictures " + J(a.results) + " against " + J(b.results));
  if (J(runs(a.configs)) !== J(runs(b.configs))) d.push("decoders configured " + J(a.configs) + " against " + J(b.configs));
  if (J(runs(a.asked)) !== J(runs(b.asked))) d.push("isConfigSupported asked " + J(a.asked) + " against " + J(b.asked));
  if (a.unclosedFrames > b.unclosedFrames) d.push("pictures of a closed decoder left unclosed " + a.unclosedFrames + " against " + b.unclosedFrames);
  if (Math.abs(openOf(a) - openOf(b)) > MARGIN.liveOpen) d.push("pictures still held by an open decoder " + openOf(a) + " against " + openOf(b) + " (margin " + MARGIN.liveOpen + ")");
  // (T02) a request whose feed loop reaches its end flushes, and the next request makes a new decoder: at most one more a request after the first
  var mi = Math.max(MARGIN.instances, ((c && c.steps) || []).filter(function (s) { return s.f != null; }).length - 1);
  if (nc.indexOf("instances") < 0 && Math.abs(a.instances - b.instances) > mi) d.push("decoders made " + a.instances + " against " + b.instances + " (margin " + mi + ")");
  if (nc.indexOf("decoded") < 0 && Math.abs(a.decoded - b.decoded) > MARGIN.decoded) d.push("chunks decoded " + a.decoded + " against " + b.decoded + " (margin " + MARGIN.decoded + ")");
  return d.join("; ");
}

(async function main() {
  var t0 = Date.now(), envs = {}, fails = 0, ran = 1, only = process.env.RVD_ONLY ? process.env.RVD_ONLY.split(",") : null, report = [];
  ["new", "nowatch", "old"].forEach(function (v) {
    envs[v] = new Env(v);
    if (envs[v].err || !envs[v].D) { console.log("FAIL the " + v + " page did not load: " + envs[v].err); process.exit(1); }
  });
  var E = envs["new"];
  // the exports, before any case
  var ex = [];
  if (typeof E.D.limit !== "function") ex.push("Lantern.video.dec.limit is missing");
  if (typeof E.D.said !== "function") ex.push("Lantern.video.dec.said is missing");
  if (typeof E.V.decWatch !== "object") ex.push("Lantern.video.decWatch is missing");
  console.log((ex.length ? "FAIL" : "pass") + " exports" + (ex.length ? ": " + ex.join("; ") : ""));
  if (ex.length) fails++;
  for (var i = 0; i < fixture.cases.length; i++) {
    var c = fixture.cases[i];
    if (only && only.indexOf(c.id) < 0) continue;
    var bad = [], o; ran++;
    try {
      if (c.api) bad = apiCase(c, envs);
      else {
        o = await runCase(E, c);
        var names = {}; Object.keys(c.files || { A: {} }).forEach(function (k) { var f = (c.files || {})[k] || {}; names[k] = f.name || "This video"; });
        bad = check(c, o, names);
        if (c.sameAsOld) {
          var oo = await runCase(envs.old, c), on = await runCase(envs.nowatch, c);
          var dn = traceDiff(on, oo, c), dw = c.sameAsOld === "all" ? traceDiff(o, oo, c) : "";
          if (dn) bad.push("without the watch it differs from 1.24.49: " + dn);
          if (dw) bad.push("with the watch it differs from 1.24.49: " + dw);
        }
      }
    } catch (e) { bad.push("the case itself stopped: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e)); }
    if (bad.length) fails++;
    var stl = SETTLED[c.id] ? " (settled: " + SETTLED[c.id].why.split(".")[0] + ")" : "";
    console.log((bad.length ? "FAIL " : "pass ") + c.id + " " + c.title + stl + (bad.length ? "\n     " + bad.join("\n     ") : ""));
    report.push({ id: c.id, ok: !bad.length, bad: bad, got: o ? { results: o.results, ms: o.ms, configs: o.configs, asked: o.asked, mode: o.mode, said: o.said, statusCount: o.statusCount } : null });
  }
  if (process.env.RVD_REPORT) fs.writeFileSync(process.env.RVD_REPORT, J(report));
  console.log("Video decode review: " + (ran - fails) + " passed, " + fails + " failed; " + Math.round((Date.now() - t0) / 1000) + " s; " + path.relative(ROOT, SRC));
  console.log(fails ? "VIDEO DECODE REVIEW: " + fails + " CASE(S) FAILED" : "ALL VIDEO DECODE REVIEW CASES PASS");
  process.exit(fails ? 1 : 0);
})();

// cases that only call limit() and said()
function apiCase(c, envs) {
  var D = envs["new"].D, bad = [];
  if (c.api === "limit") {
    D.limit(c.before);
    var got = D.limit(limVal(c.arg)), now = D.limit();
    if (got !== c.expect.returns && !(isNaN(got) && c.expect.returns === "NaN")) bad.push("limit(" + J(c.arg) + ") returned " + J(got) + ", wanted " + J(c.expect.returns));
    if (now !== c.expect.after) bad.push("limit() then reads " + J(now) + ", wanted " + J(c.expect.after));
    D.limit(300);
  } else if (c.api === "said") {
    c.args.forEach(function (a) {
      var v; try { v = D.said(a === "undefined" ? undefined : a); } catch (e) { v = { threw: e.message }; }
      if (v !== "") bad.push("said(" + J(a) + ") gave " + J(v) + ", wanted \"\"");
    });
  } else if (c.api === "nowatch-exports") {
    var k = Object.keys(envs.nowatch.D).sort(), ko = Object.keys(envs.old.D).sort();
    if (J(k) !== J(ko)) bad.push("without the watch Lantern.video.dec has " + J(k) + ", 1.24.49 had " + J(ko));
  }
  return bad;
}
