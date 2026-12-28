// review_pdf_told_1269.js -- the review of the order of 2026-12-27: the PDF tile's Read aloud says first that a page has letters
// Lantern cannot read (PDF_TOLD, PDF_VIEW), and "exact" is said only of pages that are (TEXT_READER_VIEW, TEXT_READER_CHAT).
// Rows of a reviewer who did not write the code, with what is true decided first; set c tries 1.24.68's last cuts in PDF_TEXT and
// TEXT_READER_DOCS. A row whose verdict is a letter is wrong today, under that finding of FINDINGS.md: mended, give it "RIGHT".
// Usage: node tests/review_pdf_told_1269.js [inner source] [--list]   (or LANTERN_INNER=...)
"use strict";
var fs = require("fs"), path = require("path"), B = require("./doors_boot.js"), args = process.argv.slice(2), LIST = args.indexOf("--list") >= 0;
var DIR = path.join(__dirname, "fixtures", "review_1269_pdf_told"), KNOWN = {"E":1,"I":4,"J":1}, RIGHT = 125;
var FILE = args.filter(function (a) { return a.slice(0, 2) !== "--"; })[0] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
// a PDF of plain pages: {} is a letter shown whose name the file does not give; a page "" has no words
// (map: {u, w}: the file's map says that letter is u, UTF-16 in hex, w wide; forms: the page draws its text as a form so many times)
function pdf(pages, map, forms) {
  var o = [], n = pages.length;
  o[1] = "<</Type/Catalog/Pages 2 0 R>>"; o[2] = "<</Type/Pages/Kids[" + pages.map(function (p, i) { return 10 + 2 * i + " 0 R"; }).join(" ") + "]/Count " + n + ">>";
  o[3] = "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>";
  o[4] = "<</Type/Font/Subtype/Type0/BaseFont/ABCDEF+Sans/Encoding/Identity-H/DescendantFonts[<</Subtype/CIDFontType2/BaseFont/A/DW 550" + (map ? "/W[24[" + map.w + "]]" : "") + ">>]" + (map ? "/ToUnicode 5 0 R" : "") + ">>";
  if (map) { var cm = "/CIDInit /ProcSet findresource begin 12 dict begin begincmap\n1 begincodespacerange <0000> <FFFF> endcodespacerange\n1 beginbfchar\n<0018> <" + map.u + ">\nendbfchar\nendcmap end end"; o[5] = "<</Length " + cm.length + ">>\nstream\n" + cm + "\nendstream"; }
  pages.forEach(function (p, i) {
    var s = p ? "BT 12 TL 50 780 Td " + p.split("\n").map(function (l) {
      return l.split("{}").map(function (x) { return "/F1 8 Tf (" + x.replace(/[\\()]/g, "\\$&") + ") Tj"; }).join(" /F2 8 Tf <0018> Tj ") + " T*";
    }).join("\n") + " ET" : "";
    if (forms) {   // each drawing a form of its own ("own": with a font written out in it; "same": one form over and over)
      var FN = "/Font<</F1 3 0 R/F2 4 0 R>>", N = forms.n, all = "", at0 = 12;
      for (var f = 0; f < (forms.kind === "same" ? 1 : N); f++) o[at0 + f] = "<</Type/XObject/Subtype/Form/BBox[0 0 600 800]/Resources<<" + (forms.kind === "own" ? "/Font<</F1 3 0 R/F2 " + o[4] + ">>" : FN) + ">>/Length " + s.length + ">>\nstream\n" + s + "\nendstream";
      for (f = 0, s = ""; f < N; f++) { s += "/X" + (forms.kind === "same" ? 0 : f) + " Do\n"; if (f < 1 || forms.kind !== "same") all += "/X" + f + " " + (at0 + f) + " 0 R"; }
      o[10] = "<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]/Contents 11 0 R/Resources<</XObject<<" + all + ">>>>>>"; o[11] = "<</Length " + s.length + ">>\nstream\n" + s + "\nendstream"; return;
    }
    o[10 + 2 * i] = "<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]/Contents " + (11 + 2 * i) + " 0 R/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>>>";
    o[11 + 2 * i] = "<</Length " + Buffer.from(s, "latin1").length + ">>\nstream\n" + s + "\nendstream";
  });
  var t = "%PDF-1.5\n", x = "xref\n0 1\n0000000000 65535 f \n";
  o.forEach(function (b, k) { x += k + " 1\n" + ("0000000000" + Buffer.from(t, "latin1").length).slice(-10) + " 00000 n \n"; t += k + " 0 obj\n" + b + "\nendobj\n"; });
  var at = t.length;
  return Buffer.from(t + x + "trailer\n<</Size " + o.length + "/Root 1 0 R>>\nstartxref\n" + at + "\n%%EOF\n", "latin1");
}
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function runner(X) {
  var w = X.w, L = X.L, real = L.pdf.pageText, told = L.pdf.told, host = null, said = [], cancels = 0, voices = [], subs = [], picture = "FROM THE PICTURE";
  w.DecompressionStream = global.DecompressionStream;
  L.pdf.pageImage = function () { return Promise.resolve(null); };
  L.pdf.pageDraw = function () { return Promise.resolve(w.document.createElement("canvas")); };
  L.textReader.read = function () { return Promise.resolve({ text: picture, conf: 0.5, blocks: [] }); };
  L.sheetMusic = undefined;
  var V = { d: { name: "Zira", lang: "en-US", localService: true }, f: { name: "Ola", lang: "nb-NO", localService: true }, l: { name: "Lantern", lang: "en", lantern: 1 } };
  var synth = { getVoices: function () { return voices; }, speak: function (u) { said.push(u); }, cancel: function () { cancels++; }, pause: function () {}, resume: function () {},
    addEventListener: function (k, f) { if (k === "voiceschanged") subs.push(f); }, removeEventListener: function (k, f) { subs = subs.filter(function (g) { return g !== f; }); } };
  var Utter = function (t) { this.text = t; };
  function bytes(p) { return new w.Uint8Array(pdf(p)); }
  function btn(re) { return [].filter.call(host.querySelectorAll("button"), function (b) { return re.test(b.textContent); })[0]; }
  async function speak(r) {
    L.pdf.pageText = real; voices = [V.d]; subs = []; w.speechSynthesis = synth; w.SpeechSynthesisUtterance = Utter; if (told) L.pdf.told = told;
    if (host) host.parentNode.removeChild(host);
    host = w.document.createElement("div"); w.document.body.appendChild(host);
    L.pdfView.pending = { bytes: bytes(r.pages), name: "x.pdf" }; L.apps.pdf.mount(host);
    for (var k = 0; k < 200 && !/\d+ pages?\./.test(host.textContent); k++) await wait(30);
    await wait(120); said = []; cancels = 0;
    var api = L.pdfView.api, st;
    function b() { return btn(/^(Read aloud|Stop reading)$/); }
    for (var i = 0; i < r.ops.length; i++) {
      var o = r.ops[i], a = o[1];
      if (o[0] === "go") { api.go(a - 1); await wait(20); }
      if (o[0] === "press") { b().click(); await wait(120); }
      if (o[0] === "tap") b() && b().click();
      if (o[0] === "wait") await wait(a);
      if (o[0] === "end") { said[said.length - 1].onend(); await wait(20); }
      if (o[0] === "button") { btn(new RegExp(a)).click(); await wait(o[2] || 300); }
      if (o[0] === "reopen") { await api.reopen(bytes(a), "x.pdf", { undo: true }); await wait(100); }
      if (o[0] === "voices") { voices = a.map(function (v) { return V[v]; }); if (voices.length) { subs.slice().forEach(function (f) { f({}); }); if (synth.onvoiceschanged) synth.onvoiceschanged({}); } }
      if (o[0] === "nosynth") { delete w.speechSynthesis; w.speechSynthesis = undefined; }
      if (o[0] === "notold") delete L.pdf.told;
      if (o[0] === "slow") L.pdf.pageText = (function (ms) { return function () { var g = arguments; return wait(ms).then(function () { return real.apply(L.pdf, g); }); }; })(a);
      if (o[0] === "stub") L.pdf.pageText = (function (s) { return function () { var q = { boxes: [] }; for (var k in s) if (s[k] !== "missing") q[k] = s[k] === "NaN" ? NaN : s[k]; return Promise.resolve(q); }; })(a);
    }
    st = host.textContent;
    var res = { said: said.map(function (u) { return u.text; }), label: b() ? b().textContent : null, cancels: cancels, status: st.slice(0, 4000), more: said.map(function (u) { var q = {}; for (var k in u) if (k !== "text" && typeof u[k] !== "function") q[k] = u[k] && u[k].name || u[k]; return q; }) };
    if (b() && b().textContent === "Stop reading") b().click();
    L.pdf.pageText = real; w.speechSynthesis = synth; if (told) L.pdf.told = told;
    return res;
  }
  // the tile as a person has it: a page's words changed in its box, Keep my corrections tapped
  async function tile(r) {
    if (told) L.pdf.told = told; picture = "FROM THE PICTURE";
    var h = w.document.createElement("div"), u = bytes(r.pages); w.document.body.appendChild(h);
    L.textReader.pending = [{ name: "x.pdf", type: "application/pdf", arrayBuffer: function () { return Promise.resolve(u.buffer); } }];
    L.apps.reader.mount(h);
    for (var k = 0; k < 200 && !/Done: /.test(h.textContent); k++) await wait(30);
    function heads() { return [].map.call(h.querySelectorAll(".tr-page h3"), function (e) { return e.textContent.replace(/^Page \d+ \u00b7 /, ""); }); }
    var res = { before: heads() }, p = h.querySelectorAll(".tr-page")[r.keep[0] - 1];
    if (r.keep[1]) p.querySelector("textarea").value = r.keep[1];
    [].filter.call(p.querySelectorAll("button"), function (b) { return b.textContent === "Keep my corrections"; })[0].click();
    await wait(50); res.after = heads(); h.parentNode.removeChild(h); return res;
  }
  // Chat's card, then Read the rest: what is said
  async function rest(r) {
    if (told) L.pdf.told = told; picture = "FROM THE PICTURE";
    var u = bytes(r.pages), nodes = [], notes = [], api = { status: function () {}, note: function (t) { notes.push(String(t)); }, node: function (e) { nodes.push(e); } };
    await L.textReader.chatAttach(api, [{ name: "x.pdf", type: "application/pdf", arrayBuffer: function () { return Promise.resolve(u.buffer); } }]);
    [].filter.call(nodes[0].querySelectorAll("button"), function (b) { return b.textContent === "Read the rest"; })[0].click();
    for (var k = 0; k < 100 && !notes.length; k++) await wait(30);
    return { card: nodes[0].firstChild.textContent, note: notes[0] };
  }
  async function page(r) {
    var p = await L.pdf.open(new w.Uint8Array(pdf(r.pages, r.map, r.forms))), get = p.doc.get, n = 0, t0 = Date.now();
    p.doc.get = function (k) { if (k === 5) n++; return get.apply(this, arguments); };
    var t = await real(p, 0); return { text: t.text, nameless: t.nameless, maps: n, ms: Date.now() - t0 };
  }
  async function read(r) {
    picture = r.pic || "FROM THE PICTURE";
    if (r.notold) delete L.pdf.told;
    var TR = L.textReader, D = TR.docs, u = bytes(r.pages), f = [{ name: "x.pdf", type: "application/pdf", arrayBuffer: function () { return Promise.resolve(u.buffer); } }], k, nodes = [], notes = [];
    var api = { status: function () {}, note: function (t) { notes.push(String(t)); }, node: function (e) { nodes.push(e); } };
    var d = await D.open(f, { per: r.per || 10 });
    for (k = 0; k < (r.only || D.sections(d).length); k++) await D.readSection(d, k);
    (r.fix || []).forEach(function (x) { D.correct(d, x[0] - 1, x[1]); });
    var heads = d.pages.map(function (p, i) { return TR.view.page(d, i, {}).querySelector("h3").textContent.replace(/^Page \d+ \u00b7 /, ""); });
    await TR.chatAttach(api, f); var first = nodes.length && nodes[0].firstChild ? nodes[0].firstChild.textContent : "no card: " + notes.join("; ");
    (r.fix || []).forEach(function (x) { if (TR.attached.pages[x[0] - 1]) D.correct(TR.attached, x[0] - 1, x[1]); });
    nodes = []; L.chatTools.filter(function (t) { return t && /Give Chat a page/.test(t.title || ""); })[0].init(api);
    var res = { heads: heads, first: first, card: nodes.length && nodes[0].firstChild ? nodes[0].firstChild.textContent : "no card: " + notes.join("; "), whole: nodes.length ? nodes[0].textContent : "", text: D.text(d) };
    if (told) L.pdf.told = told;
    if (r.ask) res.passages = D.passages(d, r.ask, r.max || 3).map(function (p) { return p.text; });
    return res;
  }
  return function (r) {
    if (r.run === "line") return L.pdf.told ? L.pdf.told.line.apply(null, r.args) : "none";
    if (r.run === "on") return L.pdf.told ? L.pdf.told.on(r.text) : "none";
    return { speak: speak, read: read, tile: tile, rest: rest, page: page }[r.run](r);
  };
}

function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function good(r, g) {
  var e = r.expected, re;
  if (r.run === "speak") return same([g.said, g.label, g.cancels], [e.said, e.label, e.cancels]) && (!r.status || g.status.replace(/\u2019/g, "'").indexOf(r.status) >= 0);
  if (r.run === "page") return g.nameless > 0 === e.lost && g.maps <= e.maps;
  if (r.pass) { re = new RegExp(r.pass); return g.passages.length > 0 && g.passages[r.any ? "some" : "every"](function (p) { return re.test(p); }); }
  if (r.run === "read") return same([g.heads, g.card, g.text], [e.heads, e.card, e.text]) && (!!r.fix || g.first === e.card);
  return same(g, e);
}
async function main() {
  var X = await B.boot(FILE), run = runner(X), rows = JSON.parse(fs.readFileSync(path.join(DIR, "inputs.json"), "utf8")).rows, right = 0, known = {}, fail = 0, i, r, g, ok;
  for (i = 0; i < rows.length; i++) {
    r = rows[i];
    try { g = await run(r); ok = good(r, g); } catch (e) { g = "stops: " + (e && e.message); ok = false; }
    if (LIST) console.log(JSON.stringify([r.id, ok, r.verdict, r.name]));
    if (ok && r.verdict === "RIGHT") right++;
    else if (!ok && r.verdict !== "RIGHT") known[r.verdict] = (known[r.verdict] || 0) + 1;
    else { fail++; console.log((ok ? "FAIL (mended: finding " + r.verdict + ", give it RIGHT) " : "FAIL ") + r.id + " " + r.name + " | " + JSON.stringify(g).slice(0, 400)); }
  }
  if (X.errs.length) { fail++; console.log("FAIL errors in the page: " + X.errs.join("; ")); }
  Object.keys(KNOWN).forEach(function (k) { if (known[k] !== KNOWN[k]) { fail++; console.log("FAIL finding " + k + ": " + (known[k] || 0) + " rows wrong, " + KNOWN[k] + " expected"); } });
  if (right !== RIGHT) { fail++; console.log("FAIL " + right + " right rows, " + RIGHT + " expected"); }
  console.log(rows.length + " rows: " + right + " right, known wrong " + JSON.stringify(known));
  if (!fail) console.log("ALL REVIEW PDF TOLD 1269 CHECKS PASS");
  process.exit(fail ? 1 : 0);
}
main().catch(function (e) { console.log("FAIL the test stopped: " + (e && e.stack)); process.exit(1); });
