// review_video_progress_1251.js -- a reviewer's cases for order c1 of 1.24.51 (VIDEO_DECODE closes the pictures before the
// wanted one as they come out; VIDEO_DECODE_WATCH counts a coded picture taken as progress; the words name no graphics card).
// Written by a reviewer who did not write the change. Cases: tests/fixtures/review_video_progress_1251.json.
// The page's classic script runs in jsdom with stand-ins: a VideoDecoder that reorders B-frames into show order, may hold
// only a pool of pictures the page has not closed, and takes coded pictures in one at a time ("serial") or all at once
// ("eager"); EncodedVideoChunk; createImageBitmap (which refuses a closed picture, as a browser does); the <video> element.
// "base" in a case is what 1.24.50 did with the same requests (recorded with RV_RECORD=<file> on 1.24.50's modules).
// Usage (from the repository root): node tests/review_video_progress_1251.js [inner html]     RV_VERBOSE=1 prints each check
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var CASES = JSON.parse(fs.readFileSync(process.env.RV_CASES || path.join(ROOT, "tests", "fixtures", "review_video_progress_1251.json"), "utf8"));
var RECORD = process.env.RV_RECORD || "";
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
if (!JSM) { console.log("FAIL no classic <script> in " + SRC); process.exit(1); }
var JS_FULL = JSM[1];
// the same page without VIDEO_DECODE_WATCH (the module dropped, as the rules allow)
var JS_NOWATCH = JS_FULL.replace(/\/\/ MODULE: VIDEO_DECODE_WATCH - START[\s\S]*?\/\/ MODULE: VIDEO_DECODE_WATCH - END/, "");
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var UNHANDLED = 0;
process.on("unhandledRejection", function () { UNHANDLED++; });

// ---------------------------------------------------------------------------------------------------- a page
function Page(js) {
  var self = this;
  var vc = new VirtualConsole();
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "https://lantern.example.org/app/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var W = this.W = dom.window;
  W.fetch = function () { return Promise.reject(new TypeError("Failed to fetch")); };
  this.EL = { seeks: 0 };
  this.prepare();
  this.err = null;
  try { W.eval(js); } catch (e) { this.err = String((e && e.message) || e); }
  var ev = W.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); W.document.dispatchEvent(ev);
  this.SHIFT = 0;
  var DN = W.Date.now; W.Date.now = function () { return DN.call(W.Date) + self.SHIFT; };
  // live intervals and timeouts made by the page
  var live = this.live = {}, si = W.setInterval, ci = W.clearInterval;
  W.setInterval = function (f, ms) { var id = si.call(W, f, ms); live[id] = 1; return id; };
  W.clearInterval = function (id) { delete live[id]; return ci.call(W, id); };
  this.L = W.Lantern; this.V = this.L && this.L.video; this.D = this.V && this.V.dec; this.A = this.V && this.V.app;
  this.STATUS = [];
  if (this.A && this.A.on) this.A.on(function (what) { if (what === "status" && self.A.msg) self.STATUS.push(String(self.A.msg)); });
}
Page.prototype.prepare = function () {
  var W = this.W, EL = this.EL, page = this;
  W.EncodedVideoChunk = function (o) { this.type = o.type; this.timestamp = o.timestamp; this.byteLength = o.data ? o.data.length : 0; };
  W.createImageBitmap = function (src, o) {
    var isV = !!(src && src.tagName === "VIDEO");
    if (src && src.__frame && src.closed) { page.LOG && page.LOG.drawClosed++; return Promise.reject(new Error("InvalidStateError: the image source is detached")); }
    return Promise.resolve({ ts: isV ? null : src.timestamp, fromVideo: isV, close: function () {} });
  };
  var noop = function () {};
  var ctx = new Proxy({}, { get: function (t, k) { if (k in t) return t[k]; return noop; }, set: function (t, k, v) { t[k] = v; return true; } });
  W.HTMLCanvasElement.prototype.getContext = function () { return ctx; };
  W.URL.createObjectURL = function () { return "blob:stand-in/x"; };
  W.URL.revokeObjectURL = function () {};
  var MP = W.HTMLMediaElement.prototype, VP = W.HTMLVideoElement.prototype;
  Object.defineProperty(MP, "readyState", { configurable: true, get: function () { return 4; } });
  Object.defineProperty(MP, "duration", { configurable: true, get: function () { return 600; } });
  Object.defineProperty(VP, "videoWidth", { configurable: true, get: function () { return 320; } });
  Object.defineProperty(VP, "videoHeight", { configurable: true, get: function () { return 240; } });
  Object.defineProperty(MP, "currentTime", { configurable: true, get: function () { return this.__t || 0; },
    set: function (t) { var s = this; s.__t = t; EL.seeks++; setTimeout(function () { s.dispatchEvent(new W.Event("seeked")); }, 5); } });
  MP.load = noop; MP.play = function () { return Promise.resolve(); }; MP.pause = noop;
};
// the stand-in decoder. plans: {hw: opts} by hardwareAcceleration, or "*" ; opts may be a list by instance number (per hw)
Page.prototype.installDecoder = function (plans) {
  var page = this, LOG = page.LOG = { configs: [], instances: [], fed: 0, given: 0, closed: 0, dbl: 0, drawClosed: 0, maxOpen: 0, open: 0 };
  var byHw = {};
  function planFor(hw) {
    var p = plans[hw] || plans["*"] || { mode: "works" };
    if (Array.isArray(p)) { byHw[hw] = (byHw[hw] || 0) + 1; return p[Math.min(byHw[hw], p.length) - 1]; }
    return p;
  }
  function VD(init) { this.init = init; this.state = "unconfigured"; this.q = 0; this.pending = []; this.buf = []; this.busy = false; this.outs = 0; this.held = 0; LOG.instances.push(this); }
  VD.isConfigSupported = function (cfg) {
    var p = plans[cfg.hardwareAcceleration] || plans["*"] || {};
    if (Array.isArray(p)) p = p[0];
    if (p.supported === false) return Promise.resolve({ supported: false, config: cfg });
    return Promise.resolve({ supported: true, config: cfg });
  };
  VD.prototype.configure = function (cfg) {
    var p = planFor(cfg.hardwareAcceleration);
    if (p.configureThrows) throw new Error("NotSupportedError: cannot configure");
    this.p = p; this.depth = p.depth || 0; this.state = "configured"; LOG.configs.push(cfg.hardwareAcceleration);
  };
  Object.defineProperty(VD.prototype, "decodeQueueSize", { get: function () {
    var k = this.p && this.p.qsize;
    if (k === "undefined") return undefined;
    if (k === "nan") return NaN;
    return this.q;
  } });
  VD.prototype.decode = function (chunk) {
    if (this.state !== "configured") throw new Error("InvalidStateError: " + this.state);
    LOG.fed++; this.q++;
    var self = this, p = this.p;
    this.pending.push(chunk);
    if (p.mode === "hold") return;                                   // takes nothing, gives nothing
    if (p.mode === "swallow") { setTimeout(function () { if (self.q > 0) self.q--; self.pending.shift(); }, 1); return; }
    if (p.mode === "trickle") { if (!self.tr) self.tr = setInterval(function () { if (self.state === "closed") { clearInterval(self.tr); return; } if (self.q > 0) { self.q--; self.pending.shift(); } }, p.every); return; }
    if (p.intake === "eager") setTimeout(function () { if (self.q > 0) self.q--; }, 1);
    this.pump();
  };
  VD.prototype.pump = function () {
    var self = this, p = this.p;
    if (this.busy || this.state === "closed" || !this.pending.length) return;
    if (this.held + this.buf.length >= (p.pool || 1e9)) return;     // the decoder's pool of pictures is full
    this.busy = true;
    var c = this.pending.shift();
    if (p.intake !== "eager") this.q--;                              // a coded picture taken in
    var n = this.outs + this.buf.length, d = n === 0 && p.firstDelay != null ? p.firstDelay : (p.delay || 1);
    if (p.burst && n > 0 && n % p.burst.every === 0) d = p.burst.gap;
    setTimeout(function () {
      self.busy = false;
      if (self.state === "closed") return;
      self.buf.push(c.timestamp); self.emit(false); self.pump();
    }, d);
  };
  VD.prototype.emit = function (all) {
    var self = this;
    this.buf.sort(function (a, b) { return a - b; });
    while (this.buf.length > (all ? 0 : this.depth)) {
      var ts = this.buf.shift(); this.outs++; this.held++; LOG.given++; LOG.open++; LOG.maxOpen = Math.max(LOG.maxOpen, LOG.open);
      var f = { __frame: true, timestamp: ts, displayWidth: 320, displayHeight: 240, closed: false,
        close: function () { if (this.closed) { LOG.dbl++; return; } this.closed = true; LOG.closed++; LOG.open--; self.held--; setTimeout(function () { self.pump(); }, 0); } };
      this.init.output(f);
    }
  };
  VD.prototype.flush = function () {
    var self = this, p = this.p;
    if (p.mode === "hold" || p.mode === "swallow" || p.mode === "trickle" || p.flushHang) return new Promise(function () {});
    return new Promise(function (ok) {
      (function wait() {
        if (self.state === "closed") return ok();
        if (self.pending.length || self.busy) return setTimeout(wait, 2);
        setTimeout(function () { if (self.state !== "closed") self.emit(true); ok(); }, p.flushMs || 1);
      })();
    });
  };
  VD.prototype.reset = function () { this.q = 0; this.pending = []; this.buf = []; };
  VD.prototype.close = function () { this.state = "closed"; this.q = 0; this.pending = []; this.buf = []; if (this.tr) clearInterval(this.tr); };
  this.W.VideoDecoder = VD;
};

// ---------------------------------------------------------------------------------------------------- a file
var RID = 0;
// f: {n, gop, bf, fps, timescale, start (s), vfr: [durations in s, repeated], gapAt, gapS, readMs}
function makeFile(page, f) {
  var n = f.n || 120, gop = f.gop || 30, bf = f.bf || 0, fps = f.fps || 25, tsc = f.timescale || 90000;
  var pts = [], t = 0;
  for (var i = 0; i < n; i++) {
    pts.push(t);
    var dur = f.vfr ? f.vfr[i % f.vfr.length] : 1 / fps;
    if (f.gapAt === i + 1) dur += f.gapS;
    t += dur;
  }
  var cts = pts.map(function (x) { return Math.round(x * tsc); });
  // decode order: per GOP, the sync picture, then each anchor followed by the B-frames before it
  var order = [];
  for (var g = 0; g < n; g += gop) {
    var end = Math.min(n, g + gop); order.push(g);
    var a = g;
    while (a < end - 1) { var nx = Math.min(end - 1, a + bf + 1); order.push(nx); for (var b = a + 1; b < nx; b++) order.push(b); a = nx; }
  }
  var samples = order.map(function (si, k) { return { cts: cts[si], key: si % gop === 0, off: k * 100, size: 100 }; });
  RID++;
  var W = page.W, readMs = f.readMs || 0;
  var rt = { id: "rv51_" + RID, name: f.name === null ? undefined : (f.name || "file" + RID + ".mp4"), info: { rotation: 0 }, file: new W.Blob([new W.Uint8Array(4)]),
    vTrack: { codec: "avc1.64001f", width: 320, height: 240, timescale: tsc, start: f.start || 0, fps: fps, samples: samples },
    src: { read: function (off, len) { var bb = new W.Uint8Array(len); return readMs ? new Promise(function (r) { setTimeout(function () { r(bb); }, readMs); }) : Promise.resolve(bb); } } };
  if (f.name === null) delete rt.name;
  rt.__pts = cts.map(function (c) { return c / tsc + (f.start || 0); });     // show order, seconds
  rt.__us = rt.__pts.map(function (p) { return Math.round(p * 1e6); });
  return rt;
}
// the time asked for a picture: halfway to the next (or exactly its time with "exact")
function timeOf(rt, i, exact) {
  var p = rt.__pts;
  if (exact) return p[i];
  return i + 1 < p.length ? (p[i] + p[i + 1]) / 2 : p[i] + 0.01;
}
function expectedAt(rt, s) { var p = rt.__pts, k = 0; for (var i = 0; i < p.length; i++) if (p[i] <= s + 1e-9) k = i; return k; }

// ---------------------------------------------------------------------------------------------------- one case
async function settle(p, cap) {
  var a = Date.now(), out = null;
  if (!p || typeof p.then !== "function") return { ok: false, message: "not a promise", ms: 0 };
  p.then(function (v) { out = { ok: true, value: v }; }, function (e) { out = { ok: false, message: String((e && e.message) || e) }; });
  while (!out && Date.now() - a < cap) await sleep(5);
  if (!out) return { ok: null, ms: Date.now() - a };
  out.ms = Date.now() - a; return out;
}
async function runCase(page, c) {
  var D = page.D, LIM = c.limit || 400;
  if (D.limit) D.limit(LIM);
  page.STATUS.length = 0; page.SHIFT = 0;
  page.installDecoder(c.dec || { "*": { mode: "works" } });
  var rt = makeFile(page, c.file || {});
  var res = [], cap = c.cap || 8000, liveBefore = Object.keys(page.live).length;
  async function one(st) {
    var s = st.t !== undefined ? st.t : timeOf(rt, st.i, st.exact), want = st.expect !== undefined ? st.expect : expectedAt(rt, s);
    var p; try { p = D.frame(rt, s, st.w === undefined ? 960 : st.w); } catch (e) { p = Promise.reject(e); }
    if (st.shiftAfter) { await sleep(st.shiftAfter[0]); page.SHIFT += st.shiftAfter[1]; }
    var r = await settle(p, cap);
    var got = r.ok === true ? (r.value && r.value.fromVideo ? "element" : (r.value ? r.value.ts : null)) : (r.ok === null ? "unsettled" : "error: " + r.message);
    return { want: rt.__us[want], got: got, ms: r.ms };
  }
  for (var k = 0; k < (c.steps || []).length; k++) {
    var st = c.steps[k];
    if (st.wait) { await sleep(st.wait); continue; }
    if (st.release) { D.release(rt); continue; }
    if (st.clear) { D.clearCache(); continue; }
    if (st.limit) { D.limit(st.limit); continue; }
    if (st.par) { var ps = st.par.map(function (x) { return one(x); }); var rs = await Promise.all(ps); rs.forEach(function (x) { res.push(x); }); continue; }
    res.push(await one(st));
  }
  await sleep(c.after || 60);
  var L = page.LOG;
  var m = {
    pics: res.map(function (x) { return x.got; }), wants: res.map(function (x) { return x.want; }), ms: res.map(function (x) { return x.ms; }),
    fed: L.fed, decoders: L.instances.length, configs: L.configs.slice(), maxOpen: L.maxOpen, given: L.given, closed: L.closed, dbl: L.dbl,
    drawClosed: L.drawClosed, openNow: L.open, mode: D.mode(rt), said: D.said ? D.said(rt) : null, status: page.STATUS.slice(),
    liveTimers: Object.keys(page.live).length - liveBefore
  };
  // release and count what is still open
  D.release(rt); await sleep(20); m.openAfterRelease = L.open;
  Object.keys(page.live).forEach(function (id) { page.W.clearInterval(+id); });
  return m;
}

// ---------------------------------------------------------------------------------------------------- the checks
var CHECK = {
  // every request was answered with its own picture by WebCodecs
  exact: function (m) { return m.pics.every(function (g, i) { return g === m.wants[i]; }); },
  // the same pictures as 1.24.50 gave
  sameAsBase: function (m, c) { return !!c.base && J(m.pics) === J(c.base.pics); },
  // coded pictures fed: not more than 1.24.50 fed (4 allowed for the timing of the feed loop, which varies by 2 between runs of either)
  fedNearBase: function (m, c) { return !!c.base && m.fed <= c.base.fed + 4; },
  decodersSameAsBase: function (m, c) { return !!c.base && m.decoders === c.base.decoders; },
  noMove: function (m) { return m.configs.every(function (h) { return h === "no-preference"; }) && m.mode === "codecs" && (m.said === "" || m.said === null) && m.status.length === 0; },
  decoders: function (m, c, v) { return m.decoders === v; },
  maxOpen: function (m, c, v) { return m.maxOpen <= v; },
  allSettled: function (m) { return m.pics.every(function (g) { return g !== "unsettled"; }); },
  settleWithinMs: function (m, c, v) { return m.ms.every(function (x) { return x <= v; }); },
  slowestAtLeastMs: function (m, c, v) { return Math.max.apply(null, m.ms) >= v; },
  endsElement: function (m) { return m.mode === "element" && m.pics[m.pics.length - 1] === "element"; },
  configs: function (m, c, v) { return J(m.configs.slice(0, v.length)) === J(v) && m.configs.length >= v.length; },
  words: function (m, c, v) { return J(m.status) === J(v) && m.said === (v.length ? v[v.length - 1] : ""); },
  noCardWords: function (m) { return m.status.every(function (s) { return !/graphics|card|GPU/i.test(s); }); },
  noClosedDrawn: function (m) { return m.drawClosed === 0 && m.dbl === 0; },
  noTimersLeft: function (m) { return m.liveTimers === 0; },
  openAfterReleaseNotMoreThanBase: function (m, c) { return !!c.base && m.openAfterRelease <= c.base.openAfterRelease; },
  openAfterRelease: function (m, c, v) { return m.openAfterRelease <= v; },
  noWatchExports: function (m, c, v, page) { return typeof page.D.said !== "function" && typeof page.D.limit !== "function" && !page.V.decWatch; }
};

async function main() {
  var pages = {}, fails = 0, rec = {}, t0 = Date.now();
  function pageFor(kind) {
    if (!pages[kind]) { pages[kind] = new Page(kind === "nowatch" ? JS_NOWATCH : JS_FULL); if (pages[kind].err) console.log("NOTE the page's script threw: " + pages[kind].err); }
    return pages[kind];
  }
  for (var i = 0; i < CASES.cases.length; i++) {
    var c = CASES.cases[i], page = pageFor(c.page || "full");
    if (!page.D) { console.log("FAIL " + c.id + " -- Lantern.video.dec is missing"); fails++; continue; }
    var u0 = UNHANDLED, m;
    try { m = await runCase(page, c); } catch (e) { console.log("FAIL " + c.id + " -- the runner threw: " + (e && e.stack || e)); fails++; continue; }
    m.unhandled = UNHANDLED - u0;
    rec[c.id] = { pics: m.pics, fed: m.fed, decoders: m.decoders, openAfterRelease: m.openAfterRelease, maxOpen: m.maxOpen, ms: m.ms, configs: m.configs, status: m.status };
    if (RECORD) continue;
    var bad = [];
    Object.keys(c.expect || {}).forEach(function (k) {
      var fn = CHECK[k];
      if (!fn) { bad.push("unknown check " + k); return; }
      if (!fn(m, c, c.expect[k], page)) bad.push(k + (typeof c.expect[k] === "boolean" ? "" : "=" + J(c.expect[k])));
    });
    if (m.unhandled) bad.push("unhandled rejections: " + m.unhandled);
    if (bad.length) {
      fails++;
      console.log("FAIL " + c.id + " " + c.say + " -- failed: " + bad.join(", ") + " -- got: " + J({ pics: m.pics, wants: m.wants, fed: m.fed, decoders: m.decoders, configs: m.configs, maxOpen: m.maxOpen, ms: m.ms, said: m.said, status: m.status, open: m.openAfterRelease, timers: m.liveTimers, base: c.base ? { fed: c.base.fed, decoders: c.base.decoders, pics: c.base.pics } : null }).slice(0, 1400));
    } else console.log("pass " + c.id + " " + c.say + (process.env.RV_VERBOSE ? " " + J({ fed: m.fed, decoders: m.decoders, maxOpen: m.maxOpen, ms: m.ms }) : ""));
  }
  if (RECORD) { fs.writeFileSync(RECORD, JSON.stringify(rec, null, 1)); console.log("recorded " + Object.keys(rec).length + " cases to " + RECORD); process.exit(0); }
  console.log("(" + CASES.cases.length + " cases, " + Math.round((Date.now() - t0) / 1000) + " s)");
  if (fails) { console.log(fails + " VIDEO PROGRESS REVIEW CASE(S) FAILED"); process.exit(1); }
  console.log("ALL VIDEO PROGRESS REVIEW CASES PASS");
  process.exit(0);
}
main();
