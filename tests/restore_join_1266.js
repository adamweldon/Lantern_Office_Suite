// restore_join_1266.js -- orders j1 and j2 of 2026-12-22, written before they were built: a restore can JOIN documents,
// keeping everything here and adding what is only in the backup (Adam's focus line of 2026-12-22). Each ruling of
// agent/orders/2026-12-22-join/PLAN.md is a row; its number stands in brackets.
//   j1: Lantern.backupRestore on the disk (RESTORE_JOIN, RESTORE_CORE). j2: the Backup screen alone, over a stand-in for
//   what j1 gives (BACKUP, BACKUP_WORDS). all: both, and a person's whole way through on the merged page.
// "held" rows are right on 1.24.65 and must stay so.
// Usage: node tests/restore_join_1266.js [candidate inner source] [j1|j2|all]
"use strict";
var J = require("jsdom"), fs = require("fs"), path = require("path");
var html = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8"), PART = process.argv[3] || "all";
var js = html.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var fails = 0, passes = 0, Q = "(copy from backup)";
function ok(n, c, i) { if (c) { passes++; console.log("ok   " + n); } else { fails++; console.log("FAIL " + n + (i === undefined ? "" : "  " + JSON.stringify(i).slice(0, 460))); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function big(n) { return new Array(n + 1).join("x"); }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function copy(o) { return JSON.parse(JSON.stringify(o)); }
function doc(id, text, u, title) { return { id: id, title: title === undefined ? "Doc " + id : title, html: text, words: 1, updated: u || 1 }; }
function map() { var m = {}, i; for (i = 0; i < arguments.length; i++) m[arguments[i].id] = arguments[i]; return m; }
function bill(id, num, who, u, p) { return { id: id, num: num, date: "2026-12-01", customer: who, cdetails: "", items: [{ d: "x", q: 1, p: p || 1 }], updated: u || 1 }; }
function file(d) { return JSON.stringify(Object.assign({ __lantern__: "1.24.65" }, d)); }
async function boot(seed, hash) {
  var vc = new J.VirtualConsole(), p = { errs: [], asked: [], told: [], files: [], reloads: 0, yes: true };
  vc.on("jsdomError", function (e) { var m = String(e.message); if (/navigation/.test(m)) p.reloads++; else if (!/Not implemented/.test(m)) p.errs.push(m.slice(0, 200)); });
  var w = p.w = new J.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "https://example.org/#" + (hash || "backup"), runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc }).window;
  w.alert = function (m) { p.told.push(String(m)); }; w.confirm = function (m) { p.asked.push(String(m)); return p.yes; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("offline")); };
  Object.keys(seed || {}).forEach(function (k) { w.localStorage.setItem("lantern." + k, typeof seed[k] === "string" && seed[k].charAt(0) === "\u0001" ? seed[k].slice(1) : JSON.stringify(seed[k])); });
  w.eval(js);
  for (var i = 0; i < 100 && !w.document.querySelector("main button"); i++) await sleep(20);
  w.Lantern.download = function (n, t) { p.files.push(String(t)); };
  p.R = w.Lantern.backupRestore; p.S = w.Lantern.store;
  return p;
}
function put(p, seed) { p.w.localStorage.clear(); Object.keys(seed).forEach(function (k) { p.w.localStorage.setItem("lantern." + k, JSON.stringify(seed[k])); }); }
function $(p, s) { return p.w.document.querySelector(s); }
function text(p, s) { var e = $(p, s); return e ? e.textContent : ""; }
function button(p, t) { return Array.prototype.filter.call(p.w.document.querySelectorAll("button"), function (b) { return b.textContent === t; })[0]; }
function raws(p) { var o = {}, i, k, L = p.w.localStorage; for (i = 0; i < L.length; i++) { k = L.key(i); if (k.indexOf("lantern.") === 0) o[k.slice(8)] = L.getItem(k); } return o; }
function sorted(o) { return Object.keys(o).sort().map(function (k) { return [k, o[k]]; }); }
function disk(p, k) { var r = p.w.localStorage.getItem("lantern." + k); return r === null ? null : JSON.parse(r); }
async function choose(p, body) {
  var inp = $(p, "input[type=file]"), e = p.w.document.createEvent("Event");
  Object.defineProperty(inp, "files", { configurable: true, value: [new p.w.File([body], "b.json")] });
  e.initEvent("change", true, true); inp.dispatchEvent(e);
  for (var i = 0; i < 60 && !$(p, "#bk-apply") && !p.told.length; i++) await sleep(20);
}
function box(p, cls, key) { var l = Array.prototype.filter.call(p.w.document.querySelectorAll("#bk-review ." + cls), function (x) { return x.getAttribute("data-key") === key; })[0]; return l ? { el: l, text: l.textContent, box: l.querySelector("input[type=checkbox]") } : { text: "", box: null }; }
async function press(p) { var b = $(p, "#bk-apply"); if (b) b.click(); await sleep(30); }
function gs(r) { return (r && r.groups) || []; }
function one(p, seed, f, key) { if (seed) put(p, seed); return gs(p.R.read(file(f))).filter(function (g) { return g.key === key; })[0] || {}; }
function counts(g) { var j = g.join; return j ? [j.add, j.copy, j.same, j.renamed, j.twice] : null; }
// a refusal at the nth write (and, with after, at each later one too)
function refuse(p, n, after) { var P = p.w.Storage.prototype, real = P.setItem, c = 0; P.setItem = function () { c++; if (c === n || (after && c > n)) { var e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; } return real.apply(this, arguments); }; return function () { P.setItem = real; }; }

async function core() {
  var p = await boot({}), g, r, v, was, a, k, n, bad, seed, f, un;
  function join(g) { g.how = "join"; return p.R.apply([g]); }
  // --- which document is which
  seed = { "writer.docs": map(doc("a", "same", 5), doc("b", "only here", 6), doc("c", "edited here", 9)) };
  f = { "writer.docs": map(doc("a", "same", 5), doc("c", "as it was", 3), doc("d", "only in the backup", 4), doc("e", "that too", 2)) };
  g = one(p, seed, f, "writer.docs"); was = JSON.stringify(f["writer.docs"]);
  ok("[1] g.join counts: 2 only in the backup, 1 copy, 1 the same, none renamed", same(counts(g), [2, 1, 1, 0, 0]), counts(g));
  ok("held: reading changes nothing, g.value is the file's group as it was, g.tick stays false for Replace", same(raws(p)["writer.docs"], JSON.stringify(seed["writer.docs"])) && JSON.stringify(g.value) === was && g.tick === false && g.lost === 1 && g.newer === 1);
  a = join(g); v = disk(p, "writer.docs");
  ok("[1] joined: everything here is as it was, those only in the backup came as they are, dates too", a.ok === true && same(v.a, seed["writer.docs"].a) && same(v.b, seed["writer.docs"].b) && same(v.c, seed["writer.docs"].c) && same(v.d, f["writer.docs"].d) && same(v.e, f["writer.docs"].e), [a, v]);
  ok("[2] same id, other content: the backup's stands beside it, id cbk1, named as a copy, its own date, the rest of it untouched", same(v.cbk1, { id: "cbk1", title: "Doc c " + Q, html: "as it was", words: 1, updated: 3 }), v.cbk1);
  ok("[8] the order in the group: those here first, then those added, then the copies", same(Object.keys(v), ["a", "b", "c", "d", "e", "cbk1"]), Object.keys(v));
  ok("[1] every key of the joined group is its document's own id: the tiles can open it, a later backup of it is whole", v && Object.keys(v).every(function (i) { return v[i].id === i; }) && gs(p.R.read(file({ "writer.docs": v }))).length === 1);
  // --- again
  g = one(p, null, f, "writer.docs");
  ok("[4] the same backup joined again: nothing to add, no second copy", same(counts(g), [0, 0, 4, 0, 0]), counts(g));
  v = copy(v || {}); if (v.cbk1) v.cbk1.html = "worked on since";
  g = one(p, { "writer.docs": v }, f, "writer.docs"); a = join(g); r = disk(p, "writer.docs") || {};
  ok("[4] a copy worked on since: it stays, and the backup's comes in as another, cbk2, with a name of its own", a.ok && same(r.cbk1, v.cbk1) && r.cbk2 && r.cbk2.html === "as it was" && r.cbk2.title === "Doc c (copy from backup 2)", r.cbk2);
  g = one(p, { "writer.docs": map(doc("c", "mine", 9), doc("cbk1", "another matter", 9)) }, { "writer.docs": map(doc("c", "old", 1), doc("cbk2", "in the file under that id", 1)) }, "writer.docs"); a = join(g); r = disk(p, "writer.docs") || {};
  ok("[3] the copy's new id is one that neither side uses", a.ok && Object.keys(r).length === 4 && r.cbk1.html === "another matter" && r.cbk2.html === "in the file under that id" && r.cbk3 && r.cbk3.html === "old" && r.cbk3.id === "cbk3", r);
  g = one(p, { "writer.docs": map(doc("c", "text", 9, "New name")) }, { "writer.docs": map(doc("c", "text", 1, "Old name")) }, "writer.docs");
  ok("[1] only the title differs: other content, a copy", same(counts(g), [0, 1, 0, 0, 0]), counts(g));
  g = one(p, { "writer.docs": { c: { updated: 9, words: 1, html: "text", title: "T", id: "c" } } }, { "writer.docs": map(doc("c", "text", 1, "T")) }, "writer.docs");
  ok("[1] only the date and the order of its fields differ: the same document, nothing to do, and it is counted", same(counts(g), [0, 0, 1, 0, 0]), counts(g));
  // --- names
  g = one(p, { "sheet.docs": map({ id: "s", title: "", cells: { A1: "1" }, updated: 2 }), "cards.decks": map({ id: "k", title: "K", cards: [{ f: "a", b: "b", box: 3, due: 9 }], updated: 5 }), "slides.docs": map({ id: "d", title: "D", slides: [], updated: 1 }) }, { "sheet.docs": map({ id: "s", title: "", cells: { A1: "2" }, updated: 1 }) }, "sheet.docs"); join(g);
  ok("[2] a sheet with no title: the copy is 'Untitled (copy from backup)'", ((disk(p, "sheet.docs") || {}).sbk1 || {}).title === "Untitled " + Q, disk(p, "sheet.docs"));
  g = one(p, null, { "cards.decks": map({ id: "k", title: "K", cards: [{ f: "a", b: "b", box: 1, due: 0 }], updated: 1 }) }, "cards.decks"); join(g); r = disk(p, "cards.decks") || {};
  ok("[2] a deck studied since: here with its progress, and the backup's as a copy", r.k && r.k.cards[0].box === 3 && r.kbk1 && r.kbk1.cards[0].box === 1 && r.kbk1.title === "K " + Q, r);
  // --- kept drawings: a name is used once
  function dr(id, t, x) { return { id: id, title: t, shapes: [{ t: "line", x: x }], updated: 1 }; }
  g = one(p, { "draw.kept": map(dr("p", "Plan", 1)) }, { "draw.kept": map(dr("q", "plan", 2), dr("z", "Roof", 3)) }, "draw.kept"); a = counts(g); join(g); r = disk(p, "draw.kept") || {};
  ok("[5] another kept drawing of a name used here: added, named as a copy (My drawings opens and replaces by name)", same(a, [2, 0, 0, 1, 0]) && r.p.title === "Plan" && r.q && r.q.title === "plan " + Q && r.z.title === "Roof", [a, r]);
  g = one(p, { "draw.kept": map(dr("p", big(80), 1)) }, { "draw.kept": map(dr("p", big(80), 2)) }, "draw.kept"); join(g); r = (disk(p, "draw.kept") || {}).pbk1 || { title: "" };
  ok("[5] ...a name of 80 characters is cut so that the copy's is no longer than 80, its end kept", r.title.length <= 80 && r.title.slice(-Q.length) === Q, r.title);
  g = one(p, null, { "draw.kept": map(dr("p", big(80), 2)) }, "draw.kept");
  ok("[4] ...and joined again it is known", same(counts(g), [0, 0, 1, 0, 0]), counts(g));
  g = one(p, { "writer.docs": map(doc("a", "1", 1, "Letter")) }, { "writer.docs": map(doc("b", "2", 1, "Letter")) }, "writer.docs"); a = counts(g); join(g);
  ok("[5] in Writer two documents may have one title: added as it is, not renamed", same(a, [1, 0, 0, 0, 0]) && disk(p, "writer.docs").b.title === "Letter", a);
  // --- history
  function sn(id, d, l) { return { id: id, docId: d, label: l, title: "t", html: "h" + id, words: 1, taken: 1, updated: 1 }; }
  g = one(p, { "writer.snaps": map(sn("m", "a", "Manual")) }, { "writer.snaps": map(sn("m", "a", "Other"), sn("n", "a", "Manual")) }, "writer.snaps"); join(g); r = disk(p, "writer.snaps") || {};
  ok("[7] Writer history: snapshots only in the backup are added to the document they are of; one that differs is a copy named by its label", r.n && r.n.docId === "a" && r.n.label === "Manual" && r.mbk1 && r.mbk1.docId === "a" && r.mbk1.label === "Other " + Q && r.m.label === "Manual", r);
  // --- invoices
  seed = { "invoice.docs": map(bill("i1", 1, "Ann", 5), bill("i2", 2, "Bo", 9, 7)), "invoice.nextnum": 3 };
  f = { "invoice.docs": map(bill("i1", 1, "Ann", 5), bill("i2", 2, "Bo", 1, 5), bill("x", 2, "Cy", 1), bill("y", 8, "Di", 1)), "invoice.nextnum": 9 };
  g = one(p, seed, f, "invoice.docs"); a = counts(g); n = g.join && g.join.next; join(g); r = disk(p, "invoice.docs") || {};
  ok("[6] invoices: no number is changed; two of those coming in have a number one here has, and it is counted", same(a, [2, 1, 1, 0, 2]) && r.x && r.x.num === 2 && r.y.num === 8 && r.i2bk1.num === 2 && same(r.i2, seed["invoice.docs"].i2), [a, r]);
  ok("[6] ...the copy is named at the customer, the words the list shows", r.i2bk1 && r.i2bk1.customer === "Bo " + Q, r.i2bk1);
  ok("[6] ...the next number is above all of them, and the review was told so", n === 9 && disk(p, "invoice.nextnum") === 9, [n, disk(p, "invoice.nextnum")]);
  g = one(p, { "invoice.docs": map(bill("i1", 1, "", 5), bill("i8", 8, "H", 5)), "invoice.nextnum": 4 }, { "invoice.docs": map(bill("i1", 1, "", 4, 3)) }, "invoice.docs"); join(g); r = disk(p, "invoice.docs") || {};
  ok("[6] a number here behind its own invoices is put above them; no customer: the copy's is '" + Q + "'", disk(p, "invoice.nextnum") === 9 && r.i1bk1 && r.i1bk1.customer === Q, [disk(p, "invoice.nextnum"), r.i1bk1]);
  // --- where Join is not offered
  put(p, { "timer.mins": 3, "ledger.entries": [{ id: "1", amount: 1 }], "planner.events": { "2026-12-22": [{ id: "e", text: "x" }] }, "writer.docs": {}, "cards.decks": map({ id: "k", title: "K", cards: [], updated: 1 }) });
  p.w.localStorage.setItem("lantern.sheet.docs", "{\"a\":{\"id\"");
  r = {}; gs(p.R.read(file({ "timer.mins": 4, "ledger.entries": [{ id: "2", amount: 2 }], "planner.events": {}, "writer.docs": map(doc("a", "1")), "sheet.docs": map({ id: "s", title: "", cells: {}, updated: 1 }), "slides.docs": map({ id: "d", title: "", slides: [], updated: 1 }), "cards.decks": map({ id: "k", title: "K", cards: [], updated: 1 }) }))).forEach(function (g) { r[g.key] = [g.state, !!g.join, g.noJoin, g.tick].join(); });
  ok("[9] a setting, a list and the Planner's days: no Join, noJoin 'group'", r["timer.mins"] === "replace,false,group,false" && r["ledger.entries"] === "replace,false,group,false" && r["planner.events"] === "replace,false,group,false", r);
  ok("[9] nothing here, new here, the same: no Join and no word about it, ticked as in 1.24.65", r["writer.docs"] === "replace,false,,true" && r["slides.docs"] === "new,false,,true" && r["cards.decks"] === "same,false,,false", r);
  ok("[9] what is here cannot be read: no Join, noJoin 'unread'", r["sheet.docs"] === "replace,false,unread,false", r);
  put(p, { "writer.docs": map(doc("a", "saved")) }); un = refuse(p, 1, true); p.S.set("writer.docs", map(doc("a", "saved"), doc("b", "waits"))); un();
  g = one(p, null, { "writer.docs": map(doc("c", "file")) }, "writer.docs");
  ok("[10] a group whose work here is not saved yet: no Join (another window may have written there since), noJoin 'unsaved'", g.state === "replace" && !g.join && g.noJoin === "unsaved", [g.join, g.noJoin]);
  p.S.remove("writer.docs");
  g = one(p, { "writer.docs": map(doc("a", "1")) }, { "writer.docs": map(doc("b", "2")) }, "writer.docs"); g.join = null; was = sorted(raws(p)); g.how = "join"; a = p.R.apply([g]);
  ok("[11] asked to join a group that has no join: refused, never a Replace instead", a.ok === false && same(sorted(raws(p)), was), a);
  g = one(p, { "writer.docs": map(doc("a", "1")) }, { "writer.docs": map(doc("b", "2")) }, "writer.docs"); a = p.R.apply([g]);
  ok("held: without how, a group is replaced", a.ok && same(Object.keys(disk(p, "writer.docs")), ["b"]), a);
  // --- whole or not at all
  seed = { "writer.docs": map(doc("a", big(300))), "sheet.docs": map({ id: "s", title: "S", cells: { A1: big(900) }, updated: 1 }), "invoice.docs": map(bill("i", 1, "Ann")), "invoice.nextnum": 2, "timer.mins": 3 };
  f = { "writer.docs": map(doc("b", big(400))), "sheet.docs": map({ id: "s", title: "S", cells: { A1: "1" }, updated: 1 }), "invoice.docs": map(bill("j", 5, "Bo")), "timer.mins": 9 };
  bad = []; n = 0;
  for (k = 1; k <= 9; k++) for (v = 0; v < 2; v++) {
    put(p, seed); was = sorted(raws(p)); r = gs(p.R.read(file(f)));
    r.forEach(function (g) { if (g.key === "writer.docs" || g.key === "invoice.docs") g.how = "join"; });
    un = refuse(p, k, !!v); a = p.R.apply(r); un();
    if (a.ok) { n++; if (Object.keys(disk(p, "writer.docs")).join() !== "a,b" || Object.keys(disk(p, "invoice.docs")).join() !== "i,j" || disk(p, "sheet.docs").s.cells.A1 !== "1" || disk(p, "invoice.nextnum") !== 6 || disk(p, "timer.mins") !== 9) bad.push([k, v, "ok but not whole", raws(p)]); }
    else if (!v && (a.reason !== "room" || !same(sorted(raws(p)), was))) bad.push([k, v, a]);
    else if (v && !same(sorted(raws(p)), was) && a.reason !== "partial") bad.push([k, v, a]);
    p.S.pending().forEach(function (x) { p.S.remove(x); });
  }
  ok("[12] two groups joined and two replaced, each write refused in turn, once or from then on: all of it or everything as it was", !bad.length && n === 8, [n, bad.slice(0, 2)]);
  g = one(p, { "writer.docs": map(doc("a", "1")) }, { "writer.docs": map(doc("b", "2")) }, "writer.docs"); p.w.localStorage.setItem("lantern.writer.docs", JSON.stringify(map(doc("a", "1"), doc("n", "typed in another window")))); was = sorted(raws(p)); a = join(g);
  ok("[12] another window wrote after the review: refused, changed, nothing written", g.join && a.ok === false && a.reason === "changed" && same(sorted(raws(p)), was), a);
  // --- odd ids, and a count by hand
  bad = []; var seedn = 11; function rnd(m) { seedn = (seedn * 1103515245 + 12345) % 2147483648; return Math.floor(seedn / 65536) % m; }
  var IDS = ["a", "b", "7", "constructor", "__proto__", "x y", "toString", "\u05d0"];
  function def(m, id, d) { Object.defineProperty(m, id, { value: d, enumerable: true, configurable: true, writable: true }); }
  for (k = 0; k < 80; k++) {
    var H = {}, F = {}, add = 0, cp = 0, eq = 0, out, okk = true;
    IDS.forEach(function (id) { var h = rnd(3), b = rnd(3); if (h) def(H, id, doc(id, "t" + h, rnd(4))); if (b) def(F, id, doc(id, "t" + b, rnd(4))); if (b && !h) add++; if (b && h && b !== h) cp++; if (b && h && b === h) eq++; });
    if (!Object.keys(H).length || !Object.keys(F).length) continue;
    put(p, { "writer.docs": H }); g = gs(p.R.read("{\"__lantern__\":\"1\",\"writer.docs\":" + JSON.stringify(F) + "}"))[0];
    if (!g || g.state === "same") continue;
    if (!same(counts(g), [add, cp, eq, 0, 0])) { bad.push([k, counts(g), [add, cp, eq]]); continue; }
    a = join(g); out = JSON.parse(raws(p)["writer.docs"]);
    Object.keys(H).forEach(function (id) { if (!same(Object.getOwnPropertyDescriptor(out, id).value, Object.getOwnPropertyDescriptor(H, id).value)) okk = false; });
    if (!a.ok || !okk || Object.keys(out).length !== Object.keys(H).length + add + cp || Object.keys(out).some(function (i) { return Object.getOwnPropertyDescriptor(out, i).value.id !== i; })) bad.push([k, a, Object.keys(out)]);
  }
  ok("[13] 80 pairs, ids named like JavaScript's own among them: the counts agree with a count by hand, all here is kept, all in the backup is there", !bad.length, bad.slice(0, 2));
  ok("held: no page error", !p.errs.length, p.errs);
}

// the screen alone: what j1 gives is played
function G(key, label, o) { return Object.assign({ key: key, label: label, value: {}, before: "{}", wait: null, state: "replace", count: 3, here: 4, lost: 2, newer: 0, care: "", bare: "", tick: false, join: null, noJoin: "" }, o); }
function JN(add, cp, sm, o) { return Object.assign({ value: {}, add: add, copy: cp, same: sm, renamed: 0, twice: 0 }, o); }
async function screen() {
  var p = await boot({}), calls = [], next = { ok: true, written: [] }, r, x, y;
  var W = G("writer.docs", "Writer documents", { join: JN(2, 1, 1) }), S = G("sheet.docs", "Sheets", { here: 1, count: 1, lost: 1, join: JN(0, 2, 0) }), C = G("cards.decks", "Flashcard decks", { count: 2, join: JN(0, 0, 2) }),
    D = G("draw.kept", "Drawings kept by name", { join: JN(1, 0, 0, { renamed: 1 }) }), I = G("invoice.docs", "Invoices", { join: JN(2, 0, 0, { twice: 1, next: 9 }) }), H = G("writer.snaps", "Writer history", { join: JN(3, 0, 0) }),
    T = G("timer.mins", "Timer minutes", { count: null, here: null, lost: 0, noJoin: "group" }), L = G("slides.docs", "Slides decks", { noJoin: "unsaved" }), N = G("ledger.entries", "Ledger entries", { state: "new", tick: true, count: 5, here: 0, lost: 0 });
  p.R.apply = function (a) { calls.push(a.map(function (g) { return g.key + ":" + (g.how || "replace"); }).join()); return next; };
  async function show(list) { p.asked.length = p.told.length = calls.length = 0; list.forEach(function (g) { delete g.how; delete g.box; delete g.joinBox; }); p.R.read = function () { return { ok: true, version: "1", groups: list, left: [] }; }; await choose(p, "{}"); }
  await show([W, S, C, D, I, H, T, L, N]);
  x = box(p, "bk-join", "writer.docs"); y = box(p, "bk-group", "writer.docs");
  ok("[14] a group with work here has two lines: Join, ticked, and Replace, not ticked", !!x.box && x.box.checked === true && !!y.box && y.box.checked === false && !!(x.el && x.el.compareDocumentPosition(y.el) & 4), [x.text, y.text]);
  ok("held: Replace's line is as in 1.24.65", y.text === "Writer documents: replaces the 4 here with the 3 in the backup. 2 here are not in the backup and would be gone.", y.text);
  ok("[14] Join's words: kept, added, copies, the same", x.text === "Writer documents: keeps the 4 here and adds 2 that are only in the backup. 1 is in both but differs: the backup\u2019s comes in beside it, named as \u201c" + Q + "\u201d. 1 is here already.", x.text);
  x = box(p, "bk-join", "sheet.docs"); ok("[14] ...copies only", x.text === "Sheets: keeps the 1 here. 2 are in both but differ: the backup\u2019s come in beside them, named as \u201c" + Q + "\u201d.", x.text);
  x = box(p, "bk-join", "cards.decks"); ok("[14] nothing to join: said, and no box to tick", x.text === "Flashcard decks: nothing to join: all 2 in the backup are here already." && !x.box, x.text);
  x = box(p, "bk-join", "draw.kept"); ok("[14] ...a name already used", x.text === "Drawings kept by name: keeps the 4 here and adds 1 that is only in the backup. 1 has a name already used here and comes in named as \u201c" + Q + "\u201d.", x.text);
  x = box(p, "bk-join", "invoice.docs"); ok("[14] ...an invoice's number", x.text === "Invoices: keeps the 4 here and adds 2 that are only in the backup. 1 of those coming in has a number an invoice here has too: no number is changed. The next invoice number then becomes 9.", x.text);
  x = box(p, "bk-join", "writer.snaps"); ok("[14] ...Writer's own limit", /adds 3 that are only in the backup\. Writer keeps the newest 8 for each document\.$/.test(x.text), x.text);
  x = text(p, "#bk-nojoin");
  ok("[9] why a setting has no Join, and why one whose work waits has none", /^Only documents, sheets, slides, invoices, flashcard decks, Writer history and kept drawings can be joined\. Replaced or left: Timer minutes\. Cannot be joined until what is here is saved: Slides decks\. Make room, press Try saving again and choose the file again\.$/.test(x) && !box(p, "bk-join", "timer.mins").el && !box(p, "bk-join", "slides.docs").el && !box(p, "bk-join", "ledger.entries").el, x);
  await press(p);
  ok("[15] pressed as it stands: the question says nothing is replaced and names what is joined", p.asked.length === 1 && p.asked[0] === "Restore what is ticked? Nothing here is replaced. Joined, with everything here kept: Writer documents, Sheets, Drawings kept by name, Invoices, Writer history.", p.asked);
  ok("[15] ...each goes to apply with how 'join', what is new as in 1.24.65", calls.length === 1 && calls[0].split(",").sort().join() === "draw.kept:join,invoice.docs:join,ledger.entries:replace,sheet.docs:join,writer.docs:join,writer.snaps:join", calls);
  ok("[15] ...the last words say what came in; what had nothing to join is not called left in the file", p.told.length === 1 && p.told[0] === "Restored: 1 (Ledger entries). Joined: Writer documents (2 added, 1 copy), Sheets (2 copies), Drawings kept by name (1 added), Invoices (2 added), Writer history (3 added). Left in the file: 2 (Timer minutes, Slides decks). The suite will now reload." && p.reloads === 1, p.told);
  await show([W]); await press(p);
  ok("[15] only a Join: it says Joined, and does not say Backup restored", p.told[0] === "Joined: Writer documents (2 added, 1 copy). The suite will now reload.", p.told);
  await show([W, T]); x = box(p, "bk-join", "writer.docs"); y = box(p, "bk-group", "writer.docs"); y.box.click();
  ok("[14] Replace ticked by hand takes the tick from Join", y.box.checked && !!x.box && !x.box.checked);
  await press(p);
  ok("held: ...and it is a Replace, with 1.24.65's question and count", calls[0] === "writer.docs:replace" && p.asked[0] === "Restore what is ticked? 2 here are not in the backup and would be gone. This replaces what is here: Writer documents.", [calls, p.asked]);
  await show([W, T]); x = box(p, "bk-join", "writer.docs"); y = box(p, "bk-group", "writer.docs"); y.box.click(); if (x.box) x.box.click();
  ok("[14] ...and Join ticked again takes it from Replace", !!x.box && x.box.checked && !y.box.checked);
  await show([W, T]); x = box(p, "bk-join", "writer.docs"); if (x.box) x.box.click(); await press(p);
  ok("[15] Join unticked and nothing else ticked: says so, asks nothing", !!x.box && /Nothing is ticked/.test(text(p, "#bk-say")) && !p.asked.length && !calls.length, [text(p, "#bk-say"), p.asked]);
  await show([W]); p.yes = false; await press(p); p.yes = true; ok("held: No: nothing is done", !calls.length && !p.told.length);
  next = { ok: false, reason: "room", keys: ["writer.docs"] }; await show([W]); await press(p);
  ok("[12] no room for a Join: 1.24.65's words, the review stays, no reload said", calls[0] === "writer.docs:join" && /^Not restored: there is no room in this browser for Writer documents\..*Nothing was changed\.$/.test(text(p, "#bk-say")) && !p.told.length && !!$(p, "#bk-apply"), [calls, text(p, "#bk-say")]);
  await show([G("writer.docs", "Writer documents <img src=x>", { join: JN(1, 0, 0) })]); ok("[14] names are words, never HTML; the line is 44 px high to tap", !$(p, "#bk-review img") && /<img/.test(box(p, "bk-join", "writer.docs").text) && /min-height:\s*44px/.test((box(p, "bk-join", "writer.docs").el || { getAttribute: String }).getAttribute("style")));
  ok("held: no page error", !p.errs.length, p.errs);
}

async function whole() {
  var here = { "writer.docs": map(doc("a", "the letter", 10), doc("b", "written since", 20), doc("c", "edited since", 30)), "ledger.entries": [{ id: "1", date: "2026-12-01", desc: "mine", kind: "in", amount: 1 }], "invoice.docs": map(bill("i", 1, "Ann", 9)), "invoice.nextnum": 2 };
  var f = { "writer.docs": map(doc("a", "the letter", 10), doc("c", "before", 5), doc("d", "lost here", 7)), "ledger.entries": [{ id: "2", date: "2026-12-02", desc: "theirs", kind: "in", amount: 2 }], "invoice.docs": map(bill("i", 1, "Ann", 9), bill("j", 2, "Bo", 9)), "invoice.nextnum": 3, "timer.mins": 9 };
  var p = await boot(here), v, was, q, list;
  await choose(p, file(f)); await press(p); v = disk(p, "writer.docs");
  ok("[16] a person presses as it stands: all three letters here as they were, the lost one back, the old one as a copy", ["a", "b", "c"].every(function (i) { return same(v[i], here["writer.docs"][i]); }) && same(v.d, f["writer.docs"].d) && v.cbk1 && v.cbk1.html === "before" && Object.keys(v).length === 5, Object.keys(v));
  ok("[16] ...the ledger, which cannot be joined, is untouched and said to be left in the file; the invoice came in, the next is 3", same(disk(p, "ledger.entries"), here["ledger.entries"]) && /Left in the file: 1 \(Ledger entries\)/.test(p.told[0]) && !!disk(p, "invoice.docs").j && disk(p, "invoice.nextnum") === 3, p.told);
  ok("[16] ...the last words", p.told[0] === "Restored: 1 (Timer minutes). Joined: Writer documents (1 added, 1 copy), Invoices (1 added). Left in the file: 1 (Ledger entries). The suite will now reload." && p.reloads === 1, p.told);
  was = {}; Object.keys(raws(p)).forEach(function (k) { was[k] = JSON.parse(raws(p)[k]); });
  q = await boot(was, "writer"); list = Array.prototype.map.call(q.w.document.querySelectorAll("main .list .item .t"), function (e) { return e.textContent; });
  ok("[8] Writer's list then has all five, by their own dates", same(list, ["Doc c", "Doc b", "Doc a", "Doc d", "Doc c " + Q]), list);
  q = await boot(was); await choose(q, file(f)); v = raws(q); await press(q);
  ok("[4] the same file once more: nothing to join in Writer, the invoices the same, nothing changed", /nothing to join: all 3 /.test(box(q, "bk-join", "writer.docs").text) && !box(q, "bk-group", "invoice.docs").el && same(sorted(raws(q)), sorted(v)) && !q.asked.length, [box(q, "bk-join", "writer.docs").text, text(q, "#bk-say")]);
  button(q, "Export backup file").click(); p = await boot({}); await choose(p, q.files[0]); await press(p);
  ok("[16] what was joined goes out in a backup and onto an empty device whole", same(disk(p, "writer.docs"), was["writer.docs"]) && /^Backup restored\./.test(p.told[0]), p.told);
  // a Join that does not fit, on the screen
  p = await boot(here); await choose(p, file(f)); v = sorted(raws(p)); var un = refuse(p, 2, false); await press(p); un();
  ok("[12] a Join whose second write is refused: nothing was changed, and it says so", same(sorted(raws(p)), v) && !p.told.length && /Nothing was changed\.$/.test(text(p, "#bk-say")) && !p.reloads, [p.told, text(p, "#bk-say")]);
  ok("held: no page error", !p.errs.length && !q.errs.length, p.errs.concat(q.errs));
}
(async function () {
  async function part(f) { try { await f(); } catch (e) { ok(f.name + " ran to its end", false, String(e && e.stack || e).slice(0, 400)); } }
  if (PART !== "j2") await part(core);
  if (PART !== "j1") await part(screen);
  if (PART === "all") await part(whole);
  console.log(fails ? fails + " RESTORE JOIN FAILURES (" + passes + " passed)" : "ALL RESTORE JOIN CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
})();
