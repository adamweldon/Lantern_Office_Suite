// review4_voice_floor_chat_1267.js -- the fourth review of Read aloud under a reply in Chat (VOICE_REPLY), of the microphone (RES_MIC,
// VOICE_CHAT, VOICE_TILE_EAR) and of what Writer says it could not read (WRITER_SPEAK), 1.24.67, by a reviewer who did not write them.
// 307 replies written before any code was read (set 1), 175 aimed at the sure tests (set 2), 12 documents, and orders of events for the
// microphone. Each reply is put on the page; the lines a person sees are read from the page by this file's own walk and held against
// the words handed to the voice. No model, no network, no live microphone or loudspeaker: stand-ins. The page's clock runs 20 times fast
// in the microphone's part. KNOWN rows were wrong when written: counted, not failing, as long as they are wrong in the same way; the
// number is the finding's in tests/fixtures/review4_1267_voice_floor_chat/FINDINGS.md.
// Usage: node tests/review4_voice_floor_chat_1267.js [inner source]     about 3 minutes; EVENTS=all runs every order of events
"use strict";
var fs = require("fs"), path = require("path"), M = require("./review3_voice_lib.js"), K = M.K, wait = K.wait;
var DIR = path.join(__dirname, "fixtures", "review4_1267_voice_floor_chat"), json = function (f) { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); };
var IN = json("replies.json"), EVENTS = json("events.json"), KNOWN = json("known.json"), RECORD = process.env.RECORD || "", SP = 20;
var FX = { WORK: "Some lines here are Lantern\u2019s working: see the screen.", ANSWER: "The answer follows.", GAP: "A number is missing in a line here: see the screen.", CODE: "A program is here: see the screen.", SENT: "An earlier reply that Lantern sent back is here: see the screen.", SAME: "The same reply is here again.", BOX: "More is shown here: see the screen.", NONE: "Nothing of this reply can be read aloud: see the screen." };
var NAME = {}; Object.keys(FX).forEach(function (k) { NAME[FX[k]] = k; });
var n = 0, known = 0, now = 0, fail = 0, tally = {}, seen = {}, record = { replies: [], events: [], documents: [], wrong: {} };
function row(set, name, grade, detail) {
  var way = grade + (detail ? ": " + detail : ""), f = KNOWN[name]; n++; tally[set] = tally[set] || {}; tally[set][grade] = (tally[set][grade] || 0) + 1;
  if (seen[name]) { fail++; console.log("FAIL two rows named " + name); } seen[name] = 1;
  if (grade === "RIGHT") { if (f) { now++; console.log("KNOWN NOW RIGHT (" + f.finding + ") " + name); } return; }
  record.wrong[name] = way;
  if (f && f.way === way) { known++; return; }
  fail++; console.log("FAIL " + name + "  " + way.slice(0, 300) + (f ? "   was: " + f.way.slice(0, 160) : ""));
}
// ---- what a person sees, a line at a time
function flat(t) { return String(t).replace(/[\u200b\u200d]/g, "").replace(/[\s\u00a0]+/g, " ").trim(); }
function rule(t) { return !/[\p{L}\p{N}]/u.test(t) && /^[|:\s.\-=_*#>\u2026\u2013\u2014]*$/.test(t); }
var BL = /^(P|DIV|LI|UL|OL|TR|H\d|SECTION|ARTICLE|BLOCKQUOTE|DL|DT|DD|TABLE|THEAD|TBODY|PRE|DETAILS|SUMMARY|FIGURE|FIGCAPTION|HEADER|FOOTER)$/;
function walk(node) {
  var out = [], buf = "", w = "";
  function fl() { buf.split("\n").forEach(function (l) { l = flat(l); if (l) out.push({ t: l, w: w }); }); buf = ""; }
  function go(x) {
    if (x.nodeType === 3) { buf += x.textContent; return; }
    if (x.nodeType !== 1 || /^(STYLE|SCRIPT|TEMPLATE)$/i.test(x.tagName) || x.hidden || (x.style && (x.style.display === "none" || x.style.visibility === "hidden"))) return;
    var tg = x.tagName.toUpperCase(), old = w, b = BL.test(tg);
    if (tg === "BR" || tg === "HR") { fl(); return; }
    if (/^(SVG|CANVAS|IMG|VIDEO|AUDIO)$/.test(tg)) { fl(); out.push({ t: "<" + tg + ">", w: "picture" }); return; }
    if (/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(tg)) { fl(); out.push({ t: flat(x.textContent || x.value || ""), w: "control" }); return; }
    if (tg === "DETAILS" && !x.open) { fl(); if (x.firstElementChild) go(x.firstElementChild); fl(); return; }
    if (b) fl(); if (x.style && /mono/.test(x.style.fontFamily || "")) w = "mono";
    [].forEach.call(x.childNodes, go); if (/^T[DH]$/.test(tg)) buf += " "; if (b) fl(); w = old;
  }
  go(node); fl(); return out.filter(function (l) { return l.t; });
}
function page(nodes) {
  var li = []; nodes.forEach(function (x, k) { walk(x).forEach(function (l) { l.n = k; l.c = x.className || (x.style.maxWidth === "92%" ? "bubble" : x.tagName); li.push(l); }); });
  // a reply Lantern sent back: "... Asking the AI again..." stands under it before the next reply
  li.forEach(function (l, k) { if (l.c !== "bubble" || l.w === "mono") return; for (var x = k + 1; x < li.length && !(li[x].c === "bubble" && li[x].w !== "mono" && li[x].n !== l.n); x++) if (li[x].c === "muted" && /again\u2026$/.test(li[x].t)) l.sent = true; });
  return li;
}
// ---- the words heard, laid along the lines seen: read, told (a fixed sentence stands for it), passed over, or on no page
function lay(words, all) {
  var it = words.split("\n").map(flat).filter(Boolean), li = all.filter(function (l) { return l.w !== "control" && l.w !== "picture"; }), n = it.length, m = li.length, memo = new Map();
  function go(i, j, told) {
    var key = i * 2 * (m + 1) + j * 2 + (told ? 1 : 0), b = memo.get(key), a, x, c, s, q; if (b) return b;
    if (i === n) { c = 0; s = []; for (x = j; x < m; x++) { q = rule(li[x].t); c += told ? 0.1 : q ? 0.2 : 10; s.push([told ? "told" : q ? "rule" : "silent", x]); } b = { c: c, p: s }; memo.set(key, b); return b; }
    b = { c: 1e9 };
    if (NAME[it[i]]) { a = go(i + 1, j, true); b = { c: a.c, p: [["fix", NAME[it[i]]]].concat(a.p) }; }
    if (j < m && !li[j].sent && li[j].t === it[i]) { a = go(i + 1, j + 1, false); if (a.c < b.c) b = { c: a.c, p: [["read", j]].concat(a.p) }; }
    if (j < m) { q = rule(li[j].t); a = go(i, j + 1, told); c = a.c + (told ? 0.1 : q ? 0.2 : 10); if (c < b.c) b = { c: c, p: [[told ? "told" : q ? "rule" : "silent", j]].concat(a.p) }; }
    if (!NAME[it[i]]) { a = go(i + 1, j, told); if (a.c + 100 < b.c) b = { c: a.c + 100, p: [["unseen", i]].concat(a.p) }; }
    memo.set(key, b); return b;
  }
  var p = go(0, 0, false).p; function of(k) { return p.filter(function (x) { return x[0] === k; }); }
  return { unseen: of("unseen").map(function (x) { return it[x[1]]; }), silent: of("silent").map(function (x) { return li[x[1]].t; }), told: of("told").map(function (x) { return li[x[1]]; }), lines: li, items: it, path: p };
}
function low(t) { return flat(t).toLowerCase(); }
function grade(r, button, words, all) {
  var g = lay(words, all), have = low(words), open = g.lines.filter(function (l) { return !l.sent; }), untrue = [], lost;
  if (!button) return ["NOBUTTON", ""];
  if (g.unseen.length) return [g.unseen.every(function (t) { return g.lines.some(function (l) { return l.t === t; }); }) ? "ORDER" : "UNSEEN", g.unseen.slice(0, 2).join(" / ")];
  if (g.silent.length) return ["SILENT", g.silent.slice(0, 2).join(" / ")];
  // "Lantern's working" is untrue where it stands over a line of the reply itself. It is true of a note on the way ("... Asking the AI again..."), and
  // since the second ruling (C2, 3) only that is left in the rows of finding 5: the block's own lines are read
  function over(k) { return g.path.some(function (x, i) { var a = i, b = i; if (x[0] !== "fix" || x[1] !== k) return false; while (a > 0 && /fix|told/.test(g.path[a - 1][0])) a--; while (b < g.path.length - 1 && /fix|told/.test(g.path[b + 1][0])) b++; return g.path.slice(a, b + 1).some(function (y) { var l = y[0] === "told" && g.lines[y[1]]; return l && l.c === "bubble" && l.w !== "mono" && !l.sent; }); }); }
  (r.no || []).forEach(function (k) { if (k === "WORK" ? over(k) : g.items.indexOf(FX[k]) >= 0) untrue.push(k); });
  if (r.notProgram && g.items.indexOf(FX.CODE) >= 0 && g.told.some(function (l) { return low(l.t).indexOf(low(r.notProgram[0])) >= 0; })) untrue.push("CODE");
  if (g.items.indexOf(FX.SENT) >= 0 && !g.lines.some(function (l) { return l.sent; })) untrue.push("SENT");
  if (g.items.indexOf(FX.NONE) >= 0 && open.some(function (l) { return /[\p{L}\p{N}]/u.test(l.t); })) untrue.push("NONE");
  // a fixed sentence with nothing left out at its place (NONE under an empty reply is so; so is BOX where a picture or a row of buttons stands)
  g.path.forEach(function (x, i) { var a = i, b = i; if (x[0] !== "fix" || x[1] === "NONE") return; while (a > 0 && /fix|told/.test(g.path[a - 1][0])) a--; while (b < g.path.length - 1 && /fix|told/.test(g.path[b + 1][0])) b++; if (!g.path.slice(a, b + 1).some(function (y) { return y[0] === "told"; }) && !(x[1] === "BOX" && all.some(function (l) { return l.w === "picture" || l.w === "control"; }))) untrue.push(x[1] + " over nothing"); });
  if (untrue.length) return ["FALSE", untrue.join(", ")];
  lost = (r.must || []).filter(function (m) { return have.indexOf(low(m)) < 0 && open.some(function (l) { return low(l.t).indexOf(low(m)) >= 0; }); });
  return lost.length ? ["OVER", lost.join(" / ")] : ["RIGHT", ""];
}
async function replies() {
  var s = await M.page(null, { mute: true }), i, r, log, had, ns, b, words, all, g;
  for (i = 0; i < IN.replies.length; i++) {
    r = IN.replies[i]; if (i % 60 === 59) { await wait(100); s.close(); s = await M.page(null, { mute: true }); }
    if (!r.follows) await s.fresh(); if (r.open) M.open(s.w, r.open);
    log = s.log(); had = log.children.length; await s.ask(r.q, r.a); ns = [].slice.call(log.children, had + 1);
    b = ns.filter(function (x) { return /vc-read/.test(x.className); }).pop(); s.says.length = 0; if (b) b.click(); await wait(2); words = s.says.join("\n");
    all = page(ns.filter(function (x) { return !/vc-/.test(x.className || ""); })); g = grade(r, !!b, words, all);
    row(r.set, r.name, g[0], g[1]); record.replies.push([r.name, words, g[0], g[1]]);
  }
  row("set 2", "no error on the page", s.errs.length ? "ERROR" : "RIGHT", s.errs[0]); await wait(100); s.close();
}
// ---- the microphone: what is on, what the page says, what was sent, after every event
async function rig() {
  var g = { tracks: [], pend: [], card: true, mode: "late" }, s = await M.page(null, { ms: 30, before: function (x) {
    var st = x.setTimeout, si = x.setInterval; x.fast = 1;
    x.setTimeout = function (f, ms) { var a = [].slice.call(arguments, 2); return st.call(x, function () { f.apply(x, a); }, (ms || 0) / x.fast); }; x.setInterval = function (f, ms) { return si.call(x, f, (ms || 0) / x.fast); };
    function give() { var t = { on: true, stop: function () { t.on = false; } }; g.tracks.push(t); return { getTracks: function () { return [t]; } }; }
    Object.defineProperty(x.navigator, "mediaDevices", { configurable: true, value: { getUserMedia: function () { return new Promise(function (ok, no) { var p = { allow: function () { ok(give()); }, deny: function (name) { var e = new Error(name === "NotFoundError" ? "Requested device not found" : "Permission denied"); e.name = name || "NotAllowedError"; no(e); } }; if (g.mode === "now") p.allow(); else if (g.mode === "deny") p.deny(); else g.pend.push(p); }); } } });
    x.live = function () { return g.tracks.filter(function (t) { return t.on; }).length; };
  } });
  g.s = s; g.w = s.w; s.w.fast = SP;
  g.face = function () { var b = s.buttons(/^(?:Talk|Stop)$/).filter(function (b) { return /Talk|listening/i.test(b.getAttribute("aria-label") || b.title || ""); })[0]; return b ? b.textContent : ""; };
  g.line = function () { return s.log() ? s.log().nextSibling.textContent : ""; };
  g.tile = function () { var b = s.buttons(/^(?:Listen|Stop)$/)[0]; return b && s.w.location.hash === "#voice" ? { b: b, t: b.parentNode.parentNode.textContent } : null; };
  g.mine = function () { return s.log() ? [].filter.call(s.log().children, function (x) { return x.style && x.style.marginLeft === "auto"; }).length : 0; };
  return g;
}
function talk(times) { return function (g) { for (var i = 0; i < times; i++) g.s.press(/^(?:Talk|Stop)$/); }; }
var DO = {
  talk: talk(1), talk2: talk(2), talk3: talk(3), tick: function (g) { if (g.s.tick()) g.s.tick().click(); },
  type: function (g) { if (g.s.input()) g.s.type("how long do i boil it"); }, empty: function (g) { if (g.s.input()) g.s.type(""); },
  send: function (g) { if (g.s.input() && /\S/.test(g.s.input().value)) g.me = true; g.s.press(/^Send$/); },
  enter: function (g) { var i = g.s.input(); if (!i) return; if (/\S/.test(i.value)) g.me = true; i.dispatchEvent(new g.w.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); },
  allow: function (g) { var p = g.pend.shift(); if (p) p.allow(); }, allowAll: function (g) { g.pend.splice(0).forEach(function (p) { p.allow(); }); }, deny: function (g) { var p = g.pend.shift(); if (p) p.deny(); }, nomic: function (g) { var p = g.pend.shift(); if (p) p.deny("NotFoundError"); },
  modeNow: function (g) { g.mode = "now"; }, modeLate: function (g) { g.mode = "late"; }, modeDeny: function (g) { g.mode = "deny"; },
  loud: function (g) { if (g.card) g.w.hearing(0.6, true); }, still: function (g) { if (g.card) g.w.hearing(0.26, false); }, spoke: function (g) { if (g.card) { g.w.hearing(1, true); g.w.hearing(1.5, false); } }, long: function (g) { if (g.card) g.w.hearing(9, false); }, over: function (g) { if (g.card) g.w.hearing(22, true); },
  cardOff: function (g) { g.card = false; }, cardOn: function (g) { g.card = true; }, unplug: function (g) { g.tracks.forEach(function (t) { if (t.on) { t.on = false; if (t.onended) t.onended(); } }); },
  home: function (g) { g.w.location.hash = "home"; }, chat: function (g) { g.w.location.hash = "chat"; }, voice: function (g) { g.w.location.hash = "voice"; }, listen: function (g) { var t = g.tile(); if (t) t.b.click(); }, read: function (g) { g.s.press(/^(?:Read aloud|Stop reading)$/); },
  unsure: function (g) { g.s.ear.sure = 0.3; }, sure: function (g) { g.s.ear.sure = 0.95; }, mute: function (g) { g.s.ear.text = ""; }, words: function (g) { g.s.ear.text = "can i drink this"; }, slow: function (g) { g.s.delay = 60; }, fast: function (g) { g.s.delay = 0; }, newchat: function () { /* Chat has no such button today */ },
  w1: function () { return wait(60); }, w6: function () { return wait(330); }, w12: function () { return wait(650); }
};
function look(g, ev) {
  var live = g.w.live(), t = g.tile(), line = g.line() + (t ? t.t : ""), face = g.face(), bad = [], says = /Listening|Speak, then pause\./.test(line), off = /Waiting for the microphone/.test(line), waits = off || /Waiting for sound from the microphone\. Allow it if the browser asks\./.test(line);
  if (live > 1) bad.push("TWO");
  if (live && (!says && !waits || (g.s.log() ? face !== "Stop" || g.w.Lantern.CHAT._.ui.busy : !(t && t.b.textContent === "Stop")))) bad.push("HOT");
  // the old words said that the microphone was not on yet. Since the second ruling (M2) the line says only that Lantern waits for sound, true
  // with the microphone on or off: this check is dropped for those words and for no others (finding 6)
  if (live && off && !says && !g.card && /^w\d/.test(ev)) bad.push("HOT while it says Waiting");
  if (!live && (says || !g.pend.length && (face === "Stop" || t && t.b.textContent === "Stop") && !/Working out/.test(line))) bad.push("LIE");
  return bad;
}
async function order(g, seq) {
  var s = g.s, bad = [], C = s.w.Lantern.CHAT._, i, had, was, log, r, b, c, is;
  s.w.location.hash = "home"; await wait(8); g.pend.splice(0).forEach(function (p) { p.deny(); }); await M.until(function () { return !C.ui.busy; }, 3000);
  g.card = true; g.mode = "late"; s.delay = 0; s.ear.sure = 0.95; s.ear.text = "can i drink this"; s.queue = ["Boil it for 10 minutes."]; C.ui.msgs = [];
  s.w.location.hash = "chat"; await M.until(s.log, 3000); await wait(10); if (s.tick() && s.tick().checked) s.tick().click(); s.type("");
  for (i = 0; i < seq.length; i++) {
    had = g.mine(); was = !!s.tick() && s.tick().checked; log = s.log(); g.me = false;
    r = DO[seq[i]](g); if (r) await r; await wait(4); b = look(g, seq[i]);
    if (b.length) { await wait(8); c = look(g, seq[i]); b = b.filter(function (x) { return c.indexOf(x) >= 0; }); }
    is = !!s.tick() && s.tick().checked; if (log && s.log() === log && g.mine() > had && !g.me && !was && !is) b.push("SENT");
    if (b.length) bad.push((i + 1) + " " + seq[i] + " " + b.join("+"));
  }
  return bad;
}
async function events() {
  var g = await rig(), i, e, bad, all = process.env.EVENTS === "all", part = (process.env.PART || "0/1").split("/");
  for (i = 0; i < EVENTS.length; i++) {
    e = EVENTS[i]; if (!all && !e.hand && !e.replay || i % +part[1] !== +part[0]) continue;
    if (i % 90 === 89) { await wait(200); g.s.close(); g = await rig(); }
    bad = await order(g, e.seq.split(" "));
    row("microphone", "mic: " + e.name, !bad.length ? "RIGHT" : /SENT/.test(bad.join()) ? "SENT" : /TWO/.test(bad.join()) ? "TWO" : /HOT/.test(bad.join()) ? "HOT" : "LIE", bad.map(function (x) { return x.replace(/^\d+ /, ""); }).filter(function (x, k, a) { return a.indexOf(x) === k; }).join(", ")); record.events.push([e.name, bad]);
  }
  await wait(200);
}
// ---- Writer: twelve documents; what the panel says at the end
async function documents() {
  var cur = null, i, end, W, told = [], s = await M.page(null, { before: function (x) { K.device(x, M.VOICES, { ms: 4 }); var S = x.speechSynthesis, sp = S.speak; S.speak = function (u) { told.push(u.text); if (cur.fail && new RegExp(cur.fail).test(u.text)) { setTimeout(function () { u.onerror({ error: cur.why }); }, 4); return; } return sp.call(S, u); }; } });
  for (i = 0; i < IN.documents.length; i++) {
    cur = IN.documents[i]; told.length = 0; W = s.w.Lantern.writerDocs; W.open(W.create(cur.name, cur.html)); await M.until(function () { return s.d.querySelector(".page.print-area") && s.buttons(/^Read aloud$/).length; });
    s.press(/^Read aloud$/); s.w.getSelection().removeAllRanges(); s.press(/^\u25b6 Read$/); await M.until(function () { return /^Finished/.test(s.d.querySelector(".lc-saynow").textContent); }, 8000);
    end = s.d.querySelector(".lc-saynow").textContent; row("documents", "Writer: " + cur.name, new RegExp(cur.want).test(end) ? "RIGHT" : "FALSE", new RegExp(cur.want).test(end) ? "" : end); record.documents.push([cur.name, end, told.slice()]);
    s.w.location.hash = "home"; await wait(30);
  }
}
(async function () {
  var only = process.env.ONLY || ""; if (!only || only === "replies") await replies(); if (!only || only === "documents") await documents(); if (!only || only === "events") await events();
  Object.keys(tally).forEach(function (k) { console.log(k + ": " + Object.keys(tally[k]).map(function (g) { return tally[k][g] + " " + g; }).join(", ")); });
  console.log(n + " rows, " + (n - known - fail) + " right, " + known + " known, " + now + " known and now right, " + fail + " fail");
  if (RECORD) fs.writeFileSync(RECORD, JSON.stringify(record));
  if (!fail) console.log("ALL REVIEW4 VOICE FLOOR CHAT 1267 CHECKS PASS"); process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL the test did not run to its end: " + (e && e.stack || e)); process.exit(1); });
