// review_doc_1259.js -- a reviewer's replay for LIBRARY_LOCAL_DOC (contract C7 and "The article and its outline" in
// agent/orders/2026-12-15-reader/spec.md). Written by a reviewer who did not write the module, from the contract's
// words, with articles of its own (tests/fixtures/review_doc_1259/cases.json).
//
// Usage: node tests/review_doc_1259.js [src/lantern.inner.html]   (or LANTERN_SRC=...)
//
// Each article in cases.json carries two expectations:
//   contract -- what C7 and its decisions give, as the reviewer reads them (the reading is below). A difference
//               between the module and this is a class (A) finding: a FAIL.
//   human    -- what a careful person reading the page would call its lead, sections and links. Where the contract
//               itself gives something else, the module is right by the contract and the difference is recorded as
//               a class (B) finding: printed and counted, never a FAIL. A check that the module gives the contract's
//               answer stands in its place.
// The reviewer's reading where the decisions are silent (class A rests on these):
//   - C7 "paragraphs and list items, one a line": a list item nested in another is a line of its own, and its
//     words are not glued onto its parent's line; the parent's line is its own words.
//   - R4 "every <h2>, <h3> and <h4> inside the root ... in document order": a heading inside a list item (an iFixit
//     step) is a section too.
//   - R6 "the document's <title>": the HTML title element; an inline SVG's <title> (an icon's) is not it.
// The hrefs: 1,982 rows [from, href, contract, human, kind]; the module's resolve() must give "contract".
// Hostile inputs are made here: a 5 MB article, 50,000 links, lists nested 300 deep, scripts and handlers.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var inner = fs.readFileSync(SRC, "utf8");
var MOD = "LIBRARY_LOCAL_DOC";
var mm = new RegExp("// MODULE: " + MOD + " - START\\n([\\s\\S]*?)// MODULE: " + MOD + " - END").exec(inner);
if (!mm) { console.log(MOD + " is missing from " + SRC); process.exit(1); }
var CASES = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_doc_1259", "cases.json"), "utf8"));

var vc = new VirtualConsole();
var dom = new JSDOM("<!DOCTYPE html><html><head><title>Lantern</title></head><body><div id=\"app\"></div></body></html>",
  { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window, net = [];
w.fetch = function (u) { net.push(String(u)); return Promise.reject(new Error("network")); };
w.Lantern = {};
var EP = "lantern-library:/", STORE = {}, asked = [];
function seg(p) { return String(p).split("/").map(encodeURIComponent).join("/"); }
function addr(book, p) { return EP + "raw/" + book + "/content/" + seg(p); }
w.Lantern.libraryLocal = { endpoint: EP, fetchText: function (url, ms) {
  asked.push({ url: url, ms: ms });
  return Object.prototype.hasOwnProperty.call(STORE, url) ? Promise.resolve(STORE[url]) : Promise.reject(new Error("library answered 404"));
} };

var fails = 0, passes = 0, B = {}, Bex = {}, A = {}, Aex = {};
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 700)); } }
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function noteB(tag, ex) { B[tag] = (B[tag] || 0) + 1; if (!Bex[tag]) Bex[tag] = ex; }
function noteA(tag, ex) { A[tag] = (A[tag] || 0) + 1; if (!Aex[tag]) Aex[tag] = ex; }
function strip(d) { return { title: d.title, lead: d.lead, sections: d.sections, links: d.links }; }
function firstDiff(a, b) {
  if (a.title !== b.title) return { field: "title", got: a.title, want: b.title };
  if (a.lead !== b.lead) return { field: "lead", got: a.lead, want: b.lead };
  var n = Math.max(a.sections.length, b.sections.length);
  for (var i = 0; i < n; i++) if (!eq(a.sections[i], b.sections[i])) return { field: "sections[" + i + "]", got: a.sections[i], want: b.sections[i] };
  if (!eq(a.links, b.links)) {
    for (var k = 0; k < Math.max(a.links.length, b.links.length); k++) if (!eq(a.links[k], b.links[k])) return { field: "links[" + k + "]", got: a.links[k], want: b.links[k] };
  }
  return null;
}
// what kind of (B) a human/contract difference is, from what the two say
function bKind(field, c, h, art) {
  var cs = JSON.stringify(c), hs = JSON.stringify(h);
  if (/\{\\\\displaystyle/.test(cs)) return "math: the TeX annotation (hidden) is read as words";
  if (/citation needed/.test(cs)) return "[citation needed] tag read as words / listed as a link";
  if (/\[edit\]/.test(cs) && /"Contents"/.test(cs)) return "section names carry [edit], and an old table of contents (div.toc without role) is a section";
  if (/\[edit\]/.test(cs)) return "section name carries [edit]";
  if (/"Contents"/.test(cs)) return "an old table of contents (div.toc without role) is a section with its numbered entries";
  if (/ISBN|"doi"|BookSources|Template:|Template_talk|Science|Technology/.test(cs) && field.indexOf("links") === 0) return "links: reference-list, navbox (v/t/e) entries listed as articles";
  if (art.B.indexOf("old-namespace-links") >= 0 && field.indexOf("links") === 0) return "links: ../A/<title> (old namespace format) dropped as leaving the book";
  if (art.B.indexOf("bare-colon-title") >= 0 && field.indexOf("links") === 0) return "links: a bare title with a colon (Re:Zero, Mission:_Impossible) read as a scheme";
  if (art.B.indexOf("file-link") >= 0) return "links: a File: page and a picture link with no words listed (empty title)";
  if (art.B.indexOf("nav-element") >= 0) return "<nav>, <header>, <footer> read as text and links (only [role=navigation] is left out); <pre> code lost";
  if (art.B.indexOf("br-glue") >= 0) return "<br> glues words (textContent); <pre> lost";
  if (art.B.indexOf("block-glue") >= 0) return "blocks inside a list item glued with no space (textContent)";
  if (art.B.indexOf("dd-lost") >= 0) return "<dl>/<dd> text (indented lines, display formulas) never read";
  if (art.B.indexOf("dd-glued") >= 0) return "<dd> inside a list item glued with no space";
  if (art.B.indexOf("table-heading-lost") >= 0) return "a heading inside a (layout) table is lost with its text";
  if (art.B.indexOf("h1-chapters") >= 0) return "h1 chapters (plain books) give no sections";
  if (/Understand/.test(cs) && field === "lead") return "page furniture lists (banner TOC) read as lead lines";
  if (field.indexOf("links") === 0) return "links: navigation furniture (breadcrumb) listed";
  if (/svg|icon/i.test(cs)) return "an SVG icon's <title> read as words";
  return "other: " + field;
}

(async function () {
  var t0 = Date.now();
  w.eval(mm[1]);
  var LD = w.Lantern.libraryDoc;
  if (!LD || typeof LD.get !== "function" || typeof LD.resolve !== "function") { console.log("no Lantern.libraryDoc"); process.exit(1); }

  // ---------------------------------------------------------------- the articles
  var arts = CASES.articles, nHumanSame = 0;
  arts.forEach(function (a) { STORE[addr(a.book, a.path)] = a.html; });
  for (var i = 0; i < arts.length; i++) {
    var a = arts[i], r;
    asked.length = 0;
    try { r = { v: await LD.get(a.book, a.path) }; } catch (e) { r = { e: e }; }
    if (r.e) { ok(a.id + ": get resolves", false, String(r.e && r.e.message)); noteA("get rejects", a.id); continue; }
    var d = r.v;
    ok(a.id + ": one request to raw/<book>/content/<P>, ms 10000", asked.length === 1 && asked[0].url === addr(a.book, a.path) && asked[0].ms === 10000, asked);
    ok(a.id + ": book, path and html as given", d.book === a.book && d.path === a.path && d.html === a.html);
    var got = strip(d), diff = firstDiff(got, a.contract);
    ok(a.id + ": as C7 says" + (a.note ? " (" + a.note + ")" : ""), !diff, diff);
    if (diff) noteA(diff.field.replace(/\[\d+\]/, ""), { id: a.id, diff: diff });
    var hd = firstDiff(a.contract, a.human);
    if (!hd) nHumanSame++;
    else {
      // record every field where the contract and a person differ
      ["title", "lead"].forEach(function (f) { if (a.contract[f] !== a.human[f]) noteB(bKind(f, a.contract[f], a.human[f], a), { id: a.id, field: f, contract: a.contract[f], person: a.human[f] }); });
      if (!eq(a.contract.sections, a.human.sections)) noteB(bKind("sections", a.contract.sections, a.human.sections, a), { id: a.id, field: "sections", first: firstDiff({ title: "", lead: "", sections: a.contract.sections, links: [] }, { title: "", lead: "", sections: a.human.sections, links: [] }) });
      if (!eq(a.contract.links, a.human.links)) noteB(bKind("links", a.contract.links, a.human.links, a), { id: a.id, field: "links", first: firstDiff({ title: "", lead: "", sections: [], links: a.contract.links }, { title: "", lead: "", sections: [], links: a.human.links }) });
    }
  }
  console.log("articles: " + arts.length + "; the contract and a person agree on " + nHumanSame);

  // ---------------------------------------------------------------- the hrefs
  var H = CASES.hrefs, wrong = 0, bh = {};
  H.rows.forEach(function (row) {
    var from = H.froms[row[0]], got = LD.resolve("b", from, row[1]);
    if (got !== row[2]) { wrong++; if (wrong <= 8) console.log("FAIL resolve(" + JSON.stringify(from) + ", " + JSON.stringify(row[1]) + ") = " + JSON.stringify(got) + ", C7: " + JSON.stringify(row[2])); noteA("resolve", { from: from, href: row[1], got: got, want: row[2] }); }
    if (row[2] !== row[3]) { bh[row[4]] = (bh[row[4]] || 0) + 1; noteB("resolve: " + row[4], { from: from, href: row[1], contract: row[2], person: row[3] }); }
  });
  ok("resolve gives C7's path for all " + H.rows.length + " hrefs", wrong === 0, wrong + " wrong");
  ok("resolve(book, from, null/undefined) is null and never throws", LD.resolve("b", "X", null) === null && LD.resolve("b", "X", undefined) === null);

  // ---------------------------------------------------------------- hostile and large
  function para(n) { return "<p>Paragraph " + n + " about the <a href=\"./Topic_" + (n % 977) + "\">topic " + (n % 977) + "</a>, with some more words to fill the line out.</p>"; }
  var big = ["<html><head><title>Big</title></head><body><div id=\"mw-content-text\">"], n = 0, len = 0;
  while (len < 5 * 1024 * 1024) { var s = (n % 40 === 0 ? "<h2>Part " + n + "</h2>" : n % 13 === 0 ? "<h3>Sub " + n + "</h3>" : "") + para(n); big.push(s); len += s.length; n++; }
  big.push("</div></body></html>");
  var bigHtml = big.join("");
  STORE[addr("x", "Big")] = bigHtml;
  var tb = Date.now(), bd = await LD.get("x", "Big"), bigMs = Date.now() - tb;
  ok("a 5 MB article reads (" + bigMs + " ms)", bd.lead.split("\n").length === 1 && bd.sections.length > 1000 && bd.links.length === 400, { lead: bd.lead.length, s: bd.sections.length, l: bd.links.length });
  var tp = Date.now(); new w.DOMParser().parseFromString(bigHtml, "text/html"); var parseMs = Date.now() - tp;
  console.log("5 MB article (" + n + " paragraphs): get " + bigMs + " ms, of which the parse alone about " + parseMs + " ms");

  var many = ["<html><body><div id=\"mw-content-text\"><p>"];
  for (var k = 0; k < 50000; k++) many.push("<a href=\"./L" + k + "\">l" + k + "</a> ");
  many.push("</p></div></body></html>");
  STORE[addr("x", "Many")] = many.join("");
  var tm = Date.now(), md = await LD.get("x", "Many"), manyMs = Date.now() - tm;
  ok("50,000 links: the first 400, in order (" + manyMs + " ms)", md.links.length === 400 && md.links[0].path === "L0" && md.links[399].path === "L399", md.links.length);
  console.log("50,000 links: get " + manyMs + " ms");

  var deep = "<html><body><div id=\"mw-content-text\"><ul>";
  for (k = 0; k < 300; k++) deep += "<li>level " + k + "<ul>";
  deep += "<li>bottom</li></ul></div></body></html>";
  STORE[addr("x", "Deep")] = deep;
  var td = Date.now(), dd = await LD.get("x", "Deep").then(function (v) { return v; }, function (e) { return { err: e.message }; }), deepMs = Date.now() - td;
  ok("lists nested 300 deep: read (" + deepMs + " ms)", !dd.err, dd.err);
  ok("lists nested 300 deep: each list item one a line (C7)", !dd.err && dd.lead.split("\n").length === 301, !dd.err && { lines: dd.lead.split("\n").length, first: dd.lead.slice(0, 60) });
  if (!dd.err && dd.lead.split("\n").length !== 301) noteA("nested list items glued into their parent's line", { lines: dd.lead.split("\n").length });

  var bodyBefore = w.document.body.innerHTML, titleBefore = w.document.title;
  var keys = Object.keys(w).filter(function (x) { return /^__ran/.test(x); });
  ok("no script, handler or frame of any article ran", keys.length === 0, keys);
  ok("nothing was put into the live page; its title is unchanged", w.document.body.innerHTML === bodyBefore && w.document.title === "Lantern" && titleBefore === "Lantern" &&
     w.document.querySelectorAll("iframe,marquee,base,meta[http-equiv]").length === 0);
  ok("nothing went to the network", net.length === 0, net);

  // ---------------------------------------------------------------- summary
  console.log("\n(A) the module does not do what C7 says:" + (Object.keys(A).length ? "" : " none"));
  Object.keys(A).forEach(function (t) { console.log("  " + A[t] + "  " + t + "   e.g. " + JSON.stringify(Aex[t]).slice(0, 400)); });
  console.log("(B) the module does what C7 says, and a person would call it wrong (recorded, not failed):");
  Object.keys(B).sort(function (x, y) { return B[y] - B[x]; }).forEach(function (t) { console.log("  " + B[t] + "  " + t + "   e.g. " + JSON.stringify(Bex[t]).slice(0, 300)); });
  console.log("\n" + passes + " passed, " + fails + " failed, " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
  console.log(fails ? "DOC REVIEW CHECKS FAIL" : "ALL DOC REVIEW CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("the replay itself broke: " + (e && e.stack)); process.exit(1); });
