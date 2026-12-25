// review5_voice_chat_1267.js -- the fifth review of Chat's Read aloud (VOICE_REPLY, VOICE_CHAT), of the microphone (RES_MIC, VOICE_CHAT,
// VOICE_TILE_EAR) and of Writer's Read aloud (WRITER_SPEAK), by a reviewer who did not write them. 377 replies as a small model writes
// them and 150 put together at random, each on a page: what a person sees (see(), a walk of the page of this file's own; nothing of
// VOICE_REPLY's) is held against the text handed to the voice, line by line; 35 orders of microphone events by hand and 60 at random;
// 28 documents. No model, no network, no loudspeaker: stand-ins, a second of the page's own waiting made a tenth.
// KNOWN rows were wrong when written, and count only while they are wrong the same way: tests/fixtures/review5_1267_voice_chat/FINDINGS.md.
// About three minutes. Usage: node tests/review5_voice_chat_1267.js [inner source]
"use strict";
var fs = require("fs"), path = require("path"), M = require("./review3_voice_lib.js"), wait = M.K.wait;
var DIR = path.join(__dirname, "fixtures", "review5_1267_voice_chat"), json = function (f) { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); };
var KNOWN = json("known.json"), n = 0, known = 0, fail = 0, seen = {}, count = {}, loose = [], FOUND = process.env.FOUND ? {} : null;
process.on("unhandledRejection", function (e) { loose.push("rejected: " + (e && e.message || e)); });
// grade: RIGHT or what is wrong; how: the way it is wrong, kept in known.json
function row(set, name, grade, how) {
  n++; count[set] = count[set] || {}; count[set][grade] = (count[set][grade] || 0) + 1; how = String(how || "").slice(0, 160);
  if (seen[name]) { fail++; console.log("FAIL two rows named " + name); } seen[name] = 1;
  var k = KNOWN[name]; if (FOUND && grade !== "RIGHT") FOUND[name] = { grade: grade, how: how };
  if (grade === "RIGHT") { if (k) console.log("KNOWN NOW RIGHT (" + k.grade + ") " + name); return; }
  if (k && k.grade === grade && k.how === how) { known++; return; }
  fail++; console.log("FAIL " + name + ": " + grade + " " + how + (k ? "   (known: " + k.grade + " " + k.how + ")" : ""));
}
// ---- what a person sees, as lines: [{t, box}] of each piece of the conversation
var FIX = { "Some lines here are Lantern\u2019s working: see the screen.": 1, "The answer follows.": 2, "A number is missing in a line here: see the screen.": 4,
  "An earlier reply that Lantern sent back is here: see the screen.": 8, "The same reply is here again.": 16, "More is shown here: see the screen.": 32, "Nothing of this reply can be read aloud: see the screen.": 64 };
function flat(t) { return String(t).replace(/\s+/g, " ").trim(); }
function sq(t) { return t.replace(/\s+/g, ""); }
function pre(x) { for (var p = x.parentNode; p && p.nodeType === 1; p = p.parentNode) { if (p.style && p.style.whiteSpace) return /pre/.test(p.style.whiteSpace); if (p.tagName === "PRE") return true; } return false; }
function see(w, top) {
  var out = [], buf = "", box = "";
  function put() { buf.split("\n").forEach(function (l) { l = flat(l); if (l) out.push({ t: l, box: box }); }); buf = ""; }
  (function go(x) {
    if (x.nodeType === 3) { buf += pre(x) ? x.textContent : x.textContent.replace(/\s+/g, " "); return; }
    if (x.nodeType !== 1 || /^(?:STYLE|SCRIPT)$/.test(x.tagName) || x.hidden || w.getComputedStyle(x).display === "none") return;
    var was = box, tag = x.tagName.toUpperCase(), block = /^(?:P|DIV|LI|UL|OL|TR|TD|TH|BR|H\d|SECTION|BLOCKQUOTE|DT|DD|HR|TABLE|PRE|DETAILS|SUMMARY|LABEL)$/.test(tag);
    if (/^(?:BUTTON|SELECT|INPUT|TEXTAREA)$/.test(tag)) { put(); return; }
    if (/^(?:SVG|CANVAS|IMG|VIDEO|AUDIO)$/.test(tag)) { put(); out.push({ t: "<" + tag + ">", box: tag }); return; }
    if (block) put(); if (/^(?:TABLE|DETAILS|PRE)$/.test(tag)) box = box || tag;
    if (tag === "DETAILS" && !x.open) { if (x.firstElementChild) go(x.firstElementChild); } else [].forEach.call(x.childNodes, go);
    if (block) put(); box = was;
  })(top); put(); return out;
}
function kind(x) {
  if (x.style.marginLeft === "auto" || /margin-left:\s*auto/.test(x.getAttribute("style") || "")) return "me";
  if (x.style.maxWidth === "92%") return x.firstChild && x.firstChild.style && /mono/.test(x.firstChild.getAttribute("style") || "") ? "tool" : "reply";
  return x.tagName.toLowerCase() + "." + (x.getAttribute("class") || "");
}
function dump(w, me) { var o = [], x = me.nextSibling; for (; x && kind(x) !== "me"; x = x.nextSibling) if (!/vc-/.test(kind(x))) o.push({ k: kind(x), l: see(w, x) }); return o; }
// ---- for each line, the fixed sentences that would be true of it (bits, as in FIX)
function lines(d) {
  var L = [], prev = null;
  d.forEach(function (p, i) {
    var txt = p.l.map(function (l) { return l.t; }).join("\n"), after = [], z, sent, same = false, tools = [], heads = [], answer = "", first = true, inn = false;
    if (p.k === "reply") {
      for (z = i + 1; z < d.length && d[z].k !== "reply"; z++) after.push(d[z]);
      sent = after.some(function (a) { return /^p\.muted/.test(a.k) && /^Lantern [\s\S]*again\u2026$/.test(a.l.map(function (l) { return l.t; }).join(" ")); }); same = prev === txt; prev = txt;
      after.forEach(function (a) { if (a.k === "tool") a.l.forEach(function (l) { tools.push(l.t); }); if (/la-make/.test(a.k) && a.l[0]) heads.push(a.l[0].t); if (/physresult/.test(a.k) && !answer && a.l[0]) answer = a.l[0].t; });
    }
    p.l.forEach(function (l, q) {
      var ok = 0, m, e, t = l.t;
      if (p.k === "reply") {
        ok = (sent ? 8 : 0) | (same ? 16 : 0); m = /^\**MAKE ([A-Z][A-Z ]*): ?(.*?)\**$/.exec(t);
        if (m) { inn = false; for (e = q + 1; e < p.l.length && !/^\**END\b/.test(p.l[e].t); e++) { /* on */ } inn = e < p.l.length && heads.some(function (h) { return /^Lantern made /.test(h) && (!m[2] || sq(h).indexOf(sq(m[2])) >= 0); }); }
        if (inn) { ok |= 1; if (/^\**END\b/.test(t)) inn = false; }
        if (/^=/.test(t)) tools.forEach(function (x, k) { if (sq(x) === sq(t) && /^-> (?!error)/.test(tools[k + 1] || "")) ok |= 1; });
        if (/^ANSWER:/.test(t) && first) { first = false; if (answer) ok |= 2; }
        // a mark in a call, in quotes after $, or in a tag is a program's, and no number is missing there
        if (/\{\s*(?:result|ans)\d*\s*\}/i.test(t) && !/\$\{|<\/|\\[a-z]+\{|\w\(.*["'].*\{/.test(t)) ok |= 4;
      } else if (p.k === "tool" || /^p\.muted/.test(p.k) && /\u2026$/.test(txt)) ok = 1;
      else if (/physresult/.test(p.k)) ok = /\?|\{\s*(?:result|ans)\d*\s*\}/i.test(t) ? 4 : 0;
      else if (l.box || /la-sources/.test(p.k) || /^\d+:\d\d$/.test(t)) ok = 32;
      L.push({ t: t, ok: ok });
    });
  });
  return L;
}
var RULE = /^[-|=:\s_.\u2026\u2013\u2014]+$/;   // dots or a drawn rule: a fault only where the row says that it is needed
// the way through page and words with the fewest faults -> {unseen, silent, rules, untrue}
function judge(L, items) {
  var I = items.length, J = L.length, memo = new Map(), i = 0, j = 0, m = 0, a, o = { unseen: [], silent: [], rules: [], untrue: [] };
  function f(i, j, m) { // m: the sentences told since the last line read; 128: a line was left out for them
    var key = (i * (J + 1) + j) * 256 + m, g = memo.get(key), c = 1e9, h = null, v, ok; if (g) return g;
    var idle = m & 127 && !(m & 192) ? 5 : 0; if (i === I && j === J) c = idle;
    if (i < I && FIX[items[i]]) { v = f(i + 1, j, m | FIX[items[i]])[0] + .001; if (v < c) { c = v; h = "told"; } }
    if (i < I && j < J && L[j].t === items[i]) { v = f(i + 1, j + 1, 0)[0] + idle; if (v < c) { c = v; h = "read"; } }
    if (i < I && !FIX[items[i]]) { v = f(i + 1, j, m)[0] + 100; if (v < c) { c = v; h = "unseen"; } }
    if (j < J) { ok = L[j].ok & m || m & 64; v = f(i, j + 1, m & 127 ? m | 128 : m)[0] + (ok ? .0001 : RULE.test(L[j].t) ? .5 : m ? 5 : 10); if (v < c) { c = v; h = ok ? "left" : RULE.test(L[j].t) ? "rules" : m ? "untrue" : "silent"; } }
    memo.set(key, g = [c, h]); return g;
  }
  while (i < I || j < J) {
    a = f(i, j, m)[1];
    if (a === "told") m |= FIX[items[i++]]; else if (a === "read") { i++; j++; m = 0; } else if (a === "unseen") o.unseen.push(items[i++]);
    else { if (a !== "left") o[a].push(L[j].t); j++; if (m) m |= 128; }
  }
  return o;
}
function grade(r, d, button, said) {
  var L = lines(d), items = said.split(/\n+/).map(flat).filter(Boolean), o = judge(L, items), all = items.join(" "), miss;
  if (o.unseen.length) return ["UNSEEN", o.unseen[0]]; if (o.silent.length) return ["SILENT", o.silent[0]];
  miss = r.hear.filter(function (h) { return all.indexOf(h) < 0; });
  if (miss.some(function (h) { return o.rules.indexOf(h) >= 0; })) return ["SILENT", o.rules[0]];
  if (o.untrue.length) return ["FALSE", o.untrue[0]]; if (r.never.some(function (h) { return all.indexOf(h) >= 0; })) return ["FALSE", r.never[0]];
  if (!button && L.length) return ["NOBUTTON", ""]; if (L.length && !items.length) return ["SILENT", "nothing was handed over"];
  return miss.length ? ["OVER", miss[0]] : ["RIGHT", ""];
}
async function ask(s, q, reps) { var log = s.log(), had = log.children.length, x; await s.ask(q, reps.map(function (r) { return r === null ? { fail: "Failed to fetch" } : { text: r }; })); await wait(10); for (x = log.children[had]; x && kind(x) !== "me"; x = x.nextSibling) { /* on */ } return x; }
function press(s, me) { var x = me.nextSibling; while (x && kind(x) !== "me" && !/vc-read/.test(kind(x))) x = x.nextSibling; s.says.length = 0; if (x && kind(x) !== "me") x.click(); else x = null; return { button: !!x, said: s.says.join("\n\n") }; }
async function replies() {
  var s = await M.page(null, { mute: true }), R = json("replies.json"), i, r, me, d, p, g, T = { tries: 0, missed: 0 };
  for (i = 0; i < R.length; i++) {
    r = R[i]; await s.fresh(); me = await ask(s, r.q || "how much should i give and what must i watch for", r.replies); d = dump(s.w, me); p = press(s, me); g = grade(r, d, p.button, p.said);
    row("replies, set " + r.set, r.id + (r.safety ? "" : " (no safety)"), g[0], g[1]);
    // this judge tried on itself: with a line gone, or one more, it says so
    var it = p.said.split(/\n+/).map(flat).filter(Boolean), k = i % (it.length || 1), L = lines(d);
    if (it[k] && !FIX[it[k]] && !FIX[it[k - 1]] && !FIX[it[k + 1]] && !RULE.test(it[k])) { T.tries++; if (!judge(L, it.slice(0, k).concat(it.slice(k + 1))).silent.length) T.missed++; }
    T.tries++; if (!judge(L, it.concat("Nobody wrote 7 mg.")).unseen.length) T.missed++;
  }
  row("replies, by hand", "the judge itself", !T.missed && T.tries > 500 ? "RIGHT" : "FALSE", JSON.stringify(T));
  // ---- put together at random
  var seed = 1225, no = 0; function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; } function P(a) { return a[Math.floor(rnd() * a.length)]; }
  function warn() { return P(["Never give it to a baby", "Do not mix it", "Give 5 mL", "**Do not** go over 60 mg", "- wash 2 times", "3. wait 10 minutes", "Is it hot?", "NEED: his weight", "SOURCE: the label", "`5 mL` only", "| 5 kg | 75 mg |", "5 kg = 75 mg", "{brown} is live", "\u00bfTiene fiebre?", "\u4e0d\u8981 4 \u7247", "dose = 3;", "ANSWER 5", "Answer: {ans} mg", "{result} mg", "LOOKUP: x"]) + " (" + ++no + ")"; }
  function sum() { return P(["= 15*12", "= 9/3", "=ANS*2", "= 5 mg", "= 1/0", "= 2 tablets", "= 10-15", "= ANS1+1", "= x*2", "== 5 =="]); }
  function ans() { return P(["ANSWER: {result} mg", "ANSWER: The dose is {result} mg, max 4", "ANSWER: {ANS1} then {ANS2}?", "ANSWER: 5 mL", "**ANSWER:** {result}", "ANSWER: Is it {result}?", "ANSWER: ? mg", "ANSWER: Ask a nurse", "ANSWER: {result} {brown}", "ANSWER: {result}.\nNever twice."]); }
  function block() { return P(["MAKE ", "MAKE ", "**MAKE "]) + P(["TABLE: Doses", "TABLE: ", "TABLE: Food", "CHART: Doses"]) + "\n" + P(["kg | mg\n5 | 75", "kg | mg\n5 | 75", "nonsense 7", ""]) + P(["", "\n" + warn()]) + P(["\nEND", "\nEND", "", "\n**END**", "\nEND here\nEND"]); }
  function fence() { return "```" + P(["", "python"]) + "\n" + P(["for i in range(3):\n    print(i)", "5 kg 75 mg\n10 kg 150 mg", "= 3*4", "pump on 5 min;"]) + P(["\n```", ""]); }
  function rep() { var k = 1 + Math.floor(rnd() * 6), o = []; while (k--) o.push(P([warn, warn, warn, sum, sum, ans, block, fence])()); return o.join(P(["\n", "\n", "\n\n"])); }
  for (i = 1; i <= 150; i++) { if (rnd() < .7) await s.fresh(); r = [rep()]; while (rnd() < .35) r.push(rnd() < .2 ? null : rep()); me = await ask(s, "15 mg for each kg, 12 kg, 9 and 3", r); d = dump(s.w, me); p = press(s, me); g = grade({ hear: [], never: [] }, d, p.button, p.said); row("replies, at random", "random reply " + i, g[0], g[1]); }
  if (s.errs.length) loose = loose.concat(s.errs);
}
// ---- the microphone
async function mic() {
  var s = await M.page(null, { mute: true, before: function (x) { var st = x.setTimeout; x.setTimeout = function (f, ms) { return st.call(x, f, ms === 1000 ? 100 : ms); }; } }), w = s.w, E = json("events.json"), nav = w.navigator.mediaDevices, ask0 = nav.getUserMedia, pend = [], mode = "ok", i, k, x, ev, arg, bad, was, both, sent;
  function no(name) { var e = new Error(name === "NotFoundError" ? "Requested device not found" : "Permission denied"); e.name = name; return e; }
  nav.getUserMedia = function () { if (mode === "deny" || mode === "none") return Promise.reject(no(mode === "none" ? "NotFoundError" : "NotAllowedError")); if (mode === "ok") return ask0.call(nav); return new Promise(function (ok, not) { pend.push(function (y) { if (y) ask0.call(nav).then(ok, not); else not(no("NotAllowedError")); }); }); };
  function answer(y) { pend.splice(0).forEach(function (f) { f(y); }); }
  function talk() { return s.buttons(/^(?:Talk|Stop)$/)[0]; } function line() { return s.log().nextSibling.textContent; }
  function tile() { return s.log() ? null : s.buttons(/^(?:Listen|Stop)$/)[0]; }
  function wrong() {
    var on = w.live(), l, t; if (on > 1) return ["TWO", on + " on"];
    if (s.log()) { l = line(); t = talk().textContent; if (/Listening/.test(l) && !on) return ["LIE", l]; if (on && t !== "Stop") return ["HOT", "the button says " + t]; if (on && !/Listening|Waiting for sound|Working/.test(l)) return ["HOT", "the line says \u201c" + l + "\u201d"]; if (/Waiting/.test(l) && t !== "Stop") return ["LIE", l]; return null; }
    t = tile(); if (t && /Speak, then pause\./.test(t.parentNode.parentNode.textContent) && !on) return ["LIE", "the tile says Speak"]; if (on && !(t && t.textContent === "Stop")) return ["HOT", "nothing on the page says so"]; return null;
  }
  var DO = {
    talk: function () { if (s.log()) talk().click(); }, both: function () { if (s.log() && s.tick()) { s.tick().click(); both = both || s.tick().checked; } }, type: function (t) { if (s.log()) s.type(t); },
    send: function () { if (s.log()) { sent = true; s.press(/^Send$/); } }, enter: function () { if (s.log()) { sent = true; s.input().dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); } },
    sound: function () { if (w.live()) w.hearing(0.13, false); }, loud: function () { if (w.live()) w.hearing(0.6, true); }, "loud+still": function () { if (w.live()) { w.hearing(0.6, true); w.hearing(1.6, false); } },
    read: function () { if (s.log()) s.press(/^(?:Read aloud|Stop reading)$/); }, answer: function () { return s.ask("is it on", "The pump is on."); },
    ok: function () { mode = "ok"; }, hold: function () { mode = "hold"; }, deny: function () { mode = "deny"; }, none: function () { mode = "none"; }, grant: function () { answer(true); }, refuse: function () { answer(false); },
    home: function () { w.location.hash = "home"; }, chat: function () { w.location.hash = "chat"; }, voice: function () { w.location.hash = "voice"; }, listen: function () { if (tile()) tile().click(); }, wait: function (t) { return wait(+t); }
  };
  for (i = 0; i < E.length; i++) {
    mode = "ok"; pend = []; both = sent = false; await s.home(); await s.chat(); s.queue = ["The pump is on."]; s.delay = i % 2 ? 30 : 0; s.type(""); bad = null; await wait(10);
    for (k = 0; k < E[i].events.length && !bad; k++) {
      x = E[i].events[k]; ev = x.split(" ")[0]; arg = x.slice(ev.length + 1); was = s.asked.length; await DO[ev](arg); await wait(ev === "wait" ? 1 : ev === "home" || ev === "chat" || ev === "voice" ? 40 : k % 3 ? 25 : 3);
      if (!both && ev !== "send" && ev !== "enter" && ev !== "answer" && !sent && s.asked.length > was) bad = ["SENT", "after " + x];
      if (!bad && wrong()) { x = wrong(); await wait(30); bad = wrong() && wrong()[0] === x[0] ? x : null; }
    }
    if (!bad && /^off/.test(E[i].end)) { if (w.live()) bad = ["HOT", "on at the end"]; else if (s.log() && talk().textContent !== "Talk") bad = ["LIE", "off, and the button says Stop"]; }
    if (!bad && /not sent/.test(E[i].end) && s.asked.length > was) bad = ["SENT", "at the end"];
    if (!bad && /box empty/.test(E[i].end) && s.input().value) bad = ["HOT", "it wrote down: " + s.input().value];
    if (!bad && E[i].end === "waits" && !/^Waiting for sound from the microphone\. Allow it if the browser asks\.$/.test(line())) bad = ["LIE", line()];
    answer(true); await s.home(); await wait(20); if (!bad && w.live()) bad = ["HOT", "on after Chat was left"];
    row(/^random/.test(E[i].name) ? "microphone, at random" : "microphone, by hand", "mic: " + E[i].name, bad ? bad[0] : "RIGHT", bad && bad[1]);
  }
  if (s.errs.length) loose = loose.concat(s.errs);
}
// ---- Writer, with a device's voice stood in for
async function writer() {
  var s = await M.page(null, { device: M.VOICES, how: { ms: 4 } }), w = s.w, S = w.speechSynthesis, D = json("documents.json"), cfg, k, told, i, d, pg, left, now = function () { return s.d.querySelector(".lc-saynow").textContent; };
  S.cancel = function () {}; S.speak = function (u) {
    var c = cfg, at = ++k; told.push(u.text);
    setTimeout(function () { if (c.fail && (!c.at || c.at === at)) { u.onerror({ error: c.fail }); return; } if (!(c.noStart && (!c.only || c.only === at))) u.onstart({}); setTimeout(function () { u.onend({}); }, 2); }, 1);
  };
  async function read() { k = 0; told = []; s.press(/^\u25b6 Read$/); await M.until(function () { return /^(?:Finished.*)?$/.test(now()); }, 20000); }
  for (i = 0; i < D.length; i++) {
    d = D[i]; cfg = d.how || {}; w.location.hash = "home"; await wait(25); w.Lantern.writerDocs.open(w.Lantern.writerDocs.create(d.id, d.html)); await M.until(function () { return s.d.querySelector(".page.print-area") && s.buttons(/^Read aloud$/).length; });
    pg = s.d.querySelector(".page.print-area"); s.press(/^Read aloud$/); w.getSelection().removeAllRanges();
    if (d.cursor) { var r = w.document.createRange(); r.setStart(pg.querySelector("p").firstChild, d.cursor); r.collapse(true); w.getSelection().addRange(r); }
    await read(); if (d.second) await read(); if (d.stop) { s.press(/^\u25a0 Stop$/); }
    // what no sentence handed over held; stops and quotes alone are nothing to read
    left = sq(pg.textContent); told.forEach(function (t) { left = left.replace(sq(t), function () { return "|"; }); }); left = left.replace(/[|.?!,\u2026\u3002"'()\u201c\u201d]+/g, "");
    var alone = now() === "Finished.", bad = alone && (left ? "not handed over: " + left.slice(0, 60) : cfg.noStart || cfg.fail ? "none of them was told as begun" : "");
    row("Writer", "Writer: " + d.id, bad ? "FALSE" : "RIGHT", bad);
  }
  if (s.errs.length) loose = loose.concat(s.errs);
}
(async function () {
  await replies(); await mic(); await writer();
  loose = loose.filter(function (x, i) { return loose.indexOf(x) === i; }); if (loose.length) { fail++; console.log("FAIL errors on the page: " + loose.slice(0, 3).join(" / ")); }
  Object.keys(KNOWN).forEach(function (k) { if (!seen[k]) { fail++; console.log("FAIL known, and no such row: " + k); } });
  Object.keys(count).forEach(function (k) { console.log(k + ": " + Object.keys(count[k]).sort().map(function (g) { return g + " " + count[k][g]; }).join(", ")); });
  if (FOUND) fs.writeFileSync(process.env.FOUND, JSON.stringify(FOUND, null, 1) + "\n");
  console.log(n + " rows, " + known + " known, " + fail + " fail"); if (!fail) console.log("ALL REVIEW5 VOICE CHAT 1267 CHECKS PASS"); process.exit(fail ? 1 : 0);
})();
