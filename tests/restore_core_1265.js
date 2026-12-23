// restore_core_1265.js -- order r2 of 2026-12-21 (RESTORE_CORE and BACKUP), written before it was built: a backup
// file is reviewed before anything is changed, a restore is done whole or not at all, and it never says "restored"
// for what will be gone at the reload. The first part drives the Backup screen as a person does (choose a file,
// tick, press, confirm), so on 1.24.64 its failures ARE the faults; the second part asks Lantern.backupRestore.
// "hold" rows are right today and must stay so. The space is a real quota (jsdom's storageQuota).
// Usage: node tests/restore_core_1265.js [candidate inner source]
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 420))); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function big(n) { return new Array(n + 1).join("x"); }
function doc(id, html, updated) { return { id: id, title: "Doc " + id, html: html, words: 1, updated: updated || 1 }; }
function map() { var m = {}, i; for (i = 0; i < arguments.length; i++) m[arguments[i].id] = arguments[i]; return m; }

async function boot(prefill, quota, source, refuseAll) {
  var vc = new VirtualConsole(), p = { errs: [], asked: [], told: [], files: [], reloads: 0, yes: true };
  vc.on("jsdomError", function (e) { var m = String(e.message); if (/Not implemented: navigation/.test(m)) p.reloads++; else if (!/Not implemented/.test(m)) p.errs.push(m.slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: "https://example.org/#backup", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc, storageQuota: quota || 5000000 });
  var w = p.w = dom.window;
  w.alert = function (m) { p.told.push(String(m)); }; w.confirm = function (m) { p.asked.push(String(m)); return p.yes; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("offline")); };
  Object.keys(prefill || {}).forEach(function (k) { w.localStorage.setItem("lantern." + k, typeof prefill[k] === "string" && prefill[k].charAt(0) === "\u0001" ? prefill[k].slice(1) : JSON.stringify(prefill[k])); });
  if (refuseAll) w.Storage.prototype.setItem = function () { var e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; };
  w.eval(source || js);
  for (var i = 0; i < 100 && !btn(p, /^Import backup file$/); i++) await sleep(20);
  w.Lantern.download = function (name, text) { p.files.push({ name: name, text: String(text) }); };
  return p;
}
function $(p, s) { return p.w.document.querySelector(s); }
function text(p, s) { var e = $(p, s); return e ? e.textContent : ""; }
function btn(p, re) { return Array.prototype.filter.call(p.w.document.querySelectorAll("button"), function (b) { return re.test(b.textContent); })[0]; }
function raws(p) { var o = {}, i, k; for (i = 0; i < p.w.localStorage.length; i++) { k = p.w.localStorage.key(i); if (k.indexOf("lantern.") === 0) o[k.slice(8)] = p.w.localStorage.getItem(k); } return o; }
function same(a, b) { return JSON.stringify(Object.keys(a).sort().map(function (k) { return [k, a[k]]; })) === JSON.stringify(Object.keys(b).sort().map(function (k) { return [k, b[k]]; })); }
function disk(p, k) { var r = p.w.localStorage.getItem("lantern." + k); return r === null ? null : JSON.parse(r); }
function file(data) { var o = { __lantern__: "1.24.64" }; Object.keys(data).forEach(function (k) { o[k] = data[k]; }); return JSON.stringify(o); }
async function choose(p, body) {
  var inp = $(p, "input[type=file]"), e = p.w.document.createEvent("Event");
  Object.defineProperty(inp, "files", { configurable: true, value: [new p.w.File([body], "b.json", { type: "application/json" })] });
  e.initEvent("change", true, true); inp.dispatchEvent(e);
  await sleep(60);
}
function rows(p) { var o = {}; Array.prototype.forEach.call(p.w.document.querySelectorAll("#bk-review .bk-group"), function (l) { o[l.getAttribute("data-key")] = { text: l.textContent, box: l.querySelector("input[type=checkbox]") }; }); return o; }
function tick(p, keys) { var r = rows(p); Object.keys(r).forEach(function (k) { r[k].box.checked = keys === "all" || keys.indexOf(k) >= 0; }); }
// a person who wants everything in the file: choose, tick all, press, say yes
async function restoreAll(p, data, keys) { await choose(p, typeof data === "string" ? data : file(data)); tick(p, keys || "all"); var b = $(p, "#bk-apply"); if (b) { b.click(); await sleep(30); } }
function saidRestored(p) { return p.told.some(function (t) { return /restored/i.test(t) && !/not restored/i.test(t); }); }

(async function () {
  var p, was, r;
  // === the screen: the faults of today =====================================================================
  // 1. no room: today two groups are replaced, the big one is refused, and it says "Backup restored"
  var here = { "ledger.entries": [{ d: "old", a: 1 }], "sheet.docs": map({ id: "s", title: "Mine", cells: { A1: "1" }, updated: 5 }), "writer.docs": map(doc("w", "my own words")) };
  p = await boot(here, 60000); was = raws(p);
  await restoreAll(p, { "ledger.entries": [{ d: "new", a: 2 }], "sheet.docs": map({ id: "s", title: "Theirs", cells: { A1: "2" }, updated: 1 }), "writer.docs": map(doc("w", big(90000))) });
  ok("no room for one group: it does not say restored (IT DOES TODAY, and the refused group is gone at the reload)", !saidRestored(p) && p.reloads === 0, p.told);
  ok("...everything on the disk is byte for byte as it was (HALF IS REPLACED TODAY)", same(raws(p), was), Object.keys(was).filter(function (k) { return raws(p)[k] !== was[k]; }));
  ok("...and the screen says which group did not fit and that nothing was changed", /no room/.test(text(p, "#bk-say")) && /Writer documents/.test(text(p, "#bk-say")) && /Nothing was changed\./.test(text(p, "#bk-say")), text(p, "#bk-say"));
  ok("...nothing is left waiting in memory either: what is read is what was there", p.w.Lantern.store.get("writer.docs").w.html === "my own words", String(p.w.Lantern.store.get("writer.docs").w.html).slice(0, 30));

  // 2. a browser that keeps nothing
  p = await boot({}, 0, null, true);
  await restoreAll(p, { "writer.docs": map(doc("w", "words")) });
  ok("storage blocked: it does not say restored (IT DOES TODAY; the reload then empties it)", !saidRestored(p) && p.reloads === 0, p.told);
  ok("...it says why", /not keeping/.test(text(p, "#bk-say")), text(p, "#bk-say"));

  // 3. documents here that the backup does not have
  here = { "writer.docs": map(doc("a", "old letter", 10), doc("b", "written since the backup", 20), doc("c", "edited since", 30)), "locale.lang": "en" };
  p = await boot(here); was = raws(p);
  await choose(p, file({ "writer.docs": map(doc("a", "old letter", 10), doc("c", "before the edit", 5)), "cards.decks": map({ id: "k", title: "K", cards: [], updated: 1 }), "locale.lang": "en" }));
  ok("choosing a file changes nothing: it is reviewed first (TODAY one question replaces all)", same(raws(p), was) && !!$(p, "#bk-apply") && p.asked.length === 0, p.asked);
  r = rows(p);
  ok("...the Writer row says 3 here, 2 in the backup, 1 here would be gone, 1 here is newer; and is not ticked", r["writer.docs"] && /3/.test(r["writer.docs"].text) && /2/.test(r["writer.docs"].text) && /1 here is not in the backup and would be gone/.test(r["writer.docs"].text) && /1 here changed after the backup was made/.test(r["writer.docs"].text) && r["writer.docs"].box.checked === false, r["writer.docs"] && r["writer.docs"].text);
  ok("...what is new here is ticked; what is the same is not a row", !!r["cards.decks"] && r["cards.decks"].box.checked === true && !r["locale.lang"], Object.keys(r));
  if ($(p, "#bk-apply")) $(p, "#bk-apply").click();
  await sleep(30);
  ok("pressed as it stands: the decks come in and no Writer document is lost (TWO ARE LOST TODAY)", !!(disk(p, "cards.decks") || {}).k && ["a", "b", "c"].every(function (i) { return JSON.stringify(disk(p, "writer.docs")[i]) === JSON.stringify(here["writer.docs"][i]); }) && saidRestored(p), Object.keys(disk(p, "writer.docs")));
  p = await boot(here); was = raws(p);
  await choose(p, file({ "writer.docs": map(doc("a", "from the file", 1)) })); tick(p, "all"); p.yes = false;
  if ($(p, "#bk-apply")) $(p, "#bk-apply").click();
  await sleep(30);
  ok("ticked: the question names Writer documents and the 2 that would be gone; refused, nothing changes", p.asked.length === 1 && /Writer documents/.test(p.asked[0]) && /\b2\b/.test(p.asked[0]) && same(raws(p), was), p.asked);
  p.yes = true;
  if ($(p, "#bk-apply")) $(p, "#bk-apply").click();
  await sleep(30);
  ok("hold: ticked and answered yes, the group is replaced, it says restored and reloads", Object.keys(disk(p, "writer.docs")).join() === "a" && disk(p, "writer.docs").a.html === "from the file" && saidRestored(p) && p.reloads === 1, [Object.keys(disk(p, "writer.docs")), p.told, p.reloads]);

  // 4. damaged groups: today they go in and the tile no longer opens or saves
  here = { "slides.docs": map({ id: "d", title: "Deck", slides: [{ h: "One", body: "" }], updated: 1 }), "writer.docs": map(doc("w", "mine")) };
  p = await boot(here); was = raws(p);
  await restoreAll(p, { "slides.docs": { x: { id: "x", title: "no slides" } }, "writer.docs": null, "timer.mins": 9 });
  ok("a damaged group and an empty one are not restored over good work (BOTH ARE TODAY); the rest is", raws(p)["slides.docs"] === was["slides.docs"] && raws(p)["writer.docs"] === was["writer.docs"] && disk(p, "timer.mins") === 9, raws(p));
  p = await boot(here);
  await choose(p, file({ "slides.docs": { x: { id: "x", title: "no slides" } }, "writer.docs": null, "timer.mins": 9 }));
  ok("...and the screen names them", /Slides decks/.test(text(p, "#bk-left")) && /Writer documents/.test(text(p, "#bk-left")), text(p, "#bk-left"));

  // 5. a backup that carries program code or a server's address
  var ov = { ZZZ: { text: "// MODULE: ZZZ - START\nwindow.zzz = 1;\n// MODULE: ZZZ - END", status: "active", ts: 1 } };
  p = await boot({});
  await choose(p, file({ "forge.overlays": ov, "assist.endpoint": "http://192.0.2.7/v1/chat/completions", "timer.mins": 9 }));
  r = rows(p);
  ok("Forge code in a backup is said to be code and not ticked (TODAY it runs at the reload without a word)", r["forge.overlays"] && /code/.test(r["forge.overlays"].text) && !r["forge.overlays"].box.checked, r["forge.overlays"] && r["forge.overlays"].text);
  ok("...an AI server's address is said to be one and not ticked", r["assist.endpoint"] && /address/.test(r["assist.endpoint"].text) && !r["assist.endpoint"].box.checked, r["assist.endpoint"] && r["assist.endpoint"].text);
  if ($(p, "#bk-apply")) $(p, "#bk-apply").click();
  await sleep(30);
  ok("...pressed as it stands neither comes in", disk(p, "forge.overlays") === null && disk(p, "assist.endpoint") === null && disk(p, "timer.mins") === 9, Object.keys(raws(p)));
  p = await boot({}); await restoreAll(p, { "forge.overlays": ov, "assist.endpoint": "http://127.0.0.1:8080/x" });
  ok("hold: ticked, both come in exactly as they were", JSON.stringify(disk(p, "forge.overlays")) === JSON.stringify(ov) && disk(p, "assist.endpoint") === "http://127.0.0.1:8080/x");

  // 6. the export
  here = { "writer.docs": map(doc("w", "mine")), "sheet.docs": "\u0001{\"a\":{\"id\"", "calc.deg": false };
  p = await boot(here); btn(p, /^Export backup file$/).click();
  var out = JSON.parse(p.files[0].text);
  ok("hold: the export is one flat JSON file named lantern-backup-<date>.json with the version and the groups", /^lantern-backup-\d{4}-\d\d-\d\d\.json$/.test(p.files[0].name) && out.__lantern__ === p.w.Lantern.version && out["writer.docs"].w.html === "mine" && out["calc.deg"] === false, p.files[0].name);
  ok("a group that cannot be read here is left out and named (TODAY it is written as null, which empties it on restore)", !("sheet.docs" in out) && /Sheets/.test(text(p, "#bk-export-say")), [out["sheet.docs"], text(p, "#bk-export-say")]);
  ok("hold: ...and exporting changes nothing here", raws(p)["sheet.docs"] === "{\"a\":{\"id\"");

  // 7. work not saved yet
  p = await boot({ "slides.docs": map({ id: "d", title: "D", slides: [{ h: big(40000), body: "" }], updated: 1 }), "writer.docs": map(doc("w", "saved")) }, 60000);
  p.w.Lantern.store.set("writer.docs", map(doc("w", big(50000)))); was = raws(p);
  if (!p.w.Lantern.store.pending) { p.w.Lantern.store.pending = function () { return ["writer.docs"]; }; p.w.Lantern.store.retry = function () { return ["writer.docs"]; }; } // (order r1's; a stand-in until it is in)
  await restoreAll(p, { "timer.mins": 9 });
  ok("a change not saved yet: no restore and no reload, which would lose it (IT IS LOST TODAY)", !saidRestored(p) && p.reloads === 0 && same(raws(p), was), p.told);
  ok("...it says so and names it", /not saved/.test(text(p, "#bk-say")) && /Writer documents/.test(text(p, "#bk-say")), text(p, "#bk-say"));
  p.files.length = 0; btn(p, /^Export backup file$/).click();
  ok("hold: the export carries the unsaved text", JSON.parse(p.files[0].text)["writer.docs"].w.html.length === 50000);
  // the Backup screen opened with something unsaved
  var h = p.w.document.createEvent("Event"); h.initEvent("hashchange", true, false); p.w.dispatchEvent(h); await sleep(30);
  ok("the Backup screen says what is not saved, with a button to try again", /Writer documents/.test(text(p, "#bk-state")) && !!$(p, "#bk-retry") && $(p, "#bk-retry").style.display !== "none", text(p, "#bk-state"));

  // 8. held
  p = await boot({ "writer.docs": map(doc("w", "mine")) }); was = raws(p);
  await choose(p, "not json"); await choose(p, JSON.stringify({ a: 1 })); await choose(p, "[1,2]"); await choose(p, "null");
  ok("hold: four files that are no backup: said each time, nothing changed", p.told.length === 4 && p.told.every(function (t) { return t === "That file is not a Lantern backup."; }) && same(raws(p), was), p.told);
  p = await boot({}); await restoreAll(p, { "writer.docs": map(doc("w", "\u00e9\u4e2d\ud83d\ude00 words")), "ledger.entries": [], "calc.deg": false, "calc.mem": 0, "codes.practice": "", "a new key of a later version": { x: 1 }, "video.lut.My look": "abc" });
  ok("hold: an empty device gets every group back exactly, false, 0, empty lists and names Lantern does not know included", disk(p, "writer.docs").w.html === "\u00e9\u4e2d\ud83d\ude00 words" && JSON.stringify(disk(p, "ledger.entries")) === "[]" && disk(p, "calc.deg") === false && disk(p, "calc.mem") === 0 && disk(p, "codes.practice") === "" && disk(p, "a new key of a later version").x === 1 && disk(p, "video.lut.My look") === "abc" && saidRestored(p) && p.reloads === 1, raws(p));
  p = await boot({ "writer.docs": map(doc("w", "mine")), "timer.mins": 3 }); p.w.localStorage.setItem("lantern-join", "k");
  p.yes = false; btn(p, /^Erase all my data$/).click();
  ok("hold: Erase asks and, refused, erases nothing", p.asked.length === 1 && !!disk(p, "writer.docs"));
  p.yes = true; btn(p, /^Erase all my data$/).click();
  ok("hold: ...accepted twice, every Lantern group goes and nothing else", Object.keys(raws(p)).length === 0 && p.w.localStorage.getItem("lantern-join") === "k" && p.asked.length === 3);
  p = await boot({}); await choose(p, file({ "timer.mins": 9 }));
  if ($(p, "#bk-cancel")) $(p, "#bk-cancel").click();
  ok("Cancel takes the review away, nothing changed", !!$(p, "#bk-review") && !$(p, "#bk-apply") && disk(p, "timer.mins") === null, Object.keys(raws(p)));
  await choose(p, file({ "timer.mins": 9 })); tick(p, []); if ($(p, "#bk-apply")) $(p, "#bk-apply").click();
  ok("nothing ticked: says so, asks nothing", /Nothing is ticked/.test(text(p, "#bk-say")) && p.asked.length === 0, p.asked);

  p.w.Lantern.guide.open("backup"); r = text(p, ".guide-body");
  ok("hold: the ? guide's words are as they were (a word changed in any guide moves the lesson search: review_energy_1261.js)", /choose your backup, confirm\. Everything returns exactly as it was\./.test(r) && /Importing replaces data with the same names but does not touch anything else\./.test(r), r.slice(-330));

  // === Lantern.backupRestore ================================================================================
  p = await boot({}); var R = p.w.Lantern.backupRestore;
  ok("Lantern.backupRestore = {label, read, apply}", !!R && ["label", "read", "apply"].every(function (f) { return typeof R[f] === "function"; }));
  if (R) {
    // every place a write can be refused: either all of it or none of it
    var A = { "ledger.entries": [{ d: big(300) }], "sheet.docs": map({ id: "s", title: "S", cells: { A1: big(2000) }, updated: 1 }), "writer.docs": map(doc("w", big(900))), "timer.mins": 3, "calc.deg": true };
    var B = { "ledger.entries": [{ d: big(2500) }], "sheet.docs": map({ id: "s", title: "S", cells: { A1: big(100) }, updated: 2 }), "writer.docs": map(doc("w", big(1500))), "cards.decks": map({ id: "k", title: "K", cards: [{ f: big(700) }], updated: 1 }), "timer.mins": 9, "calc.deg": true };
    var badAt = [], done = 0, n, g, a;
    for (n = 1; n <= 8; n++) {
      p = await boot(A); was = raws(p); R = p.w.Lantern.backupRestore; g = R.read(file(B)).groups.filter(function (x) { return x.state !== "same"; });
      (function (nth) { var real = p.w.Storage.prototype.setItem, c = 0; p.w.Storage.prototype.setItem = function () { c++; if (c === nth) { var e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; } return real.apply(this, arguments); }; })(n);
      a = R.apply(g);
      if (a.ok) { done++; if (!Object.keys(B).every(function (k) { return raws(p)[k] === JSON.stringify(B[k]); })) badAt.push([n, "ok but not whole"]); }
      else if (!same(raws(p), was) || a.reason !== "room") badAt.push([n, a, Object.keys(raws(p))]);
    }
    ok("the 1st, 2nd ... 5th write refused: each time everything is as it was; past the last, all of it is in", !badAt.length && done === 3, [badAt, done]);
    // it fits only when what shrinks goes first
    p = await boot({ "sheet.docs": A["sheet.docs"], "ledger.entries": A["ledger.entries"] }, 2800); R = p.w.Lantern.backupRestore;
    a = R.apply(R.read(file({ "ledger.entries": B["ledger.entries"], "sheet.docs": B["sheet.docs"] })).groups);
    ok("a restore that fits only when the group that shrinks is written first does fit", a.ok === true && disk(p, "ledger.entries")[0].d.length === 2500, a);
    // the way back refused too: the old copy is not thrown away
    p = await boot({ "timer.mins": 3, "writer.docs": map(doc("w", "the only copy")) }); R = p.w.Lantern.backupRestore; g = R.read(file({ "timer.mins": 9, "writer.docs": map(doc("w", "from the file")), "zz.big": big(500) })).groups;
    (function () { var real = p.w.Storage.prototype.setItem, c = 0; p.w.Storage.prototype.setItem = function () { c++; if (c >= 3) { var e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; } return real.apply(this, arguments); }; })();
    a = R.apply(g);
    ok("a failure on the way back too: reason partial, the groups named, and the copy from before is still read (so Export keeps it)", a.ok === false && a.reason === "partial" && a.keys.indexOf("writer.docs") >= 0 && p.w.Lantern.store.get("writer.docs").w.html === "the only copy" && p.w.Lantern.store.get("timer.mins") === 3, a);
    p = await boot({ "timer.mins": 3, "writer.docs": map(doc("w", "x")) }); R = p.w.Lantern.backupRestore; g = R.read(file({ "timer.mins": 9, "writer.docs": map(doc("w", "y")) })).groups;
    p.w.localStorage.setItem("lantern.writer.docs", JSON.stringify(map(doc("w", "typed in another tab since", 9)))); was = raws(p); a = R.apply(g);
    ok("something changed here since the review: reason changed, named, nothing written", a.ok === false && a.reason === "changed" && a.keys.join() === "writer.docs" && same(raws(p), was), a);
    p = await boot({}); R = p.w.Lantern.backupRestore;
    g = R.read('{"__lantern__":"1","__proto__":{"a":1},"constructor":{"b":2},"writer.docs":{"__proto__":{"id":"__proto__","title":"t","html":"h"}}}');
    ok("keys named like JavaScript's own harm nothing", g.ok === true && ({}).a === undefined && p.w.eval("({}).a") === undefined);
    g = R.read(file({ "writer.docs": map(doc("w", "x")), "sheet.docs": [], "cards.decks": { k: { id: "other", title: "x", cards: [] } }, "invoice.docs": { i: { id: "i", num: 1 } }, "ledger.entries": {}, "planner.events": [] }));
    ok("read: a group of another shape than its tile keeps is damaged (a list for sheets, an id that is not its key, an invoice without lines, a ledger that is no list, events that are a list)", g.groups.length === 1 && g.left.map(function (x) { return x.key + ":" + x.why; }).sort().join() === "cards.decks:damaged,invoice.docs:damaged,ledger.entries:damaged,planner.events:damaged,sheet.docs:damaged", g.left);
    ok("label: the tile's own words for a group it knows, the key for one it does not", R.label("writer.docs") === "Writer documents" && R.label("some.new") === "some.new" && R.label("constructor") === "constructor");
  }
  var cut = js.replace(/\/\/ MODULE: RESTORE_CORE - START\n[\s\S]*?\/\/ MODULE: RESTORE_CORE - END\n/, "");
  ok("RESTORE_CORE is in the file", cut !== js);
  if (cut !== js) {
    p = await boot({ "writer.docs": map(doc("w", "mine")) }, 0, cut); was = raws(p);
    await choose(p, file({ "writer.docs": map(doc("w", "x")) }));
    ok("...cut out: Backup opens and exports, and a restore is refused in words, nothing changed", same(raws(p), was) && p.told.length === 1 && /cannot restore/.test(p.told[0]) && !p.errs.length, [p.told, p.errs]);
  }
  ok("hold: no page error", !p.errs.length, p.errs);
  console.log(fails ? fails + " RESTORE FAILURES (" + passes + " passed)" : "ALL RESTORE CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL threw " + (e && e.stack || e)); process.exit(1); });
