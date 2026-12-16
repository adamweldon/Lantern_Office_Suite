// library_doc.js -- LIBRARY_LOCAL_DOC (contract C7, agent/orders/2026-12-15-reader/spec.md): Lantern.libraryDoc reads
// one article of a library file through Lantern.libraryLocal.fetchText and gives its title, its HTML as stored, its
// sections, its lead and its links to other articles of the same book. The module is run ALONE in a JSDOM window
// (window.Lantern = {} and nothing else of Lantern); the test stands in for Lantern.libraryLocal with HTML it holds.
// No ZIM file is needed.
//
// Usage: node tests/library_doc.js [src/lantern.inner.html]   (or LANTERN_SRC=...)
//
// HOW THIS TEST READS C7 where the contract leaves a choice (the worker builds to these readings), as the lead CHANGED
// it on 2026-12-15 (agent/orders/2026-12-15-reader/round2.md, part "m6"; R3, R4, R6, R8 and R9 below say the new rules):
//  R1 The address: Lantern.libraryLocal.endpoint + "raw/" + book + "/content/" + P, and ms 10000. P = the decoded path
//     split on "/", each segment encodeURIComponent-encoded, joined with "/". The book id is put in as given.
//  R2 The root read for the lead, the sections AND the links: the element #mw-content-text, else <body>. Anything
//     outside it (a page header, a footer) is not read.
//  R3 The readable text: the <p>, <li>, <pre> and <dd> elements in document order, whatever wraps them (<section>,
//     <div>), each its text with runs of white space folded to one space and trimmed, one a line, joined with "\n" (no
//     newline at the end; a line that is empty after folding is dropped; no line is repeated or dropped otherwise).
//     Every <li> is a line of its own, a nested list's items too (never glued to their parent's line); a <br> and a
//     block boundary inside a line are a space. Left out, of the text AND of the links (R9), with everything inside
//     them: <table> (any: an infobox too), <script>, <style>, <noscript>, sup.reference (so "[1]" is not read),
//     reference lists (ol.references, .references, .reflist, .mw-references-wrap), .navbox, [role=navigation], <nav>,
//     <header>, <footer>, .toc, .mw-editsection, .noprint, and the <annotation> of a .mwe-math-element. A heading's
//     own words are never a line of text (headings are not paragraphs or list items). No <li> in these articles
//     holds another list, and no <dd>: this test asks nothing of them (tests/review_doc_1259.js does).
//  R4 Sections: every <h2>, <h3> and <h4> inside the root (not inside a left-out element -- but one inside a list item
//     or a table cell is a section like any other), in document order, level 2
//     to 4, name = its textContent folded and trimmed (sup.reference left out). A section's text is the readable text
//     (R3) after its heading and before the next heading of the SAME OR A HIGHER level (a smaller or equal number;
//     C7's sentence read as written): so an h2's text INCLUDES the paragraphs of the h3 and h4 sections under it
//     (repeated there), but not their headings' names. <h5> and <h6> are not sections and do not end one: what follows
//     them belongs to the section they stand in. Every heading is a section, "See also" and "References" too (the
//     latter's list is left out, so its text may be ""). An article with no heading has sections [].
//  R5 lead: the readable text before the first section heading ("" when the article starts with one).
//  R6 title: the <title> in the document's head (only there: an SVG's <title> is not it), folded and trimmed; when it
//     has none or it is empty, the path with "_" as " ".
//  R7 html: exactly the string fetchText resolved to.
//  R8 resolve(book, fromPath, href) (the reference resolver below is the rule, and 150 seeded hrefs are checked
//     against it): first the spaces at both ends are trimmed and tabs and newlines taken out, as browsers do; null
//     when href starts with a KNOWN scheme (http, https, mailto, tel, sms, geo, javascript, data, blob, file, ftp, irc,
//     magnet, news, about, view-source, vbscript, ws, wss; in any case, then ":"), with "//" or with "/"; a bare name
//     with a colon that is none of those ("Category:X", "Help:IPA", "X-Men:_First_Class") is a path; else the query
//     and fragment are cut at the first "?" or "#"; nothing left -> null; split on "/"; the base is fromPath's
//     segments without its last; "." is passed over, ".." takes one off (none left to take off -> null: it leaves the
//     book -- except a link that climbs exactly one level above the book and then names "A" or "C", the content
//     namespace of old files: "../A/Title" from the top is "Title"; "../I/...", "../-/..." stay null); a href whose last
//     segment is "", "." or ".." names a folder -> null; each segment is then decodeURIComponent-decoded (one that
//     will not decode is kept as written, e.g. "100%_pure"), and joined with "/" ("AC%2FDC" gives "AC/DC"). No
//     other change: "Mont%20Blanc" is "Mont Blanc", not "Mont_Blanc". resolve needs no library and never fetches.
//  R9 links: every <a href> inside the root (R2) and outside what R3 leaves out (so none from tables, the infobox,
//     the navbox, the references or navigation), in document order, whose resolve() is not null and is not the
//     article's own path; each path once, whatever its name ("__proto__" too; the first one's title kept); at most
//     400. title = the link's textContent folded and trimmed. path = the decoded path.
//  R10 get() with Lantern.libraryLocal absent (or without fetchText) returns a rejected Promise of an Error; it
//     never throws. A rejection of fetchText comes back with the same name and message.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var inner = fs.readFileSync(SRC, "utf8");
var MOD = "LIBRARY_LOCAL_DOC";
var mm = new RegExp("// MODULE: " + MOD + " - START\\n([\\s\\S]*?)// MODULE: " + MOD + " - END").exec(inner);
if (!mm) { console.log(MOD + " is missing from " + SRC + ": Lantern.libraryDoc cannot be tested"); process.exit(1); }

var BOOK = "wikipedia_en_reading_mini_2026-01", EP = "lantern-library:/";
function seg(p) { return String(p).split("/").map(encodeURIComponent).join("/"); }
function addr(p) { return EP + "raw/" + BOOK + "/content/" + seg(p); }
var D = decodeURIComponent;   // so that the expected paths are written in ASCII here

// ---------------------------------------------------------------- the articles
var A = {};
A["Mount_Everest"] =
  "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>Mount   Everest</title><style>.x{color:red}</style>" +
  "<script>window.__docScriptRan = 1;</script></head><body>" +
  "<div id=\"mw-head\"><a href=\"Main_Page\">Main page</a></div><h1 id=\"firstHeading\">Mount Everest</h1>" +
  "<div id=\"mw-content-text\"><div class=\"mw-parser-output\">" +
  "<table class=\"infobox\"><tbody><tr><th>Elevation</th><td>8,849 m</td></tr>" +
  "<tr><td colspan=\"2\"><a href=\"Himalayas\">Himalayas</a> range</td></tr></tbody></table>" +
  "<p><b>Mount Everest</b> is Earth's <a href=\"Highest_point\">highest</a> mountain.<sup id=\"cite_ref-1\" class=\"reference\">" +
  "<a href=\"#cite_note-1\">[1]</a></sup> It lies in the <a href=\"./Himalayas\">Himalayas</a>.</p>\n<p>   </p>" +
  "<style>.y{display:none}</style>" +
  "<p>It is on the border of <a href=\"Nepal\" title=\"Nepal\">Nepal</a> and\n  <a href=\"China#Tibet\">China</a>.</p>" +
  "<h2><span class=\"mw-headline\" id=\"Name\">Name</span></h2>" +
  "<p>The mountain was named after <a href=\"George_Everest\">George \n  Everest</a>.</p>" +
  "<h2>Climbing</h2><p>Many climbers try each spring.</p>" +
  "<h3>First ascent</h3><p>Tenzing Norgay and Edmund Hillary reached the summit in 1953.</p>" +
  "<ul><li>29 May 1953: the summit.</li><li>1953: the <a href=\"1953_British_Mount_Everest_expedition\">expedition</a> returned.</li></ul>" +
  "<h3>Later climbs</h3><p>Thousands have climbed it since.</p>" +
  "<h4>Records</h4><p>The fastest ascent took under 11 hours.</p>" +
  "<script>document.title = \"changed by the article\"; window.__docScriptRan = 2;</script>" +
  "<h2>See also</h2><ul><li><a href=\"K2\">K2</a></li><li><a href=\"Lhotse?action=view\">Lhotse</a></li></ul>" +
  "<h2>References</h2><div class=\"reflist\"><ol class=\"references\"><li id=\"cite_note-1\">" +
  "<a href=\"https://example.org/ref\">Survey 2020</a>, a source.</li></ol></div>" +
  "<div class=\"navbox\" role=\"navigation\"><table><tr><td><a href=\"Seven_Summits\">Seven Summits</a></td></tr></table>" +
  "<ul><li>Navbox item text</li></ul></div>" +
  "</div></div><div id=\"footer\"><a href=\"Licence\">Licence</a><p>Footer words</p></div></body></html>";

// an article inside a folder, with every kind of relative link
A["Sub/Page"] =
  "<html><head><title>Page</title></head><body><div id=\"mw-content-text\">" +
  "<p>Links: <a href=\"../X\">ex</a> <a href=\"./Y\">why</a> <a href=\"Z\">zed</a> <a href=\"Z#frag\">zed again</a> " +
  "<a href=\"W?q=1\">double</a> <a href=\"../Caf%C3%A9_de_Flore\">Caf\u00e9</a> <a href=\"../Mont%20Blanc\">Mont Blanc one</a> " +
  "<a href=\"../Mont_Blanc\">Mont Blanc two</a> <a href=\"../../Outside\">outside</a> <a href=\"#top\">top</a> " +
  "<a href=\"//example.org/x\">host</a> <a href=\"https://example.org/\">web</a> <a href=\"mailto:a@b.c\">mail</a> " +
  "<a href=\"javascript:alert(1)\">js</a> <a href=\"/content/other/X\">absolute</a> " +
  "<a href=\"../%E6%9D%B1%E4%BA%AC\">Tokyo</a> <a href=\"../%F0%9F%8C%8D_Earth\">Earth</a> <a href=\"../Ohm's_law\">Ohm's law</a> " +
  "<a href=\"../AC%2FDC\">AC/DC</a> <a href=\"./\">folder</a> <a href=\"../Help:IPA\">IPA</a> <a href=\"Category:Rivers\">cat</a> " +
  "<a href=\"../100%_pure\">pure</a> <a href=\"Page\">myself</a> <a>no href</a> <a href=\"Deeper/Leaf?x#y\">leaf</a></p>" +
  "</div></body></html>";

// no headings, no #mw-content-text (the body is read), a table and a definition-free list
A["Plain_list"] =
  "<html><head><title>Plain list</title></head><body><p>First line of a list article.</p>" +
  "<table><tr><td><p>Inside a table</p></td></tr></table>" +
  "<ul><li>Alpha <a href=\"Alpha\">alpha</a></li><li>  Beta  </li></ul><p>Last line.</p></body></html>";

// only a lead, and no <title>: the title comes from the path
A["Only_lead"] =
  "<html><head></head><body><div id=\"mw-content-text\"><p>Only a lead, one paragraph.</p></div></body></html>";

// the newer layout: <section> wrappers, headings inside divs, no lead, an h5 inside an h4 section
A["Nested_sections"] =
  "<html><head><title>Nested sections</title></head><body><div id=\"mw-content-text\">" +
  "<section data-mw-section-id=\"1\"><div class=\"pcs-edit-section-header\"><h2 id=\"One\">One</h2></div>" +
  "<p>One text.</p>" +
  "<section data-mw-section-id=\"2\"><div><h3>One A</h3></div><p>One A text.</p>" +
  "<section><h4>One A i</h4><p>Deep text.</p><h5>Small heading</h5><p>Under the h5.</p></section></section>" +
  "<section><h3>One B</h3><ul><li>One B item.</li></ul></section></section>" +
  "<section><h2>Two <sup class=\"reference\">[9]</sup></h2><p>Two text.</p><noscript><p>No script text</p></noscript>" +
  "<table class=\"wikitable\"><tr><td>cell</td></tr></table></section>" +
  "<section><h2>Three</h2></section>" +
  "</div></body></html>";

// planted things that must never run: an inline script and an image's onerror
A["Planted"] =
  "<html><head><title>Planted</title><script>window.__docScriptRan = 3;</script></head><body><div id=\"mw-content-text\">" +
  "<p>Text.<img src=\"x.png\" onerror=\"window.__docImgRan = 1\"></p>" +
  "<script>window.__docScriptRan = 4; document.title = \"changed\";</script></div></body></html>";

// 600 different links (and some again): the first 400 are kept, in order
(function () {
  var s = "<html><head><title>Many links</title></head><body><div id=\"mw-content-text\"><p>";
  for (var i = 0; i < 600; i++) {
    s += "<a href=\"Link_" + i + "\">Link " + i + "</a> ";
    if (i % 50 === 0) s += "<a href=\"Link_0\">again</a> ";
  }
  A["Many_links"] = s + "</p></div></body></html>";
})();

// odd titles in the address (C3's P)
var ODD = [D("Caf%C3%A9 de Flore/Menu"), "Ohm's law", "Who?", "C#", "AC/DC", D("%E6%9D%B1%E4%BA%AC"), D("%F0%9F%8C%8D") + "_Earth", "100%_pure", "A+B"];
ODD.forEach(function (p) { A[p] = "<html><head><title>" + p.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</title></head><body><p>Odd " + p.length + ".</p></body></html>"; });

// ---------------------------------------------------------------- the reference resolver (R8)
var KNOWN_SCHEME = /^(https?|mailto|tel|sms|geo|javascript|data|blob|file|ftp|irc|magnet|news|about|view-source|vbscript|wss?):/i;
function refResolve(fromPath, href) {
  href = String(href).replace(/[\t\n\r]/g, "").replace(/^ +| +$/g, "");
  if (KNOWN_SCHEME.test(href) || href.charAt(0) === "/") return null;
  var cut = href.search(/[?#]/);
  if (cut >= 0) href = href.slice(0, cut);
  if (!href) return null;
  var segs = href.split("/"), last = segs[segs.length - 1];
  if (last === "" || last === "." || last === "..") return null;
  var st = String(fromPath).split("/").slice(0, -1), climbed = false;
  for (var i = 0; i < segs.length; i++) {
    if (segs[i] === ".") continue;
    if (segs[i] === "..") {
      if (st.length) { st.pop(); continue; }
      // one level above the book, then the old content namespace A or C, then a title: that title (m6)
      if (!climbed && (segs[i + 1] === "A" || segs[i + 1] === "C") && i + 2 < segs.length) { climbed = true; i++; continue; }
      return null;
    }
    st.push(segs[i]);
  }
  return st.map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } }).join("/");
}
// a seeded generator of hrefs
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function genHrefs(n, seed) {
  var r = rng(seed), out = [];
  var PRE = ["", "", "", "./", "../", "../", "../../", "../../../", "./../", "/", "//host/", "https://h.org/", "mailto:", "javascript:", "#", "?"];
  var SEG = ["X", "Mount_Everest", "Caf%C3%A9", "Mont%20Blanc", "Mont_Blanc", "Ohm's_law", "%E6%9D%B1%E4%BA%AC", "AC%2FDC", "Help:IPA",
    "a+b", "100%_pure", "Nile", "Rivers", "%F0%9F%8C%8D_Earth", "Q%3F", "C%23"];
  var SUF = ["", "", "", "#frag", "?q=1", "?q=1#f", "#a?b", "/", "/.", "/.."];
  function pick(a) { return a[Math.floor(r() * a.length)]; }
  for (var i = 0; i < n; i++) {
    var h = pick(PRE) + pick(SEG);
    if (r() < 0.3) h += "/" + pick(SEG);
    if (r() < 0.15) h += "/../" + pick(SEG);
    out.push(h + pick(SUF));
  }
  return out;
}
var BATCH_FROM = "Geography/Rivers/Nile", BATCH = genHrefs(150, 20261215);
A[BATCH_FROM] = "<html><head><title>Nile</title></head><body><div id=\"mw-content-text\"><ul>" +
  BATCH.map(function (h, i) { return "<li><a href=\"" + h.replace(/&/g, "&amp;").replace(/"/g, "&quot;") + "\">L" + i + "</a></li>"; }).join("") +
  "</ul></div></body></html>";

// ---------------------------------------------------------------- the window
var vc = new VirtualConsole(), errs = [];
vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
var dom = new JSDOM("<!DOCTYPE html><html><head><title>Lantern</title></head><body></body></html>",
  { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window;
var netCalls = [];
w.fetch = function (u) { netCalls.push("fetch " + u); throw new Error("the network was used: " + u); };
w.XMLHttpRequest = function () { netCalls.push("xhr"); throw new Error("the network was used (XMLHttpRequest)"); };
w.Lantern = {};

var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 900)); } }
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

var asked = [];
function fake() {
  return { endpoint: EP, fetchText: function (url, ms) {
    asked.push({ url: url, ms: ms });
    if (url === addr("Missing")) return Promise.reject(new Error("library answered 404"));
    if (url === addr("Slow")) { var e = new Error("The operation was aborted."); e.name = "AbortError"; return Promise.reject(e); }
    for (var k in A) if (addr(k) === url) return Promise.resolve(A[k]);
    return Promise.reject(new Error("library answered 404"));
  } };
}
function settle(p) { return Promise.resolve(p).then(function (v) { return { v: v }; }, function (e) { return { e: e || new Error("rejected with nothing") }; }); }

(async function () {
  var threw = null;
  try { w.eval(mm[1]); } catch (e) { threw = e; }
  if (threw) { console.log(MOD + " throws when it is run alone: " + (threw && threw.message)); process.exit(1); }
  var L = w.Lantern, LD = L.libraryDoc;
  if (!LD || typeof LD.get !== "function" || typeof LD.resolve !== "function") {
    console.log(MOD + " is in the source but sets no Lantern.libraryDoc with get and resolve"); process.exit(1);
  }
  var probe = null;
  try { probe = LD.resolve(BOOK, "A", "B"); } catch (e) { probe = e; }
  if (probe !== "B") { console.log(MOD + " is still a stub: Lantern.libraryDoc.resolve(book, \"A\", \"B\") gave " + String(probe) + ", not \"B\""); process.exit(1); }

  // ------------------------------------------------------------ no libraryLocal
  var sync = null, r;
  try { r = LD.get(BOOK, "Mount_Everest"); } catch (e) { sync = e; }
  ok("without Lantern.libraryLocal: get does not throw", sync === null, sync && String(sync));
  r = await settle(r);
  ok("without Lantern.libraryLocal: get rejects with an Error", r.e instanceof w.Error || r.e instanceof Error, r);
  L.libraryLocal = { endpoint: EP };
  sync = null;
  try { r = LD.get(BOOK, "Mount_Everest"); } catch (e) { sync = e; }
  r = await settle(r);
  ok("with a libraryLocal that has no fetchText: rejects, never throws", sync === null && !!r.e, { sync: sync && String(sync), r: r });
  ok("without a library: resolve still works", LD.resolve(BOOK, "Sub/Page", "../X") === "X");

  // ------------------------------------------------------------ an article whole
  L.libraryLocal = fake();
  var p0 = await settle(LD.get(BOOK, "Only_lead"));
  if (p0.e || !p0.v || p0.v.lead !== "Only a lead, one paragraph.") {
    console.log(MOD + " is still a stub or does not read an article: get(book, \"Only_lead\") gave " + JSON.stringify(p0.e ? String(p0.e.message || p0.e) : p0.v).slice(0, 300));
    process.exit(1);
  }
  asked = [];
  var ev = await settle(LD.get(BOOK, "Mount_Everest"));
  ok("get(Mount_Everest) resolves", !ev.e, ev.e && String(ev.e.message));
  var doc = ev.v || {};
  ok("one request, through libraryLocal.fetchText, to raw/<book>/content/<P> with ms 10000",
    asked.length === 1 && asked[0].url === "lantern-library:/raw/" + BOOK + "/content/Mount_Everest" && asked[0].ms === 10000, asked);
  ok("doc.book and doc.path are as asked", doc.book === BOOK && doc.path === "Mount_Everest", { book: doc.book, path: doc.path });
  ok("doc.title from <title>, spaces folded", doc.title === "Mount Everest", doc.title);
  ok("doc.html is the article's HTML exactly as stored", doc.html === A["Mount_Everest"], typeof doc.html === "string" ? doc.html.length : doc.html);
  ok("doc.lead: paragraphs before the first heading, one a line, no reference mark, no infobox, no empty paragraph",
    doc.lead === "Mount Everest is Earth's highest mountain. It lies in the Himalayas.\nIt is on the border of Nepal and China.", doc.lead);
  var want = [
    { level: 2, name: "Name", text: "The mountain was named after George Everest." },
    { level: 2, name: "Climbing", text: "Many climbers try each spring.\nTenzing Norgay and Edmund Hillary reached the summit in 1953.\n29 May 1953: the summit.\n" +
      "1953: the expedition returned.\nThousands have climbed it since.\nThe fastest ascent took under 11 hours." },
    { level: 3, name: "First ascent", text: "Tenzing Norgay and Edmund Hillary reached the summit in 1953.\n29 May 1953: the summit.\n1953: the expedition returned." },
    { level: 3, name: "Later climbs", text: "Thousands have climbed it since.\nThe fastest ascent took under 11 hours." },
    { level: 4, name: "Records", text: "The fastest ascent took under 11 hours." },
    { level: 2, name: "See also", text: "K2\nLhotse" },
    { level: 2, name: "References", text: "" }];
  var secs = (doc.sections || []).map(function (s) { return { level: s.level, name: s.name, text: s.text }; });
  ok("sections: seven, in order, with their levels and names", eq(secs.map(function (s) { return s.level + " " + s.name; }), want.map(function (s) { return s.level + " " + s.name; })),
    secs.map(function (s) { return s.level + " " + s.name; }));
  want.forEach(function (s, i) {
    ok("section " + s.name + ": its text, to the next heading of the same or a higher level", secs[i] && secs[i].text === s.text, secs[i] && secs[i].text);
  });
  var all = (doc.lead || "") + "\n" + secs.map(function (s) { return s.text; }).join("\n");
  ok("left out everywhere: tables, scripts, styles, references, navigation boxes, the page's header and footer",
    !/8,849|range|color|__doc|changed by|Survey 2020|a source|Navbox item|Seven Summits|Footer words|Main page|\[1\]/.test(all), all);
  ok("a heading's own words are not a line of text", !/^(Name|Climbing|First ascent|Later climbs|Records)$/m.test(all));
  // m6: none from the infobox table or the navbox (so Himalayas first comes from the lead, Seven Summits is gone)
  var wantLinks = [["highest", "Highest_point"], ["Himalayas", "Himalayas"], ["Nepal", "Nepal"], ["China", "China"], ["George Everest", "George_Everest"],
    ["expedition", "1953_British_Mount_Everest_expedition"], ["K2", "K2"], ["Lhotse", "Lhotse"]];
  ok("links: in the order met, each once (first title kept), fragment and query off, none outside the content or in what is left out, none external or #",
    eq((doc.links || []).map(function (l) { return [l.title, l.path]; }), wantLinks), (doc.links || []).map(function (l) { return [l.title, l.path]; }));
  ok("no script of the article ran, and the page's title is untouched", w.__docScriptRan === undefined && w.document.title === "Lantern",
    { ran: w.__docScriptRan, title: w.document.title });

  // ------------------------------------------------------------ links from a folder
  var sp = (await settle(LD.get(BOOK, "Sub/Page"))).v || {};
  ok("an article at Sub/Page is asked for at .../content/Sub/Page", asked.some(function (a) { return a.url === "lantern-library:/raw/" + BOOK + "/content/Sub/Page"; }));
  var spWant = [["ex", "X"], ["why", "Sub/Y"], ["zed", "Sub/Z"], ["double", "Sub/W"], ["Caf\u00e9", D("Caf%C3%A9_de_Flore")], ["Mont Blanc one", "Mont Blanc"],
    ["Mont Blanc two", "Mont_Blanc"], ["Tokyo", D("%E6%9D%B1%E4%BA%AC")], ["Earth", D("%F0%9F%8C%8D_Earth")], ["Ohm's law", "Ohm's_law"], ["AC/DC", "AC/DC"],
    ["IPA", "Help:IPA"], ["cat", "Sub/Category:Rivers"], ["pure", "100%_pure"], ["leaf", "Sub/Deeper/Leaf"]];
  var spGot = (sp.links || []).map(function (l) { return [l.title, l.path]; });
  ok("links from Sub/Page: ../, ./, plain names, fragments and queries off, percent-decoded, each once, none that leave the book",
    eq(spGot, spWant), spGot);
  spWant.forEach(function (x) {
    if (!spGot.some(function (g) { return g[1] === x[1]; })) ok("link from Sub/Page to " + x[1] + " is listed", false, spGot);
  });
  [["../X", "X"], ["./Y", "Sub/Y"], ["Z", "Sub/Z"], ["Z#frag", "Sub/Z"], ["W?q=1", "Sub/W"], ["../Mont%20Blanc", "Mont Blanc"], ["../Mont_Blanc", "Mont_Blanc"],
   ["../Caf%C3%A9_de_Flore", D("Caf%C3%A9_de_Flore")], ["../AC%2FDC", "AC/DC"], ["../Help:IPA", "Help:IPA"], ["../100%_pure", "100%_pure"], ["Page", "Sub/Page"],
   ["Page#x", "Sub/Page"], ["Deeper/Leaf?x#y", "Sub/Deeper/Leaf"], ["../../Outside", null], ["#top", null], ["//example.org/x", null], ["https://example.org/", null],
   ["mailto:a@b.c", null], ["javascript:alert(1)", null], ["/content/other/X", null], ["./", null], ["Category:Rivers", "Sub/Category:Rivers"], ["", null], ["?q=1", null]
  ].forEach(function (c) {
    var got; try { got = LD.resolve(BOOK, "Sub/Page", c[0]); } catch (e) { got = "threw " + e.message; }
    ok("resolve(Sub/Page, " + JSON.stringify(c[0]) + ") is " + JSON.stringify(c[1]), got === c[1], got);
  });

  // ------------------------------------------------------------ the other shapes
  var pl = (await settle(LD.get(BOOK, "Plain_list"))).v || {};
  ok("no headings, no #mw-content-text: the body is read, sections []", eq(pl.sections, []) &&
    pl.lead === "First line of a list article.\nAlpha alpha\nBeta\nLast line.", { s: pl.sections, lead: pl.lead });
  ok("a link in a plain article", eq((pl.links || []).map(function (l) { return l.path; }), ["Alpha"]), pl.links);
  var ol = (await settle(LD.get(BOOK, "Only_lead"))).v || {};
  ok("only a lead: sections [], the lead, no links", eq(ol.sections, []) && ol.lead === "Only a lead, one paragraph." && eq(ol.links, []), ol);
  ok("no <title>: the title is the path with spaces", ol.title === "Only lead", ol.title);
  var ns = (await settle(LD.get(BOOK, "Nested_sections"))).v || {};
  var nsWant = [
    { level: 2, name: "One", text: "One text.\nOne A text.\nDeep text.\nUnder the h5.\nOne B item." },
    { level: 3, name: "One A", text: "One A text.\nDeep text.\nUnder the h5." },
    { level: 4, name: "One A i", text: "Deep text.\nUnder the h5." },
    { level: 3, name: "One B", text: "One B item." },
    { level: 2, name: "Two", text: "Two text." },
    { level: 2, name: "Three", text: "" }];
  var nsGot = (ns.sections || []).map(function (s) { return { level: s.level, name: s.name, text: s.text }; });
  ok("sections inside <section> wrappers and heading divs: document order, levels, names (reference mark off)",
    eq(nsGot.map(function (s) { return s.level + " " + s.name; }), nsWant.map(function (s) { return s.level + " " + s.name; })), nsGot);
  nsWant.forEach(function (s, i) { ok("nested: " + s.name + "'s text (an h5 does not end a section; noscript and tables left out)", nsGot[i] && nsGot[i].text === s.text, nsGot[i]); });
  ok("an article that starts with a heading has lead \"\"", ns.lead === "", ns.lead);
  var pt = (await settle(LD.get(BOOK, "Planted"))).v || {};
  ok("planted: the article is read and nothing of it ran", pt.lead === "Text." && w.__docScriptRan === undefined && w.__docImgRan === undefined &&
    w.document.title === "Lantern", { lead: pt.lead, s: w.__docScriptRan, i: w.__docImgRan, t: w.document.title });
  var many = (await settle(LD.get(BOOK, "Many_links"))).v || {};
  var ml = many.links || [];
  ok("600 links: the first 400, in order, each once", ml.length === 400 && ml[0].path === "Link_0" && ml[0].title === "Link 0" &&
    ml[399].path === "Link_399" && ml.every(function (l, i) { return l.path === "Link_" + i; }), { n: ml.length, last: ml[ml.length - 1] });

  // ------------------------------------------------------------ odd titles in the address
  for (var oi = 0; oi < ODD.length; oi++) {
    asked = [];
    var od = await settle(LD.get(BOOK, ODD[oi]));
    ok("the address of " + JSON.stringify(ODD[oi]) + " encodes each segment and keeps \"/\"",
      !od.e && asked.length === 1 && asked[0].url === "lantern-library:/raw/" + BOOK + "/content/" + seg(ODD[oi]) && od.v.path === ODD[oi] &&
      od.v.title === ODD[oi], { asked: asked, e: od.e && String(od.e.message), title: od.v && od.v.title });
  }
  ok("encoding examples: an accent and a space, an apostrophe, ? and #", seg(D("Caf%C3%A9 de Flore/Menu")) === "Caf%C3%A9%20de%20Flore/Menu" &&
    seg("Ohm's law") === "Ohm's%20law" && seg("Who?") === "Who%3F" && seg("C#") === "C%23");

  // ------------------------------------------------------------ rejections pass through
  var mi = await settle(LD.get(BOOK, "Missing"));
  ok("a missing article rejects as fetchText did: library answered 404", mi.e && mi.e.message === "library answered 404", mi.e && String(mi.e.message));
  var sl = await settle(LD.get(BOOK, "Slow"));
  ok("an AbortError passes through with its name", sl.e && sl.e.name === "AbortError", sl.e && { name: sl.e.name, m: sl.e.message });

  // ------------------------------------------------------------ 150 seeded hrefs
  var bad = [];
  BATCH.forEach(function (h) {
    var got; try { got = LD.resolve(BOOK, BATCH_FROM, h); } catch (e) { got = "threw " + e.message; }
    var exp = refResolve(BATCH_FROM, h);
    if (got !== exp) bad.push({ href: h, got: got, want: exp });
  });
  ok("150 seeded hrefs from " + BATCH_FROM + ": resolve agrees with the rule (R8)", bad.length === 0, { wrong: bad.length, first: bad.slice(0, 6) });
  var nonNull = BATCH.filter(function (h) { return refResolve(BATCH_FROM, h) !== null; }).length;
  ok("the batch has both kinds (at least 40 paths and 30 nulls)", nonNull >= 40 && BATCH.length - nonNull >= 30, { paths: nonNull, nulls: BATCH.length - nonNull });
  var nl = (await settle(LD.get(BOOK, BATCH_FROM))).v || {}, wantL = [], seenL = {};
  BATCH.forEach(function (h, i) {
    var p = refResolve(BATCH_FROM, h);
    if (p === null || p === BATCH_FROM || seenL[p]) return;
    seenL[p] = 1; wantL.push(["L" + i, p]);
  });
  var gotL = (nl.links || []).map(function (l) { return [l.title, l.path]; });
  ok("the same 150 as an article's links: listed by the rule (R9), in order, each once", eq(gotL, wantL.slice(0, 400)), { got: gotL.length, want: wantL.length,
    first: (function () { for (var i = 0; i < Math.max(gotL.length, wantL.length); i++) if (!eq(gotL[i], wantL[i])) return { at: i, got: gotL[i], want: wantL[i] }; return null; })() });

  ok("nothing went to the network: only libraryLocal.fetchText was asked", netCalls.length === 0, netCalls);
  ok("no error in the window", errs.length === 0, errs);
  console.log("library_doc: " + (passes + fails) + " checks, " + passes + " passed");
  console.log(fails ? fails + " LIBRARY DOC FAILURES (" + passes + " passed)" : "ALL LIBRARY DOC CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("CRASH", e && e.stack || e); process.exit(1); });
