// video_decode_words.js -- Video's decoder watch says only what Lantern knows, and never closes a decoder still at work
// (2026-12-09), written before the code.
// Seen on Adam's laptop (1.24.50, Firefox, a 1 h 38 min 2560 x 1348 screen recording; the AI on the kit's server, on the
// processor, so nothing of Lantern's was on the graphics card): "<file>: the graphics card gave no picture for 4 seconds, so
// its pictures are now decoded by the processor." Lantern asked the browser's decoder with hardwareAcceleration
// "no-preference": it does not know that the graphics card decoded, nor that the card was at fault. And playing "did drop a
// lot of frames and freeze for a time ... then caught up".
// Traced to VIDEO_DECODE codecs(): every picture the decoder gives on the way from the sync picture to the one wanted is
// kept open in d.got until the wanted one comes out. A hardware decoder has a small fixed pool of pictures; once Lantern
// holds them all it can give no more, so on a seek into a long run of pictures (a screen recording's sync pictures may be
// many seconds apart) it gives nothing, the watch (judging progress by pictures OUT only) closes it after 4 s, and the
// processor's decoder, which has no such pool, then decodes the whole run from the sync picture again: the freeze. The 1.24.50
// rule blamed a decoder that Lantern itself had starved (design rule 7: a rule must be surer than what it replaces).
// The contract (plans51/video.json, order c1):
//   - Words: no sentence names the graphics card (or a card, or the GPU). Exactly, with N the time each try was given:
//       to the processor:  "<name>: the browser’s video decoder gave no picture for N, so Lantern now asks it to decode
//                           this file on the processor."
//       both gave nothing (the same time): "<name>: the browser’s video decoder gave no picture for N, neither as it chose
//                           nor on the processor, so it is shown by the browser’s own video player, whose frames may be a
//                           little less exact."
//       (different times):  "<name>: the browser’s video decoder gave no picture, neither as it chose for N1 nor on the
//                           processor for N2, so it is shown by the browser’s own video player, whose frames may be a
//                           little less exact."
//       the processor's decoder cannot be set up: "<name>: the browser’s video decoder gave no picture for N and says it
//                           cannot decode this file on the processor, so it is shown by the browser’s own video player,
//                           whose frames may be a little less exact."
//     (N is "4 seconds", "1 second", "0.3 seconds", as 1.24.50 writes it; a file with no name is "This video".)
//   - Lantern holds open no picture it does not need: every picture before the one wanted is closed as it comes out; at most
//     the wanted one and those fed after it (4 in all) are open at once. A decoder whose pool of pictures is small is then
//     never starved by Lantern.
//   - Progress is a picture given OR a coded picture taken (the decoder's queue fell) OR the file being read. A decoder still
//     taking coded pictures is never closed; one that takes nothing and gives nothing for the limit is closed as before.
// jsdom runs Lantern's classic script with stand-in decoders (below). No real decoder or graphics card is used.
// Usage: node tests/video_decode_words.js [inner html]        (VDW_VERBOSE=1 prints every check)
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
if (!JSM) { console.log("FAIL the candidate has no classic <script> block: " + SRC); console.log("1 VIDEO DECODE WORDS CHECK(S) FAILED"); process.exit(1); }
var JS = JSM[1];
var fails = 0, passes = 0, part = "", t0 = Date.now();
function ok(name, cond, info) {
  if (cond) { passes++; if (process.env.VDW_VERBOSE) console.log("pass [" + part + "] " + name); }
  else { fails++; console.log("FAIL [" + part + "] " + name + (info === undefined ? "" : "  -- got: " + String(typeof info === "string" ? JSON.stringify(info) : J(info)).slice(0, 600))); }
}
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function tryv(fn) { try { return fn(); } catch (e) { return { __threw: String((e && e.message) || e) }; } }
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

var LIM = 300, CAP2 = 2 * LIM + 2000;
var W, L, V, D, A, STATUS = [], LOG;
var RSQ = "’";

// ---- the stand-in decoder ----------------------------------------------------------------------------------------------
// plan(cfg) -> {never: true}               takes nothing, gives nothing
//            | {supported: false}          isConfigSupported says no
//            | {takeMs, latency, pool, emptyGives}
//   takeMs:  it takes one coded picture from its queue every takeMs (the queue falls by one)
//   latency: it gives no picture until it has taken this many; then every one taken so far, and each after as it is taken
//   pool:    it gives a picture only while fewer than this many of its pictures are open (not closed) -- a hardware
//            decoder's fixed pool; a picture held back is given when one is closed
//   emptyGives false: it takes the coded pictures but never gives one (and its flush never ends)
function installDecoder(plan) {
  LOG = { configs: [], asked: [], instances: [], maxOpen: 0, openNow: 0, taken: 0 };
  function VD(init) { this.init = init; this.state = "unconfigured"; this.inq = []; this.done = []; this.ready = []; this.open = 0; this.timer = null; this.taken = 0; this.flushes = []; LOG.instances.push(this); }
  VD.isConfigSupported = function (cfg) { LOG.asked.push(cfg.hardwareAcceleration); var p = plan(cfg); return Promise.resolve({ supported: p.supported !== false, config: cfg }); };
  VD.prototype.configure = function (cfg) { if (this.state === "closed") throw new Error("InvalidStateError: closed"); this.p = plan(cfg); this.hw = cfg.hardwareAcceleration; this.state = "configured"; LOG.configs.push(cfg.hardwareAcceleration); };
  Object.defineProperty(VD.prototype, "decodeQueueSize", { get: function () { return this.inq.length; } });
  VD.prototype.decode = function (chunk) {
    if (this.state !== "configured") throw new Error("InvalidStateError: " + this.state);
    this.inq.push(chunk.timestamp);
    if (!this.p.never) this.pump();
  };
  VD.prototype.pump = function () {
    var self = this;
    if (this.timer || !this.inq.length || this.state === "closed") return;
    this.timer = setTimeout(function () {
      self.timer = null;
      if (self.state === "closed") return;
      self.ready.push(self.inq.shift()); self.taken++; LOG.taken++;
      self.give(); self.pump();
    }, this.p.takeMs || 1);
  };
  VD.prototype.give = function () {
    var self = this, p = this.p;
    if (p.emptyGives === false) return;
    if (this.taken < (p.latency || 0)) return;
    while (this.ready.length && (!p.pool || this.open < p.pool)) {
      var ts = this.ready.shift();
      this.open++; LOG.openNow++; LOG.maxOpen = Math.max(LOG.maxOpen, this.p.pool ? this.open : LOG.maxOpen);
      (function (ts) {
        var closed = false;
        var f = { timestamp: ts, displayWidth: 320, displayHeight: 240, close: function () { if (closed) return; closed = true; self.open--; LOG.openNow--; setTimeout(function () { if (self.state !== "closed") self.give(); }, 0); } };
        self.init.output(f);
      })(ts);
    }
    this.checkFlush();
  };
  VD.prototype.checkFlush = function () { if (!this.inq.length && !this.ready.length && this.p.emptyGives !== false) { var fl = this.flushes; this.flushes = []; fl.forEach(function (r) { r(); }); } };
  VD.prototype.flush = function () { var self = this; if (this.p.never || this.p.emptyGives === false) return new Promise(function () {}); return new Promise(function (r) { self.flushes.push(r); self.pump(); self.checkFlush(); }); };
  VD.prototype.reset = function () { this.inq = []; this.ready = []; };
  VD.prototype.close = function () { this.state = "closed"; this.inq = []; this.ready = []; if (this.timer) clearTimeout(this.timer); this.timer = null; };
  W.VideoDecoder = VD;
}
function prepare(w) {
  w.EncodedVideoChunk = function (o) { this.type = o.type; this.timestamp = o.timestamp; };
  w.createImageBitmap = function (src, o) {
    var isV = !!(src && src.tagName === "VIDEO");
    return Promise.resolve({ ts: isV ? null : src.timestamp, fromVideo: isV, width: o && o.resizeWidth ? o.resizeWidth : 320, height: o && o.resizeHeight ? o.resizeHeight : 240, close: function () {} });
  };
  var noop = function () {};
  var ctx = new Proxy({}, { get: function (t, k) { if (k in t) return t[k]; return noop; }, set: function (t, k, v) { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function () { return ctx; };
  w.URL.createObjectURL = function () { return "blob:stand-in"; };
  w.URL.revokeObjectURL = function () {};
  var MP = w.HTMLMediaElement.prototype, VP = w.HTMLVideoElement.prototype;
  Object.defineProperty(MP, "readyState", { configurable: true, get: function () { return 4; } });
  Object.defineProperty(MP, "duration", { configurable: true, get: function () { return 400; } });
  Object.defineProperty(VP, "videoWidth", { configurable: true, get: function () { return 320; } });
  Object.defineProperty(VP, "videoHeight", { configurable: true, get: function () { return 240; } });
  Object.defineProperty(MP, "currentTime", { configurable: true, get: function () { return this.__t || 0; }, set: function (t) { var self = this; self.__t = t; setTimeout(function () { self.dispatchEvent(new w.Event("seeked")); }, 5); } });
  MP.load = noop; MP.play = function () { return Promise.resolve(); }; MP.pause = noop;
}
var RID = 0;
// n pictures at 25 a second, a sync picture every gop (a screen recording's sync pictures may be many seconds apart)
function makeRt(name, n, gop) {
  var samples = [];
  for (var i = 0; i < n; i++) samples.push({ cts: i * 40, key: i % gop === 0, off: i * 100, size: 100 });
  RID++;
  return { id: "vdw" + RID, name: name, info: { rotation: 0 }, file: new W.Blob([new W.Uint8Array(16)]),
    vTrack: { codec: "avc1.64001f", width: 320, height: 240, timescale: 1000, start: 0, fps: 25, samples: samples },
    src: { read: function (off, len) { return Promise.resolve(new W.Uint8Array(len)); } } };
}
function ts(i) { return i * 40000; }
function at(i) { return i * 0.04 + 0.01; }
function frame(rt, i) { return tryv(function () { return D.frame(rt, at(i), 960); }); }
function said(rt) { return typeof D.said === "function" ? tryv(function () { return D.said(rt); }) : ""; }
function moves(name) { return STATUS.filter(function (m) { return m.indexOf(name) >= 0; }); }
function exact(r, i) { return r.ok === true && r.value && !r.value.fromVideo && r.value.ts === ts(i); }
function secs(ms) { var s = Math.round(ms) / 1000; return s + (s === 1 ? " second" : " seconds"); }
function SAY_MOVE(name, a) { return name + ": the browser" + RSQ + "s video decoder gave no picture for " + secs(a) + ", so Lantern now asks it to decode this file on the processor."; }
var TAIL = ", so it is shown by the browser" + RSQ + "s own video player, whose frames may be a little less exact.";
function SAY_BOTH(name, a, b) {
  if (a === b) return name + ": the browser" + RSQ + "s video decoder gave no picture for " + secs(a) + ", neither as it chose nor on the processor" + TAIL;
  return name + ": the browser" + RSQ + "s video decoder gave no picture, neither as it chose for " + secs(a) + " nor on the processor for " + secs(b) + TAIL;
}
function SAY_NOSOFT(name, a) { return name + ": the browser" + RSQ + "s video decoder gave no picture for " + secs(a) + " and says it cannot decode this file on the processor" + TAIL; }
var BLAME = /graphics|\bcard\b|\bGPU\b/i;

function boot() {
  var vc = new VirtualConsole();
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "https://lantern.example.org/app/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  W = dom.window;
  W.fetch = function () { return Promise.reject(new TypeError("Failed to fetch")); };
  prepare(W);
  var err = null;
  try { W.eval(JS); } catch (e) { err = String((e && e.message) || e); }
  var ev = W.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); W.document.dispatchEvent(ev);
  L = W.Lantern; V = L && L.video; D = V && V.dec; A = V && V.app;
  return err;
}

async function main() {
  part = "boot";
  var err = boot();
  ok("the page's script runs", !err, err);
  ok("Lantern.video.dec (with limit and said) and Lantern.video.app exist", !!D && !!A && typeof D.limit === "function" && typeof D.said === "function", Object.keys(D || {}));
  if (!D || !A || typeof D.limit !== "function") return;
  A.on(function (what) { if (what === "status" && A.msg) STATUS.push(String(A.msg)); });
  D.limit(LIM);

  // ------------------------------------------------------------------------------------------------ the words
  part = "words";
  installDecoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { takeMs: 1 } : { never: true }; });
  var r1 = makeRt("moved.mp4", 100, 25), a1 = await settle(frame(r1, 33), CAP2);
  ok("the first decoder gives nothing, the processor's works: the exact picture", exact(a1, 33), a1);
  ok("... said exactly: \"" + SAY_MOVE("moved.mp4", LIM) + "\"", said(r1) === SAY_MOVE("moved.mp4", LIM), said(r1));
  ok("... said once in the status line, and it does not name the graphics card", moves("moved.mp4").length === 1 && !BLAME.test(moves("moved.mp4")[0] || ""), moves("moved.mp4"));

  installDecoder(function () { return { never: true }; });
  var r2 = makeRt("neither.mp4", 100, 25), a2 = await settle(frame(r2, 40), CAP2);
  ok("both decoders give nothing: the <video> element's picture", a2.ok === true && a2.value.fromVideo, a2);
  ok("... said at each move, exactly: the move, then \"" + SAY_BOTH("neither.mp4", LIM, LIM) + "\"",
    J(moves("neither.mp4")) === J([SAY_MOVE("neither.mp4", LIM), SAY_BOTH("neither.mp4", LIM, LIM)]) && said(r2) === SAY_BOTH("neither.mp4", LIM, LIM), moves("neither.mp4"));

  installDecoder(function (cfg) { if (cfg.hardwareAcceleration === "prefer-software") { D.limit(2 * LIM); return { never: true }; } return { never: true }; });
  var r3 = makeRt("twotimes.mp4", 100, 25), a3 = await settle(frame(r3, 10), 3 * LIM + 2500);
  D.limit(LIM);
  ok("each try given a different time (the limit raised before the second): said with both times, exactly", a3.ok === true && a3.value.fromVideo && said(r3) === SAY_BOTH("twotimes.mp4", LIM, 2 * LIM), [a3.ok, said(r3)]);

  installDecoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { supported: false } : { never: true }; });
  var r4 = makeRt("nosoft.mp4", 100, 25), a4 = await settle(frame(r4, 7), CAP2);
  ok("the processor's decoder cannot be set up: said exactly \"" + SAY_NOSOFT("nosoft.mp4", LIM) + "\"",
    a4.ok === true && a4.value.fromVideo && said(r4) === SAY_NOSOFT("nosoft.mp4", LIM), [a4.ok, said(r4), moves("nosoft.mp4")]);

  installDecoder(function () { return { never: true }; });
  var r5 = makeRt("x", 100, 25); delete r5.name;
  await settle(frame(r5, 3), CAP2);
  ok("a file with no name is \"This video\"", said(r5) === SAY_BOTH("This video", LIM, LIM), said(r5));
  ok("no sentence said in this whole test names a graphics card, a card or the GPU", STATUS.every(function (m) { return !BLAME.test(m); }), STATUS.filter(function (m) { return BLAME.test(m); }));

  // ------------------------------------------------------------------------------------------------ the pool
  part = "pool";
  // a hardware-like decoder with a pool of 6 pictures; the software one has no pool. A seek to picture 60 of a run of 250
  // from its sync picture (10 s apart): 60 pictures come out before the one wanted.
  installDecoder(function (cfg) { return cfg.hardwareAcceleration === "prefer-software" ? { takeMs: 1 } : { takeMs: 1, pool: 6 }; });
  var rp = makeRt("screen.mp4", 500, 250), p1 = await settle(frame(rp, 60), CAP2);
  ok("a decoder with a pool of 6 pictures, a seek 60 pictures past the sync picture: the exact picture", exact(p1, 60), p1);
  ok("... from that decoder: only \"no-preference\" was configured (it was not closed as stalled)", J(LOG.configs) === J(["no-preference"]), LOG.configs);
  ok("... nothing said, said(rt) is \"\"", moves("screen.mp4").length === 0 && said(rp) === "", [moves("screen.mp4"), said(rp)]);
  ok("... Lantern held at most 4 of its pictures open at once", LOG.maxOpen <= 4, LOG.maxOpen);
  var seqOk = true, got = [];
  for (var i = 61; i < 80; i++) { var s = await settle(frame(rp, i), CAP2); got.push(s.ok ? s.value.ts / 40000 : s); if (!exact(s, i)) seqOk = false; }
  ok("... then playing on, 61 to 79: each the exact picture, still \"no-preference\" only, at most 4 open", seqOk && J(LOG.configs) === J(["no-preference"]) && LOG.maxOpen <= 4, [got, LOG.configs, LOG.maxOpen]);
  var p2 = await settle(frame(rp, 400), CAP2);
  ok("... a jump to picture 400 (150 past the next sync picture): exact, no stall, at most 4 open", exact(p2, 400) && J(LOG.configs.filter(function (h) { return h !== "no-preference"; })) === "[]" && LOG.maxOpen <= 4, [p2, LOG.configs, LOG.maxOpen]);

  // ------------------------------------------------------------------------------------------------ taking is progress
  part = "taking";
  // a decoder that takes a coded picture every 100 ms (a third of the limit) and gives its first picture only after it has
  // taken 10 (1 s with no picture): it is at work all along
  installDecoder(function () { return { takeMs: 100, latency: 10 }; });
  var rl = makeRt("latent.mp4", 100, 25), l1 = await settle(frame(rl, 20), 8000);
  ok("a decoder taking a coded picture every 100 ms, giving its first picture after 1 s (limit 0.3 s): the exact picture", exact(l1, 20), l1);
  ok("... it was not closed: only \"no-preference\", nothing said", J(LOG.configs) === J(["no-preference"]) && moves("latent.mp4").length === 0 && said(rl) === "", [LOG.configs, moves("latent.mp4")]);
  ok("... it took the time it needed (over 2 s for 21 coded pictures at 100 ms)", l1.ms >= 2000, l1.ms);

  // and the watch is not loosened: a decoder that takes the coded pictures but never gives one is still closed
  installDecoder(function () { return { takeMs: 20, emptyGives: false }; });
  var re = makeRt("takesonly.mp4", 100, 25), e1 = await settle(frame(re, 20), 6000);
  ok("a decoder that takes every coded picture and never gives one: still closed, the request settles from the <video> element", e1.ok === true && e1.value.fromVideo && J(LOG.configs) === J(["no-preference", "prefer-software"]), [e1, LOG.configs]);
  ok("... within its taking time and twice the limit, with a margin (under 4 s)", e1.ok !== null && e1.ms < 4000, e1.ms);
  installDecoder(function () { return { never: true }; });
  var rn = makeRt("never.mp4", 100, 25), n1 = await settle(frame(rn, 20), CAP2);
  ok("a decoder that takes nothing and gives nothing: closed after the limit as before (settles from the element, at least twice the limit)", n1.ok === true && n1.value.fromVideo && n1.ms >= 2 * LIM - 60, n1);
}

(async function () {
  try { await main(); }
  catch (e) { fails++; console.log("FAIL [" + part + "] the test itself stopped: " + (e && e.stack ? e.stack.split("\n").slice(0, 4).join(" / ") : e)); }
  console.log("Video decode words: " + passes + " passed, " + fails + " failed; " + Math.round((Date.now() - t0) / 1000) + " s; " + path.relative(ROOT, SRC));
  console.log(fails ? fails + " VIDEO DECODE WORDS CHECK(S) FAILED" : "ALL VIDEO DECODE WORDS CHECKS PASS");
  process.exit(fails ? 1 : 0);
})();
