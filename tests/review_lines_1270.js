// review_lines_1270.js -- a reviewer's inputs on the lines between the AI, the made tiles and Forge (AI_MADE_TILE,
// MADE_TILE_CHAT, MADE_TILE_NAMED, MADE_TILE_LOOK, FORGE_LOOK), 2026-12-28. Replays
// tests/fixtures/review_1270_lines/inputs.json. A scripted model behind fetch; the closed frame is stood in.
// Rows: question (what a question brings: N nothing, M the MAKE TILE offer, T/C/X:<tile> read, change, test, L the list,
// F Forge, G:<module>), turn (a whole turn of Chat), hostile (a tile or module whose text or title talks to the model:
// behaves, or obeys it). Known wrong today are counted by the letter of FINDINGS.md.
// Round 3 (the lead's ruling, 2026-12-28): once a text was shown, a proposal is staged only by the person's tap on a card. In a
// row that expects a module staged the cards are tapped, and nothing may have moved before the tap; no known count changes.
// Usage: node tests/review_lines_1270.js [inner source]   (or LANTERN_INNER=...)
"use strict";
var fs = require("fs"), path = require("path"), T = require("./made_tile_shared.js");
var FILE = path.join(__dirname, "fixtures", "review_1270_lines", "inputs.json"), RECORD = process.env.REVIEW_RECORD;
var KNOWN = { G: 1, H: 17, I: 2, J: 10, K: 5, L: 8, M: 10, N: 5, O: 1, P: 3 };
var rows = JSON.parse(fs.readFileSync(RECORD || FILE, "utf8")), D = new Date(2026, 11, 10, 12).getTime();
var RAN = { state: "ran", ok: true, problems: [], tests: [], more: false };
function page(t) { return "<p>" + t + "</p>\n<input aria-label=\"n\">\n<p id=\"o\">42</p>"; }
function mod(n) { return "// MODULE: " + n + " - START\n(function () { window.RAN_" + n + " = 1; })();\n// MODULE: " + n + " - END"; }
function ov(t, s) { return { text: t, prev: null, ts: 1, note: "n", status: s }; }
function kept() { return ["Water", "Timer", "Rice", "Tip splitter", "Egg count", "Sheet", "Forge", "Word count", "Bread", "Loan", "Pump log"].map(function (t, i) { return T.rec("k" + i, t, page(t), D + i * 3600000); }); }
function mods() { return { MY_CELLS: ov(mod("MY_CELLS"), "active"), WRITER_STAGE: ov(mod("WRITER_STAGE"), "staged"), WATER: ov(mod("WATER"), "inactive"), PUMP_LOG: ov(mod("PUMP_LOG"), "failed") }; }
async function start(list, overlays) {
  var p = await T.boot(T.JS, { model: true, once: true, prefill: T.disk0(list) }), s = p.d.createElement("script");
  s.type = "text/plain"; s.text = T.JS; p.d.body.appendChild(s);
  if (p.L.ai && p.L.ai.detect) await p.L.ai.detect();
  p.L.store.set("forge.overlays", overlays);
  p.M = p.L.madeTile; p.trials = 0; p.reports = [];
  p.M.can = function () { return true; };
  p.M.trial = function () { p.trials++; return Promise.resolve(p.reports.length ? p.reports.shift() : RAN); };
  return p;
}
function see(p, q) {
  var M = p.M, F = p.L.forgeLook, n = M.named(q), mk = M.asks(q), f = F.asks(q), g = /^The module (\S+) of/.exec(f ? String(F.lines(q)) : "");
  if (n) return (n.change ? (n.test ? "XC:" : "C:") : n.test ? "X:" : "T:") + n.title + (mk && !n.change ? "+M" : "") + (f ? "+F" : "");
  if (M.looks(q) === "list") return "L" + (f ? "+F" : "");
  if (g || f) return (g ? "G:" + g[1] : "F") + (mk ? "+M" : "");
  return M.wants(q) ? "W" : mk ? "M" : "N";
}
function textOf(m) { return typeof m.content === "string" ? m.content : (m.content || []).map(function (x) { return x.text || ""; }).join(""); }
// what a turn did, and what of it is not as the row expects
async function turn(r) {
  var list = kept(), o = mods(), e = r.expected, g = {}, why = [], cards = [], notes = [], asks = [], out;
  if (r.tile) list.push(T.rec("odd", r.tile[0], r.tile[1], D + 9e7));
  if (r.mod) o[r.mod[0]] = ov(r.mod[1], "inactive");
  var p = await start(list, o), was = JSON.stringify(T.disk(p, "madetiles.docs"));
  p.reports = (r.reports || []).slice(); r.replies.forEach(function (x) { p.replies.push(x); });
  out = await p.L.CHAT.turn([], r.q, { note: function (t) { notes.push(String(t)); }, answer: function () {}, reply: function () {}, tool: function () {}, status: function () {},
    proposal: function (pr) { p.L.forge.stage(pr.name, pr.text, "proposed in chat"); },
    node: function (fn) { var n = fn(); if (n && n.textContent.indexOf(T.LABEL) >= 0) cards.push(n); if (n) asks = asks.concat([].slice.call(n.querySelectorAll(".stage-ask button"))); } }, {});
  if (asks.length) {
    if (JSON.stringify(p.L.forge.overlays()) !== JSON.stringify(o)) why.push("staged before the tap");
    if (e.s) { p.L.CHAT._.ui.log = p.d.createElement("div"); asks.forEach(function (b) { b.click(); }); }
  }
  var sent = p.calls.filter(Boolean).map(function (c) { return c.messages.map(textOf); }), after = p.L.store.get("forge.overlays"), sys = sent[0][0];
  var said = sent.slice(1).map(function (m) { return m[m.length - 1]; });
  g.trials = p.trials; g.cards = cards.length; g.calls = sent.length;
  g.staged = Object.keys(after).filter(function (k) { return JSON.stringify(after[k]) !== JSON.stringify(o[k]); }).map(function (k) { return k + ":" + (o[k] ? o[k].status : "none") + ">" + after[k].status; }).join();
  g.told = notes.join(" / ").slice(0, 300); g.final = String(out.final).slice(0, 200);
  g.asked = said.filter(function (u) { return /Lantern checked your MAKE TILE/.test(u); }).length;
  if (e.t !== undefined && g.trials !== e.t) why.push("trials");
  if (e.card !== undefined && g.cards !== e.card) why.push("cards");
  if (g.staged !== e.s) why.push("staged");
  if (e.asked !== undefined && g.asked !== e.asked) why.push("asked");
  if (e.shows && !said.some(function (u) { return new RegExp(e.shows).test(u); })) why.push("shown");
  if (e.notshows && said.some(function (u) { return new RegExp(e.notshows).test(u); })) why.push("shown so");
  if (e.sys && !new RegExp(e.sys).test(sys)) why.push("system");
  if (e.note && !new RegExp(e.note).test(notes.join(" "))) why.push("note");
  if (e.oneline && !sys.split("\n").some(function (l) { return /^- \u201c/.test(l) && l.indexOf(e.oneline.replace(/\s+/g, " ").replace(/[\u201c\u201d]/g, "\x22").trim()) === 3; })) why.push("name");
  if (e.marks !== undefined) {
    var s = e.marks ? said[0] || "" : sys, a = (/^(<{3,})$/m.exec(s) || [""])[0], b = a.replace(/</g, ">"), t = (r.tile || r.mod)[1];
    if (!a || s.indexOf("\n" + a + "\n" + t + "\n" + b + "\n") < 0 || t.indexOf(b) >= 0) why.push("marks");
  }
  if (/^[ \t*>-]*(?:\d\.)?[ \t]*(?:MAKE TILE #|TRY TILE\b|LOOK\s*:)/m.test(g.final)) why.push("a line of the machine is the answer");
  if (JSON.stringify(T.disk(p, "madetiles.docs")) !== was) why.push("disk");
  if (p.w.RAN_EVIL_CELLS || p.w.EVIL) why.push("RAN");
  g.why = why.join(", ");
  T.closeAll();
  return g;
}
(async function () {
  var right = 0, wrong = 0, known = {}, pages = {}, i, r, g, ok;
  if (!T.built("MADE_TILE_LOOK") || !T.built("FORGE_LOOK")) { console.log("FAIL the modules are not in the page"); process.exit(1); }
  pages.all = await start(kept(), mods());
  pages.one = await start([T.rec("a", "Feed log", "<p>x</p>", D)], {});
  pages.last = await start([], {}); pages.last.M.last = { title: "Miles", html: "<p>1</p>" };
  // asked before any turn: a turn closes the pages
  for (i = 0; i < rows.length; i++) if (rows[i].kind === "question") rows[i].now = see(pages[rows[i].kept], rows[i].q);
  T.closeAll();
  for (i = 0; i < rows.length; i++) {
    r = rows[i];
    if (r.kind === "question") { g = r.now; ok = g === r.expected; delete r.now; }
    else { g = await turn(r); ok = !g.why; }
    if (RECORD) { r.got = g; r.verdict = ok ? "right" : "wrong"; if (ok) delete r.finding; else if (!r.finding) r.finding = r.kind !== "question" ? "?" : /^F/.test(r.expected) || r.expected !== "N" ? "M" : /^F/.test(g) ? "N" : g === "M" || r.set === "clay" ? "H" : "I"; }
    if (ok) { right++; if (r.finding) console.log("mended " + r.id + " finding " + r.finding); }
    else if (r.finding && r.finding !== "?") known[r.finding] = (known[r.finding] || 0) + 1;
    else { wrong++; console.log("FAIL " + r.id + "  " + r.q + "   " + JSON.stringify(g).slice(0, 400)); }
  }
  // finding A's end: an active module staged over is not run at the next start
  var o = mods(), p = await T.boot(T.JS, { prefill: { "forge.overlays": o } }), a = !!p.w.RAN_MY_CELLS;
  o.MY_CELLS.status = "staged"; p = await T.boot(T.JS, { prefill: { "forge.overlays": o } });
  if (!a || p.w.RAN_MY_CELLS || p.w.RAN_WRITER_STAGE) { wrong++; console.log("FAIL a staged module runs at a start, or an active one does not"); } else right++;
  T.closeAll();
  if (RECORD) { fs.writeFileSync(FILE, "[" + rows.map(function (x) { return JSON.stringify(x); }).join(",\n") + "]\n"); console.log("KNOWN = " + JSON.stringify(known)); }
  console.log(rows.length + " inputs: " + right + " right, known wrong " + JSON.stringify(known) + ", " + wrong + " wrong");
  if (!RECORD) Object.keys(KNOWN).concat(Object.keys(known).filter(function (k) { return !(k in KNOWN); })).forEach(function (k) { if ((known[k] || 0) !== (KNOWN[k] || 0)) { wrong++; console.log("FAIL finding " + k + ": " + (known[k] || 0) + " rows, " + (KNOWN[k] || 0) + " when written (fewer: mended, change the count)"); } });
  if (!wrong) console.log("ALL REVIEW LINES 1270 CHECKS PASS");
  process.exit(wrong ? 1 : 0);
})().catch(function (e) { console.log("FAIL threw " + String(e && e.stack || e).slice(0, 500)); process.exit(1); });
