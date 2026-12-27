// review2_pdf_told_1268.js -- the second review of what Lantern tells of a PDF page with letters its file does not name (1.24.68):
// PDFs of a reviewer who did not write the code, each with what a person sees on its page. A page that lacks a shown letter
// must have nameless above 0 (MISSED), a whole one 0 (OVER), no page's text may move from 1.24.67's (MOVED: "text" is
// 1.24.67's, or the mended one where two forms shared a font's name); LOOK and find word for word (DOOR); Text Reader's
// text (READER); every passage Chat is given of such a page has the line (UNSAID); a font used by many forms is read a
// few times, not once a drawing (SLOW, counted, not timed). Rows wrong today are in known.json under their finding.
// Usage: node tests/review2_pdf_told_1268.js [inner source] [--list]   (or LANTERN_INNER=...)
"use strict";
var fs = require("fs"), path = require("path"), zlib = require("zlib"), B = require("./doors_boot.js");
var DIR = path.join(__dirname, "fixtures", "review2_1268_pdf_told"), args = process.argv.slice(2), LIST = args.indexOf("--list") >= 0;
var FILE = args.filter(function (a) { return a.slice(0, 2) !== "--"; })[0] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
var LINE = /Page \d+ of \d+ has letters Lantern cannot read: the text below may lack a word or a number\./;
var out = [], docs = {};
function plain(s) { return String(s || "").normalize("NFKC").replace(/\u2212|\u2010|\u00ad/g, "-").replace(/\uf0b7/g, "\u2022").replace(/\u03bc/g, "\u00b5").replace(/[\s\u200b\ufeff]/g, ""); }
function whole(text, see) {
  var t = plain(text), s = plain(see), k = {};
  s.split("").forEach(function (c) { k[c] = (k[c] || 0) + 1; });
  return Object.keys(k).every(function (c) { return t.split(c).length - 1 >= k[c]; });
}
function bytes(X, b) { return new X.w.Uint8Array(zlib.gunzipSync(Buffer.from(b, "base64"))); }
async function reader(X, id) {
  var D = X.L.textReader.docs, u = bytes(X, docs[id]), d = await D.open([{ name: id + ".pdf", type: "application/pdf", arrayBuffer: function () { return Promise.resolve(u.buffer); } }], { per: 2 });
  for (var k = 0; k < D.sections(d).length; k++) await D.readSection(d, k);
  return d;
}
var RUN = {
  page: async function (X, r) {
    var t = await X.L.pdf.pageText(await X.L.pdf.open(bytes(X, r.pdf)), 0), n = t.nameless, has = whole(t.text, r.see), g = { text: t.text, nameless: n };
    g.grade = typeof n !== "number" || n < 0 || n !== Math.floor(n) ? "NO COUNT" : t.text !== r.text ? "MOVED" : !n && !(r.kind === "whole" && has) ? "MISSED" : n && has && r.kind === "whole" ? "OVER" : "RIGHT";
    return g;
  },
  door: async function (X, r) {
    var pdf = await X.L.pdf.open(bytes(X, docs[r.doc])), v = [].slice.call(await X.L.aiDoorPdf.door.look({ pdf: pdf, name: "a.pdf" }, r.look));
    return { text: v.join("\n"), grade: JSON.stringify(v) === JSON.stringify(r.reply) ? "RIGHT" : "DOOR" };
  },
  reader: async function (X, r) { var t = X.L.textReader.docs.text(await reader(X, r.doc)); return { text: t, grade: t === r.text ? "RIGHT" : "READER" }; },
  // what Chat hands a model, and shows a person, of a page that lacks a letter
  passage: async function (X, r) {
    var ps = X.L.textReader.docs.passages(await reader(X, r.doc), r.ask, r.max || 3), bad = ps.filter(function (p) { return !LINE.test(p.text); });
    return { text: bad.length + " of " + ps.length + " passages without the line", grade: ps.length && !bad.length ? "RIGHT" : "UNSAID" };
  },
  speed: async function (X, r) {
    var pdf = await X.L.pdf.open(bytes(X, r.pdf)), get = pdf.doc.get, n = 0;
    pdf.doc.get = function (k) { if (k === r.map) n++; return get.apply(this, arguments); };
    var t = await X.L.pdf.pageText(pdf, 0);
    return { text: "the font's map was asked for " + n + " times", grade: t.text.length > 100 && n <= 4 ? "RIGHT" : "SLOW" };
  }
};
async function main() {
  var X = await B.boot(FILE), box = JSON.parse(fs.readFileSync(path.join(DIR, "inputs.json"), "utf8")), known = {}, n = {}, right = 0, mended = 0, still = 0, fail = 0, i, r, g, k;
  X.w.DecompressionStream = global.DecompressionStream; docs = box.docs;
  X.L.pdf.pageImage = function () { return Promise.resolve(null); };
  X.L.pdf.pageDraw = function () { return Promise.resolve({ width: 100, height: 100 }); };
  X.L.textReader.read = function () { return Promise.resolve({ text: "FROM THE PICTURE", conf: 0.5, blocks: [] }); };
  JSON.parse(fs.readFileSync(path.join(DIR, "known.json"), "utf8")).rows.forEach(function (x) { known[x.id] = x; });
  for (i = 0; i < box.rows.length; i++) {
    r = box.rows[i];
    try { g = await RUN[r.run](X, r); } catch (e) { g = { text: "(stops) " + (e && e.message), grade: "STOPS" }; }
    k = known[r.id]; n[g.grade] = (n[g.grade] || 0) + 1;
    if (LIST) out.push(JSON.stringify([r.id, g.grade, g.nameless, g.text]));
    if (g.grade === "RIGHT") { right++; if (k) { mended++; out.push("mended: " + r.id + " (" + k.finding + "): take it out of known.json"); } }
    else if (k && k.grade === g.grade) still++;
    else { fail++; out.push("FAIL " + r.id + " " + g.grade + " | " + (r.name || r.look || r.doc) + " | " + JSON.stringify(g.text).slice(0, 300)); }
  }
  out.push(box.rows.length + " rows: " + right + " right, " + still + " known wrong, " + fail + " wrong and not known, " + mended + " known ones now right " + JSON.stringify(n));
  return fail;
}
main().catch(function (e) { out.push("FAIL the test stopped: " + (e && e.stack)); return 1; }).then(function (fail) {
  process.exitCode = fail ? 1 : 0;
  process.stdout.write(out.join("\n") + "\n" + (fail ? "" : "ALL REVIEW2 PDF_TOLD 1268 CHECKS PASS\n"), function () { process.exit(process.exitCode); });
});
