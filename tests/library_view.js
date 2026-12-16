// library_view.js -- acceptance test for order R10 (module LIBRARY_LOCAL_VIEW, 1.24.59, contract C8): an article of
// the library's own files shown in Lantern's own view, inert (agent/orders/2026-12-15-reader/spec.md, C8).
// Written by a check-writer before any module code; it fails on the untouched 1.24.58 source with one plain line.
//
// The module runs ALONE in JSDOM (runScripts "dangerously", so a script the view let into the page WOULD run): the test
// takes the text between "// MODULE: LIBRARY_LOCAL_VIEW - START" and "- END" out of the source and evaluates it in a
// window that has CORE's Lantern.el and Lantern.esc (copied out of the same source). It installs, BEFORE the module's
// text runs, a fake Lantern.libraryDoc = {get(book, path) -> Promise<doc> (rejects Error("library answered 404") for
// a path it does not hold), resolve(book, fromPath, href) -> path|null} over articles it holds (one with a script, an
// <img onerror>, a javascript: link, a form, a stylesheet, an iframe, a style with url(), a link to another article,
// a link out of the book and one to a missing article). Nothing else of Lantern's is there.
//
// Either rendering of C8 passes: an <iframe sandbox srcdoc> or sanitized nodes. What is required of each:
//  - iframe: a sandbox attribute without allow-scripts, allow-forms, allow-popups, allow-top-navigation or
//    allow-modals (allow-same-origin is accepted only because allow-scripts is absent); no src attribute; and in its
//    srcdoc nothing that makes a request (no element with src or srcset, no <link>, no nested iframe/frame/object/
//    embed/audio/video/source/track, no url( in a style, no <base>, no <meta http-equiv=refresh>).
//  - nodes: all of that, and no <script>, no on* attribute, no javascript: href or action, no <form>.
// Decisions this test fixes where the contract was silent (the lead copies them into spec.md):
//  V1 C8 gains follow(href) -> Promise<boolean>: what a tap on a link inside the article calls (href as written in the
//     article, resolved from current().path through Lantern.libraryDoc.resolve). true when it opened an article;
//     false for a link out of the book (the view says "That link leaves this library file.") and for a target not in
//     the file ("This library file has no article at that link."); current() is then unchanged.
//  V2 The element with id lantern-library-view carries role="dialog" and aria-label (or aria-labelledby pointing at an
//     element with text). Closed, it is removed or hidden (hidden attribute or display:none) and isOpen() is false.
//  V3 Back is a <button> whose text (or aria-label) holds the word "Back"; Close is a <button> whose text (or
//     aria-label) holds "Close". The history keeps at least 20 articles.
//  V4 "Pictures are not shown yet." is said exactly once in the view (its own nodes and the srcdoc together).
//  V5 open(book, path) of an article the file does not hold resolves false; the view is then open (isOpen() true)
//     showing "This library file has no article at that link." with its Close button, current() unchanged (null
//     when nothing was open), and Close closes it.
//  V6 A click anywhere in the page on <a href="lantern-library:/content/<book>/<P>"> (or on an element inside it) is
//     prevented and opens book <book>, path = each segment of P percent-decoded, joined by "/". Any other link
//     (http, "#...", "lantern-library:/catalog...") is not prevented. Focus goes into the view on open and back to
//     what had it (the link, the button) on close.
// Usage: node tests/library_view.js [source]   (or LANTERN_SRC=<an inner source>)
"use strict";
var fs = require("fs"), path = require("path"), jsdom = require("jsdom");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var SOURCE = fs.readFileSync(SRC, "utf8");
var NAME = "LIBRARY_LOCAL_VIEW";
function moduleText(name) {
  var a = SOURCE.indexOf("// MODULE: " + name + " - START"), b = SOURCE.indexOf("// MODULE: " + name + " - END");
  return a < 0 || b < a ? null : SOURCE.slice(a, b);
}
var MOD = moduleText(NAME);
if (!MOD) { console.log(NAME + " is missing from " + SRC + ": LIBRARY VIEW CHECKS FAILED"); process.exit(1); }
// round2.md m8: LIBRARY_LOCAL_CLEAN (before LIBRARY_LOCAL_VIEW) makes the article's nodes; without it the view shows plain text.
var CLEAN = moduleText("LIBRARY_LOCAL_CLEAN");
if (!CLEAN) { console.log("LIBRARY_LOCAL_CLEAN is missing from " + SRC + ": LIBRARY VIEW CHECKS FAILED"); process.exit(1); }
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

// ---------------------------------------------------------------- the book the fake holds
var BOOK = "wikipedia_en_test_2026-12";
var DOCS = {};
function doc(p, title, body, sections) {
  DOCS[p] = { book: BOOK, path: p, title: title, html: "<html><head><title>" + title + "</title></head><body>" + body + "</body></html>",
    sections: sections || [], lead: "", links: [] };
}
doc("Main_article", "Main article",
  "<link rel=\x22stylesheet\x22 href=\x22http://example.org/s.css\x22><p>Lead text Alpha.</p>" +
  "<script>window.__ran=1</script><img src=\x22http://example.org/x.png\x22 onerror=\x22window.__ran=2\x22 alt=\x22a picture\x22>" +
  "<img srcset=\x22http://example.org/y.png 2x\x22>" +
  "<p><a href=\x22javascript:window.__ran=3\x22>bad link</a> <a href=\x22Other_article\x22>other article</a> <a href=\x22http://example.org/out\x22>out</a> <a href=\x22Missing_page\x22>missing</a></p>" +
  "<form action=\x22http://example.org/post\x22 method=\x22post\x22><input name=\x22q\x22><button>Go</button></form>" +
  "<iframe src=\x22http://example.org/frame\x22></iframe><object data=\x22http://example.org/o.swf\x22></object>" +
  "<div style=\x22background:url(http://example.org/b.png)\x22 onclick=\x22window.__ran=4\x22>styled</div>" +
  "<style>body{background:url(http://example.org/c.png)}</style><base href=\x22http://example.org/\x22><meta http-equiv=\x22refresh\x22 content=\x220;url=http://example.org/\x22>" +
  "<h2 id=\x22History\x22>History</h2><p>History text Beta.</p><h2 id=\x22Geography\x22>Geography</h2><p>Geography text Gamma.</p>",
  [{ level: 2, name: "History", text: "History text Beta." }, { level: 2, name: "Geography", text: "Geography text Gamma." }]);
doc("Other_article", "Other article", "<p>Other text Delta.</p><h2>Uses</h2><p>Uses text.</p>", [{ level: 2, name: "Uses", text: "Uses text." }]);
for (var i = 0; i <= 25; i++) doc("Chain_" + i, "Chain " + i, "<p>Chain text " + i + ".</p><p><a href=\x22Chain_" + (i + 1) + "\x22>next</a></p>");
doc("Café", "Café", "<p>A café serves coffee.</p>");
doc("Dir/Sub page", "Sub page", "<p>A page in a folder.</p><p><a href=\x22../Other_article\x22>up</a></p>");
doc("AC/DC_(band)", "AC/DC (band)", "<p>A band.</p>");

function page(o) {
  o = o || {};   // o.noClean: load LIBRARY_LOCAL_VIEW without LIBRARY_LOCAL_CLEAN (round2.md m8)
  var vc = new jsdom.VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented|Could not parse CSS/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new jsdom.JSDOM("<!DOCTYPE html><html><head></head><body><button id=\x22opener\x22>Read</button><p id=\x22links\x22></p></body></html>",
    { url: "http://127.0.0.1:8080/", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, d = w.document;
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
  w.eval("window.Lantern = { version: \x22test\x22, apps: {}, order: [] }; var Lantern = window.Lantern;");
  w.eval(CORE);
  var P = { w: w, d: d, errs: errs, gets: [], resolves: [] };
  w.Lantern.libraryDoc = {
    get: function (book, p) {
      P.gets.push([book, p]);
      var x = book === BOOK && DOCS[p];
      if (!x) return Promise.reject(new Error("library answered 404"));
      return Promise.resolve(JSON.parse(JSON.stringify(x)));
    },
    resolve: function (book, from, href) {
      P.resolves.push([book, from, href]);
      href = String(href);
      if (/^[a-z][a-z0-9+.\-]*:/i.test(href) || /^\/\//.test(href)) return null;
      href = href.replace(/[#?].*$/, "");
      if (!href) return null;
      var base = String(from).split("/"); base.pop();
      href.split("/").forEach(function (s) { if (s === "..") base.pop(); else if (s !== "." && s !== "") base.push(s); });
      try { return base.map(decodeURIComponent).join("/"); } catch (e) { return null; }
    } };
  if (!o.noClean) { try { w.eval(CLEAN); } catch (e) { errs.push("LIBRARY_LOCAL_CLEAN threw at load: " + e.message); } }   // round2.md m8: CLEAN before VIEW
  try { w.eval(MOD); } catch (e) { errs.push("module threw at load: " + e.message); }
  P.V = w.Lantern.libraryView;
  return P;
}
function view(P) { return P.d.getElementById("lantern-library-view"); }
function shown(P) {
  var v = view(P);
  if (!v || !v.isConnected || v.hidden) return false;
  for (var n = v; n && n.nodeType === 1; n = n.parentElement) { if (n.hidden || P.w.getComputedStyle(n).display === "none") return false; }
  return true;
}
function frame(P) { var v = view(P); return v ? v.querySelector("iframe") : null; }
function srcdocDoc(P) { var f = frame(P); if (!f) return null; return new P.w.DOMParser().parseFromString(f.getAttribute("srcdoc") || "", "text/html"); }
function ownText(P) { var v = view(P); if (!v) return ""; var c = v.cloneNode(true); Array.prototype.slice.call(c.querySelectorAll("iframe")).forEach(function (f) { f.parentNode.removeChild(f); }); return c.textContent.replace(/\s+/g, " "); }
function allText(P) { var s = srcdocDoc(P); return ownText(P) + " " + (s ? s.documentElement.textContent.replace(/\s+/g, " ") : ""); }
function times(hay, needle) { return hay.split(needle).length - 1; }
function btn(P, word) {
  var v = view(P); if (!v) return null;
  return Array.prototype.slice.call(v.querySelectorAll("button")).filter(function (b) { return new RegExp("\\b" + word + "\\b", "i").test(b.textContent + " " + (b.getAttribute("aria-label") || "")); })[0] || null;
}
// what in a tree could run or make a request
function dangers(root, nodesMode) {
  var out = [];
  Array.prototype.slice.call(root.querySelectorAll("*")).forEach(function (e) {
    var t = e.tagName.toLowerCase();
    if (/^(link|iframe|frame|object|embed|audio|video|source|track|base|applet)$/.test(t) && !(t === "iframe" && e.hasAttribute("sandbox") && e.hasAttribute("srcdoc") && !e.hasAttribute("src"))) out.push("<" + t + ">");
    if (t === "meta" && /refresh/i.test(e.getAttribute("http-equiv") || "")) out.push("meta refresh");
    if (e.hasAttribute("src") && !/^data:/i.test(e.getAttribute("src").trim())) out.push(t + " src=" + e.getAttribute("src"));
    if (e.hasAttribute("srcset")) out.push(t + " srcset");
    if (/url\s*\(/i.test(e.getAttribute("style") || "")) out.push(t + " style url(");
    if (t === "style" && /url\s*\(|@import/i.test(e.textContent)) out.push("<style> url(");
    if (nodesMode) {
      if (t === "script") out.push("<script>");
      if (t === "form") out.push("<form>");
      Array.prototype.slice.call(e.attributes).forEach(function (a) {
        if (/^on/i.test(a.name)) out.push(t + " " + a.name);
        if (/^(href|action|formaction|xlink:href)$/i.test(a.name) && /^\s*javascript:/i.test(a.value)) out.push(t + " " + a.name + "=javascript:");
      });
    }
  });
  return out;
}

(async function main() {
  // ---- 0. there, not a stub
  var S = page(), V = S.V;
  if (!V || typeof V.open !== "function") { console.log(NAME + " does not set Lantern.libraryView: LIBRARY VIEW CHECKS FAILED"); process.exit(1); }
  ok("0a. Lantern.libraryView has open, close, isOpen, current and follow",
    ["open", "close", "isOpen", "current", "follow"].every(function (k) { return typeof V[k] === "function"; }), ["open", "close", "isOpen", "current", "follow"].filter(function (k) { return typeof V[k] !== "function"; }));
  ok("0b. the module's text is ASCII only (escapes for anything else) and has no arrow function, let, const or template literal",
    !/[^\x00-\x7e]/.test(MOD) && !ES6.test(MOD.replace(/\/\/[^\n]*/g, "")), (MOD.match(/[^\x00-\x7e]/) || MOD.replace(/\/\/[^\n]*/g, "").match(ES6) || [""])[0]);
  ok("0c. under 10,000 characters", MOD.length < 10000, MOD.length);
  // round2.md (head): each module, the new sibling LIBRARY_LOCAL_CLEAN too, stays under 10,000 characters, ASCII, ES5
  ok("0b2. LIBRARY_LOCAL_CLEAN is ASCII only and has no arrow function, let, const or template literal",
    !/[^\x00-\x7e]/.test(CLEAN) && !ES6.test(CLEAN.replace(/\/\/[^\n]*/g, "")), (CLEAN.match(/[^\x00-\x7e]/) || CLEAN.replace(/\/\/[^\n]*/g, "").match(ES6) || [""])[0]);
  ok("0c2. LIBRARY_LOCAL_CLEAN under 10,000 characters", CLEAN.length < 10000, CLEAN.length);
  ok("0d. before anything is opened: isOpen() false, current() null, no view shown", V.isOpen() === false && V.current() === null && !shown(S), { isOpen: V.isOpen(), current: V.current() });

  // ---- 1. open
  var opener = S.d.getElementById("opener"); opener.focus();
  var r1 = await within(V.open(BOOK, "Main_article"), 2000); await sleep(50);
  if (r1.v !== true && !shown(S)) { console.log(NAME + " is still a stub (open() shows no article): LIBRARY VIEW CHECKS FAILED"); process.exit(1); }
  var v = view(S), f;
  ok("1a. open(book, path) resolves true and shows #lantern-library-view; isOpen() true", r1.v === true && shown(S) && V.isOpen() === true, { r: r1, shown: shown(S) });
  var cur = V.current();
  ok("1b. current() is {book, path, title} of the article", !!cur && cur.book === BOOK && cur.path === "Main_article" && cur.title === "Main article", cur);
  ok("1c. the title is shown in the view", ownText(S).indexOf("Main article") >= 0, ownText(S).slice(0, 200));
  ok("1d. the sections are listed (each name in the view's list as well as in the article)", times(allText(S), "History") >= 2 && times(allText(S), "Geography") >= 2, { History: times(allText(S), "History"), Geography: times(allText(S), "Geography") });
  ok("1e. the article is shown whole", allText(S).indexOf("Lead text Alpha.") >= 0 && allText(S).indexOf("Geography text Gamma.") >= 0 && allText(S).indexOf("History text Beta.") >= 0);
  ok("1f. \x22Pictures are not shown yet.\x22 is said once", times(allText(S), "Pictures are not shown yet.") === 1, times(allText(S), "Pictures are not shown yet."));
  ok("1g. role=dialog with a label", !!v && v.getAttribute("role") === "dialog" && (!!(v.getAttribute("aria-label") || "").trim() ||
    (!!v.getAttribute("aria-labelledby") && !!S.d.getElementById(v.getAttribute("aria-labelledby")) && !!S.d.getElementById(v.getAttribute("aria-labelledby")).textContent.trim())), v && { role: v.getAttribute("role"), label: v.getAttribute("aria-label"), by: v.getAttribute("aria-labelledby") });
  ok("1h. focus moved into the view", !!v && v.contains(S.d.activeElement) && S.d.activeElement !== S.d.body, S.d.activeElement && S.d.activeElement.tagName);
  // inert
  Array.prototype.slice.call(v.querySelectorAll("*")).forEach(function (e) { if (e.tagName !== "BUTTON" && e.tagName !== "IFRAME") { try { e.dispatchEvent(new S.w.MouseEvent("click", { bubbles: true, cancelable: true })); } catch (x) { /* none */ } } });
  await sleep(80);
  await within(V.open(BOOK, "Main_article"), 2000); await sleep(30);   // the clicks above may have followed its links: start again from it
  v = view(S); f = frame(S);   // the iframe that shows the article (sandbox, srcdoc, no src), if that is the rendering
  ok("1i. nothing of the article ran (no script, no handler, no javascript: link), even when clicked", S.w.__ran === undefined, S.w.__ran);
  if (f) {
    var sb = f.getAttribute("sandbox");
    var toks = String(sb || "").toLowerCase().split(/\s+/);
    ok("1j. the article's iframe is sandboxed without allow-scripts, -forms, -popups, -top-navigation or -modals, and has no src",
      sb !== null && ["allow-scripts", "allow-forms", "allow-popups", "allow-top-navigation", "allow-modals", "allow-popups-to-escape-sandbox", "allow-top-navigation-by-user-activation"].every(function (t) { return toks.indexOf(t) < 0; }) && !f.hasAttribute("src"), { sandbox: sb, src: f.getAttribute("src") });
    var dd = srcdocDoc(S), dz = dangers(dd, false);
    ok("1k. nothing in the iframe's srcdoc can make a request (pictures, styles, frames, objects, base, refresh)", !dz.length, dz);
    ok("1l. the view's own nodes make no request either", !dangers(v, true).length, dangers(v, true));
  } else {
    var dn = dangers(v, true);
    ok("1j. the sanitized article holds no script, no on* attribute, no javascript: link, no form", !dn.filter(function (x) { return /script|form|on|javascript/.test(x); }).length, dn);
    ok("1k. and nothing that can make a request (pictures, styles, frames, objects, base, refresh)", !dn.length, dn);
    ok("1l. (one rendering: sanitized nodes, no iframe)", true);
  }

  // ---- 2. links inside the article
  var r2 = await within(V.follow("Other_article"), 2000); await sleep(30);
  ok("2a. follow(a link to another article) opens it in the same view, through Lantern.libraryDoc.resolve",
    r2.v === true && V.current() && V.current().path === "Other_article" && ownText(S).indexOf("Other article") >= 0 && S.resolves.some(function (x) { return x[1] === "Main_article" && x[2] === "Other_article"; }),
    { r: r2, cur: V.current(), resolves: S.resolves });
  var back = btn(S, "Back");
  ok("2b. there is a Back button", !!back);
  if (back) back.click();
  await sleep(60);
  ok("2c. Back returns to the article before", !!V.current() && V.current().path === "Main_article" && ownText(S).indexOf("Main article") >= 0, V.current());
  var r2o = await within(V.follow("http://example.org/out"), 2000), r2s = await within(V.follow("//example.org/out"), 2000); await sleep(30);
  ok("2d. a link out of the book: follow resolves false, the view says \x22That link leaves this library file.\x22 and stays where it was",
    r2o.v === false && r2s.v === false && allText(S).indexOf("That link leaves this library file.") >= 0 && V.current().path === "Main_article", { r: [r2o, r2s], cur: V.current() });
  var r2m = await within(V.follow("Missing_page"), 2000); await sleep(30);
  ok("2e. a link to an article the file does not hold: false, \x22This library file has no article at that link.\x22, current() unchanged",
    r2m.v === false && allText(S).indexOf("This library file has no article at that link.") >= 0 && V.current().path === "Main_article", { r: r2m, cur: V.current() });
  // twenty deep
  await within(V.open(BOOK, "Chain_0"), 2000);
  var path20 = ["Chain_0"], bad20 = [];
  for (var k = 1; k <= 20; k++) { var rk = await within(V.follow("Chain_" + k), 2000); if (rk.v !== true || V.current().path !== "Chain_" + k) bad20.push("follow " + k + " " + JSON.stringify(rk)); path20.push("Chain_" + k); }
  for (var j = 19; j >= 0; j--) { var b = btn(S, "Back"); if (!b) { bad20.push("no Back at " + j); break; } b.click(); await sleep(25); if (!V.current() || V.current().path !== "Chain_" + j) { bad20.push("back to " + j + " gave " + JSON.stringify(V.current())); break; } }
  ok("2f. Back goes back twenty articles, each in turn", !bad20.length, bad20.slice(0, 3));
  await within(V.open(BOOK, "Dir/Sub page"), 2000);
  var r2u = await within(V.follow("../Other_article"), 2000);
  ok("2g. a relative link is resolved from the article's own path", r2u.v === true && V.current().path === "Other_article", { r: r2u, resolves: S.resolves.slice(-1) });

  // ---- 3. Escape and Close; focus back
  S.d.activeElement.dispatchEvent(new S.w.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  await sleep(30);
  ok("3a. Escape closes it: isOpen() false and the view not shown", V.isOpen() === false && !shown(S), { isOpen: V.isOpen(), shown: shown(S) });
  ok("3b. focus goes back to what had it before the view opened", S.d.activeElement === opener, S.d.activeElement && (S.d.activeElement.id || S.d.activeElement.tagName));
  opener.focus();
  await within(V.open(BOOK, "Other_article"), 2000);
  var close = btn(S, "Close");
  ok("3c. there is a Close button", !!close);
  if (close) close.click();
  await sleep(30);
  ok("3d. Close closes it and gives focus back", V.isOpen() === false && !shown(S) && S.d.activeElement === opener, { isOpen: V.isOpen(), active: S.d.activeElement && S.d.activeElement.id });

  // ---- 4. links in the page: lantern-library:/content/...
  var host = S.d.getElementById("links");
  function link(href, inner) { var a = S.d.createElement("a"); a.setAttribute("href", href); var sp = S.d.createElement("span"); sp.textContent = inner || "source"; a.appendChild(sp); host.appendChild(a); return a; }
  function click(n) { return n.dispatchEvent(new S.w.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 })) === false; }
  var cases = [["lantern-library:/content/" + BOOK + "/Caf%C3%A9", "Café"], ["lantern-library:/content/" + BOOK + "/Dir/Sub%20page", "Dir/Sub page"],
    ["lantern-library:/content/" + BOOK + "/AC%2FDC_(band)", "AC/DC_(band)"]];
  var bad4 = [];
  for (var c = 0; c < cases.length; c++) {
    var a = link(cases[c][0]); a.focus();
    var prevented = click(a.firstChild); await sleep(60);
    if (!prevented) bad4.push(cases[c][0] + " not prevented");
    if (!V.isOpen() || !V.current() || V.current().book !== BOOK || V.current().path !== cases[c][1]) bad4.push(cases[c][0] + " opened " + JSON.stringify(V.current()));
    if (!S.gets.some(function (g) { return g[0] === BOOK && g[1] === cases[c][1]; })) bad4.push(cases[c][0] + " never asked libraryDoc.get for " + cases[c][1]);
    var cl = btn(S, "Close"); if (cl) cl.click(); await sleep(20);
    if (S.d.activeElement !== a) bad4.push(cases[c][0] + ": focus not back on the link");
  }
  ok("4a. a click on a lantern-library:/content/ link anywhere in the page is prevented and opens that article (each part of the path percent-decoded: an accent, a space, a slash), focus back on the link after", !bad4.length, bad4);
  var others = ["http://example.org/page", "#top", "lantern-library:/catalog/v2/entries", "lantern-library:/raw/" + BOOK + "/content/Other_article"], bad4b = [];
  others.forEach(function (h) { var a = link(h); if (click(a.firstChild)) bad4b.push(h + " was prevented"); });
  await sleep(40);
  ok("4b. other links are left alone (not prevented, the view not opened)", !bad4b.length && !V.isOpen(), { bad: bad4b, isOpen: V.isOpen() });

  // ---- 5. open of an article the file does not hold
  opener.focus();
  var r5 = await within(V.open(BOOK, "No_such_article"), 2000); await sleep(30);
  ok("5a. open() of a missing article resolves false, and the view says \x22This library file has no article at that link.\x22",
    r5.v === false && shown(S) && allText(S).indexOf("This library file has no article at that link.") >= 0, { r: r5, shown: shown(S), text: ownText(S).slice(0, 200) });
  ok("5b. ... isOpen() true, current() still null (nothing was open), and it can be closed", V.isOpen() === true && V.current() === null && !!btn(S, "Close"), { isOpen: V.isOpen(), current: V.current() });
  var c5 = btn(S, "Close"); if (c5) c5.click(); await sleep(20);
  ok("5c. Close closes it", V.isOpen() === false && !shown(S));
  var r5b = await within(V.open("no_such_book", "Main_article"), 2000);
  ok("5d. a book that is not open: false, said, nothing thrown", r5b.v === false && allText(S).indexOf("This library file has no article at that link.") >= 0, r5b);
  var c5b = btn(S, "Close"); if (c5b) c5b.click();

  // ---- 6. a second window, the module loaded with no libraryDoc: nothing throws
  var vc2 = new jsdom.VirtualConsole(), errs2 = [];
  vc2.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs2.push(String(e.message).slice(0, 200)); });
  var w2 = new jsdom.JSDOM("<!DOCTYPE html><html><body><a id=x href=\x22lantern-library:/content/b/P\x22>x</a></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "dangerously", virtualConsole: vc2 }).window;
  w2.eval("window.Lantern = { version: \x22test\x22, apps: {}, order: [] }; var Lantern = window.Lantern;"); w2.eval(CORE);
  try { w2.eval(MOD); } catch (e) { errs2.push("load threw " + e.message); }
  var r6 = w2.Lantern.libraryView ? await within(w2.Lantern.libraryView.open("b", "P"), 2000) : { v: false };
  w2.document.getElementById("x").dispatchEvent(new w2.MouseEvent("click", { bubbles: true, cancelable: true })); await sleep(40);
  ok("6. without Lantern.libraryDoc: open resolves false and a click on a link throws nothing", r6.v === false && !errs2.length, { r: r6, errs: errs2 });

  // ---- 6b. round2.md m8 (LIBRARY_LOCAL_CLEAN split out; "without it the view falls back to plain text"): the view alone
  var N = page({ noClean: true });
  var r6b = N.V ? await within(N.V.open(BOOK, "Main_article"), 2000) : { v: false }; await sleep(50);
  var nv = view(N), nf = frame(N), nd = nf ? srcdocDoc(N) : null;
  var els6b = [nv, nd].filter(Boolean).reduce(function (acc, root) { return acc.concat(Array.prototype.slice.call(root.querySelectorAll("script,img,form,iframe,object,link,style,base,meta"))
    .filter(function (e) { return !(e.tagName === "IFRAME" && e === nf); })
    .map(function (e) { return e.tagName; })); }, []);
  var onAttr = [nv, nd].filter(Boolean).some(function (root) { return Array.prototype.slice.call(root.querySelectorAll("*")).some(function (e) { return Array.prototype.slice.call(e.attributes).some(function (a) { return /^on/i.test(a.name); }); }); });
  ok("6b. without LIBRARY_LOCAL_CLEAN an article with <script> and <img onerror> is shown as plain text: its words are there, no element of it is in the DOM, nothing ran",
    r6b.v === true && !!nv && allText(N).indexOf("Lead text Alpha.") >= 0 && !els6b.length && !onAttr && N.w.__ran === undefined && !N.errs.length,
    { r: r6b, els: els6b, on: onAttr, ran: N.w.__ran, errs: N.errs.slice(0, 2), text: nv && ownText(N).slice(0, 200) });
  if (N.V) N.V.close();

  ok("7. no error was thrown in the page", !S.errs.length, S.errs.slice(0, 4));
  await sleep(30);
  ok("8. no promise was left rejected and unhandled", !unhandled.length, unhandled.slice(0, 4));
  console.log(checks + " checks, " + fails + " failed");
  console.log(fails ? "LIBRARY VIEW CHECKS FAILED: " + fails : "ALL LIBRARY VIEW CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL the test itself threw: " + (e && e.stack || e)); console.log("LIBRARY VIEW CHECKS FAILED: 1"); process.exit(1); });
