// review2_storage_1265.js -- the second reviewer's own inputs for STORAGE and
// DELETE_UNDO (1.24.65), run beside 1.24.64's STORAGE (kept in the fixtures).
// Usage: node tests/review2_storage_1265.js [lantern.inner.html]
"use strict";
var fs = require("fs"), path = require("path"), J = require("jsdom");
var FIX = path.join(__dirname, "fixtures", "review2_1265_storage");
var I = JSON.parse(fs.readFileSync(path.join(FIX, "inputs.json"), "utf8"));
var html = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var OLD = fs.readFileSync(path.join(FIX, "store_1.24.64.js"), "utf8");
var NEW = (html.match(/^Lantern\.store = \(function[\s\S]*?^\}\)\(\);/m) || [])[0];
var js = html.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var rows = 0, bad = 0;
// (the lead, 2026-12-22) the row of finding 1 is known and left in (two tabs at a full storage: asked of Adam, 0q): still
// run, its expected value unchanged, printed and counted, not failing. Named by its start: the rest of the name is counts.
var KNOWN = "NEW, two tabs: a save in a tab opened later is refused", knStill = 0, knSeen = false;
function ok(name, cond, info) {
  rows++;
  if (name.indexOf(KNOWN) === 0) {
    knSeen = true;
    if (!cond) { knStill++; console.log("known  " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 400))); }
    else console.log("KNOWN NOW RIGHT, take it out of KNOWN: " + name);
    return;
  }
  if (!cond) { bad++; console.log("FAIL  " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 400))); }
}
// A page's storage with a quota, and Lantern.store run on it by itself.
function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
var COST = {
  chars: function (s) { return s.length; },
  // WebKit: a text of Latin-1 letters is one byte a letter, any other text two
  webkit: function (s) { return /[^\u0000-\u00ff]/.test(s) ? 2 * s.length : s.length; },
  utf8: function (s) { return Buffer.byteLength(s, "utf8"); }
};
// Disk: one origin; tabs are attached; events reach the other tabs when pump() is called
function Disk(quota, cost) { this.m = new Map(); this.quota = quota; this.cost = COST[cost || "chars"]; this.tabs = []; this.q = []; this.by = {}; this.log = []; }
Disk.prototype.used = function () { var n = 0, c = this.cost; this.m.forEach(function (v, k) { n += c(k) + c(v); }); return n; };
Disk.prototype.write = function (tab, k, v) {
  k = String(k); v = String(v);
  var old = this.m.has(k) ? this.m.get(k) : null, c = this.cost;
  var add = c(k) + c(v) - (old === null ? 0 : c(k) + c(old));
  if (add > 0 && this.used() + add > this.quota) { var e = new Error("full"); e.name = "QuotaExceededError"; throw e; }
  if (old === v) return;
  this.m.set(k, v); this.by[k] = tab; this.log.push({ tab: tab, k: k, old: old, v: v }); this.fire(tab, k, old, v);
};
Disk.prototype.erase = function (tab, k) { k = String(k); if (!this.m.has(k)) return; var old = this.m.get(k); this.m.delete(k); this.by[k] = tab; this.log.push({ tab: tab, k: k, old: old, v: null }); this.fire(tab, k, old, null); };
Disk.prototype.fire = function (tab, k, o, v) { var q = this.q; this.tabs.forEach(function (t) { if (t !== tab) q.push([t, { key: k, oldValue: o, newValue: v }]); }); };
Disk.prototype.pump = function () { var n = 0; while (this.q.length) { if (++n > 5000) throw new Error("events without end"); var x = this.q.shift(); if (this.tabs.indexOf(x[0]) >= 0) x[0].hear.forEach(function (fn) { fn(x[1]); }); } };
Disk.prototype.state = function () { var o = {}; this.m.forEach(function (v, k) { o[k] = v; }); return o; };
Disk.prototype.close = function (tab) { this.tabs = this.tabs.filter(function (t) { return t !== tab; }); };
function storage(disk, tab) {
  var ls = { getItem: function (k) { return disk.m.has(k) ? disk.m.get(k) : null; }, setItem: function (k, v) { disk.write(tab, k, v); }, removeItem: function (k) { disk.erase(tab, k); }, key: function (i) { return Array.from(disk.m.keys())[i] || null; } };
  Object.defineProperty(ls, "length", { get: function () { return disk.m.size; } });
  return ls;
}
// open(code, disk, clock, blocked): a tab with Lantern.store in it
function open(code, disk, clock, blocked) {
  var tab = { hear: [], bars: 0 };
  function node(tag) { return { tag: tag, style: {}, kids: [], parentNode: null, setAttribute: function () {}, appendChild: function (c) { c.parentNode = this; this.kids.push(c); return c; }, removeChild: function (c) { this.kids.splice(this.kids.indexOf(c), 1); c.parentNode = null; }, contains: function (c) { return this.kids.indexOf(c) >= 0; } }; }
  var body = node("body");
  var ls = storage(disk, tab);
  if (blocked) ls = new Proxy({}, { get: function () { throw new Error("SecurityError"); } });
  var win = { addEventListener: function (t, fn) { if (t === "storage") tab.hear.push(fn); } };
  var L = {}, D = { now: function () { return clock.t; } };
  disk.tabs.push(tab);
  new Function("Lantern", "localStorage", "window", "document", "Date", code)(L, ls, win, { body: body, createElement: node, createTextNode: function (t) { return { text: t }; } }, D);
  tab.S = L.store; tab.body = body;
  tab.bar = function () { return body.kids.length > 0; };
  tab.dismiss = function () { if (body.kids[0]) body.kids[0].kids[1].onclick(); };
  tab.told = [];
  if (L.store.onSaved) L.store.onSaved(function (e) { tab.told.push(e); });
  return tab;
}
// ---- 1. sittings in one tab -------------------------------------------------
var ONE = ["writer.docs", "sheet.docs", "slides.docs", "cards.decks", "a", "ledger.entries"];
function length(r, cur, free, quota) {
  var m = r();
  return Math.max(0, m < 0.35 ? cur + free + Math.floor(r() * 7) - 17 : m < 0.6 ? Math.floor(r() * cur) : m < 0.8 ? Math.floor(cur + r() * 30) : Math.floor(r() * quota * 0.8));
}
function oneSitting(seed) {
  var r = rng(seed), cost = I.one.costs[seed % 3], quota = 60 + Math.floor(r() * 500), clk = { t: 1e6 }, why = "", n = 0, given = {}, i, k, x, v, a, b, ch;
  var dn = new Disk(quota, cost), dO = new Disk(quota, cost), tn = open(NEW, dn, clk), to = open(OLD, dO, clk), keys = ONE.slice(0, 2 + Math.floor(r() * 5));
  function no(s) { if (!why) why = "step " + i + " " + k + ": " + s; }
  function at(d, q) { var y = d.m.get("lantern." + q); return given[q].lastIndexOf(y === undefined ? null : y); }
  keys.forEach(function (q) { given[q] = [null]; });
  for (i = 0; i < I.one.steps && !why; i++) {
    clk.t += Math.floor(r() * r() * 60000); k = keys[Math.floor(r() * keys.length)]; x = r();
    if (x < 0.72) {
      ch = r() < 0.2 ? "\u20ac" : r() < 0.2 ? "\u00e9" : "x";
      v = { n: ++n, s: (r() < 0.5 ? ch : "x").repeat(Math.max(0, length(r, (dn.m.get("lantern." + k) || "").length, quota - dn.used(), quota) - 10)) + ch };
      given[k].push(JSON.stringify(v));
      a = tn.S.set(k, v); b = to.S.set(k, v);
      if (a !== b) no("set gave " + a + ", 1.24.64 " + b);
      if (tn.S.ok() !== to.S.ok()) no("ok() differs from 1.24.64's");
    } else if (x < 0.84) { given[k].push(null); tn.S.remove(k); to.S.remove(k); }
    else if (x < 0.88) tn.S.retry();
    else if (x < 0.92) { tn.dismiss(); to.dismiss(); }
    else if (x < 0.95) { // Lantern is closed and opened again: both go on from what the candidate left
      dn.close(tn); dO = new Disk(quota, cost); dn.m.forEach(function (y, q) { dO.m.set(q, y); });
      keys.forEach(function (q) { var y = dn.m.get("lantern." + q); given[q] = [y === undefined ? null : y]; });
      tn = open(NEW, dn, clk); to = open(OLD, dO, clk);
    }
    var wait = tn.S.pending();
    if (!wait.length && tn.bar()) no("the bar stands with nothing waiting");
    keys.forEach(function (q) {
      var p = at(dn, q), o = at(dO, q);
      if (JSON.stringify(tn.S.get(q, null)) !== JSON.stringify(to.S.get(q, null))) no(q + " reads otherwise than in 1.24.64");
      if (p < 0) no("the disk holds what nobody gave " + q);
      if (p < o) no("the disk holds an older " + q + " than 1.24.64's");
      if (tn.S.persistent && (wait.indexOf(q) >= 0) !== (p !== given[q].length - 1)) no("pending() is wrong of " + q);
    });
  }
  return why;
}
(function () {
  for (var s = I.one.from; s < I.one.to; s++) { var w = oneSitting(s); ok("one tab, seed " + s, !w, w); }
})();
I.script.forEach(function (c) {
  var t = open(NEW, new Disk(c.quota), { t: 1e6 });
  // lengths are of the key as it is stored and its value together
  c["do"].forEach(function (d, i) {
    var got = true, want = d[d.length - 1];
    if (d[0] === "set") got = t.S.set(d[1], "x".repeat(d[2] - 2 - ("lantern." + d[1]).length));
    else if (d[0] === "remove") { t.S.remove(d[1]); want = true; }
    else if (d[0] === "pending") got = t.S.pending().sort().join(",");
    else got = t.bar();
    ok("script (" + c.why + ") step " + (i + 1) + " " + d.join(" "), got === want, got);
  });
});

// ---- 2. sittings in two tabs ------------------------------------------------
var worse = 0, worseAt = null;
function twoSitting(seed) {
  var r = rng(seed), quota = 80 + Math.floor(r() * 400), late = r() < 0.4, clk = { t: 1e6 }, why = "", n = 0, i, k, x, v, a, b, refused = false;
  var dn = new Disk(quota), dO = new Disk(quota), tn = [open(NEW, dn, clk)], to = [open(OLD, dO, clk)], second = 5 + Math.floor(r() * 20), keys = ONE.slice(0, 4);
  function no(s) { if (!why) why = "step " + i + " " + k + ": " + s; }
  function ear(t) { t.mine = {}; t.heard = false; t.hear.push(function (e) { if (/^(lantern\.|__lantern_)/.test(e.key)) t.heard = true; }); return t; }
  ear(tn[0]);
  for (i = 0; i < I.two.steps && !why; i++) {
    clk.t += Math.floor(r() * 60000);
    if (i === second) { tn.push(ear(open(NEW, dn, clk))); to.push(open(OLD, dO, clk)); dn.pump(); dO.pump(); }
    var w = Math.floor(r() * tn.length), t = tn[w], from = dn.log.length, was = dn.state(), hand = false, asked = false;
    k = keys[Math.floor(r() * 4)]; x = r();
    if (x < 0.75) {
      v = { n: ++n, s: "x".repeat(Math.max(0, length(r, (dn.m.get("lantern." + k) || "").length, quota - dn.used(), quota) - 10)) };
      var waited = t.S.pending().indexOf(k) >= 0;
      a = t.S.set(k, v); b = to[w].S.set(k, v); asked = true;
      if (!a && !waited) (t.mine[k] = t.mine[k] || []).push(was["lantern." + k] === undefined ? null : was["lantern." + k]);
      if (tn.length < 2 && a !== b) no("set gave " + a + ", 1.24.64 " + b);
      if (tn.length > 1 && b && !a && !refused) { refused = true; worse++; worseAt = worseAt || [seed, i, k]; }
      if (!a && t.S.pending().indexOf(k) < 0) no("a refused save is not among those waiting");
    } else if (x < 0.85) { t.S.remove(k); to[w].S.remove(k); asked = true; }
    else if (x < 0.88) { t.S.retry(); hand = true; }
    dn.log.slice(from).forEach(function (e) {
      var q = e.k.slice(8);
      if (e.k.indexOf("lantern.")) return;
      if (!(asked && q === k) && (t.mine[q] || []).indexOf(e.old) < 0) no("written unasked over another tab's " + q);
      (t.mine[q] = t.mine[q] || []).push(e.v);
    });
    if (t.heard && !hand && t.told.some(function (e) { return e.ok; })) no("tried unasked though another tab was heard");
    t.told = [];
    if (!late || r() < 0.3) { dn.pump(); dO.pump(); }
  }
  return why;
}
(function () {
  for (var s = I.two.from; s < I.two.to; s++) { var w = twoSitting(s); ok("two tabs, seed " + s, !w, w); }
})();
// the same made small: a letter waits in tab 1, is saved unasked when room is
// made; then tab 2 is opened and saves something 1.24.64 had room for
(function () {
  function run(code) {
    var d = new Disk(400), clk = { t: 1e6 }, one = open(code, d, clk), two;
    one.S.set("big", "b".repeat(330)); one.S.set("letter", "l".repeat(100)); one.S.set("big", "b".repeat(230));
    two = open(code, d, clk); d.pump();
    return { took: two.S.set("next", "n".repeat(80)), two: two, one: one, d: d };
  }
  var o = run(OLD), n = run(NEW);
  ok("NEW, two tabs: a save in a tab opened later is refused where 1.24.64 kept it (the other tab's unasked save cannot give way; and in " + worse + " of " + (I.two.to - I.two.from) + " sittings, first at " + JSON.stringify(worseAt) + ")", !(o.took && !n.took), { was: o.took, now: n.took });
  ok("...it is said and kept in that tab", n.took || (n.two.bar() && n.two.S.get("next").length === 80));
  n.one.S.set("big", "b"); n.d.pump(); n.two.S.retry();
  ok("...and a try by hand saves it once there is room", !n.two.S.pending().length && n.d.m.has("lantern.next") && n.d.m.has("lantern.letter"));
})();
(function () {
  var d = new Disk(100), t = open(NEW, d, { t: 1 }, true);
  ok("blocked storage: kept in memory, nothing is said to wait", t.S.persistent === false && t.S.set("a", [1]) === true && t.S.get("a")[0] === 1 && !t.S.pending().length && !t.S.retry().length && !t.bar() && t.S.onDisk("a") === null);
})();

// ---- 3. the lists, in the whole page ---------------------------------------
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function boot(disk, blocked) {
  var vc = new J.VirtualConsole(), t = { errs: [], hear: [] };
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) t.errs.push(String(e.message).slice(0, 200)); });
  var w = t.w = new J.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc }).window;
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("offline")); };
  Object.defineProperty(w, "localStorage", { get: function () { if (blocked) throw new Error("SecurityError"); return storage(disk, t); } });
  t.hear.push(function (e) { var ev = new w.Event("storage"); ev.key = e.key; ev.newValue = e.newValue; w.dispatchEvent(ev); });
  disk.tabs.push(t); w.eval(js); t.S = w.Lantern.store;
  t.go = function (h) { w.location.hash = h; return sleep(25); };
  t.titles = function () { return Array.from(w.document.querySelectorAll("main .list .t")).map(function (e) { return e.textContent; }); };
  t.del = function (title) {
    var it = Array.from(w.document.querySelectorAll("main .list .item")).filter(function (e) { return e.querySelector(".t").textContent === title; })[0];
    Array.from(it.querySelectorAll("button")).filter(function (b) { return b.textContent === "Delete"; })[0].click();
    return sleep(5);
  };
  t.words = function () { var b = w.document.getElementById("del-undo"); return b ? b.textContent : ""; };
  t.can = function () { return !!w.document.getElementById("del-undo-btn"); };
  t.undo = function () { var b = w.document.getElementById("del-undo-btn"); if (b) b.click(); return sleep(5); };
  t.says = function () { return !!w.document.querySelector("body > [role=alert]"); };
  t.close = function () { disk.close(t); w.close(); };
  return t;
}
function diskOf(quota, key, docs) { var d = new Disk(quota), m = {}; docs.forEach(function (x) { m[x.id] = x; }); d.m.set("lantern." + key, JSON.stringify(m)); return d; }
function letter(id, title, n) { return { id: id, title: title, html: "<p>" + "w".repeat(n) + "</p>", words: 1, updated: 1700000000000 + n }; }
function onDisk(d, key) { return JSON.parse(d.m.get("lantern." + (key || "writer.docs")) || "{}"); }
async function lists() {
  var tile, t, d, i;
  for (tile in I.page) {
    var P = I.page[tile], first, own = P.docs.length;
    d = diskOf(5e6, P.key, P.docs); t = boot(d); await t.go("#" + tile); first = t.titles();
    for (i = 0; i < own; i++) await t.del(first[i]);
    ok(tile + ": all deleted, the last one offered back", t.can() && /^Deleted .*\. Undo works/.test(t.words()) && !Object.keys(onDisk(d, P.key)).length, t.words());
    for (i = 0; i < own; i++) { ok(tile + ": an Undo is there for each (" + (i + 1) + ")", t.can(), t.words()); await t.undo(); ok(tile + ": ...and says it is back", / is back\.(?:Undo delete)?$/.test(t.words()), t.words()); }
    ok(tile + ": every document as it was, on the disk", P.docs.every(function (x) { return JSON.stringify(onDisk(d, P.key)[x.id]) === JSON.stringify(x); }), onDisk(d, P.key));
    ok(tile + ": the list in its old order", JSON.stringify(t.titles()) === JSON.stringify(first), t.titles());
    ok(tile + ": no further offer", !t.can());
    await t.del(first[0]); await t.go(""); ok(tile + ": the offer goes with the list", !t.words()); await t.go("#" + tile);
    ok(tile + ": ...and does not come back", !t.words() && Object.keys(onDisk(d, P.key)).length === own - 1 && !t.errs.length, t.errs);
    t.close();
  }
  // a new empty sheet, left by closing Lantern, stands in the list next time
  d = diskOf(5e6, "sheet.docs", [I.page.sheet.docs[0]]); t = boot(d); await t.go("#sheet");
  Array.from(t.w.document.querySelectorAll("main button")).filter(function (b) { return b.textContent === "+ New sheet"; })[0].click(); await sleep(20); t.close();
  t = boot(d); await t.go("#sheet"); await t.del("Seed count");
  ok("Sheets: a deleted sheet is offered back", t.can());
  await t.del("Untitled sheet");
  ok("tool: Sheets: the offer of an earlier deletion stays when an empty untitled sheet is deleted after it", t.can(), t.words()); t.close();

  // no room: a letter too big to save waits, and with it every change of the list
  d = diskOf(400, "writer.docs", [letter("a", "Saved one", 50)]); t = boot(d); await t.go("#writer");
  t.S.collection("writer.docs").put(letter("b", "Too big", 900)); t.S.collection("writer.docs").put(letter("c", "Never saved", 10));
  await t.go("#"); await t.go("#writer");
  await t.del("Saved one"); ok("no room: the deletion of a saved letter says the saved copy stays", /saved copy stays/.test(t.words()) && !!onDisk(d).a, t.words());
  await t.undo(); ok("no room: its Undo says it is back, as the disk has it", /is back\.$/.test(t.words()) && !!onDisk(d).a, t.words());
  await t.del("Never saved"); ok("tool: no room: a letter that never was saved has no \u201csaved copy\u201d that stays", !/saved copy stays/.test(t.words()) || !!onDisk(d).c, t.words());
  await t.undo(); ok("no room: its Undo says only until Lantern is closed", /only until Lantern is closed/.test(t.words()), t.words());
  await t.del("Too big"); ok("the big one deleted: the rest is saved and the bar goes", !t.S.pending().length && !t.says() && !!onDisk(d).a && !!onDisk(d).c);
  await t.undo(); ok("...its Undo is refused, and says so", /only until Lantern is closed/.test(t.words()) && t.says() && !onDisk(d).b && !!onDisk(d).a, t.words()); t.close();

  // the room a deletion makes is taken by what waited; Undo takes it back
  d = diskOf(700, "writer.docs", [letter("a", "Long", 250), letter("b", "Short", 50)]); t = boot(d); await t.go("#writer");
  t.S.set("ledger.entries", [{ a: "z".repeat(400) }]); await t.del("Long");
  ok("a deletion lets what waited be saved", !t.S.pending().length && !t.says() && d.m.has("lantern.ledger.entries"));
  await t.undo(); ok("...and Undo still puts the letter back on the disk; the other waits again, and the bar says so", /is back\.$/.test(t.words()) && !!onDisk(d).a && t.S.pending().join() === "ledger.entries" && t.says(), t.words()); t.close();

  // another tab has put it there again
  d = diskOf(5e6, "writer.docs", [letter("a", "Mine", 50)]); t = boot(d); await t.go("#writer"); await t.del("Mine");
  d.write({}, "lantern.writer.docs", JSON.stringify({ a: letter("a", "Theirs", 60) })); d.pump(); await t.undo();
  ok("another tab's copy is not written over", onDisk(d).a.title === "Theirs" && /already in the list/.test(t.words()), t.words()); t.close();

  t = boot(new Disk(10), true); await t.go("#writer"); t.S.collection("writer.docs").put(letter("a", "Mine", 5)); await t.go("#"); await t.go("#writer"); await t.del("Mine"); await t.undo();
  ok("blocked storage: Undo works and does not say it was saved", t.titles()[0] === "Mine" && /only until Lantern is closed/.test(t.words()), t.words()); t.close();

  // Writer's own line under the page
  d = diskOf(500, "writer.docs", [letter("a", "Mine", 50)]); t = boot(d); await t.go("#writer"); t.w.document.querySelector("main .list .grow").click(); await sleep(10);
  var page = t.w.document.querySelector("main [contenteditable]"), says = function () { return Array.from(t.w.document.querySelectorAll("main *")).filter(function (e) { return !e.children.length && /\u00b7 (?:NOT )?saved/.test(e.textContent); }).map(function (e) { return e.textContent; }).join(); };
  t.S.set("ledger.entries", [{ a: "z".repeat(200) }]); page.innerHTML = "<p>" + "k".repeat(300) + "</p>"; page.dispatchEvent(new t.w.Event("input", { bubbles: true })); await sleep(750);
  ok("Writer: refused, and the line says NOT saved", /NOT saved/.test(says()), says());
  t.S.remove("ledger.entries"); ok("Writer: saved by itself, and the line says saved", /\u00b7 saved$/.test(says()) && /k{300}/.test(onDisk(d).a.html), says());
  t.S.set("ledger.entries", [{ a: "z".repeat(200) }]); ok("Writer: gave way, and the line says NOT saved again", /NOT saved/.test(says()) && t.says() && /w{50}/.test(onDisk(d).a.html), says());
  ok("no page errors", !t.errs.length, t.errs); t.close();
}
lists().catch(function (e) { ok("the lists ran to the end", false, String(e && e.stack)); }).then(function () {
  // (the lead, 2026-12-22) the known row is said at every run; one no longer made is a failure
  if (!knSeen) { bad++; console.log("FAIL  the known row is no longer made: " + KNOWN); }
  console.log("known, left in (two tabs at a full storage: asked of Adam, 0q): " + knStill);
  console.log(bad ? "REVIEW2 STORAGE 1265 FAILED (" + bad + " of " + rows + ")" : "ALL REVIEW2 STORAGE 1265 CHECKS PASS (" + (rows - knStill) + " right, " + knStill + " known)");
  process.exit(bad ? 1 : 0);
});
