// seams_t3_reader_line_1268.js -- order t3 (agent/orders/2026-12-26-round2): where Text Reader makes a document from a
// PDF and a page's nameless is above 0, a line of its own directly above that page's own words says so. TEXT_READER_DOCS.
// The line goes with the text into Writer, and because it holds a figure Lantern's own voice refuses the whole of it.
// Usage: node tests/seams_t3_reader_line_1268.js [inner source]   (or LANTERN_INNER=...)
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto"), J = require("jsdom"), pass = 0, fail = 0;
var FILE = process.argv[2] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
function check(n, ok, i) { if (ok) { pass++; console.log("ok   " + n); } else { fail++; console.log("FAIL " + n + "   got: " + JSON.stringify(i === undefined ? null : i).slice(0, 500)); } }
function page() {
  var vc = new J.VirtualConsole(), w = new J.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc }).window;
  w.scrollTo = w.alert = function () {}; w.confirm = function () { return true; }; w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  ["DecompressionStream", "Blob", "Response", "ReadableStream", "TextDecoder", "TextEncoder"].forEach(function (k) { w[k] = global[k]; });
  w.fetch = function () { return Promise.reject(new TypeError("offline")); };
  w.spoken = []; var V = [{ name: "Lantern", lang: "en-US", lantern: "stand-in" }];
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.speechSynthesis = { getVoices: function () { return V; }, speak: function (u) { w.spoken.push(u); }, cancel: function () {}, addEventListener: function () {} };
  w.eval(fs.readFileSync(FILE, "utf8").match(/<script>\n([\s\S]*?)\n<\/script>/)[1]);
  w.Lantern.pdf.pageImage = function () { return Promise.resolve(null); };
  w.Lantern.pdf.pageDraw = function () { return Promise.resolve({ width: 100, height: 100 }); };
  w.Lantern.textReader.read = function () { return Promise.resolve({ text: "FROM THE PICTURE", conf: 0.5, blocks: [] }); };
  return w;
}
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function soon(x, ms) { var t; return Promise.race([x, new Promise(function (a, no) { t = setTimeout(function () { no(new Error("never ends")); }, ms); })]).finally(function () { clearTimeout(t); }); }
function warn(k, n) { return "Page " + k + " of " + n + " has letters Lantern cannot read: the text below may lack a word or a number."; }
function sha(s) { return crypto.createHash("sha256").update(s).digest("hex").slice(0, 16); }

// ---- every PDF of tests/fixtures/seams_t1_hashes_1267.json: what PDF_TEXT gives is still 1.24.67's (by the hashes), and
// what Text Reader makes of a page of words is that text, alone or, where nameless is above 0, under the line
async function corpus() {
  var was = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "seams_t1_hashes_1267.json"), "utf8")).files, names = Object.keys(was);
  var w = page(), D = w.Lantern.textReader.docs, P = w.Lantern.pdf, moved = [], wrong = [], opened = 0, own = 0, told = 0, i, k, d, r, p, want;
  for (i = 0; i < names.length; i++) {
    var buf = fs.readFileSync(path.join(__dirname, names[i]));
    var file = { name: path.basename(names[i]), type: "application/pdf", arrayBuffer: function () { return Promise.resolve(new w.Uint8Array(buf).buffer); } };
    try { d = await soon(D.open([file], { per: 1000, askPassword: function () { return null; } }), 20000); await soon(D.readSection(d, 0), 40000); } catch (e) { wrong.push([names[i], String(e && e.message)]); continue; }
    opened++;
    for (k = 0; k < d.pages.length; k++) {
      p = d.pages[k];
      try { r = await soon(P.pageText(d.pdf, k), 20000); } catch (e) { if (was[names[i]][k] !== "error") moved.push(names[i] + " p" + (k + 1)); continue; }
      if (sha(JSON.stringify([r.text, r.lines, r.items, r.notes, r.boxes])) !== was[names[i]][k]) moved.push(names[i] + " p" + (k + 1));
      if (!p.own) { if (p.text.indexOf("has letters Lantern cannot read") >= 0) wrong.push([names[i], k + 1, "a line on a page read from its picture"]); continue; }
      own++; want = r.nameless > 0 ? warn(k + 1, d.pages.length) + "\n" + r.text : r.text; if (r.nameless > 0) told++;
      if (p.text !== want) wrong.push([names[i], k + 1, p.text.slice(0, 160)]);
    }
  }
  check("not moving: " + opened + " PDFs under tests/: what PDF_TEXT gives of every page is 1.24.67's", !moved.length && opened > 250, [opened, moved.slice(0, 5)]);
  check("every page of words is PDF_TEXT's text, under the line only where nameless is above 0 (" + own + " pages, " + told + " with the line)", !wrong.length && own > 250, [own, wrong.slice(0, 5)]);
  w.close();
}
async function doc(w, results) {
  var L = w.Lantern; L.pdf.pageText = function (p, i) { return Promise.resolve(results[i]); };
  L.pdf.open = function () { return Promise.resolve({ title: "", count: results.length, pages: results.map(function () { return { w: 600, h: 800, rotate: 0 }; }) }); };
  var d = await L.textReader.docs.open([{ name: "dose.pdf", type: "application/pdf" }], { per: 2 });
  for (var k = 0; k * 2 < results.length; k++) await L.textReader.docs.readSection(d, k); return d;
}
var T = "Shake the bottle well before use. Give the child mL, no more.", U = "Keep it cool and dry, and out of the reach of children.", M = "First line of this page is here\n\nSecond part of it";
function pg(t, k, o) { return { text: t, ownLetters: o === undefined ? t.replace(/\s/g, "").length : o, nameless: k, notes: [] }; }

async function standIns() {
  var nw = page();
  var rs = [pg(U, 0), pg(T, 1), pg(M, 7), pg("", 4, 0), pg("short", 3), pg(U, undefined), pg(U, -1), pg(U, "3"), pg(U, NaN), pg(U, null), pg(U, true), pg(T, 2)];
  delete rs[5].nameless;
  var d = await doc(nw, rs), g = d.pages.map(function (p) { return p.text; });
  check("page 2 of 12: the line, one new line, the words", g[1] === warn(2, 12) + "\n" + T && d.pages[1].own === true && d.pages[1].conf === 1, g[1]);
  check("page 3: the line above, the blank line in the words kept", g[2] === warn(3, 12) + "\n" + M, g[2]);
  check("page 12 (another section): k and n right", g[11] === warn(12, 12) + "\n" + T, g[11]);
  check("pages 4 and 5, read from the picture (ownLetters 0 and 5) with nameless 4 and 3: no line", g[3] === "FROM THE PICTURE" && g[4] === "FROM THE PICTURE", [g[3], g[4]]);
  check("nameless 0, missing, -1, \"3\", NaN, null, true: the words alone", [0, 5, 6, 7, 8, 9, 10].every(function (i) { return g[i] === U; }), g);
  await nw.Lantern.textReader.docs.readSection(d, 0); await nw.Lantern.textReader.docs.readSection(d, 1);
  var all = nw.Lantern.textReader.docs.text(d);
  check("read again: each line once, 3 in the whole text", all.split("has letters Lantern cannot read").length === 4, all);
  check("text(doc): the page mark, the line, the words", all.indexOf("--- page 2 ---\n" + warn(2, 12) + "\n" + T + "\n\n--- page 3 ---") > 0, all.slice(0, 400));
  d = await doc(nw, [{ text: T, nameless: 1, notes: [] }]);
  check("a pageText with no ownLetters field: Page 1 of 1, once", d.pages[0].text === warn(1, 1) + "\n" + T, d.pages[0].text);
  var ps = nw.Lantern.textReader.docs.passages(d, "how much for the child", 3);
  check("Chat's passage holds the line before the words", ps.length === 1 && ps[0].text === warn(1, 1) + " " + T, ps);
  nw.close();
}
// ---- the tile, Open in Writer, Read aloud
async function writer(rs) {
  var w = page(), D = w.document; await doc(w, rs); w.location.hash = "reader"; w.dispatchEvent(new w.Event("hashchange")); await wait(50);
  w.Lantern.textReader.pending = [{ name: "dose.pdf", type: "application/pdf" }]; w.location.hash = "home"; w.dispatchEvent(new w.Event("hashchange")); await wait(50); w.location.hash = "reader"; w.dispatchEvent(new w.Event("hashchange")); await wait(400);
  function btn(t) { return [].slice.call(D.querySelectorAll("button")).filter(function (b) { return (b.textContent || "").indexOf(t) >= 0; })[0]; }
  var o = { w: w, box: [].slice.call(D.querySelectorAll("textarea.tr-text")).map(function (t) { return t.value; }) };
  btn("Open in Writer").click(); await wait(300);
  var l = w.Lantern.writerDocs.list(); o.html = w.Lantern.writerDocs.get(l[l.length - 1].id).html;
  var ra = btn("Read aloud"); if (ra) { ra.click(); await wait(50); var b = btn("\u25b6 Read"); if (b) { b.click(); await wait(50); } }
  o.near = w.spoken.length && w.spoken[0].near ? w.spoken[0].near.list : null; return o;
}
async function voice() {
  var A = await writer([pg(T, 1)]), RA = A.w.Lantern.resonance; RA.wake();
  check("the tile's box shows the line and the words", A.box[0] === warn(1, 1) + "\n" + T, A.box);
  check("Open in Writer: the document", A.html === "<p>" + warn(1, 1) + "<br>" + T + "</p>", A.html);
  check("Read aloud gives the voice a whole with the line in it, once", !!A.near && A.near.join("").split(warn(1, 1)).length === 2 && A.near.join("").indexOf(T) >= 0, A.near);
  check("R.refuses(that whole) is the voice's sentence for a figure", !!A.near && !!RA.floorLine && RA.refuses(A.near) === RA.floorLine, A.near && RA.refuses(A.near));
  var fl = A.near && RA.floor(A.near); check("R.floor: only that sentence is said, no word of the page", !!fl && fl.length === 1 && fl[0].say.length === 1 && fl[0].say[0] === RA.floorLine && fl[0].clear === "", fl);
  var said = A.near && RA.floorNext({}, { text: T, near: A.w.spoken[0].near }).say;
  check("R.floorNext for the dose sentence, near that whole: the refusal alone", JSON.stringify(said) === JSON.stringify([RA.floorLine]), said);
  A.w.close();
  var B = await writer([pg(T, 0)]);
  check("control: the same page with nameless 0: no line in Writer, and R.refuses gives \"\" (the line is what refuses it)", B.html === "<p>" + T + "</p>" && !!B.near && (B.w.Lantern.resonance.wake(), B.w.Lantern.resonance.refuses(B.near) === ""), [B.html, B.near]);
  B.w.close();
  var C = await writer([pg(U, 0), pg(T, 1)]);
  check("two pages: the line under the heading of its own page only", C.html === "<h3>Page 1</h3><p>" + U + "</p><h3>Page 2</h3><p>" + warn(2, 2) + "<br>" + T + "</p>", C.html);
  C.w.close();
}
(async function () { await standIns(); await voice(); await corpus(); })().catch(function (e) { check("the test ran to its end", false, String(e && e.stack)); }).then(function () {
  process.exitCode = fail ? 1 : 0;
  process.stdout.write(pass + " pass, " + fail + " fail\n" + (fail ? "" : "ALL SEAMS T3 READER LINE 1268 CHECKS PASS\n"), function () { process.exit(process.exitCode); });
});
