// pdf_told_speak.js -- order v1 (2026-12-27, F4), written before any module code: the PDF tile's Read aloud says first that a
// page has letters Lantern cannot read (PDF_TOLD, PDF_VIEW). Checks 1 to 14 of agent/orders/2026-12-27-pdf/CHECKS.md.
// The tile is mounted in jsdom with a stand-in device voice; the PDFs are review2_1268_pdf_told's.
// Usage: node tests/pdf_told_speak.js [inner source]   (or LANTERN_INNER=...)
"use strict";
var fs = require("fs"), path = require("path"), zlib = require("zlib"), B = require("./doors_boot.js");
var FILE = process.argv[2] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
var docs = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1268_pdf_told", "inputs.json"), "utf8")).docs;
var passed = 0, failed = 0;
function ok(name, good, info) {
  if (good) { passed++; console.log("ok   " + name); }
  else { failed++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + String(JSON.stringify(info)).slice(0, 500))); }
}
// written out here, not taken from the page
function LINE(k, n) { return "Page " + k + " of " + n + " has letters Lantern cannot read: the text below may lack a word or a number."; }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function flat(t) { return String(t).replace(/\s+/g, " ").trim(); }
async function main() {
  var X = await B.boot(FILE), w = X.w, L = X.L;
  w.DecompressionStream = global.DecompressionStream;
  L.pdf.pageImage = function () { return Promise.resolve(null); };
  L.pdf.pageDraw = function () { return Promise.resolve(w.document.createElement("canvas")); };
  L.textReader.read = function () { return Promise.resolve({ text: "FROM THE PICTURE", conf: 0.5, blocks: [] }); };
  function bytes(id) { return new w.Uint8Array(zlib.gunzipSync(Buffer.from(docs[id], "base64"))); }
  var realPageText = L.pdf.pageText;
  // the page's words as Read aloud takes them: pageText's, white space run together
  async function words(id, i) { return flat((await realPageText(await L.pdf.open(bytes(id)), i)).text); }

  // the stand-in voice: what is handed over is kept
  var said = [], cancels = 0, voices = [{ name: "Zira", lang: "en-US", localService: true }];
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.speechSynthesis = { getVoices: function () { return voices; }, speak: function (u) { said.push(u); }, cancel: function () { cancels++; }, addEventListener: function () {}, removeEventListener: function () {}, pause: function () {}, resume: function () {} };

  // ---- told (1 to 3)
  var told = L.pdf.told;
  function call(f, args) { try { return told && typeof told[f] === "function" ? told[f].apply(told, args) : "no Lantern.pdf.told." + f; } catch (e) { return "THROW " + e.message; } }
  var t1 = [[2, 3], [1, 1], [12, 200]].filter(function (a) { return call("line", a) !== LINE(a[0], a[1]); });
  ok("1 Lantern.pdf.told.line(k, n) is the sentence, with no line break", !!told && !t1.length, told ? [t1, call("line", [2, 3])] : "Lantern.pdf.told is missing (no PDF_TOLD)");
  var yes = [LINE(1, 1), LINE(2, 3) + "\nwords", LINE(2, 3) + " words"];
  var no = ["", undefined, null, 5, {}, "words", "words\n" + LINE(2, 3), LINE(2, 3).slice(0, -1), "Page two of 3 has letters Lantern cannot read: the text below may lack a word or a number.", LINE(2, 3) + "x"];
  var t2 = yes.filter(function (x) { return call("on", [x]) !== true; }).concat(no.filter(function (x) { return call("on", [x]) !== false; }));
  ok("2 told.on: true when a text begins with the sentence, else false", !!told && !t2.length, told ? t2 : "Lantern.pdf.told is missing");
  var d = await L.textReader.docs.open([{ name: "three.pdf", type: "application/pdf", arrayBuffer: (function (u) { return function () { return Promise.resolve(u.buffer); }; })(bytes("three")) }], { per: 10 });
  await L.textReader.docs.readSection(d, 0);
  var reader = String(d.pages[1].text).split("\n")[0];
  var door = [].slice.call(await L.aiDoorPdf.door.look({ pdf: await L.pdf.open(bytes("three")), name: "a.pdf" }, "page 2"))[0];
  ok("3 the three places say one sentence: told.line(2, 3), Text Reader's first line, the door's first line", call("line", [2, 3]) === reader && reader === door && door === LINE(2, 3), [call("line", [2, 3]), reader, door]);

  // ---- tile (4 to 14)
  var host = null, api = null;
  async function open(id) {
    if (said.length && said[said.length - 1].onend) said[said.length - 1].onend();
    if (host) host.parentNode.removeChild(host);
    host = w.document.createElement("div"); w.document.body.appendChild(host);
    L.pdfView.pending = { bytes: bytes(id), name: id + ".pdf" };
    L.apps.pdf.mount(host);
    for (var k = 0; k < 100 && !/\d+ pages?\./.test(host.textContent); k++) await wait(50);
    api = L.pdfView.api;
    await wait(250);
    said.length = 0;
  }
  function button(re) { return [].filter.call(host.querySelectorAll("button"), function (b) { return re.test(b.textContent); })[0]; }
  function say() { return button(/^(Read aloud|Stop reading)$/); }
  async function press(i) { if (i !== null) api.go(i); say().click(); await wait(150); }
  async function one(i) {
    said.length = 0; await press(i);
    var got = said.map(function (u) { return u.text; });
    if (say().textContent === "Stop reading") { if (said.length && said[said.length - 1].onend) said[said.length - 1].onend(); else say().click(); }
    return got;
  }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  await open("three");
  var page2 = await words("three", 1);
  api.go(1); said.length = 0; say().click(); await wait(150);
  var got = said.map(function (u) { return u.text; }), label = say().textContent;
  ok("4 three, page 2: one utterance, the line, a space, the page's words", same(got, [LINE(2, 3) + " " + page2]) && label === "Stop reading", [got, label]);
  ok("7 the line is in the utterance once", got.length === 1 && got[0].split("has letters Lantern cannot read").length === 2, got);
  // 9: Stop
  var c0 = cancels; say().click(); await wait(100);
  var stopped = [cancels - c0, said.length, say().textContent];
  said.length = 0; api.go(1); say().click(); await wait(150);
  var again = said.map(function (u) { return u.text; });
  if (said[0] && said[0].onend) said[0].onend();
  ok("9 Stop cancels once and hands over nothing; a third press hands line and words over again; onend puts the button back",
    same(stopped, [1, 1, "Read aloud"]) && same(again, [LINE(2, 3) + " " + page2]) && say().textContent === "Read aloud", [stopped, again, say().textContent]);

  var bad = [], i, g;
  for (i of [0, 2]) { g = await one(i); if (!same(g, [await words("three", i)])) bad.push(["three", i + 1, g]); }
  await open("whole");
  for (i of [0, 1]) { g = await one(i); if (!same(g, [await words("whole", i)])) bad.push(["whole", i + 1, g]); }
  ok("5 (holds) pages with every letter: the page's words alone, letter for letter", !bad.length, bad);

  await open("pic");
  var pg = await one(0);
  ok("6 pic: the line with 1 of 1, then \"Dose mL\"", same(pg, [LINE(1, 1) + " Dose mL"]), pg);
  await open("kg");
  bad = [];
  var hold = [];
  for (i = 0; i < 6; i++) {
    g = await one(i);
    var t = await words("kg", i);
    if (i === 0 || i === 4) { if (!same(g, [LINE(i + 1, 6) + " " + t])) bad.push([i + 1, g]); }
    else if (!same(g, [t])) hold.push([i + 1, g]);
  }
  ok("6b kg pages 1 and 5: the line with 1 of 6 and 5 of 6", !bad.length, bad);
  ok("6c (holds) kg pages 2, 3, 4 and 6: without the line", !hold.length, hold);

  // 8: the page asked for, when the person scrolls while its text is fetched
  await open("three");
  L.pdf.pageText = function () { var a = arguments; return wait(200).then(function () { return realPageText.apply(L.pdf, a); }); };
  said.length = 0; api.go(1); say().click(); await wait(50); api.go(2); await wait(600);
  got = said.map(function (u) { return u.text; });
  L.pdf.pageText = realPageText;
  ok("8 scrolled while the words are fetched: the words and the number in the line are both page 2's", same(got, [LINE(2, 3) + " " + page2]), got);

  // 10: a nameless that is not a number above 0
  bad = [];
  var odd = [undefined, null, -1, NaN, "3", true, 0];
  for (i = 0; i < odd.length; i++) {
    await open("three");
    L.pdf.pageText = (function (v) { return function () { return Promise.resolve({ text: "Keep it  cool.", boxes: [], nameless: v }); }; })(odd[i]);
    g = await one(1);
    L.pdf.pageText = realPageText;
    if (!same(g, ["Keep it cool."])) bad.push([String(odd[i]), g]);
  }
  ok("10 (holds) nameless missing, -1, NaN, \"3\", true or 0: the words alone", !bad.length, bad);

  // 11: Lantern's own voice reads no PDF page
  voices = [{ name: "Lantern", lang: "en", lantern: 1 }];
  await open("three");
  bad = [];
  for (i of [0, 1]) { g = await one(i); if (g.length || host.textContent.indexOf("Lantern's own voice does not read PDF pages:") < 0) bad.push([i + 1, g]); }
  ok("11 (holds) Lantern's own voice first in the list: nothing handed over, and it is said why", !bad.length, bad);
  voices = [{ name: "Zira", lang: "en-US", localService: true }];

  // 12: no words
  await open("three");
  L.pdf.pageText = function () { return Promise.resolve({ text: "", boxes: [], nameless: 4 }); };
  g = await one(1);
  L.pdf.pageText = realPageText;
  ok("12 (holds) a page with no text and nameless 4: nothing handed over", !g.length && host.textContent.indexOf("This page has no words to read") >= 0, g);

  // 13: textOf and find hold the page's own words only
  await open("three");
  var own = flat((await api.textOf(1)).text);
  var box = [].filter.call(host.querySelectorAll("input"), function (x) { return x.type !== "file" && x.type !== "number"; });
  var find = button(/^Find$/), inp = [].filter.call(box, function (x) { return /find/i.test((x.placeholder || "") + " " + (x.getAttribute("aria-label") || "")); })[0];
  var status = "no find box";
  if (find && inp) { inp.value = "Lantern"; find.click(); await wait(500); status = host.textContent.indexOf("Not found.") >= 0 ? "Not found." : "something was found"; }
  ok("13 (holds) textOf(1) is the page's own text with no line; find for \"Lantern\" says Not found.", own === page2 && status === "Not found.", [own, status]);

  // 14: without PDF_TOLD
  var keep = L.pdf.told; delete L.pdf.told;
  await open("three");
  g = await one(1);
  L.pdf.told = keep;
  ok("14 (holds) Lantern.pdf.told deleted: page 2 is read as before, no error", same(g, [page2]) && !X.errs.length, [g, X.errs]);

  console.log(passed + " passed, " + failed + " failed");
  if (!failed) console.log("ALL PDF TOLD SPEAK CHECKS PASS");
  process.exit(failed ? 1 : 0);
}
main().catch(function (e) { console.log("FAIL the test stopped: " + (e && e.message)); process.exit(1); });
