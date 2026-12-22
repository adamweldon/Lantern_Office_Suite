// review_storage_1265.js -- a reviewer's own inputs against order r1 of 1.24.65 (STORAGE's waiting saves,
// DELETE_UNDO), by someone who did not write the code. Inputs: tests/fixtures/review_1265_storage/inputs.json;
// what was found: FINDINGS.md there. A row that fails is a finding: it is not to be bent to pass.
// Usage: node tests/review_storage_1265.js [inner source]
"use strict";
var J = require("jsdom"), fs = require("fs"), path = require("path");
var IN = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1265_storage", "inputs.json"), "utf8"));
var inner = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var storeJs = js.match(/\/\/ MODULE: STORAGE - START\n[\s\S]*?\/\/ MODULE: STORAGE - END\n/)[0];
var fails = 0, passes = 0, verbose = process.env.VERBOSE;
function ok(name, cond, info) { if (cond) { passes++; if (verbose) console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 300))); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function big(n, c) { return new Array(n + 1).join(c || "x"); }
function bars(w) { return Array.prototype.filter.call(w.document.querySelectorAll("[role=alert]"), function (b) { return /^Not saved/.test(b.textContent); }).length; }
function diskOf(w, k) { var r = w.localStorage.getItem("lantern." + k); return r === null ? null : JSON.parse(r); }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

// ---- 1. STORAGE alone, step by step ----
function small(quota) {
  var w = new J.JSDOM("<!DOCTYPE html><body></body>", { url: "https://example.org/", runScripts: "outside-only", storageQuota: quota }).window;
  w.eval("window.Lantern = {};\n" + storeJs);
  return w;
}
function val(t) { return t ? big(+t.slice(1), t.charAt(0)) : null; }
function brief(v) { return typeof v === "string" ? v.charAt(0) + v.length : v; }
IN.store.forEach(function (r) {
  var w = small(r.quota), S = w.Lantern.store, bad = [], k;
  r.steps.forEach(function (s) {
    var p = s.split(" "), got;
    try {
      if (p[0] === "set" || p[0] === "refused") { got = S.set(p[1], val(p[2])); if (got !== (p[0] === "set") || S.ok() !== got) bad.push(s + " -> " + got + ", ok " + S.ok()); }
      else if (p[0] === "rm") S.remove(p[1]);
      else if (p[0] === "retry") { if (S.retry) S.retry(); }
      else if (p[0] === "erase") S.keys().forEach(function (x) { S.remove(x); });
      else if (p[0] === "tab") w.localStorage.setItem("lantern." + p[1], JSON.stringify(val(p[2])));
      else if (p[0] === "tabrm") w.localStorage.removeItem("lantern." + p[1]);
    } catch (e) { bad.push(s + " threw " + e.message); }
  });
  for (k in r.want.disk) if (diskOf(w, k) !== val(r.want.disk[k])) bad.push("disk " + k + " is " + brief(diskOf(w, k)));
  for (k in r.want.read || r.want.disk) if (S.get(k, null) !== val((r.want.read || r.want.disk)[k])) bad.push("read " + k + " is " + brief(S.get(k, null)));
  if (S.pending && S.pending().sort().join() !== r.want.pending.join()) bad.push("pending " + S.pending());
  if (!!bars(w) !== r.want.bar) bad.push("bar " + bars(w));
  if ("ok" in r.want && S.ok() !== r.want.ok) bad.push("ok() " + S.ok());
  ok("store: " + r.name, !bad.length, bad);
});

// ---- 2. STORAGE, long random sittings with a second tab; what must hold after every step ----
(function () {
  var seed, bad = 0, first = null, steps = 0;
  for (seed = 1; seed <= 60; seed++) {
    var x = seed * 7919, w = small(600), S = w.Lantern.store, last = {}, foreign = {}, log = [];
    var rnd = function (n) { x = (x * 1103515245 + 12345) % 2147483648; return Math.floor(x / 65536) % n; };
    for (var i = 0; i < 120 && !first; i++) {
      var k = "abcd".charAt(rnd(4)), what = rnd(12), v = big(1 + rnd(320), "pqrstuv".charAt(rnd(7))), r, why = "";
      if (what < 8) { log.push("set " + k + " " + brief(v)); r = S.set(k, v); last[k] = v; if (r) delete foreign[k];
        if (r !== S.ok()) why = "ok() is not what set returned"; if (r && diskOf(w, k) !== v) why = "said saved and is not"; }
      else if (what < 9) { log.push("rm " + k); S.remove(k); delete last[k]; delete foreign[k]; }
      else if (what < 10) { log.push("retry"); if (S.retry) S.retry(); }
      else { log.push("tab " + k + " " + brief(v)); r = w.localStorage.getItem("lantern." + k);
        try { w.localStorage.setItem("lantern." + k, JSON.stringify(v)); if (S.get(k) === v) last[k] = v; else foreign[k] = v; } catch (e) { /* the other tab is refused too */ } }
      steps++;
      "abcd".split("").forEach(function (q) {
        var onDisk = diskOf(w, q), mine = q in last ? last[q] : null, waits = S.pending ? S.pending().indexOf(q) >= 0 : onDisk !== mine;
        if (S.get(q, null) !== mine) why = q + ": not the newest is read";
        else if (q in foreign && onDisk !== foreign[q]) why = q + ": the other tab's copy was written over by itself";
        else if (!waits && onDisk !== mine) why = q + ": not waiting, and not on the disk";
        else if (waits && onDisk === mine) why = q + ": waiting, and it is on the disk";
      });
      if (!why && bars(w) && S.pending && !S.pending().length) why = "the bar says Not saved, and nothing waits";
      if (why) { bad++; first = [seed, why, log.slice(-6)]; }
    }
  }
  ok("store: 60 random sittings of 120 steps with a second tab: said, read and on the disk agree at every step", !bad, first);
})();

// ---- the whole page ----
async function boot(prefill, quota, blocked) {
  var vc = new J.VirtualConsole(), p = { errs: [], asked: [] };
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) p.errs.push(String(e.message).slice(0, 200)); });
  var w = p.w = new J.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc, storageQuota: quota || 5000000 }).window;
  w.alert = function () {}; w.confirm = function (m) { p.asked.push(m); return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("offline")); };
  w.document.execCommand = function () { return true; };
  if (blocked) w.Storage.prototype.setItem = function () { throw new Error("blocked"); };
  Object.keys(prefill || {}).forEach(function (k) { w.localStorage.setItem("lantern." + k, JSON.stringify(prefill[k])); });
  w.eval(js);
  p.S = w.Lantern.store;
  for (var i = 0; i < 100 && !w.document.querySelector("main"); i++) await sleep(20);
  return p;
}
async function go(p, app) { p.w.location.hash = ""; await sleep(25); p.w.location.hash = app; await sleep(40); }
function $(p, s) { return p.w.document.querySelector(s); }
function all(p, s) { return Array.prototype.slice.call(p.w.document.querySelectorAll(s)); }
function btn(p, re, inside) { return all(p, (inside || "body") + " button").filter(function (b) { return re.test(b.textContent); })[0]; }
function fire(p, el, type, key) { var e = p.w.document.createEvent("Event"); e.initEvent(type, true, true); if (key) { e.key = key; e.keyCode = 13; } el.dispatchEvent(e); }
function type(p, el, v) { el.value = v; fire(p, el, "input"); fire(p, el, "change"); }
function titles(p) { return all(p, "main > .list .item .t").map(function (t) { return t.textContent; }); }
async function del(p, n) { var it = all(p, "main > .list .item")[n]; if (it) it.querySelector("button").click(); await sleep(25); }
async function undo(p) { var b = $(p, "#del-undo-btn"); if (b) b.click(); await sleep(40); return !!b; }
function said(p) { var s = $(p, "#del-undo span"); return s ? s.textContent : ""; }
// the page's space filled to the last n characters (another group of the person's, 'ballast')
function fill(p, n) { var len = 4096, had = 0; p.S.remove("ballast"); while (len >= 1) { try { p.w.localStorage.setItem("lantern.ballast", JSON.stringify(big(had + len))); had += len; if (len < 4096) len = len / 2; } catch (e) { len = len / 2; } len = Math.floor(len); }
  p.w.localStorage.setItem("lantern.ballast", JSON.stringify(big(Math.max(0, had - n)))); }

// each tile: its group, a document, how a person opens it, changes it (a long text t), and where the text ends
var DOC = {
  writer: ["writer.docs", { a: { id: "a", title: "A", html: "<p>a</p>", words: 1, updated: 1 } }, async function (p, t) { var e = $(p, "[contenteditable]"); e.innerHTML = "<p>" + t + "</p>"; fire(p, e, "input"); await sleep(700); }],
  sheet: ["sheet.docs", { a: { id: "a", title: "A", cells: { A1: "1" }, updated: 1 } }, async function (p, t) { var i = all(p, "main input").filter(function (x) { return /^(?:A$|L\d)/.test(x.value); })[0]; type(p, i, t); await sleep(500); }],
  slides: ["slides.docs", { a: { id: "a", title: "A", slides: [{ h: "One", body: "<p>x</p>" }], updated: 1 } }, async function (p, t) { var i = all(p, "main input").filter(function (x) { return x.value.charAt(0) === "A" || x.value.charAt(0) === "L"; })[0]; type(p, i, t); await sleep(500); }],
  invoice: ["invoice.docs", { a: { id: "a", num: 1, date: "2026-12-01", customer: "A", cdetails: "", items: [{ d: "x", q: 1, p: 1 }], updated: 1 } }, async function (p, t) { type(p, $(p, "input[aria-label='Customer name']"), t); }],
  cards: ["cards.decks", { a: { id: "a", title: "A", cards: [], updated: 1 } }, async function (p, t) { type(p, $(p, "input[placeholder^=Front]"), t); type(p, $(p, "input[placeholder^=Back]"), "b"); btn(p, /^Add card$/).click(); }],
  ledger: ["ledger.entries", [{ id: "e", date: "2026-12-01", desc: "first", kind: "in", amount: 5 }], async function (p, t) { type(p, $(p, "input[aria-label=Description]"), t); type(p, $(p, "input[aria-label=Amount]"), "5"); btn(p, /^Add$/).click(); }],
  planner: ["planner.events", { "2026-01-01": [{ id: "e", text: "first", repeat: "none" }] }, async function (p, t) { var i = all(p, "main input").filter(function (x) { return x.type === "text" || !x.getAttribute("type"); })[0]; type(p, i, t); btn(p, /^\+? ?Add/, "main").click(); }]
};
function open(p) { var i = $(p, "main > .list .item .grow"); if (i) i.click(); return sleep(30); }
function holds(v, t) { return JSON.stringify(v || null).indexOf(t) >= 0; }

(async function () {
  var app, D, p, p2, pre, t1 = "L1" + big(400, "m"), t2 = "L2" + big(420, "n"), was, i;
  // 3. every tile's ordinary save, through storage full and back
  for (app in DOC) {
    D = DOC[app]; pre = {}; pre[D[0]] = D[1];
    p = await boot(pre, 60000); await go(p, app);
    if (app !== "ledger" && app !== "planner") await open(p);
    fill(p, 60); was = JSON.stringify(diskOf(p.w, D[0]));
    await D[2](p, t1);
    ok(app + ": full: the change is on the screen's side, not on the disk, and said (bar, ok())", holds(p.S.get(D[0]), t1) && JSON.stringify(diskOf(p.w, D[0])) === was && !p.S.ok() && bars(p.w) === 1, [holds(p.S.get(D[0]), t1), p.S.ok(), bars(p.w)]);
    p.S.set("ballast", "gone");
    ok(app + ": room made elsewhere: that change is on the disk and no bar is left", holds(diskOf(p.w, D[0]), t1) && !bars(p.w), bars(p.w));
    await D[2](p, t2);
    ok(app + ": the next change is saved as ever", holds(diskOf(p.w, D[0]), t2) && p.S.ok() && !bars(p.w) && !p.errs.length, p.errs);
    // and closed and opened again
    pre = {}; pre[D[0]] = diskOf(p.w, D[0]); p2 = await boot(pre); await go(p2, app);
    ok(app + ": ...and there when Lantern is opened again", holds(p2.S.get(D[0]), t2) && !p2.errs.length, p2.errs);
    p.w.close(); p2.w.close();
  }

  // 4. Writer, full: the person makes room where Writer offers it, in History
  D = DOC.writer;
  p = await boot({ "writer.docs": D[1], "writer.snaps": { s: { id: "s", docId: "a", title: "A", html: big(3000), words: 1, taken: 1, updated: 1 } } }, 60000);
  await go(p, "writer"); await open(p); fill(p, 60); await D[2](p, t1);
  var foot = function () { var s = all(p, "main *").filter(function (e) { return !e.children.length && /words \u00b7 /.test(e.textContent); })[0]; return s ? s.textContent : ""; };
  var full = foot();
  btn(p, /History/).click(); await sleep(20); btn(p, /^Delete$/, ".guide-overlay").click(); await sleep(700);
  var saved = holds(diskOf(p.w, "writer.docs"), t1);
  ok("writer: full, an old snapshot deleted in History: Writer's own line and the disk agree", /NOT saved/.test(full) && saved === !/NOT saved/.test(foot()), { before: full, onDisk: saved, line: foot() });
  p.w.close();

  // 5. room made for the letter, taken by an old snapshot that was waiting: a picture cut to be moved is not lost
  var pic = big(20000, "P");
  p = await boot({ "writer.docs": { a: { id: "a", title: "A", html: "<p>one " + pic + "</p><p>two</p>", words: 1, updated: 1 } } }, 60000);
  await go(p, "writer"); await open(p);
  p.S.set("ballast", big(33000, "b"));
  btn(p, /History/).click(); await sleep(20); btn(p, /Take snapshot/).click(); await sleep(20); btn(p, /^Close$/, ".guide-overlay").click();
  var waitsNow = !holds(diskOf(p.w, "writer.snaps"), pic);
  var pg = $(p, "[contenteditable]");
  pg.innerHTML = "<p>one</p><p>two</p>"; fire(p, pg, "input"); await sleep(700);           // cut, and a pause
  pg.innerHTML = "<p>one</p><p>two " + pic + "</p>"; fire(p, pg, "input"); await sleep(700); // pasted lower down
  ok("writer: a snapshot was refused; a picture is cut and pasted lower down: the letter on the disk has its picture", waitsNow && holds(diskOf(p.w, "writer.docs"), pic), { snapshotWaited: waitsNow, letter: JSON.stringify(diskOf(p.w, "writer.docs")).length, ok: p.S.ok(), bars: bars(p.w) });
  p.w.close();

  // 6. Undo: titles and ids of every kind
  pre = {}; IN.titles.forEach(function (t, n) { t = t === "LONG300" ? big(300, "T") : t; pre["d" + n] = { id: "d" + n, title: t, html: "<p>" + n + "</p>", words: 1, extra: { a: [1, null] }, updated: 1000 - n }; });
  p = await boot({ "writer.docs": pre }); await go(p, "writer");
  var before = JSON.stringify(diskOf(p.w, "writer.docs").d0), bad = [];
  for (i = 0; i < IN.titles.length; i++) {
    var t = pre["d" + i].title; before = JSON.stringify(pre["d" + i]);
    await del(p, i);
    if (said(p).indexOf("\u201c" + t + "\u201d") < 0) bad.push("words: " + said(p));
    await undo(p);
    if (JSON.stringify(diskOf(p.w, "writer.docs")["d" + i]) !== before || titles(p)[i] !== t) bad.push("not whole or not in its place: " + t);
  }
  ok("undo: " + IN.titles.length + " titles: named as written, back whole, back in their place in the list", !bad.length && !p.errs.length, bad.concat(p.errs));
  // the last one deleted with the list then empty
  p.w.close();
  bad = [];
  for (i = 0; i < IN.ids.length; i++) {
    pre = {}; pre[IN.ids[i]] = { id: IN.ids[i], title: "only", html: "x", updated: 3 };
    p = await boot({ "writer.docs": pre }); await go(p, "writer"); await del(p, 0); await undo(p);
    if (!same(diskOf(p.w, "writer.docs"), pre)) bad.push(IN.ids[i]);
    p.w.close();
  }
  ok("undo: the only document, under ids like constructor and 0", !bad.length, bad);

  // 7. Undo in ordinary turns
  var W3 = { a: { id: "a", title: "same", html: "A", updated: 3 }, b: { id: "b", title: "same", html: "B", updated: 2 }, c: { id: "c", title: "C", html: "C", updated: 1 } };
  p = await boot({ "writer.docs": W3, "slides.docs": DOC.slides[1] }); await go(p, "writer");
  await del(p, 1); await undo(p);
  ok("undo: two with the same title: the one deleted is the one that is back", ["a", "b", "c"].every(function (k) { return same(diskOf(p.w, "writer.docs")[k], W3[k]); }), diskOf(p.w, "writer.docs"));
  await del(p, 0); await del(p, 0); await del(p, 0); await undo(p); await undo(p); await undo(p);
  ok("undo: all three deleted, all three back", same(Object.keys(diskOf(p.w, "writer.docs")).sort(), ["a", "b", "c"]) && !$(p, "#del-undo-btn"));
  await del(p, 0); await undo(p); await del(p, 0); await undo(p);
  ok("undo: deleted, back, deleted again, back again", !!diskOf(p.w, "writer.docs").a);
  await del(p, 2); p.w.localStorage.setItem("lantern.writer.docs", JSON.stringify({ a: W3.a, b: W3.b, n: { id: "n", title: "new in the other tab", html: "n", updated: 9 } }));
  await undo(p);
  ok("undo: a document made in another tab meanwhile stays", same(Object.keys(diskOf(p.w, "writer.docs")).sort(), ["a", "b", "c", "n"]) && titles(p).length === 4);
  await del(p, 0); await go(p, "slides");
  ok("undo: gone with the list, and not shown in another tile", !$(p, "#del-undo") && titles(p).length === 1);
  await del(p, 0); await undo(p);
  ok("undo: ...where a deletion is undone alone", !!diskOf(p.w, "slides.docs").a && !diskOf(p.w, "writer.docs").n && !p.errs.length, p.errs);
  p.w.close();

  // new documents after an Undo, in the tiles that keep the open one in hand
  p = await boot({ "sheet.docs": DOC.sheet[1], "writer.docs": W3, "writer.snaps": { s: { id: "s", docId: "a", title: "same", html: "old", updated: 1 } } });
  await go(p, "sheet"); await del(p, 0);
  if (await undo(p)) { await open(p); await DOC.sheet[2](p, "Edited after Undo"); btn(p, /\u2190/).click(); await sleep(40); }
  ok("undo: a sheet brought back is opened, changed and saved as ever", (diskOf(p.w, "sheet.docs").a || {}).title === "Edited after Undo" && (diskOf(p.w, "sheet.docs").a.cells || {}).A1 === "1" && !$(p, "#del-undo"), diskOf(p.w, "sheet.docs"));
  await go(p, "writer"); await del(p, 0); await undo(p); await open(p); btn(p, /History/).click(); await sleep(30);
  ok("undo: its History is still there when opened", !!diskOf(p.w, "writer.snaps").s && !!btn(p, /^Restore$/, ".guide-overlay"));
  p.w.close();

  // 8. deleting while the disk refuses even the smaller list: what is said must be so
  p = await boot({ "writer.docs": { a: { id: "a", title: "Small", html: "s", updated: 2 }, b: { id: "b", title: "Grown", html: "g", updated: 1 } } }, 20000); await go(p, "writer");
  fill(p, 60); pre = p.S.get("writer.docs"); pre.b.html = big(3000, "g"); p.S.set("writer.docs", pre); // a long change to Grown was refused
  await go(p, "writer"); await del(p, 0);
  ok("undo: hold: a deletion that was refused: Small is still on the disk, and the bar says Not saved", !!diskOf(p.w, "writer.docs").a && bars(p.w) === 1);
  await undo(p);
  ok("undo: ...brought back, it is not called unsaved: the disk has held it all along", /is back/.test(said(p)) && !(/did not save it/.test(said(p)) && same(diskOf(p.w, "writer.docs").a, p.S.get("writer.docs").a)), said(p));
  p.S.set("ballast", "x");
  ok("undo: ...and with room both the document and the long change are on the disk", !!diskOf(p.w, "writer.docs").a && diskOf(p.w, "writer.docs").b.html.length === 3000);
  p.w.close();

  // 9. a browser that keeps nothing
  p = await boot({}, 0, true); p.S.set("writer.docs", W3); await go(p, "writer"); await del(p, 0); var gone = titles(p).length === 2; await undo(p);
  ok("blocked storage: a deletion is undone, and said to last only until closing", gone && titles(p).length === 3 && /only until Lantern is closed/.test(said(p)) && !bars(p.w), said(p));
  p.w.close();

  console.log(fails ? fails + " REVIEW STORAGE 1265 FAILURES (" + passes + " passed)" : "ALL REVIEW STORAGE 1265 CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL threw " + (e && e.stack || e)); process.exit(1); });
