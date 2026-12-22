// storage_retry_1265.js -- order r1 of 2026-12-21 (STORAGE), written before it was built: a change the browser
// refused (its space was full) is still known to be unsaved, is saved by itself as soon as something else makes
// room, never over a copy another tab wrote since; and whoever deletes a document from a collection can be told
// what it was. "hold" rows are right on 1.24.64 and must stay so. The space is a real quota (jsdom's storageQuota).
// Usage: node tests/storage_retry_1265.js [candidate inner source]
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 400))); } }
function row(name, fn) { var r, info; try { r = fn(function (x) { info = x; }); } catch (e) { r = false; info = String(e.message || e).slice(0, 200); } ok(name, r, info); }
function boot(prefill, quota, refuseAll) {
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc, storageQuota: quota || 5000000 });
  var w = dom.window;
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("offline")); };
  Object.keys(prefill || {}).forEach(function (k) { w.localStorage.setItem("lantern." + k, JSON.stringify(prefill[k])); });
  if (refuseAll) w.Storage.prototype.setItem = function () { var e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; };
  w.eval(js);
  return { w: w, S: w.Lantern.store, errs: errs };
}
function big(n) { return new Array(n + 1).join("x"); }
function disk(p, k) { var r = p.w.localStorage.getItem("lantern." + k); return r === null ? null : JSON.parse(r); }
function bar(p) { return Array.prototype.filter.call(p.w.document.querySelectorAll("[role=alert]"), function (b) { return /^Not saved/.test(b.textContent); }).length; }
function docs(id, n) { var m = {}; m[id] = { id: id, title: id, html: big(n), updated: 1 }; return m; }

// a page 100,000 characters wide: slides hold 70,000, a Writer save of 60,000 is refused
function full() { var p = boot({ "slides.docs": docs("s1", 70000), "writer.docs": docs("w1", 100) }, 100000); p.refused = p.S.set("writer.docs", docs("w1", 60000)); return p; }
var p = full();
ok("hold: a save with no room returns false, ok() is false, the bar says Not saved, the new text is read back", p.refused === false && p.S.ok() === false && bar(p) === 1 && p.S.get("writer.docs").w1.html.length === 60000);
ok("hold: ...and the copy on the disk is still the last one that was saved", disk(p, "writer.docs").w1.html.length === 100);
row("pending() names the change that is only in memory", function (i) { i(typeof p.S.pending); return p.S.pending().join() === "writer.docs"; });
row("a small save elsewhere works and does not hide it: the Writer change is still pending", function () { return p.S.set("timer.mins", 7) === true && disk(p, "timer.mins") === 7 && p.S.pending().join() === "writer.docs"; });
ok("hold: ok() after that small save is true (each tile asks about its own save)", p.S.ok() === true);
p.S.set("slides.docs", {});
ok("FAULT TODAY: the slides are deleted, there is room, and the Writer change is saved by itself (it is lost at closing on 1.24.64)", disk(p, "writer.docs").w1.html.length === 60000, { onDisk: disk(p, "writer.docs").w1.html.length });
ok("...the bar that said Not saved goes when nothing is left unsaved", bar(p) === 0, bar(p));
row("...and pending() is empty", function () { return p.S.pending().length === 0; });

p = full();
p.S.remove("slides.docs");
ok("the same when the room is made by remove()", disk(p, "writer.docs").w1.html.length === 60000, disk(p, "writer.docs").w1.html.length);

p = full();
p.w.localStorage.removeItem("lantern.slides.docs");   // another tab made the room: this one cannot know
row("retry() saves what waits when another tab made the room, and returns what is left (nothing)", function (i) { var r = p.S.retry(); i(r); return r.length === 0 && disk(p, "writer.docs").w1.html.length === 60000 && p.S.ok() === true; });

p = full();
row("retry() with no room: the change stays in memory and is returned as left", function (i) { var r = p.S.retry(); i(r); return r.join() === "writer.docs" && p.S.get("writer.docs").w1.html.length === 60000 && disk(p, "writer.docs").w1.html.length === 100 && p.S.ok() === false; });

p = full();
p.w.localStorage.removeItem("lantern.slides.docs");
p.w.localStorage.setItem("lantern.writer.docs", JSON.stringify({ w1: { id: "w1", title: "w1", html: "short", updated: 1 }, w2: { id: "w2", title: "from the other tab", html: "y", updated: 9 } }));
row("another tab wrote the same group since: neither retry() nor a save that makes room writes over it", function (i) {
  p.S.retry(); p.S.set("timer.mins", 12345); p.S.set("timer.mins", 1); p.S.remove("timer.mins");
  i(Object.keys(disk(p, "writer.docs"))); return !!disk(p, "writer.docs").w2 && p.S.pending().join() === "writer.docs" && p.S.get("writer.docs").w1.html.length === 60000; });

p = full();
p.S.remove("writer.docs");
row("remove() of a waiting change forgets it on the disk and in memory", function () { return disk(p, "writer.docs") === null && p.S.get("writer.docs", null) === null && p.S.pending().length === 0; });

p = boot({}, 0, true);
ok("hold: a browser that refuses every write and holds nothing runs in memory", p.S.persistent === false && p.S.set("x", 1) === true && p.S.get("x") === 1);
row("...pending() and retry() are empty lists there (persistent says it)", function () { return p.S.pending().length === 0 && p.S.retry().length === 0 && p.S.get("x") === 1; });

p = boot({ "writer.docs": docs("w1", 10) }, 0, true);
ok("hold: storage full at start: saved work is read, ok() is false", p.S.persistent === true && p.S.ok() === false && p.S.get("writer.docs").w1.title === "w1");
row("...with nothing changed yet, nothing is pending", function () { return p.S.pending().length === 0; });

// --- told of a deletion ---
p = boot({ "writer.docs": { a: { id: "a", title: "A", html: "aa", updated: 5 }, b: { id: "b", title: "B", html: "bb", updated: 6 } } });
var col = p.S.collection("writer.docs"), told = [];
if (p.S.onDelete) { p.S.onDelete(function () { throw new Error("a listener that fails"); }); p.S.onDelete(function (e) { told.push(e); }); }
col.del("a");
row("onDelete(fn): del tells it {name, id, doc as it was stored, ok}", function (i) {
  i(told);
  return told.length === 1 && told[0].name === "writer.docs" && told[0].id === "a" && told[0].ok === true && JSON.stringify(told[0].doc) === JSON.stringify({ id: "a", title: "A", html: "aa", updated: 5 }); });
ok("hold: del takes the one document out and leaves the other", Object.keys(disk(p, "writer.docs")).join() === "b", disk(p, "writer.docs"));
row("...an id that is not there tells nobody", function () { col.del("nobody"); return told.length === 1; });
ok("hold: put, all and get as before (newest first)", (function () { col.put({ id: "c", title: "C" }); var a = col.all(); return a.length === 2 && a[0].id === "c" && col.get("b").title === "B" && col.get("zz") === null; })());
ok("hold: no page errors", !p.errs.length, p.errs);
console.log(fails ? fails + " STORAGE RETRY FAILURES (" + passes + " passed)" : "ALL STORAGE RETRY CHECKS PASS (" + passes + ")");
process.exit(fails ? 1 : 0);
