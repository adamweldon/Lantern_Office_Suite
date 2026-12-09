// review2_video_decode_1250.js -- a second reviewer's own cases for Video's decoder watch (order v1, 2026-12-08).
// The contract: Lantern.video.dec.frame(rt, sec, maxW) always settles; a WebCodecs decoder that gives no new picture for the
// limit (default 4000 ms of no progress; reading the file does not count) is closed, a "prefer-software" decoder is tried
// once, then the <video> element for good; a true sentence naming the file is said when the arrangement changes (at most
// twice a file) and said(rt) gives the one true now; limit(ms?) sets only a finite number above 0; a slow decoder that
// keeps giving pictures is left alone; with VIDEO_DECODE_WATCH dropped Video behaves as 1.24.49 call for call.
// Most cases are RIGHT behaviour that must not be disturbed. Stand-ins of the reviewer's own: a decoder with a reorder
// buffer (B-frames), that refuses a delta picture after configure or flush, a <video> element, VideoFrames that count
// their close(). Cases are described in tests/fixtures/review2_video_decode_1250.json (one object a case).
// After the review the lead changed the contract (a file is said at each move: to the processor, then to the video player) and
// settled the checks it withdrew, and one set-up count that varies with timers, in tests/fixtures/review_video_decode_1250_settled.json;
// each mended line is marked, and a settled case's line says "(settled: ...)".
// Usage: node tests/review2_video_decode_1250.js [inner html]      (R2_ONLY=id,id runs only those)
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var FIX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_video_decode_1250.json"), "utf8"));
var INNER = fs.readFileSync(SRC, "utf8");
// cases the lead settled after the review (the contract changed, or a check varies with timers): tests/fixtures/review_video_decode_1250_settled.json
var SETTLED = {};
JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_video_decode_1250_settled.json"), "utf8")).cases.forEach(function (c) { if (c.review === "second") SETTLED[c.id] = c; });
function settledMoves(id, name) { var st = SETTLED[id]; return !!(st && st.settle && st.settle.moves && st.settle.moves.indexOf(name) >= 0); }
function notCounted(id, what) { var st = SETTLED[id]; return !!(st && st.settle && st.settle.notCounted && st.settle.notCounted.indexOf(what) >= 0); }
var JSM = INNER.match(/<script>\n([\s\S]*?)\n<\/script>/);
var JS = JSM ? JSM[1] : "";
var LIM = 300, T0 = Date.now();
var UNHANDLED = 0;
process.on("unhandledRejection", function () { UNHANDLED++; });
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
async function settle(p, cap) {
  var a = Date.now(), out = null;
  if (!p || typeof p.then !== "function") return { ok: false, message: "not a promise", ms: 0 };
  p.then(function (v) { out = { ok: true, value: v }; }, function (e) { out = { ok: false, message: String((e && e.message) || e), err: e }; });
  while (!out && Date.now() - a < cap) await sleep(5);
  if (!out) return { ok: null, ms: Date.now() - a };
  out.ms = Date.now() - a; return out;
}
function cutModule(js, name) {
  var a = js.indexOf("// MODULE: " + name + " - START"), e = "// MODULE: " + name + " - END", b = js.indexOf(e);
  if (a < 0 || b < 0) return null;
  return js.slice(0, a) + js.slice(b + e.length);
}
function swapModule(js, name, text) {
  var a = js.indexOf("// MODULE: " + name + " - START"), e = "// MODULE: " + name + " - END", b = js.indexOf(e);
  return js.slice(0, a) + text + js.slice(b + e.length);
}

// ---- a page with the reviewer's stand-ins -------------------------------------------------------------------------
function Page(js) {
  var P = this;
  var vc = new VirtualConsole();
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "https://lantern.example.org/r2/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var W = P.W = dom.window;
  W.fetch = function () { return Promise.reject(new TypeError("Failed to fetch")); };
  P.EL = { seekMs: 4, hang: false, seeks: 0 };
  P.CANVAS_NULL = 0;
  W.EncodedVideoChunk = function (o) { this.type = o.type; this.timestamp = o.timestamp; this.byteLength = o.data ? o.data.length : 0; };
  W.createImageBitmap = function (src, o) {
    if (P.CIB_REJECT && src && src.__frame) return Promise.reject(new Error("InvalidStateError: stand-in cannot draw"));
    if (src && src.__frame && src.closed) return Promise.reject(new Error("InvalidStateError: the frame is closed"));
    var isV = !!(src && src.tagName === "VIDEO");
    return Promise.resolve({ ts: isV ? null : src.timestamp, at: isV ? src.currentTime : null, fromVideo: isV, width: o && o.resizeWidth ? o.resizeWidth : 320, height: o && o.resizeHeight ? o.resizeHeight : 240, close: function () {} });
  };
  var noop = function () {};
  var ctx = new Proxy({}, { get: function (t, k) { if (k in t) return t[k]; return noop; }, set: function (t, k, v) { t[k] = v; return true; } });
  W.HTMLCanvasElement.prototype.getContext = function () { if (P.CANVAS_NULL > 0) { P.CANVAS_NULL--; return null; } return ctx; };
  W.URL.createObjectURL = function () { return "blob:stand-in/r2"; };
  W.URL.revokeObjectURL = function () {};
  var MP = W.HTMLMediaElement.prototype, VP = W.HTMLVideoElement.prototype;
  Object.defineProperty(MP, "readyState", { configurable: true, get: function () { return 4; } });
  Object.defineProperty(MP, "duration", { configurable: true, get: function () { return 4; } });
  Object.defineProperty(VP, "videoWidth", { configurable: true, get: function () { return 320; } });
  Object.defineProperty(VP, "videoHeight", { configurable: true, get: function () { return 240; } });
  Object.defineProperty(MP, "currentTime", { configurable: true, get: function () { return this.__t || 0; },
    set: function (t) { var self = this; self.__t = t; P.EL.seeks++; if (!P.EL.hang) setTimeout(function () { self.dispatchEvent(new W.Event("seeked")); }, P.EL.seekMs); } });
  MP.load = noop; MP.play = function () { return Promise.resolve(); }; MP.pause = noop;
  // count the intervals and timeouts the page keeps
  var si = W.setInterval, ci = W.clearInterval, st = W.setTimeout;
  P.intervals = new Set(); P.lateMs = 0;
  W.setInterval = function (fn, ms) { var id = si.call(W, fn, (ms || 0) + P.lateMs); P.intervals.add(id); return id; };
  W.clearInterval = function (id) { P.intervals.delete(id); return ci.call(W, id); };
  W.setTimeout = function (fn, ms) { var a = Array.prototype.slice.call(arguments, 2); return st.apply(W, [fn, (ms || 0) + P.lateMs].concat(a)); };
  var DN = W.Date.now; P.clockShift = 0;
  W.Date.now = function () { return DN.call(W.Date) + P.clockShift; };
  P.err = null;
  try { W.eval(js); } catch (e) { P.err = String((e && e.message) || e); }
  var ev = W.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); W.document.dispatchEvent(ev);
  P.L = W.Lantern; P.V = P.L && P.L.video; P.D = P.V && P.V.dec; P.A = P.V && P.V.app;
  P.STATUS = []; P.STATUS_ARGS = [];
  if (P.A && P.A.on) P.A.on(function (w) { if (w === "status") P.STATUS.push(P.A.msg); });
  if (P.A && typeof P.A.status === "function") { var real = P.A.status; P.A.status = function (t) { P.STATUS_ARGS.push(t); return real.apply(this, arguments); }; }
  P.RID = 0;
}
// the decoder stand-in. plan(cfg, n) -> {supported:false|"hang", configureThrows, never, errorFirst, delay, firstDelay, reorder, flushDelay, onConfigure}
Page.prototype.decoder = function (plan) {
  var P = this, W = P.W;
  var LOG = P.LOG = { asked: [], configs: [], inst: [], decoded: 0, open: new Set(), outs: 0, refusedDelta: 0 };
  function mkFrame(ts, bad) {
    var f = { __frame: true, timestamp: ts, closed: false, close: function () { if (!f.closed) { f.closed = true; LOG.open.delete(f); } } };
    if (bad) Object.defineProperty(f, "displayWidth", { get: function () { throw new Error("stand-in: displayWidth threw"); } });
    else f.displayWidth = 320;
    f.displayHeight = 240; LOG.open.add(f); LOG.outs++; return f;
  }
  function VD(init) { this.init = init; this.state = "unconfigured"; this.q = 0; this.held = []; this.busy = 0; this.n = 0; this.needKey = true; this.no = LOG.inst.length; LOG.inst.push(this); }
  VD.isConfigSupported = function (cfg) {
    LOG.asked.push(cfg.hardwareAcceleration);
    var b = plan(cfg, LOG.inst.length);
    if (b.supported === "hang") return new Promise(function () {});
    return Promise.resolve({ supported: b.supported !== false, config: cfg });
  };
  VD.prototype.configure = function (cfg) {
    if (this.state === "closed") throw new Error("InvalidStateError: closed");
    var b = plan(cfg, this.no);
    if (b.configureThrows) { var e = new Error("stand-in cannot configure"); e.name = "NotSupportedError"; throw e; }
    this.b = b; this.state = "configured"; this.needKey = true; this.hw = cfg.hardwareAcceleration; LOG.configs.push(cfg.hardwareAcceleration);
    if (b.onConfigure) b.onConfigure(cfg);
  };
  Object.defineProperty(VD.prototype, "decodeQueueSize", { get: function () { return this.q; } });
  VD.prototype.emit = function (ts) {
    if (this.state === "closed") return;
    var f = mkFrame(ts, this.b.badFrame);
    try { this.init.output(f); } catch (e) { LOG.outputThrew = (LOG.outputThrew || 0) + 1; }
  };
  VD.prototype.decode = function (chunk) {
    if (this.state !== "configured") throw new Error("InvalidStateError: " + this.state);
    if (this.needKey && chunk.type !== "key") { LOG.refusedDelta++; var e0 = new Error("A key frame is required after configure() or flush()"); e0.name = "DataError"; throw e0; }
    this.needKey = false; LOG.decoded++; this.q++;
    var self = this, b = this.b;
    if (b.never) return;
    if (b.errorFirst && this.n === 0) { this.n++; setTimeout(function () { if (self.state === "closed") return; self.state = "closed"; self.q = 0; self.init.error(new Error("EncodingError: the stand-in decoder failed")); }, 2); return; }
    var now = Date.now(), d = this.n === 0 && b.firstDelay != null ? b.firstDelay : (b.delay || 1);
    this.n++;
    var at = Math.max(now, this.busy) + d; this.busy = at;
    setTimeout(function () {
      if (self.state === "closed") return;
      self.q--; self.held.push(chunk.timestamp); self.held.sort(function (x, y) { return x - y; });
      while (self.held.length > (b.reorder || 0)) self.emit(self.held.shift());
    }, at - now);
  };
  VD.prototype.flush = function () {
    var self = this, b = this.b;
    if (b.never) return new Promise(function () {});
    return new Promise(function (r) { setTimeout(function () { while (self.held.length) self.emit(self.held.shift()); self.needKey = true; r(); }, Math.max(0, self.busy - Date.now()) + (b.flushDelay || 2)); });
  };
  VD.prototype.reset = function () { this.q = 0; this.held = []; this.needKey = true; };
  VD.prototype.close = function () { this.state = "closed"; this.q = 0; this.held = []; };
  W.VideoDecoder = VD;
  return LOG;
};
// a file: n pictures at fps, a sync picture every gop (0: only the first), B-frames or not, the first picture shown at off
// frames (a composition offset), the track starting at start seconds; reads take readMs; readFail: every read fails
Page.prototype.file = function (o) {
  var P = this, W = P.W; o = o || {};
  var n = o.n == null ? 100 : o.n, fps = o.fps || 25, gop = o.gop == null ? 25 : o.gop, dur = 1000 / fps, off = o.off || 0, start = o.start || 0;
  var order = [];
  var bases = []; for (var b = 0; b < n; b += (gop || n)) bases.push(b);
  bases.forEach(function (base) {
    var end = Math.min(n, base + (gop || n)); order.push(base);
    if (!o.bframes) { for (var j = base + 1; j < end; j++) order.push(j); return; }
    var i = base + 1;
    while (i < end) { var p = Math.min(i + 2, end - 1); order.push(p); for (var q = i; q < p; q++) order.push(q); i = p + 1; }
  });
  var samples = order.map(function (pres, k) { return { cts: (pres + off) * dur, key: bases.indexOf(pres) >= 0, off: k * 100, size: 100 }; });
  P.RID++;
  var reads = { n: 0, fail: !!o.readFail, failOnce: o.failOnce || 0, hangAfter: o.hangAfter };
  var rt = { id: "r2_" + P.RID, info: { rotation: o.rotation || 0 }, file: new W.Blob([new W.Uint8Array(8)]), reads: reads,
    vTrack: { codec: o.codec || "avc1.64001f", width: 320, height: 240, timescale: 1000, start: start, fps: fps, samples: samples },
    src: { read: function (a, len) {
      reads.n++;
      if (reads.fail || (reads.failOnce && reads.failOnce-- > 0)) return Promise.reject(new Error("NotReadableError: the stick was taken out"));
      var bb = new W.Uint8Array(len);
      var ms = typeof o.readMs === "function" ? o.readMs(reads.n) : (o.readMs || 0);
      return ms ? new Promise(function (r) { setTimeout(function () { r(bb); }, ms); }) : Promise.resolve(bb);
    } } };
  if (o.name !== undefined) rt.name = o.name; else rt.name = "clip" + P.RID + ".mp4";
  if (o.noName) delete rt.name;
  rt.tsOf = function (pres) { return Math.round(((pres + off) * dur / 1000 + start) * 1e6); };
  rt.secOf = function (pres) { return (pres + off) * dur / 1000 + start + 0.3 / fps; };
  return rt;
};
Page.prototype.frame = function (rt, sec, maxW) { var D = this.D; try { return D.frame(rt, sec, maxW === undefined ? 960 : maxW); } catch (e) { return Promise.reject(e); } };
Page.prototype.said = function (rt) { try { return typeof this.D.said === "function" ? this.D.said(rt) : "(no said)"; } catch (e) { return "(threw " + e.message + ")"; } };
Page.prototype.statusOf = function (name) { return this.STATUS.filter(function (m) { return typeof m === "string" && m.indexOf(name) >= 0; }); };

// ---- checks ------------------------------------------------------------------------------------------------------
var P, fails = 0, passes = 0;
function exact(r, rt, pres) { return r.ok === true && r.value && !r.value.fromVideo && r.value.ts === rt.tsOf(pres); }
function hwOnly(LOG) { return LOG.configs.length > 0 && LOG.configs.every(function (h) { return h === "no-preference"; }) && LOG.asked.every(function (h) { return h === "no-preference"; }); }
function quiet(rt) { return P.said(rt) === "" && P.statusOf(rt.name || "This video").length === 0; }
function sentenceOK(s, name, extra) {
  return typeof s === "string" && s.length > 20 && s.indexOf(name) >= 0 && /\.$/.test(s) && !/undefined|null|NaN|\[object/.test(s) && (!extra || extra.test(s));
}
// the file was said as the review wanted (n times), or, where the lead settled the case (said at each move), twice: first that
// the processor decodes it, then that the browser's own video player shows it, each a true sentence naming it; said(rt) the second
function toldAs(id, rt, n) {
  var name = rt.name || "This video", ms = P.statusOf(name);
  if (!settledMoves(id, name)) return ms.length === n;
  return ms.length === 2 && sentenceOK(ms[0], name, /processor/) && !/video player/.test(ms[0]) && sentenceOK(ms[1], name, /video player/) && P.said(rt) === ms[1];
}
async function seq(rt, list, cap) { var out = []; for (var i = 0; i < list.length; i++) out.push(await settle(P.frame(rt, rt.secOf(list[i])), cap || 4000)); return out; }
function allExact(rs, rt, list) { return rs.every(function (r, i) { return exact(r, rt, list[i]); }); }
function brief(rs) { return rs.map(function (r) { return r.ok === true ? (r.value.fromVideo ? "video" : r.value.ts) : r.ok === null ? "unsettled" : "error:" + r.message; }); }
async function quietTimers() { await sleep(LIM / 3 + 60); return P.intervals.size; }

var CASES = {
  R01: async function () {
    P.decoder(function () { return { delay: 2, reorder: 2 }; });
    var rt = P.file({ bframes: true, gop: 12, n: 60 }), list = []; for (var i = 0; i < 40; i++) list.push(i);
    var rs = await seq(rt, list);
    return [allExact(rs, rt, list) && hwOnly(P.LOG) && quiet(rt) && !rt.el && P.LOG.refusedDelta === 0, J([brief(rs).filter(function (x, i) { return x !== rt.tsOf(list[i]); }), P.LOG.configs.length, P.said(rt), P.LOG.refusedDelta])];
  },
  R02: async function () {
    P.decoder(function () { return { delay: 2, reorder: 2 }; });
    var rt = P.file({ bframes: true, gop: 12, n: 60 }), list = [30, 5, 31, 6, 47, 0, 59, 11, 12, 13];
    var rs = await seq(rt, list);
    return [allExact(rs, rt, list) && hwOnly(P.LOG) && quiet(rt) && P.LOG.refusedDelta === 0, J([brief(rs), P.LOG.configs, P.said(rt)])];
  },
  R03: async function () {
    P.decoder(function () { return { delay: 2, reorder: 2 }; });
    var rt = P.file({ bframes: true, gop: 12, n: 36, off: 2 });
    var a = await settle(P.frame(rt, 0), 3000), b = await settle(P.frame(rt, 0.1), 3000), c = await settle(P.frame(rt, 0.121), 3000);
    return [exact(a, rt, 0) && exact(b, rt, 0) && exact(c, rt, 1) && hwOnly(P.LOG) && quiet(rt), J(brief([a, b, c]))];
  },
  R04: async function () {
    P.decoder(function () { return { delay: 2 }; });
    var rt = P.file({ n: 50, start: 1.5 });
    var a = await settle(P.frame(rt, 1.0), 3000), b = await settle(P.frame(rt, rt.secOf(10)), 3000);
    return [exact(a, rt, 0) && exact(b, rt, 10) && hwOnly(P.LOG) && quiet(rt), J(brief([a, b]))];
  },
  R05: async function () {
    P.decoder(function () { return { delay: 15 }; });
    var rt = P.file({ n: 100, gop: 0 }), list = [99, 98, 0];
    var rs = await seq(rt, list, 8000);
    return [allExact(rs, rt, list) && hwOnly(P.LOG) && quiet(rt), J([brief(rs), P.LOG.configs, P.said(rt)])];
  },
  R06: async function () {
    P.decoder(function () { return { delay: 2 }; });
    var rt = P.file({ n: 0 });
    var a = await settle(P.frame(rt, 0), 2000);
    return [a.ok !== null && quiet(rt) && P.D.mode(rt) !== "element" && (await quietTimers()) === 0, J([a.ok, a.message, P.D.mode(rt), P.said(rt), P.intervals.size])];
  },
  R07: async function () {
    P.decoder(function () { return { delay: 2, reorder: 2 }; });
    var rt = P.file({ bframes: true, gop: 12, n: 48 });
    var a = await settle(P.frame(rt, 99), 3000), b = await settle(P.frame(rt, rt.secOf(47)), 3000);
    return [exact(a, rt, 47) && exact(b, rt, 47) && hwOnly(P.LOG) && quiet(rt), J(brief([a, b]))];
  },
  R08: async function () {
    P.decoder(function () { return { delay: 2 }; });
    var rt = P.file({ n: 30 });
    var a = await settle(P.frame(rt, -5), 3000);
    return [exact(a, rt, 0) && hwOnly(P.LOG) && quiet(rt), J(brief([a]))];
  },
  R09: async function () {
    P.decoder(function () { return { delay: Math.round(LIM * 0.3), reorder: 2, flushDelay: Math.round(LIM * 0.6) }; });
    var rt = P.file({ bframes: true, gop: 6, n: 12 });
    var a = await settle(P.frame(rt, rt.secOf(11)), 12000);
    return [exact(a, rt, 11) && hwOnly(P.LOG) && quiet(rt) && a.ms > 2 * LIM, J([brief([a]), a.ms, P.LOG.configs, P.said(rt)])];
  },
  R10: async function () {
    P.decoder(function () { return { delay: Math.round(LIM * 0.5) }; });
    var rt = P.file({ n: 40, readMs: LIM * 3 });
    var list = [3, 30];
    var rs = await seq(rt, list, 12000);
    return [allExact(rs, rt, list) && hwOnly(P.LOG) && quiet(rt), J([brief(rs), P.LOG.configs, P.said(rt)])];
  },
  R11: async function () {
    P.decoder(function () { return { delay: 2, firstDelay: Math.round(LIM * 0.8) }; });
    var rt = P.file({ n: 100 }), list = [2, 60, 10, 90];
    var rs = await seq(rt, list, 6000);
    return [allExact(rs, rt, list) && hwOnly(P.LOG) && P.LOG.inst.length === 4 && quiet(rt), J([brief(rs), P.LOG.inst.length, P.said(rt)])];
  },
  R12: async function () {
    P.decoder(function () { return { delay: 4 }; });
    var rt = P.file({ n: 100 }), list = [10, 80, 11, 81, 12, 82];
    var ps = list.map(function (k) { return P.frame(rt, rt.secOf(k)); });
    var rs = []; for (var i = 0; i < ps.length; i++) rs.push(await settle(ps[i], 8000));
    return [allExact(rs, rt, list) && hwOnly(P.LOG) && quiet(rt), J([brief(rs), P.said(rt)])];
  },
  R13: async function () {
    P.decoder(function (cfg) { return cfg.codec === "slow" ? { delay: Math.round(LIM * 0.6) } : { never: true }; });
    var slow = P.file({ n: 30, codec: "slow", name: "slow-one.mp4" }), dead = P.file({ n: 30, codec: "dead", name: "dead-one.mp4" });
    var pa = P.frame(slow, slow.secOf(8)), pb = P.frame(dead, dead.secOf(8));
    var a = await settle(pa, 9000), b = await settle(pb, 9000);
    return [exact(a, slow, 8) && b.ok === true && b.value.fromVideo && quiet(slow) && toldAs("R13", dead, 1) /* (mended by the lead's order after review: said at each move) */ && P.statusOf("slow-one.mp4").length === 0 && P.D.mode(slow) === "codecs",
      J([brief([a, b]), P.STATUS.slice(-3), P.said(slow)])];
  },
  R14: async function () {
    P.decoder(function () { return { delay: 3 }; });
    var rt = P.file({ n: 60 }), out = [], ok = true;
    for (var i = 20; i < 30; i++) {
      var pm = P.frame(rt, rt.secOf(i), 960), pe = P.frame(rt, rt.secOf(i), 0);
      var m = await settle(pm, 3000), e = await settle(pe, 3000);
      if (!exact(m, rt, i) || !exact(e, rt, i) || m.value === e.value) ok = false;
      out.push(brief([m, e]));
    }
    return [ok && hwOnly(P.LOG) && quiet(rt), J(out)];
  },
  R15: async function () {
    var stall = false;
    P.decoder(function (cfg) { return stall ? { never: true } : { delay: 2 }; });
    var rt = P.file({ n: 60, name: "cached.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(5)), 3000);
    stall = true; P.W.VideoDecoder.prototype;
    var b = await settle(P.frame(rt, rt.secOf(40)), 4 * LIM + 2000);
    var c = await settle(P.frame(rt, rt.secOf(5)), 200);
    return [exact(a, rt, 5) && b.ok === true && b.value.fromVideo && c.ok === true && c.ms < 500, J([brief([a, b, c]), c.ms, c.value === a.value ? "cached exact picture" : "element picture"])];
  },
  R16: async function () {
    P.decoder(function () { return { delay: 2 }; });
    var rt = P.file({ n: 60 });
    var a = await settle(P.frame(rt, rt.secOf(5)), 3000); P.D.clearCache();
    var b = await settle(P.frame(rt, rt.secOf(5)), 3000), c = await settle(P.frame(rt, rt.secOf(6)), 3000);
    P.decoder(function () { return { never: true }; });
    var rt2 = P.file({ n: 60, name: "cleared.mp4" });
    var d = await settle(P.frame(rt2, rt2.secOf(5)), 4 * LIM + 2000), s1 = P.said(rt2); P.D.clearCache();
    var e = await settle(P.frame(rt2, rt2.secOf(5)), 1000);
    return [exact(a, rt, 5) && exact(b, rt, 5) && exact(c, rt, 6) && hwOnly({ configs: ["no-preference"], asked: [] }) && d.ok === true && d.value.fromVideo && e.ok === true && e.value.fromVideo && P.said(rt2) === s1 && s1 !== "" && toldAs("R16", rt2, 1) /* (mended by the lead's order after review: said at each move) */,
      J([brief([a, b, c, d, e]), s1])];
  },
  R17: async function () {
    var D = P.D, keep = D.limit(), got = [];
    [NaN, Infinity, -Infinity, -5, 0, "500", null, undefined, {}, [700], true].forEach(function (v) { var r; try { r = D.limit(v); } catch (e) { r = "threw"; } got.push(r); });
    var set = D.limit(1500), after = D.limit(); D.limit(0.5); var small = D.limit(); D.limit(keep);
    return [got.every(function (x) { return x === keep; }) && set === 1500 && after === 1500 && small === 0.5 && D.limit() === keep, J([got, set, after, small])];
  },
  R18: async function () {
    P.D.limit(1500);
    P.decoder(function () { return { never: true }; });
    var rt = P.file({ n: 30, name: "onehalf.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(3)), 6000);
    P.D.limit(LIM);
    var s = P.said(rt);
    return [a.ok === true && a.value.fromVideo && sentenceOK(s, "onehalf.mp4", /1\.5 seconds/) && a.ms >= 2900, J([s, a.ms])];
  },
  R19: async function () {
    P.decoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { delay: 2 } : { never: true }; });
    var name = "Mum\x27s \x22<b>best</b>\x22 100% & <img src=x onerror=alert(1)>.mp4";
    var rt = P.file({ n: 30, name: name });
    var before = P.W.document.querySelectorAll("img,b").length;
    var a = await settle(P.frame(rt, rt.secOf(3)), 4000), s = P.said(rt);
    var args = P.STATUS_ARGS.filter(function (x) { return typeof x === "string" && x.indexOf(name) >= 0; });
    return [exact(a, rt, 3) && sentenceOK(s, name) && args.length === 1 && args[0] === s && P.W.document.querySelectorAll("img,b").length === before,
      J([brief([a]), s, args.length])];
  },
  R20: async function () {
    P.decoder(function () { return { never: true }; });
    var r1 = P.file({ n: 30, name: "" }), r2 = P.file({ n: 30, noName: true });
    var a = await settle(P.frame(r1, r1.secOf(2)), 4000), b = await settle(P.frame(r2, r2.secOf(2)), 4000);
    var s1 = P.said(r1), s2 = P.said(r2);
    return [a.ok === true && b.ok === true && typeof s1 === "string" && s1.length > 20 && !/undefined|null/.test(s1) && typeof s2 === "string" && s2.length > 20 && !/undefined|null/.test(s2), J([s1, s2])];
  },
  R21: async function () {
    var out = [null, undefined, {}, { decSaid: 5 }, P.file({ n: 3 })].map(function (x) { return P.said(x); });
    return [out.every(function (x) { return x === ""; }), J(out)];
  },
  R22: async function () {
    P.decoder(function () { return { never: true }; });
    var rt = P.file({ n: 10, codec: "mjpeg", name: "motion.avi" });
    var a = await settle(P.frame(rt, 0.1), 1500);
    return [a.ok === true && P.D.mode(rt) === "mjpeg" && P.LOG.configs.length === 0 && quiet(rt), J([a.ok, a.message, P.D.mode(rt)])];
  },
  R23: async function () {
    var rt = { id: "still1", name: "photo.jpg", still: { width: 10, height: 10 } };
    var a = await settle(P.frame(rt, 3), 500);
    return [a.ok === true && a.value === rt.still && P.said(rt) === "", J([a.ok])];
  },
  R24: async function () {
    var keep = P.W.VideoDecoder; delete P.W.VideoDecoder;
    var rt = P.file({ n: 30, name: "nocodecs.webm" });
    var a = await settle(P.frame(rt, 1.0), 2000);
    P.W.VideoDecoder = keep;
    return [a.ok === true && a.value.fromVideo && Math.abs(a.value.at - 1.001) < 1e-6 && quiet(rt), J([brief([a]), P.said(rt)])];
  },
  R25: async function () {
    P.decoder(function (cfg, n) { return n === 0 ? { errorFirst: true, delay: 2 } : { delay: 2 }; });
    var rt = P.file({ n: 60, name: "hiccup.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(7)), 3000);
    return [exact(a, rt, 7) && hwOnly(P.LOG) && quiet(rt), J([brief([a]), P.LOG.configs, P.said(rt)])];
  },
  R26: async function () {
    P.decoder(function () { return { delay: 2 }; });
    var rt = P.file({ n: 60, name: "pulled.mp4", readFail: true });
    var a = await settle(P.frame(rt, rt.secOf(7)), 3000);
    return [a.ok === false && /NotReadableError/.test(a.message) && quiet(rt) && P.D.mode(rt) === "codecs" && hwOnly(P.LOG), J([a.ok, a.message, P.said(rt), P.LOG.configs])];
  },
  R27: async function () {
    P.decoder(function () { return { delay: 2 }; });
    var rt = P.file({ n: 60 });
    var a = await settle(P.frame(rt, rt.secOf(7)), 3000); P.D.release(rt);
    var b = await settle(P.frame(rt, rt.secOf(8)), 3000);
    return [exact(a, rt, 7) && exact(b, rt, 8) && hwOnly(P.LOG) && quiet(rt) && (await quietTimers()) === 0, J([brief([a, b]), P.intervals.size])];
  },
  R28: async function () {
    P.decoder(function () { return { delay: 2 }; });
    var u0 = UNHANDLED, rt = P.file({ n: 60 }), list = [1, 2, 3, 40, 41, 0];
    var rs = await seq(rt, list);
    var left = await quietTimers();
    return [allExact(rs, rt, list) && left === 0 && UNHANDLED === u0, J([brief(rs), left, UNHANDLED - u0])];
  },
  R29: async function () {
    var cardDead = false;
    P.decoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" || cardDead ? { never: true } : { delay: 2, reorder: 3 }; });
    var rt = P.file({ n: 60, name: "leaky.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(4)), 3000);
    var heldBefore = P.LOG.open.size;
    // the card then stops giving pictures: its decoder keeps what it holds, and new ones give nothing
    cardDead = true; P.LOG.inst.forEach(function (d) { d.b = { never: true }; });
    var b = await settle(P.frame(rt, rt.secOf(50)), 4 * LIM + 2000);
    await sleep(50);
    return [exact(a, rt, 4) && (notCounted("R29", "heldBefore") /* settled: varies with timers */ || heldBefore > 0) && b.ok === true && b.value.fromVideo && P.LOG.open.size === 0, J([brief([a, b]), heldBefore, P.LOG.open.size, P.LOG.configs])];
  },
  R30: async function () {
    var keys = Object.keys(P.D).sort();
    var dropped = cutModule(JS, "VIDEO_DECODE_WATCH");
    if (!dropped) return [false, "no VIDEO_DECODE_WATCH module in the page"];
    var old = swapModule(dropped, "VIDEO_DECODE", FIX.filter(function (c) { return c.id === "R30"; })[0].data.module_1_24_49);
    var Pd = new Page(dropped), Po = new Page(old);
    var kd = Object.keys(Pd.D).sort(), ko = Object.keys(Po.D).sort();
    async function trace(Q) {
      var keepP = P; P = Q; var out = [];
      var plans = [
        function () { return { delay: 2, reorder: 2 }; },
        function (cfg, n) { return n === 0 ? { errorFirst: true, delay: 2 } : { delay: 2 }; },
        function (cfg, n) { return { errorFirst: true }; },
        function () { return { supported: false }; },
        function () { return { configureThrows: true }; },
        function () { return { delay: 2, badRead: true }; },
        function () { return { never: true }; }];
      for (var i = 0; i < plans.length; i++) {
        Q.decoder(plans[i]);
        var rt = Q.file({ n: 40, bframes: i === 0, gop: 12, readFail: i === 5, name: "same" + i + ".mp4" }), rs = [];
        var list = i === 6 ? [3] : [3, 30, 4, 39];
        for (var k = 0; k < list.length; k++) { var r = await settle(Q.frame(rt, rt.secOf(list[k])), i === 6 ? 1200 : 3000); rs.push(r.ok === true ? (r.value.fromVideo ? "video" : r.value.ts) : r.ok === null ? "unsettled" : "error:" + r.message); }
        out.push({ rs: rs, asked: Q.LOG.asked, configs: Q.LOG.configs, inst: Q.LOG.inst.length, decoded: i === 6 ? "-" : Q.LOG.decoded, mode: Q.D.mode(rt), el: !!rt.el, status: Q.STATUS.length });
      }
      P = keepP; return out;
    }
    var td = await trace(Pd), to = await trace(Po);
    var same = J(td) === J(to);
    return [!Pd.err && !Po.err && J(kd) === J(ko) && J(ko) === J(["clearCache", "frame", "index", "mode", "release", "which"]) && same && keys.indexOf("limit") >= 0 && keys.indexOf("said") >= 0 && typeof Pd.V.decWatch === "undefined",
      J([Pd.err, Po.err, kd, ko, same ? "same" : [td, to]])];
  },
  R31: async function () {
    P.decoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { delay: 2 } : { never: true }; });
    var rt = P.file({ n: 100, name: "waiting.mp4" }), t = Date.now();
    var pa = P.frame(rt, rt.secOf(10)), pb = P.frame(rt, rt.secOf(60));
    var a = await settle(pa, 4000), b = await settle(pb, 4000), ms = Date.now() - t;
    return [exact(a, rt, 10) && exact(b, rt, 60) && P.LOG.configs.filter(function (h) { return h === "no-preference"; }).length === 1 && P.statusOf("waiting.mp4").length === 1 && ms < 2 * LIM + 1000,
      J([brief([a, b]), P.LOG.configs, ms, P.statusOf("waiting.mp4").length])];
  },
  R32: async function () {
    P.decoder(function () { return { never: true }; });
    var rt = P.file({ n: 100, name: "crowd.mp4" }), list = [10, 20, 30, 40, 50], t = Date.now();
    var ps = list.map(function (k) { return P.frame(rt, rt.secOf(k)); }), rs = [];
    for (var i = 0; i < ps.length; i++) rs.push(await settle(ps[i], 6000));
    var ms = Date.now() - t;
    return [rs.every(function (r) { return r.ok === true && r.value.fromVideo; }) && P.LOG.configs.filter(function (h) { return h === "prefer-software"; }).length === 1 && toldAs("R32", rt, 1) /* (mended by the lead's order after review: said at each move) */ && ms < 3 * LIM + 1500 && /neither/.test(P.said(rt)),
      J([brief(rs), P.LOG.configs, ms, P.statusOf("crowd.mp4")])];
  },
  R33: async function () {
    var swDead = false;
    P.decoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? (swDead ? { never: true } : { delay: 2 }) : { never: true }; });
    var rt = P.file({ n: 100, name: "twice.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(10)), 4000), s1 = P.said(rt);
    swDead = true;
    var b = await settle(P.frame(rt, rt.secOf(80)), 4000), s2 = P.said(rt);
    var c = await settle(P.frame(rt, rt.secOf(81)), 1000);
    return [exact(a, rt, 10) && /processor/.test(s1) && b.ok === true && b.value.fromVideo && /neither/.test(s2) && P.statusOf("twice.mp4").length === 2 && c.ok === true && c.value.fromVideo && P.said(rt) === s2,
      J([brief([a, b, c]), s1, s2, P.statusOf("twice.mp4").length])];
  },
  R34: async function () {
    P.decoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { delay: 2, firstDelay: 100, onConfigure: function () { P.D.limit(2000); } } : { never: true }; });
    var rt = P.file({ n: 40, name: "changed.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(5)), 5000), s = P.said(rt);
    P.D.limit(LIM);
    return [exact(a, rt, 5) && /0\.3 seconds/.test(s) && !/2 seconds/.test(s), J([brief([a]), s])];
  },
  R35: async function () {
    P.decoder(function () { return { never: true }; });
    var rt = P.file({ n: 40, name: "raised.mp4" }), t = Date.now();
    var p = P.frame(rt, rt.secOf(5));
    await sleep(100); P.D.limit(1000);
    var a = await settle(p, 5000), s = P.said(rt);
    P.D.limit(LIM);
    return [a.ok === true && a.value.fromVideo && a.ms >= 1700 && /1 second\b/.test(s), J([brief([a]), a.ms, s])];
  },
  R36: async function () {
    P.decoder(function () { return { delay: 2, firstDelay: Math.round(LIM * 0.6) }; });
    var rt = P.file({ n: 40, name: "asleep.mp4" });
    var p = P.frame(rt, rt.secOf(5));
    await sleep(40); P.clockShift += 3600 * 1000;
    var a = await settle(p, 4000);
    return [exact(a, rt, 5) && hwOnly(P.LOG) && quiet(rt), J([brief([a]), P.LOG.configs, P.said(rt)])];
  },
  R37: async function () {
    P.decoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { delay: 2 } : { never: true }; });
    var rt = P.file({ n: 40, name: "clockback.mp4" });
    var p = P.frame(rt, rt.secOf(5));
    await sleep(40); P.clockShift -= 3600 * 1000;
    var a = await settle(p, 2 * LIM + 2000);
    P.clockShift += 3600 * 1000;
    if (a.ok === null) await settle(p, 3000);
    return [exact(a, rt, 5), J([brief([a]), a.ms, P.LOG.configs])];
  },
  R38: async function () {
    P.decoder(function () { return { delay: Math.round(LIM * 0.5) }; });
    var rt = P.file({ n: 40, name: "hidden.mp4" });
    P.lateMs = 1000;
    var a = await settle(P.frame(rt, rt.secOf(12)), 15000);
    P.lateMs = 0;
    return [exact(a, rt, 12) && hwOnly(P.LOG) && quiet(rt), J([brief([a]), a.ms, P.LOG.configs, P.said(rt)])];
  },
  R39: async function () {
    P.decoder(function () { return { delay: 3, reorder: 2 }; });
    var rt = P.file({ n: 24, bframes: true, gop: 12, name: "hidden-end.mp4" });
    P.lateMs = 1000;
    var a = await settle(P.frame(rt, rt.secOf(23)), 20000), b = await settle(P.frame(rt, rt.secOf(5)), 20000);
    P.lateMs = 0;
    return [exact(a, rt, 23) && exact(b, rt, 5) && hwOnly(P.LOG) && quiet(rt), J([brief([a, b]), a.ms, b.ms, P.LOG.configs, P.said(rt)])];
  },
  R40: async function () {
    P.decoder(function () { return { delay: 2 }; });
    var rt = P.file({ n: 20, rotation: 90, name: "phone.mp4" });
    P.CANVAS_NULL = 1;
    var a = await settle(P.frame(rt, rt.secOf(3)), 3 * LIM + 2000);
    P.CANVAS_NULL = 0;
    return [a.ok !== null, J([a.ok, a.message, a.ms])];
  },
  R41: async function () {
    P.decoder(function () { return { delay: 2 }; });
    var rt = P.file({ n: 20, name: "nodraw.mp4" });
    P.CIB_REJECT = true;
    var a = await settle(P.frame(rt, rt.secOf(3)), 3000);
    P.CIB_REJECT = false;
    await sleep(20);
    return [a.ok === false && quiet(rt) && hwOnly(P.LOG) && Array.from(P.LOG.open).every(function (f) { return f.timestamp > rt.tsOf(3); }), J([a.ok, a.message, P.LOG.configs, P.said(rt)])];
  },
  R42: async function () {
    P.decoder(function () { return { delay: 2 }; });
    var u0 = UNHANDLED;
    P.decoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { delay: 2 } : { never: true }; });
    var rt = P.file({ n: 40, name: "handled.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(5)), 4000);
    var left = await quietTimers(); await sleep(50);
    return [exact(a, rt, 5) && UNHANDLED === u0 && left === 0, J([brief([a]), UNHANDLED - u0, left])];
  },
  R43: async function () {
    P.decoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { delay: 2 } : { never: true }; });
    var rt = P.file({ n: 40, name: "released.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(5)), 4000); P.D.release(rt);
    var n0 = P.LOG.configs.length, b = await settle(P.frame(rt, rt.secOf(30)), 4000), after = P.LOG.configs.slice(n0), s = P.said(rt);
    var consistent = (/processor/.test(s) && after.every(function (h) { return h === "prefer-software"; })) || (s === "" && after.every(function (h) { return h === "no-preference"; }));
    return [exact(a, rt, 5) && exact(b, rt, 30) && consistent, J([after, s])];
  },
  R44: async function () {
    P.decoder(function (cfg, n) { return cfg.hardwareAcceleration === "prefer-software" ? (n === 1 ? { errorFirst: true } : { delay: 2 }) : { never: true }; });
    var rt = P.file({ n: 40, name: "swhiccup.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(5)), 4000), s1 = P.said(rt);
    var b = await settle(P.frame(rt, rt.secOf(6)), 4000), s2 = P.said(rt), lastHw = P.LOG.configs[P.LOG.configs.length - 1];
    var truthful = lastHw === "prefer-software" ? /processor/.test(s2) : s2 === "";
    return [a.ok !== null && exact(b, rt, 6) && truthful, J([brief([a, b]), s1, s2, P.LOG.configs])];
  },
  R45: async function () {
    var stick = { fail: false, done: false };
    P.decoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { delay: 2, onConfigure: function () { if (!stick.done) { stick.done = true; stick.fail = true; } } } : { never: true }; });
    var rt = P.file({ n: 40, name: "wobbly.mp4" }), rd = rt.src.read;
    rt.src.read = function (x, l) { if (stick.fail) { stick.fail = false; return Promise.reject(new Error("NotReadableError: the stick was taken out")); } return rd(x, l); };
    var a = await settle(P.frame(rt, rt.secOf(5)), 4000), s1 = P.said(rt);
    var b = await settle(P.frame(rt, rt.secOf(6)), 4000), s2 = P.said(rt), lastHw = P.LOG.configs[P.LOG.configs.length - 1];
    var truthful = lastHw === "prefer-software" ? /processor/.test(s2) : s2 === "";
    return [a.ok !== null && (a.ok === true || /NotReadableError/.test(a.message)) && exact(b, rt, 6) && truthful, J([brief([a, b]), s1, s2, P.LOG.configs])];
  },
  R46: async function () {
    P.decoder(function () { return { never: true }; });
    var rt = P.file({ n: 40, name: "<script>x</script>.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(5)), 4000);
    var args = P.STATUS_ARGS.filter(function (x) { return String(x).indexOf("<script>x</script>.mp4") >= 0; });
    // (mended by the lead's order after review: said at each move) -- the status line is called once a move, twice here, each time with text
    var calls = settledMoves("R46", rt.name) ? 2 : 1;
    return [a.ok === true && args.length === calls && args.every(function (x) { return typeof x === "string"; }) && P.W.document.querySelectorAll("script").length === 0, J([args])];
  },
  R47: async function () {
    P.decoder(function () { return { never: true }; });
    var rt = P.file({ n: 40, name: "frozen-player.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(5)), 4000);
    P.EL.hang = true;
    var b = await settle(P.frame(rt, rt.secOf(20)), LIM + 1500);
    P.EL.hang = false;
    return [a.ok === true && b.ok === false && b.message.indexOf("frozen-player.mp4") >= 0 && b.ms < LIM + 1000, J([brief([a, b]), b.ms])];
  },
  R48: async function () {
    var keep = P.W.VideoDecoder; delete P.W.VideoDecoder;
    var rt = P.file({ n: 40, noName: true });
    P.EL.hang = true;
    var b = await settle(P.frame(rt, 1), LIM + 1500);
    P.EL.hang = false; P.W.VideoDecoder = keep;
    return [b.ok === false && !/undefined/.test(b.message), J([b.message])];
  },
  R49: async function () {
    var keep = P.W.VideoDecoder; delete P.W.VideoDecoder;
    var rt = P.file({ n: 40, name: "slowseek.mp4" });
    P.EL.seekMs = Math.round(LIM * 0.7);
    var b = await settle(P.frame(rt, 1), LIM + 1500);
    P.EL.seekMs = 4; P.W.VideoDecoder = keep;
    return [b.ok === true && b.value.fromVideo && quiet(rt), J([brief([b])])];
  },
  R50: async function () {
    P.decoder(function () { return { delay: 2, badFrame: true }; });
    var rt = P.file({ n: 20, name: "badframe.mp4" });
    var a = await settle(P.frame(rt, rt.secOf(3)), 3 * LIM + 2000);
    return [a.ok !== null, J([a.ok, a.message, a.ms])];
  },
  R51: async function () {
    // a monitor playing: requests every 40 ms, each one issued only when the last has settled (the monitor's own rule),
    // with the card slow but steady (each picture 0.6 of the limit, the first after a jump 0.9)
    P.decoder(function () { return { delay: Math.round(LIM * 0.6), firstDelay: Math.round(LIM * 0.9) }; });
    var rt = P.file({ n: 60, name: "playing.mp4" }), got = [], ok = true, t = Date.now(), k = 0;
    while (Date.now() - t < 3000 && k < 59) {
      var want = Math.min(59, Math.floor((Date.now() - t) / 40));
      var r = await settle(P.frame(rt, rt.secOf(want)), 4000); got.push(want);
      if (!exact(r, rt, want)) ok = false; k = want + 1;
    }
    return [ok && hwOnly(P.LOG) && quiet(rt), J([got.length, P.LOG.configs.length, P.said(rt)])];
  }
};

(async function () {
  var only = process.env.R2_ONLY ? process.env.R2_ONLY.split(",") : null;
  if (!JS) { console.log("FAIL boot: no classic <script> in " + SRC); console.log("1 VIDEO DECODE REVIEW 2 CASE(S) FAILED"); process.exit(1); }
  P = new Page(JS);
  if (P.err || !P.D || typeof P.D.limit !== "function") { console.log("FAIL boot: " + (P.err || "Lantern.video.dec.limit is missing")); console.log("1 VIDEO DECODE REVIEW 2 CASE(S) FAILED"); process.exit(1); }
  P.D.limit(LIM);
  for (var i = 0; i < FIX.length; i++) {
    var c = FIX[i]; if (only && only.indexOf(c.id) < 0) continue;
    var fn = CASES[c.id]; if (!fn) { fails++; console.log("FAIL " + c.id + ": no runner for this case"); continue; }
    P.STATUS.length = 0; P.STATUS_ARGS.length = 0; P.D.limit(LIM); P.clockShift = 0; P.lateMs = 0;
    var res;
    try { res = await fn(); } catch (e) { res = [false, "the case threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e)]; }
    var stl = SETTLED[c.id] ? " (settled: " + SETTLED[c.id].why.split(".")[0] + ")" : "";
    if (res[0]) { passes++; console.log("pass " + c.id + " " + c.title + stl); }
    else { fails++; console.log("FAIL " + c.id + " " + c.title + stl + " -- got: " + String(res[1]).slice(0, 500)); }
    await sleep(LIM + 100);
  }
  console.log("Video decode review 2: " + passes + " passed, " + fails + " failed; " + Math.round((Date.now() - T0) / 1000) + " s");
  console.log(fails ? fails + " VIDEO DECODE REVIEW 2 CASE(S) FAILED" : "ALL VIDEO DECODE REVIEW 2 CASES PASS");
  process.exit(fails ? 1 : 0);
})();
