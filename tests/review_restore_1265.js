// review_restore_1265.js -- the review of order r2 (RESTORE_CORE and BACKUP) by one who did not write it. Its inputs are
// backups Lantern's own Export button wrote on 1.24.44, 1.24.56, 1.24.64 and 1.24.65 in Chromium (empty; every tile
// opened and nothing made; every document tile used), restored here on devices a person has: a blank one, one where the
// tiles were only looked at, one whose documents were all deleted. Then refusals at every write and on the way back,
// the room at every size near the edge, and files made by hand. What each finding means: FINDINGS.md beside the inputs.
// Rows that ask Lantern.backupRestore are skipped on a page without it (1.24.64).
// Usage: node tests/review_restore_1265.js [candidate inner source]
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path"), DIR = path.join(__dirname, "fixtures", "review_1265_restore");
var inner = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var fails = 0, passes = 0;
// (the lead, 2026-12-21) rows 4a and 4b (finding 4: one odd document refuses its whole group) are known and left in: run,
// printed and counted at every run, never failing. Were: ordinary rows.
var KNOWN = { "4a": 1, "4b": 1 }, knStill = 0, knRight = [], knSeen = {};
function ok(name, cond, info) { var id = name.split(" ")[0];
  if (KNOWN[id]) { knSeen[id] = 1; if (cond) knRight.push(name); else { knStill++; console.log("KNOWN " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 380))); } return; }
  if (cond) passes++; else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 380))); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function fx(n) { return fs.readFileSync(path.join(DIR, n), "utf8"); }
function big(n) { return new Array(n + 1).join("x"); }

async function boot(disk, quota) {
  var vc = new VirtualConsole(), p = { told: [], asked: [], files: [], reloads: 0 };
  vc.on("jsdomError", function (e) { if (/Not implemented: navigation/.test(String(e.message))) p.reloads++; });
  var w = p.w = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: "https://example.org/#backup", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc, storageQuota: quota || 5000000 }).window;
  w.alert = function (m) { p.told.push(String(m)); }; w.confirm = function (m) { p.asked.push(String(m)); return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("offline")); };
  put(p, disk || {});
  w.eval(js);
  for (var i = 0; i < 150 && !button(p, "Import backup file"); i++) await sleep(20);
  w.Lantern.download = function (n, t) { p.files.push(String(t)); };
  return p;
}
function put(p, disk) { p.w.localStorage.clear(); Object.keys(disk).forEach(function (k) { p.w.localStorage.setItem("lantern." + k, disk[k]); }); }
function button(p, t) { return Array.prototype.filter.call(p.w.document.querySelectorAll("button"), function (b) { return b.textContent === t; })[0]; }
function $(p, s) { return p.w.document.querySelector(s); }
function text(p, s) { var e = $(p, s); return e ? e.textContent : ""; }
function raws(p) { var o = {}, i, k; for (i = 0; i < p.w.localStorage.length; i++) { k = p.w.localStorage.key(i); if (k.indexOf("lantern.") === 0) o[k.slice(8)] = p.w.localStorage.getItem(k); } return o; }
function differ(a, b) { return Object.keys(Object.assign({}, a, b)).filter(function (k) { return a[k] !== b[k]; }); }
function rawOf(o) { var r = {}; Object.keys(o).forEach(function (k) { if (k !== "__lantern__") r[k] = JSON.stringify(o[k]); }); return r; }
function rows(p) { return Array.prototype.map.call(p.w.document.querySelectorAll("#bk-review .bk-group"), function (l) { return { key: l.getAttribute("data-key"), text: l.textContent, box: l.querySelector("input") }; }); }
async function choose(p, body) {
  var inp = $(p, "input[type=file]"), e = p.w.document.createEvent("Event");
  Object.defineProperty(inp, "files", { configurable: true, value: [new p.w.File([body], "b.json")] });
  e.initEvent("change", true, true); inp.dispatchEvent(e);
  for (var i = 0; i < 40 && !$(p, "#bk-apply") && !p.told.length; i++) await sleep(20);
}
async function press(p, all) { var b = $(p, "#bk-apply"); if (all) rows(p).forEach(function (r) { r.box.checked = true; }); if (b) { b.click(); await sleep(30); } }
function saidAll(p) { return p.told.some(function (t) { return /^Backup restored\./.test(t); }); }
var WORK = ["writer.docs", "sheet.docs", "slides.docs", "invoice.docs", "cards.decks", "ledger.entries", "planner.events", "codelab.files", "music.song", "code.last", "writer.snaps", "draw.kept"];

(async function () {
  var V = ["1.24.44", "1.24.56", "1.24.64", "1.24.65"], p, i, v, was, want, got, r, d, t, k;
  var opened = rawOf(JSON.parse(fx("real_1.24.64_opened.json")));

  // --- 1. real backups that must restore ---
  for (i = 0; i < V.length; i++) {
    v = V[i]; want = JSON.parse(fx("real_" + v + "_used.disk.json"));
    p = await boot({}); await choose(p, fx("real_" + v + "_used.json")); t = text(p, "#bk-left"); await press(p, false); got = raws(p);
    ok("1a " + v + " used, onto a blank device, pressed as it stands: byte for byte", !differ(got, want).filter(function (k) { return want[k] !== "null"; }).length && saidAll(p) && p.reloads === 1, differ(got, want));
    ok("1b " + v + " used: nothing in a sound backup is called empty or damaged", t === "", t);
    p = await boot(opened); await choose(p, fx("real_" + v + "_used.json")); await press(p, true); got = raws(p);
    ok("1c " + v + " used, onto a device where every tile was looked at, all ticked: byte for byte", !differ(got, want).filter(function (k) { return want[k] !== "null"; }).length && saidAll(p), differ(got, want));
    p = await boot({}); await choose(p, fx("real_" + v + "_empty.json"));
    ok("1d " + v + " empty: read as a backup, nothing called damaged", !/not a Lantern backup/.test(p.told.join()) && text(p, "#bk-left") === "", p.told);
    p = await boot({}); await choose(p, fx("real_" + v + "_opened.json")); await press(p, false);
    ok("1e " + v + " tiles only looked at: byte for byte", !differ(raws(p), rawOf(JSON.parse(fx("real_" + v + "_opened.json")))).length, Object.keys(raws(p)));
  }

  // --- 2. pressed as it stands on devices that hold nothing of the person's: the work comes, or it is said that it did not ---
  var used = fx("real_1.24.64_used.json"); want = JSON.parse(fx("real_1.24.64_used.disk.json"));
  function missing(p) { var g = raws(p); return WORK.filter(function (k) { return want[k] && g[k] !== want[k]; }); }
  p = await boot({ "writer.docs": "{}", "sheet.docs": "{}", "slides.docs": "{}", "invoice.docs": "{}", "cards.decks": "{}", "ledger.entries": "[]", "planner.events": "{}" });
  await choose(p, used); r = rows(p).filter(function (x) { return x.key === "writer.docs"; })[0]; await press(p, false);
  ok("2a every document deleted here (the groups are {}): pressed as it stands, the documents come back", missing(p).length === 0, { notRestored: missing(p), row: r && r.text });
  ok("2b ...or it does not say 'Backup restored' over documents it left in the file", missing(p).length === 0 || !saidAll(p) || /not|left/i.test(p.told.join().replace("Backup restored.", "")), p.told);
  p = await boot({ "sheet.docs": "{}" }); await choose(p, used); await press(p, false);
  ok("2c '+ New sheet' once opened and left empty here (sheet.docs is {}): the sheets come back", missing(p).indexOf("sheet.docs") < 0, missing(p));
  p = await boot(opened); await choose(p, used); await press(p, false); d = missing(p);
  ok("2d Code Lab and Music only looked at here: their work in the backup comes back, or the last word says it did not", !d.length || !saidAll(p) || /not|left/i.test(p.told.join().replace("Backup restored.", "")), { notRestored: d, told: p.told });
  p = await boot({ "writer.docs": JSON.stringify({ m: { id: "m", title: "Mine", html: "<p>m</p>", words: 1, updated: 9 } }) }); was = raws(p);
  await choose(p, used); await press(p, false);
  ok("2e a document of the person's here: pressed as it stands, it is not lost", JSON.stringify(JSON.parse(raws(p)["writer.docs"]).m) === JSON.stringify(JSON.parse(was["writer.docs"]).m), raws(p)["writer.docs"]);
  ok("2f ...and the last word does not say the whole backup is restored when Writer was left out", !missing(p).length || !saidAll(p) || /not|left/i.test(p.told.join().replace("Backup restored.", "")), p.told);

  // --- 3. work not saved, then a smaller backup that would make room ---
  p = await boot({ "slides.docs": JSON.stringify({ d: { id: "d", title: "D", slides: [{ h: big(40000), body: "" }], updated: 1 } }) }, 60000);
  p.w.Lantern.store.set("writer.docs", { w: { id: "w", title: "W", html: big(30000), words: 1, updated: 2 } });
  var small = JSON.stringify({ __lantern__: "1.24.64", "slides.docs": { d: { id: "d", title: "D", slides: [{ h: "a", body: "" }], updated: 1 } } });
  await choose(p, small); await press(p, true); t = text(p, "#bk-say");
  if (/Export a backup of it first/.test(t)) { button(p, "Export backup file").click(); await press(p, true); }
  ok("3a no room, something waiting: having exported as the screen asked, the restore goes on (or the screen gives a way that works)", saidAll(p), [t, text(p, "#bk-say")]);
  p = await boot({ "slides.docs": JSON.stringify({ d: { id: "d", title: "D", slides: [{ h: big(40000), body: "" }], updated: 1 } }), f: JSON.stringify(big(19900)) }, 60050);
  for (i = 4096; i >= 1; i = Math.floor(i / 2)) try { p.w.localStorage.setItem("zz" + i, big(i)); } catch (e) { /* no room for so much: half of it */ }
  try { p.w.localStorage.setItem("full?", big(20)); t = "not full"; } catch (e) { t = "full"; }
  await choose(p, small); await press(p, true);
  ok("3b the device is full but nothing waits: a backup that shrinks a group goes in", t === "full" && saidAll(p) && raws(p)["slides.docs"].length < 200, [t, text(p, "#bk-say")]);

  // --- 4. one odd document among good ones ---
  d = { __lantern__: "1.24.64", "writer.docs": { a: { id: "a", title: "A", html: "<p>a</p>", words: 1, updated: 3 }, b: { id: "b", title: "B", html: "<p>b</p>", words: 1, updated: 2 }, c: { title: "no id", html: "<p>c</p>", words: 1, updated: 1 } } };
  p = await boot({}); await choose(p, JSON.stringify(d)); await press(p, true);
  got = JSON.parse(raws(p)["writer.docs"] || "{}");
  ok("4a one Writer document without its id among three: the two sound ones can still be restored", !!got.a && !!got.b, [Object.keys(got), text(p, "#bk-left"), rows(p).length]);
  d = { __lantern__: "1.24.64", "cards.decks": { a: { id: "a", title: "A", cards: [{ id: "1", f: "x", b: "y", box: 1, due: 0 }], updated: 3 }, b: { id: "b", title: "B", updated: 2 } } };
  p = await boot({}); await choose(p, JSON.stringify(d)); await press(p, true);
  got = JSON.parse(raws(p)["cards.decks"] || "{}");
  ok("4b one flashcard deck without its cards beside a sound one: the sound one can still be restored", !!got.a, [Object.keys(got), text(p, "#bk-left")]);

  // one invoice made here (its number 1, the next 2); five in the backup (the next 6); a person ticks Invoices
  p = await boot({ "invoice.docs": JSON.stringify({ m: { id: "m", num: 1, date: "2026-02-01", customer: "", cdetails: "", items: [{ d: "", q: 1, p: 0 }], updated: 1 } }), "invoice.nextnum": "2" });
  await choose(p, fx("five_invoices.json")); rows(p).forEach(function (x) { x.box.checked = x.key === "invoice.docs"; }); await press(p, false); got = raws(p);
  ok("4c Invoices ticked and brought back: the next new invoice does not take a number one of them has", got["invoice.docs"].indexOf("i5") > 0 && +got["invoice.nextnum"] > 5, { next: got["invoice.nextnum"], numbers: [1, 2, 3, 4, 5] });

  // --- 5. the screen's order of things ---
  p = await boot({}); var inp = $(p, "input[type=file]");
  function pick(body) { var e = p.w.document.createEvent("Event"); Object.defineProperty(inp, "files", { configurable: true, value: [new p.w.File([body], "b.json")] }); e.initEvent("change", true, true); inp.dispatchEvent(e); }
  pick(used); pick(JSON.stringify({ __lantern__: "1", "timer.mins": 4 })); await sleep(200);
  ok("5a two files chosen at once: the second is the one shown", !$(p, "#bk-apply") || rows(p).map(function (x) { return x.key; }).join() === "timer.mins", rows(p).map(function (x) { return x.key; }));
  if ($(p, "#bk-apply")) { var b = $(p, "#bk-apply"); b.click(); b.click(); await sleep(30);
    ok("5b Restore pressed twice: one thing on the disk, and no failure said after 'restored'", raws(p)["timer.mins"] === "4" && !/Not restored/.test(p.told.join()), p.told); }
  p = await boot({}); await choose(p, used); var ap = $(p, "#bk-apply"); await choose(p, "not a backup"); await sleep(60);
  ok("5c a good file, then a bad one: nothing written, the good one's review is gone", !Object.keys(raws(p)).filter(function (k) { return WORK.indexOf(k) >= 0 && ap; }).length && !$(p, "#bk-apply") || !ap, Object.keys(raws(p)));
  p = await boot({ "writer.docs": want["writer.docs"], "ledger.entries": want["ledger.entries"] }); button(p, "Export backup file").click(); was = raws(p);
  await choose(p, p.files[0]); await press(p, true);
  ok("5d a backup restored where it was made: nothing changes", !differ(raws(p), was).length, differ(raws(p), was));

  // --- 6. Lantern.backupRestore itself ---
  p = await boot({}); var R = p.w.Lantern.backupRestore;
  if (R) {
    // counts, against a count by hand
    var seed = 7, n = 0, bad = []; function rnd(m) { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % m; }
    for (k = 0; k < 60; k++) {
      var a = {}, z = {}, lost = 0, newer = 0, ids = ["a", "b", "7", "constructor", "__proto__", "x y", "toString", "\u05d0"];
      ids.forEach(function (id) {
        var ina = rnd(3) > 0, inz = rnd(3) > 0, ua = rnd(4), uz = rnd(4);
        function doc(u) { return { id: id, title: "t", html: "", updated: u }; }
        if (ina) Object.defineProperty(a, id, { value: doc(ua), enumerable: true, configurable: true, writable: true });
        if (inz) Object.defineProperty(z, id, { value: doc(uz), enumerable: true, configurable: true, writable: true });
        if (ina && !inz) lost++; if (ina && inz && ua > uz) newer++;
      });
      put(p, { "writer.docs": JSON.stringify(a) });
      r = R.read("{\"__lantern__\":\"1\",\"writer.docs\":" + JSON.stringify(z) + "}").groups[0];
      if (!r || r.here !== Object.keys(a).length || r.count !== Object.keys(z).length || r.lost !== lost || r.newer !== newer) bad.push([k, r && [r.here, r.count, r.lost, r.newer], [Object.keys(a).length, Object.keys(z).length, lost, newer]]);
    }
    ok("6a 60 pairs of Writer groups: here, in the backup, gone and newer agree with a count by hand", !bad.length, bad.slice(0, 2));

    // a refusal at each write, and again on the way back
    var proto = p.w.Storage.prototype, set = proto.setItem, rem = proto.removeItem, half = [], lied = [], unnamed = [], cases = 0, G = ["writer.docs", "ledger.entries", "timer.mins", "sheet.docs", "calc.mem"];
    var before = { "writer.docs": JSON.stringify({ a: { id: "a", html: big(50), updated: 1 } }), "ledger.entries": "[{\"id\":\"e\"}]", "timer.mins": "3" };
    var file = JSON.stringify({ __lantern__: "1", "writer.docs": { b: { id: "b", html: big(80), updated: 1 } }, "ledger.entries": [], "timer.mins": 9, "sheet.docs": { s: { id: "s", cells: {}, updated: 1 } }, "calc.mem": 0 });
    var after = rawOf(JSON.parse(file)), first, second, silent;
    for (first = 1; first <= 6; first++) for (second = 0; second <= 9; second++) for (silent = 0; silent < 2; silent++) {
      put(p, before); G.forEach(function (g) { p.w.Lantern.store.retry(); });
      r = R.read(file).groups; n = 0; cases++;
      proto.setItem = function (key, val) { n++; if (n === first || (second && n === first + second) || (second === 9 && n > first)) { if (silent) return; var e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; } return set.call(this, key, val); };
      var a1 = R.apply(r); proto.setItem = set; got = raws(p);
      var store = p.w.Lantern.store;
      if (a1.ok) { if (differ(got, after).length) lied.push([first, second, silent, differ(got, after)]); }
      else G.forEach(function (g) {
        if (got[g] === before[g]) return;
        if (a1.reason !== "partial" || a1.keys.indexOf(g) < 0) unnamed.push([first, second, silent, g, a1.reason]);
        else if (!silent && JSON.stringify(store.get(g, null)) !== before[g]) half.push([first, second, silent, g]);
      });
      store.pending().forEach(function (g) { store.remove(g); });
    }
    ok("6b " + cases + " refusals: 'restored' is said only when the whole is on the disk", !lied.length, lied.slice(0, 3));
    ok("6c ...else each group is as it was, or is named", !unnamed.length, unnamed.slice(0, 3));
    // (a browser refuses by throwing; a write dropped without a word, which none is known to do, is left out here: FINDINGS.md)
    ok("6d ...and a named one can still be read and exported as it was", !half.length, half.slice(0, 3));

    // the room at every size near the edge (counted as a browser does: keys and values)
    function size(o) { return Object.keys(o).reduce(function (s, k) { return s + 8 + k.length + o[k].length; }, 0); }
    var need = size(after), have = size(before), wrong = [], q;
    for (q = have; q <= need + 40; q++) {
      put(p, before); r = R.read(file).groups;
      proto.setItem = function (key, val) { var o = raws(p), x = key.indexOf("lantern.") === 0 ? key.slice(8) : key; o[x] = String(val); if (size(o) > q) { var e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; } return set.call(this, key, val); };
      a1 = R.apply(r); proto.setItem = set; got = raws(p);
      if (a1.ok !== (q >= need) || differ(got, a1.ok ? after : before).length) wrong.push([q - need, a1.reason, differ(got, before)]);
    }
    ok("6e the room at each of " + (need + 41 - have) + " sizes: it goes in exactly when the end fits, else nothing changes", !wrong.length, wrong.slice(0, 3));

    // files made to harm
    put(p, {}); r = R.read("{\"__lantern__\":\"1\",\"__proto__\":{\"polluted\":1},\"constructor\":2,\"hasOwnProperty\":3}");
    a1 = R.apply(r.groups);
    ok("6f groups named __proto__, constructor, hasOwnProperty: written as they are, nothing polluted", a1.ok && raws(p).constructor === "2" && p.w.localStorage.getItem("lantern.__proto__") === "{\"polluted\":1}" && ({}).polluted === undefined && p.w.eval("({}).polluted") === undefined, [a1]);
    ok("6g nested without end: no throw", R.read("{\"__lantern__\":\"1\",\"a\":" + big(4000).replace(/x/g, "[") + big(4000).replace(/x/g, "]") + ",\"timer.mins\":1}").ok === true);
    put(p, {}); await choose(p, fx("hostile_html.json"));
    ok("6h titles and names with HTML: shown as words", !!$(p, "#bk-review") && !p.w.document.querySelectorAll("#bk-review img").length && rows(p).length === 7, rows(p).length);
    put(p, { "writer.docs": "{\"a\":{\"id\"" }); r = R.read(file); a1 = R.apply(r.groups);
    ok("6i a group here that cannot be read is replaced when ticked", a1.ok && !differ(raws(p), after).length, a1);
  } else console.log("skip 6 (Lantern.backupRestore is not in this page)");

  // (the lead, 2026-12-21) the known rows are said at every run; one no longer made is a failure
  console.log("known, left in (finding 4, one odd document refuses its whole group): " + knStill);
  knRight.forEach(function (s) { console.log("KNOWN NOW RIGHT, take it out of KNOWN: " + s); });
  Object.keys(KNOWN).forEach(function (id) { if (!knSeen[id]) { fails++; console.log("FAIL the known row " + id + " is no longer made"); } });
  console.log(fails ? fails + " FAILURES (" + passes + " passed)" : "ALL REVIEW RESTORE 1265 CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL the run stopped: " + (e && e.stack || e)); process.exit(1); });
