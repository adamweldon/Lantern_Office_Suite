// review_pdf_nameless_1268.js -- the review of PDF_TEXT's count nameless and of the sentence AI_DOOR_PDF says of it: PDFs of a
// reviewer who did not write them, each with what a person sees on its page. A page whose text lacks a shown letter must
// have nameless above 0 (MISSED), a whole one 0 (OVER), and no page's text may move (MOVED); every wording of LOOK gives
// the reply on record (DOOR); Text Reader must show what the page says (LOST: jsdom, with the picture's words as Chromium
// read them). Rows wrong today are in known.json under their finding in FINDINGS.md.
// Usage: node tests/review_pdf_nameless_1268.js [inner source] [--list]   (or LANTERN_INNER=...)
"use strict";
var fs = require("fs"), path = require("path"), zlib = require("zlib"), B = require("./doors_boot.js");
var DIR = path.join(__dirname, "fixtures", "review_1268_pdf_nameless"), args = process.argv.slice(2), LIST = args.indexOf("--list") >= 0, WRITE = args.indexOf("--write") >= 0;
var FILE = args.filter(function (a) { return a.slice(0, 2) !== "--"; })[0] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
var TEXTS = ["Contents. Pump manual.", "Give the child mL now.", "", "", "Do open the lid."], NAMELESS = [0, 1, 3, 0, 2];
var out = [];
function say(s) { out.push(s); }
function squeeze(s) { return String(s || "").normalize("NFKC").replace(/[\s\u00ad]+/g, ""); }
function bytes(X, r) { return new X.w.Uint8Array(zlib.gunzipSync(Buffer.from(r.pdf, "base64"))); }
var RUN = {
  page: async function (X, r) {
    var t = await X.L.pdf.pageText(await X.L.pdf.open(bytes(X, r)), r.page), n = t.nameless, whole = squeeze(t.text) === squeeze(r.shown), g = { text: t.text, nameless: n, own: t.ownLetters };
    if (typeof n !== "number" || n < 0 || n !== Math.floor(n)) g.grade = "NO COUNT";
    else if (r.want === "missing" ? !n && !whole : !whole && !n) g.grade = "MISSED";
    else if (n && r.want === "whole") g.grade = "OVER";
    else g.grade = r.reads !== undefined && t.text !== r.reads && !whole && !n ? "MOVED" : "RIGHT";
    return g;
  },
  door: async function (X, r) {
    var v = await look(X, r.look), g = { text: v.join("\n") };
    g.grade = g.text === r.reply.join("\n") ? "RIGHT" : "DOOR";
    return g;
  },
  find: async function (X, r) { var g = { text: (await look(X, r.look)).join("\n") }; g.grade = /letters Lantern cannot read/.test(g.text) ? "RIGHT" : "UNSAID"; return g; },
  // Text Reader's own loop, with stand-ins for the two pictures: the page drawn whole reads as Chromium read it, the
  // page's pictures alone (a logo, a photo) have no words
  reader: async function (X, r) {
    var P = X.L.pdf, TR = X.L.textReader, was = [P.pageImage, P.pageDraw, TR.read], pdf = await P.open(bytes(X, r)), logo = /_(?:logo|fig)$/.test(r.id), doc, t;
    P.pageImage = function () { return Promise.resolve(logo ? { width: 1000, height: 1300, words: "" } : null); };
    P.pageDraw = function () { return Promise.resolve({ width: 1500, height: 1900, words: r.ocr }); };
    TR.read = function (c) { return Promise.resolve({ text: c.words, conf: 0.9, unsure: 0 }); };
    doc = { kind: "pdf", pdf: pdf, per: 5, title: "a", pages: [{ n: 1, text: "", conf: 0, done: false }] };
    try { await TR.docs.readSection(doc, 0, {}); } finally { P.pageImage = was[0]; P.pageDraw = was[1]; TR.read = was[2]; }
    t = doc.pages[0].text;
    // by the ruling of 2026-12-26, round 2: a page with letters that have no name keeps its own words, with the line saying so directly above
    // them; a page with none has its own words and no line. A row with "told" is one whose words lack a shown letter:
    // it is RIGHT when the line is there (TOLD)
    var own = await P.pageText(pdf, 0), all = r.holds.every(function (h) { return t.replace(/\s+/g, " ").indexOf(h) >= 0; });
    var line = own.nameless > 0 ? "Page 1 of " + pdf.count + " has letters Lantern cannot read: the text below may lack a word or a number.\n" : "";
    return { text: t, grade: t === line + own.text && (all || line && r.told) ? "RIGHT" : "LOST" };
  }
};
async function look(X, what) {
  var th = { pdf: { count: 5, pages: TEXTS.map(function () { return { rotate: 0 }; }) }, name: "a.pdf", api: { textOf: function (i) { return Promise.resolve({ text: TEXTS[i], nameless: NAMELESS[i] }); } } };
  return [].slice.call(await X.L.aiDoorPdf.door.look(th, what));
}
async function main() {
  var X = await B.boot(FILE), box = JSON.parse(fs.readFileSync(path.join(DIR, "inputs.json"), "utf8")), known = {}, n = {}, right = 0, mended = 0, still = 0, fail = 0, i, r, g, k;
  X.w.DecompressionStream = global.DecompressionStream;
  if (!WRITE) JSON.parse(fs.readFileSync(path.join(DIR, "known.json"), "utf8")).rows.forEach(function (x) { known[x.id] = x; });
  for (i = 0; i < box.rows.length; i++) {
    r = box.rows[i];
    try { g = await RUN[r.run](X, r); } catch (e) { g = { text: "(stops) " + (e && e.message), grade: "STOPS" }; }
    k = known[r.id]; n[g.grade] = (n[g.grade] || 0) + 1;
    if (WRITE) { if (r.run === "page") { r.reads = g.text; r.got = { nameless: g.nameless, ownLetters: g.own }; } else if (r.run !== "door") r.got = g.text; r.grade = g.grade; }
    if (LIST) say(g.grade + "  " + r.set + "  " + r.id + "  " + JSON.stringify(g.text).slice(0, 160) + (g.nameless === undefined ? "" : "  nameless " + g.nameless));
    if (g.grade === "RIGHT") { right++; if (k) mended++; }
    else if (k && k.grade === g.grade) still++;
    else { fail++; if (!WRITE) say("FAIL " + r.id + "  " + g.grade + "  " + JSON.stringify(g).slice(0, 400)); }
  }
  if (WRITE) fs.writeFileSync(path.join(DIR, "inputs.json"), JSON.stringify(box, null, 0).replace(/\},\{"id"/g, "},\n{\"id\"") + "\n");
  say(JSON.stringify(n)); say(right + " right (" + mended + " of them mended since), " + still + " known wrong today, " + fail + " fail");
  if (!fail) say("ALL REVIEW PDF_NAMELESS 1268 CHECKS PASS");
  return fail;
}
main().catch(function (e) { say("FAIL the test stopped: " + (e && e.stack)); return 1; }).then(function (fail) {
  process.exitCode = fail ? 1 : 0;
  process.stdout.write(out.join("\n") + "\n", function () { process.exit(process.exitCode); });
});
