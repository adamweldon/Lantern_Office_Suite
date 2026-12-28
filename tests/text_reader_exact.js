// text_reader_exact.js -- order v2 (2026-12-27, F6), written before any module code: Text Reader's page heading and Chat's card
// say "exact" only of pages that are (TEXT_READER_VIEW, TEXT_READER_CHAT). Checks 15 to 20, and 27, of
// agent/orders/2026-12-27-pdf/CHECKS.md. The PDFs are review2_1268_pdf_told's.
// Usage: node tests/text_reader_exact.js [inner source] [reader|whole ...]   (no part named: both; or LANTERN_INNER=...)
//   reader: Lantern.pdf.told is this test's own stand-in (PDF_TOLD is another order's)   whole: the page's own PDF_TOLD
"use strict";
var fs = require("fs"), path = require("path"), zlib = require("zlib"), crypto = require("crypto"), B = require("./doors_boot.js");
var args = process.argv.slice(2), PARTS = args.filter(function (a) { return a === "reader" || a === "whole"; });
var FILE = args.filter(function (a) { return a !== "reader" && a !== "whole"; })[0] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
var docs = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1268_pdf_told", "inputs.json"), "utf8")).docs;
// what Chat sends for a question about three on 1.24.68 (the md5 of the provider's answer; recorded once, never again)
var CHAT_SENDS = "975476987a00dcc5f2b31a71515e0275";
var passed = 0, failed = 0;
function ok(name, good, info) {
  if (good) { passed++; console.log("ok   " + name); }
  else { failed++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + String(JSON.stringify(info)).slice(0, 600))); }
}
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
var SENTENCE = /^Page \d+ of \d+ has letters Lantern cannot read: the text below may lack a word or a number\.(\s|$)/;
var STAND = { line: function (k, n) { return "Page " + k + " of " + n + " has letters Lantern cannot read: the text below may lack a word or a number."; },
  on: function (t) { return typeof t === "string" && SENTENCE.test(t); } };
function card(n) { return "Lantern read " + n[0] + " of " + n[0] + " page" + (n[0] === 1 ? "" : "s") + " of \u201c" + n[1] + "\u201d" + n[2] + "."; }
async function main() {
  var X = await B.boot(FILE), w = X.w, L = X.L;
  w.DecompressionStream = global.DecompressionStream;
  L.pdf.pageImage = function () { return Promise.resolve(null); };
  L.pdf.pageDraw = function () { return Promise.resolve({ width: 100, height: 100 }); };
  L.textReader.read = function () { return Promise.resolve({ text: "FROM THE PICTURE", conf: 0.5, blocks: [] }); };
  L.sheetMusic = undefined;
  var TR = L.textReader, D = TR.docs, real = L.pdf.told;
  function file(id) {
    var u = new w.Uint8Array(zlib.gunzipSync(Buffer.from(docs[id], "base64")));
    return { name: id + ".pdf", type: "application/pdf", arrayBuffer: function () { return Promise.resolve(u.buffer); } };
  }
  async function read(id) { var d = await D.open([file(id)], { per: 10 }); await D.readSection(d, 0); return d; }
  function heading(d, i) { try { return TR.view.page(d, i, {}).querySelector("h3").textContent; } catch (e) { return "THROW " + e.message; } }
  function headings(d) { return d.pages.map(function (p, i) { return heading(d, i); }); }
  function words(t) { return String(t).split("\n").filter(function (l) { return !SENTENCE.test(l); }).join("\n"); }
  // Chat's card, by the two ways Chat comes by one
  var nodes = [], notes = [], api = { status: function () {}, note: function (t) { notes.push(String(t)); }, node: function (el) { nodes.push(el); } };
  function firstLine() { return nodes.length && nodes[0].firstChild ? nodes[0].firstChild.textContent : "no card " + notes.join("; "); }
  async function attach(id) { nodes.length = 0; notes.length = 0; await TR.chatAttach(api, [file(id)]); return firstLine(); }
  function again() {
    var tool = L.chatTools.filter(function (t) { return t && /Give Chat a page/.test(t.title || ""); })[0];
    nodes.length = 0; tool.init(api); return firstLine();
  }
  var H = ["Page 1 \u00b7 its own words (exact)", "Page 2 \u00b7 its own words", "Page 3 \u00b7 its own words (exact)"];
  var THREE = card([3, "three", " (3 with their own words; 1 of them has letters Lantern cannot read)"]);
  var KG = card([6, "kg", " (6 with their own words; 2 of them have letters Lantern cannot read)"]);
  var WHOLE = card([2, "whole", " (2 with their own words, exact)"]);

  async function rows(tag) {
    // 15
    var d = await read("three"), h = headings(d);
    ok("15" + tag + " three: page 2 is \"its own words\", pages 1 and 3 \"(exact)\"", same(h, H), h);
    var pic = await read("pic");
    ok("15b" + tag + " (holds) pic, read from its picture: the heading is unchanged", heading(pic, 0) === "50% sure", heading(pic, 0));
    // 16
    D.correct(d, 1, words(d.pages[1].text));
    ok("16" + tag + " the line deleted and kept: page 2 is still \"its own words\"", heading(d, 1) === H[1], heading(d, 1));
    D.correct(d, 0, words(d.pages[0].text) + " now");
    ok("16b" + tag + " a corrected page 1 is \"its own words\"", heading(d, 0) === "Page 1 \u00b7 its own words" && heading(d, 2) === H[2], headings(d));
    // 18
    var c = await attach("three");
    ok("18" + tag + " Chat's card of three: 1 of them has letters Lantern cannot read", c === THREE, c);
    D.correct(TR.attached, 1, words(TR.attached.pages[1].text));
    c = again();
    ok("18b" + tag + " the line deleted and kept: the card says neither \"exact\" nor the letters", c === card([3, "three", " (3 with their own words)"]), c);
    c = await attach("kg");
    ok("18c" + tag + " Chat's card of kg: 2 of them have letters Lantern cannot read", c === KG, c);
    c = await attach("whole");
    ok("18d" + tag + " (holds) Chat's card of whole: (2 with their own words, exact)", c === WHOLE, c);
    D.correct(TR.attached, 0, TR.attached.pages[0].text + " now");
    c = again();
    ok("18e" + tag + " whole after a correction: (2 with their own words)", c === card([2, "whole", " (2 with their own words)"]), c);
  }

  if (!PARTS.length || PARTS.indexOf("reader") >= 0) {
    L.pdf.told = STAND;
    await rows("");
    // the rule is PDF_TOLD's, looked up when used: a stand-in that tells every page is obeyed
    var d = await read("whole");
    L.pdf.told = { line: STAND.line, on: function () { return true; } };
    var h = headings(d), c = await attach("whole");
    ok("18f told.on is asked when a page is headed and the card made (a stand-in that says yes to every page)",
      same(h, ["Page 1 \u00b7 its own words", "Page 2 \u00b7 its own words"]) && c === card([2, "whole", " (2 with their own words; 2 of them have letters Lantern cannot read)"]), [h, c]);
    L.pdf.told = STAND;
    // 17
    function odd(p) { var q = { n: 1, done: true, text: "", conf: 0.73, own: false }, k; for (k in p) q[k] = p[k]; return heading({ pages: [q, q], per: 10, title: "x", kind: "text" }, 0); }
    var got = [odd({ empty: true, own: false }), odd({ error: "boom" }), odd({ text: "a" }), odd({ text: "a", read: { turned: 90 } }), odd({ text: "a", read: { slant: true } }), odd({ text: "a", corrected: true })];
    var want = ["no picture or words on this page", "could not be read: boom", "73% sure", "73% sure \u00b7 turned 90\u00b0", "73% sure \u00b7 italic", "73% sure"].map(function (s) { return "Page 1 \u00b7 " + s; });
    ok("17 (holds) empty, error, picture, turned, italic and corrected picture pages are headed as before", same(got, want), got);
    // 19
    await attach("three");
    var prov = L.chatContext.filter(function (x) { return x && x.id === "textReader"; })[0];
    var sent = await prov.provide("What should I do with the bottle before use?", [], {});
    var sum = crypto.createHash("md5").update(JSON.stringify([sent && sent.prompt, sent && sent.sources, sent && sent.note, sent && sent.detail, sent && sent.label])).digest("hex");
    ok("19 (holds) what Chat sends for a question about three is as on 1.24.68", sum === CHAT_SENDS, sum);
    // 20
    delete L.pdf.told;
    var t = await read("three"), c2 = await attach("three");
    ok("20 (holds) without Lantern.pdf.told: no error, page 2 reads \"(exact)\" and the card as before",
      heading(t, 1) === "Page 2 \u00b7 its own words (exact)" && c2 === card([3, "three", " (3 with their own words, exact)"]) && !X.errs.length, [heading(t, 1), c2, X.errs]);
    D.correct(t, 0, t.pages[0].text + " now");
    ok("20b without Lantern.pdf.told a corrected page is still not \"exact\"", heading(t, 0) === "Page 1 \u00b7 its own words", heading(t, 0));
    L.pdf.told = real;
  }
  if (!PARTS.length || PARTS.indexOf("whole") >= 0) {
    L.pdf.told = real;
    ok("27 the page has its own Lantern.pdf.told (PDF_TOLD)", !!real && typeof real.on === "function" && typeof real.line === "function", real ? Object.keys(real) : "Lantern.pdf.told is missing (no PDF_TOLD)");
    await rows(" (whole)");
  }
  console.log(passed + " passed, " + failed + " failed");
  if (!failed) console.log("ALL TEXT READER EXACT CHECKS PASS");
  process.exit(failed ? 1 : 0);
}
main().catch(function (e) { console.log("FAIL the test stopped: " + (e && e.message)); process.exit(1); });
