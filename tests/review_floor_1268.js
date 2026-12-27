// review_floor_1268.js -- a review of tonight's cuts to the floor of Lantern's own voice (RES_FLOOR, 1.24.68), by a reviewer
// who did not write them; see FINDINGS.md in tests/fixtures/review_1268_floor. Every row of inputs.json goes in by every way.
//   node tests/review_floor_1268.js [inner source]          (or LANTERN_INNER; review_floor_1268.js <inner source> list: every row's grade)
// need: refused (one fixed sentence and nothing else, and it is told where the way in can tell), or words (read, as heard by the
// reviewer and kept in "heard"). A row passes when it is RIGHT, or when known.json names it and it is wrong the same way.
// No sound is made: what reaches R.synthesize is kept as words. The sound card is a stand-in.
"use strict";
var fs = require("fs"), path = require("path"), LIST = process.argv[3] === "list", MAKE = process.argv[3] === "make" && process.argv[4];
if (!process.argv[2] && process.env.LANTERN_INNER) process.argv[2] = process.env.LANTERN_INNER;
process.argv.length = Math.min(process.argv.length, 3);
var K = require("./voice_kit_1267.js"), X = require("./review6_voice_whole_1267.js"), DIR = path.join(__dirname, "fixtures", "review_1268_floor");
var FIG = "This text has figures: read it on the screen.", LET = "This text has letters Lantern\u2019s voice cannot say: read it on the screen.";
// ---- the engine and the VOICE module alone; what play leaves for later is run at once by drain
function engine() {
  var due = [], win;
  global.AudioContext = function () { this.state = "running"; this.currentTime = 0; this.destination = {}; this.createGain = function () { return { gain: {}, connect: function () {} }; }; this.createBuffer = function () { return { getChannelData: function () { return { set: function () {} }; } }; }; this.createBufferSource = function () { var s = { connect: function () {}, start: function () { due.push(function () { s.onended(); }); }, stop: function () {} }; return s; }; };
  win = { Lantern: {}, addEventListener: function () {}, AudioContext: global.AudioContext };
  new Function("window", "self", "setTimeout", "clearTimeout", K.res.concat(["VOICE"]).map(K.mod).join("\n"))(win, win, function (f, ms) { if (ms < 1000) due.push(f); return 1; }, function () {});
  var R = X.listen(win.Lantern.resonance); R.V = win.Lantern.voice;
  R.drain = function () { var n = 0; while (due.length && n++ < 5000) due.shift()(); due.length = 0; }; return R;
}
function srt(x) { return "1\n00:00:01,000 --> 00:00:03,000\nBoil it.\n\n2\n00:00:04,000 --> 00:00:06,000\n" + x + "\n"; }
var ENTRY = {
  speak: function (R, x) { R.speak(x); }, play: function (R, x) { R.play(x); R.drain(); }, list: function (R, x) { R.play(["Boil it.", x]); R.drain(); },
  cue: function (R, x) { R.captions([{ start: 1, end: 2, text: "Boil it." }, { start: 3, end: 4, text: x }], { hz: 8000 }); }, srt: function (R, x) { R.captions(srt(x), { hz: 8000 }); },
  script: function (R, x) { R.script("MAYA: Boil it.\n" + x); }, clip: function (R, x) { R.V.clip(x); }
};
function thing(row) { return row.shape === "error" ? new Error(row.text) : row.shape === "toString" ? { toString: function () { return row.text; } } : row.shape === "String" ? new String(row.text) : row.text; }
function byEngine(R, row, way) { R.tape = []; try { ENTRY[way](R, thing(row)); } catch (e) { return "(stops) " + e.message; } return R.tape.join(" ").trim(); }
// ---- a page of the voice's modules and Writer's, in jsdom: Lantern.voice.say, the voice lent to a page with none, the Voice tile, Writer
var MODS = K.res.concat(["VOICE", "VOICE_NOTE", "VOICE_STANDIN", "LITERACY_DATA", "COMPOSE_TEXT", "COMPOSE_DOM", "WRITER_SPEAK_TOLD", "WRITER_SPEAK", "VOICE_TILE", "VOICE_TILE_CAST", "VOICE_TILE_EAR"]);
function open() {
  var p = K.page(MODS, { then: "window.Lantern.apps={};window.Lantern.register=function(i,a){window.Lantern.apps[i]=a;};", before: function (w) { var st = w.setTimeout; w.setTimeout = function (f, ms) { return st.call(w, f, ms === 140 || ms === 60 ? 1 : ms); }; K.sound(w, 1); K.mic(w); } });
  p.R = X.listen(p.L.resonance); p.host = p.w.document.createElement("div"); p.w.document.body.appendChild(p.host); p.w.location.hash = "voice"; p.L.apps.voice.mount(p.host);
  p.note = ""; var real = p.L.voiceNote, show = real && real.show; if (show) real.show = function (t) { if (t) p.note += t; return show.apply(real, arguments); }; return p;
}
function press(root, t) { [].filter.call(root.querySelectorAll("button"), function (b) { return b.textContent === t; })[0].click(); }
var PAGE = {
  say: async function (p, x) { var h = p.L.voice.say(x); await Promise.race([h.done, K.wait(8000)]); await K.wait(1); return (h.unread && h.unread.say || "") + (h.error ? h.error.message : ""); },
  lent: async function (p, x) { var over = false, u = new p.w.SpeechSynthesisUtterance(x); p.note = ""; u.onend = u.onerror = function () { over = true; }; p.w.speechSynthesis.speak(u); await K.until(function () { return over; }, 8000); await K.wait(1); return p.note; },
  tile: async function (p, x) { var l = p.host.querySelectorAll("p[aria-live]")[0]; p.host.querySelectorAll("textarea")[0].value = x; press(p.host, "Save WAV"); await K.until(function () { return !/^Working/.test(l.textContent); }, 8000); await K.wait(1); return l.textContent; },
  writer: async function (p, x) {
    var d = p.w.document, page = d.createElement("div"), e = d.createElement("p"), panel, now, T = p.L.writerTools.filter(function (q) { return q.label === "Read aloud"; })[0], S = p.w.speechSynthesis;
    e.textContent = x; page.appendChild(e); d.body.appendChild(page); p.note = ""; p.w.getSelection().removeAllRanges(); T.run({ page: page, panel: function (q) { panel = q; d.body.appendChild(q); } });
    press(panel, "\u25b6 Read"); now = panel.querySelector(".lc-saynow"); await K.wait(1);
    await K.until(function () { return /^(?:Finished|Nothing|This text)/.test(now.textContent) && !S.speaking && !S.pending; }, /[a-z]/i.test(x) ? 8000 : 1500);
    x = p.note + " | " + now.textContent; T.run({}); panel.remove(); page.remove(); return x;
  }
};
function fixed(h) { return h === X.SAID ? FIG : h === X.SAIDL ? LET : ""; }
function grade(row, way, h, told) {
  if (row.need === "refused") { if (!fixed(h)) return h.replace(/^boil it/, "") || way === "list" && h ? "LEAK" : "SILENT"; return told === undefined || told.indexOf(fixed(h)) >= 0 ? "RIGHT" : "SILENT"; }
  var due = row.heard && (row.heard[way] !== undefined ? row.heard[way] : row.heard.speak), b = h.replace(/^boil it ?/, "");
  if (!row.heard && !fixed(h) && !/^\(stops\)/.test(h)) return "RIGHT";   // refused when this was written, and read again since
  return fixed(h) ? "OVER" : /^\(stops\)/.test(h) || b !== due ? "CHANGED" : "RIGHT";
}
async function main() {
  var J = JSON.parse(fs.readFileSync(path.join(DIR, "inputs.json"), "utf8")), rows = J.rows, known = {}, n = {}, R = engine(), p = open(), pass = 0, still = 0, mended = 0, fail = 0, i, r, k, w, g, h, t, ways, s;
  await K.wait(50);   // the change of page made in open stops a voice: let it pass
  if (!MAKE) JSON.parse(fs.readFileSync(path.join(DIR, "known.json"), "utf8")).rows.forEach(function (x) { known[x.id] = x; });
  for (i = 0; i < rows.length; i++) {
    r = rows[i]; g = []; ways = r.ways || Object.keys(ENTRY).concat(r.shape || r.set === 2 && r.id % 2 ? [] : Object.keys(PAGE)); if (MAKE) { r.got = {}; r.gave = {}; }
    for (w = 0; w < ways.length; w++) {
      t = undefined;
      if (ENTRY[ways[w]]) h = byEngine(R, r, ways[w]); else { p.R.tape = []; try { t = await PAGE[ways[w]](p, r.text); h = p.R.tape.join(" ").trim(); } catch (e) { h = "(stops) " + e.message; } }
      if (MAKE) { r.got[ways[w]] = h; if (t !== undefined) r.gave[ways[w]] = t; continue; }
      s = grade(r, ways[w], h, t); if (s !== "RIGHT") g.push(ways[w] + ": " + s + " " + h);
    }
    if (MAKE) continue;
    s = !g.length ? "RIGHT" : /: LEAK/.test(g.join()) ? "LEAK" : /: (\w+)/.exec(g[0])[1]; n[r.need + " " + s] = (n[r.need + " " + s] || 0) + 1; k = known[r.id];
    if (LIST) console.log(r.id, s, r.kind, JSON.stringify(r.text), g.join(" / "));
    if (s === "RIGHT") { pass++; if (k) mended++; } else if (k && k.grade === s) still++; else { fail++; console.log("FAIL row " + r.id + " " + JSON.stringify(r.text) + " " + g.join(" / ").slice(0, 400)); }
  }
  p.w.close();
  if (MAKE) { fs.writeFileSync(MAKE, JSON.stringify(rows)); return; }
  console.log(JSON.stringify(n)); console.log(pass + " right (" + mended + " of them mended since), " + still + " known wrong today, " + fail + " fail");
  if (!fail) console.log("ALL REVIEW FLOOR 1268 CHECKS PASS");
  process.exitCode = fail ? 1 : 0;
}
main().catch(function (e) { console.log("FAIL the test stopped: " + e.stack); process.exitCode = 1; });
