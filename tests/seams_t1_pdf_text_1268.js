// seams_t1_pdf_text_1268.js -- order t1 (agent/orders/2026-12-26-seams): PDF_TEXT says when a page holds letters it cannot
// name (nameless). Nothing else moves.
// by the ruling of 2026-12-26, round 2: ownLetters is what 1.24.67 gave, nameless or not, and Text Reader keeps the page's own words, with a
// line above them that says letters are missing.
// Usage: node tests/seams_t1_pdf_text_1268.js [inner source]
//        node tests/seams_t1_pdf_text_1268.js <inner source of 1.24.67> record    writes the hashes of what must not move
"use strict";
var RECORD = process.argv[3] === "record"; process.argv.length = Math.min(process.argv.length, 3);
var fs = require("fs"), path = require("path"), crypto = require("crypto"), K = require("./voice_kit_1267.js"), pass = 0, fail = 0;
var FIXTURE = path.join(__dirname, "fixtures", "seams_t1_hashes_1267.json");
function check(name, ok, info) { if (ok) { pass++; console.log("ok   " + name); } else { fail++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + JSON.stringify(info).slice(0, 400))); } }
var MODS = K.all.filter(function (n) { return /^PDF_/.test(n) && n !== "PDF_VIEW"; }).concat(["TEXT_READER_DOCS"]);
var p = K.page(MODS, { before: function (w) { ["DecompressionStream", "Blob", "Response", "ReadableStream", "TextDecoder", "TextEncoder"].forEach(function (k) { if (global[k]) w[k] = global[k]; }); }, then: "window.Lantern.apps={};window.Lantern.register=function(i,a){window.Lantern.apps[i]=a;};window.Lantern.textReader={image:{},read:function(){return Promise.resolve({text:\"FROM THE PICTURE\",conf:0.9,unsure:0});}};" });
var L = p.L;
function bytes(s) { return new p.w.Uint8Array(typeof s === "string" ? Buffer.from(s, "latin1") : s); }
function sha(s) { return crypto.createHash("sha256").update(s).digest("hex").slice(0, 16); }
// ---- a PDF of one page. parts: "text" (every letter known, F1), {hidden: "5"} (F2, a font that does not name its letters),
// {raw: "..."} (the content stream as written). o: map {"5": "0005"} or "all": F2 gets a ToUnicode map (those letters renamed
// in it); off: a layer that is off (MC0); form: a form /Fm holding that content
function code(ch) { return ("000" + (ch.charCodeAt(0) - 29).toString(16)).slice(-4); }
function hex4(ch) { return ("000" + ch.charCodeAt(0).toString(16)).slice(-4); }
function show(x) { return typeof x === "string" ? "/F1 12 Tf (" + x + ") Tj" : "/F2 12 Tf <" + x.hidden.split("").map(code).join("") + "> Tj"; }
function stream(c, dict) { return "<<" + (dict || "") + "/Length " + c.length + ">>\nstream\n" + c + "\nendstream"; }
function pdf(parts, o) {
  o = o || {};
  var c = o.content !== undefined ? o.content : parts.length === 0 ? "" : "BT /F1 12 Tf 50 700 Td " + parts.map(function (x) { return x.raw !== undefined ? x.raw : show(x); }).join(" ") + " ET";
  var res = "/Font<</F1 5 0 R/F2 6 0 R/F3 10 0 R>>/XObject<</Fm 9 0 R>>/Properties<</MC0 8 0 R>>", map = null, i, t = "%PDF-1.4\n", at = [], x;
  if (o.map) {
    var lines = [];
    for (i = 32; i < 127; i++) { var ch = String.fromCharCode(i); lines.push("<" + code(ch) + "> <" + (o.map[ch] !== undefined ? o.map[ch] : hex4(ch)) + ">"); }
    map = "1 begincodespacerange <0000> <FFFF> endcodespacerange\n" + lines.length + " beginbfchar\n" + lines.join("\n") + "\nendbfchar";
  }
  var objs = ["<</Type/Catalog/Pages 2 0 R/OCProperties<</OCGs[8 0 R]/D<</OFF[8 0 R]>>>>>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]/Contents 4 0 R/Resources<<" + res + ">>>>", stream(c), "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>",
    "<</Type/Font/Subtype/Type0/BaseFont/ABCDEF+Sans/Encoding/Identity-H/DescendantFonts[7 0 R]" + (map ? "/ToUnicode 11 0 R" : "") + ">>",
    "<</Type/Font/Subtype/CIDFontType2/BaseFont/ABCDEF+Sans/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/DW 550>>", "<</Type/OCG/Name(Off)>>",
    stream(o.form || "", "/Type/XObject/Subtype/Form/BBox[0 0 600 800]/Resources<<" + "/Font<</F1 5 0 R/F2 6 0 R>>>>"),
    // a font whose dictionary cannot be read
    "<</Type/Font/Subtype/Type1/BaseFont/Broken/Encoding<</Differences 5>>>>", stream(map || "")];
  objs.forEach(function (b, k) { at.push(t.length); t += (k + 1) + " 0 obj\n" + b + "\nendobj\n"; }); x = t.length;
  return t + "xref\n0 " + (objs.length + 1) + "\n0000000000 65535 f \n" + at.map(function (n) { return ("000000000" + n).slice(-10) + " 00000 n \n"; }).join("") + "trailer\n<</Size " + (objs.length + 1) + "/Root 1 0 R>>\nstartxref\n" + x + "\n%%EOF\n";
}
async function page1(s) { return L.pdf.pageText(await L.pdf.open(bytes(s)), 0); }
function five(o) { return pdf(["Shake the bottle well before use. Give the child ", { hidden: "5" }, " mL, no more. Keep it cool."], o); }
function lid(o) { return pdf(["Shake the bottle well before use. Do ", { hidden: "not" }, " open the lid. Keep it cool."], o); }
// text and ownLetters as 1.24.67 gives them (taken from the untouched page)
var T = {
  five: "Shake the bottle well before use. Give the child mL, no more. Keep it cool.",
  five5: "Shake the bottle well before use. Give the child \u0005 mL, no more. Keep it cool.",
  lid: "Shake the bottle well before use. Do open the lid. Keep it cool.",
  named: "Shake the bottle well before use. Give the child 5 mL, no more. Keep it cool."
};
function own(t) { return t.replace(/\s/g, "").length; }
async function main() {
  if (!RECORD) {
    var r, i;
    var BROKEN = [["the 5 in a font the file does not name", five(), 1, 61], ["\u201cnot\u201d in a font the file does not name", lid(), 3, 52], ["a map that names the 5 as U+0005", five({ map: { "5": "0005" } }), 1, 62], ["a map that names the 5 as U+0000", five({ map: { "5": "0000" } }), 1, 62]];   // the last: ownLetters as 1.24.67 gave, by the ruling of 2026-12-26, round 2
    var SAME = [T.five, T.lid, null, null];
    for (i = 0; i < BROKEN.length; i++) {
      r = await page1(BROKEN[i][1]);
      check(BROKEN[i][0] + ": nameless " + BROKEN[i][2], r.nameless === BROKEN[i][2], r.nameless === undefined ? "no field" : r.nameless);
      check(BROKEN[i][0] + ": ownLetters " + BROKEN[i][3] + " as 1.24.67", r.ownLetters === BROKEN[i][3], r.ownLetters);
      check(BROKEN[i][0] + ": no U+FFFD in the text", r.text.indexOf("\ufffd") < 0 && r.text.length > 30, r.text);
      if (SAME[i]) check("not moving: " + BROKEN[i][0] + ": the text is 1.24.67's", r.text === SAME[i], r.text);
      else check("not moving: " + BROKEN[i][0] + ": the text is 1.24.67's", sha(r.text) === sha(i === 2 ? HASH.u5 : HASH.u0), r.text);
    }
    for (i = 0x0e; i <= 0x9f; i += 1) {
      if (i !== 0x0e && i !== 0x1f && i !== 0x7f && i !== 0x80 && i !== 0x9f) continue;
      var h = ("000" + i.toString(16)).slice(-4); r = await page1(five({ map: { "5": h } }));
      check("a map that names the 5 as U+" + h.toUpperCase() + ": nameless 1, ownLetters 62", r.nameless === 1 && r.ownLetters === 62, [r.nameless, r.ownLetters]);
    }
    r = await page1(five({ map: {} }));
    check("every letter named: nameless 0", r.nameless === 0, r.nameless === undefined ? "no field" : r.nameless);
    check("not moving: every letter named: text and ownLetters as 1.24.67", r.text === T.named && r.ownLetters === own(T.named), [r.text, r.ownLetters]);
    var WS = [["tab", "0009"], ["new line", "000a"], ["U+000B", "000b"], ["form feed", "000c"], ["carriage return", "000d"]];
    for (i = 0; i < WS.length; i++) {
      r = await page1(five({ map: { "5": WS[i][1] } }));
      check("a letter named as " + WS[i][0] + ": nameless 0", r.nameless === 0, r.nameless === undefined ? "no field" : r.nameless);
      check("not moving: a letter named as " + WS[i][0] + ": text and ownLetters as 1.24.67", r.text === T.five && r.ownLetters === own(T.five), [r.text, r.ownLetters]);
    }
    var words = "Shake the bottle well before use. Keep it cool and dry.";
    r = await page1(pdf([words, { raw: "/OC /MC0 BDC " + show({ hidden: "5" }) + " EMC" }]));
    check("a code with no letter in a layer that is off: nameless 0", r.nameless === 0, r.nameless === undefined ? "no field" : r.nameless);
    check("not moving: ...and text and ownLetters as 1.24.67", r.text === words && r.ownLetters === own(words), [r.text, r.ownLetters]);
    r = await page1(pdf([words, { raw: "ET /Fm Do BT" }], { form: "BT /F2 12 Tf 50 600 Td <" + code("5") + code("6") + "> Tj ET" }));
    check("codes with no letter in a form the page draws: nameless 2, ownLetters 45", r.nameless === 2 && r.ownLetters === 45, [r.nameless, r.ownLetters]);
    r = await page1(pdf([words, { raw: "ET /Fm Do BT" }], { form: "BT /F1 12 Tf 50 600 Td (In the form) Tj ET" }));
    check("not moving: the words of a form the page draws are read", r.text.indexOf("In the form") >= 0 && r.ownLetters === own(words) + 9, [r.text, r.ownLetters]);
    r = await page1(pdf([words, { raw: "/F3 12 Tf (xyz) Tj" }]));
    check("a string in a font that could not be read: each byte counts (3), ownLetters 45", r.nameless === 3 && r.ownLetters === 45, [r.nameless, r.ownLetters]);
    r = await page1(pdf([], {}));
    check("a blank page: nameless 0", r.nameless === 0, r.nameless === undefined ? "no field" : r.nameless);
    r = await page1(pdf([], { content: "BT 50 700 Td (ab) Tj /F1 12 Tf (" + words + ") Tj ET" }));
    check("a string shown before any Tf counts nothing: nameless 0", r.nameless === 0, r.nameless === undefined ? "no field" : r.nameless);
    check("not moving: ...and text and ownLetters as 1.24.67", r.text === words && r.ownLetters === own(words), [r.text, r.ownLetters]);
    // ---- Text Reader: the broken page keeps its own words under the line (by the ruling of 2026-12-26, round 2), the well-made one its own alone
    var drawn = 0;
    L.pdf.pageImage = function () { return Promise.resolve(null); }; L.pdf.pageDraw = function () { drawn++; return Promise.resolve({ width: 100, height: 100 }); };
    async function section(s) { var d = { kind: "pdf", per: 10, pdf: await L.pdf.open(bytes(s)), pages: [{ n: 1 }], files: [] }; await L.textReader.docs.readSection(d, 0); return d.pages[0]; }
    var g = await section(five());
    var LINE = "Page 1 of 1 has letters Lantern cannot read: the text below may lack a word or a number.\n";
    check("Text Reader, the broken page: its own words under the line", g.text === LINE + T.five && g.own === true, { text: g.text, own: g.own, error: g.error });
    g = await section(five({ map: { "5": "0005" } }));
    check("Text Reader, the 5 named U+0005: its own words under the line", g.text === LINE + T.five5 && g.own === true, { text: g.text, own: g.own, error: g.error });
    g = await section(five({ map: {} }));
    check("not moving: Text Reader, the well-made page: its own words", g.own === true && g.text === T.named, { text: g.text, own: g.own, error: g.error });
  }
  await corpus();
}
var HASH = { u5: T.five5, u0: T.five5.replace("\u0005", "\u0000") };
// ---- over every PDF under tests/ that opens without a password: text, lines, items, notes and boxes as in 1.24.67
function files(dir) { return fs.readdirSync(dir, { withFileTypes: true }).reduce(function (a, e) { var f = path.join(dir, e.name); return a.concat(e.isDirectory() ? files(f) : /\.pdf$/i.test(e.name) ? [f] : []); }, []).sort(); }
function soon(x, ms) { var t; return Promise.race([x, new Promise(function (ok, no) { t = setTimeout(function () { no(new Error("never ends")); }, ms); })]).finally(function () { clearTimeout(t); }); }
async function hashes(file) {
  var pdfdoc, out = [], i;
  try { pdfdoc = await soon(L.pdf.open(bytes(fs.readFileSync(file))), 20000); } catch (e) { return null; }
  for (i = 0; i < pdfdoc.count; i++) {
    try { var r = await soon(L.pdf.pageText(pdfdoc, i), 20000); out.push(sha(JSON.stringify([r.text, r.lines, r.items, r.notes, r.boxes]))); } catch (e) { out.push("error"); }
  }
  return out;
}
async function corpus() {
  var was = RECORD ? {} : JSON.parse(fs.readFileSync(FIXTURE, "utf8")).files, names = RECORD ? files(__dirname).map(function (f) { return path.relative(__dirname, f).split(path.sep).join("/"); }) : Object.keys(was), bad = [], pages = 0, i, h;
  for (i = 0; i < names.length; i++) {
    h = await hashes(path.join(__dirname, names[i]));
    if (RECORD) { if (h) { was[names[i]] = h; pages += h.length; } continue; }
    pages += was[names[i]].length;
    if (JSON.stringify(h) !== JSON.stringify(was[names[i]])) bad.push(names[i]);
  }
  if (RECORD) { fs.writeFileSync(FIXTURE, JSON.stringify({ made: "text, lines, items, notes, boxes of every page, by 1.24.67", files: was }, null, 0).replace(/\],/g, "],\n") + "\n"); console.log("recorded " + Object.keys(was).length + " files, " + pages + " pages"); return; }
  check("not moving: " + names.length + " PDFs under tests/, " + pages + " pages: text, lines, items, notes and boxes as in 1.24.67", !bad.length && names.length > 250, bad.slice(0, 5));
}
main().catch(function (e) { check("the test ran to its end", false, String(e && e.stack)); }).then(function () {
  process.exitCode = fail ? 1 : 0;
  process.stdout.write(RECORD ? "" : pass + " pass, " + fail + " fail\n" + (fail ? "" : "ALL SEAMS T1 PDF TEXT 1268 CHECKS PASS\n"), function () { process.exit(process.exitCode); });
});
