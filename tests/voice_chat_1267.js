// voice_chat_1267.js -- order v5 (1.24.67): talking with the AI in Chat. VOICE_CHAT, VOICE_REPLY. The rulings:
// agent/orders/2026-12-23-voice/PLAN.md, part 5. First over a stand-in of Chat with the voice and the ear stood in for; then the
// whole page in jsdom with a stand-in model, to hear what is read of what the page shows.
// Usage: node tests/voice_chat_1267.js [inner source] [own|all]
"use strict";
var K = require("./voice_kit_1267.js"), J = require("jsdom");
function H(t, sure, more) { return Object.assign({ spoke: true, cut: false, text: t, words: t ? t.split(" ").map(function (w) { return { word: w, sure: sure, others: ["other"] }; }) : [], sounds: "" }, more); }
function chat() {
  var p = K.page(K.res.concat(["VOICE", "VOICE_REPLY_SUMS", "VOICE_REPLY", "VOICE_HEARD", "VOICE_CHAT"]), { before: function (w) { K.sound(w); } }), s = { p: p, sent: [], notes: [], read: [], live: 0, asked: 0, cancelled: 0, isBusy: false }, d = p.w.document, V = p.L.voice;
  p.w.location.hash = "chat";
  var box = d.createElement("div"), r = d.createElement("div"), input = s.input = d.createElement("input"), tool = p.L.chatTools.filter(function (t) { return t.id === "talk"; })[0];
  r.appendChild(input); box.appendChild(r); d.body.appendChild(box); s.box = box;
  s.capi = { input: input, send: function () { s.sent.push(input.value); input.value = ""; if (s.onsend) s.onsend(); }, note: function (t) { s.notes.push(t); }, node: function (e) { box.appendChild(e); }, status: function () {}, busy: function () { return s.isBusy; } };
  V.listen = function (q) { s.asked++; s.live++; var off = false, h = { stop: function () {}, cancel: function () { if (off) return; off = true; s.live--; s.cancelled++; no({ spoke: false, cancelled: true, text: "", words: [], sounds: "", note: "" }); } }, no; h.done = new Promise(function (ok, bad) { no = ok; s.ok = function (x) { if (!off) { off = true; s.live--; } ok(x); }; s.no = function (e) { if (!off) { off = true; s.live--; } bad(e); }; }); return h; };
  V.say = function (t) { s.read.push(t); return { done: Promise.resolve(s.sayDone === undefined ? true : s.sayDone), error: s.sayError || null, unread: s.unread || { count: 0, first: "", say: "", all: false }, stop: function () {} }; };
  var b = s.btn = d.createElement("button"); b.textContent = tool.label; b.setAttribute("aria-label", tool.title); r.appendChild(b); s.talk = function () { tool.run(s.capi); }; tool.init(s.capi);
  s.tick = function () { return box.querySelector("input[type=checkbox]"); };
  s.reply = function (t) { var v = p.L.chatReplyViews.filter(function (x) { return x.id === "read aloud"; })[0].view({ final: t }, "a question"); if (v) box.appendChild(v); return v; };
  s.last = function () { return s.notes[s.notes.length - 1] || ""; };
  s.words = function () { return [].slice.call(d.querySelectorAll(".vc-heard")).pop(); };
  return s;
}
async function heard(s, x) { s.talk(); s.ok(x); await K.wait(5); }
K.run("CHAT", async function () {
  var s, k, b, i, n;
  // ---- what is in the box
  s = chat(); await K.wait(10);
  s.input.value = "My question about "; s.input.selectionStart = s.input.selectionEnd = 18; await heard(s, H("the pump", 0.9)); K.check("own", "Talk adds to what is typed", s.input.value === "My question about the pump", s.input.value);
  s.input.value = "Is safe?"; s.input.setSelectionRange(3, 3); await heard(s, H("the pump", 0.9)); K.check("own", "  at the cursor, with its spaces", s.input.value === "Is the pump safe?", s.input.value);
  s.input.value = ""; await heard(s, H("boil the water", 0.9)); b = s.words().querySelectorAll("button"); b[2].click(); K.check("own", "held: a tap changes a word", s.input.value === "boil the other", s.input.value); b[2].click(); K.check("own", "held: the next takes it out", s.input.value === "boil the", s.input.value); b[2].click();
  s.input.value = "boil the water for how long"; b[0].click(); K.check("own", "a typed end survives a tap", s.input.value === "other the water for how long", s.input.value);
  s.input.value = "please heat the water"; n = s.input.value; b[0].click(); b[0].click(); K.check("own", "a word typed over is not put back by a tap", s.input.value === n, s.input.value);
  s.capi.send(); s.input.value = "a new question"; b[1].click(); K.check("own", "the words of a question already sent change nothing", s.input.value === "a new question", s.input.value);
  K.check("own", "Talk sends nothing by itself", s.sent.length === 1, s.sent);
  // ---- what is said when it goes wrong
  s.talk(); s.no({ name: "NotFoundError", message: "Requested device not found" }); await K.wait(5); K.check("own", "no microphone, in plain words", /no microphone/i.test(s.last()), s.last());
  s.input.value = ""; await heard(s, H("the goat is not eating", 0.9, { cut: true })); K.check("own", "speech cut at 20 seconds: said, and that the end is missing", /20 seconds/.test(s.last()) && /end/i.test(s.last()), s.last());
  s.talk(); K.check("own", "while it listens the button is named so for a screen reader", /stop/i.test(s.btn.getAttribute("aria-label") || ""), s.btn.getAttribute("aria-label")); s.ok(H("", 0)); await K.wait(5); K.check("own", "  and by its own name after", /talk/i.test(s.btn.getAttribute("aria-label") || ""), s.btn.getAttribute("aria-label"));
  // ---- leaving
  s = chat(); await K.wait(10); s.talk(); s.p.leave("home"); await K.wait(5); K.check("own", "leaving Chat while it listens: cancelled", s.live === 0 && s.cancelled === 1, [s.live, s.cancelled]); K.check("own", "  nothing put in the box, nothing sent, nothing said", s.input.value === "" && !s.sent.length && !s.notes.length, [s.input.value, s.sent, s.notes]);
  s = chat(); await K.wait(10); k = s.tick(); k.checked = true; k.onchange(); s.ok(H("can i drink this", 0.95)); await K.wait(5); s.p.leave("home"); s.reply("Yes."); await K.wait(120); K.check("own", "a reply that comes after Chat is left is not read out, and nothing listens", !s.read.length && s.live === 0, [s.read, s.live]);
  // ---- back and forth
  s = chat(); await K.wait(10); k = s.tick(); K.check("own", "off by default, and the label says that it sends by itself", !k.checked && /send/i.test(k.parentNode.textContent) && /by itself/i.test(k.parentNode.textContent), k.parentNode.textContent);
  k.checked = true; k.onchange(); k.checked = false; k.onchange(); await K.wait(5); K.check("own", "unticked: the microphone is let go at once", s.live === 0 && s.cancelled === 1, [s.live, s.cancelled]); K.check("own", "  and no note says that nothing was heard", !/Nothing was heard/.test(s.notes.join()), s.notes);
  s.talk(); k.checked = true; k.onchange(); await K.wait(5); K.check("own", "ticked while Talk listens: it goes on listening, and stays ticked", s.live === 1 && k.checked && s.asked === 2, [s.live, k.checked, s.asked]); s.ok(H("", 0)); await K.wait(5); K.check("own", "after a cough the tick goes, and it is said", !k.checked && s.live === 0 && /Back and forth is off/i.test(s.last()), [k.checked, s.last()]);
  k.checked = true; k.onchange(); s.ok(H("can i drink this", 0.4)); await K.wait(5); K.check("own", "held: an unsure sentence is not sent", !s.sent.length && k.checked, s.sent);
  s = chat(); await K.wait(10); k = s.tick(); s.onsend = function () { setTimeout(function () { s.reply("Yes it is."); }, 5); }; k.checked = true; k.onchange();
  for (i = 0; i < 9 && s.live; i++) { s.ok(H("can i drink this", 0.95)); await K.until(function () { return s.live || !k.checked; }, 1500); }
  K.check("own", "a voice left on in the room: it stops after 5 turns with no tap", s.sent.length === 5 && !k.checked && s.live === 0, [s.sent.length, k.checked, s.live]); K.check("own", "  and says so", /5 turns/.test(s.last()) && /tap|tick/i.test(s.last()), s.last()); K.check("own", "  after reading the fifth reply", s.read.length === 5, s.read.length);
  s = chat(); await K.wait(10); k = s.tick(); s.onsend = function () { setTimeout(function () { s.reply("Yes it is."); }, 5); }; k.checked = true; k.onchange();
  for (i = 0; i < 7 && s.live; i++) { if (i === 3) { s.box.dispatchEvent(new s.p.w.MouseEvent("click", { bubbles: true })); s.input.dispatchEvent(new s.p.w.KeyboardEvent("keydown", { key: "a", bubbles: true })); } s.ok(H("can i drink this", 0.95)); await K.until(function () { return s.live || !k.checked; }, 1500); }
  K.check("own", "a tap or a key starts the count again", s.sent.length === 7 && k.checked, [s.sent.length, k.checked]); k.checked = false; k.onchange();
  s = chat(); await K.wait(10); k = s.tick(); s.onsend = function () { s.isBusy = true; setTimeout(function () { s.isBusy = false; }, 60); }; k.checked = true; k.onchange(); s.ok(H("can i drink this", 0.95)); await K.until(function () { return !k.checked; }, 3000); K.check("own", "no reply came (the server is not there): the tick goes, and it is said", !k.checked && /Back and forth is off/i.test(s.last()), [k.checked, s.last()]);
  s = chat(); await K.wait(10); k = s.tick(); s.onsend = function () { s.reply("=12/470"); }; k.checked = true; k.onchange(); s.ok(H("can i drink this", 0.95)); await K.until(function () { return !k.checked; }, 1500); K.check("own", "a reply with nothing to read: the tick goes, and it is said", !k.checked && s.live === 0 && /Back and forth is off/i.test(s.last()), [k.checked, s.last()]);
  // ---- reading
  s = chat(); await K.wait(10); s.sayDone = false; s.sayError = new Error("There is no sound on this device: Lantern cannot read aloud here."); b = s.reply("Boil it."); b.click(); await K.wait(10); K.check("own", "it could not be read: the reason is said, and the button is ready again", /no sound on this device/.test(s.last()) && b.textContent === "Read aloud", [s.last(), b.textContent]);
  s = chat(); await K.wait(10); s.unread = { count: 2, first: "\u041d\u0435", say: "2 words or signs could not be read aloud (the first: \u201c\u041d\u0435\u201d).", all: false }; b = s.reply("Boil it."); b.click(); await K.wait(10); K.check("own", "words it could not read: said under the reply", /2 words or signs could not be read aloud/.test(s.last()), s.last());
  K.check("own", "a program's own words are likely words too", s.p.L.voiceChat.likely(["the constructor of the pump, the constructor"]).join(" ") === "constructor pump", s.p.L.voiceChat.likely(["the constructor of the pump, the constructor"]));

  // ---- the whole page: what is read is what the page shows
  var reply = "", said = [], vc = new J.VirtualConsole(), errs = []; vc.on("jsdomError", function (e) { var m = String(e.detail && e.detail.message || e.message); if (!/Not implemented/.test(m)) errs.push(m.slice(0, 160)); });
  var w = new J.JSDOM(K.src, { url: "https://example.org/", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc, beforeParse: function (x) { x.scrollTo = function () {}; K.sound(x); x.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ choices: [{ message: { content: reply } }] }); }, text: function () { return Promise.resolve(""); } }); }; } }).window, d = w.document;
  await K.until(function () { return d.querySelectorAll(".tile").length > 20; }, 20000); w.Lantern.store.set("assist.endpoint", "http://127.0.0.1:11434/v1/chat/completions"); w.Lantern.store.set("ai.mode", "server"); w.location.hash = "chat"; await K.until(function () { return d.querySelector("[aria-label=\"Conversation\"]"); }, 5000); await K.wait(50);
  w.Lantern.voice.say = function (t) { said.push(t); return { done: Promise.resolve(true), error: null, unread: { count: 0, first: "", say: "", all: false }, stop: function () {} }; };
  async function ask(q, a) { var log = d.querySelector("[aria-label=\"Conversation\"]"), had = log.children.length, bs; reply = a; d.querySelector("[aria-label=\"Message\"]").value = q; [].filter.call(d.querySelectorAll("button"), function (x) { return x.textContent === "Send"; })[0].click(); await K.until(function () { return [].slice.call(log.querySelectorAll("button")).filter(function (x) { return x.textContent === "Read aloud" && [].indexOf.call(log.children, x) >= had; }).length; }, 8000); await K.wait(30); said = []; bs = [].filter.call(log.querySelectorAll("button"), function (x) { return x.textContent === "Read aloud"; }); if (bs.length) bs[bs.length - 1].click(); await K.wait(20); return said.join(" ").replace(/\s+/g, " "); }
  var t = await ask("what is 12 volts across 470 ohms", "=12/470*1000\nANSWER: {result} mA"); K.check("own", "a sum: the answer Lantern worked out is read", /The answer is 25\.532 mA/.test(t) && !/result|12\/470/.test(t), t);
  t = await ask("what is 12 volts across 470 ohms in amps", "The current is small.\n=12/470\nANSWER: {result} A. Keep it below 0.05 A."); K.check("own", "  with the model's words round it, once", /The current is small/.test(t) && (t.match(/0\.0255/g) || []).length === 1 && !/result\}/.test(t), t);
  t = await ask("draw me a motor", "Here is the circuit.\nMAKE SCHEMATIC:\nflux M1\nEND\nThe motor runs."); K.check("own", "a picture that could not be made: it is read that nothing was made", /Nothing was made/.test(t) && !/MAKE SCHEMATIC:/.test(t), t); K.check("own", "  the notes on the way (Asking the AI again) are not", !/Asking the AI again/.test(t) && t.length > 0, t);
  t = await ask("how do i write a loop", "Use this:\n```python\nx = 1\n\nprint(x)\n```\nNever run it on a live pump."); K.check("own", "a program: left out, said to be, and what follows is read", /A block of code, not read\./.test(t) && /Never run it on a live pump/.test(t) && !/print|x = 1/.test(t), t); K.check("own", "  Lantern's warning under it is read", /Check it before you use it/.test(t), t);
  t = await ask("make a table of rice", "Here is the table.\nMAKE SHEET: Rice\nFood | Days\nRice | 365\nEND\nKeep it dry."); K.check("own", "a table that was made: named, said not to be read, and what follows is read", /Lantern made a table/.test(t) && /[Nn]ot read/.test(t) && /Keep it dry/.test(t) && !/Rice \| 365|MAKE SHEET/.test(t), t); K.check("own", "  buttons are not read", !/Open in Sheets|Save \.xlsx/.test(t) && t.length > 0, t);
  t = await ask("how many volts do i need", "ANSWER: 12 volts"); K.check("own", "Lantern's warning that it computed nothing is read", /The answer is 12 volts/.test(t) && /Lantern computed nothing for this answer/.test(t), t); K.check("own", "  and nothing of the replies before", !/Rice|motor|pump/.test(t) && t.length > 0, t);
  t = await ask("tell me about the pump", "From my own knowledge: The pump lifts water."); K.check("own", "Lantern's note that it did not check the answer is read, after the answer", /The pump lifts water.*Check it before you rely on it/.test(t), t);
  K.check("own", "no error on the page", !errs.length, errs);
  K.rules(["VOICE_CHAT", "VOICE_REPLY"]);
});
