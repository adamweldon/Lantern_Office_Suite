// restore_split_1266.js -- orders j1 and j2 of 2026-12-22, written before they were built: RESTORE_CORE and BACKUP are
// split (RESTORE_GROUPS, RESTORE_JOIN and BACKUP_WORDS beside them) and what a restore did in 1.24.65 it still does.
// "Held" rows are right today and must stay so: what Lantern.backupRestore.read gives, every line, question and last
// word of the Backup screen with every box of "replaces" ticked, and the disk afterwards, for seven pairs of a device and
// a file, against tests/fixtures/restore_split_1266.json (recorded on 1.24.65 with --record, never on a later page).
// Usage: node tests/restore_split_1266.js [candidate inner source] [j1|j2|all]
"use strict";
var J = require("jsdom"), fs = require("fs"), path = require("path");
var SRC = process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), PART = process.argv[3] || "all", RECORD = PART === "--record";
var html = fs.readFileSync(SRC, "utf8"), js = html.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var GOLD = path.join(__dirname, "fixtures", "restore_split_1266.json"), DIR = path.join(__dirname, "fixtures", "review2_1265_restore");
var fails = 0, passes = 0;
function ok(n, c, i) { if (c) { passes++; console.log("ok   " + n); } else { fails++; console.log("FAIL " + n + (i === undefined ? "" : "  " + JSON.stringify(i).slice(0, 420))); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function load(n) { return JSON.parse(fs.readFileSync(path.join(DIR, n), "utf8")); }
function groups(b) { b = JSON.parse(JSON.stringify(b)); delete b.__lantern__; return b; }
function mod(t, n) { var a = t.indexOf("// MODULE: " + n + " - START\n"), e = "// MODULE: " + n + " - END", b = t.indexOf(e); return a < 0 || b < 0 ? "" : t.slice(a, b + e.length); }
function without(n) { var m = mod(js, n); return m ? js.replace(m, function () { return ""; }) : ""; }
// BACKUP's own names of settings go to RESTORE_GROUPS (order j1's); while order j2 is worked alone they are given here
var MOVED = "assist.model=The AI model\u2019s name|ai.engine=Which AI engine answers|invoice.settings=Your business name on invoices|compose.drafts=Compose drafts|compose.practice.log=Writing practice log|mathdone=Math lessons done|" +
    "drill.best=Math Drill best scores|typing.best=Typing best scores|convert.currency=Currency rate|timer.mins=Timer minutes|locale.lang=Language|video.project=The project in Video|video.presets=Video presets|" +
    "photo.actions=Photo actions|photo.swatches=Photo swatches|textReader.words=Words the text reader has learned|givens.user=Your own circuits for the AI|codes.practice=Which electrical code to follow";
async function boot(seed, source) {
  var vc = new J.VirtualConsole(), p = { errs: [], asked: [], told: [], files: [], reloads: 0 };
  vc.on("jsdomError", function (e) { var m = String(e.message); if (/navigation/.test(m)) p.reloads++; else if (!/Not implemented/.test(m)) p.errs.push(m.slice(0, 200)); });
  var w = p.w = new J.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "https://example.org/#backup", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc }).window;
  w.alert = function (m) { p.told.push(String(m)); }; w.confirm = function (m) { p.asked.push(String(m)); return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("offline")); };
  Object.keys(seed).forEach(function (k) { w.localStorage.setItem("lantern." + k, JSON.stringify(seed[k])); });
  w.eval(source || js);
  if (PART === "j2" && w.Lantern.backupRestore && w.Lantern.backupRestore.words) w.Lantern.backupRestore.words(MOVED);
  for (var i = 0; i < 100 && !button(p, "Import backup file"); i++) await sleep(20);
  w.Lantern.download = function (n, t) { p.files.push(String(t)); };
  return p;
}
function button(p, t) { return Array.prototype.filter.call(p.w.document.querySelectorAll("button"), function (b) { return b.textContent === t; })[0]; }
function $(p, s) { return p.w.document.querySelector(s); }
function text(p, s) { var e = $(p, s); return e ? e.textContent : ""; }
function disk(p) { var o = {}, i, k, L = p.w.localStorage; for (i = 0; i < L.length; i++) { k = L.key(i); if (k.indexOf("lantern.") === 0) o[k.slice(8)] = L.getItem(k); } return o; }
async function choose(p, body) {
  var inp = $(p, "input[type=file]"), e = p.w.document.createEvent("Event");
  Object.defineProperty(inp, "files", { configurable: true, value: [new p.w.File([body], "b.json")] });
  e.initEvent("change", true, true); inp.dispatchEvent(e);
  for (var i = 0; i < 60 && !$(p, "#bk-apply") && !p.told.length; i++) await sleep(20);
}
// four groups had no words of their own in 1.24.65 (the job gives them some): told apart from what is held
var NEWWORDS = [["The last chart\u2019s values", "chart.values"], ["The last chart\u2019s labels", "chart.labels"], ["The tab open in Compose", "compose.tab"], ["The RF Bench settings", "rfbench.cfg"]];
function norm(s) { NEWWORDS.forEach(function (x) { s = s.split(x[0]).join(x[1]); }); return s; }
function sum(s) { for (var i = 0, n = 5381; i < s.length; i++) n = (n * 33 + s.charCodeAt(i)) % 4294967296; return n; }
var B64 = load("backup_1.24.64.json"), B65 = load("backup_1.24.65.json"), LOOKED = groups(load("device_looked_at.json"));
function doc(id, u) { return { id: id, title: id, html: "<p>" + id + "</p>", words: 1, updated: u }; }
var ODD = { __lantern__: "1.24.64", "writer.docs": { a: doc("a", 1), c: doc("c", 9) }, "slides.docs": { x: { id: "x" } }, "sheet.docs": null, "forge.overlays": { Z: { text: "1" } }, "assist.endpoint": "http://192.0.2.7/v1",
  "library.endpoint": "http://192.0.2.8", "ai.device.last": { kind: "url", url: "http://192.0.2.9/m" }, "invoice.docs": { i: { id: "i", num: 7, items: [], updated: 1 } }, "invoice.nextnum": 3, "timer.mins": 9, "calc.deg": false, "a.new.one": [1, 2] };
var CASES = { "1.24.65 on an empty device": [{}, B65], "1.24.64 on a device only looked at": [LOOKED, B64], "1.24.65 over other work": [groups(B64), B65], "1.24.64 over other work": [groups(B65), B64],
  "1.24.65 where it was made": [groups(B65), B65], "odd groups over work": [{ "writer.docs": { a: doc("a", 5), b: doc("b", 6) }, "invoice.docs": { j: { id: "j", num: 2, items: [], updated: 1 } }, "timer.mins": 1 }, ODD],
  "odd groups on an empty device": [{}, ODD] };
async function facts(seed, file) {
  var p = await boot(seed), r = p.w.Lantern.backupRestore.read(JSON.stringify(file)), o = {};
  o.read = r.groups.map(function (g) { return [g.key, norm(g.label), g.state, g.count, g.here, g.lost, g.newer, g.care, g.bare, g.tick, g.num || 0, g.next || 0, !!g.off].join("|"); });
  o.left = r.left.map(function (g) { return [g.key, norm(g.label), g.why].join("|"); });
  await choose(p, JSON.stringify(file));
  o.lines = Array.prototype.map.call(p.w.document.querySelectorAll("#bk-review .bk-group"), function (l) { return norm(l.textContent) + (l.querySelector("input").checked ? " [x]" : " [ ]"); });
  o.notes = [norm(text(p, "#bk-same")), norm(text(p, "#bk-left"))];
  Array.prototype.forEach.call(p.w.document.querySelectorAll("#bk-review .bk-group input"), function (b) { b.checked = true; });
  $(p, "#bk-apply").click(); await sleep(20);
  o.asked = p.asked.map(norm); o.said = p.told.map(norm).concat([norm(text(p, "#bk-say"))]); o.reloads = p.reloads;
  var d = disk(p); o.disk = Object.keys(d).sort().map(function (k) { return k + " " + d[k].length + " " + sum(d[k]); });
  o.errs = p.errs;
  return o;
}
(async function () {
  var gold = RECORD ? {} : JSON.parse(fs.readFileSync(GOLD, "utf8")), k, f, x, p, was, n;
  for (k in CASES) {
    f = await facts(CASES[k][0], CASES[k][1]);
    if (RECORD) { gold[k] = f; continue; }
    for (x in gold[k]) ok("held: " + k + ": " + x, JSON.stringify(f[x]) === JSON.stringify(gold[k][x]), Array.isArray(f[x]) ? f[x].filter(function (s, i) { return s !== gold[k][x][i]; }).concat(["1.24.65:"], gold[k][x].filter(function (s, i) { return s !== f[x][i]; })) : f[x]);
  }
  if (RECORD) { fs.writeFileSync(GOLD, JSON.stringify(gold, null, 1) + "\n"); console.log("recorded"); process.exit(0); }
  // the names other modules and the tests use
  p = await boot({}); var L = p.w.Lantern, R = L.backupRestore;
  ok("held: Lantern.backupRestore = {label, words, read, apply}", ["label", "words", "read", "apply"].every(function (f) { return typeof R[f] === "function"; }));
  R.words("probe.words=The probe\u2019s words"); ok("held: words() still adds a name", R.label("probe.words") === "The probe\u2019s words" && R.label("nobody.knows") === "nobody.knows" && R.label("toString") === "toString");
  // the split: j1
  var ES6 = /=>|\blet\s|\bconst\s|`/;
  function sound(n, max) {
    var m = mod(html, n), code = m.replace(/\/\/[^\n]*/g, "");
    ok(n + ": there, " + max + " characters at most, ES5, ASCII, Depends and Exports said", !!m && m.length <= max && !ES6.test(code) && !/[^\x00-\x7e]/.test(m) && /\n\/\/ Depends: CORE/.test(m) && /\n\/\/ Exports: /.test(m) && /\n\/\/ Boundary: |^\/\/ MODULE: BACKUP -/.test(m), m.length);
  }
  if (PART !== "j2") {
    sound("RESTORE_GROUPS", 8000); sound("RESTORE_JOIN", 8000); sound("RESTORE_CORE", 8500);
    n = without("RESTORE_GROUPS");
    ok("RESTORE_GROUPS is in the page's script, before RESTORE_JOIN, before RESTORE_CORE", !!n && js.indexOf("MODULE: RESTORE_GROUPS - START") < js.indexOf("MODULE: RESTORE_JOIN - START") && js.indexOf("MODULE: RESTORE_JOIN - START") < js.indexOf("MODULE: RESTORE_CORE - START"));
    ok("the tables are in one place only: no label and no shape left in RESTORE_CORE", !/writer\.snaps|Flashcard decks|cards\.decks|3455259116/.test(mod(js, "RESTORE_CORE")));
    ok("four groups that had only the store's names have words", NEWWORDS.every(function (w) { return R.label(w[1]) === w[0]; }), NEWWORDS.map(function (w) { return R.label(w[1]); }));
    x = R.read(JSON.stringify({ __lantern__: "1.24.64", "compose.drafts": null, "timer.mins": 3 }));
    ok("Compose drafts null, as 1.24.64 wrote a group it could not read: left out and named", x.groups.length === 1 && x.left.length === 1 && x.left[0].key === "compose.drafts" && x.left[0].why === "empty" && x.left[0].label === "Compose drafts", x.left);
    if (n) await cutout(n, "RESTORE_GROUPS");
  }
  if (PART !== "j1") {
    sound("BACKUP_WORDS", 8000); sound("BACKUP", 8500);
    n = without("BACKUP_WORDS");
    ok("BACKUP_WORDS is in the page's script, before BACKUP", !!n && js.indexOf("MODULE: BACKUP_WORDS - START") < js.indexOf("MODULE: BACKUP - START"));
    ok("the sentences are in one place only: none of the review's left in BACKUP", !/would be gone|could not be put back|only Lantern|Writing practice log/.test(mod(js, "BACKUP").replace(/your work is gone[^\x22]*|so a restore would be gone/g, "")));
    if (n) await cutout(n, "BACKUP_WORDS");
  }
  if (PART === "all") {
    n = without("RESTORE_JOIN"); p = n ? await boot({ "writer.docs": { b: doc("b", 6) } }, n) : null;
    if (p) await choose(p, JSON.stringify({ __lantern__: "1", "writer.docs": { a: doc("a", 1) } }));
    ok("RESTORE_JOIN cut out: the review as in 1.24.65, nothing about joining", !!p && !!$(p, ".bk-group") && !$(p, ".bk-join") && !text(p, "#bk-nojoin") && !p.errs.length && $(p, ".bk-group input").checked === false, p && [text(p, "#bk-review"), p.errs]);
    p = await boot({}); await choose(p, JSON.stringify({ __lantern__: "1", "ai.engine": "server", "invoice.settings": {}, "codes.practice": "nec", "compose.practice.log": [1] })); x = text(p, "#bk-review");
    ok("held: the words BACKUP gave to settings are still said", /Which AI engine answers/.test(x) && /Your business name on invoices/.test(x) && /Which electrical code to follow/.test(x) && /Writing practice log \(1\)/.test(x), x);
  }
  async function cutout(source, name) {
    var p = await boot({ "writer.docs": { w: doc("w", 1) }, "timer.mins": 4 }, source), was = JSON.stringify(disk(p));
    if (button(p, "Export backup file")) button(p, "Export backup file").click();
    await choose(p, JSON.stringify({ __lantern__: "1", "writer.docs": { x: doc("x", 1) } }));
    ok(name + " cut out: Backup opens and exports, a restore is refused in words, nothing changed", p.files.length === 1 && JSON.parse(p.files[0])["timer.mins"] === 4 && p.told.length === 1 && /cannot restore/.test(p.told[0]) && JSON.stringify(disk(p)) === was && !p.errs.length, [p.told, p.errs]);
  }
  console.log(fails ? fails + " RESTORE SPLIT FAILURES (" + passes + " passed)" : "ALL RESTORE SPLIT CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL threw " + (e && e.stack || e)); process.exit(1); });
