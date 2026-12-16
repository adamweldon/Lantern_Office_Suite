// library_files.js -- acceptance test for order R8 (module LIBRARY_LOCAL_FILES, 1.24.59): the library's files are
// given to the page as the models are (agent/orders/2026-12-15-reader/PLAN.md, R8; spec.md).
// Written by a check-writer before any module code; it fails on the untouched 1.24.58 source with one plain line.
//
// The module runs ALONE in JSDOM: the test takes the text between "// MODULE: LIBRARY_LOCAL_FILES - START" and
// "- END" out of the source and evaluates it in a window that has only CORE's Lantern.el and Lantern.esc (copied out
// of the same source). Everything beneath it is a fake the test installs on window.Lantern BEFORE the module's text
// runs (the module must still feature-detect them at call time; one scenario installs them after):
//   Lantern.libraryLocal = {endpoint, open(sources) -> Promise<{books, errors}>}     (counts calls)
//   Lantern.zimSource    = {fromFiles(files) -> sources}                             (sync, and once as a Promise)
//   Lantern.llm.folders  = {supported, list() -> Promise<[{id, name, handle, granted}]>, add, forget}  (present/absent)
// and on the window: showDirectoryPicker (present/absent), indexedDB (a small in-memory one written here; one that
// throws, as in a private window; none at all), directory handles two levels deep (values()/entries() async
// iterators, kind, getFile(), queryPermission, requestPermission, isSameEntry) with a third level that must not be
// walked, and HTMLInputElement.prototype.click (to see the file input and answer it).
//
// Decisions this test fixes where the contract was silent (the lead copies them into spec.md):
//  F1 remembered() -> Promise<[{name, granted}]>: the module's OWN folders only (IndexedDB "lantern-library", store
//     "folders"), in the order added; granted = queryPermission({mode:"read"}) === "granted". Lantern.llm.folders rows
//     are not listed there (they are the engine's; the panel's "Forget folders" does not touch them).
//  F2 forget() -> Promise: a seventh method (the panel's "Forget folders" needs it): forgets every own folder.
//  F3 the walk is SYS_FOLDERS's: the folder's files, its sub-folders' files and theirs (depths 0, 1, 2); a folder at
//     depth 3 is never opened. Kept: names ending .zim or .zim + two letters (.zimaa, .zimab), any case; nothing else.
//  F4 one file reached through two folders (an own folder inside a granted models folder) is listed once (same entry
//     by isSameEntry, or the same name, size and lastModified: either passes here).
//  F5 at page open (the module's text run, then within 1.5 s; schedule it with setTimeout, not DOMContentLoaded): when
//     every OWN remembered folder is already granted (or there are none), the .zim files of those folders and of the
//     granted Lantern.llm.folders rows are opened silently (Lantern.libraryLocal.open once); when any own folder is not
//     granted, nothing is opened; no files found, nothing is opened. Never asks, never shows a picker or an input.
//  F6 openAll(files, ask): files null/undefined -> gather(ask) first. fromFiles may answer an array or a Promise of
//     one. Resolves exactly what libraryLocal.open resolved; with zimSource or libraryLocal absent, null.
//  F7 addFolder(): showDirectoryPicker({mode: "read"}) (any id), kept in "lantern-library"/"folders", never
//     "llm-workbench"; a folder already kept (isSameEntry) is not kept twice; cancelled (AbortError) -> ""; no
//     showDirectoryPicker -> "" without throwing. With an IndexedDB that throws: resolves (the name or "").
//  F8 pick(): a new <input type=file multiple> with no accept attribute, clicked once; resolves an Array of the chosen
//     File objects on "change"; resolves [] on "cancel" (a focus-return fallback may exist but is never needed).
// Usage: node tests/library_files.js [source]   (or LANTERN_SRC=<an inner source>)
"use strict";
var fs = require("fs"), path = require("path"), jsdom = require("jsdom");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var SOURCE = fs.readFileSync(SRC, "utf8");
var NAME = "LIBRARY_LOCAL_FILES";
function moduleText(name) {
  var a = SOURCE.indexOf("// MODULE: " + name + " - START"), b = SOURCE.indexOf("// MODULE: " + name + " - END");
  return a < 0 || b < a ? null : SOURCE.slice(a, b);
}
var MOD = moduleText(NAME);
if (!MOD) { console.log(NAME + " is missing from " + SRC + ": LIBRARY FILES CHECKS FAILED"); process.exit(1); }
var CORE = (function () { var a = SOURCE.indexOf("Lantern.el = function"), b = SOURCE.indexOf("// download(name", a); return a < 0 || b < 0 ? "" : SOURCE.slice(a, b); })();

var ES6 = /=>|\blet\s+[A-Za-z_$][\w$]*\s*[=;,]|\bconst\s+[A-Za-z_$][\w$]*\s*=|`|\basync\s+function|\bawait\s|\bclass\s+[A-Z]/;
var fails = 0, checks = 0, unhandled = [];
process.on("unhandledRejection", function (r) { unhandled.push(String((r && r.message) || r)); });
function ok(name, cond, info) {
  checks++;
  if (cond) console.log("ok   " + name);
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 600))); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function within(p, ms) { return Promise.race([Promise.resolve(p).then(function (v) { return { v: v }; }, function (e) { return { threw: String((e && e.message) || e) }; }), sleep(ms).then(function () { return { hung: true }; })]); }

// ---------------------------------------------------------------- a small in-memory IndexedDB
function FakeIDB() {
  var dbs = {}, self = this;
  self.opened = []; self.dbs = dbs;
  function later(fn) { setTimeout(fn, 0); }
  function Req() { this.result = undefined; this.error = null; this.onsuccess = null; this.onerror = null; this._l = {}; }
  Req.prototype.addEventListener = function (t, f) { (this._l[t] = this._l[t] || []).push(f); };
  Req.prototype._fire = function (t) {
    var ev = { type: t, target: this, currentTarget: this, preventDefault: function () {}, stopPropagation: function () {} };
    if (t === "upgradeneeded") { ev.oldVersion = this._old; ev.newVersion = this._new; }
    if (typeof this["on" + t] === "function") this["on" + t](ev);
    (this._l[t] || []).forEach(function (f) { f(ev); });
  };
  function clone(v) { return v; }
  function Store(def) { this.def = def; }
  function DB(rec) {
    var db = this; db.name = rec.name; db.version = rec.version; db._rec = rec;
    db.objectStoreNames = { contains: function (n) { return !!rec.stores[n]; }, get length() { return Object.keys(rec.stores).length; }, item: function (i) { return Object.keys(rec.stores)[i]; } };
  }
  DB.prototype.createObjectStore = function (n, o) { o = o || {}; this._rec.stores[n] = { keyPath: o.keyPath || null, auto: !!o.autoIncrement, next: 1, rows: [] }; return new ObjStore(this._rec.stores[n], null); };
  DB.prototype.deleteObjectStore = function (n) { delete this._rec.stores[n]; };
  DB.prototype.close = function () {};
  DB.prototype.addEventListener = function () {};
  DB.prototype.transaction = function (names, mode) {
    var rec = this._rec; names = [].concat(names);
    names.forEach(function (n) { if (!rec.stores[n]) { var e = new Error("NotFoundError: no store " + n); e.name = "NotFoundError"; throw e; } });
    return new Tx(rec, mode || "readonly");
  };
  function Tx(rec, mode) { this._rec = rec; this.mode = mode; this.pending = 0; this.done = false; this.oncomplete = null; this.onerror = null; this.onabort = null; this._l = {}; this.error = null; var t = this; later(function () { t._check(); }); }
  Tx.prototype.addEventListener = Req.prototype.addEventListener;
  Tx.prototype._fire = Req.prototype._fire;
  Tx.prototype.objectStore = function (n) { return new ObjStore(this._rec.stores[n], this); };
  Tx.prototype.commit = function () {};
  Tx.prototype.abort = function () { this.done = true; this._fire("abort"); };
  Tx.prototype._check = function () { var t = this; if (!t.done && t.pending === 0) { later(function () { if (!t.done && t.pending === 0) { t.done = true; t._fire("complete"); } }); } };
  function ObjStore(s, tx) { this.s = s; this.tx = tx; this.keyPath = s.keyPath; this.autoIncrement = s.auto; }
  ObjStore.prototype._req = function (fn) {
    var r = new Req(), tx = this.tx; if (tx) tx.pending++;
    later(function () {
      try { r.result = fn(); r._fire("success"); } catch (e) { r.error = e; r._fire("error"); if (tx) { tx.error = e; tx._fire("error"); } }
      if (tx) { tx.pending--; tx._check(); }
    });
    return r;
  };
  function keyOf(s, v, k) { if (s.keyPath) { if (v[s.keyPath] === undefined && s.auto) v[s.keyPath] = s.next++; return v[s.keyPath]; } if (k === undefined && s.auto) return s.next++; return k; }
  function find(s, k) { for (var i = 0; i < s.rows.length; i++) if (String(s.rows[i].k) === String(k)) return i; return -1; }
  ObjStore.prototype.put = function (v, k) { var s = this.s; return this._req(function () { var key = keyOf(s, v, k), i = find(s, key); if (typeof key === "number" && key >= s.next) s.next = key + 1; if (i >= 0) s.rows[i].v = clone(v); else s.rows.push({ k: key, v: clone(v) }); return key; }); };
  ObjStore.prototype.add = function (v, k) { var s = this.s; return this._req(function () { var key = keyOf(s, v, k); if (find(s, key) >= 0) { var e = new Error("ConstraintError"); e.name = "ConstraintError"; throw e; } if (typeof key === "number" && key >= s.next) s.next = key + 1; s.rows.push({ k: key, v: clone(v) }); return key; }); };
  ObjStore.prototype.get = function (k) { var s = this.s; return this._req(function () { var i = find(s, k); return i >= 0 ? s.rows[i].v : undefined; }); };
  ObjStore.prototype.getAll = function () { var s = this.s; return this._req(function () { return s.rows.map(function (r) { return r.v; }); }); };
  ObjStore.prototype.getAllKeys = function () { var s = this.s; return this._req(function () { return s.rows.map(function (r) { return r.k; }); }); };
  ObjStore.prototype.count = function () { var s = this.s; return this._req(function () { return s.rows.length; }); };
  ObjStore.prototype.delete = function (k) { var s = this.s; return this._req(function () { var i = find(s, k); if (i >= 0) s.rows.splice(i, 1); }); };
  ObjStore.prototype.clear = function () { var s = this.s; return this._req(function () { s.rows.length = 0; }); };
  ObjStore.prototype.openCursor = function () {
    var s = this.s, tx = this.tx, r = new Req(), i = 0, snap = s.rows.slice();
    if (tx) tx.pending++;
    function step() {
      later(function () {
        if (i < snap.length) {
          var row = snap[i];
          r.result = { key: row.k, primaryKey: row.k, value: row.v, "continue": function () { i++; step(); }, "delete": function () { var j = find(s, row.k); if (j >= 0) s.rows.splice(j, 1); return new Req(); } };
          r._fire("success");
        } else { r.result = null; r._fire("success"); if (tx) { tx.pending--; tx._check(); } }
      });
    }
    step();
    return r;
  };
  self.open = function (name, version) {
    self.opened.push(String(name));
    var r = new Req();
    later(function () {
      var rec = dbs[name], old = rec ? rec.version : 0, v = version || old || 1;
      if (!rec) rec = dbs[name] = { name: name, version: 0, stores: {} };
      var db = new DB(rec); r.result = db;
      if (v > old) {
        rec.version = v; db.version = v; r._old = old; r._new = v;
        r.transaction = new Tx(rec, "versionchange");
        try { r._fire("upgradeneeded"); } catch (e) { r.error = e; r._fire("error"); return; }
      }
      later(function () { r._fire("success"); });
    });
    return r;
  };
  self.deleteDatabase = function (name) { delete dbs[name]; var r = new Req(); later(function () { r._fire("success"); }); return r; };
  self.databases = function () { return Promise.resolve(Object.keys(dbs).map(function (n) { return { name: n, version: dbs[n].version }; })); };
}

// ---------------------------------------------------------------- directory handles
var COUNT, CURW = null;   // CURW: the newest page's window (a handle kept by an earlier page gives File objects of the page that reads it)
function resetCount() { COUNT = { request: 0, query: 0, picker: 0, inputs: 0, clicks: 0, walked: [], getFile: 0 }; }
resetCount();
var ENTRY = {};   // one underlying file: {id, name, size, mtime}
function entry(id, name, size) { return (ENTRY[id] = ENTRY[id] || { id: id, name: name, size: size || 64, mtime: 1765000000000 + size }); }
function fileH(w, e, root) {
  return { kind: "file", name: e.name, _id: e.id, _root: root,
    getFile: function () { COUNT.getFile++; if (root.perm !== "granted") return Promise.reject(Object.assign(new Error("NotAllowedError"), { name: "NotAllowedError" })); return Promise.resolve(new CURW.File([new Uint8Array(e.size)], e.name, { lastModified: e.mtime })); },
    isSameEntry: function (o) { return Promise.resolve(!!o && o._id === e.id); },
    queryPermission: function () { COUNT.query++; return Promise.resolve(root.perm); },
    requestPermission: function () { COUNT.request++; return Promise.resolve(root.perm); } };
}
// tree: {name, kids: [tree | [entryId, fileName, size]]}; root: {perm, grantOnAsk}
function dirH(w, tree, root, depth) {
  var isRoot = !root;
  if (isRoot) root = { perm: tree.perm || "granted", grantOnAsk: tree.grantOnAsk !== false };
  var kids = null, h;
  function list() { if (!kids) kids = tree.kids.map(function (k) { return Array.isArray(k) ? fileH(w, entry(k[0], k[1], k[2]), root) : dirH(w, k, root, depth + 1); }); return kids; }
  function iter(map) {
    COUNT.walked.push(tree.name);
    var i = 0, it = {
      next: function () {
        if (root.perm !== "granted") return Promise.reject(Object.assign(new Error("NotAllowedError: no permission for " + tree.name), { name: "NotAllowedError" }));
        var l = list(); if (i >= l.length) return Promise.resolve({ done: true, value: undefined });
        var x = l[i++]; return Promise.resolve({ done: false, value: map(x) });
      },
      "return": function () { return Promise.resolve({ done: true }); } };
    it[Symbol.asyncIterator] = function () { return it; };
    return it;
  }
  h = { kind: "directory", name: tree.name, _id: "dir:" + tree.id, _root: root, _depth: depth || 0,
    values: function () { return iter(function (x) { return x; }); },
    entries: function () { return iter(function (x) { return [x.name, x]; }); },
    keys: function () { return iter(function (x) { return x.name; }); },
    getFileHandle: function (n) { var x = list().filter(function (k) { return k.kind === "file" && k.name === n; })[0]; return x ? Promise.resolve(x) : Promise.reject(Object.assign(new Error("NotFoundError"), { name: "NotFoundError" })); },
    getDirectoryHandle: function (n) { var x = list().filter(function (k) { return k.kind === "directory" && k.name === n; })[0]; return x ? Promise.resolve(x) : Promise.reject(Object.assign(new Error("NotFoundError"), { name: "NotFoundError" })); },
    isSameEntry: function (o) { return Promise.resolve(!!o && o._id === "dir:" + tree.id); },
    queryPermission: function () { COUNT.query++; return Promise.resolve(root.perm); },
    requestPermission: function () { COUNT.request++; if (root.perm !== "granted" && root.grantOnAsk) root.perm = "granted"; return Promise.resolve(root.perm); } };
  h[Symbol.asyncIterator] = h.entries;
  return h;
}
// the library folder as kept on the stick: <stick>/Lantern/library, holding what a person may have put there
function libraryTree(id) {
  return { id: id || "library", name: "library", kids: [
    ["wiki", "wikipedia_en_all_mini_2026-09.zim", 101], ["sa", "split_book.zimaa", 102], ["sb", "split_book.zimab", 103],
    ["caps", "OLD_BOOK.ZIM", 104], ["gguf", "Qwen3.5-2B-Q4_K_M.gguf", 105], ["txt", "notes.txt", 106],
    ["ztxt", "readme.zim.txt", 107], ["zabc", "odd.zimabc", 108],
    { id: "sub1", name: "sub1", kids: [["deep", "deep_book.zim", 109],
      { id: "sub2", name: "sub2", kids: [["deeper", "deeper_book.zim", 110],
        { id: "sub3", name: "sub3", kids: [["toodeep", "too_deep_book.zim", 111]] }] }] }] };
}
var WANT_LIBRARY = ["OLD_BOOK.ZIM", "deep_book.zim", "deeper_book.zim", "split_book.zimaa", "split_book.zimab", "wikipedia_en_all_mini_2026-09.zim"];
// the folder a person granted for the models: <stick>/Lantern, holding models/ and library/ (the same files)
function lanternTree() {
  return { id: "lantern", name: "Lantern", kids: [{ id: "models", name: "models", kids: [["q", "Qwen3.5-4B-Q4_K_M.gguf", 120]] }, libraryTree("library-in-lantern")] };
}

// ---------------------------------------------------------------- one page
function page(o) {
  o = o || {};
  var vc = new jsdom.VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new jsdom.JSDOM("<!DOCTYPE html><html><head></head><body><button id=opener>Open</button></body></html>",
    { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, d = w.document;
  CURW = w;
  w.eval("window.Lantern = { version: \x22test\x22, apps: {}, order: [] }; var Lantern = window.Lantern;");
  w.eval(CORE);
  var P = { w: w, d: d, errs: errs, opens: [], fromFiles: [], lastInput: null, pickerAnswer: null };
  if (o.idb === "throws") w.indexedDB = { open: function () { var e = new Error("SecurityError: IndexedDB is not allowed here"); e.name = "SecurityError"; throw e; }, deleteDatabase: function () { throw new Error("SecurityError"); } };
  else if (o.idb === "none") { try { delete w.indexedDB; } catch (e) { /* none */ } w.indexedDB = undefined; }
  else if (o.idb) w.indexedDB = o.idb;
  if (o.picker) w.showDirectoryPicker = function (opts) { COUNT.picker++; P.pickerOpts = opts; return typeof P.pickerAnswer === "function" ? P.pickerAnswer() : Promise.resolve(P.pickerAnswer); };
  var ce = d.createElement;
  d.createElement = function (tag) { var n = ce.apply(d, arguments); if (String(tag).toLowerCase() === "input") COUNT.inputs++; return n; };
  w.HTMLInputElement.prototype.click = function () { COUNT.clicks++; P.lastInput = this; };
  function install() {
    var L = w.Lantern;
    if (o.local !== false) L.libraryLocal = { endpoint: "lantern-library:/", answers: function () { return false; }, books: function () { return []; }, onChange: function () {}, close: function () {},
      open: function (sources) { P.opens.push(sources); return Promise.resolve(P.openResult = { books: [{ id: "b" }], errors: [], from: sources }); } };
    if (o.source !== false) L.zimSource = { fromFiles: function (files) { P.fromFiles.push(files); var s = files.map(function (f) { return { name: f.name, size: f.size, read: function () { return Promise.resolve(new Uint8Array(0)); } }; }); return o.sourcePromise ? Promise.resolve(s) : s; }, fromBytes: function () { return null; } };
    if (o.llmRows) L.llm = { folders: { supported: function () { return true; }, list: function () { return Promise.resolve(o.llmRows(w)); }, add: function () { throw new Error("the module must not add a models folder"); }, forget: function () { throw new Error("the module must not forget the models folders"); } } };
  }
  if (!o.installAfter) install();
  try { w.eval(MOD); } catch (e) { errs.push("module threw at load: " + e.message); }
  if (o.installAfter) install();
  P.F = w.Lantern.libraryFiles;
  return P;
}
function names(files) { return (files || []).map(function (f) { return f && f.name; }).sort(); }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

// keep folders through one page (window A) so that later pages (B, C...) share the fake IndexedDB, as a reopened
// browser would; the handles' permission is then set to what each scenario needs
async function remember(idb, trees) {
  var A = page({ idb: idb, picker: true }), hs = trees.map(function (t) { return dirH(A.w, t); });
  await sleep(30);
  for (var i = 0; i < hs.length; i++) { A.pickerAnswer = hs[i]; await within(A.F.addFolder(), 2000); }
  return hs;
}

(async function main() {
  // ---- 0. the module is there and is not the stub
  var S = page({ idb: new FakeIDB(), picker: true });
  var F = S.F;
  if (!F || typeof F.pick !== "function") { console.log(NAME + " does not set Lantern.libraryFiles: LIBRARY FILES CHECKS FAILED"); process.exit(1); }
  await sleep(50); resetCount();
  var pr = within(F.pick(), 300); await sleep(30);
  if (!S.lastInput) { await pr; console.log(NAME + " is still a stub (pick() shows no file input): LIBRARY FILES CHECKS FAILED"); process.exit(1); }
  S.lastInput.dispatchEvent(new S.w.Event("cancel")); await pr;
  ok("0. Lantern.libraryFiles has canFolder, pick, addFolder, remembered, gather, openAll and forget",
    ["canFolder", "pick", "addFolder", "remembered", "gather", "openAll", "forget"].every(function (k) { return typeof F[k] === "function"; }),
    ["canFolder", "pick", "addFolder", "remembered", "gather", "openAll", "forget"].filter(function (k) { return typeof F[k] !== "function"; }));
  ok("0b. the module's text is ASCII only (escapes for anything else) and has no arrow function, let, const or template literal",
    !/[^\x00-\x7e]/.test(MOD) && !ES6.test(MOD.replace(/\/\/[^\n]*/g, "")), (MOD.match(/[^\x00-\x7e]/) || MOD.replace(/\/\/[^\n]*/g, "").match(ES6) || [""])[0]);
  ok("0c. under 10,000 characters", MOD.length < 10000, MOD.length);

  // ---- 1. pick()
  resetCount();
  var P1 = page({ idb: new FakeIDB() }); await sleep(30); resetCount();
  var chosen = [new P1.w.File(["a"], "wikipedia_en_x.zim"), new P1.w.File(["b"], "other.zimaa")];
  var p1 = within(P1.F.pick(), 1500); await sleep(20);
  var inp = P1.lastInput;
  ok("1a. pick() makes an <input type=file multiple> with no accept filter and clicks it once",
    !!inp && inp.type === "file" && inp.multiple === true && !inp.getAttribute("accept") && COUNT.clicks === 1,
    inp ? { type: inp.type, multiple: inp.multiple, accept: inp.getAttribute("accept"), clicks: COUNT.clicks } : null);
  if (inp) {
    var fl = chosen.slice(); fl.item = function (i) { return fl[i] || null; };
    Object.defineProperty(inp, "files", { configurable: true, get: function () { return fl; } });
    inp.dispatchEvent(new P1.w.Event("change", { bubbles: true }));
  }
  var r1 = await p1;
  ok("1b. on change it resolves an Array of exactly the chosen File objects",
    !!r1.v && Array.isArray(r1.v) && r1.v.length === 2 && r1.v[0] === chosen[0] && r1.v[1] === chosen[1], r1.hung ? "hung" : r1.threw || names(r1.v));
  var p1c = within(P1.F.pick(), 1500); await sleep(20);
  var inp2 = P1.lastInput;
  if (inp2 && inp2 !== inp) inp2.dispatchEvent(new P1.w.Event("cancel"));
  var r1c = await p1c;
  ok("1c. a second pick() makes a new input; cancelled, it resolves [] and does not hang", inp2 !== inp && !!r1c.v && Array.isArray(r1c.v) && r1c.v.length === 0, r1c);

  // ---- 2. canFolder follows showDirectoryPicker
  var P2a = page({ idb: new FakeIDB(), picker: true }), P2b = page({ idb: new FakeIDB() });
  ok("2. canFolder() is true with showDirectoryPicker and false without it", P2a.F.canFolder() === true && P2b.F.canFolder() === false, [P2a.F.canFolder(), P2b.F.canFolder()]);
  var r2 = await within(P2b.F.addFolder(), 1000);
  ok("2b. without showDirectoryPicker addFolder() resolves \x22\x22 and throws nothing", r2.v === "", r2);

  // ---- 3. addFolder, remembered, forget; its own database only
  resetCount();
  var idb3 = new FakeIDB(), P3 = page({ idb: idb3, picker: true }); await sleep(30);
  var lib3 = dirH(P3.w, libraryTree()), stick3 = dirH(P3.w, { id: "stick", name: "Stick", kids: [["stickz", "stick_book.zim", 130]] });
  P3.pickerAnswer = lib3;
  var a3 = await within(P3.F.addFolder(), 2000);
  P3.pickerAnswer = stick3;
  var b3 = await within(P3.F.addFolder(), 2000);
  P3.pickerAnswer = dirH(P3.w, libraryTree());   // the same folder picked again (a new handle to the same entry)
  var c3 = await within(P3.F.addFolder(), 2000);
  P3.pickerAnswer = function () { return Promise.reject(Object.assign(new Error("The user aborted a request."), { name: "AbortError" })); };
  var d3 = await within(P3.F.addFolder(), 2000);
  var rem3 = await within(P3.F.remembered(), 2000);
  ok("3a. addFolder() resolves the folder's name; cancelled it resolves \x22\x22", a3.v === "library" && b3.v === "Stick" && c3.v === "library" && d3.v === "", [a3, b3, c3, d3]);
  ok("3b. the picker is asked for reading", !!P3.pickerOpts && P3.pickerOpts.mode === "read", P3.pickerOpts);
  ok("3c. remembered() lists each folder once, as {name, granted}, in the order added",
    !!rem3.v && same(rem3.v.map(function (r) { return [r.name, r.granted]; }), [["library", true], ["Stick", true]]), rem3);
  ok("3d. folders are kept in IndexedDB \x22lantern-library\x22, store \x22folders\x22, and \x22llm-workbench\x22 is never opened",
    idb3.opened.indexOf("lantern-library") >= 0 && idb3.opened.indexOf("llm-workbench") < 0 && !!idb3.dbs["lantern-library"] && !!idb3.dbs["lantern-library"].stores.folders &&
    idb3.dbs["lantern-library"].stores.folders.rows.length === 2, { opened: idb3.opened, stores: idb3.dbs["lantern-library"] ? Object.keys(idb3.dbs["lantern-library"].stores) : null });
  var P3b = page({ idb: idb3, picker: true }); await sleep(30);
  var rem3b = await within(P3b.F.remembered(), 2000);
  ok("3e. a page opened later remembers the same folders", !!rem3b.v && same(rem3b.v.map(function (r) { return r.name; }), ["library", "Stick"]), rem3b);
  var f3 = await within(P3b.F.forget(), 2000), rem3c = await within(P3b.F.remembered(), 2000);
  ok("3f. forget() forgets them all", !f3.threw && !f3.hung && !!rem3c.v && rem3c.v.length === 0 && !!idb3.dbs["lantern-library"] && !!idb3.dbs["lantern-library"].stores.folders && idb3.dbs["lantern-library"].stores.folders.rows.length === 0, [f3, rem3c]);

  // ---- 4. gather(false), gather(true), Lantern.llm.folders present and absent
  var idb4 = new FakeIDB();
  var own4 = await remember(idb4, [libraryTree(), { id: "stick", name: "Stick", kids: [["stickz", "stick_book.zim", 130]] }]);
  own4[1]._root.perm = "prompt";   // the stick's folder: asked again since the browser was closed
  var models4 = null, other4 = null;
  function rows4(w) {
    models4 = models4 || dirH(w, lanternTree());
    other4 = other4 || dirH(w, { id: "other", name: "Other", perm: "prompt", kids: [["otherz", "other_book.zim", 140]] });
    return [{ id: 1, name: "Lantern", handle: models4, granted: models4._root.perm === "granted" }, { id: 2, name: "Other", handle: other4, granted: other4._root.perm === "granted" }];
  }
  // the handles kept by window A are what window B reads back from the fake database: reuse them
  var P4 = page({ idb: idb4, llmRows: rows4 }); await sleep(100); resetCount();
  var g4 = await within(P4.F.gather(false), 3000);
  ok("4a. gather(false) gives every .zim/.zimaa/.ZIM two levels down in the granted folders, each once (the same files reached through the models folder too)",
    !!g4.v && same(names(g4.v), WANT_LIBRARY), g4.v ? names(g4.v) : g4);
  ok("4b. gather(false) asks for nothing (requestPermission 0 times) and skips the folders not granted", COUNT.request === 0 && !!g4.v && names(g4.v).indexOf("stick_book.zim") < 0 && names(g4.v).indexOf("other_book.zim") < 0, { request: COUNT.request });
  ok("4c. the third level down is never opened", COUNT.walked.indexOf("sub3") < 0, COUNT.walked);
  ok("4d. what it gives are File objects", !!g4.v && g4.v.every(function (f) { return f instanceof P4.w.File || f instanceof P4.w.Blob; }));
  resetCount();
  var g4t = await within(P4.F.gather(true), 3000);
  ok("4e. gather(true) asks the folders not granted (own and the models' rows) and then gives their files too",
    !!g4t.v && same(names(g4t.v), WANT_LIBRARY.concat(["other_book.zim", "stick_book.zim"]).sort()) && COUNT.request >= 2 && COUNT.request <= 4,
    { got: g4t.v ? names(g4t.v) : g4t, request: COUNT.request });
  // the models' folders absent
  var idb4b = new FakeIDB(); await remember(idb4b, [libraryTree()]);
  var P4b = page({ idb: idb4b }); await sleep(100);
  var g4b = await within(P4b.F.gather(false), 3000);
  ok("4f. without Lantern.llm.folders gather(false) gives the own folders' files", !!g4b.v && same(names(g4b.v), WANT_LIBRARY), g4b.v ? names(g4b.v) : g4b);
  // only the models' folder (nothing of its own kept)
  models4 = null; other4 = null;
  var P4c = page({ idb: new FakeIDB(), llmRows: rows4 }); await sleep(100); resetCount();
  var g4c = await within(P4c.F.gather(false), 3000);
  ok("4g. with only a granted models folder, gather(false) finds the library in it (two levels down: library/ and library/sub1/) and asks nothing",
    !!g4c.v && same(names(g4c.v), ["OLD_BOOK.ZIM", "deep_book.zim", "split_book.zimaa", "split_book.zimab", "wikipedia_en_all_mini_2026-09.zim"]) && COUNT.request === 0,
    { got: g4c.v ? names(g4c.v) : g4c, request: COUNT.request });

  // ---- 5. openAll
  var P5 = page({ idb: new FakeIDB() }); await sleep(30);
  var files5 = [new P5.w.File(["x"], "a.zim"), new P5.w.File(["y"], "b.zimaa")];
  var r5 = await within(P5.F.openAll(files5), 2000);
  ok("5a. openAll(files) gives the files to Lantern.zimSource.fromFiles, its sources to Lantern.libraryLocal.open, and resolves what open resolved",
    P5.fromFiles.length === 1 && same(names(P5.fromFiles[0]), ["a.zim", "b.zimaa"]) && P5.opens.length === 1 && same(P5.opens[0].map(function (s) { return s.name; }), ["a.zim", "b.zimaa"]) && r5.v === P5.openResult,
    { fromFiles: P5.fromFiles.length, opens: P5.opens.length, r: r5.threw || r5.hung });
  var P5p = page({ idb: new FakeIDB(), sourcePromise: true }); await sleep(30);
  var r5p = await within(P5p.F.openAll([new P5p.w.File(["x"], "a.zim")]), 2000);
  ok("5b. a fromFiles that answers a Promise works the same", P5p.opens.length === 1 && Array.isArray(P5p.opens[0]) && P5p.opens[0].length === 1 && r5p.v === P5p.openResult, r5p);
  var P5n = page({ idb: new FakeIDB(), local: false }), P5s = page({ idb: new FakeIDB(), source: false }); await sleep(30);
  var r5n = await within(P5n.F.openAll([new P5n.w.File(["x"], "a.zim")]), 2000), r5s = await within(P5s.F.openAll([new P5s.w.File(["x"], "a.zim")]), 2000);
  ok("5c. without Lantern.libraryLocal, or without Lantern.zimSource, openAll resolves null and throws nothing", r5n.v === null && r5s.v === null && P5s.opens.length === 0, [r5n, r5s]);
  var idb5 = new FakeIDB(); await remember(idb5, [libraryTree()]);
  var P5g = page({ idb: idb5 }); await sleep(100); P5g.opens.length = 0; P5g.fromFiles.length = 0;
  var r5g = await within(P5g.F.openAll(null, false), 3000);
  ok("5d. openAll(null) gathers first (no asking) and opens what it found", P5g.fromFiles.length === 1 && same(names(P5g.fromFiles[0]), WANT_LIBRARY) && r5g.v === P5g.openResult, { fromFiles: P5g.fromFiles.map(names), r: r5g });
  var P5l = page({ idb: new FakeIDB(), installAfter: true }); await sleep(30);
  var r5l = await within(P5l.F.openAll([new P5l.w.File(["x"], "a.zim")]), 2000);
  ok("5e. hooks installed after the module's text ran are found at call time", P5l.opens.length === 1 && r5l.v === P5l.openResult, r5l);

  // ---- 6. at page open
  var idb6 = new FakeIDB(); await remember(idb6, [libraryTree()]); resetCount();
  var P6 = page({ idb: idb6 }); await sleep(1500);
  ok("6a. every remembered folder granted: at page open the library opens by itself, once, with the folder's files",
    P6.opens.length === 1 && P6.fromFiles.length === 1 && same(names(P6.fromFiles[0]), WANT_LIBRARY), { opens: P6.opens.length, files: P6.fromFiles.map(names) });
  ok("6b. ... and nothing was asked or shown", COUNT.request === 0 && COUNT.picker === 0 && COUNT.inputs === 0 && COUNT.clicks === 0, COUNT);
  var idb6b = new FakeIDB(), hs6b = await remember(idb6b, [libraryTree(), { id: "stick", name: "Stick", kids: [["stickz", "stick_book.zim", 130]] }]);
  hs6b[1]._root.perm = "prompt"; resetCount();
  var P6b = page({ idb: idb6b, picker: true }); await sleep(1500);
  ok("6c. one remembered folder not granted: nothing is opened, nothing asked, nothing shown",
    P6b.opens.length === 0 && COUNT.request === 0 && COUNT.picker === 0 && COUNT.inputs === 0 && COUNT.clicks === 0, { opens: P6b.opens.length, count: COUNT });
  models4 = null; other4 = null; resetCount();
  var P6c = page({ idb: new FakeIDB(), picker: true, llmRows: rows4 }); await sleep(1500);
  ok("6d. nothing of its own kept, a granted models folder holding the library: it opens by itself, asking nothing (the ungranted models row is not asked)",
    P6c.opens.length === 1 && P6c.fromFiles.length === 1 && same(names(P6c.fromFiles[0]), ["OLD_BOOK.ZIM", "deep_book.zim", "split_book.zimaa", "split_book.zimab", "wikipedia_en_all_mini_2026-09.zim"]) &&
    COUNT.request === 0 && COUNT.picker === 0 && COUNT.inputs === 0, { opens: P6c.opens.length, count: COUNT });
  resetCount();
  var P6d = page({ idb: new FakeIDB(), picker: true }); await sleep(1500);
  ok("6e. nothing kept at all: nothing opened, asked or shown", P6d.opens.length === 0 && COUNT.request === 0 && COUNT.picker === 0 && COUNT.inputs === 0 && COUNT.clicks === 0, { opens: P6d.opens.length, count: COUNT });
  ok("6f. no page threw an error (load, event handlers)", [S, P1, P2a, P2b, P3, P3b, P4, P4b, P4c, P5, P5p, P5n, P5s, P5g, P5l, P6, P6b, P6c, P6d].every(function (p) { return !p.errs.length; }),
    [].concat.apply([], [S, P1, P3, P4, P5, P6, P6b, P6c].map(function (p) { return p.errs; })).slice(0, 4));

  // ---- 7. a browser that keeps nothing (a private window), and one with no IndexedDB
  var bad = [];
  for (var mode of ["throws", "none"]) {
    resetCount();
    var P7 = page({ idb: mode, picker: true, llmRows: function (w) { return []; } }); await sleep(600);
    P7.pickerAnswer = dirH(P7.w, libraryTree());
    var res = {
      remembered: await within(P7.F.remembered(), 2000), gather0: await within(P7.F.gather(false), 2000), gather1: await within(P7.F.gather(true), 2000),
      add: await within(P7.F.addFolder(), 2000), forget: await within(P7.F.forget(), 2000), openAll: await within(P7.F.openAll([new P7.w.File(["x"], "a.zim")]), 2000)
    };
    if (!(res.remembered.v && Array.isArray(res.remembered.v))) bad.push(mode + " remembered " + JSON.stringify(res.remembered));
    if (!(res.gather0.v && Array.isArray(res.gather0.v))) bad.push(mode + " gather(false) " + JSON.stringify(res.gather0));
    if (!(res.gather1.v && Array.isArray(res.gather1.v))) bad.push(mode + " gather(true) " + JSON.stringify(res.gather1));
    if (typeof res.add.v !== "string") bad.push(mode + " addFolder " + JSON.stringify(res.add));
    if (res.forget.threw || res.forget.hung) bad.push(mode + " forget " + JSON.stringify(res.forget));
    if (res.openAll.v !== P7.openResult) bad.push(mode + " openAll " + JSON.stringify(res.openAll));
    if (P7.errs.length) bad.push(mode + " errors " + P7.errs.join("; "));
  }
  ok("7. with an IndexedDB that throws (a private window) or none at all, every method resolves and nothing throws", !bad.length, bad);

  await sleep(50);
  ok("8. no promise was left rejected and unhandled", !unhandled.length, unhandled.slice(0, 4));
  console.log(checks + " checks, " + fails + " failed");
  console.log(fails ? "LIBRARY FILES CHECKS FAILED: " + fails : "ALL LIBRARY FILES CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL the test itself threw: " + (e && e.stack || e)); console.log("LIBRARY FILES CHECKS FAILED: 1"); process.exit(1); });
