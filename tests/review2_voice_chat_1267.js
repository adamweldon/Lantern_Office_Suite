// review2_voice_chat_1267.js -- the second review of Talk, Back and forth and Read aloud in Chat (VOICE_CHAT, VOICE_REPLY),
// of Lantern.voice (VOICE, RES_REPLY, RES_MIC, RES_PLAY) and of the voice lent to a browser that has none (VOICE_STANDIN,
// VOICE_NOTE), by a reviewer who did not write them. Every kind of reply is written as a model writes it, the page works on
// it, and what the page shows is held against the words handed to the voice. No model, no network, no live microphone or
// loudspeaker: the sound card, the microphone and the device's voices are stand-ins (voice_kit_1267.js).
// KNOWN rows were wrong when written: counted, not failing; the number is the finding's in
// tests/fixtures/review2_1267_voice_chat/FINDINGS.md. What needs a real browser: tests/browser/review2_voice_chat_1267.py.
// Since the floor (agent/orders/2026-12-24-voice-floor/RULING.md, C, C2 and F2) a line is read as it stands on the page, or a fixed sentence
// stands for it: what that changed in the reviewer's rows is in ruled.json beside them, and in gap() below.
// Usage: node tests/review2_voice_chat_1267.js [inner source]
"use strict";
var fs = require("fs"), path = require("path"), J = require("jsdom"), K = require("./voice_kit_1267.js");
var DIR = path.join(__dirname, "fixtures", "review2_1267_voice_chat"), IN = JSON.parse(fs.readFileSync(path.join(DIR, "replies.json"), "utf8")), HEARD = JSON.parse(fs.readFileSync(path.join(DIR, "heard.json"), "utf8")), KNOWN = JSON.parse(fs.readFileSync(path.join(DIR, "known.json"), "utf8"));
var RULED = JSON.parse(fs.readFileSync(path.join(DIR, "ruled.json"), "utf8")); IN.forEach(function (r) { Object.assign(r, RULED[r.id]); });
var GAP = "A number is missing in a line here: see the screen.", WORK = /Some lines here are Lantern\u2019s working: see the screen\./, NONE = "Nothing of this reply can be read aloud: see the screen.";
var n = 0, known = 0, now = 0, fail = 0, seen = {}, loose = [];
function row(name, right, info) {
  var f = KNOWN[name]; n++;
  if (seen[name]) { fail++; console.log("FAIL two rows named " + name); } seen[name] = 1;
  if (right && f) { now++; console.log("KNOWN NOW RIGHT (" + f + ") " + name); }
  else if (!right && f) { known++; console.log("KNOWN (" + f + ") " + name + "  " + String(typeof info === "string" ? info : JSON.stringify(info)).slice(0, 200)); }
  else if (!right) { fail++; console.log("FAIL " + name + "  " + String(typeof info === "string" ? info : JSON.stringify(info)).slice(0, 500)); }
}
process.on("unhandledRejection", function (e) { loose.push("rejected: " + (e && e.message || e)); });
process.on("uncaughtException", function (e) { loose.push("thrown: " + (e && e.message || e)); });
var LONG = 20000, wait = K.wait, until = function (f, ms) { return K.until(f, ms || LONG); };
var ENGINE = K.res.concat(["VOICE", "VOICE_NOTE", "VOICE_STANDIN"]);
// the two modules split off in round two are cut with the module that uses each (absent before round two)
var WITH = { VOICE_REPLY: "VOICE_REPLY_SUMS", VOICE_CHAT: "VOICE_HEARD" };
function there(m) { return K.src.indexOf("// MODULE: " + m + " - START\n") >= 0; }
function cut(names) { return names.concat(names.map(function (m) { return WITH[m]; }).filter(function (m) { return m && there(m); })).reduce(function (t, m) { var a = t.indexOf("// MODULE: " + m + " - START\n"), e = "// MODULE: " + m + " - END\n", b = t.indexOf(e); if (a < 0 || b < 0) throw Error("no module " + m); return t.slice(0, a) + t.slice(b + e.length); }, K.src); }

// ---- the whole page with a stand-in model. mute: the words are kept and nothing is spoken
async function page(src, mute) {
  var s = { errs: [], asked: [], queue: [], says: [], delay: 0 }, vc = new J.VirtualConsole();
  vc.on("jsdomError", function (e) { var m = String(e.detail && e.detail.message || e.message); if (!/Not implemented/.test(m)) s.errs.push(m.slice(0, 200)); });
  var w = s.w = new J.JSDOM(src, { url: "https://example.org/", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc, beforeParse: function (x) {
    x.scrollTo = function () {}; K.sound(x); K.mic(x); s.adds = {};
    var add = x.EventTarget.prototype.addEventListener; x.EventTarget.prototype.addEventListener = function (t) { var k = this === undefined || this === x ? "window " + t : this === x.document ? "document " + t : ""; if (k) s.adds[k] = (s.adds[k] || 0) + 1; return add.apply(this, arguments); };
    // jsdom loses "margin-left:auto" after "margin:6px 0", by which the page knows the person's own bubble: put back as a browser has it
    var attr = x.Element.prototype.setAttribute; x.Element.prototype.setAttribute = function (k, v) { attr.apply(this, arguments); if (k === "style" && /margin-left:auto/.test(v)) this.style.marginLeft = "auto"; };
    x.fetch = function (u, o) { var b = null; try { b = JSON.parse(o.body); } catch (e) { /* not a question */ } if (!b || !b.messages) return Promise.reject(new Error("no network")); s.asked.push(JSON.stringify(b)); var r = s.queue.length > 1 ? s.queue.shift() : s.queue[0];
      return new Promise(function (ok, no) { setTimeout(function () { if (r && r.fail) no(new Error(r.fail)); else ok({ ok: true, status: 200, json: function () { return Promise.resolve({ choices: [{ message: { content: r } }] }); } }); }, s.delay); }); };
  } }).window, d = s.d = w.document;
  await until(function () { return d.querySelectorAll(".tile").length > 20; }, 90000);
  w.Lantern.store.set("assist.endpoint", "http://127.0.0.1:11434/v1/chat/completions"); w.Lantern.store.set("ai.mode", "server");
  var V = s.V = w.Lantern.voice;
  if (V) { var say = V.say, hear = V.listen; s.ear = { text: "can i drink this", sure: 0.95 };
    V.say = function (t, o) { s.says.push(t); return mute ? { done: Promise.resolve(true), error: null, unread: { count: 0, first: "", say: "", all: false }, stop: function () {} } : say(t, o); };
    // the ear's answer stood in for; the microphone's own part is the page's
    V.listen = function (o) { var h = hear(o); h.done = h.done.then(function (r) { if (r.spoke) { r.text = s.ear.text; r.words = s.ear.text.split(" ").map(function (x) { return { word: x, sure: s.ear.sure, others: ["other"] }; }); } return r; }); return h; }; }
  s.log = function () { return d.querySelector("[aria-label=\"Conversation\"]"); }; s.input = function () { return d.querySelector("[aria-label=\"Message\"]"); }; s.tick = function () { return d.querySelector("[aria-label=\"Back and forth\"]"); };
  s.buttons = function (re) { return [].filter.call(d.querySelectorAll("button"), function (b) { return re.test(b.textContent); }); };
  s.press = function (re) { var b = s.buttons(re); if (b.length) b[b.length - 1].click(); return b.length; };
  s.last = function () { var p = s.log().querySelectorAll("p"); return p.length ? p[p.length - 1].textContent : ""; };
  s.home = async function () { w.location.hash = "home"; await until(function () { return !s.log(); }); };
  s.chat = async function () { w.location.hash = "chat"; await until(s.log); await wait(20); };
  s.idle = async function () { var calm = 0; await until(function () { calm = s.log().nextSibling.textContent === "" ? calm + 1 : 0; return calm > 4; }, 60000); await wait(15); };
  s.type = function (t) { s.input().value = t; s.input().dispatchEvent(new w.Event("input", { bubbles: true })); };
  s.speak = async function () { await until(function () { var b = w.boxes[w.boxes.length - 1]; return w.live() && b && b.onaudioprocess; }); w.hearing(1, true); w.hearing(1.5, false); };
  s.ask = async function (q, a) { var log = s.log(), had = log.children.length, k = s.asked.length; s.queue = [].concat(a); s.input().value = q; s.press(/^Send$/); await wait(5); await s.idle(); return { nodes: [].slice.call(log.children, had + 1), asked: s.asked.slice(k) }; };
  return s;
}
// what a person sees of an element (no closed part, no picture)
function sight(x) {
  if (x.nodeType === 3) return x.textContent; if (x.nodeType !== 1 || x.style && x.style.display === "none" || /^(STYLE|SCRIPT|svg|CANVAS|BUTTON)$/i.test(x.tagName)) return "";
  if (x.tagName === "DETAILS" && !x.open) return x.firstChild.textContent + "\n";
  return [].map.call(x.childNodes, sight).join("") + (/^(P|DIV|LI|TR|BR|PRE|H\d|TD|TH)$/.test(x.tagName) ? "\n" : "");
}
var norm = function (t) { return String(t).toLowerCase().replace(/[\u2019\u2018]/g, "'").replace(/\u2212/g, "-"); };
function tokens(t) { return norm(t).match(/\d+(?:[.,:\/]\d+)*|[a-z\u00c0-\u024f]{4,}/g) || []; }
function numbers(t) { return (norm(t).match(/\d+(?:[.,:\/]\d+)*/g) || []); }
// what of the last reply and of what Lantern put under it a person should hear, and does not; and numbers heard that are nowhere on the page
function compare(r, nodes, words) {
  var bub = nodes.filter(function (x) { return x.style.maxWidth === "92%" && !/mono/.test(x.firstChild.style.fontFamily); }), lastB = bub[bub.length - 1], at = nodes.indexOf(lastB), out = { unread: [], unseen: [], told: "" };
  var t = lastB ? sight(lastB) : "", ls = t.split("\n"), keep = [], inn = false, saidMade = /Lantern (?:made|could not make)/.test(words), code = lastB ? [].map.call(lastB.querySelectorAll("code"), function (c) { var a = c.previousSibling; return (!a || /\n$/.test(a.textContent)) && !/^\s*=/.test(c.textContent) ? c.textContent : ""; }).join("\n") : "";
  var hasBlock = false, gaps = [], sums = nodes.slice(at + 1).filter(function (x) { return x.style.maxWidth === "92%"; }).map(function (x) { return x.textContent; }).join("\n"), answer = nodes.slice(at + 1).filter(function (x) { return /physresult/.test(x.className); }).map(function (x) { return x.textContent; })[0];
  // a line in which the page shows a mark and no number: the fixed sentence is heard, and no word of the line. An ANSWER line the page shows filled in is held against that
  function gap(l) { return /\{\s*(?:result|ans)\d*\s*\}/i.test(l) && (!/^\s*ANSWER:/.test(l) || !answer || asks(answer) > asks(l)); }
  function asks(t) { return t.split("?").length; }
  ls.forEach(function (l) {
    if (/^MAKE (?!SURE|TEA)[A-Z ]+:/.test(l)) { inn = true; hasBlock = true; return; }
    if (gap(l)) { gaps.push(l); return; }
    if (/^\s*=/.test(l) && WORK.test(words) && sums.replace(/ /g, "").indexOf(l.replace(/ /g, "") + "\n->") >= 0 && !/-> error/.test(sums)) return;   // worked out by Lantern, and told
    if (inn) { if (/^\s*END\s*$/.test(l) || !l.trim()) inn = false; return; }
    if (/^\s*=\s*(?:[-+]?[\d(.]|[A-Z]+[\d(])/.test(l) && !/^\s*= +[\d.]+(?: to [\d.]+)? *[a-z%]/i.test(l)) return;   // a sum for Lantern
    if (/^\s*(?:QUOTE|SOURCES?|LOOKUP|EXAMPLE|END PROPOSE|PROPOSE)\b/.test(l) || /^\u2193 /.test(l)) return;
    if (code && l.trim() && code.indexOf(l.trim()) >= 0) return;
    keep.push(l);
  });
  var heard = norm(words), under = nodes.slice(at + 1).filter(function (x) { return !/vc-/.test(x.className); }), after = [];
  under.forEach(function (x) {
    var g = /la-ground/.test(x.className);
    if (/physresult/.test(x.className) && gaps.some(function (l) { return asks(x.textContent) > asks(l); })) return;   // told with its line
    if (/physresult/.test(x.className)) after.push(sight(x));
    else if (x.tagName === "P" && !/\u2026$/.test(x.textContent)) after.push(sight(x));
    else if (g) after.push(sight(x).split("\n").filter(function (l) { return /AI\u2019s own reasoning|does not say it/.test(l); }).join("\n"));
    else [].forEach.call(x.querySelectorAll ? x.querySelectorAll(".danger") : [], function (y) { after.push(sight(y)); });
  });
  var vis = keep.join("\n").replace(/\bNEED:|\bANSWER:|\bMAKE SURE:|\bMAKE TEA:/g, "");
  // a citation mark is one only where the page shows a passage of that number
  var src = nodes.filter(function (x) { return /la-sources/.test(x.className); }).length ? nodes.filter(function (x) { return /la-sources/.test(x.className); }).pop().querySelectorAll("*").length : 0;
  if (src || r.cites) vis = vis.replace(/\[1\]|\[2\]|\[2, 3\]/g, "");
  vis = vis.replace(/\{[^}\n]*\}/g, "");
  tokens(vis + "\n" + after.join("\n").replace(/\{[^}\n]*\}/g, "")).forEach(function (k) { if (heard.indexOf(k) < 0 && out.unread.indexOf(k) < 0) out.unread.push(k); });
  if (gaps.length && words.indexOf(GAP) < 0) out.told = "a number is missing on the page and it is not said";
  gaps.forEach(function (l) { l.replace(/^\s*ANSWER:/, "").split(/\{[^{}]*\}|(?:[.]\s)/).forEach(function (p) { if (p.trim().length > 6 && words.indexOf(p.trim()) >= 0) out.told = "part of a line with a missing number is read: " + p; }); });
  if (r.marks && (!/\{result/.test(answer || "") || words.split("\n").indexOf(answer) < 0)) out.told = "the answer is not read as the page shows it: " + answer;
  if (hasBlock && !saidMade) out.told = "what Lantern made, or did not make, is not said";
  if (code.trim() && !/not read/.test(words) && tokens(code).some(function (k) { return heard.indexOf(k) < 0; })) out.told = "code left out and not said";
  // numbers heard: each is on the page
  var all = norm(nodes.filter(function (x) { return !/vc-/.test(x.className); }).map(sight).join("\n"));
  numbers(words).forEach(function (k) { if (all.indexOf(k) < 0 && !numbers(all).some(function (x) { return Math.abs(+x - +k) < 0.0006 * Math.abs(+k); })) out.unseen.push(k); });
  // a step's {result} read as another step's number
  var bad = [];
  r.steps && r.steps.forEach(function (p) { if (!new RegExp(p).test(words)) bad.push(p); });
  (r.must || []).forEach(function (p) { if (words.indexOf(p) < 0) out.unread.push(p); });
  if (bad.length) out.step = bad;
  return out;
}
var SHEET = { title: "Shopping", rows: [["Item", "Qty", "Price", "Cost"], ["Bread", 2, 1.5], ["Rice", 5, 0.8], ["Beans", 3, 1.2], ["Oil", 1, 4]] }, FILM = { name: "Harvest", fps: 30, clips: [{ name: "street.mp4", len: 8 }, { name: "garden.mp4", len: 6, from: 2 }] };
function opened(w, what) { var D = w.Lantern.aiDoors; if (what === "sheet") D.stand("sheet", D.get("sheet").fromSpec(SHEET)); if (what === "film") D.stand("video", D.get("video").fromSpec(FILM)); }

// A and B: what is sent, what is shown, what is read
async function replies() {
  var s = await page(K.src, true), c = await page(cut(["VOICE_CHAT", "VOICE_REPLY"]), true), i, r, a, b, x, words, o, html, differ = [], shown = [], prompts = 0;
  html = function (ns) { return ns.filter(function (y) { return !/vc-/.test(y.className); }).map(function (y) { return y.outerHTML; }).join("\n"); };
  await s.chat(); await c.chat();
  for (i = 0; i < IN.length; i++) {
    r = IN[i];
    if (!r.follows && i % 3) { await s.home(); await s.chat(); await c.home(); await c.chat(); }
    if (r.open) { opened(s.w, r.open); opened(c.w, r.open); }
    a = await s.ask(r.q, r.replies); b = await c.ask(r.q, r.replies); prompts += a.asked.length;
    if (JSON.stringify(a.asked) !== JSON.stringify(b.asked)) differ.push(r.id);
    if (html(a.nodes) !== html(b.nodes)) shown.push(r.id);
    if (r.replies[0].fail) { row("read: " + r.id + ": said on the page", /Could not reach the model/.test(html(a.nodes))); continue; }
    s.says.length = 0; x = a.nodes.filter(function (y) { return /vc-read/.test(y.className); })[0]; if (x) x.click(); words = s.says.join("\n"); await wait(3); if (process.env.WORDS) fs.appendFileSync(process.env.WORDS, JSON.stringify([r.id, words]) + "\n");
    o = compare(r, a.nodes, words);
    if (r.says) { row("read: " + r.id, words === r.says, words); continue; }
    if (r.quiet) { row("read: " + r.id, !words, words); continue; }
    row("read: " + r.id, !o.unread.length && !o.unseen.length && !o.told && !o.step && (r.marks || !/\bresult\b(?! is good)/.test(words.replace(/computed result|Lantern\u2019s result|own results?|typed (?:a )?results?|put \{result\}/g, ""))), { unread: o.unread.slice(0, 8), unseen: o.unseen, told: o.told, step: o.step, read: words.slice(0, 120) });
  }
  row("what is sent to the model is byte for byte the same without VOICE_CHAT and VOICE_REPLY (" + IN.length + " conversations)", !differ.length && prompts > 200, differ);
  row("what Chat shows is the same but for the button Read aloud", !shown.length, shown);
  s.press(/^Read aloud$/); await s.home(); await c.home(); await s.chat(); await c.chat(); a = await s.ask("and again", "It is 5."); b = await c.ask("and again", "It is 5."); row("Chat opened again after all that: the same is sent", a.asked.join() === b.asked.join() && a.asked.length === 1, a.asked.length);
  row("no error on the page in all that", !s.errs.length && !c.errs.length, s.errs.concat(c.errs)); s.w.close(); c.w.close();
}

// C: Talk, Back and forth, leaving
async function talking() {
  var s = await page(K.src), w = s.w, k, i, q, x; await s.chat(); s.queue = ["The pump is on. The tap is shut."];
  var talk = function () { s.press(/^(?:Talk|Stop)$/); }, face = function () { return s.buttons(/^(?:Talk|Stop)$/)[0].textContent; }, live = function () { return w.live() === 1; };
  talk(); await until(live); row("Talk: the microphone is on and the button says Stop", live() && face() === "Stop"); await s.speak(); await until(function () { return s.input().value; }); await wait(100);
  row("Talk: heard words are in the box, not sent, the microphone off", s.input().value === "can i drink this" && !s.asked.length && !w.live() && face() === "Talk", [s.input().value, s.asked.length, w.live()]);
  s.press(/^Send$/); await until(function () { return s.says.length; }); row("a question that was spoken has its reply read", s.says.length === 1 && /The pump is on/.test(s.says[0]), s.says);
  await until(function () { return w.now > 0; }); talk(); await until(live); await wait(60); row("Talk during Read aloud: the reading stops, one microphone, nothing plays", !w.now && w.live() === 1 && !s.V.speaking() && s.buttons(/^Stop reading$/).length === 0, [w.now, w.live()]);
  s.press(/^Read aloud$/); await until(function () { return !w.live() && s.V.speaking(); }); row("Read aloud during Talk: the microphone goes off, then it reads", !w.live() && s.V.speaking() && face() === "Talk", [w.live(), s.V.speaking()]); s.V.stop();
  talk(); talk(); await until(function () { return face() === "Talk"; }); await wait(60); row("Talk tapped twice: off again, and it is said", !w.live() && /Nothing was heard/.test(s.last()), [w.live(), s.last()]);
  await s.ask("second", "A second reply that is here."); q = s.buttons(/^Read aloud$/); q[0].click(); q[1].click(); await wait(30); x = s.buttons(/reading$/); row("two replies' buttons in turn: only the second reads", x.length === 1 && x[0] === q[1] && /second reply/.test(s.says[s.says.length - 1]), x.length); q[1].click(); await wait(10); row("  and its button stops it", !s.V.speaking() && q[1].textContent === "Read aloud");
  q[1].click(); await wait(8); q[1].click(); await wait(8); q[1].click(); await wait(8); row("Read aloud tapped three times: it reads", s.V.speaking() && q[1].textContent === "Stop reading"); s.V.stop(); await wait(10);
  s.delay = 1500; s.input().value = "slow one"; s.press(/^Send$/); await wait(10); i = s.log().querySelectorAll("p").length; talk(); await wait(40); row("Talk tapped while the AI is thinking: something is said", w.live() === 1 || s.log().querySelectorAll("p").length > i, "nothing happens and nothing is said"); await s.idle(); s.delay = 0;
  // back and forth
  k = s.tick(); s.type(""); s.queue = ["Yes."]; i = s.asked.length; k.click(); await until(live); w.hearing(1, true); await until(function () { return face() === "Stop"; }); talk(); await wait(400); row("Back and forth: Stop pressed in the middle of a sentence sends nothing", s.asked.length === i, "sent: " + (s.asked[i] || "").slice(-60)); if (s.tick().checked) k.click(); await wait(30); s.V.stop();
  s.type("keep this"); k.click(); await s.speak(); await until(function () { return /can i/.test(s.input().value); }); await wait(60); i = s.asked.length; row("Back and forth: never sent on top of typed words", s.asked.length === i && /keep this/.test(s.input().value) && /can i drink this/.test(s.input().value), s.input().value); if (k.checked) k.click(); s.type("");
  s.queue = ["The pump is on. ".repeat(40)]; k.click(); await s.speak(); await until(function () { return s.V.speaking(); }); s.input().value = "typed"; s.queue = ["Second."]; s.press(/^Send$/); await until(function () { return /Second/.test(s.says[s.says.length - 1]); }); await wait(200); row("Back and forth: a typed question asked while it reads does not end it with \u201cthe reading was stopped\u201d", k.checked, s.last()); if (k.checked) k.click(); s.V.stop();
  s.type(""); s.queue = [{ fail: "no server" }]; k.click(); await s.speak(); await until(function () { return !k.checked; }); row("Back and forth, the AI cannot be reached: the tick goes and it is said", !k.checked && !w.live() && /Back and forth is off/.test(s.last()), s.last());
  s.queue = ["MAKE SHEET: A\nx | y\n1 | 2\nEND"]; k.click(); await s.speak(); await until(function () { return !k.checked; }); row("Back and forth, a reply that is only a table: what Lantern made is said, not \u201cnothing to read\u201d", !/nothing to read/.test(s.last()), s.last()); if (k.checked) k.click();
  s.queue = ["Yes it is."]; i = s.asked.length; k.click(); for (q = 0; q < 8 && k.checked; q++) { await until(function () { return live() || !k.checked; }); if (live()) await s.speak(); await wait(30); } await until(function () { return !k.checked; }); row("Back and forth: five turns with no tap, then off, and said", s.asked.length - i === 5 && /5 turns/.test(s.last()) && !w.live(), [s.asked.length - i, s.last()]);
  // leaving at every moment
  var bad = [], t; for (t = 0; t < 16; t++) { await s.chat(); s.queue = ["The pump is on. The tap is shut."]; s.delay = 15; s.tick().click(); if (t % 4 > 0) await until(live); if (t % 4 > 1) { w.hearing(1, true); w.hearing(1.5, false); } await wait(t * 8); await s.home(); await wait(2); if (w.live()) bad.push(t + " microphone on"); i = s.asked.length; x = s.says.length; await wait(120); if (s.asked.length > i) bad.push(t + " asked"); if (s.says.length > x || s.V.speaking()) bad.push(t + " read"); if (w.live()) bad.push(t + " microphone on later"); }
  row("Chat left at 16 moments of a turn: the microphone off, nothing sent, nothing read", !bad.length, bad);
  await s.chat(); s.delay = 300; s.queue = ["Late reply."]; s.tick().click(); await s.speak(); await until(function () { return s.input().value === "" && s.log().nextSibling.textContent; }); x = s.says.length; await s.home(); await s.chat(); await wait(700); row("a reply that comes after Chat was left and opened again is not read by itself", s.says.length === x && !w.live() && !s.tick().checked, s.says.slice(x)); s.delay = 0;
  q = JSON.stringify(s.adds); for (i = 0; i < 25; i++) { await s.home(); await s.chat(); } row("Chat opened 25 times more: no listener is added to the page or the window", JSON.stringify(s.adds) === q, [q, s.adds]);
  // typed and tapped by chance: no typed word is lost, one microphone at most
  var seed = 7, rnd = function () { seed = seed * 16807 % 2147483647; return seed / 2147483647; }, typed = [], lost = [], e, p, two = 0; s.type("");
  for (i = 0; i < 160; i++) { e = s.input(); x = rnd(); if (x < 0.3) { p = Math.floor(rnd() * (e.value.length + 1)); while (p > 0 && p < e.value.length && /\S/.test(e.value[p]) && /\S/.test(e.value[p - 1])) p++; typed.push("zq" + i + "z"); s.type(e.value.slice(0, p) + " zq" + i + "z " + e.value.slice(p)); } else if (x < 0.5) { if (!w.live()) talk(); await wait(5); if (w.live()) await s.speak(); await until(function () { return !w.live(); }); await wait(20); } else if (x < 0.95) { q = s.d.querySelectorAll(".vc-heard button"); if (q.length) q[Math.floor(rnd() * q.length)].click(); } else { e.setSelectionRange(Math.floor(rnd() * e.value.length), Math.floor(rnd() * e.value.length)); }
    if (w.live() > 1) two++; typed = typed.filter(function (v) { if (s.input().value.indexOf(v) >= 0) return true; lost.push(i + " " + v); return false; }); }
  row("160 taps, words heard and words typed by chance: no typed word lost, never two microphones", !lost.length && !two && typed.length > 25, [lost.slice(0, 4), typed.length]);
  row("no error on the page in all that (Chat)", !s.errs.length, s.errs); s.w.close();
}

// D: Lantern.voice when something is wrong
function sound(w, change) { K.sound(w); K.mic(w); if (change) { var A = w.AudioContext; w.AudioContext = function () { A.call(this); change(this); }; } }
async function ended(h, ms) { var r = await Promise.race([h.done.then(String, function (e) { return "rejected " + e.message; }), wait(ms || LONG).then(function () { return "nothing, for " + (ms || LONG) / 1000 + " s"; })]); return r + (h.error ? ": " + h.error.message : ""); }
async function core() {
  var p, V, r, bad = [], i;
  for (r of [{ "voice.id": "Nobody" }, { "voice.id": 1e12 }, { "voice.id": { a: 1 } }, { "voice.id": "device:Gone" }, { "voice.id": "constructor" }, { "voice.words": [1] }, { "voice.words": { pump: "ZZ TOP", water: 5, "": "T" } }, { "voice.ear": { a: 1 } }, { "voice.ear": "junk\nx" }, { "voice.id": null, "voice.words": null, "voice.ear": null }]) { p = K.page(ENGINE, { store: r, before: function (w) { sound(w); } }); i = await ended(p.L.voice.say("The pump is on.")); if (i !== "true" || p.w.played.length !== 1 || p.errs.length) bad.push([r, i]); }
  row("damaged values under voice.id, voice.words and voice.ear: it speaks all the same", !bad.length, bad);
  p = K.page(ENGINE, { before: function (w) { sound(w); w.Storage.prototype.setItem = function () { throw new w.DOMException("full", "QuotaExceededError"); }; w.Storage.prototype.getItem = function () { throw new w.DOMException("no", "SecurityError"); }; } }); V = p.L.voice; r = V.fix("pump", "B"); row("storage refused: a correction is used, and it speaks", r === "" && p.L.resonance.pronounce("pump")[0].p === "B" && await ended(V.say("The pump.")) === "true", r);
  p = K.page(ENGINE, { before: sound }); V = p.L.voice; var R = p.L.resonance.wake(), P = function (t) { return R.pronounce(t).map(function (x) { return x.p; }).join(" "); }, was = P("pump");
  bad = []; [["__proto__", "T"], ["a.*(", "T"], ["", "T"], [null, "T"], ["two words", "T"], ["42", "T"], ["\u043d\u0435\u0442", "N"]].forEach(function (f) { var a = V.fix(f[0], f[1]); if (!a || Object.keys(V.fixes()).length) bad.push([f, a]); }); row("a correction that cannot be one is refused with a reason, and nothing is kept", !bad.length, bad);
  bad = []; [["constructor", "T EH1"], ["hasOwnProperty", "T EH1"], ["Don\u2019t", "D OW1"], ["caf\u00e9", "K AE1 F"], ["3M", "TH R IY1"], ["x".repeat(5000), "T EH1"]].forEach(function (f) { if (V.fix(f[0], f[1]) !== "" || P(f[0]) !== f[1].replace(/\d/g, "")) bad.push([f[0].slice(0, 20), P(f[0].slice(0, 20))]); }); row("odd words that can be corrected are used at once", !bad.length, bad);
  V.fix("pump", "B AH1 M P"); r = P("pump"); V.fix("pump", "D AH1 M P"); i = P("pump"); V.fix("pump", ""); row("a correction added, changed, taken away: each at once", r === "B AH M P" && i === "D AH M P" && P("pump") === was, [r, i, P("pump")]);
  V.fix("pump", "B AH1 M P"); i = K.page(ENGINE, { store: { "voice.words": V.fixes() }, before: sound }); row("  and it is there when Lantern is opened again", i.L.resonance.wake().pronounce("pump")[0].p !== undefined && (i.L.voice.names(), i.L.resonance.pronounce("pump")[0].p === "B"));
  bad = []; for (r of [[""], [null], ["...!?"], ["[ZZ]"], ["[HH AH0"], ["\u0000"], ["1".repeat(300)], ["Hi", { speed: NaN }], ["Hi", { speed: -1 }], ["Hi", { voice: {} }], ["Hi", { onsentence: function () { throw Error("mine"); } }]]) { i = await ended(V.say(r[0], r[1])); if (i !== "true" || V.speaking()) bad.push([r, i]); } row("odd text and odd options: said or passed over, never an error, never left speaking", !bad.length, bad);
  r = await ended(V.say("Hola.", { lang: "es" })); row("another language: refused, and why", /^false: .*English only/.test(r), r); r = await ended(V.sound("ZZ")); row("an unknown sound: the reason is told", /^false: Unknown sound ZZ/.test(r), r); i = R.speak; R.speak = function (t) { if (/BAD/.test(t)) throw Error("boom"); return i.apply(R, arguments); }; p.w.played.length = 0; r = await ended(V.say("One. BAD two. Three.")); row("one sentence cannot be made: the others are heard, and it is told", /^false: .*BAD two/.test(r) && p.w.played.length === 2, [r, p.w.played.length]); R.speak = i;
  var WRONG = { "the sound card refuses to open": function () { throw Error("no device"); }, "a clip cannot be made": function (c) { c.createBuffer = function () { throw Error("not supported"); }; }, "a clip cannot be begun": function (c) { var f = c.createBufferSource; c.createBufferSource = function () { var s = f(); s.start = function () { throw Error("closed"); }; return s; }; }, "no volume": function (c) { c.createGain = function () { throw Error("closed"); }; } };
  for (i in WRONG) { p = K.page(ENGINE, { before: function (w) { sound(w, WRONG[i]); } }); r = await ended(p.L.voice.say("One. Two.")); var ev = await lent(p, ["Hi."]); row(i + ": told, by Lantern.voice and by the lent voice", /^false: \S/.test(r) && /error/.test(ev.join()), [r, ev]); }
  p = K.page(ENGINE, { before: function (w) { sound(w); delete w.AudioContext; } }); r = await ended(p.L.voice.say("One.")); row("no sound at all: said plainly, and no voice is lent", /There is no sound on this device/.test(r) && !p.w.speechSynthesis, r);
  // what is said of numbers and signs in a reply, as words (the engine's own work: RES_NUMBERS, RES_SIGNS, RES_TEXT)
  R = K.engine().resonance.wake(); HEARD.forEach(function (h) { var t = K.said(R, h[0]); row("heard: " + h[0], h.slice(1).some(function (x) { return K.right(x, t); }), t); });
  // a sound card that is there and never starts: suspended, its resume refused or never answered
  loose.length = 0; p = K.page(ENGINE, { before: function (w) { sound(w, function (c) { var f = c.createBufferSource; c.state = "suspended"; c.resume = function () { return Promise.reject(Error("not allowed to start")); }; c.createBufferSource = function () { var s = f(); s.start = function () {}; return s; }; }); } }); r = await ended(p.L.voice.say("One."), 15000); row("sound that never starts: told within 15 seconds, no silent wait", /^false: \S/.test(r), r); row("  and the browser's refusal is not left uncaught", !loose.length, loose); loose.length = 0;
}

// E: the lent voice
function lent(p, texts, more) { var ev = [], S = p.w.speechSynthesis, over = 0; texts.forEach(function (t) { var u = new p.w.SpeechSynthesisUtterance(t); Object.assign(u, more || {}); ["start", "end", "error"].forEach(function (k) { u["on" + k] = function (e) { ev.push(t.slice(0, 12) + "|" + k + (e.error ? " " + e.error : "")); if (k !== "start") over++; }; }); S.speak(u); }); return until(function () { return over === texts.length; }, 60000).then(function () { return ev; }); }
async function side(p, seed) { // the same taps by chance on a device with voices
  var w = p.w, S = w.speechSynthesis, log = [], k = 0, i, x, r = function () { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  function mk() { var u = new w.SpeechSynthesisUtterance("text " + ++k + "."), me = k, vs = S.getVoices(), q = r(); u.rate = 1 + Math.floor(r() * 3) / 2; if (q < 0.4) u.voice = vs[0]; if (q < 0.6) u.lang = ["en-US", "es-ES", "fr"][Math.floor(r() * 3)]; ["start", "end", "error"].forEach(function (t) { u["on" + t] = function (e) { log.push(me + t + (e.error || "")); }; }); return u; }
  for (i = 0; i < 12; i++) { x = r(); if (x < 0.55) S.speak(mk()); else if (x < 0.68) S.cancel(); else if (x < 0.78) S.pause(); else S.resume(); if (r() < 0.5) await until(function () { return !S.speaking || S.paused; }, 400); }
  S.resume(); await until(function () { return !S.speaking && !S.pending; }); await wait(40); return log.join(" ") + " # " + w.deviceLog.join(";") + " # " + S.getVoices().filter(function (v) { return v.lantern === undefined; }).map(function (v) { return v.name; });
}
async function late(fill, tap, count) { // who reads, and when
  var t0 = 0, p = K.page(ENGINE, { before: function (w) { K.sound(w, 20); K.device(w, [["Alice", "en-US"]], { late: 1, ms: 20 }); t0 = Date.now(); } }), w = p.w, S = w.speechSynthesis, by = [], first = 0, i;
  if (fill) setTimeout(w.voicesCome, fill); await wait(tap); var at = Date.now() - t0;
  for (i = 0; i < count; i++) (function (t) { var u = new w.SpeechSynthesisUtterance(t); u.onstart = function () { first = first || Date.now() - t0; by.push(w.deviceLog.some(function (x) { return x.indexOf(t) === 0; }) ? "device" : "Lantern"); }; S.speak(u); })("Sentence " + (i + 1) + ".");
  await until(function () { return by.length === count; }); return { by: by, waited: (first - at) / 1000 };
}
async function standin() {
  var p, i, ev, bad = [], S, A, B, V3 = [["Alice", "en-US"], ["Bob", "en-GB"], ["Rosa", "es-ES"]], o;
  for (i = 0; i < 16; i++) { o = [{}, { noListener: 1 }, { endOnCancel: 1 }, { fails: function (u) { return /3\.|5\./.test(u.text); } }][i % 4]; A = K.page(ENGINE, { before: function (w) { K.sound(w); K.device(w, V3, o); } }); B = K.page([], { before: function (w) { K.sound(w); K.device(w, V3, o); } }); ev = [await side(A, 91 + i), await side(B, 91 + i)]; if (ev[0] !== ev[1] || A.w.played.length) bad.push([i, ev]); }
  row("a device with voices, 16 runs of taps by chance beside the page without the modules: the same", !bad.length, bad[0]);
  ev = await late(1000, 100, 3); row("voices that come after 1 second: the device reads all of it", ev.by.join() === "device,device,device", ev);
  ev = await late(5000, 100, 3); row("voices that come after 5 seconds, tapped at once: Lantern reads, after a wait of up to 3 seconds and what it takes to wake", ev.by[0] === "Lantern" && ev.waited > 2.5, ev);
  p = K.page(ENGINE, { before: function (w) { K.sound(w, 100); K.device(w, [["Alice", "en-US"]], { late: 1, ms: 20 }); } }); S = p.w.speechSynthesis; var by = [], cnt = 0; ["One.", "Two.", "Three.", "Four."].forEach(function (t) { var u = new p.w.SpeechSynthesisUtterance(t); u.onstart = function () { if (!cnt++) p.w.voicesCome(); by.push(p.w.deviceLog.some(function (x) { return x.indexOf(t) === 0; }) ? "device" : "Lantern"); }; S.speak(u); }); await until(function () { return by.length === 4; }); row("voices that come while Lantern reads a queue: one voice reads it to its end", by.join() === "Lantern,Lantern,Lantern,Lantern", by.join());
  p = K.page(ENGINE, { before: function (w) { K.sound(w); } }); S = p.w.speechSynthesis; var ts = []; for (i = 0; i < 200; i++) ts.push("n " + i + "."); ev = await lent(p, ts); row("no voice on the device: 200 in a queue end in order, each once", ev.length === 400 && ev.every(function (x, j) { return x === "n " + (j >> 1) + ".|" + (j % 2 ? "end" : "start"); }), ev.slice(0, 5));
  bad = []; for (o of [["Hola.", "es-ES", 0], ["\u0412\u043e\u0434\u0430.", "", 0], ["Hello.", "deu", 0], ["Hello.", "en_GB", 1], ["Hello.", "", 1], ["42", "", 1], ["\u6c34 Hello.", "", 0]]) { p.L.voiceNote.hide(); ev = await lent(p, [o[0]], { lang: o[1] }); i = p.w.document.querySelectorAll(".lv-note").length; if (o[2] ? !/end$/.test(ev[ev.length - 1]) : ev.join().indexOf("|error language-unavailable") < 0 || i !== 1) bad.push([o, ev, i]); } /* one letter it cannot say, and the whole is not read (F2, 3) */ row("another language or no Latin letters: onerror, and one line on the page", !bad.length, bad);
  p.L.voiceNote.hide(); await lent(p, ["Hola."], { lang: "es-ES" }); await lent(p, ["Fine now."]); row("the line goes when the next thing is read whole", !p.w.document.querySelector(".lv-note"), "it stays until the tile is left"); p.leave(); await wait(60); row("  and it goes when the tile is left", !p.w.document.querySelector(".lv-note"));
  i = p.L.resonance.speak; p.L.resonance.speak = function (t) { if (/BAD/.test(t)) throw Error("boom"); return i.apply(this, arguments); }; ev = await lent(p, ["one.", "BAD two.", "three."]); p.L.resonance.speak = i; row("one that cannot be made ends in onerror, and the queue goes on", ev.join() === "one.|start,one.|end,BAD two.|error synthesis-failed,three.|start,three.|end", ev);
  bad = []; for (i = 0; i < 12; i++) { ev = []; ["A one. A two.", "B one."].forEach(function (t) { var u = new p.w.SpeechSynthesisUtterance(t); u.onstart = u.onend = u.onerror = function (e) { ev.push(e.type + (e.error || "")); }; S.speak(u); }); await wait(i * 3); S.cancel(); o = ev.length; await wait(25); if (S.speaking || S.pending || p.w.now || ev.length !== o || ev.filter(function (x) { return x === "start"; }).length !== ev.filter(function (x) { return /end|error/.test(x); }).length - (ev[0] === "errorinterrupted" ? 1 : 0)) bad.push([i * 3, ev]); } row("cancelled at 12 moments: quiet at once, nothing told after", !bad.length, bad);
  ev = []; o = new p.w.SpeechSynthesisUtterance("One. Two. Three."); o.onstart = o.onend = function (e) { ev.push(e.type); }; S.speak(o); await until(function () { return ev.length; }); S.pause(); await wait(300); i = ev.join() === "start" && S.paused; S.resume(); await until(function () { return ev.length === 2; }); row("paused across sentences: it waits, and goes on to the end", i && ev.join() === "start,end", ev);
  p.w.most = 0; o = p.L.voice.say("First. Second. Third."); ev = await lent(p, ["Me."]); await o.done; o = lent(p, ["Lent one. Lent two."]); await wait(5); await p.L.voice.say("Over it.").done; await o; row("one voice at a time, Lantern.voice and the lent one, either way round", p.w.most === 1, p.w.most);
}

// F: droppable, and the rules of the script
async function without() {
  var EIGHT = ["VOICE_CHAT", "VOICE_REPLY", "VOICE", "RES_REPLY", "RES_MIC", "VOICE_STANDIN", "RES_PLAY", "VOICE_NOTE"], sets = EIGHT.map(function (m) { return [m]; }).concat([EIGHT]), s, i, a, t, ac = require("acorn");
  for (i = 0; i < sets.length; i++) {
    loose.length = 0; s = await page(cut(sets[i])); await s.chat(); a = await s.ask("what is 5 amps through 10 ohms", "=5*10\nANSWER: {result} volts"); s.press(/^Read aloud$/); await wait(150); s.press(/^Talk$/); await wait(80); s.V && s.V.stop(); await s.home();
    row("cut out: " + sets[i].join(" ") + ": it opens, Chat answers, the buttons throw nothing", !s.errs.length && !loose.length && /50 volts/.test(a.nodes.map(sight).join(" ")), s.errs.concat(loose));
    if (sets[i][0] === "VOICE_REPLY") row("  without VOICE_REPLY it is said that nothing can be read", s.says.join() === NONE, s.says);
    if (sets[i][0] === "RES_PLAY") { t = await ended(s.V.say("Hi.")); row("  without RES_PLAY the reason is in words for a person", !/is not a function/.test(t), t); }
    s.w.close();
  }
  EIGHT.concat(["VOICE_REPLY_SUMS", "VOICE_HEARD"].filter(there)).forEach(function (m) { var x = K.mod(m), bad = []; try { ac.parse(x, { ecmaVersion: 5, onToken: function (k) { if (k.type.label === "regexp" && /[\x22\x27]/.test(x.slice(k.start, k.end))) bad.push(x.slice(k.start, k.end)); } }); } catch (e) { bad.push(e.message); } row("rules: " + m + ": ES5, ASCII, no quote in a regex, under 10,000 characters", !bad.length && x.length < 10000 && !/[^\x00-\x7f]/.test(x), [bad, x.length]); });
}
(async function () {
  var only = process.env.ONLY, t = Date.now(), parts = { replies: replies, talking: talking, core: core, standin: standin, without: without };
  for (var k in parts) if (!only || only === k) { await parts[k](); console.log("  -- " + k + ": " + Math.round((Date.now() - t) / 1000) + " s"); }
  Object.keys(KNOWN).forEach(function (k) { if (!only && !seen[k] ) { fail++; console.log("FAIL no row named " + k); } });
  row("nothing was thrown or rejected with nobody to catch it", !loose.length, loose);
  console.log(n + " rows: " + (n - known - fail) + " right, " + known + " KNOWN wrong, " + now + " KNOWN now right, " + fail + " failing");
  console.log(fail ? "REVIEW2 VOICE CHAT 1267: " + fail + " FAILING" : "ALL REVIEW2 VOICE CHAT 1267 CHECKS PASS"); process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL it stopped: " + (e && e.stack)); process.exit(1); });
