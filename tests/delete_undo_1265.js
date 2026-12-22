// delete_undo_1265.js -- order r1 of 2026-12-21 (DELETE_UNDO, on STORAGE's onDelete), written before it was built:
// a document deleted from the list of Writer, Sheets, Slides, Invoice or Flashcards can be put back, whole and
// unchanged, until the list is left. On 1.24.64 it is gone at once. "hold" rows are right today and must stay so.
// Usage: node tests/delete_undo_1265.js [candidate inner source]
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 400))); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function boot(source, prefill, quota) {
  var vc = new VirtualConsole(), p = { errs: [], asked: [], yes: true };
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) p.errs.push(String(e.message).slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc, storageQuota: quota || 5000000 });
  var w = p.w = dom.window;
  w.alert = function () {}; w.confirm = function (m) { p.asked.push(m); return p.yes; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("offline")); };
  w.document.execCommand = function () { return true; };
  Object.keys(prefill || {}).forEach(function (k) { w.localStorage.setItem("lantern." + k, JSON.stringify(prefill[k])); });
  w.eval(source);
  return p; // (the page starts itself when jsdom says the document is ready)
}
async function go(p, app) {
  for (var i = 0; i < 100 && !p.w.document.querySelector("main"); i++) await sleep(20);
  if (p.w.location.hash !== "#" + app) { p.w.location.hash = app; await sleep(40); return; }
  var e = p.w.document.createEvent("Event"); e.initEvent("hashchange", true, false); p.w.dispatchEvent(e); await sleep(30); }
function disk(p, k) { var r = p.w.localStorage.getItem("lantern." + k); return r === null ? null : JSON.parse(r); }
function $(p, s) { return p.w.document.querySelector(s); }
function items(p) { var l = $(p, "main > .list"); return l ? Array.prototype.map.call(l.querySelectorAll(".item .t"), function (t) { return t.textContent; }) : []; }
async function del(p, re) {
  var l = $(p, "main > .list"), it = Array.prototype.filter.call(l.querySelectorAll(".item"), function (x) { return re.test(x.querySelector(".t").textContent); })[0];
  if (!it) return false;
  Array.prototype.filter.call(it.querySelectorAll("button"), function (b) { return b.textContent === "Delete"; })[0].click();
  await sleep(30);
}
async function undo(p) { var b = $(p, "#del-undo-btn"); if (!b) return false; b.click(); await sleep(40); return true; }
function said(p) { var b = $(p, "#del-undo span"); return b ? b.textContent : null; }
function big(n) { return new Array(n + 1).join("x"); }

var TILES = {
  writer: ["writer.docs", { a: { id: "a", title: "Rent letter", html: "<p>Dear <b>Sir</b></p>", words: 2, updated: 1000 }, b: { id: "b", title: "Other", html: "<p>o</p>", words: 1, updated: 2000 } }, /Rent letter/, "Deleted \u201cRent letter\u201d."],
  sheet: ["sheet.docs", { a: { id: "a", title: "", cells: { A1: "5", B2: "=A1*2" }, updated: 1000 }, b: { id: "b", title: "Other", cells: { A1: "1" }, updated: 2000 } }, /Untitled sheet/, "Deleted \u201cUntitled sheet\u201d."],
  slides: ["slides.docs", { a: { id: "a", title: "Water", slides: [{ h: "One", body: "<p>x</p>", notes: "say", img: "data:image/png;base64,AAAA" }], theme: "dark", updated: 1000 }, b: { id: "b", title: "Other", slides: [{ h: "O", body: "" }], updated: 2000 } }, /Water/, "Deleted \u201cWater\u201d."],
  invoice: ["invoice.docs", { a: { id: "a", num: 7, date: "2026-12-01", customer: "Mrs Ade", cdetails: "", items: [{ d: "Chair", q: 4, p: 850 }], updated: 1000 }, b: { id: "b", num: 8, date: "2026-12-02", customer: "Other", cdetails: "", items: [], updated: 2000 } }, /#7/, "Deleted Invoice #7."],
  cards: ["cards.decks", { a: { id: "a", title: "Swahili", cards: [{ id: "c1", f: "maji", b: "water", box: 3, due: 9 }], updated: 1000 }, b: { id: "b", title: "Other", cards: [], updated: 2000 } }, /Swahili/, "Deleted \u201cSwahili\u201d."]
};
(async function () {
  var app, T, p, before;
  for (app in TILES) {
    T = TILES[app];
    var pre = {}; pre[T[0]] = T[1];
    p = boot(js, pre); await go(p, app);
    before = JSON.stringify(disk(p, T[0]).a);
    p.yes = false; await del(p, T[2]);
    ok("hold: " + app + ": Delete asks; refused, nothing goes and nothing is offered", p.asked.length === 1 && !!disk(p, T[0]).a && !$(p, "#del-undo"), p.asked);
    p.yes = true; await del(p, T[2]);
    ok("hold: " + app + ": accepted, it leaves the list and the disk; the other stays", !disk(p, T[0]).a && !!disk(p, T[0]).b && items(p).length === 1, items(p));
    ok(app + ": the list then says it, with an Undo delete button", (said(p) || "").indexOf(T[3]) === 0 && !!$(p, "#del-undo-btn"), said(p));
    await undo(p);
    ok(app + ": Undo puts it back on the disk exactly as it was, its date too (GONE FOR GOOD TODAY)", JSON.stringify((disk(p, T[0]) || {}).a) === before && !!disk(p, T[0]).b, { onDisk: Object.keys(disk(p, T[0]) || {}) });
    ok(app + ": ...and in the list on the screen, which says it is back", items(p).length === 2 && /is back\.$/.test(said(p) || "") && !$(p, "#del-undo-btn"), [items(p), said(p)]);
    ok("hold: " + app + ": no page error", !p.errs.length, p.errs);
  }

  // several, and leaving the list
  p = boot(js, { "writer.docs": { a: { id: "a", title: "A", html: "a", updated: 1 }, b: { id: "b", title: "B", html: "b", updated: 2 }, c: { id: "c", title: "C", html: "c", updated: 3 } }, "writer.snaps": { s: { id: "s", docId: "a", html: "old", updated: 1 } } });
  await go(p, "writer"); await del(p, /^A$/); await del(p, /^B$/);
  await undo(p);
  ok("two deleted by mistake: the first Undo brings back the last", Object.keys(disk(p, "writer.docs")).sort().join() === "b,c" && !!$(p, "#del-undo-btn"), Object.keys(disk(p, "writer.docs")));
  await undo(p);
  ok("...the second brings back the one before; nothing more is offered", Object.keys(disk(p, "writer.docs")).sort().join() === "a,b,c" && !$(p, "#del-undo-btn"), Object.keys(disk(p, "writer.docs")));
  ok("hold: the document's history is still there", !!disk(p, "writer.snaps").s);
  await del(p, /^A$/); var offered = !!$(p, "#del-undo-btn");
  $(p, "main > .list .item .grow").click(); await sleep(30);
  ok("opening a document ends the offer", offered && !$(p, "#del-undo"), offered);
  await go(p, "writer");
  ok("...and back in the list it is not offered again", offered && !$(p, "#del-undo"));
  await del(p, /^B$/);
  await undo(p);
  ok("a deletion after that is undone alone: the earlier one stays deleted", Object.keys(disk(p, "writer.docs")).sort().join() === "b,c" && !$(p, "#del-undo-btn"), Object.keys(disk(p, "writer.docs")));

  // never over another copy
  p = boot(js, { "writer.docs": { a: { id: "a", title: "A", html: "mine", updated: 1 } } }); await go(p, "writer"); await del(p, /^A$/);
  p.w.localStorage.setItem("lantern.writer.docs", JSON.stringify({ a: { id: "a", title: "A", html: "newer, from another tab", updated: 50 }, z: { id: "z", title: "Z", html: "z", updated: 51 } }));
  var pressed = await undo(p);
  ok("the document came back another way (another tab): Undo does not write over it, and says so", pressed && disk(p, "writer.docs").a.html === "newer, from another tab" && !!disk(p, "writer.docs").z && /already in the list/.test(said(p) || ""), [pressed, said(p)]);

  // no room to put it back
  p = boot(js, { "writer.docs": { a: { id: "a", title: "A", html: big(50000), updated: 1 } } }, 60000); await go(p, "writer"); await del(p, /^A$/);
  p.w.localStorage.setItem("lantern.other", big(55000));
  pressed = await undo(p);
  ok("no room to put it back: it is in the list in this window, and the bar says it is not saved", pressed && items(p).length === 1 && p.w.Lantern.store.collection("writer.docs").get("a").html.length === 50000 && /only until Lantern is closed/.test(said(p) || ""), [pressed, items(p), said(p)]);

  // deleting with the storage full works and is still undone
  p = boot(js, { "writer.docs": { a: { id: "a", title: "A", html: big(50000), updated: 1 }, b: { id: "b", title: "B", html: "b", updated: 2 } } }, 51000); await go(p, "writer"); await del(p, /^A$/);
  ok("hold: with the storage nearly full a deletion makes the room", !disk(p, "writer.docs").a);
  pressed = await undo(p);
  ok("...and is undone whole", pressed && disk(p, "writer.docs").a.html.length === 50000);

  // an empty new sheet thrown away by Sheets itself is no deletion of a person's
  p = boot(js, {}); await go(p, "sheet");
  Array.prototype.filter.call(p.w.document.querySelectorAll("button"), function (b) { return /New sheet/.test(b.textContent); })[0].click(); await sleep(30);
  var opened = Object.keys(disk(p, "sheet.docs") || {}).length;
  await go(p, "writer"); await go(p, "sheet"); // Sheets drops the empty sheet as its list opens
  ok("hold: a new sheet left empty is dropped by Sheets and offered to nobody", opened === 1 && Object.keys(disk(p, "sheet.docs")).length === 0 && !$(p, "#del-undo"), [opened, disk(p, "sheet.docs"), said(p)]);
  // a title is shown as text
  p = boot(js, { "writer.docs": { a: { id: "a", title: "<img src=x onerror=1>", html: "a", updated: 1 } } }); await go(p, "writer"); await del(p, /img/);
  ok("a title with < in it is shown as text", !!$(p, "#del-undo") && !$(p, "#del-undo img") && /<img/.test(said(p) || ""), said(p));

  // the module cut out
  var cut = js.replace(/\/\/ MODULE: DELETE_UNDO - START\n[\s\S]*?\/\/ MODULE: DELETE_UNDO - END\n/, "");
  ok("DELETE_UNDO is in the file", cut !== js);
  p = boot(cut, { "writer.docs": TILES.writer[1] }); await go(p, "writer"); await del(p, /Rent/);
  ok("hold: with it cut out, a deletion works as before", !disk(p, "writer.docs").a && items(p).length === 1 && !p.errs.length, p.errs);
  console.log(fails ? fails + " DELETE UNDO FAILURES (" + passes + " passed)" : "ALL DELETE UNDO CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL threw " + (e && e.stack || e)); process.exit(1); });
