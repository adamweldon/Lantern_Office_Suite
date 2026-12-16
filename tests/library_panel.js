// library_panel.js -- acceptance test for order R9 (module LIBRARY_LOCAL_PANEL, 1.24.59): the AI app's section
// "Offline library on this device" (agent/orders/2026-12-15-reader/PLAN.md, R9; spec.md, change 4).
// Written by a check-writer before any module code; it fails on the untouched 1.24.58 source with one plain line.
//
// The module runs ALONE in JSDOM: the test takes the text between "// MODULE: LIBRARY_LOCAL_PANEL - START" and
// "- END" out of the source and evaluates it in a window that has CORE's Lantern.el and Lantern.esc (copied out of the
// same source) and nothing else of Lantern's. It installs these fakes on window.Lantern BEFORE the module's text runs
// (the panel must still read them at render and click time: the absent cases install nothing):
//   Lantern.aiPanels     = [] (one scenario leaves it absent: the module creates it)
//   Lantern.libraryFiles = {canFolder, pick, addFolder, remembered, gather, openAll, forget}   (calls recorded)
//   Lantern.libraryLocal = {endpoint, books() -> [{id, title, articleCount, language}], onChange(fn), open, close}
//   Lantern.guide        = {append(id, sections)}   (present and absent)
// and renders the entry as AI_APP's paintPanels does: a div.la-sec holding an <h3> of the title and a body div, in the
// document, then entry.render(body) inside a try.
//
// Decisions this test fixes where the contract was silent (the lead copies them into spec.md):
//  P1 a books() row is {id, title, articleCount, language} (C3's catalog fields); the panel reads only those.
//  P2 Lantern.libraryLocal.open's result is {books, errors}; an error row is {name, message} (the file's name and why);
//     the panel shows both as text. A rejected openAll shows its message as text too.
//  P3 buttons are <button> elements whose text is "Open library files...", "Add the library folder..." and "Forget
//     folders" ("…" may stand for the three dots). "Forget folders" calls Lantern.libraryFiles.forget() (a
//     seventh method, spec F2) and the panel then shows no such button.
//  P4 "Open library files..." calls pick(); when it resolves files, openAll(thoseFiles) with that very array; none,
//     no openAll. "Add the library folder..." calls addFolder(); when it resolves a name, openAll once (its arguments
//     are the module's choice: (null, true) or files it gathered); "" (cancelled), no openAll.
//  P5 each open book is shown in one element holding its title, its article count (either 6543210 or 6,543,210)
//     and the words "titles only".
//  P6 with no book open, the panel's text (outside its buttons) names the file kind ".zim" in the steps it gives.
//  P7 with Lantern.libraryFiles or Lantern.libraryLocal absent, the text holds "not in this build".
//  P8 Lantern.guide.append("ai", [[heading, html], ...]) once, at the module's load.
// Usage: node tests/library_panel.js [source]   (or LANTERN_SRC=<an inner source>)
"use strict";
var fs = require("fs"), path = require("path"), jsdom = require("jsdom");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var SOURCE = fs.readFileSync(SRC, "utf8");
var NAME = "LIBRARY_LOCAL_PANEL";
function moduleText(name) {
  var a = SOURCE.indexOf("// MODULE: " + name + " - START"), b = SOURCE.indexOf("// MODULE: " + name + " - END");
  return a < 0 || b < a ? null : SOURCE.slice(a, b);
}
var MOD = moduleText(NAME);
if (!MOD) { console.log(NAME + " is missing from " + SRC + ": LIBRARY PANEL CHECKS FAILED"); process.exit(1); }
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

var BOOKS = [
  { id: "wikipedia_en_all_mini_2026-09", title: "Wikipedia (English, mini)", articleCount: 6543210, language: "eng" },
  { id: "tricky_2026-01", title: "<b>x</b>", articleCount: 12, language: "eng" }
];
function page(o) {
  o = o || {};
  var vc = new jsdom.VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new jsdom.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, d = w.document;
  w.eval("window.Lantern = { version: \x22test\x22, apps: {}, order: [] }; var Lantern = window.Lantern;");
  w.eval(CORE);
  var L = w.Lantern, P = { w: w, d: d, errs: errs, calls: [], listeners: [], guide: [], books: (o.books || BOOKS).slice(),
    remembered: o.remembered || [], pickAnswer: o.pickAnswer, addAnswer: o.addAnswer === undefined ? "library" : o.addAnswer,
    openAnswer: { books: [], errors: [] } };
  if (o.panels !== false) L.aiPanels = [];
  if (o.files !== false) L.libraryFiles = {
    canFolder: function () { P.calls.push("canFolder"); return o.canFolder !== false; },
    pick: function () { P.calls.push("pick"); return Promise.resolve(P.pickAnswer); },
    addFolder: function () { P.calls.push("addFolder"); return Promise.resolve(P.addAnswer); },
    remembered: function () { P.calls.push("remembered"); return Promise.resolve(P.remembered.slice()); },
    gather: function (ask) { P.calls.push("gather"); return Promise.resolve([]); },
    openAll: function (files, ask) { P.calls.push("openAll"); P.openArgs = [files, ask]; return typeof P.openAnswer === "function" ? P.openAnswer() : Promise.resolve(P.openAnswer); },
    forget: function () { P.calls.push("forget"); P.remembered = []; return Promise.resolve(); } };
  if (o.local !== false) L.libraryLocal = { endpoint: "lantern-library:/", answers: function () { return false; },
    books: function () { return P.books.slice(); }, onChange: function (fn) { P.listeners.push(fn); }, open: function () { return Promise.resolve({ books: [], errors: [] }); }, close: function () {} };
  if (o.guide !== false) L.guide = { append: function (id, sections) { P.guide.push([id, sections]); }, add: function () {}, has: function () { return true; } };
  try { w.eval(MOD); } catch (e) { errs.push("module threw at load: " + e.message); }
  P.entry = (L.aiPanels || []).filter(function (p) { return p && p.id === "library-files"; });
  return P;
}
function render(P) {
  var el = P.w.Lantern.el, p = P.entry[0];
  var sec = el("div", { "class": "la-sec" }, [el("h3", { text: p.title })]), body = el("div", {});
  sec.appendChild(body); P.d.body.appendChild(sec);
  try { p.render(body); } catch (e) { P.errs.push("render threw: " + e.message); body.appendChild(el("p", { "class": "danger", text: "This section failed: " + (e.message || e) })); }
  P.body = body;
  return body;
}
function norm(s) { return String(s || "").replace(/…/g, "...").replace(/\s+/g, " ").replace(/^ | $/g, ""); }
function buttons(P) { return Array.prototype.slice.call(P.body.querySelectorAll("button")); }
function button(P, text) { return buttons(P).filter(function (b) { return norm(b.textContent) === text; })[0] || null; }
function texts(P) { return buttons(P).map(function (b) { return norm(b.textContent); }); }
function outsideButtons(P) { var c = P.body.cloneNode(true); Array.prototype.slice.call(c.querySelectorAll("button")).forEach(function (b) { b.parentNode.removeChild(b); }); return norm(c.textContent); }
function count(a, x) { return a.filter(function (y) { return y === x; }).length; }
function holder(P, title) {   // the smallest element whose text holds the title
  var all = Array.prototype.slice.call(P.body.querySelectorAll("*")).filter(function (e) { return e.textContent.indexOf(title) >= 0; });
  all.sort(function (a, b) { return a.textContent.length - b.textContent.length; });
  return all[0] || null;
}

(async function main() {
  // ---- 0. the entry
  var S = page({ remembered: [{ name: "library", granted: true }] });
  if (!S.entry.length) { console.log(NAME + " adds no Lantern.aiPanels entry \x22library-files\x22 (missing or still a stub): LIBRARY PANEL CHECKS FAILED"); process.exit(1); }
  var e0 = S.entry[0];
  ok("0a. one aiPanels entry, id \x22library-files\x22, order 26, titled \x22Offline library on this device\x22, with render",
    S.entry.length === 1 && e0.order === 26 && e0.title === "Offline library on this device" && typeof e0.render === "function", { n: S.entry.length, order: e0.order, title: e0.title });
  ok("0b. the module's text is ASCII only (escapes for anything else) and has no arrow function, let, const or template literal",
    !/[^\x00-\x7e]/.test(MOD) && !ES6.test(MOD.replace(/\/\/[^\n]*/g, "")), (MOD.match(/[^\x00-\x7e]/) || MOD.replace(/\/\/[^\n]*/g, "").match(ES6) || [""])[0]);
  ok("0c. under 10,000 characters", MOD.length < 10000, MOD.length);
  ok("0d. Lantern.guide.append(\x22ai\x22, [[heading, html], ...]) is called once at load",
    S.guide.length === 1 && S.guide[0][0] === "ai" && Array.isArray(S.guide[0][1]) && S.guide[0][1].length > 0 &&
    S.guide[0][1].every(function (s) { return Array.isArray(s) && typeof s[0] === "string" && typeof s[1] === "string" && s[0] && s[1]; }), S.guide.map(function (g) { return g[0]; }));
  var Sg = page({ guide: false }), Sp = page({ panels: false });
  ok("0e. without Lantern.guide nothing throws; without Lantern.aiPanels the module makes the list", !Sg.errs.length && Sg.entry.length === 1 && Sp.entry.length === 1 && !Sp.errs.length, [Sg.errs, Sp.errs]);

  // ---- 1. buttons
  render(S); await sleep(80);
  if (!buttons(S).length && !S.errs.length) { console.log(NAME + " is still a stub (its section draws no button): LIBRARY PANEL CHECKS FAILED"); process.exit(1); }
  ok("1a. with folders possible and one remembered: \x22Open library files...\x22, \x22Add the library folder...\x22 and \x22Forget folders\x22, once each",
    count(texts(S), "Open library files...") === 1 && count(texts(S), "Add the library folder...") === 1 && count(texts(S), "Forget folders") === 1, texts(S));
  var S1 = page({ canFolder: false, remembered: [] }); render(S1); await sleep(80);
  ok("1b. without folders and nothing remembered: only \x22Open library files...\x22 of the three",
    count(texts(S1), "Open library files...") === 1 && !button(S1, "Add the library folder...") && !button(S1, "Forget folders"), texts(S1));
  var S1b = page({ canFolder: true, remembered: [] }); render(S1b); await sleep(80);
  ok("1c. folders possible, none remembered: \x22Add the library folder...\x22 and no \x22Forget folders\x22", !!button(S1b, "Add the library folder...") && !button(S1b, "Forget folders"), texts(S1b));

  // ---- 2. the books
  var bad2 = BOOKS.map(function (b) {
    var h = holder(S, b.title), t = h ? h.textContent : "";
    var n = String(b.articleCount), n2 = b.articleCount.toLocaleString("en-US");
    return h && (t.indexOf(n) >= 0 || t.indexOf(n2) >= 0) && /titles only/i.test(t) ? null : { title: b.title, text: t.slice(0, 200) };
  }).filter(Boolean);
  ok("2a. each open book is shown with its title, its article count and \x22titles only\x22", !bad2.length, bad2);
  ok("2b. a title with HTML in it is shown as text (\x22<b>x</b>\x22 literally, no <b> element made)",
    S.body.textContent.indexOf("<b>x</b>") >= 0 && !Array.prototype.slice.call(S.body.querySelectorAll("b")).some(function (b) { return b.textContent === "x"; }));
  S.books.push({ id: "wiktionary_en_2026-01", title: "Wiktionary in English", articleCount: 777, language: "eng" });
  S.listeners.forEach(function (f) { try { f(); } catch (e) { S.errs.push("onChange listener threw: " + e.message); } });
  await sleep(80);
  ok("2c. the list is drawn again on Lantern.libraryLocal.onChange", S.listeners.length >= 1 && S.body.textContent.indexOf("Wiktionary in English") >= 0, { listeners: S.listeners.length });
  ok("2d. the books are not listed twice after the redraw", S.body.textContent.split("Wikipedia (English, mini)").length === 2, S.body.textContent.split("Wikipedia (English, mini)").length - 1);

  // ---- 3. clicks
  var S3 = page({ remembered: [] }); render(S3); await sleep(50);
  var files3 = [new S3.w.File(["z"], "wikipedia_en_x.zim")];
  S3.pickAnswer = files3;
  S3.openAnswer = { books: [BOOKS[0]], errors: [{ name: "broken.zim", message: "not a ZIM file <img src=x onerror=window.__ran=1>" }] };
  S3.calls.length = 0;
  button(S3, "Open library files...").click(); await sleep(100);
  ok("3a. \x22Open library files...\x22 calls pick() and then openAll with the files it chose",
    S3.calls.indexOf("pick") >= 0 && S3.calls.indexOf("openAll") > S3.calls.indexOf("pick") && count(S3.calls, "openAll") === 1 && S3.openArgs[0] === files3, S3.calls);
  ok("3b. what failed is shown with its file and why, as text", S3.body.textContent.indexOf("broken.zim") >= 0 && S3.body.textContent.indexOf("not a ZIM file <img src=x onerror=window.__ran=1>") >= 0, outsideButtons(S3).slice(0, 300));
  ok("3c. an error's words are never read as HTML (no <img> made, nothing ran)", !S3.body.querySelector("img") && S3.w.__ran === undefined);
  S3.calls.length = 0; S3.pickAnswer = [];
  button(S3, "Open library files...").click(); await sleep(100);
  ok("3d. pick() cancelled (no files): openAll is not called", S3.calls.indexOf("pick") >= 0 && S3.calls.indexOf("openAll") < 0, S3.calls);
  S3.calls.length = 0; S3.pickAnswer = files3; S3.openAnswer = function () { return Promise.reject(new Error("could not read <i>y</i>")); };
  button(S3, "Open library files...").click(); await sleep(100);
  ok("3e. openAll that fails: its message is shown as text", S3.body.textContent.indexOf("could not read <i>y</i>") >= 0 && !S3.body.querySelector("i"), outsideButtons(S3).slice(0, 300));
  S3.calls.length = 0; S3.openAnswer = { books: [], errors: [] }; S3.addAnswer = "library";
  button(S3, "Add the library folder...").click(); await sleep(100);
  ok("3f. \x22Add the library folder...\x22 calls addFolder() and then openAll once", S3.calls.indexOf("addFolder") >= 0 && count(S3.calls, "openAll") === 1 && S3.calls.indexOf("openAll") > S3.calls.indexOf("addFolder"), S3.calls);
  S3.calls.length = 0; S3.addAnswer = "";
  button(S3, "Add the library folder...").click(); await sleep(100);
  ok("3g. the folder picker cancelled: openAll is not called", S3.calls.indexOf("addFolder") >= 0 && S3.calls.indexOf("openAll") < 0, S3.calls);
  S.calls.length = 0;
  button(S, "Forget folders").click(); await sleep(120);
  ok("3h. \x22Forget folders\x22 calls forget(), and then the button is gone", S.calls.indexOf("forget") >= 0 && !button(S, "Forget folders"), { calls: S.calls, buttons: texts(S) });

  // ---- 4. nothing open
  var S4 = page({ books: [], remembered: [] }); render(S4); await sleep(80);
  var t4 = outsideButtons(S4);
  ok("4. with no book open the panel says so, with the steps (naming the .zim files), and lists no book", /\.zim/i.test(t4) && !/titles only/i.test(t4) && t4.length > 40, t4.slice(0, 300));

  // ---- 5. the reader not in this build
  var bad5 = [];
  [{ files: false }, { local: false }, { files: false, local: false }].forEach(function (o) {
    var P = page(o); render(P);
    buttons(P).forEach(function (b) { try { b.click(); } catch (e) { bad5.push("click threw " + e.message); } });
    if (!/not in this build/i.test(P.body.textContent)) bad5.push(JSON.stringify(o) + " says: " + norm(P.body.textContent).slice(0, 160));
    P.errs.forEach(function (e) { bad5.push(JSON.stringify(o) + " " + e); });
  });
  await sleep(80);
  ok("5. without Lantern.libraryFiles or Lantern.libraryLocal the panel says the reader is not in this build, and no button throws", !bad5.length, bad5);

  ok("6. no page threw an error (load, render, clicks)", [S, Sg, Sp, S1, S1b, S3, S4].every(function (p) { return !p.errs.length; }), [].concat(S.errs, S3.errs, S4.errs).slice(0, 4));
  await sleep(30);
  ok("7. no promise was left rejected and unhandled", !unhandled.length, unhandled.slice(0, 4));
  console.log(checks + " checks, " + fails + " failed");
  console.log(fails ? "LIBRARY PANEL CHECKS FAILED: " + fails : "ALL LIBRARY PANEL CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL the test itself threw: " + (e && e.stack || e)); console.log("LIBRARY PANEL CHECKS FAILED: 1"); process.exit(1); });
