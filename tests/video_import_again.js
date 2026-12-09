// video_import_again.js -- a second import into the Video tile must show (2026-12-09), written before the code.
// Seen on Adam's laptop (1.24.50, Firefox): one video imported and placed on the Timeline, then played; after that every
// further import "does nothing at all" (other videos, a picture), and the Project panel lists only "Sequence 01 (in
// Timeline)", not even the first file. Reproduced in Chromium (a 12 s video played, then a second import): the media IS
// added to the project, but the Project panel's paint throws "InvalidStateError: ... drawImage ... The image source is
// detached" at the first file's row, so no media row is ever drawn again; the Timeline's paint throws the same in drawClip.
// Traced to: VIDEO_PANELS keeps the very ImageBitmap that Lantern.video.dec.frame gave it as the file's icon, and
// VIDEO_TIMELINE keeps it as the clip's thumbnail; VIDEO_DECODE's cache of 240 pictures closes the least used one when it is
// full (and clearCache closes all), so after about ten seconds of playing the icon is a closed picture, and a browser throws
// on drawing a closed picture.
// The contract (plans51/video.json, order a1):
//   - A picture a panel keeps (the Project panel's icon, the Timeline's clip thumbnail) stays drawable however many pictures
//     are decoded after it (and after Lantern.video.dec.clearCache()): the panel keeps its own copy.
//   - No paint of the Project panel or the Timeline throws; one row that cannot be drawn never stops the rows after it.
//   - Every import lands in the Project panel as a row by its name, the first and every one after, by the panel's Import
//     button (its file input) and by File > Import (A.pickImport), a video or a picture.
// jsdom runs Lantern's classic script with stand-ins: VideoDecoder, EncodedVideoChunk, createImageBitmap (whose pictures can be
// closed, and then are 0 x 0 and cannot be drawn, as in a browser), a 2d context whose drawImage throws on a closed picture,
// and Lantern.video.media.open (a stand-in file reader: the fault is not in reading the file).
// Usage: node tests/video_import_again.js [inner html]        (VIA_VERBOSE=1 prints every check)
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
if (!JSM) { console.log("FAIL the candidate has no classic <script> block: " + SRC); console.log("1 VIDEO IMPORT AGAIN CHECK(S) FAILED"); process.exit(1); }
var JS = JSM[1];
var fails = 0, passes = 0, part = "", t0 = Date.now();
function ok(name, cond, info) {
  if (cond) { passes++; if (process.env.VIA_VERBOSE) console.log("pass [" + part + "] " + name); }
  else { fails++; console.log("FAIL [" + part + "] " + name + (info === undefined ? "" : "  -- got: " + String(typeof info === "string" ? JSON.stringify(info) : J(info)).slice(0, 600))); }
}
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
process.on("unhandledRejection", function () {});

var W, L, V, D, A, ERRORS = [], DRAWN = { closed: 0, open: 0 }, BITMAPS = [];
function installDecoder() {
  function VD(init) { this.init = init; this.state = "unconfigured"; this.q = 0; }
  VD.isConfigSupported = function (cfg) { return Promise.resolve({ supported: true, config: cfg }); };
  VD.prototype.configure = function () { this.state = "configured"; };
  Object.defineProperty(VD.prototype, "decodeQueueSize", { get: function () { return this.q; } });
  VD.prototype.decode = function (chunk) {
    var self = this; this.q++;
    setTimeout(function () { if (self.state === "closed") return; self.q--; self.init.output({ timestamp: chunk.timestamp, displayWidth: 320, displayHeight: 240, close: function () {} }); }, 1);
  };
  VD.prototype.flush = function () { return new Promise(function (r) { setTimeout(r, 5); }); };
  VD.prototype.reset = function () { this.q = 0; };
  VD.prototype.close = function () { this.state = "closed"; this.q = 0; };
  W.VideoDecoder = VD;
}
// a picture as a browser gives it: close() makes it 0 x 0 and undrawable
function bitmap(w, h, from) {
  var b = { width: w, height: h, closed: false, from: from, close: function () { this.closed = true; this.width = 0; this.height = 0; } };
  BITMAPS.push(b); return b;
}
function prepare(w) {
  w.EncodedVideoChunk = function (o) { this.type = o.type; this.timestamp = o.timestamp; };
  w.createImageBitmap = function (src, o) { return Promise.resolve(bitmap(o && o.resizeWidth ? o.resizeWidth : 320, o && o.resizeHeight ? o.resizeHeight : 240, src && src.timestamp)); };
  var noop = function () {};
  function ctxFor(cv) {
    return new Proxy({ canvas: cv }, { get: function (t, k) {
      if (k in t) return t[k];
      if (k === "drawImage") return function (img) {
        if (img && img.closed) { DRAWN.closed++; var e = new Error("Failed to execute 'drawImage' on 'CanvasRenderingContext2D': The image source is detached"); e.name = "InvalidStateError"; throw e; }
        DRAWN.open++;
      };
      if (k === "getImageData") return function (x, y, ww, hh) { return { data: new Uint8ClampedArray(Math.max(1, ww * hh * 4)) }; };
      if (k === "measureText") return function (s) { return { width: String(s).length * 6 }; };
      return noop;
    }, set: function (t, k, v) { t[k] = v; return true; } });
  }
  w.HTMLCanvasElement.prototype.getContext = function () { if (!this.__ctx) this.__ctx = ctxFor(this); return this.__ctx; };
  w.URL.createObjectURL = function () { return "blob:stand-in"; };
  w.URL.revokeObjectURL = function () {};
}
var RID = 0;
// a 4 s, 25 fps file of 100 pictures, a sync picture every 25
function makeRt(name, id) {
  var samples = [];
  for (var i = 0; i < 100; i++) samples.push({ cts: i * 40, key: i % 25 === 0, off: i * 100, size: 100 });
  RID++;
  return { id: id || ("via" + RID), name: name, info: { rotation: 0 }, file: new W.Blob([new W.Uint8Array(16)]),
    vTrack: { codec: "avc1.64001f", width: 320, height: 240, timescale: 1000, start: 0, fps: 25, samples: samples },
    src: { read: function (off, len) { return Promise.resolve(new W.Uint8Array(len)); } } };
}
// Lantern.video.media.open as a stand-in: a video or a picture, by its name
function standInOpen(file, id) {
  var isPic = /\.(png|jpe?g)$/i.test(file.name), rt;
  if (isPic) { rt = { id: id, name: file.name, still: bitmap(64, 48, "still"), info: { rotation: 0 } }; }
  else rt = makeRt(file.name, id);
  rt.info = isPic ? { kind: "image", w: 64, h: 48, dur: null } : { kind: "video", w: 320, h: 240, dur: 4, fps: { num: 25, den: 1 }, rotation: 0, hasAudio: false };
  V.media.rt[id] = rt;
  var rec = {}; for (var k in rt.info) rec[k] = rt.info[k];
  return new Promise(function (r) { setTimeout(function () { r({ rec: rec, rt: rt }); }, 5); });
}

function boot() {
  var vc = new VirtualConsole();
  vc.on("error", function () { ERRORS.push(Array.prototype.map.call(arguments, function (a) { return String(a && a.stack || a); }).join(" ")); });
  vc.on("jsdomError", function (e) { ERRORS.push(String(e && (e.detail || e.message) || e)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "https://lantern.example.org/app/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  W = dom.window;
  W.fetch = function () { return Promise.reject(new TypeError("Failed to fetch")); };
  delete W.showOpenFilePicker; delete W.showSaveFilePicker;       // as in Firefox
  prepare(W);
  var err = null;
  try { W.eval(JS); } catch (e) { err = String((e && e.message) || e); }
  var ev = W.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); W.document.dispatchEvent(ev);
  L = W.Lantern; V = L && L.video; D = V && V.dec; A = V && V.app;
  return err;
}
function file(name, size) { var f = new W.File([new W.Uint8Array(size || 64)], name); return f; }
// choose files in a file input as a person does: its files set, then its change event
function choose(input, files) {
  Object.defineProperty(input, "files", { configurable: true, get: function () { return files; } });
  input.dispatchEvent(new W.Event("change", { bubbles: true }));
}
function rows(host) { return Array.prototype.map.call(host.querySelectorAll(".vd-pitem .vd-pname > div:first-child"), function (e) { return e.textContent; }); }
function threw() { return ERRORS.filter(function (e) { return /InvalidStateError|detached|drawImage/.test(e); }); }
async function until(fn, ms) { var a = Date.now(); while (!fn() && Date.now() - a < ms) await sleep(10); return fn(); }

async function main() {
  part = "boot";
  var err = boot();
  ok("the page's script runs", !err, err);
  ok("Lantern.video.app, .dec, .panels.project and .timeline exist", !!A && !!D && !!(V.panels && V.panels.project) && typeof V.timeline === "function", Object.keys(V || {}));
  if (!A || !D || !V.panels || !V.timeline) return;
  installDecoder();
  V.media.open = standInOpen;

  // the tile as the start screen leaves it: a new project, the Project panel and the Timeline on the page
  A.newProject();
  var hp = W.document.createElement("div"), ht = W.document.createElement("div");
  hp.style.height = "300px"; ht.style.height = "300px";
  W.document.body.appendChild(hp); W.document.body.appendChild(ht);
  var proj = V.panels.project(hp), tl = V.timeline(ht);
  var input = hp.querySelector("input[type=file]");
  ok("the Project panel has a file input for Import", !!input, hp.innerHTML.slice(0, 200));
  if (!input) return;

  part = "first import";
  // the start screen's way: imported, then put on the Timeline
  await A.importFiles([file("first.mp4", 100)], function (ids) { if (ids.length) V.cmd.addMedia(ids, 0, { movePlayhead: false }); });
  await until(function () { return rows(hp).indexOf("first.mp4") >= 0; }, 1000);
  await sleep(150);                                     // the icon and the thumbnail are decoded and drawn
  ok("the first video is in the project and on the Timeline", Object.keys(A.p.media).length === 1 && V.seq.all(A.seq).length >= 1, [Object.keys(A.p.media).length, V.seq.all(A.seq).length]);
  ok("the Project panel lists the first video", rows(hp).indexOf("first.mp4") >= 0, rows(hp));
  ok("nothing has thrown yet", threw().length === 0, threw().slice(0, 2));

  part = "played";
  // playing ten seconds decodes some 250 pictures: the decode cache (240) turns over
  var others = [makeRt("o1.mp4"), makeRt("o2.mp4"), makeRt("o3.mp4")];
  for (var r = 0; r < others.length; r++) { V.media.rt[others[r].id] = others[r]; for (var i = 0; i < 100; i++) await D.frame(others[r], i * 0.04 + 0.01, 960); }
  var turned = BITMAPS.filter(function (b) { return b.closed; }).length;
  if (process.env.VIA_VERBOSE) console.log("info: " + turned + " pictures closed by the decode cache after 300 more pictures");
  A.refresh("all");
  await sleep(50);
  ok("after playing: the Project panel still lists the first video", rows(hp).indexOf("first.mp4") >= 0, rows(hp));
  ok("after playing: no paint threw (no closed picture drawn)", threw().length === 0 && DRAWN.closed === 0, [DRAWN.closed, threw().slice(0, 1)]);
  var tp = null; try { tl.paint(); } catch (e) { tp = String(e && e.message || e); }
  ok("after playing: the Timeline paints its clips without throwing", tp === null, tp);

  part = "second import";
  choose(input, [file("second.mp4", 200)]);
  await until(function () { return Object.keys(A.p.media).length === 2; }, 2000);
  await sleep(100);
  ok("the second video (the Import button's file input) is in the project", Object.keys(A.p.media).length === 2, Object.keys(A.p.media).map(function (k) { return A.p.media[k].name; }));
  var rs = rows(hp);
  ok("the Project panel lists the sequence, the first video and the second", rs.length === 3 && rs.indexOf("first.mp4") >= 0 && rs.indexOf("second.mp4") >= 0, rs);
  ok("the status line says it was imported", /Imported 1 of 1/.test(A.msg || ""), A.msg);

  part = "a picture";
  ok("File > Import has its way in (A.pickImport)", typeof A.pickImport === "function", typeof A.pickImport);
  var clicked = 0, oc = input.click; input.click = function () { clicked++; };
  if (typeof A.pickImport === "function") A.pickImport();
  input.click = oc;
  ok("... and it opens the Project panel's file chooser", clicked === 1, clicked);
  choose(input, [file("third.png", 300)]);
  await until(function () { return Object.keys(A.p.media).length === 3; }, 2000);
  await sleep(100);
  rs = rows(hp);
  ok("a picture imported after them is listed too (four rows: the sequence and three files)", rs.length === 4 && rs.indexOf("third.png") >= 0, rs);

  part = "cleared";
  D.clearCache();                                       // every picture the decode cache holds is closed
  A.refresh("all");
  await sleep(50);
  rs = rows(hp);
  ok("after the decode cache is cleared: still four rows", rs.length === 4, rs);
  tp = null; try { tl.paint(); } catch (e) { tp = String(e && e.message || e); }
  ok("after the decode cache is cleared: the Timeline paints without throwing", tp === null, tp);
  choose(input, [file("fourth.mp4", 400)]);
  await until(function () { return Object.keys(A.p.media).length === 4; }, 2000);
  await sleep(100);
  ok("and a fourth import is listed", rows(hp).indexOf("fourth.mp4") >= 0, rows(hp));

  part = "throws";
  ok("no paint threw at any time, and no closed picture was ever drawn", threw().length === 0 && DRAWN.closed === 0, [DRAWN.closed, threw().length, threw().slice(0, 1)]);
  ok("the panels still draw pictures (icons or thumbnails drawn from open pictures)", DRAWN.open > 0, DRAWN.open);

  part = "at once";
  // two imports started before the first has been read: both land
  var p1 = A.importFiles([file("fifth.mp4", 500)]), p2 = A.importFiles([file("sixth.png", 600)]);
  await Promise.all([p1, p2]); await sleep(60);
  rs = rows(hp);
  ok("two imports started together both land in the Project panel", rs.indexOf("fifth.mp4") >= 0 && rs.indexOf("sixth.png") >= 0, rs);
}

(async function () {
  try { await main(); }
  catch (e) { fails++; console.log("FAIL [" + part + "] the test itself stopped: " + (e && e.stack ? e.stack.split("\n").slice(0, 4).join(" / ") : e)); }
  console.log("Video import again: " + passes + " passed, " + fails + " failed; " + Math.round((Date.now() - t0) / 1000) + " s; " + path.relative(ROOT, SRC));
  console.log(fails ? fails + " VIDEO IMPORT AGAIN CHECK(S) FAILED" : "ALL VIDEO IMPORT AGAIN CHECKS PASS");
  process.exit(fails ? 1 : 0);
})();
