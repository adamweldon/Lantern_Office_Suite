// video_decode_stall.js -- Video's decoder must not wait for ever (2026-12-08), written before the code.
// Seen on Adam's laptop: with the built-in engine's model filling the NVIDIA card, the Video tile's viewer showed nothing for a
// loaded video and said nothing. VIDEO_DECODE waited on a WebCodecs decoder with no time limit, and VIDEO_MONITORS draws
// nothing new while a request is unsettled. The contract (plans/video_decode.json, order v1):
//   - Lantern.video.dec.frame(rt, sec, maxW) always settles. A WebCodecs decoder that gives NO NEW PICTURE for the limit
//     (Lantern.video.dec.limit(ms?) -> ms, default 4000) is closed; time spent reading the file is not the decoder's.
//   - Then, once per file, a fresh decoder with hardwareAcceleration "prefer-software"; if that also gives nothing in the
//     limit, or cannot be configured, the file falls to the <video> element path (mode(rt) "element") and stays there.
//   - Said once per file, one sentence naming the file, through Lantern.video.app.status; readable as
//     Lantern.video.dec.said(rt) -> string ("" when nothing happened).
//     CHANGED by the lead after the reviews: said AT EACH MOVE. A file that only moves to the processor is said once; a file
//     that goes on to the element is said twice ("...now decoded by the processor", then "...shown by the browser's own video
//     player..."); said(rt) is the sentence for the arrangement now; each sentence gives the time that try was given; a file
//     with no name is "This video". The clock counts only time the page was awake (a tick adds at most twice its interval,
//     never less than 0), so a clock that jumps does not close a working decoder, and one set back does not hold a stall.
//   - A decoder that is slow but keeps giving pictures is never cut off; a working one behaves exactly as before.
//   - The Source Monitor is not left busy: after a stalled request settles it draws again.
// jsdom runs Lantern's classic script with stand-ins: window.VideoDecoder (read at the time of use), EncodedVideoChunk,
// createImageBitmap, a 2d context, and the <video> element's seeking. No real decoder or graphics card is used.
// Usage: node tests/video_decode_stall.js [inner html]        (VDS_VERBOSE=1 prints every check)
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
if (!JSM) { console.log("FAIL the candidate has no classic <script> block: " + SRC); console.log("1 VIDEO DECODE STALL CHECK(S) FAILED"); process.exit(1); }
var JS = JSM[1];
var fails = 0, passes = 0, part = "", t0 = Date.now();
function ok(name, cond, info) {
  if (cond) { passes++; if (process.env.VDS_VERBOSE) console.log("pass [" + part + "] " + name); }
  else { fails++; console.log("FAIL [" + part + "] " + name + (info === undefined ? "" : "  -- got: " + String(typeof info === "string" ? JSON.stringify(info) : J(info)).slice(0, 600))); }
}
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function tryv(fn) { try { return fn(); } catch (e) { return { __threw: String((e && e.message) || e) }; } }
// -> {ok:true,value,ms} | {ok:false,message,ms} | {ok:null,ms} (not settled within cap ms)
async function settle(p, cap) {
  var a = Date.now();
  if (!p || typeof p.then !== "function") return { ok: false, message: "not a promise: " + J(p), ms: 0 };
  var out = null;
  p.then(function (v) { out = { ok: true, value: v }; }, function (e) { out = { ok: false, message: String((e && e.message) || e) }; });
  while (!out && Date.now() - a < cap) await sleep(10);
  if (!out) return { ok: null, ms: Date.now() - a };
  out.ms = Date.now() - a; return out;
}
process.on("unhandledRejection", function () {});

var LIM = 300;                     // the limit the test sets (ms of no progress)
var CAP2 = 2 * LIM + 1500;         // two decoders each given the limit, the fallback, and room for a busy machine
var W, L, V, D, A, STATUS = [];

// ---- stand-ins -------------------------------------------------------------------------------------------------
var LOG;   // {configs:[hw], asked:[hw], instances:[], closed:n, decoded:n}
function newLog() { return { configs: [], asked: [], instances: [], closed: 0, decoded: 0 }; }
// plan(cfg) -> {supported: true|false|"hang", configureThrows, mode: "never"|"neverq0"|"works", delay, firstDelay}
function installDecoder(plan) {
  LOG = newLog();
  function VD(init) { this.init = init; this.state = "unconfigured"; this.q = 0; this.p = null; this.busyUntil = 0; this.outs = 0; LOG.instances.push(this); }
  VD.isConfigSupported = function (cfg) {
    LOG.asked.push(cfg.hardwareAcceleration);
    var p = plan(cfg);
    if (p.supported === "hang") return new Promise(function () {});
    return Promise.resolve({ supported: p.supported !== false, config: cfg });
  };
  VD.prototype.configure = function (cfg) {
    if (this.state === "closed") throw new Error("InvalidStateError: closed");
    var p = plan(cfg);
    if (p.configureThrows) throw new Error("NotSupportedError: the stand-in cannot configure " + cfg.hardwareAcceleration);
    this.p = p; this.state = "configured"; LOG.configs.push(cfg.hardwareAcceleration);
  };
  Object.defineProperty(VD.prototype, "decodeQueueSize", { get: function () { return this.q; } });
  VD.prototype.decode = function (chunk) {
    if (this.state !== "configured") throw new Error("InvalidStateError: " + this.state);
    LOG.decoded++; this.q++;
    var self = this, p = this.p;
    if (p.mode === "never") return;
    if (p.mode === "neverq0") { setTimeout(function () { if (self.q > 0) self.q--; }, 1); return; }
    var now = Date.now(), d = this.outs === 0 && p.firstDelay != null ? p.firstDelay : (p.delay || 1);
    this.outs++;
    var at = Math.max(now, this.busyUntil) + d; this.busyUntil = at;
    setTimeout(function () {
      if (self.state === "closed") return;
      self.q--;
      self.init.output({ timestamp: chunk.timestamp, displayWidth: 320, displayHeight: 240, close: function () {} });
    }, at - now);
  };
  VD.prototype.flush = function () {
    var self = this;
    if (this.p && (this.p.mode === "never" || this.p.mode === "neverq0")) return new Promise(function () {});
    return new Promise(function (r) { setTimeout(r, Math.max(0, self.busyUntil - Date.now()) + 3); });
  };
  VD.prototype.reset = function () { this.q = 0; };
  VD.prototype.close = function () { if (this.state !== "closed") LOG.closed++; this.state = "closed"; this.q = 0; };
  W.VideoDecoder = VD;
}
var EL = { seeks: 0, hang: false, made: 0 };
function prepare(w) {
  w.EncodedVideoChunk = function (o) { this.type = o.type; this.timestamp = o.timestamp; this.byteLength = o.data ? o.data.length : 0; };
  w.createImageBitmap = function (src, o) {
    var isV = !!(src && src.tagName === "VIDEO");
    return Promise.resolve({ ts: isV ? null : src.timestamp, fromVideo: isV, width: o && o.resizeWidth ? o.resizeWidth : 320, height: o && o.resizeHeight ? o.resizeHeight : 240, close: function () {} });
  };
  var noop = function () {};
  var ctx = new Proxy({}, { get: function (t, k) { if (k in t) return t[k]; return noop; }, set: function (t, k, v) { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function () { return ctx; };
  w.URL.createObjectURL = function () { EL.made++; return "blob:stand-in/" + EL.made; };
  w.URL.revokeObjectURL = function () {};
  var MP = w.HTMLMediaElement.prototype, VP = w.HTMLVideoElement.prototype;
  Object.defineProperty(MP, "readyState", { configurable: true, get: function () { return 4; } });
  Object.defineProperty(MP, "duration", { configurable: true, get: function () { return 4; } });
  Object.defineProperty(VP, "videoWidth", { configurable: true, get: function () { return 320; } });
  Object.defineProperty(VP, "videoHeight", { configurable: true, get: function () { return 240; } });
  Object.defineProperty(MP, "currentTime", { configurable: true, get: function () { return this.__t || 0; },
    set: function (t) { var self = this; self.__t = t; EL.seeks++; if (!EL.hang) setTimeout(function () { self.dispatchEvent(new w.Event("seeked")); }, 5); } });
  MP.load = noop; MP.play = function () { return Promise.resolve(); }; MP.pause = noop;
}
var RID = 0;
// a 4 s, 25 fps, 320 x 240 file: 100 pictures, a sync picture every 25; reads take readMs
function makeRt(name, readMs) {
  var samples = [];
  for (var i = 0; i < 100; i++) samples.push({ cts: i * 40, key: i % 25 === 0, off: i * 100, size: 100 });
  RID++;
  return { id: "vds" + RID, name: name, info: { rotation: 0 }, file: new W.Blob([new W.Uint8Array(16)]),
    vTrack: { codec: "avc1.64001f", width: 320, height: 240, timescale: 1000, start: 0, fps: 25, samples: samples },
    src: { read: function (off, len) { var b = new W.Uint8Array(len); return readMs ? new Promise(function (r) { setTimeout(function () { r(b); }, readMs); }) : Promise.resolve(b); } } };
}
function ts(i) { return i * 40000; }
function at(i) { return i * 0.04 + 0.01; }
function frame(rt, sec, maxW) { return tryv(function () { return D.frame(rt, sec, maxW === undefined ? 960 : maxW); }); }
function said(rt) { return typeof D.said === "function" ? tryv(function () { return D.said(rt); }) : { __threw: "Lantern.video.dec.said is missing" }; }
function sayCount(s) { if (typeof s !== "string" || !s) return 0; return STATUS.filter(function (m) { return m.indexOf(s) >= 0; }).length; }
function nameCount(name) { return STATUS.filter(function (m) { return m.indexOf(name) >= 0; }).length; }
function sentence(s, name) {
  return typeof s === "string" && s.length >= 20 && s.length <= 320 && /\.$/.test(s) && s.indexOf(name) >= 0 &&
    !/undefined|\[object|NaN|null/.test(s) && (s.match(/\. [A-Z]/g) || []).length === 0;
}
function hwList() { return LOG.configs.slice(); }
// every "N second(s)" in s is the limit the test set
function secsRight(s) { var m = String(s).match(/[0-9.]+ seconds?/g) || []; return m.length > 0 && m.every(function (x) { return parseFloat(x) === LIM / 1000; }); }
// a file that went on to the element was said twice, at each move: first that the processor decodes it, then that the
// browser's own video player shows it; each one true sentence naming the file and the time given; said(rt) is the second
function movedTwice(rt, name) {
  var ms = STATUS.filter(function (m) { return m.indexOf(name) >= 0; });
  return ms.length === 2 && sentence(ms[0], name) && /processor/.test(ms[0]) && !/video player/.test(ms[0]) && secsRight(ms[0]) &&
    sentence(ms[1], name) && /video player/.test(ms[1]) && secsRight(ms[1]) && said(rt) === ms[1];
}
function moves(name) { return STATUS.filter(function (m) { return m.indexOf(name) >= 0; }); }
// the page's clock, moved by the test (a laptop that slept, a clock set back)
var SHIFT = 0;
function shiftable() { var DN = W.Date.now; W.Date.now = function () { return DN.call(W.Date) + SHIFT; }; }

// ---- boot -------------------------------------------------------------------------------------------------------
function boot() {
  var vc = new VirtualConsole();
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "https://lantern.example.org/app/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  W = dom.window;
  W.fetch = function () { return Promise.reject(new TypeError("Failed to fetch")); };
  prepare(W);
  var err = null;
  try { W.eval(JS); } catch (e) { err = String((e && e.message) || e); }
  var ev = W.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); W.document.dispatchEvent(ev);
  shiftable();
  L = W.Lantern; V = L && L.video; D = V && V.dec; A = V && V.app;
  return err;
}

async function main() {
  part = "boot";
  var err = boot();
  ok("the page's script runs", !err, err);
  ok("Lantern.video.dec and Lantern.video.app exist", !!D && !!A, Object.keys(V || {}));
  if (!D || !A) return;
  A.on(function (what) { if (what === "status" && A.msg) STATUS.push(String(A.msg)); });

  // ---------------------------------------------------------------------------------------------- the exports
  part = "exports";
  ["frame", "index", "which", "release", "mode", "clearCache"].forEach(function (k) { ok("Lantern.video.dec." + k + " is still a function", typeof D[k] === "function", typeof D[k]); });
  ok("Lantern.video.dec.limit is a function", typeof D.limit === "function", typeof D.limit);
  ok("Lantern.video.dec.said is a function", typeof D.said === "function", typeof D.said);
  if (typeof D.limit === "function") {
    ok("limit() is 4000 by default", tryv(function () { return D.limit(); }) === 4000, tryv(function () { return D.limit(); }));
    ok("limit(" + LIM + ") returns " + LIM, tryv(function () { return D.limit(LIM); }) === LIM);
    ok("limit() then reads " + LIM, tryv(function () { return D.limit(); }) === LIM);
  }
  ok("said() of a file nothing happened to is \"\"", said(makeRt("quiet.mp4")) === "", said(makeRt("quiet.mp4")));

  // ---------------------------------------------------------------------------------------------- right cases first
  part = "working";
  installDecoder(function () { return { mode: "works", delay: 1 }; });
  var rw = makeRt("working.mp4"), seqIx = [0, 1, 2, 3, 50, 51, 12, 99, 24], allRight = true, got = [], maxMs = 0;
  for (var i = 0; i < seqIx.length; i++) {
    var r = await settle(frame(rw, at(seqIx[i])), 3000);
    got.push(r.ok ? r.value.ts : r); maxMs = Math.max(maxMs, r.ms || 0);
    if (!r.ok || r.value.ts !== ts(seqIx[i]) || r.value.fromVideo) allRight = false;
  }
  ok("a working decoder: nine requests (steps, a jump, back, the end) each give the exact picture", allRight, got);
  ok("a working decoder: only \"no-preference\" is asked for, never \"prefer-software\"", hwList().length > 0 && hwList().every(function (h) { return h === "no-preference"; }), hwList());
  ok("a working decoder: as many decoders as before (5 for this sequence: the start, the jump to 50, back to 12, the jump to 99, back to 24; counted on 1.24.49)", LOG.instances.length === 5, LOG.instances.length);
  ok("a working decoder: mode stays \"codecs\"", D.mode(rw) === "codecs", D.mode(rw));
  ok("a working decoder: said(rt) is \"\" and nothing is said", said(rw) === "" && nameCount("working.mp4") === 0, [said(rw), STATUS]);
  ok("a working decoder: no element is made", !rw.el, !!rw.el);
  ok("a working decoder: a cached picture comes back at once", (await settle(frame(rw, at(24)), 200)).ok === true);

  part = "slow";
  // pictures every 120 ms: a 25-picture seek takes 3 s, ten times the limit, but every picture is progress
  installDecoder(function () { return { mode: "works", delay: 120 }; });
  var rs = makeRt("slow.mp4"), r1 = await settle(frame(rs, at(24)), 6000);
  ok("slow decoder (120 ms a picture, limit " + LIM + " ms): a 25-picture seek is not cut off and gives the exact picture", r1.ok === true && r1.value.ts === ts(24) && !r1.value.fromVideo, r1);
  ok("slow decoder: it took the time it needed (over 2.5 s), it was not cut short", r1.ms >= 2500, r1.ms);
  ok("slow decoder: only \"no-preference\", one decoder, mode \"codecs\", nothing said", J(hwList()) === J(["no-preference"]) && LOG.instances.length === 1 && D.mode(rs) === "codecs" && nameCount("slow.mp4") === 0, [hwList(), LOG.instances.length, D.mode(rs), STATUS]);
  ok("slow decoder: said(rt) is \"\"", said(rs) === "", said(rs));

  installDecoder(function () { return { mode: "works", delay: 5, firstDelay: Math.round(LIM * 0.8) }; });
  var rf = makeRt("firstslow.mp4"), r2 = await settle(frame(rf, at(10)), 4000);
  ok("a first picture that takes 80% of the limit, then fast: the exact picture, no software, no fallback", r2.ok === true && r2.value.ts === ts(10) && J(hwList()) === J(["no-preference"]), [r2, hwList(), said(rf)]);

  installDecoder(function () { return { mode: "works", delay: Math.round(LIM * 0.8) }; });
  var rg = makeRt("steady.mp4"), r3 = await settle(frame(rg, at(30)), 6000);
  ok("every picture just inside the limit (80%), six of them: the exact picture, no software, no fallback", r3.ok === true && r3.value.ts === ts(30) && J(hwList()) === J(["no-preference"]) && D.mode(rg) === "codecs", [r3, hwList(), said(rg)]);

  installDecoder(function () { return { mode: "works", delay: 2 }; });
  var rr = makeRt("slowdisk.mp4", LIM * 2), r4 = await settle(frame(rr, at(5)), 6000);
  ok("reading the file takes twice the limit (a slow stick), the decoder is quick: not cut off, the exact picture", r4.ok === true && r4.value.ts === ts(5) && J(hwList()) === J(["no-preference"]) && D.mode(rr) === "codecs", [r4, hwList(), said(rr)]);

  installDecoder(function (cfg) { return { supported: cfg.hardwareAcceleration === "no-preference" ? false : true, mode: "works" }; });
  var ru = makeRt("unsupported.mkv"), r5 = await settle(frame(ru, at(3)), 3000);
  ok("a codec the decoder does not support: the <video> element at once, as before (nothing configured)", r5.ok === true && r5.value.fromVideo && D.mode(ru) === "element" && LOG.configs.length === 0 && r5.ms < LIM, [r5, LOG.configs, D.mode(ru)]);

  // ---------------------------------------------------------------------------------------------- the stall
  ok("said(rt) is \"\" for each right case (first slow, steady, slow stick)", said(rf) === "" && said(rg) === "" && said(rr) === "", [said(rf), said(rg), said(rr)]);

  part = "stall";
  installDecoder(function () { return { mode: "never" }; });
  var rn = makeRt("starved.mp4"), seeks0 = EL.seeks, s1 = await settle(frame(rn, at(40)), CAP2);
  ok("a decoder that never gives a picture: the request settles within twice the limit and a margin", s1.ok !== null, s1);
  ok("... and it settles with a picture from the <video> element", s1.ok === true && s1.value && s1.value.fromVideo === true && EL.seeks > seeks0, s1);
  ok("... each decoder was given the whole limit (not cut early): at least twice the limit passed", s1.ok !== null && s1.ms >= 2 * LIM - 60, s1.ms);
  ok("... the decoders configured were exactly \"no-preference\" then \"prefer-software\"", J(hwList()) === J(["no-preference", "prefer-software"]), hwList());
  ok("... both decoders were closed", LOG.instances.length === 2 && LOG.instances.every(function (d) { return d.state === "closed"; }), LOG.instances.map(function (d) { return d.state; }));
  ok("... mode(rt) is now \"element\"", D.mode(rn) === "element", D.mode(rn));
  var sN = said(rn);
  ok("... said(rt) is one sentence naming the file", sentence(sN, "starved.mp4"), sN);
  // (mended by the lead's order after review: said at each move)
  ok("... it was said twice through the Video tile's status line, at each move: the processor, then the video player (the second is said(rt))", sayCount(sN) === 1 && movedTwice(rn, "starved.mp4"), moves("starved.mp4"));
  var inst = LOG.instances.length, s2 = await settle(frame(rn, at(70)), 1500), s3 = await settle(frame(rn, at(10)), 1500);
  // (mended by the lead's order after review: said at each move)
  ok("the same file again (twice): pictures from the element at once, no decoder made, nothing said again",
    s2.ok === true && s2.value.fromVideo && s3.ok === true && s3.value.fromVideo && LOG.instances.length === inst && nameCount("starved.mp4") === 2 && said(rn) === sN, [s2, s3, LOG.instances.length, STATUS]);

  installDecoder(function () { return { mode: "neverq0" }; });
  var rq = makeRt("drained.webm"), q1 = await settle(frame(rq, at(60)), CAP2);
  ok("a decoder that takes the pictures but gives none and never finishes a flush: settles from the element in the limit",
    q1.ok === true && q1.value.fromVideo && J(hwList()) === J(["no-preference", "prefer-software"]) && D.mode(rq) === "element", [q1, hwList(), D.mode(rq)]);
  // (mended by the lead's order after review: said at each move)
  ok("... said twice, at each move, naming the file", movedTwice(rq, "drained.webm"), [said(rq), moves("drained.webm")]);

  installDecoder(function () { return { supported: "hang", mode: "never" }; });
  var rh = makeRt("noanswer.mp4"), h1 = await settle(frame(rh, at(2)), CAP2);
  ok("a decoder whose isConfigSupported never answers: the request still settles (the element) within twice the limit", h1.ok === true && h1.value.fromVideo && D.mode(rh) === "element", [h1, D.mode(rh)]);
  // (mended by the lead's order after review: said at each move)
  ok("... said twice, at each move, naming the file", movedTwice(rh, "noanswer.mp4"), [said(rh), moves("noanswer.mp4")]);

  part = "software";
  installDecoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { mode: "works", delay: 2 } : { mode: "never" }; });
  var rsw = makeRt("software.mov"), w1 = await settle(frame(rsw, at(33)), CAP2);
  ok("the card gives nothing, software works: the exact picture from the software decoder", w1.ok === true && w1.value.ts === ts(33) && !w1.value.fromVideo, w1);
  ok("... after one limit, not two", w1.ok !== null && w1.ms >= LIM - 60 && w1.ms < 2 * LIM + 1000, w1.ms);
  ok("... configured \"no-preference\" then \"prefer-software\"", J(hwList()) === J(["no-preference", "prefer-software"]), hwList());
  ok("... mode(rt) stays \"codecs\"", D.mode(rsw) === "codecs", D.mode(rsw));
  var sS = said(rsw);
  ok("... said(rt) is one sentence naming the file", sentence(sS, "software.mov"), sS);
  ok("... said once", sayCount(sS) === 1 && nameCount("software.mov") === 1, STATUS);
  ok("... and it says something other than the fallback's sentence (which of the two happened)",
    typeof sS === "string" && typeof sN === "string" && sS.split("software.mov").join("F") !== sN.split("starved.mp4").join("F"), [sS, sN]);
  var w2 = await settle(frame(rsw, at(80)), 1500), w3 = await settle(frame(rsw, at(81)), 1500);
  ok("the same file again: exact pictures, still in software (no \"no-preference\" decoder again), nothing said again",
    w2.ok === true && w2.value.ts === ts(80) && w3.ok === true && w3.value.ts === ts(81) && hwList().slice(2).every(function (h) { return h === "prefer-software"; }) && nameCount("software.mov") === 1,
    [w2, w3, hwList(), STATUS]);

  installDecoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { supported: false } : { mode: "never" }; });
  var rx = makeRt("nosoftware.mp4"), x1 = await settle(frame(rx, at(7)), CAP2);
  // (mended by the lead's order after review: said at each move)
  ok("software decoding not supported for the codec: the element after one limit, said twice (the processor, then the video player)",
    x1.ok === true && x1.value.fromVideo && D.mode(rx) === "element" && J(hwList()) === J(["no-preference"]) && movedTwice(rx, "nosoftware.mp4"),
    [x1, hwList(), D.mode(rx), moves("nosoftware.mp4")]);

  installDecoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { configureThrows: true } : { mode: "never" }; });
  var ry = makeRt("noconfigure.mp4"), y1 = await settle(frame(ry, at(7)), CAP2);
  // (mended by the lead's order after review: said at each move)
  ok("a software decoder that throws on configure: the element, said twice (the processor, then the video player)",
    y1.ok === true && y1.value.fromVideo && D.mode(ry) === "element" && movedTwice(ry, "noconfigure.mp4"), [y1, D.mode(ry), moves("noconfigure.mp4")]);

  part = "clock";
  // a clock that jumps forward (a laptop waking, the clock corrected) while a working decoder makes its first picture
  installDecoder(function () { return { mode: "works", delay: 5, firstDelay: Math.round(LIM * 0.5) }; });
  var rj = makeRt("jump.mp4"), pj = frame(rj, at(3));
  await sleep(Math.round(LIM * 0.2)); SHIFT += 3600000;
  var j1 = await settle(pj, 4000); SHIFT = 0;
  ok("the clock jumps an hour forward while a working decoder makes its first picture: it is not closed, the exact picture, nothing said",
    j1.ok === true && j1.value.ts === ts(3) && !j1.value.fromVideo && J(hwList()) === J(["no-preference"]) && LOG.closed === 0 && D.mode(rj) === "codecs" && said(rj) === "" && nameCount("jump.mp4") === 0,
    [j1, hwList(), LOG.closed, D.mode(rj), said(rj)]);
  // a clock set back an hour during a stall
  installDecoder(function () { return { mode: "never" }; });
  var rk = makeRt("setback.mp4"), pk = frame(rk, at(8));
  await sleep(Math.round(LIM * 0.3)); SHIFT -= 3600000;
  var k1 = await settle(pk, CAP2 + 500); SHIFT = 0;
  ok("the clock is set back an hour during a stall: the request still settles, from the element, said twice", k1.ok === true && k1.value.fromVideo && D.mode(rk) === "element" && movedTwice(rk, "setback.mp4"),
    [k1, D.mode(rk), moves("setback.mp4")]);
  // a file with no name
  installDecoder(function () { return { mode: "never" }; });
  var rnn = makeRt("x"); delete rnn.name;
  var n1 = await settle(frame(rnn, at(2)), CAP2);
  ok("a stalled file with no name: settles from the element, and is said as \"This video\" (twice, at each move)", n1.ok === true && n1.value.fromVideo && movedTwice(rnn, "This video"),
    [n1, moves("This video")]);
  STATUS.length = 0;

  part = "files";
  installDecoder(function () { return { mode: "never" }; });
  var ra = makeRt("first.mp4"), rb = makeRt("second.mp4");
  var pa = frame(ra, at(1)), pb = frame(rb, at(1)), fa = await settle(pa, CAP2), fb = await settle(pb, CAP2);
  ok("two files stalled at once: both settle from the element", fa.ok === true && fa.value.fromVideo && fb.ok === true && fb.value.fromVideo, [fa, fb]);
  // (mended by the lead's order after review: said at each move)
  ok("... each is said twice, at each move, by its own name", movedTwice(ra, "first.mp4") && movedTwice(rb, "second.mp4"), STATUS);

  installDecoder(function () { return { mode: "works", delay: 1 }; });
  var rc = makeRt("after.mp4"), c1 = await settle(frame(rc, at(5)), 2000);
  ok("a file opened after another's stall uses the card as usual (the fallback is per file)", c1.ok === true && c1.value.ts === ts(5) && J(hwList()) === J(["no-preference"]), [c1, hwList(), said(rc)]);

  ok("... and said(rt) of that file is \"\"", said(rc) === "", said(rc));

  part = "element";
  var keep = W.VideoDecoder; delete W.VideoDecoder; EL.hang = true;
  var re = makeRt("noseek.avi"), e1 = await settle(frame(re, at(4)), LIM + 1500);
  ok("no WebCodecs and a <video> element that never finishes seeking: the request still settles", e1.ok !== null, e1);
  EL.hang = false; W.VideoDecoder = keep;

  // ---------------------------------------------------------------------------------------------- the monitor
  part = "monitor";
  if (typeof V.monitor !== "function") { ok("Lantern.video.monitor exists", false, typeof V.monitor); return; }
  installDecoder(function () { return { mode: "never" }; });
  var rm = makeRt("monitor.mp4"); V.media.rt[rm.id] = rm;
  A.p = A.p || {}; A.p.media = A.p.media || {};
  A.p.media[rm.id] = { id: rm.id, name: rm.name, kind: "video", w: 320, h: 240, dur: 4, fps: { num: 25, den: 1 } };
  A.src = { id: rm.id, pos: 0, inS: 0, outS: null };
  var calls = 0, real = D.frame;
  D.frame = function () { calls++; return real.apply(this, arguments); };
  var host = W.document.createElement("div"); W.document.body.appendChild(host);
  var mon = tryv(function () { return V.monitor(host, "source"); });
  ok("a Source Monitor is made", mon && !mon.__threw && mon.canvas, mon);
  if (mon && mon.canvas && typeof mon.show === "function") {
    var cv = mon.canvas; cv.width = 7;
    tryv(function () { mon.show(); });
    await sleep(30);
    A.src.pos = 2.01; tryv(function () { mon.show(); });
    for (var k = 0; k < (CAP2 + 1500) / 20 && !(calls >= 2 && cv.width === 320); k++) await sleep(20);
    ok("the monitor asked for a picture of a stalled file, and was asked again meanwhile: once the first settles it asks again (not left busy)", calls >= 2, calls);
    ok("... and it drew a picture (the canvas is 320 wide)", cv.width === 320, cv.width);
    // (mended by the lead's order after review: said at each move)
    ok("... the file was said twice, at each move", movedTwice(rm, "monitor.mp4"), moves("monitor.mp4"));
  }
  D.frame = real;
}

(async function () {
  try { await main(); }
  catch (e) { fails++; console.log("FAIL [" + part + "] the test itself stopped: " + (e && e.stack ? e.stack.split("\n").slice(0, 4).join(" / ") : e)); }
  console.log("Video decode stall: " + passes + " passed, " + fails + " failed; " + Math.round((Date.now() - t0) / 1000) + " s; " + path.relative(ROOT, SRC));
  console.log(fails ? fails + " VIDEO DECODE STALL CHECK(S) FAILED" : "ALL VIDEO DECODE STALL CHECKS PASS");
  process.exit(fails ? 1 : 0);
})();
