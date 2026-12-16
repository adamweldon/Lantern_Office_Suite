// review_doc_1259.js -- a reviewer's replay for LIBRARY_LOCAL_DOC (contract C7 and "The article and its outline" in
// agent/orders/2026-12-15-reader/spec.md). Written by a reviewer who did not write the module, from the contract's
// words, with articles of its own (tests/fixtures/review_doc_1259/cases.json).
//
// Usage: node tests/review_doc_1259.js [src/lantern.inner.html]   (or LANTERN_SRC=...)
//
// Each article in cases.json carries two expectations (three where the lead changed the contract):
//   contract -- what C7 and its decisions give, as the reviewer reads them (the reading is below).
//   m6       -- present only where it differs from contract: what the CHANGED contract gives (round2.md, part "m6",
//               agent/orders/2026-12-15-reader/round2.md). The module must give m6 where it is present, else
//               contract; a difference is a FAIL (class (A), or a class (B) that m6 decided the other way).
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
// m6 (the lead's change, 2026-12-15), in short; where the reviewer's "human" and m6 differ in a detail, m6 holds:
//   - every li a line, a nested list's items too; pre and dd are lines (a dd inside a list item too: m6 says dd is a
//     line, so wiktionary's example sentence is a line of its own, where the reviewer had it joined with a space);
//     a br and a block boundary are a space (in a heading's name too: the unclosed h2 is "Parts Part text One Two",
//     the one text rule for all words); an h2-h4 inside a list item or a table cell is a section -- its table text
//     stays left out (tables are), so the layout table's section has text "" where the reviewer wanted its paragraph.
//   - left out of text AND links: tables, script, style, noscript, sup.reference, reference lists, .navbox,
//     [role=navigation], nav, header, footer, .toc, .mw-editsection, .noprint, the annotation of .mwe-math-element.
//     So an infobox's links go too (the reviewer's person kept them: recorded as (B), m6 keeps infoboxes out).
//   - title: the <title> in the head only (title/in-body's <title> sits in the body: the path, where a person and
//     document.title say "Real Title"; m6 holds, recorded as (B)).
//   - each link once for every name; resolve: trim the ends and take out tabs and newlines; null only for a KNOWN
//     scheme (any case) and "//" (and "/", unchanged); "Category:Rivers", "Help:IPA", "urn:isbn:123" are paths (the
//     reviewer's person called them null: recorded as (B)); "../A/T" and "../C/T" from the top are T.
// The hrefs: 1,982 rows [from, href, contract, human, kind]; the module's resolve() must give hrefs.m6[row] where
// it is present, else "contract".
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
  // what m6 left as (B) (the lead decided these; recorded, not failed)
  if (art.m6) {
    if (field === "links" && c.length < h.length && c.every(function (l) { return hs.indexOf(JSON.stringify(l.path)) >= 0; })) return "m6: an infobox's links left out with the infobox (tables are left out of links)";
    if (art.B.indexOf("dd-glued") >= 0) return "m6: a dd inside a list item is a line of its own (the reviewer joined it with a space)";
    if (art.B.indexOf("table-heading-lost") >= 0) return "m6: a heading in a table cell is a section, its table text stays left out (text \"\")";
    if (field === "title") return "m6: the <title> in the head only (a <title> in the body is not read)";
    if (field === "sections" && /Part text One Two/.test(cs)) return "m6: an unclosed h2 holds its paragraph and list: its name has their words";
  }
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
    var want = a.m6 || a.contract, got = strip(d), diff = firstDiff(got, want);
    ok(a.id + ": as C7 " + (a.m6 ? "changed by m6 " : "") + "says" + (a.note ? " (" + a.note + ")" : ""), !diff, diff);
    if (diff) noteA((a.m6 ? "m6: " : "") + diff.field.replace(/\[\d+\]/, ""), { id: a.id, diff: diff });
    var hd = firstDiff(want, a.human);
    if (!hd) nHumanSame++;
    else {
      // record every field where the contract and a person differ
      ["title", "lead"].forEach(function (f) { if (want[f] !== a.human[f]) noteB(bKind(f, want[f], a.human[f], a), { id: a.id, field: f, contract: want[f], person: a.human[f] }); });
      if (!eq(want.sections, a.human.sections)) noteB(bKind("sections", want.sections, a.human.sections, a), { id: a.id, field: "sections", first: firstDiff({ title: "", lead: "", sections: want.sections, links: [] }, { title: "", lead: "", sections: a.human.sections, links: [] }) });
      if (!eq(want.links, a.human.links)) noteB(bKind("links", want.links, a.human.links, a), { id: a.id, field: "links", first: firstDiff({ title: "", lead: "", sections: [], links: want.links }, { title: "", lead: "", sections: [], links: a.human.links }) });
    }
  }
  console.log("articles: " + arts.length + "; the contract and a person agree on " + nHumanSame);

  // ---------------------------------------------------------------- the hrefs
  var H = CASES.hrefs, wrong = 0, bh = {};
  H.rows.forEach(function (row, ri) {
    var from = H.froms[row[0]], got = LD.resolve("b", from, row[1]);
    var m6 = H.m6 && Object.prototype.hasOwnProperty.call(H.m6, String(ri)), want = m6 ? H.m6[ri] : row[2];
    if (got !== want) { wrong++; if (wrong <= 8) console.log("FAIL resolve(" + JSON.stringify(from) + ", " + JSON.stringify(row[1]) + ") = " + JSON.stringify(got) + ", " + (m6 ? "m6" : "C7") + ": " + JSON.stringify(want)); noteA((m6 ? "m6: " : "") + "resolve", { from: from, href: row[1], got: got, want: want }); }
    if (want !== row[3]) { bh[row[4]] = (bh[row[4]] || 0) + 1; noteB("resolve: " + row[4] + (m6 ? " (m6: a name with a colon that is no known scheme is a path)" : ""), { from: from, href: row[1], contract: want, person: row[3] }); }
  });
  ok("resolve gives C7's path (m6's where it changed it) for all " + H.rows.length + " hrefs", wrong === 0, wrong + " wrong");
  // m6's own words, beyond the rows: every known scheme in any case, "//", and the old namespaces from the top
  var m6r = [["Mount_Everest", "VIEW-SOURCE:x", null], ["Mount_Everest", "Magnet:?xt=1", null], ["Mount_Everest", "sms:1", null], ["Mount_Everest", "Wss://h/x", null],
    ["Mount_Everest", "news:x", null], ["Mount_Everest", "ws://h", null], ["Mount_Everest", "  //example.org/x ", null], ["Mount_Everest", "../C/Lake_Baikal", "Lake_Baikal"],
    ["AC/DC", "../../C/Caf%C3%A9_de_Flore#x", "Caf\u00e9_de_Flore"], ["Mount_Everest", "../A/Fate/stay_night", "Fate/stay_night"], ["Mount_Everest", "../I/pic.png", null],
    ["Mount_Everest", "../-/style.css", null], ["Mount_Everest", "../../A/X", null], ["Mount_Everest", "../a/X", null], ["Mount_Everest", "../A/", null],
    ["Topic/Sub/Page", "../../../A/X", "X"], ["Mount_Everest", "Re:Zero\n", "Re:Zero"], ["Mount_Everest", "\t ./Mount_Everest", "Mount_Everest"]];
  m6r.forEach(function (c) {
    var got; try { got = LD.resolve("b", c[0], c[1]); } catch (e) { got = "threw " + e.message; }
    ok("m6: resolve(" + JSON.stringify(c[0]) + ", " + JSON.stringify(c[1]) + ") is " + JSON.stringify(c[2]), got === c[2], got);
    if (got !== c[2]) noteA("m6: resolve", { from: c[0], href: c[1], got: got, want: c[2] });
  });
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
