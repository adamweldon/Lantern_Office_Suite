// lesson_study_1268_shared.js -- what tests/lesson_notes_1268.js, lesson_saved_1268.js and lesson_pack_1268.js share
// (the pattern of tests/delete_undo_1265.js). Not a suite of its own.
// The page: the file named as the one argument, else LANTERN_INNER, else src/lantern.inner.html.
"use strict";
var jsdom = require("jsdom"), JSDOM = jsdom.JSDOM, VirtualConsole = jsdom.VirtualConsole;
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var file = process.argv[2] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
var JS = fs.readFileSync(file, "utf8").match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var NEW = ["LESSON_NOTES", "LESSON_SAVED", "LESSON_PACK"];
var fails = 0, passes = 0, open = [];

exports.JS = JS;

function short(x) { var s; try { s = JSON.stringify(x); } catch (e) { s = String(x); } return String(s).slice(0, 300); }
exports.ok = function (name, cond, info) {
  if (cond) { passes++; console.log("ok   " + name); }
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "  " + short(info))); }
};
// check(name, fn): one line a check; fn gives [passed, what was seen]; what it throws fails the check, no stack
exports.check = async function (name, fn) {
  var r;
  try { r = await fn(); }
  catch (e) { r = [false, "threw: " + String((e && e.message) || e).split("\n")[0].slice(0, 200)]; }
  exports.ok(name, r[0], r[1]);
  exports.closeAll();
};
// a part of the file that could not even be set up is one failure, and the rest still runs
exports.part = async function (name, fn) {
  try { await fn(); }
  catch (e) { exports.ok(name + ": could be run", false, String((e && e.message) || e).split("\n")[0].slice(0, 200)); exports.closeAll(); }
};
exports.done = function (label) {
  exports.closeAll();
  console.log(fails ? fails + " " + label + " FAILURES (" + passes + " passed)" : "ALL " + label + " CHECKS PASS (" + passes + ")");
  // not process.exit: what was printed is written out first
  process.exitCode = fails ? 1 : 0;
};
exports.crashed = function (label, e) {
  exports.closeAll();
  console.log("FAIL threw " + String((e && e.message) || e).split("\n")[0]);
  console.log((fails + 1) + " " + label + " FAILURES (" + passes + " passed)");
  process.exitCode = 1;
};

exports.sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
exports.big = function (n) { return new Array(n + 1).join("x"); };
exports.has = function (source, name) { return source.indexOf("// MODULE: " + name + " - START\n") >= 0; };
function range(source, name) {
  var a = source.indexOf("// MODULE: " + name + " - START\n"), e = "// MODULE: " + name + " - END", b = source.indexOf(e, a);
  return a < 0 || b < 0 ? null : [a, b + e.length];
}
// the page with these modules cut out (one that is not there is passed over)
exports.cut = function (source, names) {
  names.forEach(function (n) { var r = range(source, n); if (r) source = source.slice(0, r[0]) + source.slice(r[1]); });
  return source;
};
exports.moduleText = function (source, name) { var r = range(source, name); return r ? source.slice(r[0], r[1]) : ""; };

// boot(source, o): o.prefill {key: value}, o.raw {key: text as it stands}, o.quota, o.blocked, o.before (script)
exports.boot = async function (source, o) {
  o = o || {};
  var vc = new VirtualConsole(), p = { errs: [], asked: [], yes: true };
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) p.errs.push(String(e.message).slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc, storageQuota: o.quota || 5000000 });
  var w = p.w = dom.window;
  open.push(w);
  w.alert = function () {}; w.confirm = function (m) { p.asked.push(m); return p.yes; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("offline")); };
  w.document.execCommand = function () { return true; };
  Object.keys(o.prefill || {}).forEach(function (k) { w.localStorage.setItem("lantern." + k, JSON.stringify(o.prefill[k])); });
  Object.keys(o.raw || {}).forEach(function (k) { w.localStorage.setItem("lantern." + k, o.raw[k]); });
  if (o.blocked) Object.defineProperty(w, "localStorage", { configurable: true, get: function () { throw new w.Error("blocked"); } });
  if (o.before) w.eval(o.before);
  w.eval(source);
  p.L = w.Lantern; p.d = w.document;
  for (var i = 0; i < 100 && !p.d.querySelector("main"); i++) await exports.sleep(20);
  return p;
};
exports.closeAll = function () { open.splice(0).forEach(function (w) { try { w.close(); } catch (e) { /* gone */ } }); };
exports.go = async function (p, app) {
  if (p.w.location.hash !== "#" + app) { p.w.location.hash = app; await exports.sleep(40); return; }
  var e = p.d.createEvent("Event"); e.initEvent("hashchange", true, false); p.w.dispatchEvent(e); await exports.sleep(30);
};
exports.raw = function (p, k) { return p.w.localStorage.getItem("lantern." + k); };
exports.disk = function (p, k) { var r = exports.raw(p, k); return r === null ? null : JSON.parse(r); };
// everything on the disk, to load a page from the same storage again
exports.snapshot = function (p) {
  var out = {}, i, k, s = p.w.localStorage;
  for (i = 0; i < s.length; i++) { k = s.key(i); if (k.indexOf("lantern.") === 0) out[k.slice(8)] = s.getItem(k); }
  return out;
};
exports.all = function (root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
exports.button = function (root, text) { return exports.all(root, "button").filter(function (b) { return b.textContent === text; })[0] || null; };
exports.type = function (p, el, value) {
  el.value = value;
  var e = p.d.createEvent("Event"); e.initEvent("input", true, false); el.dispatchEvent(e);
};

// --- what must NOT move (agent/orders/2026-12-26-study/study-checks.md) -------------------------------------------
// Recorded on 1.24.67. A later change to a lesson or a tile changes these by a decision, with the version.
// 1.24.70: the Tile Maker (madetiles) joins the tiles at the end of 1.24.69's order (TILES made again) and adds three index entries
// (tile/madetiles, guide/madetiles, command/MAKE TILE): 640 for 637. The lessons did not move.
// 1.24.71: LESSONS made again: health_mind was given its LESSON_WORDS (suicide, self-harm and the like); compared lesson by lesson with
// 1.24.70, that one "about" line is all that differs.
var LESSONS = "d3d355850cfb9e3ca87d29821530440cd08d70f74dd095e80b9a3f228d8ed3a2";
var TILES = "85be1a568ccc01d02bad5345d08882603ee6f8da06ae58761da8b0e0be8d819f";
function sha(v) { return crypto.createHash("sha256").update(JSON.stringify(v)).digest("hex"); }
exports.notMoved = async function () {
  var whole, without, a, b;
  await exports.part("hold: what must not move", async function () {
    whole = await exports.boot(JS);
    without = await exports.boot(exports.cut(JS, NEW));
    var L = whole.L, ML = L.mathLessons;
    a = L.suite.entries(); b = without.L.suite.entries();
    var ids = function (l) { return l.map(function (e) { return e.kind + "/" + e.id; }); };
    exports.ok("hold: the search index has 640 entries", a.length === 640, a.length);
    exports.ok("hold: ...the same, in the same order and word for word, with the three new modules cut out", JSON.stringify(a) === JSON.stringify(b),
      [ids(a).filter(function (x) { return ids(b).indexOf(x) < 0; }), ids(b).filter(function (x) { return ids(a).indexOf(x) < 0; })]);
    var texts = ML.list().map(function (l) { var g = ML.get(l.key); return [l.key, g.title, g.html, g.about, g.sources]; });
    exports.ok("hold: 311 lessons, each with its title, text, words and sources byte for byte as on 1.24.67", texts.length === 311 && sha(texts) === LESSONS, [texts.length, sha(texts).slice(0, 12)]);
    exports.ok("hold: the tiles and their order are as on 1.24.67 with the Tile Maker at the end (1.24.70)", sha([L.order, Object.keys(L.apps).sort()]) === TILES, [L.order.length, Object.keys(L.apps).length]);
  });
  exports.closeAll();
};
