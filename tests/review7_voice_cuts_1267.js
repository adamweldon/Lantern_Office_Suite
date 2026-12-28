// review7_voice_cuts_1267.js -- the seventh review of Lantern's voice (1.24.67): the last cuts. PDF, Video, the engine's signs,
// shapes and subtitles, the microphone of a hidden page, Read aloud and Talk. By a reviewer who did not write what is tested;
// see FINDINGS.md in tests/fixtures/review7_1267_voice_cuts. Rows marked "browser" there were run in Chromium and are not replayed.
//   node tests/review7_voice_cuts_1267.js [inner source]          (review7_voice_cuts_1267.js <inner source> list: every row's grade)
// A row passes when it is RIGHT, or when known.json names it and it is still wrong the same way. No sound is made: what reaches
// R.synthesize is kept as words. Microphone, sound card, device voices and the model are stand-ins.
"use strict";
var fs = require("fs"), path = require("path"), LIST = process.argv[3] === "list"; process.argv.length = Math.min(process.argv.length, 3);
var M = require("./review3_voice_lib.js"), K = M.K, X = require("./review6_voice_whole_1267.js"), DIR = path.join(__dirname, "fixtures", "review7_1267_voice_cuts"), wait = K.wait, until = K.until;
var OFFPDF = "Lantern's own voice does not read PDF pages: a PDF's text can lack what the page shows. Read it on the screen.";
var OFFVIDEO = "Speak the captions is switched off: an import can lose words, and Lantern cannot tell imported captions from typed ones. Check imported captions against their file.";
var HIDDEN = "The microphone was turned off: this page was hidden.", GAP = "A number is missing in a line here: see the screen.";
var DEV = [["Anna", "de-DE"], ["Zira", "en-US"]];
function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
// ---- a PDF of one page: text in a font with its letters known, {hidden: text} in one whose letters the file does not name
function pdf(a) {
  var c = "BT /F1 12 Tf 50 700 Td " + a.map(function (x) { return typeof x === "string" ? "/F1 12 Tf (" + x + ") Tj" : "/F2 12 Tf <" + x.hidden.split("").map(function (y) { return ("000" + (y.charCodeAt(0) - 29).toString(16)).slice(-4); }).join("") + "> Tj"; }).join(" ") + " ET", t = "%PDF-1.4\n", at = [], x;
  var o = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>", "<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]/Contents 4 0 R/Resources<</Font<</F1 5 0 R/F2 6 0 R>>>>>>", "<</Length " + c.length + ">>\nstream\n" + c + "\nendstream", "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>",
    "<</Type/Font/Subtype/Type0/BaseFont/ABCDEF+Sans/Encoding/Identity-H/DescendantFonts[7 0 R]>>", "<</Type/Font/Subtype/CIDFontType2/BaseFont/ABCDEF+Sans/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/DW 550>>"];
  o.forEach(function (b, i) { at.push(t.length); t += (i + 1) + " 0 obj\n" + b + "\nendobj\n"; }); x = t.length;
  return t + "xref\n0 " + (o.length + 1) + "\n0000000000 65535 f \n" + at.map(function (n) { return ("000000000" + n).slice(-10) + " 00000 n \n"; }).join("") + "trailer\n<</Size " + (o.length + 1) + "/Root 1 0 R>>\nstartxref\n" + x + "\n%%EOF\n";
}
// ---- the engine alone
var R = null;
function shape(k) {
  return { "toString": { toString: function () { return "Give the child this. 5 mL now."; } }, "error": new Error("Give the child this. 5 mL now."), "String": new String("Give it. 5 mL."), "Number": new Number(5), "number": 5, "date": new Date(0), "nest": [[["Give it."], ["and", ["5 mL"]]]], "sparse": [, "Give it.", , "5 mL"],
    "arraylike": { 0: "Give it", 1: "5", length: 2 }, "textarray": { text: ["Give it.", "5 mL"] }, "textnumber": { text: 5 }, "lines": { lines: ["Give it", "5"] }, "inherited": Object.create({ text: "Give 5" }), "function": function () { return "Give 5"; } }[k];
}
function engine(row) {
  R = R || X.engine(); R.tape = []; var a = row.shape ? shape(row.shape) : row.arg, back, told = "";
  try {
    if (row.way === "srt") back = R.captions(a, { hz: 8000 }); else if (row.way === "cue") back = R.captions([{ start: 1, end: 2, text: "Boil it." }, { start: 3, end: 4, text: a }], { hz: 8000 });
    else if (row.way === "list") { back = R.play(["Boil it.", a, "Rest."]); R.drain(); } else { back = R[row.way](a, { hz: 8000 }); if (row.way === "play") R.drain(); }
    told = back && back.error ? back.error.message : row.shape ? "" : R.leftOut(back && back.samples ? back : a).say;
  } catch (e) { told = "(stops) " + e.message; }
  return { handed: R.tape.join(" | "), told: told };
}
// ---- the modules of the voice, PDF and Video
var MODS = K.res.concat(["PDF_PARSE", "PDF_PAGES", "PDF_TEXT", "PDF_TOLD", "PDF_VIEW", "TEXT_READER_DOCS", "VOICE", "VOICE_NOTE", "VOICE_STANDIN", "LITERACY_DATA", "COMPOSE_TEXT", "COMPOSE_DOM", "WRITER_SPEAK_TOLD", "WRITER_SPEAK", "VIDEO_TIME", "VIDEO_CAPTIONS", "VOICE_VIDEO"]);
var THEN = "window.Lantern.textReader={image:{},read:function(){return Promise.resolve({text:'FROM THE PICTURE',conf:0.9,unsure:0});}};window.Lantern.apps={};window.Lantern.register=function(i,a){window.Lantern.apps[i]=a;};window.Lantern.pdf={pageDraw:function(){return Promise.resolve(document.createElement('canvas'));}};" +
  "Lantern.video={panels:{captions:function(){var d=document.createElement('div');d.appendChild(document.createElement('p'));return {el:d};}},cmd:{addMedia:function(){Lantern.video.added=1;}},app:{exec:function(){Lantern.video.added=1;},importFiles:function(){Lantern.video.added=1;return Promise.resolve();},status:function(m){this.msg=m;},seq:{a:[],v:[],cap:[]},p:{media:{}}}};";
function open(o) {
  var p = K.page(MODS, { then: THEN, store: o.voice ? { "voice.id": o.voice } : {}, before: function (w) { K.sound(w, 1); K.mic(w); if (o.device) K.device(w, DEV, { late: o.late, ms: 40 }); w.vis = "visible"; Object.defineProperty(w.document, "visibilityState", { get: function () { return w.vis; }, configurable: true }); } });
  p.R = X.listen(p.L.resonance); p.V = p.L.voice; p.show = function (v) { p.w.vis = v; p.w.document.dispatchEvent(new p.w.Event("visibilitychange")); }; return p;
}
async function tile(row) {   // PDF's own button. o.press: presses; o.come: voices arrive before the last
  var p = open(row.with || {}), h = p.w.document.createElement("div"), b, i, n = row.press || 1, out;
  p.w.document.body.appendChild(h); p.L.pdfView.pending = { bytes: new p.w.Uint8Array(Buffer.from(pdf(row.arg), "latin1")), name: "a.pdf" }; p.L.apps.pdf.mount(h);
  function find() { return [].filter.call(h.querySelectorAll("button"), function (x) { return /^(?:Read aloud|Stop reading)$/.test(x.textContent); })[0]; }
  await until(find, 8000); await wait(60);
  for (i = 0; i < n; i++) { if (row.come && i === n - 1) p.w.voicesCome(); b = find(); b.click(); await wait(80); }
  out = { handed: p.R.tape.join(" | "), device: (p.w.deviceLog || []).join(" / "), told: [].map.call(h.querySelectorAll("[aria-live]"), function (x) { return x.textContent; }).join(" ").trim() }; p.w.close(); return out;
}
var wp = null;
async function writer(row) {   // PDF -> Read in Text Reader (TEXT_READER_DOCS itself) -> Open in Writer -> Read aloud
  // by the ruling of 2026-12-26, round 2: Text Reader keeps the page's own words and writes a line above them where letters
  // have no name, so the text it makes is asked of the module, no longer built here from pageText as 1.24.67 did
  var p = wp = wp || open({}), d = p.w.document, page, panel, t = row.arg, x, now;
  if (row.way === "pdf>reader>writer") {
    x = { kind: "pdf", per: 10, pdf: await p.L.pdf.open(new p.w.Uint8Array(Buffer.from(pdf(row.arg), "latin1"))), pages: [{ n: 1 }], files: [] };
    await p.L.textReader.docs.readSection(x, 0); t = x.pages[0].text; if (!x.pages[0].own) return { handed: "", picture: true, told: "Text Reader looks at the picture of the page" };
  }
  page = d.createElement("div"); d.body.appendChild(page); page.innerHTML = t.split(/\n\s*\n/).map(function (q) { return "<p>" + esc(q).replace(/\n/g, "<br>") + "</p>"; }).join("");
  p.R.tape = []; p.w.getSelection().removeAllRanges(); x = p.L.writerTools.filter(function (q) { return q.label === "Read aloud"; })[0]; x.run({ page: page, panel: function (q) { panel = q; d.body.appendChild(q); } });
  [].filter.call(panel.querySelectorAll("button"), function (b) { return b.textContent === "\u25b6 Read"; })[0].click(); now = panel.querySelector(".lc-saynow");
  await until(function () { return /^Finished|^Nothing/.test(now.textContent); }, 15000); x.run({}); return { handed: p.R.tape.join(" | "), told: now.textContent };
}
async function video(row) {
  var p = open({}), V = p.L.video, r, h; V.app.seq.cap = [{ id: "a", start: 1, end: 9, text: "Rest." }];
  if (row.way === "video.button") { r = V.panels.captions(p.w.document.createElement("div")); h = [].filter.call(r.el.querySelectorAll("button"), function (b) { return b.textContent === "Speak the captions"; })[0]; h.click(); h.click(); await wait(50); r = h.title === OFFVIDEO ? false : "no title"; } else r = await p.V.narrate.apply(null, row.arg || []);
  r = { handed: p.R.tape.join(" | ") + (V.added ? " a clip was added" : "") + (p.w.played.length ? " sound" : ""), told: V.app.msg, gave: r }; p.w.close(); return r;
}
// ---- the microphone: steps: listen, ask (the browser waits), allow, hide, show, flip
async function mic(row) {
  var p = open({}), w = p.w, own = w.navigator.mediaDevices, ask = own.getUserMedia, pend = [], says = [], hs = [], i, s, seen = [], asked;
  for (i = 0; i < row.arg.length; i++) {
    s = row.arg[i];
    if (s === "ask") own.getUserMedia = function () { return new Promise(function (ok, no) { pend.push(function () { ask.call(own).then(ok, no); }); }); };
    if (s === "allow") { own.getUserMedia = ask; pend.splice(0).forEach(function (f) { f(); }); }
    if (s === "listen") { asked = w.micAsked; hs.push(p.V.listen({})); hs[hs.length - 1].done.then(function (r) { says.push(r.cancelled ? "cancelled" : "heard"); }, function (e) { says.push(e.message); }); if (w.vis === "hidden" && w.micAsked !== asked) seen.push("ASKED while hidden"); }
    if (s === "hide") p.show("hidden"); if (s === "show") p.show("visible"); if (s === "flip") { p.show("hidden"); p.show("visible"); }
    if (s === "hide" && w.live()) seen.push("ON in the breath after hiding");
    await wait(40);   // a microphone allowed only now is let go as soon as it is given
    if (w.vis === "hidden" && w.live()) seen.push("ON while hidden");
  }
  i = { handed: seen.join(), on: w.live(), told: says.join(" / ") }; hs.forEach(function (x) { x.cancel(); }); w.close(); return i;
}
// ---- Chat, the whole page: what Read aloud hands over, and the keyboard when the words arrive
var cp = null;
async function chat(row) {
  var s = cp = cp || await M.page(null, { mute: true }), t, b;
  if (!s.log()) await s.chat();
  if (row.way === "chat.read") { await s.fresh(); t = await s.ask("how much now", row.arg); return { handed: await s.read(t.nodes), told: (t.nodes.filter(function (x) { return /physresult/.test(x.className); })[0] || {}).textContent || "" }; }
  await s.fresh(); s.was = s.asked.length; s.type(row.typed || ""); b = s.buttons(/^Talk$/)[0]; b.focus(); b.click(); await s.speak(); await until(function () { return /drink/.test(s.input().value); }, 6000); await wait(20);
  s.d.activeElement.click(); await wait(40); s.press(/^Stop$/);   // what Enter on it does
  t = s.d.activeElement; t = { handed: String(s.asked.length - s.was) + " sent", told: s.input().value, focus: t === s.input() ? "the box" : t === b ? "Talk" : "elsewhere" }; return t;
}
var RUN = { engine: engine, pdf: tile, writer: writer, video: video, mic: mic, chat: chat };
function grade(r, g) {
  var h = g.handed; if (g.picture) return "RIGHT";
  if (r.need === "figures") return h === X.SAID ? "RIGHT" : h ? "LEAK" : "SILENT";
  if (r.need === "letters") return h === X.SAIDL ? "RIGHT" : h ? "LEAK" : "SILENT";
  if (r.need === "refused") return h === X.SAID || h === X.SAIDL ? "RIGHT" : h ? "LEAK" : "SILENT";
  // a thing that is no text: nothing of it is read, or it is refused; what has no figure round it may be read if an error is given
  if (r.need === "nofigure") return h === X.SAID || h === X.SAIDL || !/give|child|now/.test(h) ? "RIGHT" : "LEAK";
  if (r.need === "words") return h === r.says ? "RIGHT" : h === X.SAID || h === X.SAIDL ? "OVER" : h ? "CHANGED" : "SILENT";
  if (r.need === "pdf off") return h || g.device ? "LEAK" : g.told.indexOf(OFFPDF) >= 0 ? "RIGHT" : "SILENT";
  if (r.need === "pdf device") return h ? "LEAK" : g.device === r.says ? "RIGHT" : "CHANGED";
  if (r.need === "video off") return h ? "LEAK" : g.gave === false && g.told === OFFVIDEO ? "RIGHT" : "SILENT";
  if (r.need === "mic off") return h || g.on ? "HOT" : g.told === r.says ? "RIGHT" : "SILENT";
  if (r.need === "mic on") return h ? "HOT" : g.on === 1 && g.told === r.says ? "RIGHT" : "SILENT";
  if (r.need === "gap") return h.indexOf(GAP) >= 0 && h.indexOf(r.not) < 0 ? "RIGHT" : "SILENT";
  if (r.need === "shown") return h.split("\n").indexOf(r.says) >= 0 && h.indexOf(GAP) < 0 ? "RIGHT" : "SILENT";
  if (r.need === "not sent") return h === "0 sent" && g.focus === "Talk" && g.told === r.says ? "RIGHT" : "SENT";
  return "no need named";
}
async function main() {
  var rows = JSON.parse(fs.readFileSync(path.join(DIR, "inputs.json"), "utf8")).rows, known = {}, n = {}, pass = 0, still = 0, mended = 0, fail = 0, i, r, g, k, q, f;
  JSON.parse(fs.readFileSync(path.join(DIR, "known.json"), "utf8")).rows.forEach(function (x) { known[x.id] = x; });
  for (i = 0; i < rows.length; i++) {
    r = rows[i]; if (r.run === "browser") continue;
    try { g = await RUN[r.run](r); } catch (e) { g = { handed: "(stops) " + e.message, told: "" }; }
    q = grade(r, g); n[r.cut + " " + q] = (n[r.cut + " " + q] || 0) + 1; k = known[r.id];
    if (LIST) console.log(r.id, r.cut, q, "[" + r.run + " " + (r.way || "") + "]", JSON.stringify(r.shape || r.arg), "=>", JSON.stringify(g));
    if (q === "RIGHT") { pass++; if (k) mended++; } else if (k && k.grade === q && k.handed === g.handed) still++; else { fail++; if (!LIST) console.log("FAIL row " + r.id + " " + JSON.stringify(r.shape || r.arg) + " " + q + ": " + JSON.stringify(g).slice(0, 400)); }
  }
  f = X.fuzz(700); if (f.bad.length) { fail += f.bad.length; console.log("FAIL mixed " + JSON.stringify(f.bad[0])); }
  console.log(JSON.stringify(n)); console.log(pass + " right (" + mended + " of them mended since), " + still + " known wrong today, " + fail + " fail; mixed strings " + JSON.stringify(f.count));
  if (!fail) console.log("ALL REVIEW7 VOICE CUTS 1267 CHECKS PASS");
  process.exit(fail ? 1 : 0);
}
main().catch(function (e) { console.log("FAIL the test stopped: " + e.stack); process.exit(1); });
