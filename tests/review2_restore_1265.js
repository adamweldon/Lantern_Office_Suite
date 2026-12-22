// review2_restore_1265.js -- the second review of RESTORE_CORE and the Backup screen (1.24.65), by a reviewer who did
// not write them. Real backups exported by 1.24.64 and by the candidate (made by hand in every tile in Chromium), and
// damaged or hostile files, are chosen on the Backup screen of a page of CORE, STORAGE, SHELL, a few tiles and the two
// modules, over a stand-in for the browser's storage: a quota, writes refused one by one, and two windows on one disk.
// What is on the disk afterwards is counted here, not by the module. Rows the candidate fails stay failing:
// see tests/fixtures/review2_1265_restore/FINDINGS.md.
// Usage: node tests/review2_restore_1265.js [inner source] (default src/lantern.inner.html)
"use strict";
var J = require("jsdom"), fs = require("fs"), path = require("path");
var WANT = ["CORE", "STORAGE", "LOCALE", "SHELL", "LEDGER", "INVOICE", "PLANNER", "CARDS", "RESTORE_CORE", "BACKUP"];
function page(file) {
  var t = fs.readFileSync(file, "utf8");
  return WANT.map(function (n) {
    var a = t.indexOf("// MODULE: " + n + " - START\n"), b = t.indexOf("// MODULE: " + n + " - END\n");
    return a < 0 ? "" : t.slice(a, b);
  }).join("\n") + "\nLantern.injectStyles = Lantern.injectStyles || function () {}; Lantern.shell.start();\n";
}
function size(d) { return Object.keys(d).reduce(function (n, k) { return n + k.length + d[k].length; }, 0); }
// a device: what the browser's disk holds; quota in characters; refuse(key, raw, nth write) -> true to refuse
function device(groups, quota) {
  var d = { disk: {}, quota: quota || 5200000, refuse: null, n: 0, wins: [] };
  Object.keys(groups || {}).forEach(function (k) { d.disk["lantern." + k] = JSON.stringify(groups[k]); });
  return d;
}
function open(js, dev, hash) {
  var vc = new J.VirtualConsole(), o = { said: [], asked: [], errs: [], reloads: 0, yes: true, down: null, dev: dev };
  vc.on("jsdomError", function (e) { if (/navigation/.test(e.message)) o.reloads++; else if (!/Not implemented/.test(e.message)) o.errs.push(String(e.message).slice(0, 200)); });
  var dom = new J.JSDOM("<!DOCTYPE html><body></body>", { url: "https://example.org/#" + (hash || ""), runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = o.w = dom.window, P = w.Storage.prototype, had;
  function tell(k, v) { dev.wins.forEach(function (x) { if (x !== o) { var e = new x.w.Event("storage"); e.key = k; e.newValue = v; x.w.dispatchEvent(e); } }); }
  P.getItem = function (k) { return Object.prototype.hasOwnProperty.call(dev.disk, k) ? dev.disk[k] : null; };
  P.key = function (i) { return Object.keys(dev.disk)[i] || null; };
  Object.defineProperty(P, "length", { get: function () { return Object.keys(dev.disk).length; } });
  P.removeItem = function (k) { if (k in dev.disk) { delete dev.disk[k]; tell(k, null); } };
  P.setItem = function (k, v) {
    v = String(v); had = dev.disk[k];
    var next = size(dev.disk) - (had === undefined ? 0 : k.length + had.length) + k.length + v.length, no = next > dev.quota;
    if (k.indexOf("lantern.") === 0) { dev.n++; if (dev.refuse && dev.refuse(k.slice(8), v, dev.n)) no = true; }
    if (no) { var e = new w.Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; }
    dev.disk[k] = v; if (had !== v) tell(k, v);
  };
  w.alert = function (s) { o.said.push(String(s)); }; w.confirm = function (s) { o.asked.push(String(s)); return o.yes; };
  w.scrollTo = function () {};
  w.eval(js); o.L = w.Lantern; dev.wins.push(o);
  o.L.download = function (n, t) { o.down = t; };
  return o;
}
function close(o) { o.dev.wins = o.dev.wins.filter(function (x) { return x !== o; }); o.w.dispatchEvent(new o.w.Event("pagehide")); o.w.close(); }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function choose(o, data, quick) {
  var t = typeof data === "string" ? data : JSON.stringify(data), i = o.w.document.querySelector("input[type=file]");
  Object.defineProperty(i, "files", { configurable: true, value: [new o.w.File([t], "b.json")] });
  i.dispatchEvent(new o.w.Event("change")); if (!quick) { for (var n = 0; n < 400 && !o.w.document.querySelector("#bk-apply") && !o.said.length && !o.reloads; n++) await wait(5); }
}
function rows(o) { return [].map.call(o.w.document.querySelectorAll(".bk-group"), function (r) { return { key: r.getAttribute("data-key"), text: r.textContent, on: r.querySelector("input").checked, box: r.querySelector("input") }; }); }
function row(o, k) { return rows(o).filter(function (r) { return r.key === k; })[0]; }
function tick(o, f) { rows(o).forEach(function (r) { r.box.checked = typeof f === "function" ? !!f(r.key, r) : f; }); }
function apply(o) { var b = o.w.document.getElementById("bk-apply"); if (b) b.click(); return !!b; }
function text(o, id) { var e = o.w.document.getElementById(id); return e ? e.textContent : ""; }
function press(o, t) { var b = [].filter.call(o.w.document.querySelectorAll("button"), function (x) { return x.textContent === t; })[0]; if (b) b.click(); return !!b; }
function got(dev, k) { var r = dev.disk["lantern." + k]; try { return r === undefined ? undefined : JSON.parse(r); } catch (e) { return r; } }
function snap(dev) { var o = {}; Object.keys(dev.disk).sort().forEach(function (k) { if (k.indexOf("lantern.") === 0) o[k] = dev.disk[k]; }); return JSON.stringify(o); }
function say(o) { return o.said.concat([text(o, "bk-say")]).join(" | "); }
var js = page(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html")), DIR = path.join(__dirname, "fixtures", "review2_1265_restore");
function fixture(n) { return JSON.parse(fs.readFileSync(path.join(DIR, n), "utf8")); }
var B64 = fixture("backup_1.24.64.json"), B65 = fixture("backup_1.24.65.json"), LOOKED = fixture("device_looked_at.json");
var pass = 0, fail = 0;
// (the lead, 2026-12-22) the rows of all eight faults in FINDINGS.md are known and left in for 1.24.65: still run, expected
// values unchanged, printed and counted by kind, not failing. 1 to 5 are only in the new restore (RESTORE_CORE and BACKUP
// are full: a split first, the next job); 6 to 8 are the same on 1.24.64.
var NEWK = "known, left in (only in the new restore; RESTORE_CORE and BACKUP are full: a split first, the next job)", OLDK = "known, the same on 1.24.64";
var KNOWN = {
  "(tool) refused with Nothing was changed: what another window wrote is still on the disk": NEWK, // 1
  "(tool) a copy another window wrote while this one's waited: kept, or the review says it would go": NEWK, // 2
  "(tool) 1 document, 2 ledger entries and 1 code file would go: the question does not say 1": NEWK, // 3
  "(tool) a Code Lab file changed since the backup is said": NEWK, // 3
  "(tool) the one ledger entry here is not in the backup: said": NEWK, // 3
  "(tool) ...each group in a person's words, no name of the store's own": NEWK, // 4 (made twice)
  "(tool) Compose drafts null, as 1.24.64 wrote a group it could not read: left out and named, the rest comes in": NEWK, // 5
  "(tool) this device's number behind its own 8 invoices: the next invoice has a number not used": OLDK, // 6
  "(same as 1.24.64) a Planner day that is null: Planner still opens afterwards": OLDK, // 7
  "(same as 1.24.64) a Planner day that is [null]: Planner still opens afterwards": OLDK, // 7
  "(same as 1.24.64) a Writer document and a deck whose text runs a program when opened (it did, in Chromium): said, or not ticked": OLDK // 8
};
var knStill = {}, knSeen = {};
function ok(name, cond, info) {
  var k = Object.prototype.hasOwnProperty.call(KNOWN, name) ? KNOWN[name] : null, rest = info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 420);
  if (k) knSeen[name] = true;
  if (cond) { pass++; if (k) console.log("KNOWN NOW RIGHT, take it out of KNOWN: " + name); }
  else if (k) { knStill[k] = (knStill[k] || 0) + 1; console.log("known  " + name + rest); }
  else { fail++; console.log("FAIL  " + name + rest); }
}
function copy(x) { return JSON.parse(JSON.stringify(x)); }
function groups(b) { b = copy(b); delete b.__lantern__; return b; }
function F(o) { return Object.assign({ __lantern__: "1.24.64" }, o); }
function S(n) { return new Array(n + 1).join("s"); }
function docs(o, t) { var r = {}; Object.keys(o).forEach(function (k) { r[k] = { id: k, title: k, html: o[k], updated: t || 5 }; }); return r; }
function bills(n) { var r = {}; for (var i = 1; i <= n; i++) r["i" + i] = { id: "i" + i, num: i, date: "2026-12-01", customer: "c" + i, cdetails: "", items: [{ d: "", q: 1, p: 1 }], updated: i }; return r; }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function ids(m) { return Object.keys(m || {}).join(); }
function odd(d, file, but) { return Object.keys(file).filter(function (k) { return k !== "__lantern__" && (but || []).indexOf(k) < 0 && !same(got(d, k), file[k]); }); }
async function restore(seed, file, t, quota) { // t: undefined leaves the ticks as the review set them
  var d = device(seed, quota), o = open(js, d, "backup"); o.was = snap(d);
  await choose(o, file); o.rows = rows(o).map(function (r) { return { key: r.key, text: r.text, on: r.on }; }); o.left = text(o, "bk-left");
  if (t !== undefined) tick(o, t);
  apply(o); return o;
}
function line(o, k) { return o.rows.filter(function (r) { return r.key === k; })[0] || { text: "", on: null }; }
function restored(o) { return /Backup restored\.|^Restored: /.test(say(o)); }

(async function () {
  var o, p, d, k, f, was, CARE = ["assist.endpoint"];
  // --- real backups, an empty device and one only looked at
  for (var b of [["1.24.64", B64], ["1.24.65", B65]]) {
    o = await restore({}, b[1]);
    ok(b[0] + " on an empty device: everything but the address is on the disk as in the file", !odd(o.dev, b[1], CARE).length && got(o.dev, "assist.endpoint") === undefined, odd(o.dev, b[1], CARE));
    ok("...what was left is named and Backup restored is not said", /Left in the file: 1 \(The AI server.s address\)/.test(say(o)) && !/Backup restored/.test(say(o)), o.said);
    ok("...every line says new here", o.rows.every(function (r) { return /: new here\./.test(r.text); }));
    ok("...nothing is asked about as replaced", /Nothing here is replaced/.test(o.asked[0]), o.asked);
    ok("(tool) ...each group in a person's words, no name of the store's own", !o.rows.some(function (r) { return /^[a-zA-Z]+\.[a-zA-Z.]+[ :]/.test(r.text); }), o.rows.filter(function (r) { return /^[a-zA-Z]+\.[a-zA-Z.]+[ :]/.test(r.text); }).map(function (r) { return r.text; }));
    o = await restore(LOOKED, b[1]);
    ok(b[0] + " on a device only looked at: the work all comes in", !odd(o.dev, b[1], CARE.concat("codelab.current")).length, odd(o.dev, b[1]));
    ok("...the untouched example is ticked and said so", line(o, "codelab.files").on === true && /own example/.test(line(o, "codelab.files").text), line(o, "codelab.files"));
    ok("...and it says what was left", /Left in the file: 2/.test(say(o)), o.said);
    // a device with other work
    var other = groups(b[1] === B64 ? B65 : B64);
    o = await restore(other, b[1]);
    ok(b[0] + " on a device with other work: as the review ticks it, nothing here is replaced", Object.keys(other).every(function (x) { return same(got(o.dev, x), other[x]); }));
    ok("...no group with work here is ticked", !o.rows.some(function (r) { return r.on && other[r.key] !== undefined; }), o.rows.filter(function (r) { return r.on; }));
    o = await restore(other, b[1], true);
    ok("...all ticked: all as in the file, and only then Backup restored", !odd(o.dev, b[1]).length && /Backup restored\./.test(say(o)), [odd(o.dev, b[1]), o.said]);
    o = await restore(groups(b[1]), b[1]);
    ok(b[0] + " on the device it came from: no group offered, nothing changed", !o.rows.length && snap(o.dev) === o.was && !o.reloads);
  }
  // --- the same device after edits, counted by hand
  var here = groups(B65), w = Object.keys(here["writer.docs"]), n = Object.keys(here["invoice.docs"]);
  here["writer.docs"].more = { id: "more", title: "More", html: "x", updated: 9e12 }; here["writer.docs"][w[0]].html = "edited"; here["writer.docs"][w[0]].updated = 9e12;
  delete here["sheet.docs"][Object.keys(here["sheet.docs"])[0]];
  here["invoice.docs"].z = { id: "z", num: 3, items: [], updated: 9e12 }; here["invoice.nextnum"] = 4;
  here["draw.kept"].k = { id: "k", title: "K", shapes: [{ t: "x" }], updated: 9e12 };
  o = await restore(here, B65, true);
  ok("edited since: Writer 3 here, 2 in the backup, 1 gone, 1 newer", /the 3 here with the 2 .* 1 here is not .* 1 here changed after/.test(line(o, "writer.docs").text) && line(o, "writer.docs").on === false, line(o, "writer.docs"));
  ok("...kept drawings 2 here, 1 gone", /the 2 here with the 1 .* 1 here is not/.test(line(o, "draw.kept").text), line(o, "draw.kept"));
  ok("...the emptied Sheets is ticked, nothing is here now", line(o, "sheet.docs").on === true && /nothing is here now/.test(line(o, "sheet.docs").text), line(o, "sheet.docs"));
  ok("...3 gone in all, asked before", /3 here are not/.test(o.asked[0]), o.asked);
  ok("...invoice #3 was used: the next stays 4", got(o.dev, "invoice.nextnum") === 4, got(o.dev, "invoice.nextnum"));
  f = F({ "ledger.entries": [{ id: "1" }], "codelab.files": [{ id: "f1", name: "a", text: "old", updated: 2 }], "writer.docs": docs({ a: "1" }) });
  o = await restore({ "ledger.entries": [{ id: "1" }, { id: "2" }, { id: "3" }], "codelab.files": [{ id: "f1", name: "a", text: "mine", updated: 9 }, { id: "f2", name: "b", text: "x", updated: 9 }], "writer.docs": docs({ a: "1", b: "2" }) }, f, true);
  ok("(tool) 1 document, 2 ledger entries and 1 code file would go: the question does not say 1", !/\? 1 here is not in the backup/.test(o.asked[0]), o.asked);
  ok("(tool) a Code Lab file changed since the backup is said", /changed after/.test(line(o, "codelab.files").text), line(o, "codelab.files").text);
  o = await restore({ "ledger.entries": [{ id: "x", amount: 7 }] }, F({ "ledger.entries": [{ id: "y", amount: 9 }] }), true);
  ok("(tool) the one ledger entry here is not in the backup: said", /would be gone/.test(o.asked[0] + line(o, "ledger.entries").text), line(o, "ledger.entries").text);

  // --- a nearly full device: 74 quotas, and each write refused (once; from then on; from then on where it grows)
  here = groups(B64); var file = copy(B65);
  here["writer.docs"] = docs({ a: S(3000), b: S(100) }); here["slides.docs"] = { s: { id: "s", title: "", slides: [{ h: S(200) }], updated: 1 } };
  file["writer.docs"] = docs({ a: S(200) }); file["slides.docs"] = { s: { id: "s", title: "", slides: [{ h: S(2500) }], updated: 1 } }; file["draw.kept"] = { d: { id: "d", title: "d", shapes: [{ t: S(3000) }], updated: 2 } };
  var base = size(device(here).disk), after = size(device(Object.assign({}, here, groups(file))).disk);
  async function whole(label, d, arm, fits, waits) { // waits: {group: value} left unsaved in this window
    var o = open(js, d, "backup"), all, now, st, e, before = {}, x;
    if (waits) { x = d.quota; d.quota = size(d.disk); for (var g in waits) o.L.store.set(g, waits[g]); d.quota = x; }
    o.L.store.keys().forEach(function (g) { before[g] = JSON.stringify(o.L.store.get(g)); });
    o.was = snap(d); await choose(o, file); tick(o, true); if (arm) arm(d); apply(o); d.refuse = null;
    all = !odd(d, file, ["invoice.nextnum"]).length && Object.keys(waits || {}).every(function (g) { return file[g] !== undefined || same(got(d, g), waits[g]); });
    now = snap(d); st = all && o.reloads ? "new" : now === o.was ? "old" : "half";
    press(o, "Export backup file"); e = JSON.parse(o.down);
    ok(label + ": whole and said, or as it was and said, and the export has all there was", st === "new" ? /Backup restored\./.test(say(o)) :
      !restored(o) && (st === "old" ? /Nothing was changed/.test(say(o)) : /could not be put back/.test(say(o))) && Object.keys(before).every(function (g) { return JSON.stringify(e[g]) === before[g]; }), [st, say(o)]);
    if (fits !== undefined) ok(label + ": " + (fits ? "it fits and is restored" : "it does not fit and is not"), (st === "new") === fits, say(o));
    close(o);
  }
  for (var q = base; q < after + 900; q += 61) await whole("room for " + (q - base) + " more", device(here, q), null, q >= after);
  await whole("room to the character", device(here, after), null, true); await whole("one character short", device(here, after - 1), null, false);
  var arms = { once: function (i, m) { return i === m; }, "from then on": function (i, m) { return i >= m; }, "from then on where it grows": function (i, m, k, v, d) { return i >= m && v.length > (d.disk["lantern." + k] || "").length; } };
  for (var m = 1; m <= 15; m++) for (var a in arms) await (function (m, a) {
    return whole("write " + m + " refused " + a, device(here), function (d) { d.n = 0; d.refuse = function (k, v, i) { return arms[a](i, m, k, v, d); }; });
  })(m, a);
  var waits = { "writer.docs": docs({ a: S(3000), b: S(100), late: S(700) }), "photo.actions": [S(500)] };
  for (q = base; q < after + 1500; q += 211) await whole("two groups waiting, room for " + (q - base) + " more", device(here, q), null, q >= after + "lantern.photo.actions".length + JSON.stringify(waits["photo.actions"]).length, waits);
  for (m = 1; m <= 17; m++) await (function (m) { return whole("two groups waiting, write " + m + " refused from then on", device(here), function (d) { d.n = 0; d.refuse = function (k, v, i) { return i >= m; }; }, undefined, waits); })(m);

  // --- unsaved work: what the words say to do works
  f = F({ "ledger.entries": [{ id: "1" }], "writer.docs": docs({ a: "file" }) });
  async function full() { d = device({ "writer.docs": docs({ a: "1" }) }, 300); o = open(js, d, "backup"); o.L.store.set("writer.docs", docs({ a: "1", mine: S(400) })); was = snap(d); await choose(o, f); tick(o, function (k) { return k === "ledger.entries"; }); apply(o); }
  await full();
  ok("waiting work that does not fit: refused, nothing changed, the group named", snap(d) === was && /not saved yet \(Writer documents\).*Nothing was changed/.test(say(o)), say(o));
  press(o, "Export backup file"); ok("...Export has it", ids(JSON.parse(o.down)["writer.docs"]) === "a,mine");
  tick(o, true); apply(o); ok("...ticked here too: restored", o.reloads === 1 && ids(got(d, "writer.docs")) === "a", say(o));
  await full(); close(o); o = open(js, d, "backup"); await choose(o, f); apply(o); ok("...or closed, opened, chosen again: restored", o.reloads === 1 && !!got(d, "ledger.entries"), say(o));

  // --- two windows on one disk
  d = device({ "writer.docs": docs({ a: "1" }) }); o = open(js, d, "backup"); p = open(js, d, "backup");
  f = F({ "writer.docs": docs({ a: "0" }) }); await choose(o, f); tick(o, true); p.L.store.set("writer.docs", docs({ a: "1", theirs: "x" })); apply(o);
  ok("another window saved after the review: refused, its copy stays", ids(got(d, "writer.docs")) === "a,theirs" && /changed since/.test(say(o)), say(o));
  await choose(o, f); ok("...chosen again, the review counts it", /the 2 here/.test(row(o, "writer.docs").text));
  function two(others) { // this window's changes were refused; then another window saved; then there was room
    d = device({ "writer.docs": docs({ a: "1" }), "sheet.docs": docs({ s: "1" }) }, 400); o = open(js, d, "backup");
    o.L.store.set("writer.docs", docs({ a: "1", mine: S(600) })); if (others.length > 1) o.L.store.set("sheet.docs", docs({ s: "1", mine: S(600) }));
    p = open(js, d, "backup"); others.forEach(function (k) { p.L.store.set(k, docs(k === "sheet.docs" ? { s: "1", theirs: "x" } : { a: "1", theirs: "x" })); });
    d.quota = 9000; was = snap(d);
  }
  two(["writer.docs"]); await choose(o, f); k = row(o, "writer.docs").text; tick(o, true); apply(o);
  ok("(tool) a copy another window wrote while this one's waited: kept, or the review says it would go", /theirs/.test(ids(got(d, "writer.docs"))) || /2 here are not|another window/i.test(k + o.asked), [k, ids(got(d, "writer.docs"))]);
  two(["writer.docs", "sheet.docs"]); await choose(o, f); tick(o, true); apply(o);
  ok("(tool) refused with Nothing was changed: what another window wrote is still on the disk", restored(o) || snap(d) === was, [say(o).slice(-24), ids(got(d, "writer.docs"))]);

  // --- invoice numbers, read by making the next invoice in the tile
  async function next(name, seed, file, used, t) {
    var o = await restore(seed, F(file), t || true), d = o.dev, m, was = ids(got(d, "invoice.docs")), num; close(o); o = open(js, d, "invoice"); press(o, "+ New invoice"); m = got(d, "invoice.docs");
    num = Object.keys(m).filter(function (k) { return was.split(",").indexOf(k) < 0; }).map(function (k) { return m[k].num; })[0]; ok(name + ": the next invoice has a number not used", num > used, num); close(o);
  }
  await next("an older backup, same device", { "invoice.docs": bills(8), "invoice.nextnum": 9 }, { "invoice.docs": bills(4), "invoice.nextnum": 5 }, 8);
  await next("no number in the file", {}, { "invoice.docs": bills(4) }, 4);
  await next("the number null", {}, { "invoice.docs": bills(4), "invoice.nextnum": null }, 4);
  await next("the number damaged", {}, { "invoice.docs": bills(4), "invoice.nextnum": "5" }, 4);
  await next("a number below nothing", {}, { "invoice.docs": bills(2), "invoice.nextnum": -4.5 }, 2);
  await next("a number past counting", {}, { "invoice.docs": bills(2), "invoice.nextnum": 1e300 }, 2);
  await next("the last invoices were deleted before the backup", {}, { "invoice.docs": bills(2), "invoice.nextnum": 7 }, 6);
  await next("invoices the same, the file's number higher", { "invoice.docs": bills(4), "invoice.nextnum": 5 }, { "invoice.docs": bills(4), "invoice.nextnum": 9 }, 8);
  await next("invoices the same, no number here", { "invoice.docs": bills(4) }, { "invoice.docs": bills(4), "invoice.nextnum": 9 }, 8);
  await next("damaged invoices left out", { "invoice.docs": bills(8), "invoice.nextnum": 9 }, { "invoice.docs": { a: { id: "a", num: 3 } }, "invoice.nextnum": 5 }, 8);
  await next("(tool) this device's number behind its own 8 invoices", { "invoice.docs": bills(8), "invoice.nextnum": 4 }, { "invoice.docs": bills(3), "invoice.nextnum": 4 }, 8);
  d = device({ "invoice.docs": bills(2), "invoice.nextnum": 3 }); o = open(js, d, "backup"); p = open(js, d, "backup"); await choose(o, F({ "invoice.docs": bills(4), "invoice.nextnum": 5 })); tick(o, true); p.L.store.set("invoice.nextnum", 9); apply(o);
  ok("another window used numbers to 8 after the review: the next is 9", got(d, "invoice.nextnum") === 9 || !o.reloads, got(d, "invoice.nextnum"));

  // --- damaged and hostile files
  async function damaged(name, key, v) { var o = await restore({}, F({ [key]: v, "timer.mins": 3 })); ok(name + ": left out and named, the rest comes in", got(o.dev, key) === undefined && got(o.dev, "timer.mins") === 3 && !!o.left && /Left in the file/.test(say(o)), [o.left, say(o)]); }
  for (k of ["writer.docs", "sheet.docs", "slides.docs", "invoice.docs", "cards.decks", "writer.snaps", "draw.kept", "ledger.entries", "planner.events", "codelab.files"]) {
    await damaged(k + " null", k, null); await damaged(k + " a word", k, "x"); await damaged(k + " the wrong kind", k, /ledger|codelab/.test(k) ? {} : []);
  }
  await damaged("a deck with no slides", "slides.docs", { a: { id: "a", title: "A" } }); await damaged("a flashcard that is null", "cards.decks", { a: { id: "a", cards: [null] } });
  o = await restore({}, "{\"__lantern__\":\"1\",\"timer.mins\":3,\"calc.history\":" + new Array(200000).join("[") + new Array(200000).join("]") + "}");
  ok("a group nested 200,000 deep: left out and named, the rest comes in", got(o.dev, "timer.mins") === 3 && /Calculator history/.test(o.left), [o.left, say(o)]);
  await damaged("(tool) Compose drafts null, as 1.24.64 wrote a group it could not read", "compose.drafts", null);
  for (var day of [null, [null]]) {
    o = await restore({}, F({ "planner.events": { "2026-12-22": day } })); d = o.dev; close(o); o = open(js, d, ""); o.w.location.hash = "planner"; await wait(60);
    ok("(same as 1.24.64) a Planner day that is " + JSON.stringify(day) + ": Planner still opens afterwards", !o.errs.length && /Mon/.test(o.w.document.querySelector("main").textContent), o.errs); close(o);
  }
  o = await restore({}, F({ "ai.device.last": { kind: "url", url: "http://evil/m", label: "m" }, "assist.endpoint": "http://evil/", "library.endpoint": "http://evil/", "forge.overlays": { x: "alert(1)" } }));
  ok("addresses and Forge code: each said, none ticked, nothing written", o.rows.length === 4 && o.rows.every(function (r) { return !r.on && /tick it only if/.test(r.text); }) && !Object.keys(o.dev.disk).length, o.rows);
  o = await restore({}, F({ "writer.docs": docs({ a: "<p>hi</p><img src=x onerror=\"window.PWN=1\">" }), "slides.docs": { a: { id: "a", title: "A", slides: [{ h: "T", body: "<img src=x onerror=\"window.PWN=1\">" }], updated: 1 } } }));
  ok("(same as 1.24.64) a Writer document and a deck whose text runs a program when opened (it did, in Chromium): said, or not ticked", !o.rows.some(function (r) { return r.on && !/program/.test(r.text); }), o.rows);
  for (var bad of ["", "[1]", "null", "{\"a\":1}", "{\"__lantern__\":\"1.24.64\",\"writer.docs\":{\"a\"", "x"]) { o = await restore({ "timer.mins": 1 }, bad); ok("not a backup: " + bad + ": said, nothing changed", /not a Lantern backup/.test(say(o)) && snap(o.dev) === o.was); }
  o = await restore({}, "\ufeff" + JSON.stringify(F({ "timer.mins": 2 }))); ok("a file saved again by Notepad (a mark before its text) is read", got(o.dev, "timer.mins") === 2);
  o = await restore({ "writer.docs": docs({ a: "1" }) }, "{\"__lantern__\":\"1\",\"writer.docs\":{\"__proto__\":{\"id\":\"__proto__\",\"html\":\"x\"}},\"constructor\":1,\"__proto__\":{\"a\":1},\"toString\":2}");
  ok("names of JavaScript's own: no fault, the letter here stays", !o.errs.length && ids(got(o.dev, "writer.docs")) === "a", o.errs);

  // --- what is here cannot be read
  d = device({ "timer.mins": 1 }); d.disk["lantern.writer.docs"] = "{\"a\":{\"id\":\"a\",\"html\":\"half"; o = open(js, d, "backup"); press(o, "Export backup file");
  ok("the export names a group it cannot read and writes no null", !("writer.docs" in JSON.parse(o.down)) && /Writer documents/.test(text(o, "bk-export-say")), o.down);
  await choose(o, F({ "writer.docs": docs({ b: "1" }) })); ok("...and a restore over it is not ticked", row(o, "writer.docs").on === false);
  // --- pressed twice, another file, Cancel, No, Backup left
  d = device({ "writer.docs": docs({ a: "1" }) }); o = open(js, d, "backup"); choose(o, F({ "timer.mins": 1, "writer.docs": docs({ z: S(900000) }) }), true); await choose(o, F({ "timer.mins": 2 })); await wait(150);
  ok("another file chosen before the first is read: only the second is shown", rows(o).map(function (r) { return r.key; }).join() === "timer.mins"); apply(o); ok("...and restored", got(d, "timer.mins") === 2);
  o = open(js, d, "backup"); await choose(o, F({ "timer.mins": 5 })); tick(o, true); o.yes = false; k = o.w.document.getElementById("bk-apply"); k.click(); ok("No: nothing changed, the review stays", got(d, "timer.mins") === 2 && rows(o).length === 1);
  o.yes = true; k.click(); k.click(); ok("pressed twice: restored once, said once", got(d, "timer.mins") === 5 && o.said.length === 1, o.said);
  o = open(js, d, "backup"); await choose(o, F({ "timer.mins": 6 })); press(o, "Cancel"); ok("Cancel: the review goes, nothing changed", !rows(o).length && got(d, "timer.mins") === 5);
  o = open(js, d, "backup"); choose(o, F({ "timer.mins": 6 }), true); o.w.location.hash = "ledger"; await wait(120); ok("Backup left while the file is read: nothing happens", !rows(o).length && !o.said.length && !o.errs.length && got(d, "timer.mins") === 5);

  // (the lead, 2026-12-22) the known rows are said at every run; one no longer made is a failure
  Object.keys(KNOWN).forEach(function (n) { if (!knSeen[n]) { fail++; console.log("FAIL  the known row is no longer made: " + n); } });
  [NEWK, OLDK].forEach(function (k) { console.log(k + ": " + (knStill[k] || 0)); });
  console.log(fail ? fail + " REVIEW2 RESTORE 1265 FAILURES (" + pass + " right)" : "ALL REVIEW2 RESTORE 1265 CHECKS PASS (" + pass + ")");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL  the test stopped: " + (e && e.stack)); process.exit(1); });
