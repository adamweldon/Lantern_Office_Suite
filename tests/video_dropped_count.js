// video_dropped_count.js -- the Program Monitor's "dropped" count must count frames (2026-12-09), written before the code.
// Seen on Adam's laptop (1.24.50): "103183 dropped" at 00:01:46:17, about 2,600 frames into the sequence. Traced to
// VIDEO_MONITORS play(): while a picture is still being drawn (st.busy) every tick on which the frame number moves adds
// (frame - last drawn - 1) again, and `last` is not moved until a picture is drawn, so a wait of n frames adds about
// n * n / 2 (a 4 s stall at 25 fps adds some 5,000; a freeze of 18 s some 100,000), and the frames are added once more when
// the next picture is drawn.
// The contract (plans51/video.json, order b1):
//   - "N dropped" is the number of the sequence's frames that the monitor passed over while playing, never shown: each such
//     frame counted once, when the next picture is shown (its frame number minus the last shown minus one).
//   - It is never more than the frames played since play began; it starts at nothing each time play starts (the label is
//     empty until a frame is dropped).
//   - A picture drawn in time each frame drops nothing; a renderer that keeps up after a wait drops nothing more.
// jsdom runs Lantern's classic script; the clock (performance.now) and requestAnimationFrame are the test's, stepped by hand;
// Lantern.video.render.frame is a stand-in the test answers at once or holds; there is no AudioContext (so the picture follows
// performance.now, as play() does without sound).
// Usage: node tests/video_dropped_count.js [inner html]        (VDC_VERBOSE=1 prints every check)
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
if (!JSM) { console.log("FAIL the candidate has no classic <script> block: " + SRC); console.log("1 VIDEO DROPPED COUNT CHECK(S) FAILED"); process.exit(1); }
var JS = JSM[1];
var fails = 0, passes = 0, part = "", t0 = Date.now();
function ok(name, cond, info) {
  if (cond) { passes++; if (process.env.VDC_VERBOSE) console.log("pass [" + part + "] " + name); }
  else { fails++; console.log("FAIL [" + part + "] " + name + (info === undefined ? "" : "  -- got: " + String(typeof info === "string" ? JSON.stringify(info) : J(info)).slice(0, 600))); }
}
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
process.on("unhandledRejection", function () {});

var W, L, V, A, NOW = 1000, RAF = [], HOLD = false, HELD = [], ASKED = [];
function boot() {
  var vc = new VirtualConsole();
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "https://lantern.example.org/app/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  W = dom.window;
  W.fetch = function () { return Promise.reject(new TypeError("Failed to fetch")); };
  var noop = function () {};
  var ctx = new Proxy({}, { get: function (t, k) { if (k in t) return t[k]; if (k === "getImageData") return function () { return { data: new Uint8ClampedArray(4) }; }; return noop; }, set: function (t, k, v) { t[k] = v; return true; } });
  W.HTMLCanvasElement.prototype.getContext = function () { return ctx; };
  var err = null;
  try { W.eval(JS); } catch (e) { err = String((e && e.message) || e); }
  var ev = W.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); W.document.dispatchEvent(ev);
  // the test's clock and frames: set after the page's script, read by play() at the time of use
  delete W.AudioContext; delete W.webkitAudioContext;
  try { Object.defineProperty(W.performance, "now", { configurable: true, value: function () { return NOW; } }); } catch (e) { W.performance.now = function () { return NOW; }; }
  W.requestAnimationFrame = function (fn) { RAF.push(fn); return RAF.length; };
  W.cancelAnimationFrame = function () { RAF = []; };
  L = W.Lantern; V = L && L.video; A = V && V.app;
  return err;
}
function flush() { return new Promise(function (r) { setImmediate(r); }); }
// one screen refresh: the clock moves ms, the frame callbacks run, the pictures answered (unless held) settle
async function tick(ms) {
  NOW += ms;
  var fns = RAF; RAF = [];
  fns.forEach(function (fn) { fn(NOW); });
  for (var i = 0; i < 4; i++) await flush();
}
async function run(seconds, hz) { var n = Math.round(seconds * (hz || 60)); for (var i = 0; i < n; i++) await tick(1000 / (hz || 60)); }
async function release() { var h = HELD; HELD = []; h.forEach(function (fn) { fn(); }); for (var i = 0; i < 4; i++) await flush(); }
var mon, label;
function dropped() { var t = (label && label.textContent || "").trim(); if (!t) return 0; var m = /^([0-9,]+) dropped$/.exec(t); return m ? +m[1].replace(/,/g, "") : NaN; }

async function main() {
  part = "boot";
  var err = boot();
  ok("the page's script runs", !err, err);
  ok("Lantern.video.monitor, .app and .render exist", !!A && typeof V.monitor === "function" && !!V.render, Object.keys(V || {}));
  if (!A || typeof V.monitor !== "function" || !V.render) return;
  A.newProject();
  A.seq.rate = { num: 25, den: 1 };
  V.seq.end = function () { return 25 * 3600; };          // an hour of sequence (the stand-in renderer needs no clips)
  V.render.frame = function (p, seq, f) {
    ASKED.push(f);
    var c = { width: 16, height: 9 };
    if (!HOLD) return Promise.resolve(c);
    return new Promise(function (r) { HELD.push(function () { r(c); }); });
  };
  var host = W.document.createElement("div"); W.document.body.appendChild(host);
  mon = V.monitor(host, "program");
  label = host.querySelector(".vd-dropped");
  ok("the Program Monitor has its dropped label", !!label);
  if (!label) return;

  part = "in time";
  A.seq.playhead = 0;
  mon.play(1);
  await run(4);                                           // 4 s at 60 refreshes a second, every picture answered at once
  var f1 = A.seq.playhead;
  ok("playing 4 s with every picture drawn in time: the playhead moved about 100 frames", f1 >= 95 && f1 <= 101, f1);
  ok("... and nothing is counted dropped (the label is empty)", dropped() === 0 && label.textContent.trim() === "", label.textContent);

  part = "a wait";
  // the renderer holds its picture 4 s (a decoder that stalled), then keeps up again
  HOLD = true;
  await run(4);
  var during = dropped();
  HOLD = false;
  await release();
  await run(1);
  var after = dropped(), f2 = A.seq.playhead;
  ok("while one picture is held 4 s, the count does not climb tick by tick past the frames that passed (at most 101)", during <= 101, during);
  ok("after a 4 s wait at 25 fps: about 100 frames dropped (95 to 101), each counted once", after >= 95 && after <= 101, after);
  ok("the label reads \"N dropped\" in whole frames", /^[0-9,]+ dropped$/.test(label.textContent.trim()), label.textContent);
  ok("never more than the frames played since play began", after <= f2, [after, f2]);
  await run(2);
  ok("a renderer that keeps up after the wait drops nothing more", dropped() === after, [after, dropped()]);

  part = "Adam's case";
  // three waits of 6 s, 8 s and 4 s inside some 106 s of playing (his counter read 103,183 at 00:01:46:17)
  var waits = [6, 8, 4];
  for (var w = 0; w < waits.length; w++) { await run(20); HOLD = true; await run(waits[w]); HOLD = false; await release(); }
  await run(5);
  var total = dropped(), played = A.seq.playhead;
  ok("after about 2,000 frames played with waits of 4, 6, 8 and 4 s: the count is the frames passed over (about 550), not thousands", total >= 500 && total <= 560, [total, played]);
  ok("... and never more than the frames played", total <= played, [total, played]);

  part = "again";
  mon.stop();
  await run(0.2);
  mon.play(1);
  await tick(1000 / 60);
  ok("play started again: the count starts from nothing (the label is empty)", dropped() === 0 && label.textContent.trim() === "", label.textContent);
  await run(2);
  ok("... and stays empty while every picture is drawn in time", dropped() === 0, label.textContent);
  HOLD = true; await run(2); HOLD = false; await release(); await run(0.5);
  var d2 = dropped();
  ok("... a 2 s wait in the new playing counts about 50 (45 to 51), not the earlier playing's frames", d2 >= 45 && d2 <= 51, d2);
  mon.stop();

  part = "backwards";
  A.seq.playhead = 2000;
  mon.play(-1);                                            // J: backwards at normal speed
  await run(2);
  HOLD = true; await run(2); HOLD = false; await release(); await run(0.5);
  var d3 = dropped();
  ok("playing backwards (J) with a 2 s wait: about 50 dropped (45 to 51)", d3 >= 45 && d3 <= 51, d3);
  mon.stop();
}

(async function () {
  try { await main(); }
  catch (e) { fails++; console.log("FAIL [" + part + "] the test itself stopped: " + (e && e.stack ? e.stack.split("\n").slice(0, 4).join(" / ") : e)); }
  console.log("Video dropped count: " + passes + " passed, " + fails + " failed; " + Math.round((Date.now() - t0) / 1000) + " s; " + path.relative(ROOT, SRC));
  console.log(fails ? fails + " VIDEO DROPPED COUNT CHECK(S) FAILED" : "ALL VIDEO DROPPED COUNT CHECKS PASS");
  process.exit(fails ? 1 : 0);
})();
